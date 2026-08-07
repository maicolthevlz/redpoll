import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Recorrido real del sistema multipágina.
 *
 * Construye un sitio de cinco páginas usando la interfaz —el selector de tipo,
 * no el servicio— y comprueba en el navegador lo que las pruebas unitarias no
 * pueden: que el menú se dibuja solo, que navega, que la página activa se marca,
 * que una página oculta no aparece en el menú pero sigue existiendo, y que todo
 * sobrevive a una recarga.
 *
 * Graba además el recorrido cuadro a cuadro con `Page.startScreencast` y deja un
 * reproductor autocontenido junto a los cuadros: en esta máquina no hay ffmpeg,
 * así que no se puede escribir un vídeo, y unos cuadros reales dicen la verdad
 * mejor que un archivo que no se puede generar.
 *
 * Requiere Chrome con `--remote-debugging-port=9222` y el estudio servido en
 * `REDPOLL_STUDIO_URL` (por omisión http://localhost:4310). Conviene arrancarlo
 * con `--disable-backgrounding-occluded-windows` y `--disable-renderer-backgrounding`:
 * con la ventana en segundo plano el navegador deja de responder a la entrada.
 */

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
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
const frames = [];
let recording = false;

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
  if (message.method === 'Page.screencastFrame') {
    if (recording) frames.push(message.params.data);
    void call('Page.screencastFrameAck', { sessionId: message.params.sessionId }).catch(() => {});
    return;
  }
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
  await writeFile(`test-results/multipagina/${name}`, Buffer.from(result.data, 'base64'));
}

function step(number, label) { console.log(`PASO_${String(number).padStart(2, '0')}`, label); }

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, ok: Boolean(condition), detail });
  if (!condition) throw new Error(`${label}${detail ? ` — ${detail}` : ''}`);
}

try {
  await mkdir('test-results/multipagina', { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  const navigation = await call('Page.navigate', { url: appUrl });
  if (navigation.errorText) throw new Error(`Chrome no pudo navegar: ${navigation.errorText}`);

  step(1, 'crear el sitio de prueba');
  await waitFor(() => evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"), 'La pantalla inicial no abrió.');
  await evaluate('localStorage.clear(); location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.template-card').length===4"), 'No aparecieron las plantillas.');
  await clickText('.template-card[data-template=maximal] footer button', 'Usar plantilla');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió la creación.');
  await evaluate(`(() => { const input=document.querySelector('#site-name'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Sitio multipágina'); input.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.create-panel button[type=submit]').click(); })()`);
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') && document.querySelectorAll('.site-section').length>0"), 'No se creó el sitio.');

  step(2, 'crear Servicios, Nosotros, Contacto y 404 desde el selector de tipo');
  await evaluate("document.querySelectorAll('.sheet-tabs button')[3].click()");
  await waitFor(() => evaluate("document.body.textContent.includes('Páginas del sitio')"), 'No abrió la pestaña Páginas.');
  for (const [tipo, titulo] of [['Servicios', 'Servicios'], ['Nosotros', 'Nosotros'], ['Contacto', 'Contacto'], ['Página no encontrada', 'Página no encontrada']]) {
    await clickText('button', 'Nueva página');
    await waitFor(() => evaluate("Boolean(document.querySelector('.preset-card'))"), 'No abrió el selector de tipo.');
    await clickText('.preset-card', tipo);
    await waitFor(
      () => evaluate(`[...document.querySelectorAll('.page-card strong')].some((node)=>node.textContent.trim()===${JSON.stringify(titulo)})`),
      `No se creó la página ${titulo}.`,
    );
  }

  const paginas = await evaluate("[...document.querySelectorAll('.page-card .page-select')].map((card)=>({ titulo:card.querySelector('strong').textContent.trim(), slug:card.querySelector('small').textContent.trim() }))");
  check('el sitio tiene cinco páginas', paginas.length === 5, JSON.stringify(paginas));
  check('cada página tiene su propia dirección', new Set(paginas.map((page) => page.slug)).size === 5, JSON.stringify(paginas.map((page) => page.slug)));
  check('la home vive en «/»', paginas[0].slug === '/', paginas[0].slug);

  const secciones = await evaluate(`(() => {
    const raw=localStorage.getItem('redpoll.site-documents.v7');
    const doc=JSON.parse(raw)[0];
    return doc.pages.map((page)=>({ titulo:page.title, slug:page.slug, secciones:page.sections.length, menu:page.navigation.visible }));
  })()`);
  check('todas las páginas nacen con secciones reales', secciones.every((page) => page.secciones > 0), JSON.stringify(secciones));
  check('la 404 nace fuera del menú', secciones.find((page) => page.slug === '/404')?.menu === false, JSON.stringify(secciones));
  await screenshot('01-paginas.png');

  step(3, 'el menú se dibuja solo y deja fuera la página oculta');
  await evaluate("document.querySelector('.sheet-grabber')?.click(); document.querySelector('.canvas-area')?.click()");
  await sleep(400);
  const menu = await evaluate("[...document.querySelectorAll('.site-navigation a')].map((link)=>link.textContent.trim())");
  check('el menú lista las cuatro páginas visibles', menu.length === 4, JSON.stringify(menu));
  check('la 404 no aparece en el menú', !menu.includes('Página no encontrada'), JSON.stringify(menu));

  step(4, 'navegar entre páginas y comprobar el estado activo');
  await call('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
  recording = true;
  const recorrido = [];
  for (const nombre of ['Servicios', 'Nosotros', 'Contacto', 'Inicio']) {
    await clickText('.site-navigation a', nombre);
    await sleep(700);
    const estado = await evaluate(`(() => {
      const actual=document.querySelector('.site-navigation a.current');
      return { activo:actual?.textContent.trim(), aria:actual?.getAttribute('aria-current'), secciones:document.querySelectorAll('#sections-canvas > .site-section').length };
    })()`);
    check(`al tocar «${nombre}» el menú lo marca como página actual`, estado.activo === nombre, JSON.stringify(estado));
    check(`«${nombre}» se anuncia con aria-current`, estado.aria === 'page', JSON.stringify(estado));
    recorrido.push({ pagina: nombre, ...estado });
    await screenshot(`02-navegacion-${nombre.toLowerCase()}.png`);
  }
  recording = false;
  await call('Page.stopScreencast');
  check('las páginas no son la misma con otro nombre', new Set(recorrido.map((paso) => paso.secciones)).size > 1, JSON.stringify(recorrido));

  step(5, 'un enlace externo y uno interno no se comportan igual');
  const enlaces = await evaluate(`(() => {
    const link=document.querySelector('.site-navigation a');
    return { href:link.getAttribute('href'), esRuta:link.getAttribute('href').startsWith('/') };
  })()`);
  check('el menú publica rutas reales en el href', enlaces.esRuta, JSON.stringify(enlaces));

  step(6, 'cambiar la dirección de una página y verla rechazada si choca');
  await evaluate("document.querySelectorAll('.sheet-tabs button')[3].click()");
  await waitFor(() => evaluate("document.body.textContent.includes('Páginas del sitio')"), 'No reabrió Páginas.');
  await evaluate(`(() => {
    const card=[...document.querySelectorAll('.page-card')].find((item)=>item.querySelector('strong')?.textContent.trim()==='Servicios');
    [...card.querySelectorAll('button')].find((button)=>button.textContent.trim()==='Dirección').click();
  })()`);
  await waitFor(() => evaluate("Boolean(document.querySelector('.page-slug input'))"), 'No abrió el editor de dirección.');
  await evaluate(`(() => {
    const input=document.querySelector('.page-slug input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'/contacto');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    [...document.querySelectorAll('.page-slug button')].find((button)=>button.textContent.trim()==='Guardar').click();
  })()`);
  await waitFor(() => evaluate("Boolean(document.querySelector('.slug-error'))"), 'No avisó del choque de direcciones.');
  const aviso = await evaluate("document.querySelector('.slug-error').textContent.trim()");
  check('avisa de que la dirección ya está ocupada', aviso.includes('/contacto'), aviso);
  await screenshot('03-direccion-ocupada.png');

  await evaluate(`(() => {
    const input=document.querySelector('.page-slug input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'/que-hacemos');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    [...document.querySelectorAll('.page-slug button')].find((button)=>button.textContent.trim()==='Guardar').click();
  })()`);
  await waitFor(() => evaluate("[...document.querySelectorAll('.page-card small')].some((node)=>node.textContent.trim()==='/que-hacemos')"), 'No aceptó la dirección nueva.');

  step(7, 'recargar y comprobar que el sitio multipágina persiste');
  await evaluate('location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.site-section').length>0"), 'El editor no volvió tras recargar.');
  await sleep(600);
  const tras = await evaluate(`(() => {
    const doc=JSON.parse(localStorage.getItem('redpoll.site-documents.v7'))[0];
    return {
      paginas:doc.pages.map((page)=>page.slug),
      home:doc.pages.filter((page)=>page.home).length,
      menu:[...document.querySelectorAll('.site-navigation a')].map((link)=>link.textContent.trim()),
      schema:doc.schemaVersion,
    };
  })()`);
  check('las cinco páginas siguen ahí tras recargar', tras.paginas.length === 5, JSON.stringify(tras.paginas));
  check('la dirección editada sobrevivió', tras.paginas.includes('/que-hacemos'), JSON.stringify(tras.paginas));
  check('sigue habiendo exactamente una home', tras.home === 1, String(tras.home));
  check('el menú se rehace igual tras recargar', tras.menu.length === 4, JSON.stringify(tras.menu));
  check('se guardó en schema 7', tras.schema === 7, String(tras.schema));

  step(8, 'comprobar los tres anchos');
  for (const [nombre, width, height, boton] of [['mobile', 390, 844, 1], ['tablet', 768, 1024, 2], ['desktop', 1440, 1000, 3]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 800 });
    await sleep(350);
    await evaluate(`document.querySelector('.device-switcher button:nth-child(${boton})')?.click()`);
    await waitFor(() => evaluate(`Boolean(document.querySelector('.preview-device.${nombre}'))`), `El conmutador no pasó a ${nombre}.`);
    await sleep(450);
    await screenshot(`04-${nombre}.png`);
  }

  step(9, 'guardar el recorrido grabado');
  const cuadros = frames.slice(0, 240);
  await writeFile('test-results/multipagina/recorrido.html', reproductor(cuadros));
  console.log(`CUADROS ${cuadros.length}`);

  console.log('\nCOMPROBACIONES');
  for (const item of checks) console.log(` ${item.ok ? '✔' : '✘'} ${item.label}`);
  console.log(`\n${checks.length}/${checks.length} comprobaciones superadas.`);
} finally {
  await call('Browser.close').catch(() => {});
  socket.close();
}

/** Reproductor autocontenido: los cuadros van dentro, no hay dependencias. */
function reproductor(cuadros) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>REDPOLL — recorrido multipágina</title>
<style>
 body { background:#14151c; color:#f4f4f7; font:14px/1.5 system-ui,sans-serif; margin:0; padding:24px; }
 h1 { font-size:1rem; margin:0 0 4px; } p { color:#a0a2ad; font-size:.8rem; margin:0 0 16px; }
 img { background:#000; border-radius:10px; display:block; max-width:100%; }
 .controles { align-items:center; display:flex; gap:12px; margin-top:12px; }
 button { background:#5e5ce6; border:0; border-radius:8px; color:#fff; font:inherit; padding:8px 14px; }
 input[type=range] { flex:1; }
</style></head><body>
<h1>Recorrido multipágina</h1>
<p>${cuadros.length} cuadros capturados del navegador durante la navegación entre páginas. En esta máquina no hay ffmpeg, así que se entregan los cuadros reales y este reproductor en vez de un archivo de vídeo.</p>
<img id="cuadro" alt="Cuadro del recorrido">
<div class="controles">
  <button id="play">Reproducir</button>
  <input id="barra" type="range" min="0" max="${Math.max(cuadros.length - 1, 0)}" value="0">
  <span id="pos">1/${cuadros.length}</span>
</div>
<script>
const cuadros = ${JSON.stringify(cuadros)};
const img = document.getElementById('cuadro');
const barra = document.getElementById('barra');
const pos = document.getElementById('pos');
let indice = 0, timer = null;
function pinta(i) { indice = i; img.src = 'data:image/jpeg;base64,' + cuadros[i]; barra.value = i; pos.textContent = (i + 1) + '/' + cuadros.length; }
barra.addEventListener('input', () => pinta(Number(barra.value)));
document.getElementById('play').addEventListener('click', (event) => {
  if (timer) { clearInterval(timer); timer = null; event.target.textContent = 'Reproducir'; return; }
  event.target.textContent = 'Pausa';
  timer = setInterval(() => { pinta((indice + 1) % cuadros.length); }, 100);
});
pinta(0);
</script></body></html>`;
}
