import { mkdir, writeFile } from 'node:fs/promises';

const endpoint = process.env['REDPOLL_CHROME_ENDPOINT'] ?? 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const outputDirectory = '../../test-results/bloque-01-experiencia';
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function waitFor(check, message, timeout = 60000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await check()) return;
    await sleep(180);
  }
  throw new Error(message);
}

let targets;
await waitFor(async () => {
  try {
    targets = await fetch(`${endpoint}/json/list`).then((response) => response.json());
    return Array.isArray(targets) && targets.length > 0;
  } catch {
    return false;
  }
}, 'Chrome no expuso una pestaña en el puerto 9222.', 20000);
const target = targets.find((item) => item.type === 'page');
if (!target?.webSocketDebuggerUrl) throw new Error('No se encontró una pestaña de Chrome en el puerto 9222.');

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
  await call('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 600,
    screenWidth: width,
    screenHeight: height,
  });
  await sleep(350);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${outputDirectory}/${name}`, Buffer.from(result.data, 'base64'));
}

async function click(selector) {
  const clicked = await evaluate(`(() => { const node=document.querySelector(${JSON.stringify(selector)}); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció el control ${selector}`);
  await sleep(180);
}

async function clickByText(selector, text) {
  const clicked = await evaluate(`(() => { const node=[...document.querySelectorAll(${JSON.stringify(selector)})].find(item=>item.textContent.includes(${JSON.stringify(text)})); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció ${text} dentro de ${selector}`);
  await sleep(180);
}

async function fillName(value) {
  await evaluate(`(() => { const input=document.querySelector('#site-name'); if(!input)throw new Error('No apareció el nombre del sitio'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,${JSON.stringify(value)}); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
}

try {
  await mkdir(outputDirectory, { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await viewport(1440, 1000);
  await call('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"), 'Inicio no abrió.');
  await evaluate("localStorage.removeItem('redpoll.demo-sites.v1'); location.reload()");
  await waitFor(() => evaluate("Boolean(document.querySelector('.home-hero'))"), 'Inicio no volvió a cargar.');

  await click('.hero-actions .primary-button');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió Crear sitio.');
  await fillName('Café Aurora');
  await click('.create-panel button[type=submit]');
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/')"), 'El primer sitio no entró al editor.');

  await call('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate("document.querySelectorAll('.site-card').length===1"), 'El sitio reciente no apareció en Inicio.');
  await evaluate('scrollTo(0,0)');
  await screenshot('01-inicio-desktop.png');

  await call('Page.navigate', { url: `${appUrl}/templates` });
  await waitFor(() => evaluate("document.querySelectorAll('app-template-card').length===4"), 'La galería no mostró cuatro plantillas.');
  await evaluate('scrollTo(0,0)');
  await screenshot('02-plantillas-desktop.png');

  await clickByText('.category-filter button', 'SaaS');
  await waitFor(() => evaluate("document.querySelectorAll('app-template-card').length===1 && document.body.textContent.includes('Nimbo')"), 'El filtro SaaS no funcionó.');
  const filterEvidence = await evaluate(`({ count: document.querySelectorAll('app-template-card').length, name: document.querySelector('app-template-card h3')?.textContent?.trim() })`);
  await click('app-template-card .secondary');
  await waitFor(() => evaluate("Boolean(document.querySelector('.preview-frame.desktop'))"), 'El preview no abrió en escritorio.');
  await clickByText('.preview-device-toggle button', 'Tablet');
  await waitFor(() => evaluate("Boolean(document.querySelector('.preview-frame.tablet'))"), 'El preview no cambió a tablet.');
  await screenshot('03-preview-tablet.png');
  const previewEvidence = await evaluate(`({
    device: document.querySelector('.preview-frame')?.className,
    sections: document.querySelectorAll('.preview-frame .preview-section').length,
    font: [...document.querySelectorAll('.template-facts span')].find(item=>item.textContent.includes('Tipografía'))?.querySelector('strong')?.textContent?.trim(),
    paletteSwatches: document.querySelectorAll('.fact-palette i').length
  })`);

  await click('.back-button');
  await waitFor(() => evaluate("!document.querySelector('.template-preview-dialog')"), 'El preview no volvió a la galería.');
  await click('app-template-card .primary');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió el formulario desde la plantilla.');
  await viewport(390, 844);
  await screenshot('04-crear-sitio-mobile.png');
  const createEvidence = await evaluate(`({
    textInputs: document.querySelectorAll('.create-panel input').length,
    domainFields: document.querySelectorAll('.create-panel [name*=domain], .create-panel #domain').length,
    mentionsPublication: document.querySelector('.create-panel')?.textContent.toLowerCase().includes('publicación') ?? false,
    selectedTemplate: document.querySelector('.selected-template strong')?.textContent?.trim(),
    mobileNavDisplay: getComputedStyle(document.querySelector('.mobile-navigation')).display
  })`);
  await fillName('Nimbo Equipo');
  await click('.create-panel button[type=submit]');
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') && Boolean(document.querySelector('app-editor-page'))"), 'El segundo sitio no entró al editor.');
  const editorPath = await evaluate('location.pathname');

  await call('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate("document.querySelectorAll('.site-card').length===2"), 'Los sitios creados no persistieron.');
  await evaluate('scrollTo(0,0)');
  await screenshot('05-inicio-mobile.png');

  await viewport(1440, 1000);
  await call('Page.navigate', { url: `${appUrl}/sites` });
  await waitFor(() => evaluate("document.querySelectorAll('.site-card').length===2"), 'La vista Sitios no mostró los sitios creados.');
  await evaluate('scrollTo(0,0)');
  await screenshot('06-sitios-desktop.png');

  const evidence = {
    navigation: await evaluate(`[...document.querySelectorAll('.mobile-navigation a')].map(item=>item.textContent.trim())`),
    recentSites: await evaluate(`document.querySelectorAll('.site-card').length`),
    filter: filterEvidence,
    preview: previewEvidence,
    create: createEvidence,
    editorPath,
    editorOpened: editorPath.startsWith('/editor/'),
  };
  await writeFile(`${outputDirectory}/browser-evidence.json`, JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  socket.close();
}
