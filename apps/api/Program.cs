using Redpoll.Api.Sites;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<ISiteRepository>(_ => new FileSiteRepository(
    builder.Configuration["SiteStore:Path"] ?? Path.Combine(builder.Environment.ContentRootPath, "App_Data", "sites.json"),
    TimeProvider.System));

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("StudioLocal", policy =>
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors("StudioLocal");
app.MapControllers();

app.Run();

public partial class Program;
