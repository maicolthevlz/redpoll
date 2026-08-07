using System.Text.Json;

namespace Redpoll.Api.Sites;

public sealed record SiteDocument(
    string Id,
    string Name,
    long Version,
    DateTimeOffset UpdatedAt,
    JsonElement Document);

public sealed record SaveSiteRequest(JsonElement Document, long? ExpectedVersion = null);

public sealed class SiteVersionConflictException(SiteDocument? current) : Exception
{
    public SiteDocument? Current { get; } = current;
}
