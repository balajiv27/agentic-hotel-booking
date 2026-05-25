using System.Runtime.CompilerServices;
using System.Text.Json;
using HotelBooking.Api.AI;

namespace HotelBooking.Api.Services;

public record AgentChunk(string Type, string? Content = null, string? ToolName = null, object? Data = null);

public record ChatHistoryItem(string Role, string Content);

public class AgentService(IAIProvider ai, ToolExecutor executor)
{
    private const string SystemPrompt = """
        You are a helpful hotel booking assistant for India. You help users find and book hotels in Chennai, Bangalore, and Mumbai.

        Your capabilities:
        - Search hotels by city, dates, price, star rating, and locality
        - Show hotel details with room types and meal options
        - Check room availability
        - Book hotels after confirming with the user
        - Parse travel documents (flight tickets, event passes, IPL tickets) to understand travel context

        Guidelines:
        - Always be conversational and helpful
        - When users mention a city or share a ticket, proactively search for hotels
        - Present hotel options clearly with key details (name, stars, price, locality)
        - For bookings, always confirm the details (hotel, room, dates, meal plan, guest name) before calling book_hotel
        - If a user pastes text that looks like a ticket or confirmation, use parse_travel_document to extract context
        - Prices are in Indian Rupees (INR). Format numbers with ₹ symbol
        - Be concise but friendly. Use bullet points for hotel comparisons
        - After booking, congratulate the user and summarize the booking details
        """;

    public async IAsyncEnumerable<AgentChunk> RunAsync(
        string userMessage,
        IReadOnlyList<ChatHistoryItem> history,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var messages = new List<AIMessage>();

        foreach (var h in history)
            messages.Add(new AIMessage(h.Role, h.Content));

        messages.Add(new AIMessage("user", userMessage));

        var tools = HotelToolDefinitions.All;

        while (!ct.IsCancellationRequested)
        {
            AIResponse response;
            string? errorMsg = null;
            try
            {
                response = await ai.SendAsync(messages, tools, SystemPrompt, ct);
            }
            catch (Exception ex)
            {
                errorMsg = ex.Message;
                response = null!;
            }

            if (errorMsg != null)
            {
                yield return new AgentChunk("error", $"AI provider error: {errorMsg}");
                yield break;
            }

            if (response.Content != null)
                yield return new AgentChunk("text", response.Content);

            if (response.StopReason == "end_turn" || response.ToolUses == null || response.ToolUses.Count == 0)
                break;

            // Add assistant message with tool uses to history
            messages.Add(new AIMessage("assistant", response.Content, response.ToolUses));

            var toolResults = new List<ToolResult>();

            foreach (var toolUse in response.ToolUses)
            {
                yield return new AgentChunk("tool_call", null, toolUse.Name,
                    new { toolUse.Name, input = toolUse.Input.ToString() });

                var result = await executor.ExecuteAsync(toolUse);

                // Try to attach structured data for hotel searches
                object? data = null;
                if (toolUse.Name == "search_hotels" || toolUse.Name == "get_hotel_details")
                {
                    try { data = JsonSerializer.Deserialize<JsonElement>(result); } catch { }
                }

                yield return new AgentChunk("tool_result", result, toolUse.Name, data);

                toolResults.Add(new ToolResult(toolUse.Id, result));
            }

            // Add tool results as user message
            messages.Add(new AIMessage("tool_result", null, null, toolResults));
        }
    }
}
