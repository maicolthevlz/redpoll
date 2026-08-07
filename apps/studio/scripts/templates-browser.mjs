import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Recorrido real de la biblioteca de plantillas.
 *
 * Comprueba en un navegador de verdad lo que las pruebas unitarias no alcanzan:
 * que las treinta y seis fichas se dibujan, que buscar y filtrar recorta lo que
 * se ve, que la vista previa pinta el documento con el renderer compartido y
 * cambia de página y de dispositivo, y —lo más importante— que al crear un sitio
 * desde una plantilla el editor abre con todas sus páginas y su contenido.
 *
 * Requiere Chrome con `--remote-debugging-port=9222` y el estudio servido en
 * `REDPOLL_STUDIO_URL` (por omisión http://localhost:4310).
 */

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const OUT = 'test-results/plantillas';
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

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

function abortPending(reason) {
  for (const [id, request] of pending) {
    pending.delete(id);
    request.reject(new Error(reason));
  }
}
socket.addEventListener('close', (event) => abortPending(`El navegador cerró la conexión (código ${event.code}).`));
socket.addEventListener('error', () => abortPending('La conexión con el navegador falló.'));
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

function send(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

/** Evalúa una expresión en la página y devuelve su valor ya serializado. */
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression: `(() => { ${expression} })()`,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Error al evaluar en la página.');
  }
  return result.result.value;
}

async function setViewport(width, height) {
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: width < 700,
  });
}

async function shot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
  return `${OUT}/${name}.png`;
}

async function goto(path) {
  await send('Page.navigate', { url: `${appUrl}${path}` });
  await sleep(1400);
}

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, ok: Boolean(condition), detail });
  console.log(`${condition ? '✔' : '✖'} ${label}${detail ? ` · ${detail}` : ''}`);
}

await mkdir(OUT, { recursive: true });
await send('Page.enable');
await send('Runtime.enable');

// Se parte de un almacenamiento limpio para que el recorrido no dependa de
// sitios creados en ejecuciones anteriores.
await goto('/');
await evaluate('window.localStorage.clear(); return true;');

// ── 1. La galería lista las treinta y seis ──────────────────────────────────
await setViewport(1440, 900);
await goto('/templates');

const total = await evaluate('return document.querySelectorAll(".library-card").length;');
check('La galería dibuja las 36 plantillas', total === 36, `${total} fichas`);

const categorias = await evaluate('return document.querySelectorAll(".library-categories button").length;');
check('Hay nueve categorías más «Todas»', categorias === 10, `${categorias} botones`);
await shot('01-galeria-escritorio');

// ── 2. Filtrar por categoría ────────────────────────────────────────────────
await evaluate(`
  const boton = [...document.querySelectorAll('.library-categories button')]
    .find((item) => item.textContent.includes('Portafolio'));
  boton.click();
  return true;
`);
await sleep(500);
const portafolio = await evaluate('return document.querySelectorAll(".library-card").length;');
check('Filtrar por categoría deja cuatro plantillas', portafolio === 4, `${portafolio} fichas`);
await shot('02-galeria-filtrada');

// ── 3. Buscar por texto ─────────────────────────────────────────────────────
await evaluate(`
  [...document.querySelectorAll('.library-categories button')].find((item) => item.textContent.includes('Todas')).click();
  const input = document.querySelector('#library-search-input');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'reservas');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
`);
await sleep(600);
const buscadas = await evaluate('return document.querySelectorAll(".library-card").length;');
check('Buscar recorta la biblioteca', buscadas > 0 && buscadas < 36, `${buscadas} coincidencias`);

// ── 4. Vista previa: documento real, páginas y dispositivos ─────────────────
await evaluate(`
  [...document.querySelectorAll('.library-categories button')].find((item) => item.textContent.includes('Todas')).click();
  const input = document.querySelector('#library-search-input');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, '');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
`);
await sleep(400);
await evaluate(`
  const boton = [...document.querySelectorAll('.library-card button')].find((item) => item.textContent.includes('Ver plantilla'));
  boton.click();
  return true;
`);
await sleep(900);

const renderer = await evaluate('return Boolean(document.querySelector("app-template-library-preview app-site-document-renderer"));');
check('La vista previa usa el renderer compartido', renderer);

const secciones = await evaluate('return document.querySelectorAll("app-template-library-preview section.site-section, app-template-library-preview section").length;');
check('La vista previa dibuja secciones reales', secciones > 2, `${secciones} secciones`);

const paginas = await evaluate('return document.querySelectorAll(".preview-pages button").length;');
check('La plantilla es multipágina en la vista previa', paginas >= 3, `${paginas} páginas`);
await shot('03-preview-escritorio');

// Cambio de página dentro de la vista previa.
const cambio = await evaluate(`
  const botones = [...document.querySelectorAll('.preview-pages button')];
  const antes = document.querySelector('.preview-frame').textContent.slice(0, 200);
  botones[1].click();
  return new Promise((done) => setTimeout(() => {
    const despues = document.querySelector('.preview-frame').textContent.slice(0, 200);
    done(antes !== despues);
  }, 500));
`);
check('Cambiar de página cambia el contenido dibujado', cambio);

// Móvil y tablet dentro de la vista previa.
await evaluate('document.querySelector(\'.device-switch button[aria-label="Móvil"]\').click(); return true;');
await sleep(400);
await setViewport(390, 844);
await sleep(300);
const modoMovil = await evaluate('return document.querySelector(".preview-stage").getAttribute("data-device");');
check('La vista previa cambia a móvil', modoMovil === 'mobile', modoMovil);
await shot('04-preview-movil');

await setViewport(834, 1112);
await evaluate('document.querySelector(\'.device-switch button[aria-label="Tablet"]\').click(); return true;');
await sleep(400);
await shot('05-preview-tablet');

// ── 5. Crear un sitio desde la plantilla y abrirlo en el editor ─────────────
await setViewport(1440, 900);
await sleep(300);
await evaluate(`
  const usar = [...document.querySelectorAll('app-template-library-preview button')].find((item) => item.textContent.includes('Usar esta plantilla'));
  usar.click();
  return true;
`);
await sleep(700);

await evaluate(`
  const input = document.querySelector('#site-name');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'Sitio de prueba del bloque 11');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('.create-panel').dispatchEvent(new Event('submit', { bubbles: true }));
  return true;
`);
await sleep(2200);

const enEditor = await evaluate('return location.pathname.includes("/editor");');
check('Crear desde la biblioteca abre el editor', enEditor, await evaluate('return location.pathname;'));

// Las páginas viven en el panel del editor; se abre para contarlas y para
// comprobar que el sitio nace multipágina y no con una portada suelta.
await evaluate(`
  const abrir = [...document.querySelectorAll('button')].find((item) => /página/i.test(item.textContent ?? '') && item.offsetParent !== null);
  if (abrir) abrir.click();
  return true;
`);
await sleep(700);
const paginasEditor = await evaluate('return document.querySelectorAll(".page-card").length;');
check('El sitio creado es multipágina en el editor', paginasEditor >= 3, `${paginasEditor} páginas`);
const seccionesEditor = await evaluate('return document.querySelectorAll("#sections-canvas .site-section").length;');
check('El sitio creado trae sus secciones en el lienzo', seccionesEditor > 2, `${seccionesEditor} secciones`);

const shell = await evaluate('return document.querySelectorAll(\'.site-section[data-shell]\').length;');
check('El lienzo dibuja cabecera y pie del shell', shell >= 2, `${shell} piezas de shell`);

const textoEditor = await evaluate('return document.querySelector("#sections-canvas").textContent.trim().length;');
check('El contenido llega escrito al editor', textoEditor > 400, `${textoEditor} caracteres`);
await shot('06-editor-escritorio');

await setViewport(390, 844);
await sleep(600);
await shot('07-editor-movil');

await setViewport(834, 1112);
await sleep(600);
await shot('08-editor-tablet');

console.log(`\nCapturas en ${OUT}`);

const fallos = checks.filter((item) => !item.ok);
if (fallos.length) {
  console.error(`\n${fallos.length} comprobaciones fallaron.`);
  process.exitCode = 1;
} else {
  console.log(`\nTodas las comprobaciones pasaron (${checks.length}).`);
}
socket.close();
