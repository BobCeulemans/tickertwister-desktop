// SPDX-License-Identifier: AGPL-3.0-only
import Foundation
import Security
@main struct ProfileStoreTests {
 static func check(_ value: @autoclosure () throws -> Bool) throws { let result=try value();precondition(result) }
 static func main() throws {
  let validID="12345678-1234-1234-1234-123456789abc"
  precondition(ProfileStore.isValidID(validID) && ProfileStore.isValidID(validID.uppercased()))
  for id in ["", "../research", "/tmp/escape", "..\\escape", "%2e%2e%2fescape",
             validID+"/../../escape", "../"+validID, validID+".json", validID+"\n",
             validID+"\0", validID+"\0/../../escape", validID+"/"] {
   precondition(!ProfileStore.isValidID(id), "Malformed path identifier accepted")
  }
  let root=URL(fileURLWithPath:NSTemporaryDirectory()).appendingPathComponent("tt-profile-tests-"+UUID().uuidString)
  defer{try? FileManager.default.removeItem(at:root)}
  let store=ProfileStore(root:root.appendingPathComponent("Profiles"))
  try FileManager.default.createDirectory(at:root,withIntermediateDirectories:true)
  let legacy=root.appendingPathComponent("legacy.json"),original=Data("{\"notes\":\"PRIVATE TEST NOTE\"}".utf8)
  try original.write(to:legacy)
  try store.create("Alice","correct horse battery staple",legacyFiles:[(legacy,"research.json")])
  let alice=store.active!,aliceFile=try store.privateURL("research.json")
  try check(store.read(aliceFile)==original)
  let disk=try Data(contentsOf:aliceFile)
  precondition(disk.starts(with:ProfileStore.magic));precondition(!String(decoding:disk,as:UTF8.self).contains("PRIVATE TEST NOTE"))
  try check(Data(contentsOf:legacy)==original)
  let encryptedSecret=try store.seal(Data("TEST-API-SECRET".utf8),context:"api")
  store.lock()
  do{_ = try store.read(aliceFile);fatalError("locked vault readable")}catch{}
  do{try store.login(alice.id,"wrong password");fatalError("wrong password accepted")}catch{}
  // A fresh instance simulates restarting; PBKDF2 remains the offline protection.
  let fresh=ProfileStore(root:store.root)
  try fresh.login(alice.id,"correct horse battery staple")
  try check(fresh.read(aliceFile)==original)
  try fresh.changePassword("a new strong test password")
  fresh.lock()
  do{try fresh.login(alice.id,"correct horse battery staple");fatalError("old password accepted")}catch{}
  let changed=ProfileStore(root:store.root)
  try changed.login(alice.id,"a new strong test password")
  try check(changed.unseal(encryptedSecret,context:"api")==Data("TEST-API-SECRET".utf8))
  changed.lock();try changed.create("Bob","second strong test password")
  let emptyPath=try changed.privateURL("research.json").path;precondition(!FileManager.default.fileExists(atPath:emptyPath))
  do{_ = try changed.read(aliceFile);fatalError("cross-profile read accepted")}catch{}
  do{_ = try changed.unseal(encryptedSecret,context:"api");fatalError("cross-profile secret accepted")}catch{}
  changed.lock();try changed.login(alice.id,"a new strong test password")
  var tampered=disk;tampered[tampered.count-1] ^= 1
  try tampered.write(to:aliceFile)
  do{_ = try changed.read(aliceFile);fatalError("tampered ciphertext accepted")}catch{}
  try disk.write(to:aliceFile)
  do{_ = try changed.unseal(encryptedSecret,context:"other");fatalError("wrong context accepted")}catch{}
  do{try changed.create("Alice","another long password");fatalError("duplicate user accepted")}catch{}
  let previous=changed.active!.id
  do{try changed.create("Failure","another long password",legacyFiles:[(root.appendingPathComponent("missing"),"research.json")]);fatalError("bad migration accepted")}catch{}
  precondition(changed.active?.id==previous);try check(changed.accounts().count==2)
  let index=try String(contentsOf:store.index,encoding:.utf8)
  precondition(!index.contains("password"));precondition(!index.contains("TEST-API-SECRET"))
  var invalidAccounts=try JSONSerialization.jsonObject(with:Data(index.utf8)) as! [[String:Any]]
  invalidAccounts[0]["id"]=alice.id+"\0/../escape"
  try JSONSerialization.data(withJSONObject:invalidAccounts).write(to:store.index,options:.atomic)
  do{_ = try changed.accounts();fatalError("malformed account path accepted")}catch{}
  try Data(index.utf8).write(to:store.index,options:.atomic)
  try check(changed.accounts().count==2)
  // Changes are made only to synthetic profiles below. Simulate Keychain cleanup without accessing it.
  let lifecycleRoot = root.appendingPathComponent("lifecycle")
  var removedKeys = [String]()
  let lifecycle = ProfileStore(root: lifecycleRoot, removeAccountKey: { removedKeys.append($0) })
  let credential = "local test password only"
  try lifecycle.create("First", credential)
  let first = lifecycle.active!
  let file = try lifecycle.privateURL("research.json")
  try lifecycle.write(original, to: file)
  try lifecycle.renameActive(to: " Renamed ", password: credential)
  try check(lifecycle.active?.name == "Renamed" && lifecycle.active?.id == first.id)
  try check(lifecycle.read(file) == original)
  do { try lifecycle.renameActive(to: "?", password: credential); fatalError("invalid name accepted") } catch {}
  lifecycle.lock()
  try lifecycle.create("Other", credential)
  let other = lifecycle.active!
  do { try lifecycle.renameActive(to: "rENamed", password: credential); fatalError("duplicate rename accepted") } catch {}
  do { try lifecycle.deleteActive(password: "incorrect"); fatalError("deleted with incorrect password") } catch {}
  try check(lifecycle.accounts().count == 2 && removedKeys.isEmpty)
  let pending = lifecycleRoot.appendingPathComponent(".removing-" + first.id)
  try FileManager.default.moveItem(at: lifecycle.directory(first), to: pending)
  let reopened = ProfileStore(root: lifecycleRoot, removeAccountKey: { removedKeys.append($0) })
  try reopened.login(first.id, credential)
  try check(reopened.active?.name == "Renamed" && reopened.read(file) == original)
  let deferred = ProfileStore(root: lifecycleRoot, removeAccountKey: { _ in throw lifecycle.failure("TEST_KEYCHAIN_LOCKED") })
  try deferred.login(first.id, credential)
  try deferred.deleteActive(password: credential)
  try check(deferred.active == nil && deferred.accounts().map(\.id) == [other.id])
  try check(FileManager.default.fileExists(atPath: pending.path))
  let cleaned = ProfileStore(root: lifecycleRoot, removeAccountKey: { removedKeys.append($0) })
  try check(removedKeys == [first.id] && !FileManager.default.fileExists(atPath: pending.path))
  try cleaned.login(other.id, credential)
  try cleaned.deleteActive(password: credential)
  try check(cleaned.accounts().isEmpty && removedKeys == [first.id, other.id])
  // Both copies can be open while their password dialogs are displayed.
  let shared = root.appendingPathComponent("concurrent")
  let firstCopy = ProfileStore(root: shared, removeAccountKey: { _ in })
  let secondCopy = ProfileStore(root: shared, removeAccountKey: { _ in })
  try firstCopy.create("Original", credential)
  let id = firstCopy.active!.id
  try secondCopy.login(id, credential)
  try secondCopy.renameActive(to: "New name", password: credential)
  let newPassword = "new test password only"
  try firstCopy.changePassword(newPassword)
  try check(firstCopy.accounts().first?.name == "New name")
  do { try secondCopy.changePassword("another test password"); fatalError("stale password change accepted") } catch {}
  try secondCopy.login(id, newPassword)
  try secondCopy.deleteActive(password: newPassword)
  do { try firstCopy.changePassword(credential); fatalError("password change accepted after deletion") } catch {}
  // Legacy OpenAI service and account identifiers remain readable; other providers use disjoint entries.
  let services = try AIProvider.allCases.map { try changed.keychainQuery($0)[kSecAttrService as String] as! String }
  precondition(services.first == "be.bobceulemans.tickertwister.openai.v5" && Set(services).count == 3)
  try check(changed.keychainQuery(.gemini)[kSecAttrAccount as String] as? String == previous)
  // Optional isolated Keychain integration. Only this random account item is touched.
  if CommandLine.arguments.contains("--keychain") {
   try changed.saveAPIKey("sk-test-not-a-real-api-key")
   try check(changed.loadAPIKey()=="sk-test-not-a-real-api-key")
   try changed.saveAPIKey("gemini-fixture-only",provider:.gemini)
   try changed.saveAPIKey("claude-fixture-only",provider:.claude)
   try changed.forgetAPIKey(.gemini)
   try check(changed.loadAPIKey(.gemini)==nil)
   try check(changed.loadAPIKey(.claude)=="claude-fixture-only")
   try check(changed.loadAPIKey()=="sk-test-not-a-real-api-key")
   try changed.forgetAPIKey(.claude)
   try changed.forgetAPIKey();try check(changed.loadAPIKey()==nil)
  }
  print("PASS: strict path identifiers, account-index validation, encryption, locked access, wrong password, relaunch, password change, profile isolation, tamper detection, associated context, atomic migration rollback, legacy preservation, authenticated rename and removal, recovery and isolated Keychain cleanup" )
 }
}
