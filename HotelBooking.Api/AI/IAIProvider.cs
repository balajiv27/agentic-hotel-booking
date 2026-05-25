namespace HotelBooking.Api.AI;

public interface IAIProvider
{
    Task<AIResponse> SendAsync(
        IReadOnlyList<AIMessage> messages,
        IReadOnlyList<ToolDefinition> tools,
        string systemPrompt,
        CancellationToken ct = default);
}
