import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Recorrido real del puente a v3.
 *
 * Comprueba en un navegador lo que las pruebas unitarias no pueden: que un sitio
 * guardado con el formato anterior se migre al abrir el estudio, que quede
 * respaldo, que las ediciones del canvas acaben escritas en el árbol de nodos y
 * que al recargar siga estando todo — con el almacenamiento anterior intacto.
 *
 * Requiere Chrome o Edge con `--remote-debugging-port=9222` y el estudio servido
 * en `REDPOLL_STUDIO_URL` (por omisión http://localhost:4310).
 */

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

const LEGACY_KEY = 'redpoll.demo-sites.v1';
const DOCUMENT_KEY = 'redpoll.site-documents.v7';
const BACKUP_KEY = 'redpoll.demo-sites.v1.backup';
const MARKER_KEY = 'redpoll.site-documents.v7.migrated-at';

const BLOCK_STYLE = {
  alignment: 'left', textColor: '', backgroundColor: '', size: 'medium', padding: 40, margin: 24,
  border: false, radius: 18, width: 'full', link: '#', alt: '', bold: false, italic: false,
  imageFit: 'cover', imagePosition: 'center', imageAspectRatio: '16:9', imageShadow: 'none',
};

/** Sitio tal como lo dejó guardado la versión anterior del estudio. */
const LEGACY_SITE = {
  id: 'sitio-anterior',
  name: 'Fuego y Sal',
  schemaVersion: 6,
  templateId: 'maximal',
  updatedAt: '2026-01-01T00:00:00.000Z',
  homePageId: 'pagina-inicio',
  theme: { primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f', font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'airy' },
  pages: [{
    id: 'pagina-inicio',
    name: 'Inicio',
    slug: '/',
    sections: [
      {
        id: 'sec-hero', name: 'Hero', type: 'hero', variant: 'hero-restaurant',
        decor: [{ slot: 'behind-media', kind: 'blob', intensity: 'bold' }],
        blocks: [
          { id: 'bloque-titulo', type: 'heading', role: 'title', content: 'Sabor que se siente', style: { ...BLOCK_STYLE, bold: true } },
          { id: 'bloque-cuerpo', type: 'text', role: 'body', content: 'Producto local y brasa de encina.', style: { ...BLOCK_STYLE } },
          { id: 'bloque-acciones', type: 'button-group', role: 'actions', content: 'Ver menú · Reservar', style: { ...BLOCK_STYLE, link: '#menu' } },
        ],
      },
      {
        id: 'sec-benefits', name: 'Beneficios', type: 'benefits',
        blocks: [
          { id: 'bloque-tarjeta', type: 'card', role: 'item', content: 'Encina y paciencia', eyebrow: 'BRASA', body: 'Cocinamos sobre brasa viva.', style: { ...BLOCK_STYLE } },
          { id: 'bloque-tarjeta-2', type: 'card', role: 'item', content: 'Carta corta', eyebrow: 'MERCADO', body: 'Doce platos por estación.', style: { ...BLOCK_STYLE } },
        ],
      },
    ],
  }],
};

async function waitFor(check, message, timeout = 20000) {
  const started = Date.now();
  let last;
  while (Date.now() - started < timeout) {
    last = await check();
    if (last) return last;
    await sleep(160);
  }
  throw new Error(`${message} (último valor: ${JSON.stringify(last)})`);
}

const targets = await fetch(`${endpoint}/json/list`).then((response) => response.json());
const target = targets.find((item) => item.type === 'page');
if (!target?.webSocketDebuggerUrl) throw new Error('No se encontró una pestaña para la prueba.');

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((done, fail) => {
  socket.addEventListener('open', done, { once: true });
  socket.addEventListener('error', fail, { once: true });
});

let sequence = 0;
const pending = new Map();
const consoleErrors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(message.params.exceptionDetails.text);
    console.error('BROWSER_EXCEPTION', message.params.exceptionDetails.text);
  }
  if (!message.id) return;
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

function call(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((done, fail) => pending.set(id, { resolve: done, reject: fail }));
}

async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    const details = result.exceptionDetails;
    throw new Error(details.exception?.description ?? details.exception?.value ?? details.text);
  }
  return result.result.value;
}

const click = (selector) => evaluate(`(() => {
  const element = document.querySelector(${JSON.stringify(selector)});
  if (!element) throw new Error('No existe ' + ${JSON.stringify(selector)});
  element.scrollIntoView({ block: 'center', behavior: 'instant' });
  element.click();
  return true;
})()`);

/** Escribe en un control de formulario como lo haría el usuario. */
const fill = (selector, value, eventName = 'input') => evaluate(`(() => {
  const element = document.querySelector(${JSON.stringify(selector)});
  if (!element) throw new Error('No existe ' + ${JSON.stringify(selector)});
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, ${JSON.stringify(value)});
  element.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
  return element.value;
})()`);

const clickByText = (selector, text) => evaluate(`(() => {
  const found = [...document.querySelectorAll(${JSON.stringify(selector)})]
    .find((element) => element.textContent?.trim().includes(${JSON.stringify(text)}));
  if (!found) throw new Error('No hay ' + ${JSON.stringify(selector)} + ' con el texto ' + ${JSON.stringify(text)});
  found.scrollIntoView({ block: 'center', behavior: 'instant' });
  found.click();
  return true;
})()`);

/** Lee el documento v7 tal cual está en el almacenamiento del navegador. */
const storedDocument = (siteId) => evaluate(`(() => {
  const raw = localStorage.getItem(${JSON.stringify(DOCUMENT_KEY)});
  if (!raw) return null;
  return JSON.parse(raw).find((document) => document.id === ${JSON.stringify(siteId)}) ?? null;
})()`);

/** Nodo del árbol por identificador, para comprobar dónde quedó escrito un campo. */
const storedNode = (siteId, nodeId) => evaluate(`(() => {
  const raw = localStorage.getItem(${JSON.stringify(DOCUMENT_KEY)});
  if (!raw) return null;
  const document = JSON.parse(raw).find((entry) => entry.id === ${JSON.stringify(siteId)});
  if (!document) return null;
  const walk = (node) => {
    if (node.id === ${JSON.stringify(nodeId)}) return node;
    for (const child of node.children ?? []) { const found = walk(child); if (found) return found; }
    return null;
  };
  for (const page of document.pages) for (const section of page.sections) { const found = walk(section); if (found) return found; }
  return null;
})()`);

async function pressKey(key, code, modifiers = 0) {
  await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: key === 'ArrowUp' ? 38 : 40, modifiers });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: key === 'ArrowUp' ? 38 : 40, modifiers });
  await sleep(280);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`test-results/${name}`, Buffer.from(result.data, 'base64'));
}

function step(number, label) { console.log(`PASO_${String(number).padStart(2, '0')}`, label); }

const evidence = {};

try {
  await mkdir('test-results', { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 950, deviceScaleFactor: 1, mobile: false });

  const navigation = await call('Page.navigate', { url: appUrl });
  if (navigation.errorText) throw new Error(`Chrome no pudo navegar: ${navigation.errorText}`);
  await waitFor(() => evaluate("document.readyState === 'complete'"), 'La aplicación no cargó.');

  // ── 1. Sitio del formato anterior en el navegador ────────────────────────
  step(1, 'cargar un sitio guardado con el formato anterior');
  const legacyRaw = JSON.stringify([LEGACY_SITE]);
  await evaluate(`(() => {
    localStorage.clear();
    localStorage.setItem(${JSON.stringify(LEGACY_KEY)}, ${JSON.stringify(legacyRaw)});
    return true;
  })()`);
  evidence.legacySeeded = { key: LEGACY_KEY, bytes: legacyRaw.length, siteId: LEGACY_SITE.id };

  // ── 2. Migración al abrir el estudio ─────────────────────────────────────
  step(2, 'abrir el estudio y migrar');
  await evaluate(`location.href = ${JSON.stringify(appUrl)}`);
  await waitFor(() => evaluate(`Boolean(localStorage.getItem(${JSON.stringify(DOCUMENT_KEY)}))`), 'No se creó el almacenamiento v7.');
  const migrated = await storedDocument(LEGACY_SITE.id);
  if (migrated?.schemaVersion !== 7) throw new Error(`El documento migrado no declara schema 7: ${JSON.stringify(migrated?.schemaVersion)}`);
  evidence.migration = {
    schemaVersion: migrated.schemaVersion,
    marker: await evaluate(`localStorage.getItem(${JSON.stringify(MARKER_KEY)})`),
    pages: migrated.pages.length,
    sections: migrated.pages[0].sections.length,
    variant: migrated.pages[0].sections[0].variant,
    decor: migrated.pages[0].sections[0].decor,
  };

  // ── 3. Respaldo ──────────────────────────────────────────────────────────
  step(3, 'comprobar el respaldo del almacenamiento anterior');
  const backup = await evaluate(`localStorage.getItem(${JSON.stringify(BACKUP_KEY)})`);
  if (backup !== legacyRaw) throw new Error('El respaldo no coincide con lo que había guardado.');
  evidence.backup = { key: BACKUP_KEY, matchesOriginal: true, bytes: backup.length };

  // ── 4. Abrir el sitio ────────────────────────────────────────────────────
  step(4, 'abrir el sitio migrado en el editor');
  await evaluate(`location.href = ${JSON.stringify(`${appUrl}/editor/${LEGACY_SITE.id}`)}`);
  await waitFor(() => evaluate("document.querySelectorAll('.site-section').length === 2"), 'El editor no abrió el sitio migrado.');
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=hero] h1')?.innerText === 'Sabor que se siente'"), 'El título migrado no se dibujó.');
  await screenshot('v3-bridge-01-abierto.png');

  // ── 5. Editar el heading dentro del canvas ───────────────────────────────
  step(5, 'editar el heading con doble clic en el lienzo');
  await click('.site-section[data-section=hero] [data-block=heading]');
  await click('.site-section[data-section=hero] [data-block=heading]');
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=hero] h1')?.contentEditable === 'true'"), 'El doble clic no activó la edición directa.');
  await evaluate("document.querySelector('.site-section[data-section=hero] h1').focus(); document.execCommand('selectAll', false)");
  await call('Input.insertText', { text: 'Una mesa para recordar' });
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=hero] h1').innerText === 'Una mesa para recordar'"), 'El heading no se editó.');
  await click('.inline-format .finish-edit');
  const headingNode = await waitFor(
    async () => {
      const node = await storedNode(LEGACY_SITE.id, 'bloque-titulo');
      return node?.text === 'Una mesa para recordar' ? node : null;
    },
    'El heading no quedó escrito en el nodo v3.',
  );
  evidence.heading = { nodeId: headingNode.id, type: headingNode.type, text: headingNode.text };

  // ── 6. Editar una tarjeta ────────────────────────────────────────────────
  step(6, 'editar el título y el antetítulo de una tarjeta');
  await click('.site-section[data-section=benefits] [data-block=card]');
  await waitFor(() => evaluate("Boolean(document.querySelector('.property-tabs'))"), 'No apareció el panel de propiedades del bloque.');
  await clickByText('.property-tabs button', 'Contenido');
  await waitFor(() => evaluate("Boolean(document.querySelector('#block-content'))"), 'No apareció el campo de contenido.');
  await fill('#block-content', 'Encina, humo y paciencia');
  await fill('.property-form input[formcontrolname=eyebrow]', 'FUEGO VIVO');
  await fill('.property-form textarea[formcontrolname=body]', 'Brasa de encina y nada de gas.');
  const cardNode = await waitFor(
    async () => {
      const node = await storedNode(LEGACY_SITE.id, 'bloque-tarjeta');
      const title = node?.children?.find((child) => child.role === 'title');
      return title?.text === 'Encina, humo y paciencia' ? node : null;
    },
    'La tarjeta no quedó escrita en sus nodos hijos.',
  );
  evidence.card = {
    nodeId: cardNode.id,
    type: cardNode.type,
    children: cardNode.children.map((child) => ({ id: child.id, type: child.type, role: child.role, text: child.text })),
  };

  // ── 7. Editar el grupo de botones ────────────────────────────────────────
  step(7, 'editar el botón principal del grupo de acciones');
  await click('.site-section[data-section=hero] [data-block=button-group]');
  await waitFor(() => evaluate("Boolean(document.querySelector('.property-tabs'))"), 'No apareció el panel del grupo de botones.');
  await clickByText('.property-tabs button', 'Contenido');
  await waitFor(() => evaluate("Boolean(document.querySelector('#block-content'))"), 'No apareció el contenido del grupo.');
  await fill('#block-content', 'Reservar mesa · Ver la carta');
  await fill('.property-form input[formcontrolname=link]', '#reservas', 'input');
  const groupNode = await waitFor(
    async () => {
      const node = await storedNode(LEGACY_SITE.id, 'bloque-acciones');
      return node?.children?.[0]?.label === 'Reservar mesa' ? node : null;
    },
    'El grupo de botones no quedó escrito como fila de botones.',
  );
  evidence.buttonGroup = {
    nodeId: groupNode.id,
    type: groupNode.type,
    buttons: groupNode.children.map((child) => ({ id: child.id, label: child.label, emphasis: child.emphasis, link: child.link })),
  };
  if (groupNode.children[0].link?.anchor !== 'reservas') throw new Error('El enlace del botón principal no llegó al nodo.');

  // ── 8. Cambiar un color ──────────────────────────────────────────────────
  step(8, 'cambiar el color del texto de un bloque');
  await click('.site-section[data-section=hero] [data-block=heading]');
  await waitFor(() => evaluate("Boolean(document.querySelector('.property-tabs'))"), 'No apareció el panel del heading.');
  await clickByText('.property-tabs button', 'Estilo');
  await fill('.property-form input[type=color][formcontrolname=textColor]', '#d9472f');
  const coloured = await waitFor(
    async () => {
      const node = await storedNode(LEGACY_SITE.id, 'bloque-titulo');
      return node?.style?.color?.custom === '#d9472f' ? node : null;
    },
    'El color no quedó escrito en el estilo del nodo.',
  );
  evidence.color = { nodeId: coloured.id, color: coloured.style.color, spacing: coloured.style.spacing, border: coloured.style.border };

  // ── 9. Añadir y reordenar ────────────────────────────────────────────────
  step(9, 'añadir una sección y un bloque, y reordenar dentro de la sección');
  await clickByText('.sheet-tabs button', 'Secciones');
  await waitFor(() => evaluate("Boolean(document.querySelector('.catalog-card[data-section-type=faq]'))"), 'No abrió el catálogo de secciones.');
  await click('.catalog-card[data-section-type=faq] .add-catalog');
  await waitFor(() => evaluate("Boolean(document.querySelector('.site-section[data-section=faq]'))"), 'No se añadió la sección FAQ.');

  const orderBefore = await evaluate("[...document.querySelectorAll('.site-section[data-section=hero] > .section-blocks > .rendered-block')].map((block) => block.dataset.block).join(',')");
  await click('.site-section[data-section=hero] [data-block=text]');
  await pressKey('ArrowUp', 'ArrowUp', 1);
  const orderAfter = await waitFor(async () => {
    const order = await evaluate("[...document.querySelectorAll('.site-section[data-section=hero] > .section-blocks > .rendered-block')].map((block) => block.dataset.block).join(',')");
    return order === orderBefore ? null : order;
  }, 'El bloque no se reordenó dentro de su sección.');
  const storedOrder = await evaluate(`(() => {
    const raw = JSON.parse(localStorage.getItem(${JSON.stringify(DOCUMENT_KEY)}));
    const document = raw.find((entry) => entry.id === ${JSON.stringify(LEGACY_SITE.id)});
    return document.pages[0].sections[0].children[0].children.map((node) => node.id).join(',');
  })()`);
  evidence.structure = { orderBefore, orderAfter, storedOrder, sections: await evaluate("document.querySelectorAll('.site-section').length") };

  // Y eliminar lo añadido, para comprobar que borrar también viaja al árbol.
  await click('.site-section[data-section=faq]');
  await waitFor(() => evaluate("Boolean(document.querySelector('.site-section[data-section=faq] .context-toolbar[data-kind=section]'))"), 'No apareció la barra de la sección.');
  await clickByText('.site-section[data-section=faq] .context-toolbar[data-kind=section] button', 'Eliminar');
  await waitFor(() => evaluate("!document.querySelector('.site-section[data-section=faq]')"), 'La sección añadida no se eliminó.');
  evidence.structure.sectionsAfterDelete = await evaluate("document.querySelectorAll('.site-section').length");
  evidence.structure.faqInStorage = await evaluate(`(() => {
    const raw = JSON.parse(localStorage.getItem(${JSON.stringify(DOCUMENT_KEY)}));
    const document = raw.find((entry) => entry.id === ${JSON.stringify(LEGACY_SITE.id)});
    return document.pages[0].sections.some((section) => section.role === 'faq');
  })()`);

  // ── 10. Guardar ──────────────────────────────────────────────────────────
  step(10, 'guardar');
  await click('.save-action');
  await waitFor(() => evaluate("document.querySelector('.save-status')?.textContent.includes('Guardado')"), 'No confirmó el guardado.');
  await screenshot('v3-bridge-02-editado.png');

  // ── 11 y 12. Recargar y confirmar schema 7 ───────────────────────────────
  step(11, 'recargar el editor');
  await evaluate('location.reload()');
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=hero] h1')?.innerText === 'Una mesa para recordar'"), 'El heading no persistió tras recargar.');
  await waitFor(() => evaluate("[...document.querySelectorAll('.site-section[data-section=benefits] .content-card strong')].some((node) => node.innerText === 'Encina, humo y paciencia')"), 'La tarjeta no persistió.');
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=hero] [data-block=button-group]')?.innerText.includes('Reservar mesa')"), 'El grupo de botones no persistió.');

  step(12, 'confirmar schema 7 en el almacenamiento');
  const reloaded = await storedDocument(LEGACY_SITE.id);
  if (reloaded.schemaVersion !== 7) throw new Error('Lo guardado dejó de ser schema 7.');
  evidence.afterReload = {
    schemaVersion: reloaded.schemaVersion,
    heading: (await storedNode(LEGACY_SITE.id, 'bloque-titulo')).text,
    headingSpacing: (await storedNode(LEGACY_SITE.id, 'bloque-titulo')).style.spacing.paddingBlock,
    sections: reloaded.pages[0].sections.length,
  };
  // El valor exacto de espaciado del sitio anterior sigue intacto.
  if (evidence.afterReload.headingSpacing?.value !== 40) throw new Error('El espaciado exacto se degradó al guardar.');

  // ── 13. El almacenamiento anterior no se reescribió ──────────────────────
  step(13, 'comprobar que el almacenamiento anterior no fue reescrito');
  const legacyAfter = await evaluate(`localStorage.getItem(${JSON.stringify(LEGACY_KEY)})`);
  if (legacyAfter !== legacyRaw) throw new Error('El almacenamiento anterior fue modificado.');
  evidence.legacyUntouched = true;

  // ── 14. Un sitio nuevo nace en v3 ────────────────────────────────────────
  step(14, 'crear un sitio nuevo y confirmar que nace como v3');
  await evaluate(`location.href = ${JSON.stringify(appUrl)}`);
  await waitFor(() => evaluate("document.querySelectorAll('.template-card').length === 4"), 'No aparecieron las plantillas.');
  await clickByText('.template-card[data-template=maximal] button', 'Usar');
  await waitFor(() => evaluate("Boolean(document.querySelector('#site-name'))"), 'No abrió el formulario de creación.');
  await fill('#site-name', 'Nacido en v3');
  await click('.create-panel button[type=submit]');
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/')"), 'No se creó el sitio nuevo.');
  const newSiteId = await evaluate("location.pathname.split('/').pop()");
  const newDocument = await storedDocument(newSiteId);
  if (newDocument?.schemaVersion !== 7) throw new Error('El sitio nuevo no nació como schema 7.');
  evidence.newSite = {
    id: newSiteId,
    schemaVersion: newDocument.schemaVersion,
    templateId: newDocument.templateId,
    sections: newDocument.pages[0].sections.length,
    assets: newDocument.assets.length,
    settings: newDocument.settings,
  };
  // Y sigue sin existir nada escrito en la clave anterior por este sitio.
  if ((await evaluate(`localStorage.getItem(${JSON.stringify(LEGACY_KEY)})`)) !== legacyRaw) throw new Error('Crear un sitio tocó el almacenamiento anterior.');
  await screenshot('v3-bridge-03-sitio-nuevo.png');

  evidence.storageKeys = await evaluate('Object.keys(localStorage).sort()');
  evidence.browserExceptions = consoleErrors;
  await writeFile('test-results/v3-bridge-walkthrough.json', JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
  console.log('RECORRIDO_OK');
} catch (error) {
  evidence.error = error instanceof Error ? error.message : String(error);
  await writeFile('test-results/v3-bridge-walkthrough.json', JSON.stringify(evidence, null, 2)).catch(() => undefined);
  console.error('RECORRIDO_FALLO', evidence.error);
  process.exitCode = 1;
} finally {
  await call('Browser.close').catch(() => undefined);
  socket.close();
}
