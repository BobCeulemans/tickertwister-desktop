// SPDX-License-Identifier: AGPL-3.0-only
import Foundation

private typealias Object = [String: Any]

enum AIReplyError: String, Error {
    case invalidRequest = "INVALID_AI_REQUEST"
    case invalid = "AI_INVALID_OUTPUT"
    case incomplete = "AI_INCOMPLETE"
    case refusal = "AI_REFUSAL"
}

final class AIConnectionDelegate: NSObject, URLSessionTaskDelegate {
    // All API URLs are final. A redirected request must never carry an API credential.
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

extension AIProvider {
    static func selected(_ value: Any?) -> AIProvider? {
        guard let value else { return .openai } // Requests from the previous Desktop version.
        guard let id = value as? String else { return nil }
        return AIProvider(rawValue:id)
    }

    var name: String {
        switch self {
        case .openai: return "OpenAI"
        case .gemini: return "Google Gemini"
        case .claude: return "Anthropic Claude"
        }
    }

    var models: [String] {
        switch self {
        case .openai: return ["gpt-6-luna", "gpt-6.1-sol", "gpt-6-astra"]
        case .gemini: return ["gemini-3.5-flash-lite"]
        case .claude: return ["claude-sonnet-5-5"]
        }
    }

    static let sectionNames = ["comparability", "profitability", "balance_sheet", "cash_flow", "conclusion", "follow_up", "limitations"]

    static let swotNames = ["strengths", "weaknesses", "opportunities", "threats"]
    static let researchStatuses = ["candidate", "hard", "reject", "watch"]

    private func reportSchema(assessments: Bool) -> Object {
        var properties: Object = Dictionary(uniqueKeysWithValues: Self.sectionNames.map { field in
            (field, self == .openai ? ["type":"string", "maxLength":1300] as Object : ["type":"string"] as Object)
        })
        if assessments {
            var fields: Object = Dictionary(uniqueKeysWithValues: Self.swotNames.map { ($0, ["type":"string"]) })
            fields["symbol"] = ["type":"string"]
            fields["status"] = ["type":"string", "enum":Self.researchStatuses] as Object
            let row: Object = ["type":"object", "additionalProperties":false,
                               "required":["symbol","status"] + Self.swotNames, "properties":fields]
            properties["assessments"] = ["type":"array", "items":row] as Object
        }
        return ["type":"object", "additionalProperties":false, "required":Self.sectionNames + (assessments ? ["assessments"] : []),
                "properties":properties]
    }

    func request(_ parameters: [String: Any], key: String, assessments: Bool = false) throws -> URLRequest {
        guard let model = parameters["model"] as? String, models.contains(model),
              let input = parameters["input"] as? String, input.utf8.count <= 64000,
              let instruction = parameters["instructions"] as? String, instruction.utf8.count <= 16000,
              let limit = parameters["max_output_tokens"] as? Int, [4096,8192,16384].contains(limit),
              let reasoning = parameters["reasoning"] as? Object,
              let effort = reasoning["effort"] as? String, ["low","medium","high"].contains(effort)
        else { throw AIReplyError.invalidRequest }

        let schema = reportSchema(assessments: assessments)
        let url: URL
        let headers: [String: String]
        let body: Object
        switch self {
        case .openai:
            url = URL(string:"https://api.openai.com/v1/responses")!
            headers = ["Authorization":"Bearer " + key]
            body = ["model":model, "store":false, "reasoning":["effort":effort], "max_output_tokens":limit,
                    "instructions":instruction, "input":input,
                    "text":["format":["type":"json_schema","name":"financial_comparison","strict":true,"schema":schema] as Object]]
        case .gemini:
            url = URL(string:"https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent")!
            headers = ["x-goog-api-key":key]
            body = ["systemInstruction":["parts":[["text":instruction]]],
                    "contents":[["role":"user","parts":[["text":input]]] as Object],
                    "generationConfig":["maxOutputTokens":limit, "responseMimeType":"application/json",
                                        "responseJsonSchema":schema] as Object]
        case .claude:
            url = URL(string:"https://api.anthropic.com/v1/messages")!
            headers = ["x-api-key":key, "anthropic-version":"2023-06-01"]
            body = ["model":model, "system":instruction, "max_tokens":limit,
                    "messages":[["role":"user","content":input]],
                    "output_config":["format":["type":"json_schema","schema":schema] as Object] as Object]
        }
        var request = URLRequest(url:url)
        request.httpMethod = "POST"
        request.setValue("application/json",forHTTPHeaderField:"Content-Type")
        for (header, value) in headers { request.setValue(value,forHTTPHeaderField:header) }
        request.httpBody = try JSONSerialization.data(withJSONObject:body)
        return request
    }

    /// Keep a single validated archive format for old and new reports.
    func normalize(_ reply: [String: Any], requestedModel: String, assessmentSymbols: [String]? = nil, translatedStatuses: [String:String]? = nil) throws -> [String: Any] {
        let model: String
        let text: String
        var usage: Object = [:]
        switch self {
        case .openai:
            guard reply["status"] as? String == "completed" else { throw AIReplyError.incomplete }
            let content = (reply["output"] as? [Object] ?? []).flatMap { $0["content"] as? [Object] ?? [] }
            guard !content.contains(where: { $0["type"] as? String == "refusal" }) else { throw AIReplyError.refusal }
            text = content.filter { $0["type"] as? String == "output_text" }.compactMap { $0["text"] as? String }.joined()
            model = reply["model"] as? String ?? requestedModel
            usage = reply["usage"] as? Object ?? [:]
        case .gemini:
            if let feedback = reply["promptFeedback"] as? Object, feedback["blockReason"] as? String != nil { throw AIReplyError.refusal }
            guard let candidate = (reply["candidates"] as? [Object])?.first else { throw AIReplyError.invalid }
            let finish = candidate["finishReason"] as? String
            if ["SAFETY","RECITATION","PROHIBITED_CONTENT","BLOCKLIST","SPII"].contains(finish ?? "") { throw AIReplyError.refusal }
            guard finish == "STOP" else { throw AIReplyError.incomplete }
            let parts = (candidate["content"] as? Object)?["parts"] as? [Object] ?? []
            text = parts.filter { $0["thought"] as? Bool != true }.compactMap { $0["text"] as? String }.joined()
            model = reply["modelVersion"] as? String ?? requestedModel
            let counts = reply["usageMetadata"] as? Object ?? [:]
            usage["input_tokens"] = counts["promptTokenCount"]
            let thoughts = counts["thoughtsTokenCount"] as? Int
            if let output = counts["candidatesTokenCount"] as? Int { usage["output_tokens"] = output + (thoughts ?? 0) }
            if let thoughts { usage["output_tokens_details"] = ["reasoning_tokens":thoughts] }
            if let cached = counts["cachedContentTokenCount"] { usage["input_tokens_details"] = ["cached_tokens":cached] }
        case .claude:
            let finish = reply["stop_reason"] as? String
            if finish == "refusal" { throw AIReplyError.refusal }
            guard finish == "end_turn" else { throw AIReplyError.incomplete }
            text = (reply["content"] as? [Object] ?? []).filter { $0["type"] as? String == "text" }.compactMap { $0["text"] as? String }.joined()
            model = reply["model"] as? String ?? requestedModel
            let counts = reply["usage"] as? Object ?? [:]
            if let base = counts["input_tokens"] as? Int {
                usage["input_tokens"] = base + (counts["cache_read_input_tokens"] as? Int ?? 0) + (counts["cache_creation_input_tokens"] as? Int ?? 0)
            }
            usage["output_tokens"] = counts["output_tokens"]
            if let cached = counts["cache_read_input_tokens"] { usage["input_tokens_details"] = ["cached_tokens":cached] }
        }
        guard let result = (try? JSONSerialization.jsonObject(with:Data(text.utf8))) as? Object,
              Set(result.keys) == Set(Self.sectionNames + (assessmentSymbols == nil ? [] : ["assessments"])),
              Self.sectionNames.allSatisfy({ field in
                  guard let value = result[field] as? String else { return false }
                  return !value.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty && value.utf16.count <= 1300
              }) else { throw AIReplyError.invalid }
        if let symbols = assessmentSymbols {
            guard let rows = result["assessments"] as? [[String:String]], rows.count == symbols.count,
                  Set(rows.compactMap { $0["symbol"] }) == Set(symbols), Set(symbols).count == symbols.count
            else { throw AIReplyError.invalid }
            for row in rows {
                guard Set(row.keys) == Set(["symbol","status"] + Self.swotNames),
                      let symbol = row["symbol"], let status = row["status"], Self.researchStatuses.contains(status),
                      translatedStatuses == nil || translatedStatuses?[symbol] == status,
                      Self.swotNames.allSatisfy({ field in
                          guard let value = row[field] else { return false }
                          return !value.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty && value.utf16.count <= 480
                      }) else { throw AIReplyError.invalid }
            }
        }
        return ["model":model, "status":"completed", "usage":usage,
                "output":[["type":"message","content":[["type":"output_text","text":text]]]]]
    }
}
