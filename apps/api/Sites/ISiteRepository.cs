using System.Text.Json;

namespace Redpoll.Api.Sites;

public interface ISiteRepository
{
    Task<IReadOnlyList<SiteDocument>> ListAsync(CancellationToken cancellationToken = default);
    Task<SiteDocument?> GetAsync(string id, CancellationToken cancellationToken = default);
    Task<SiteDocument> UpsertAsync(string id, string name, JsonElement document, long? expectedVersion, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(string id, long? expectedVersion, CancellationToken cancellationToken = default);
}
