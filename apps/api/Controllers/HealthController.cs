using Microsoft.AspNetCore.Mvc;

namespace Redpoll.Api.Controllers;

[ApiController]
[Route("api/health")]
public sealed class HealthController(TimeProvider timeProvider) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<HealthResponse>(StatusCodes.Status200OK)]
    public ActionResult<HealthResponse> Get()
    {
        return Ok(new HealthResponse("ok", "redpoll-api", timeProvider.GetUtcNow()));
    }
}

public sealed record HealthResponse(string Status, string Service, DateTimeOffset Timestamp);
