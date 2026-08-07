using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Redpoll.Api.Controllers;
using Redpoll.Api.Sites;
using Xunit;

namespace Redpoll.Api.Tests;

public sealed class SitesControllerTests
{
    [Fact]
    public async Task Crud_PersistsAndProtectsConcurrentUpdates()
    {
        var root = Path.Combine(Path.GetTempPath(), $"redpoll-api-tests-{Guid.NewGuid():N}");
        var path = Path.Combine(root, "sites.json");
        try
        {
            var repository = new FileSiteRepository(path, TimeProvider.System);
            var controller = Controller(repository);
            var document = JsonDocument.Parse("""
                {"id":"site-1","name":"Nébula","schemaVersion":5,"homePageId":"home","pages":[]}
                """).RootElement.Clone();

            var cancellationToken = TestContext.Current.CancellationToken;
            var createdAction = await controller.Put("site-1", new SaveSiteRequest(document, 0), cancellationToken);
            var created = Assert.IsType<SiteDocument>(Assert.IsType<OkObjectResult>(createdAction.Result).Value);
            Assert.Equal(1, created.Version);

            var persistedRepository = new FileSiteRepository(path, TimeProvider.System);
            var persisted = await persistedRepository.GetAsync("site-1", cancellationToken);
            Assert.Equal("Nébula", persisted?.Name);
            Assert.Equal(5, persisted?.Document.GetProperty("schemaVersion").GetInt32());

            var conflictAction = await Controller(persistedRepository).Put("site-1", new SaveSiteRequest(document, 0), cancellationToken);
            Assert.IsType<ConflictObjectResult>(conflictAction.Result);

            var deleted = await Controller(persistedRepository).Delete("site-1", 1, cancellationToken);
            Assert.IsType<NoContentResult>(deleted);
            Assert.Empty(await persistedRepository.ListAsync(cancellationToken));
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, true);
        }
    }

    /// <summary>
    /// El repositorio guarda el documento como JSON opaco y sólo exige `id` y
    /// `name`. Esta prueba fija que el documento v3 —schema 7, con su árbol de
    /// nodos, su shell y su catálogo de medios— entra y vuelve intacto, para que
    /// el cambio de formato del cliente no dependa de un despliegue del backend.
    /// </summary>
    [Fact]
    public async Task Accepts_SchemaSevenDocument_AndReturnsItUnchanged()
    {
        var root = Path.Combine(Path.GetTempPath(), $"redpoll-api-tests-{Guid.NewGuid():N}");
        var path = Path.Combine(root, "sites.json");
        try
        {
            var repository = new FileSiteRepository(path, TimeProvider.System);
            var cancellationToken = TestContext.Current.CancellationToken;
            var document = JsonDocument.Parse("""
                {
                  "schemaVersion": 7,
                  "id": "site-v3",
                  "name": "Fuego y Sal",
                  "slug": "fuego-y-sal",
                  "templateId": "maximal",
                  "createdAt": "2026-08-01T10:00:00.000Z",
                  "updatedAt": "2026-08-01T10:00:00.000Z",
                  "theme": { "primary": "#e52c4f", "font": "Georgia", "radius": 18 },
                  "shell": {},
                  "assets": [{ "id": "builtin:fuego-y-sal:hero-food", "kind": "image", "width": 1200, "height": 800 }],
                  "settings": { "locale": "es", "navigationFromPages": true },
                  "pages": [{
                    "id": "page-1", "title": "Inicio", "slug": "/", "home": true, "order": 0,
                    "navigation": { "visible": true, "label": "Inicio", "order": 0 },
                    "sections": [{
                      "id": "sec-1", "type": "section", "name": "Hero", "role": "hero", "variant": "hero-restaurant",
                      "decor": [{ "slot": "behind-media", "kind": "blob", "intensity": "bold" }],
                      "children": [{
                        "id": "sec-1--container", "type": "container", "name": "Contenido",
                        "children": [{
                          "id": "b-1", "type": "heading", "name": "heading", "text": "Sabor que se siente", "level": 1,
                          "style": { "spacing": { "paddingBlock": { "mode": "custom", "value": 40, "unit": "px" } } }
                        }]
                      }]
                    }]
                  }]
                }
                """).RootElement.Clone();

            var savedAction = await Controller(repository).Put("site-v3", new SaveSiteRequest(document, 0), cancellationToken);
            var saved = Assert.IsType<SiteDocument>(Assert.IsType<OkObjectResult>(savedAction.Result).Value);
            Assert.Equal(1, saved.Version);
            Assert.Equal("Fuego y Sal", saved.Name);

            // Se relee desde disco: lo que vuelve tiene que ser el mismo árbol.
            var reopened = await new FileSiteRepository(path, TimeProvider.System).GetAsync("site-v3", cancellationToken);
            var stored = reopened!.Document;
            Assert.Equal(7, stored.GetProperty("schemaVersion").GetInt32());
            Assert.Equal("maximal", stored.GetProperty("templateId").GetString());
            Assert.Equal(1, stored.GetProperty("assets").GetArrayLength());

            var section = stored.GetProperty("pages")[0].GetProperty("sections")[0];
            Assert.Equal("hero-restaurant", section.GetProperty("variant").GetString());
            Assert.Equal("behind-media", section.GetProperty("decor")[0].GetProperty("slot").GetString());

            var heading = section.GetProperty("children")[0].GetProperty("children")[0];
            Assert.Equal("Sabor que se siente", heading.GetProperty("text").GetString());
            // El valor exacto de espaciado sobrevive al viaje completo.
            Assert.Equal(40, heading.GetProperty("style").GetProperty("spacing").GetProperty("paddingBlock").GetProperty("value").GetInt32());
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, true);
        }
    }

    private static SitesController Controller(ISiteRepository repository)
    {
        var controller = new SitesController(repository);
        controller.ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() };
        return controller;
    }
}
