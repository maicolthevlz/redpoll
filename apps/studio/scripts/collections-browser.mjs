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
const OUT = 'test-results/colecciones';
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


try {
  await mkdir(OUT, { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  await viewport(1440, 1000, false);

  // ── Parte A: el editor ────────────────────────────────────────────────────

  const navigation = await call('Page.navigate', { url: appUrl });
  if (navigation.errorText) throw new Error(`Chrome no pudo navegar: ${navigation.errorText}`);

  step(1, 'crear el sitio de prueba');
  await waitFor(() => evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"), 'La pantalla inicial no abrió.');
  await evaluate('localStorage.clear(); location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.template-card').length===4"), 'No aparecieron las plantillas.');
  await clickText('.template-card[data-template=maximal] footer button', 'Usar plantilla');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió la creación.');
  await evaluate("(() => { const input=document.querySelector('#site-name'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Series y filtros'); input.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.create-panel button[type=submit]').click(); })()");
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') && document.querySelectorAll('.site-section').length>0"), 'No se creó el sitio.');

  step(2, 'abrir la pestaña Series del panel');
  await evaluate("[...document.querySelectorAll('.sheet-tabs button')].find((b)=>b.textContent.includes('Series')).click()");
  await waitFor(() => evaluate("Boolean(document.querySelector('#series-library'))"), 'No abrió la pestaña Series.');
  const ofrecidas = await evaluate("[...document.querySelectorAll('#series-library .catalog-card strong')].map((n)=>n.textContent.trim())");
  check('el panel ofrece las siete composiciones', ofrecidas.length === 7, JSON.stringify(ofrecidas));
  await screenshot('01-panel-series.png');

  step(3, 'insertarlas todas desde el panel');
  for (const nombre of ofrecidas) {
    await evaluate("[...document.querySelectorAll('.sheet-tabs button')].find((b)=>b.textContent.includes('Series')).click()");
    await waitFor(() => evaluate("Boolean(document.querySelector('#series-library'))"), 'No volvió la pestaña Series.');
    await clickText('#series-library .catalog-copy', nombre);
  }
  const leerSeries = `(() => {
    const doc=JSON.parse(localStorage.getItem('redpoll.site-documents.v7'))[0];
    const series=[];
    const walk=(node)=>{ if(node.type==='collection') series.push({ nombre:node.name, layout:node.layout, piezas:node.children.length, grupos:node.filters?.categories?.length ?? 0, marcadas:node.children.filter((c)=>c.categories?.length).length }); (node.children||[]).forEach(walk); };
    doc.pages[0].sections.forEach(walk);
    return series;
  })()`;
  const insertadas = await evaluate(leerSeries);
  check('las siete series están en el documento', insertadas.length === 7, JSON.stringify(insertadas));
  check('todas nacen con piezas de verdad', insertadas.every((serie) => serie.piezas >= 3), JSON.stringify(insertadas));
  check('cinco de las siete traen grupos para filtrar', insertadas.filter((serie) => serie.grupos > 0).length === 5, JSON.stringify(insertadas));
  check('las piezas nacen repartidas por grupo', insertadas.filter((serie) => serie.marcadas > 0).length === 5, JSON.stringify(insertadas));

  step(4, 'los controles no-code del inspector');
  await evaluate("(() => { const serie=[...document.querySelectorAll('[data-block-id]')].find((n)=>n.textContent.includes('Croquetas')); if(serie) serie.click(); })()");
  await sleep(500);
  const inspector = await evaluate(`(() => {
    const texto=document.body.textContent;
    return { grupos:texto.includes('Grupos'), sinJerga:!/categor[ií]a del modelo|taxonom|slug|nodo/i.test(texto) };
  })()`);
  check('el inspector habla de grupos y no de jerga técnica', inspector.grupos && inspector.sinJerga, JSON.stringify(inspector));
  await screenshot('02-inspector-grupos.png');

  step(5, 'lo insertado sobrevive a una recarga');
  await evaluate('location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.site-section').length>0"), 'El editor no volvió tras recargar.');
  const persistido = await evaluate(leerSeries);
  const sinEstado = await evaluate("JSON.stringify(JSON.parse(localStorage.getItem('redpoll.site-documents.v7'))[0]).match(/activeCategory|searchQuery/) === null");
  check('siguen las siete con sus piezas y sus grupos', persistido.length === 7 && persistido.filter((s) => s.marcadas > 0).length === 5, JSON.stringify(persistido));
  check('el documento no guarda lo que el visitante filtra', sinEstado);

  // ── Parte B: el renderer ──────────────────────────────────────────────────
  //
  // El lienzo del editor dibuja por la proyección heredada, así que la barra de
  // filtros no sale ahí. El renderer nuevo corre en `/renderer-demo`, que es
  // donde se puede comprobar lo que ve un visitante.

  step(6, 'la barra de filtros, en el renderer');
  await call('Page.navigate', { url: `${appUrl}/renderer-demo` });
  await waitFor(() => evaluate("document.querySelectorAll('.collection-filters').length>0"), 'El demo no dibujó ninguna barra de filtros.');
  await sleep(500);
  const barras = await evaluate(`(() => ({
    total:document.querySelectorAll('.collection-filters').length,
    modos:[...document.querySelectorAll('.collection-filters')].map((n)=>n.dataset.mode),
    series:document.querySelectorAll('.node-collection, app-node-carousel').length,
  }))()`);
  check('el renderer dibuja las siete series', barras.series >= 7, JSON.stringify(barras));
  check('cinco llevan barra de filtros', barras.total === 5, JSON.stringify(barras));
  check('la carta usa pestañas y el resto etiquetas', barras.modos.filter((m) => m === 'tabs').length === 1, JSON.stringify(barras.modos));
  await screenshot('03-series-escritorio.png');

  const laCarta = "[...document.querySelectorAll('.collection-filters')].find((n)=>n.dataset.mode==='tabs')";

  step(7, 'filtrar como un visitante');
  const antes = await evaluate(`(() => {
    const barra=${laCarta};
    barra.scrollIntoView({block:'center',behavior:'instant'});
    return { botones:[...barra.querySelectorAll('.filter-options button')].map((b)=>b.textContent.trim().split(/\\s+/)[0]),
             platos:barra.closest('app-node-renderer').querySelectorAll('li').length };
  })()`);
  check('la carta ofrece «Toda la carta» y sus cuatro secciones', antes.botones.length === 5, JSON.stringify(antes.botones));
  check('la carta arranca entera', antes.platos === 6, String(antes.platos));
  await screenshot('04-carta-entera.png');

  await clickText('.collection-filters[data-mode=tabs] .filter-options button', 'Postres');
  const despues = await evaluate(`(() => {
    const barra=${laCarta};
    return { platos:[...barra.closest('app-node-renderer').querySelectorAll('li')].map((item)=>item.textContent.trim()),
             marcado:barra.querySelector('.filter-options button[aria-pressed=true]')?.textContent.trim().split(/\\s+/)[0] };
  })()`);
  check('filtrar recorta lo que se ve', despues.platos.length === 1, JSON.stringify(despues.platos));
  check('deja justo el plato de ese grupo', despues.platos[0]?.includes('Tarta de queso'), JSON.stringify(despues.platos));
  check('el grupo elegido queda marcado', despues.marcado === 'Postres', String(despues.marcado));
  await screenshot('05-carta-postres.png');

  // Una pieza puede estar en dos grupos: el espresso es grano y molido, y tiene
  // que salir en los dos sin duplicarse en el documento.
  const enDosGrupos = [];
  for (const grupo of ['En grano', 'Molido']) {
    await clickText('app-collection-filters[data-serie=Productos] .filter-options button', grupo);
    enDosGrupos.push(await evaluate(`[...document.querySelector('app-collection-filters[data-serie=Productos]').closest('app-node-renderer').querySelectorAll('article.node-card')].map((card)=>card.textContent.trim())`));
  }
  check('una pieza de dos grupos aparece en los dos', enDosGrupos.every((piezas) => piezas.some((pieza) => pieza.includes('Espresso de la casa'))), JSON.stringify(enDosGrupos.map((p) => p.length)));
  await clickText('app-collection-filters[data-serie=Productos] .filter-options button', 'Todo');

  // La carta sigue filtrada por Postres: buscar dentro de un grupo es correcto,
  // pero aquí se quiere probar el buscador sobre la carta entera.
  await clickText('app-collection-filters[data-serie=Carta] .filter-options button', 'Toda la carta');

  step(8, 'buscar dentro de la serie');
  const escribir = (valor) => evaluate(`(() => { const input=${laCarta}.querySelector('.filter-search input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(valor)}); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await escribir('cafe');
  await sleep(360);
  const buscado = await evaluate(`(() => {
    const barra=${laCarta};
    return { platos:[...barra.closest('app-node-renderer').querySelectorAll('li')].map((item)=>item.textContent.trim()),
             apagados:[...barra.querySelectorAll('.filter-options button[disabled]')].map((b)=>b.textContent.trim().split(/\\s+/)[0]) };
  })()`);
  check('buscar «cafe» encuentra «Café con leche» sin acento', buscado.platos.some((plato) => plato.includes('Café')), JSON.stringify(buscado.platos));
  check('los grupos sin nada detrás se apagan', buscado.apagados.length >= 2, JSON.stringify(buscado.apagados));
  await screenshot('06-carta-buscando.png');

  step(9, 'cuando nada coincide se explica y se puede salir');
  await escribir('solomillo');
  await sleep(360);
  const vacio = await evaluate(`(() => {
    const aviso=${laCarta}.closest('app-node-renderer').querySelector('.collection-empty');
    return { texto:aviso?.textContent.trim() ?? '', rol:aviso?.getAttribute('role') ?? '' };
  })()`);
  check('el vacío se explica en vez de dejar un hueco', vacio.texto.includes('Nada coincide'), vacio.texto);
  check('el vacío se anuncia a quien no ve la pantalla', vacio.rol === 'status', vacio.rol);
  await screenshot('07-carta-vacia.png');

  await clickText('.collection-empty button', 'Quitar los filtros');
  const recuperado = await evaluate(`${laCarta}.closest('app-node-renderer').querySelectorAll('li').length`);
  check('quitar los filtros devuelve la carta entera', recuperado === 6, String(recuperado));

  step(10, 'el filtro no se guarda: al recargar vuelve entera');
  await evaluate('location.reload()');
  await waitFor(() => evaluate("document.querySelectorAll('.collection-filters').length>0"), 'El demo no volvió tras recargar.');
  await sleep(400);
  const trasRecarga = await evaluate(`(() => {
    const barra=${laCarta};
    return { marcado:barra.querySelector('.filter-options button[aria-pressed=true]')?.textContent.trim().split(/\\s+/)[0],
             buscador:barra.querySelector('.filter-search input')?.value ?? '',
             platos:barra.closest('app-node-renderer').querySelectorAll('li').length };
  })()`);
  check('tras recargar no hay grupo elegido', String(trasRecarga.marcado).startsWith('Toda'), String(trasRecarga.marcado));
  check('el buscador vuelve vacío', trasRecarga.buscador === '', trasRecarga.buscador);
  check('la carta se ve entera otra vez', trasRecarga.platos === 6, String(trasRecarga.platos));

  step(11, 'móvil y tablet');
  await viewport(390, 844, true);
  await evaluate("document.querySelector('.collection-filters').scrollIntoView({block:'center',behavior:'instant'})");
  await sleep(360);
  await screenshot('08-series-movil.png');
  const enMovil = await evaluate(`(() => {
    const caja=document.querySelector('.collection-filters .filter-options button').getBoundingClientRect();
    return { alto:Math.round(caja.height), ancho:Math.round(document.documentElement.scrollWidth), viewport:window.innerWidth };
  })()`);
  check('los filtros se tocan con el pulgar (44 px)', enMovil.alto >= 44, JSON.stringify(enMovil));
  check('en móvil no hay desbordamiento horizontal', enMovil.ancho <= enMovil.viewport + 1, JSON.stringify(enMovil));

  await viewport(834, 1112, true);
  await evaluate("document.querySelector('.collection-filters').scrollIntoView({block:'center',behavior:'instant'})");
  await sleep(360);
  await screenshot('09-series-tablet.png');
  const enTablet = await evaluate('Math.round(document.documentElement.scrollWidth) <= window.innerWidth + 1');
  check('en tablet tampoco desborda', enTablet);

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
