using Microsoft.AspNetCore.Mvc;
using Redpoll.Api.Controllers;
using Xunit;

namespace Redpoll.Api.Tests;

public sealed class HealthControllerTests
{
    [Fact]
    public void Get_ReturnsAnObservableHealthyResponse()
    {
        var controller = new HealthController(TimeProvider.System);

        var result = controller.Get();

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<HealthResponse>(ok.Value);
        Assert.Equal("ok", response.Status);
        Assert.Equal("redpoll-api", response.Service);
    }
}
