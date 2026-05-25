using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace HotelBooking.Api.AI.Providers;

public sealed class ClaudeProvider(IConfiguration config, HttpClient http) : IAIProvider
{
    private static readonly JsonSerializerOptions _opts = new() { PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower };

    public async Task<AIResponse> SendAsync(
        IReadOnlyList<AIMessage> messages,
        IReadOnlyList<ToolDefinition> tools,
        string systemPrompt,
        CancellationToken ct = default)
    {
        var apiKey = config["AI:ApiKey"] ?? throw new InvalidOperationException("AI:ApiKey not configured");
        var model = config["AI:Model"] ?? "claude-sonnet-4-6";
        var baseUrl = config["AI:BaseUrl"] ?? "https://api.anthropic.com";

        var body = new JsonObject
        {
            ["model"] = model,
            ["max_tokens"] = 4096,
            ["system"] = systemPrompt,
            ["messages"] = BuildMessages(messages),
            ["tools"] = BuildTools(tools)
        };

        var request = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/v1/messages")
        {
            Content = new StringContent(body.ToJsonString(), Encoding.UTF8, "application/json")
        };
        request.Headers.Add("x-api-key", apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");

        var response = await http.SendAsync(request, ct);
        var json = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
            throw new HttpRequestException($"Claude API error {response.StatusCode}: {json}");

        return ParseResponse(json);
    }

    private static JsonArray BuildMessages(IReadOnlyList<AIMessage> messages)
    {
        var arr = new JsonArray();
        foreach (var msg in messages)
        {
            if (msg.Role == "tool_result" && msg.ToolResults != null)
            {
                var content = new JsonArray();
                foreach (var tr in msg.ToolResults)
                {
                    content.Add(new JsonObject
                    {
                        ["type"] = "tool_result",
                        ["tool_use_id"] = tr.ToolUseId,
                        ["content"] = tr.Content
                    });
                }
                arr.Add(new JsonObject { ["role"] = "user", ["content"] = content });
            }
            else if (msg.Role == "assistant" && msg.ToolUses != null)
            {
                var content = new JsonArray();
                if (msg.Content != null)
                    content.Add(new JsonObject { ["type"] = "text", ["text"] = msg.Content });
                foreach (var tu in msg.ToolUses)
                {
                    content.Add(new JsonObject
                    {
                        ["type"] = "tool_use",
                        ["id"] = tu.Id,
                        ["name"] = tu.Name,
                        ["input"] = JsonNode.Parse(tu.Input.GetRawText())
                    });
                }
                arr.Add(new JsonObject { ["role"] = "assistant", ["content"] = content });
            }
            else
            {
                arr.Add(new JsonObject { ["role"] = msg.Role, ["content"] = msg.Content ?? "" });
            }
        }
        return arr;
    }

    private static JsonArray BuildTools(IReadOnlyList<ToolDefinition> tools)
    {
        var arr = new JsonArray();
        foreach (var t in tools)
        {
            arr.Add(new JsonObject
            {
                ["name"] = t.Name,
                ["description"] = t.Description,
                ["input_schema"] = JsonNode.Parse(t.InputSchema.GetRawText())
            });
        }
        return arr;
    }

    private static AIResponse ParseResponse(string json)
    {
        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;

        var stopReason = root.GetProperty("stop_reason").GetString() ?? "end_turn";
        var content = root.GetProperty("content");

        string? text = null;
        var toolUses = new List<ToolUse>();

        foreach (var block in content.EnumerateArray())
        {
            var type = block.GetProperty("type").GetString();
            if (type == "text")
                text = block.GetProperty("text").GetString();
            else if (type == "tool_use")
            {
                var id = block.GetProperty("id").GetString() ?? "";
                var name = block.GetProperty("name").GetString() ?? "";
                var input = block.GetProperty("input");
                toolUses.Add(new ToolUse(id, name, input.Clone()));
            }
        }

        return new AIResponse(stopReason, text, toolUses.Count > 0 ? toolUses : null);
    }
}
