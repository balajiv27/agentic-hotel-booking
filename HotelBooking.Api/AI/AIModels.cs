using System.Text.Json;

namespace HotelBooking.Api.AI;

public record AIMessage(
    string Role,
    string? Content = null,
    IReadOnlyList<ToolUse>? ToolUses = null,
    IReadOnlyList<ToolResult>? ToolResults = null);

public record AIResponse(
    string StopReason,
    string? Content,
    IReadOnlyList<ToolUse>? ToolUses);

public record ToolUse(string Id, string Name, JsonElement Input);

public record ToolResult(string ToolUseId, string Content);

public record ToolDefinition(string Name, string Description, JsonElement InputSchema);
