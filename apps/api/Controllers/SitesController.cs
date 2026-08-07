using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Redpoll.Api.Sites;

namespace Redpoll.Api.Controllers;

[ApiController]
[Route("api/sites")]
public sealed class SitesController(ISiteRepository repository) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<SiteDocument>>> List(CancellationToken cancellationToken)
        => Ok(await repository.ListAsync(cancellationToken));

    [HttpGet("{id}")]
    public async Task<ActionResult<SiteDocument>> Get(string id, CancellationToken cancellationToken)
    {
        var site = await repository.GetAsync(id, cancellationToken);
        if (site is null) return NotFound();
        Response.Headers.ETag = $"\"{site.Version}\"";
        return Ok(site);
    }

    [HttpPost]
    public Task<ActionResult<SiteDocument>> Create([FromBody] SaveSiteRequest request, CancellationToken cancellationToken)
    {
        var id = ReadRequiredString(request.Document, "id");
        return Save(id, request with { ExpectedVersion = 0 }, cancellationToken);
    }

    [HttpPut("{id}")]
    public Task<ActionResult<SiteDocument>> Put(string id, [FromBody] SaveSiteRequest request, CancellationToken cancellationToken)
        => Save(id, request, cancellationToken);

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, [FromQuery] long? expectedVersion, CancellationToken cancellationToken)
    {
        try
        {
            return await repository.DeleteAsync(id, expectedVersion, cancellationToken) ? NoContent() : NotFound();
        }
        catch (SiteVersionConflictException conflict)
        {
            return Conflict(new { message = "El sitio cambió en otro cliente.", current = conflict.Current });
        }
    }

    private async Task<ActionResult<SiteDocument>> Save(string id, SaveSiteRequest request, CancellationToken cancellationToken)
    {
        if (request.Document.ValueKind != JsonValueKind.Object) return BadRequest(new { message = "document debe ser un objeto JSON." });
        var documentId = ReadRequiredString(request.Document, "id");
        if (!string.Equals(id, documentId, StringComparison.Ordinal)) return BadRequest(new { message = "El id de la ruta y el documento deben coincidir." });
        var name = ReadRequiredString(request.Document, "name");
        try
        {
            var site = await repository.UpsertAsync(id, name, request.Document, request.ExpectedVersion, cancellationToken);
            Response.Headers.ETag = $"\"{site.Version}\"";
            return Ok(site);
        }
        catch (SiteVersionConflictException conflict)
        {
            return Conflict(new { message = "El sitio cambió en otro cliente.", current = conflict.Current });
        }
    }

    private static string ReadRequiredString(JsonElement document, string property)
    {
        if (document.ValueKind == JsonValueKind.Object && document.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String)
        {
            var result = value.GetString();
            if (!string.IsNullOrWhiteSpace(result)) return result;
        }
        throw new BadHttpRequestException($"Falta el campo obligatorio '{property}'.", StatusCodes.Status400BadRequest);
    }
}
