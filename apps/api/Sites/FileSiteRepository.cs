using System.Text.Json;

namespace Redpoll.Api.Sites;

public sealed class FileSiteRepository : ISiteRepository
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web) { WriteIndented = true };
    private readonly string _path;
    private readonly TimeProvider _clock;
    private readonly SemaphoreSlim _gate = new(1, 1);

    public FileSiteRepository(string path, TimeProvider clock)
    {
        _path = Path.GetFullPath(path);
        _clock = clock;
    }

    public async Task<IReadOnlyList<SiteDocument>> ListAsync(CancellationToken cancellationToken = default)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            return (await ReadAllAsync(cancellationToken))
                .OrderByDescending(site => site.UpdatedAt)
                .Select(Clone)
                .ToArray();
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<SiteDocument?> GetAsync(string id, CancellationToken cancellationToken = default)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            var match = (await ReadAllAsync(cancellationToken)).FirstOrDefault(site => site.Id == id);
            return match is null ? null : Clone(match);
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<SiteDocument> UpsertAsync(string id, string name, JsonElement document, long? expectedVersion, CancellationToken cancellationToken = default)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            var sites = await ReadAllAsync(cancellationToken);
            var index = sites.FindIndex(site => site.Id == id);
            var current = index >= 0 ? sites[index] : null;
            var versionMatches = expectedVersion switch
            {
                null => true,
                0 => current is null,
                _ => current?.Version == expectedVersion.Value,
            };
            if (!versionMatches)
            {
                throw new SiteVersionConflictException(current is null ? null : Clone(current));
            }

            var saved = new SiteDocument(
                id,
                name,
                (current?.Version ?? 0) + 1,
                _clock.GetUtcNow(),
                document.Clone());
            if (index >= 0) sites[index] = saved;
            else sites.Add(saved);
            await WriteAllAsync(sites, cancellationToken);
            return Clone(saved);
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<bool> DeleteAsync(string id, long? expectedVersion, CancellationToken cancellationToken = default)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            var sites = await ReadAllAsync(cancellationToken);
            var index = sites.FindIndex(site => site.Id == id);
            if (index < 0) return false;
            var current = sites[index];
            if (expectedVersion.HasValue && current.Version != expectedVersion.Value)
            {
                throw new SiteVersionConflictException(Clone(current));
            }
            sites.RemoveAt(index);
            await WriteAllAsync(sites, cancellationToken);
            return true;
        }
        finally
        {
            _gate.Release();
        }
    }

    private async Task<List<SiteDocument>> ReadAllAsync(CancellationToken cancellationToken)
    {
        if (!File.Exists(_path)) return [];
        await using var stream = File.OpenRead(_path);
        return await JsonSerializer.DeserializeAsync<List<SiteDocument>>(stream, JsonOptions, cancellationToken) ?? [];
    }

    private async Task WriteAllAsync(List<SiteDocument> sites, CancellationToken cancellationToken)
    {
        var directory = Path.GetDirectoryName(_path) ?? throw new InvalidOperationException("La ruta del almacén no tiene directorio.");
        Directory.CreateDirectory(directory);
        var temporaryPath = Path.Combine(directory, $".{Path.GetFileName(_path)}.{Guid.NewGuid():N}.tmp");
        try
        {
            await using (var stream = new FileStream(temporaryPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 65536, FileOptions.Asynchronous))
            {
                await JsonSerializer.SerializeAsync(stream, sites, JsonOptions, cancellationToken);
                await stream.FlushAsync(cancellationToken);
            }
            if (File.Exists(_path))
            {
                try
                {
                    File.Replace(temporaryPath, _path, null, true);
                }
                catch (Exception error) when (error is IOException or UnauthorizedAccessException or PlatformNotSupportedException)
                {
                    File.Copy(temporaryPath, _path, true);
                }
            }
            else
            {
                File.Move(temporaryPath, _path);
            }
        }
        finally
        {
            if (File.Exists(temporaryPath)) File.Delete(temporaryPath);
        }
    }

    private static SiteDocument Clone(SiteDocument source) => source with { Document = source.Document.Clone() };
}
