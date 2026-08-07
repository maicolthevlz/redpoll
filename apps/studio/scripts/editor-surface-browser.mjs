import { mkdir, writeFile } from 'node:fs/promises';

const endpoint = process.env['REDPOLL_CHROME_ENDPOINT'] ?? 'http://127.0.0.1:9333';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const outputDirectory = '../../test-results/bloque-02-editor';
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function waitFor(check, message, timeout = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await check()) return;
    await sleep(160);
  }
  throw new Error(message);
}

let targets;
await waitFor(async () => {
  try {
    targets = await fetch(`${endpoint}/json/list`).then((response) => response.json());
    return Array.isArray(targets) && targets.some((target) => target.type === 'page');
  } catch {
    return false;
  }
}, 'Chrome no expuso una pestaña para las pruebas.', 20000);

const target = targets.find((item) => item.type === 'page');
if (!target?.webSocketDebuggerUrl) throw new Error('No se encontró una pestaña de Chrome.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let sequence = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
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
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const response = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  return response.result.value;
}

async function viewport(width, height) {
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600, screenWidth: width, screenHeight: height });
  await sleep(280);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${outputDirectory}/${name}`, Buffer.from(result.data, 'base64'));
}

async function click(selector) {
  const clicked = await evaluate(`(() => { const node=document.querySelector(${JSON.stringify(selector)}); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció el control ${selector}`);
  await sleep(220);
}

async function clickByText(selector, label) {
  const clicked = await evaluate(`(() => { const node=[...document.querySelectorAll(${JSON.stringify(selector)})].find(item=>item.textContent.includes(${JSON.stringify(label)})); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció ${label} dentro de ${selector}`);
  await sleep(220);
}

async function swipeSheet(direction) {
  const point = await evaluate(`(() => { const rect=document.querySelector('.sheet-grabber').getBoundingClientRect(); return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}; })()`);
  const endY = point.y + (direction === 'up' ? -105 : 105);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: endY, button: 'left', buttons: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: endY, button: 'left', buttons: 0, clickCount: 1 });
  await sleep(320);
}

async function sheetState() { return evaluate(`document.querySelector('.editor-bottom-sheet')?.dataset.sheet`); }

try {
  await mkdir(outputDirectory, { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await viewport(390, 844);
  await call('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate(`document.readyState==='complete' && Boolean(document.querySelector('.home-hero'))`), 'El inicio no abrió.');
  await evaluate(`localStorage.removeItem('redpoll.demo-sites.v1')`);
  await call('Page.navigate', { url: `${appUrl}/templates` });
  await waitFor(() => evaluate(`document.querySelectorAll('app-template-card').length===4`), 'Las plantillas no aparecieron.');
  await click('app-template-card .primary');
  await waitFor(() => evaluate(`Boolean(document.querySelector('.create-panel'))`), 'No abrió Crear sitio desde la plantilla.');
  await evaluate(`(() => { const input=document.querySelector('#site-name'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,'Nébula Estudio'); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await click('.create-panel button[type=submit]');
  await waitFor(() => evaluate(`location.pathname.startsWith('/editor/') && Boolean(document.querySelector('.editor-bottom-sheet[data-sheet="peek"]'))`), 'No abrió el editor móvil.');
  const editorPath = await evaluate('location.pathname');

  await screenshot('01-mobile-panel-minimizado.png');
  const minimized = await evaluate(`({
    sheet:document.querySelector('.editor-bottom-sheet').dataset.sheet,
    canvasHeight:Math.round(document.querySelector('app-editor-canvas').getBoundingClientRect().height),
    viewportHeight:innerHeight,
    tabs:[...document.querySelectorAll('.sheet-tabs button')].map(item=>item.textContent.trim()),
    active:document.querySelector('.sheet-tabs button.active')?.textContent.trim()
  })`);

  await swipeSheet('up');
  if (await sheetState() !== 'half') throw new Error('El gesto ascendente no abrió el estado intermedio.');
  await screenshot('02-mobile-panel-intermedio.png');
  await screenshot('04-pestana-secciones.png');
  await swipeSheet('up');
  if (await sheetState() !== 'full') throw new Error('El segundo gesto ascendente no expandió el panel.');
  await screenshot('03-mobile-panel-expandido.png');

  await clickByText('.sheet-tabs button', 'Componentes');
  await screenshot('05-pestana-componentes.png');
  const componentCount = await evaluate(`document.querySelectorAll('.component-card').length`);
  await clickByText('.sheet-tabs button', 'Estilo');
  await screenshot('06-pestana-estilo.png');
  await clickByText('.sheet-tabs button', 'Páginas');
  await screenshot('06b-pestana-paginas.png');
  const pagesHonest = await evaluate(`document.querySelector('.sheet-content')?.textContent.includes('todavía no están disponibles') && !document.querySelector('.sheet-content')?.textContent.includes('Nueva página')`);
  await swipeSheet('down');
  await swipeSheet('down');
  if (await sheetState() !== 'peek') throw new Error('Los gestos descendentes no minimizaron el panel.');

  await evaluate(`document.querySelector('app-editor-canvas .canvas-area').scrollTop=0`);
  await click('.site-section[data-section="hero"]');
  await screenshot('07-seccion-seleccionada.png');
  await click('.site-section[data-section="hero"] [data-block="heading"]');
  await screenshot('08-bloque-seleccionado.png');
  await clickByText('app-editor-context-toolbar button', 'Editar contenido');
  await waitFor(() => evaluate(`Boolean(document.querySelector('[contenteditable="true"]'))`), 'La edición de contenido no abrió.');
  await evaluate(`(() => { const editable=document.querySelector('[contenteditable="true"]'); editable.textContent='Creamos experiencias digitales memorables'; editable.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.finish-edit')?.click(); })()`);

  await clickByText('.sheet-tabs button', 'Estilo');
  await evaluate(`(() => { const input=document.querySelector('.style-color-row input[type="color"]'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,'#6c3cff'); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await clickByText('.sheet-tabs button', 'Secciones');
  await click('[data-section-type="cta"] .add-catalog');
  await click('app-editor-top-bar .save-action');
  await waitFor(() => evaluate(`document.querySelector('.save-status')?.dataset.state==='saved'`), 'El sitio no llegó al estado Guardado.');
  const sectionCountBeforeReload = await evaluate(`document.querySelectorAll('.site-section').length`);
  await call('Page.reload');
  await waitFor(() => evaluate(`Boolean(document.querySelector('.editor-bottom-sheet')) && document.body.textContent.includes('Creamos experiencias digitales memorables')`), 'El contenido no persistió tras recargar.');
  const persistence = await evaluate(`({
    editedText:document.body.textContent.includes('Creamos experiencias digitales memorables'),
    sectionCount:document.querySelectorAll('.site-section').length,
    primary:getComputedStyle(document.querySelector('.preview-device')).getPropertyValue('--site-primary').trim(),
    savedState:document.querySelector('.save-status')?.dataset.state
  })`);

  await viewport(768, 1024);
  await sleep(350);
  await clickByText('app-editor-device-switcher button', 'Tablet');
  await screenshot('09-editor-tablet.png');
  await viewport(1440, 1000);
  await sleep(350);
  await clickByText('app-editor-device-switcher button', 'Escritorio');
  await click('.site-section[data-section="hero"] [data-block="heading"]');
  await screenshot('10-editor-escritorio.png');

  const desktop = await evaluate(`({
    grid:getComputedStyle(document.querySelector('.editor-workspace')).gridTemplateColumns,
    propertiesVisible:getComputedStyle(document.querySelector('.properties-panel')).position,
    canvasWidth:Math.round(document.querySelector('app-editor-canvas').getBoundingClientRect().width),
    touchTargets:[...document.querySelectorAll('app-editor-top-bar button,.sheet-tabs button')].every(node=>node.getBoundingClientRect().height>=44)
  })`);
  const evidence = {
    editorPath,
    steps: ['crear desde plantilla','abrir editor','panel minimizado','gesto a intermedio','gesto a expandido','cambiar categorías','seleccionar sección','seleccionar bloque','editar contenido','cambiar color','añadir sección','guardar','recargar','tablet','escritorio'],
    minimized,
    gestures: { openedHalf: true, openedFull: true, closedToPeek: true },
    componentCount,
    pagesHonest,
    sectionCountBeforeReload,
    persistence,
    desktop,
  };
  await writeFile(`${outputDirectory}/browser-evidence.json`, JSON.stringify(evidence, null, 2));
  await writeFile(`${outputDirectory}/automated-walkthrough.json`, JSON.stringify({ url: `${appUrl}${editorPath}`, viewportSequence: ['390x844','768x1024','1440x1000'], actions: evidence.steps }, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  socket.close();
}
