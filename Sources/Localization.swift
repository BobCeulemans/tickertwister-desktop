// SPDX-License-Identifier: AGPL-3.0-only
import Foundation
// Shared, editable catalogs. Language changes never touch financial data or secrets.
enum Localization {
    static let languages=["nl","en","fr","de","es","it","pt"]
    static let systemLanguage: String = {
        let preferred=Locale.preferredLanguages.first ?? "en"
        let code=preferred.lowercased().components(separatedBy:CharacterSet(charactersIn:"-_")).first ?? ""
        return languages.contains(code) ? code:"en"
    }()
    static var current=UserDefaults.standard.string(forKey:"appLanguage").flatMap{languages.contains($0) ? $0:nil} ?? systemLanguage
    private static let catalogs = NSCache<NSString, NSDictionary>()
    private static func catalog(_ code: String) -> NSDictionary? {
        guard languages.contains(code) else {return nil}
        let cacheKey = code as NSString
        if let existing = catalogs.object(forKey: cacheKey) { return existing }
        let url=Bundle.main.resourceURL?.appendingPathComponent("Locales/\(code).json")
        let data=url.flatMap {try? Data(contentsOf:$0)}
        let values=data.flatMap {try? JSONSerialization.jsonObject(with:$0) as? [String:String]} ?? [:]
        let catalog = values as NSDictionary
        catalogs.setObject(catalog, forKey: cacheKey)
        return catalog
    }
    static func text(_ key:String,_ language:String?=nil)->String {
        let translated = catalog(language ?? current)?[key] as? String
        return translated ?? (catalog("en")?[key] as? String) ?? key
    }
}
