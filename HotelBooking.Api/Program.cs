using HotelBooking.Api.AI;
using HotelBooking.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase);

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:5173"])
     .AllowAnyMethod()
     .AllowAnyHeader()));

// Hotel data — loaded once at startup
builder.Services.AddSingleton<HotelService>(sp =>
{
    var env = sp.GetRequiredService<IWebHostEnvironment>();
    var service = new HotelService();
    service.LoadData(Path.Combine(env.ContentRootPath, "Data", "hotels.json"));
    return service;
});

builder.Services.AddSingleton<BookingService>();

// AI provider — thin HttpClient, provider selected by config
builder.Services.AddHttpClient();
builder.Services.AddSingleton<IAIProvider>(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    var http = sp.GetRequiredService<IHttpClientFactory>().CreateClient();
    return AIProviderFactory.Create(config, http);
});

builder.Services.AddSingleton<ToolExecutor>();
builder.Services.AddSingleton<AgentService>();

var app = builder.Build();

app.UseCors();
app.MapControllers();

app.Run();
