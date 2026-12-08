// SPDX-License-Identifier: AGPL-3.0-only
import Foundation

@main struct AIProviderTests {
    typealias Object = [String: Any]
    static func main() throws {
        precondition(AIProvider.selected(nil) == .openai && AIProvider.selected("claude") == .claude)
        precondition(AIProvider.selected("unknown") == nil && AIProvider.selected(NSNull()) == nil)
        let sections = Dictionary(uniqueKeysWithValues:AIProvider.sectionNames.map { ($0, "Test section") })
        var result: Object = sections
        result["assessments"] = [["symbol":"TEST", "status":"watch", "strengths":"Test S", "weaknesses":"Test W",
                                  "opportunities":"Test O", "threats":"Test T"]]
        let text = String(decoding:try JSONSerialization.data(withJSONObject:result),as:UTF8.self)
        for provider in AIProvider.allCases {
            let model = provider.models[0]
            var params: Object = ["model":model, "instructions":"Instruction", "input":"SYNTHETIC",
                                  "reasoning":["effort":"medium"], "max_output_tokens":8192]
            let request = try provider.request(params,key:"SYNTHETIC-KEY",assessments:true)
            precondition(!request.url!.absoluteString.contains("SYNTHETIC") && request.httpMethod == "POST")
            let body = try JSONSerialization.jsonObject(with:request.httpBody!) as! Object
            let raw = String(decoding:request.httpBody!,as:UTF8.self)
            precondition(!raw.contains("SYNTHETIC-KEY") && !raw.contains("translationOf"))
            let response, refusal, truncated, malformed: Object
            func output(_ text: String) -> [Object] { [["content":[["type":"output_text","text":text]]]] }
            let host = request.url!.host
            switch provider {
            case .openai:
                precondition(host=="api.openai.com" && request.value(forHTTPHeaderField:"Authorization")=="Bearer SYNTHETIC-KEY")
                precondition(body["input"] as? String=="SYNTHETIC" && body["store"] as? Bool==false && body["tools"]==nil)
                response = ["status":"completed","output":output(text),"model":model]
                refusal = ["status":"completed","output":[["content":[["type":"refusal"]]]]]
                truncated = ["status":"incomplete"]
                malformed = ["status":"completed","output":output("{}")]
            case .gemini:
                precondition(host=="generativelanguage.googleapis.com" && request.value(forHTTPHeaderField:"x-goog-api-key")=="SYNTHETIC-KEY")
                let contents = body["contents"] as! [Object]
                precondition((contents[0]["parts"] as! [[String:String]])[0]["text"]=="SYNTHETIC")
                precondition((body["generationConfig"] as? Object)?["responseJsonSchema"] != nil)
                func candidate(_ text: String) -> [Object] { [["finishReason":"STOP","content":["parts":[["thought":true,"text":"hidden"] as Object,["text":text]]]]] }
                response = ["candidates":candidate(text),"modelVersion":model]
                refusal = ["promptFeedback":["blockReason":"SAFETY"]]
                truncated = ["candidates":[["finishReason":"MAX_TOKENS"]]]
                malformed = ["candidates":candidate("{}")]
            case .claude:
                precondition(host=="api.anthropic.com" && request.value(forHTTPHeaderField:"x-api-key")=="SYNTHETIC-KEY")
                precondition(request.value(forHTTPHeaderField:"anthropic-version")=="2023-06-01")
                precondition((body["messages"] as? [[String:String]])?.first?["content"]=="SYNTHETIC")
                precondition((body["output_config"] as? Object)?["format"] != nil)
                response = ["stop_reason":"end_turn","content":[["type":"text","text":text]],"model":model]
                truncated = ["stop_reason":"max_tokens"]
                refusal = ["stop_reason":"refusal"]
                malformed = ["stop_reason":"end_turn","content":[["type":"text","text":"{}"]]]
            }
            let normalized = try provider.normalize(response,requestedModel:model,assessmentSymbols:["TEST"])
            precondition(normalized["model"] as? String==model && normalized["status"] as? String=="completed")
            for (bad, expected) in [(refusal,AIReplyError.refusal),(truncated,.incomplete),(malformed,.invalid)] {
                do { _ = try provider.normalize(bad,requestedModel:model); fatalError("Invalid response was archived") }
                catch let error as AIReplyError { precondition(error == expected) }
            }
            params["model"] = "not-allowed"
            do { _ = try provider.request(params,key:"fixture");fatalError("Unknown model accepted") }
            catch AIReplyError.invalidRequest { }
        }
        print("PASS: three offline provider request formats, credentials and model routing, structured replies, refused, truncated and invalid responses.")
    }
}
