// SPDX-License-Identifier: AGPL-3.0-only
import Foundation
import Darwin
@main enum ResearchTransferTests {
    static func requireFailure(_ call: () throws -> Void) {
        do {try call(); fatalError("Operation unexpectedly succeeded")} catch {}
    }
    static func main() throws {
        let args = CommandLine.arguments
        if args.count == 5, args[1] == "--save-concurrently" {
            let url = URL(fileURLWithPath: args[2])
            do {
                _ = try plainStorage(url).save(Data(args[4].utf8), expectedRevision: args[3])
            } catch where error.localizedDescription == "DOSSIER_CHANGED" { exit(2) }
            return
        }
        let fs=FileManager.default, root=fs.temporaryDirectory.appendingPathComponent("tt-transfer-test-"+UUID().uuidString)
        defer {try? fs.removeItem(at:root)}
        let sender=ProfileStore(root:root.appendingPathComponent("Sender"),removeAccountKey:{_ in})
        let receiver=ProfileStore(root:root.appendingPathComponent("Receiver"),removeAccountKey:{_ in})
        try sender.create("Sender","Example-ACCOUNT-1")
        try receiver.create("Recipient","Example-ACCOUNT-2")
        let dossier=try receiver.privateURL("research.json"),archive=try receiver.privateURL("research.ai-archive")
        let desk:[String:Any]=["format":"tickertwister-research","version":1,"entries":[["test":"Private thesis"]]]
        let record:[String:Any]=["id":UUID().uuidString,"input":["companies":[["symbol":"TEST"]]],"language":"nl","response":["status":"completed"]]
        let body=try JSONSerialization.data(withJSONObject:["dossier":desk,"archive":[record]])
        let password="Independent-transfer-password"
        let encrypted=try DossierTransfer.encrypt(body,password:password,store:sender)
        assert(encrypted.range(of:Data("Private thesis".utf8))==nil)
        let decoded=try DossierTransfer.decrypt(encrypted,password:password,store:receiver)
        assert(decoded==body)
        requireFailure {_ = try DossierTransfer.decrypt(encrypted,password:"wrong",store:receiver)}
        var corrupt=encrypted;corrupt[corrupt.count-1] ^= 1
        requireFailure {_ = try DossierTransfer.decrypt(corrupt,password:password,store:receiver)}
        requireFailure {_ = try DossierTransfer.encrypt(body,password:"too short",store:sender)}
        let destination=archive.appendingPathComponent((record["id"] as! String)+".json")
        var abort=true
        let storage=ResearchDossierStorage(dossier:dossier,archive:archive,decode:{try receiver.unseal($0,context:$1.lastPathComponent)},write:{data,url in
            if url==dossier && abort {abort=false;throw CocoaError(.fileWriteOutOfSpace)}
            try receiver.write(data,to:url)
        })
        requireFailure {try storage.apply(body,expectedRevision:"empty")}
        assert(fs.fileExists(atPath:storage.journal.path) && fs.fileExists(atPath:destination.path) && !fs.fileExists(atPath:dossier.path))
        let staged=try Data(contentsOf:storage.journal);assert(staged.starts(with:ProfileStore.magic))
        try storage.recover()
        let imported=try JSONSerialization.jsonObject(with:receiver.read(dossier)) as! NSDictionary
        precondition(imported.isEqual(to:desk));assert(!fs.fileExists(atPath:storage.journal.path))
        let savedRecord=try Data(contentsOf:destination)
        let legacyID = "ABcd1234-ABCD-4321-abCD-123456789abc"
        let legacyRecord = archive.appendingPathComponent(legacyID + ".json")
        try savedRecord.write(to: legacyRecord)
        requireFailure { try DossierTransfer.deleteArchiveRecord("invalid", in: archive) }
        try DossierTransfer.deleteArchiveRecord(legacyID, in: archive)
        try DossierTransfer.deleteArchiveRecord(legacyID, in: archive)
        precondition(!fs.fileExists(atPath: legacyRecord.path) && fs.fileExists(atPath: destination.path))
        try fs.createDirectory(at: legacyRecord, withIntermediateDirectories: false)
        requireFailure { try DossierTransfer.deleteArchiveRecord(legacyID, in: archive) }
        precondition(fs.fileExists(atPath: legacyRecord.path))
        let revision=try DossierTransfer.revision(dossier)
        try storage.apply(body,expectedRevision:revision)
        let newRecord=try Data(contentsOf:destination);assert(newRecord==savedRecord)
        requireFailure {try storage.apply(body,expectedRevision:"empty")}
        var conflict=record;conflict["language"]="fr"
        let different=try JSONSerialization.data(withJSONObject:["dossier":desk,"archive":[conflict]])
        requireFailure {try storage.apply(different,expectedRevision:DossierTransfer.revision(dossier))}
        assert(!fs.fileExists(atPath:storage.journal.path))
        let importedRevision = try storage.apply(body, expectedRevision: DossierTransfer.revision(dossier))
        let loaded = try storage.load()
        precondition(loaded.revision == importedRevision)
        let savedRevision = try storage.save(Data(loaded.content!.utf8), expectedRevision: importedRevision)
        requireFailure {try storage.apply(body, expectedRevision: importedRevision)}
        let snapshot = try storage.load()
        precondition(snapshot.revision == savedRevision && snapshot.content == loaded.content)
        requireFailure {_ = try storage.save(Data("stale".utf8), expectedRevision: importedRevision)}
        let encryptedDossier = try Data(contentsOf: dossier)
        precondition(encryptedDossier.starts(with: ProfileStore.magic))
        try concurrentSaves(root)
        print("PASS: portable transfer, encryption, recovery, archive conflicts, import-to-save revision, legacy dossier and concurrent saves from two processes")
    }

    static func plainStorage(_ url: URL) -> ResearchDossierStorage {
        ResearchDossierStorage(dossier: url, archive: url.appendingPathExtension("ai-archive"),
            decode: {bytes,_ in bytes}, write: {try $0.write(to: $1, options: .atomic)})
    }

    static func concurrentSaves(_ root: URL) throws {
        let url = root.appendingPathComponent("legacy.json")
        let storage = plainStorage(url)
        let absent = try storage.load()
        precondition(absent.content == nil && absent.revision == "empty")
        let prior = #"{"format":"tickertwister-research","version":1,"entries":[]}"#
        try Data(prior.utf8).write(to: url) // A pre-revision, unencrypted dossier.
        let original = try storage.load()
        precondition(original.content == prior)
        var children = [Process]()
        let drafts = [prior + " ", prior + "\n"]
        for draft in drafts {
            let child = Process()
            child.executableURL = URL(fileURLWithPath: CommandLine.arguments[0])
            child.arguments = ["--save-concurrently", url.path, original.revision, draft]
            try child.run()
            children.append(child)
        }
        for child in children { child.waitUntilExit() }
        let statuses = children.map(\.terminationStatus)
        precondition(statuses.sorted() == [0, 2])
        let current = try storage.load()
        precondition(current.content == drafts[statuses.firstIndex(of: 0)!])
        let backup = try String(contentsOf: url.appendingPathExtension("backup"), encoding: .utf8)
        precondition(backup == prior)
        let final = try storage.save(Data(prior.utf8), expectedRevision: current.revision)
        let reopened = try storage.load()
        precondition(final == reopened.revision && reopened.content == prior)
    }
}
