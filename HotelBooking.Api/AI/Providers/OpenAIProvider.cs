using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace HotelBooking.Api.AI.Providers;

public sealed class OpenAIProvider(IConfiguration config, HttpClient http) : IAIProvider
{
    public async Task<AIResponse> SendAsync(
        IReadOnlyList<AIMessage> messages,
        IReadOnlyList<ToolDefinition> tools,
        string systemPrompt,
        CancellationToken ct = default)
    {
        var apiKey = config["AI:ApiKey"] ?? throw new InvalidOperationException("AI:ApiKey not configured");
        var model = config["AI:Model"] ?? "gpt-4o";
        var baseUrl = config["AI:BaseUrl"] ?? "https://api.openai.com";

        var msgs = new JsonArray();
        msgs.Add(new JsonObject { ["role"] = "system", ["content"] = systemPrompt });
        foreach (var m in BuildMessages(messages))
            msgs.Add(m);

        var body = new JsonObject
        {
            ["model"] = model,
            ["messages"] = msgs,
            ["tools"] = BuildTools(tools)
        };

        var request = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/v1/chat/completions")
        {
            Content = new StringContent(body.ToJsonString(), Encoding.UTF8, "application/json")
        };
        request.Headers.Add("Authorization", $"Bearer {apiKey}");

        var response = await http.SendAsync(request, ct);
        var json = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
            throw new HttpRequestException($"OpenAI API error {response.StatusCode}: {json}");

        return ParseResponse(json);
    }

    private static IEnumerable<JsonObject> BuildMessages(IReadOnlyList<AIMessage> messages)
    {
        foreach (var msg in messages)
        {
            if (msg.Role == "tool_result" && msg.ToolResults != null)
            {
                foreach (var tr in msg.ToolResults)
                    yield return new JsonObject
                    {
                        ["role"] = "tool",
                        ["tool_call_id"] = tr.ToolUseId,
                        ["content"] = tr.Content
                    };
            }
            else if (msg.Role == "assistant" && msg.ToolUses != null)
            {
                var toolCalls = new JsonArray();
                foreach (var tu in msg.ToolUses)
                {
                    toolCalls.Add(new JsonObject
                    {
                        ["id"] = tu.Id,
                        ["type"] = "function",
                        ["function"] = new JsonObject
                        {
                            ["name"] = tu.Name,
                            ["arguments"] = tu.Input.GetRawText()
                        }
                    });
                }
                var obj = new JsonObject { ["role"] = "assistant", ["tool_calls"] = toolCalls };
                if (msg.Content != null) obj["content"] = msg.Content;
                yield return obj;
            }
            else
            {
                yield return new JsonObject { ["role"] = msg.Role, ["content"] = msg.Content ?? "" };
            }
        }
    }

    private static JsonArray BuildTools(IReadOnlyList<ToolDefinition> tools)
    {
        var arr = new JsonArray();
        foreach (var t in tools)
        {
            arr.Add(new JsonObject
            {
                ["type"] = "function",
                ["function"] = new JsonObject
                {
                    ["name"] = t.Name,
                    ["description"] = t.Description,
                    ["parameters"] = JsonNode.Parse(t.InputSchema.GetRawText())
                }
            });
        }
        return arr;
    }

    private static AIResponse ParseResponse(string json)
    {
        using var doc = JsonDocument.Parse(json);
        var choice = doc.RootElement.GetProperty("choices")[0];
        var message = choice.GetProperty("message");
        var finishReason = choice.GetProperty("finish_reason").GetString() ?? "stop";

        string? text = null;
        if (message.TryGetProperty("content", out var contentEl) && contentEl.ValueKind != JsonValueKind.Null)
            text = contentEl.GetString();

        var toolUses = new List<ToolUse>();
        if (message.TryGetProperty("tool_calls", out var toolCallsEl))
        {
            foreach (var tc in toolCallsEl.EnumerateArray())
            {
                var id = tc.GetProperty("id").GetString() ?? "";
                var name = tc.GetProperty("function").GetProperty("name").GetString() ?? "";
                var argsJson = tc.GetProperty("function").GetProperty("arguments").GetString() ?? "{}";
                using var argsDoc = JsonDocument.Parse(argsJson);
                toolUses.Add(new ToolUse(id, name, argsDoc.RootElement.Clone()));
            }
        }

        var stopReason = finishReason == "tool_calls" ? "tool_use" : "end_turn";
        return new AIResponse(stopReason, text, toolUses.Count > 0 ? toolUses : null);
    }
}
