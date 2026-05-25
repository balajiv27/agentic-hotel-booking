using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using HotelBooking.Api.Services;

namespace HotelBooking.Api.Controllers;

[ApiController]
[Route("api/agent")]
public class AgentController(AgentService agent) : ControllerBase
{
    [HttpPost("chat")]
    public async Task Chat([FromBody] ChatRequest req, CancellationToken ct)
    {
        Response.Headers.Append("Content-Type", "text/event-stream");
        Response.Headers.Append("Cache-Control", "no-cache");
        Response.Headers.Append("X-Accel-Buffering", "no");

        await foreach (var chunk in agent.RunAsync(req.Message, req.History ?? [], ct))
        {
            var data = JsonSerializer.Serialize(chunk, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });
            await Response.WriteAsync($"data: {data}\n\n", Encoding.UTF8, ct);
            await Response.Body.FlushAsync(ct);
        }

        await Response.WriteAsync("data: [DONE]\n\n", Encoding.UTF8, ct);
        await Response.Body.FlushAsync(ct);
    }
}

public record ChatRequest(string Message, List<ChatHistoryItem>? History);
