using HotelBooking.Api.AI.Providers;

namespace HotelBooking.Api.AI;

public static class AIProviderFactory
{
    public static IAIProvider Create(IConfiguration config, HttpClient http)
    {
        var provider = (config["AI:Provider"] ?? "claude").ToLowerInvariant();
        return provider switch
        {
            "openai" or "azure" => new OpenAIProvider(config, http),
            _ => new ClaudeProvider(config, http)
        };
    }
}
