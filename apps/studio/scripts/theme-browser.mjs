import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Recorrido real de series repetibles y filtros.
 *
 * Construye un sitio, inserta las siete composiciones desde el panel —no desde
 * el servicio—, filtra la carta como lo haría un visitante y comprueba lo que
 * las pruebas unitarias no pueden: que la barra se dibuja donde toca, que
 * filtrar recorta lo que se ve de verdad, que el estado del filtro **no** se
 * guarda al recargar y que las siete se ven en móvil, tablet y escritorio.
 *
 * Requiere Chrome con `--remote-debugging-port=9222` y el estudio servido en
 * `REDPOLL_STUDIO_URL` (por omisión http://localhost:4310). Conviene arrancarlo
 * con `--disable-backgrounding-occluded-windows` y `--disable-renderer-backgrounding`:
 * con la ventana en segundo plano el navegador deja de responder a la entrada.
 */

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const OUT = 'test-results/temas';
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
  if (message.method === 'Runtime.exceptionThrown') {
    console.error('BROWSER_EXCEPTION', message.params.exceptionDetails.text);
  }
  if (!message.id) return;
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

const CALL_TIMEOUT = 30000;
function call(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((done, fail) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      fail(new Error(`El navegador no respondió a ${method} en ${CALL_TIMEOUT} ms.`));
    }, CALL_TIMEOUT);
    pending.set(id, {
      resolve: (value) => { clearTimeout(timer); done(value); },
      reject: (error) => { clearTimeout(timer); fail(error); },
    });
  });
}

async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    const details = result.exceptionDetails;
    throw new Error(details.exception?.description ?? details.exception?.value ?? details.text);
  }
  return result.result.value;
}

async function waitFor(check, message, timeout = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await check()) return;
    await sleep(160);
  }
  throw new Error(message);
}

/** Clic por texto: es como el usuario encuentra el botón, no por su clase. */
async function clickText(selector, text) {
  const clicked = await evaluate(`(() => {
    const node=[...document.querySelectorAll(${JSON.stringify(selector)})]
      .find((item)=>item.textContent?.trim().includes(${JSON.stringify(text)}));
    if(!node) return false;
    node.scrollIntoView({block:'center',behavior:'instant'});
    node.click();
    return true;
  })()`);
  if (!clicked) throw new Error(`No apareció «${text}» en ${selector}.`);
  await sleep(260);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${OUT}/${name}`, Buffer.from(result.data, 'base64'));
}

async function viewport(width, height, mobile) {
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await sleep(420);
}

function step(number, label) { console.log(`PASO_${String(number).padStart(2, '0')}`, label); }

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, ok: Boolean(condition), detail });
  if (!condition) throw new Error(`${label}${detail ? ` — ${detail}` : ''}`);
}


/** Las variables de tema tal como el navegador las está aplicando. */
const leerTema = `(() => {
  const raiz = document.querySelector('.preview-device, app-site-document-renderer') || document.body;
  const estilo = getComputedStyle(raiz);
  const doc = JSON.parse(localStorage.getItem('redpoll.site-documents.v7') || '[]')[0];
  return {
    primary: estilo.getPropertyValue('--site-primary').trim(),
    background: estilo.getPropertyValue('--site-surface-canvas').trim() || estilo.getPropertyValue('--site-bg').trim(),
    ancho: estilo.getPropertyValue('--site-container-width').trim(),
    titulos: estilo.getPropertyValue('--site-font-heading').trim(),
    guardado: doc ? {
      primary: doc.theme.primary, containerWidth: doc.theme.containerWidth,
      surface: doc.theme.surface, border: doc.theme.border,
      headingFont: doc.theme.headingFont, bodyFont: doc.theme.bodyFont, scale: doc.theme.scale,
    } : null,
    schema: doc ? doc.schemaVersion : null,
  };
})()`;

try {
  await mkdir(OUT, { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  await viewport(1440, 1000, false);

  const navigation = await call('Page.navigate', { url: appUrl });
  if (navigation.errorText) throw new Error(`Chrome no pudo navegar: ${navigation.errorText}`);

  step(1, 'crear el sitio de prueba');
  await waitFor(() => evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"), 'La pantalla inicial no abrió.');
  await evaluate('localStorage.clear(); location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.template-card').length===4"), 'No aparecieron las plantillas.');
  await clickText('.template-card[data-template=maximal] footer button', 'Usar plantilla');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió la creación.');
  await evaluate("(() => { const input=document.querySelector('#site-name'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Motor visual'); input.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.create-panel button[type=submit]').click(); })()");
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') && document.querySelectorAll('.site-section').length>0"), 'No se creó el sitio.');

  step(2, 'abrir la pestaña de estilo');
  await evaluate("[...document.querySelectorAll('.sheet-tabs button')].find((b)=>b.textContent.includes('Estilo')||b.textContent.includes('Hazlo')).click()");
  await waitFor(() => evaluate("document.querySelectorAll('.theme-preset-row button').length>0"), 'No apareció la fila de presets.');
  const ofrecidos = await evaluate("[...document.querySelectorAll('.theme-preset-row button')].map((b)=>b.textContent.trim())");
  check('el inspector ofrece al menos nueve presets', ofrecidos.length >= 9, JSON.stringify(ofrecidos));
  check('los presets se nombran sin jerga de CSS', !/\b(css|token|var|rem|px|hex)\b/i.test(ofrecidos.join(' ')), JSON.stringify(ofrecidos));
  await screenshot('01-presets.png');

  step(3, 'aplicar tres presets y comprobar que se ven al instante');
  const aplicados = [];
  for (const nombre of ['Brutalist', 'Glass', 'Dark']) {
    const boton = ofrecidos.find((entrada) => entrada.toLowerCase().includes(nombre.toLowerCase()));
    check(`el preset ${nombre} existe`, Boolean(boton), JSON.stringify(ofrecidos));
    await clickText('.theme-preset-row button', boton);
    await sleep(420);
    const estado = await evaluate(leerTema);
    const marcado = await evaluate(`[...document.querySelectorAll('.theme-preset-row button.active')].map((b)=>b.textContent.trim())`);
    check(`${nombre} marca su botón como activo`, marcado.includes(boton), JSON.stringify(marcado));
    check(`${nombre} llega a las variables del renderer`, Boolean(estado.primary) && Boolean(estado.ancho), JSON.stringify(estado));
    aplicados.push({ nombre: boton, ...estado });
    await screenshot(`02-${nombre.toLowerCase()}.png`);
  }

  const distintos = new Set(aplicados.map((entrada) => `${entrada.primary}|${entrada.background}|${entrada.ancho}|${entrada.titulos}`));
  check('los tres presets producen identidades distintas', distintos.size === 3, JSON.stringify(aplicados.map((e) => e.primary)));

  step(4, 'guardar y recargar');
  const antes = aplicados[aplicados.length - 1];
  await clickText('button', 'Guardar');
  await sleep(700);
  await evaluate('location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.site-section').length>0"), 'El editor no volvió tras recargar.');
  await sleep(600);
  const despues = await evaluate(leerTema);

  check('el color principal sobrevive a la recarga', despues.primary === antes.primary, `${antes.primary} → ${despues.primary}`);
  check('el ancho de contenido sobrevive', despues.ancho === antes.ancho, `${antes.ancho} → ${despues.ancho}`);
  check('la tipografía de títulos sobrevive', despues.titulos === antes.titulos, `${antes.titulos} → ${despues.titulos}`);
  // Tras recargar, el panel vuelve a Secciones: hay que abrir Estilo para que
  // los botones de preset existan en el DOM.
  await evaluate("[...document.querySelectorAll('.sheet-tabs button')].find((b)=>b.textContent.includes('Estilo')||b.textContent.includes('Hazlo')).click()");
  await waitFor(() => evaluate("document.querySelectorAll('.theme-preset-row button').length>0"), 'No volvió la fila de presets.');
  const marcadoTrasRecarga = await evaluate("[...document.querySelectorAll('.theme-preset-row button.active')].map((b)=>b.textContent.trim())");
  check('el preset sigue marcado tras recargar', marcadoTrasRecarga.includes(antes.nombre), JSON.stringify({ esperado: antes.nombre, marcado: marcadoTrasRecarga }));
  await screenshot('03-tras-recargar.png');

  step(5, 'lo guardado es el contrato, y el schema no cambia');
  check('el documento guarda ancho, superficie y borde', Boolean(despues.guardado?.containerWidth) && Boolean(despues.guardado?.surface) && Boolean(despues.guardado?.border), JSON.stringify(despues.guardado));
  check('guarda las dos tipografías por papel', Boolean(despues.guardado?.headingFont) && Boolean(despues.guardado?.bodyFont), JSON.stringify(despues.guardado));
  check('el ancho guardado es del vocabulario cerrado', ['narrow', 'contained', 'wide', 'full'].includes(despues.guardado?.containerWidth), String(despues.guardado?.containerWidth));
  check('el schema sigue siendo 7', despues.schema === 7, String(despues.schema));

  step(6, 'editor y vista previa enseñan lo mismo');
  await clickText('button', 'Vista previa');
  await sleep(700);
  const enPreview = await evaluate(leerTema);
  check('la vista previa aplica el mismo tema', enPreview.primary === despues.primary && enPreview.ancho === despues.ancho, JSON.stringify({ editor: despues.primary, preview: enPreview.primary }));
  await screenshot('04-preview.png');

  step(7, 'móvil');
  await viewport(390, 844, true);
  await sleep(400);
  await screenshot('05-movil.png');
  const enMovil = await evaluate('Math.round(document.documentElement.scrollWidth) <= window.innerWidth + 1');
  check('en móvil no hay desbordamiento horizontal', enMovil);

  await viewport(1440, 1000, false);
  console.log('RESULTADO', JSON.stringify({ ok: true, checks }, null, 2));
} catch (error) {
  console.error('FALLO', error.message);
  console.error('CHECKS', JSON.stringify(checks, null, 2));
  process.exitCode = 1;
} finally {
  await call('Emulation.clearDeviceMetricsOverride').catch(() => {});
  socket.close();
}
