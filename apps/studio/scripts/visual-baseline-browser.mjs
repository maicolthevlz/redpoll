import { mkdir, writeFile } from 'node:fs/promises';

const endpoint = process.env['REDPOLL_CHROME_ENDPOINT'] ?? 'http://127.0.0.1:9333';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const outputDirectory = process.env['REDPOLL_VISUAL_OUTPUT'] ?? '../../test-results/bloque-04-visual/baseline';
const snapshotLabel = process.env['REDPOLL_VISUAL_LABEL'] ?? 'before';
const metricsFilename = snapshotLabel === 'before' ? 'baseline-metrics.json' : `${snapshotLabel}-metrics.json`;
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function waitFor(check, message, timeout = 30000) {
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
    return targets.some((target) => target.type === 'page');
  } catch {
    return false;
  }
}, 'Chrome no expuso una pestaña.', 20000);

const target = targets.find((item) => item.type === 'page');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let sequence = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const request = pending.get(message.id);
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
  const response = await call('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  }
  return response.result.value;
}

async function click(selector) {
  const clicked = await evaluate(`(() => {
    const node = document.querySelector(${JSON.stringify(selector)});
    if (!node) return false;
    node.click();
    return true;
  })()`);
  if (!clicked) throw new Error(`No apareció ${selector}`);
  await sleep(260);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  await writeFile(`${outputDirectory}/${name}`, Buffer.from(result.data, 'base64'));
}

async function setViewport(width, height, deviceIndex) {
  await call('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 800,
    screenWidth: width,
    screenHeight: height,
  });
  await sleep(300);
  await click(`.device-switcher button:nth-child(${deviceIndex})`);
  await evaluate(`(() => {
    const canvas = document.querySelector('.canvas-area');
    if (canvas) canvas.scrollTop = 0;
    scrollTo(0, 0);
  })()`);
  await sleep(350);
}

async function minimizeSheet() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const state = await evaluate(`document.querySelector('app-editor-bottom-sheet')?.getAttribute('data-sheet')`);
    if (state === 'peek') return;
    await click('.sheet-grabber button');
  }
}

async function visualMetrics() {
  return evaluate(`(() => {
    const box = (selector) => {
      const node = document.querySelector(selector);
      if (!node) return null;
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return {
        x: Math.round(rect.x), y: Math.round(rect.y),
        width: Math.round(rect.width), height: Math.round(rect.height),
        fontFamily: style.fontFamily, fontSize: style.fontSize,
        lineHeight: style.lineHeight, color: style.color,
        background: style.backgroundColor,
      };
    };
    return {
      viewport: { width: innerWidth, height: innerHeight },
      template: document.querySelector('.preview-device')?.getAttribute('data-template'),
      headerVariant: document.querySelector('.site-section[data-section="header"]')?.getAttribute('data-variant'),
      heroVariant: document.querySelector('.site-section[data-section="hero"]')?.getAttribute('data-variant'),
      heroRoles: [...document.querySelectorAll('.site-section[data-section="hero"] [data-role]')].map((node) => node.getAttribute('data-role')),
      sheet: document.querySelector('app-editor-bottom-sheet')?.getAttribute('data-sheet'),
      canvas: box('.preview-device'),
      header: box('.site-section[data-section="header"]'),
      hero: box('.site-section[data-section="hero"]'),
      heading: box('.site-section[data-section="hero"] [data-block="heading"] h1'),
      imageCount: document.querySelectorAll('.site-section[data-section="hero"] img').length,
      visibleGuides: [...document.querySelectorAll('.magnetic-drop-marker')]
        .filter((node) => getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden')
        .length,
    };
  })()`);
}

await mkdir(outputDirectory, { recursive: true });
await call('Page.enable');
await call('Runtime.enable');

let siteId = '';
try {
  await call('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844,
  });
  await call('Page.navigate', { url: `${appUrl}/templates` });
  await waitFor(
    () => evaluate(`document.querySelectorAll('app-template-card').length > 0`),
    'No cargaron las plantillas.',
  );
  await click('app-template-card .primary');
  await waitFor(
    () => evaluate(`Boolean(document.querySelector('#site-name'))`),
    'No abrió el creador.',
  );
  const testName = `Baseline visual ${Date.now().toString().slice(-6)}`;
  await evaluate(`(() => {
    const input = document.querySelector('#site-name');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(testName)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await click('.create-panel button[type=submit]');
  await waitFor(
    () => evaluate(`location.pathname.startsWith('/editor/') && Boolean(document.querySelector('.site-section'))`),
    'No abrió el editor.',
  );
  siteId = await evaluate(`location.pathname.split('/').pop()`);
  await minimizeSheet();

  const evidence = {};
  await setViewport(390, 844, 1);
  evidence.mobile = await visualMetrics();
  await screenshot(`01-fuego-y-sal-mobile-${snapshotLabel}.png`);

  await setViewport(768, 1024, 2);
  evidence.tablet = await visualMetrics();
  await screenshot(`02-fuego-y-sal-tablet-${snapshotLabel}.png`);

  await setViewport(1440, 1000, 3);
  evidence.desktop = await visualMetrics();
  await screenshot(`03-fuego-y-sal-desktop-${snapshotLabel}.png`);

  await writeFile(
    `${outputDirectory}/${metricsFilename}`,
    JSON.stringify({ siteId, capturedAt: new Date().toISOString(), evidence }, null, 2),
  );
  console.log(JSON.stringify({ siteId, evidence }, null, 2));
} finally {
  if (siteId) {
    await evaluate(`(async () => {
      try {
        const response = await fetch('http://localhost:5051/api/sites/${siteId}');
        if (response.ok) {
          const remote = await response.json();
          await fetch('http://localhost:5051/api/sites/${siteId}?expectedVersion=' + remote.version, { method: 'DELETE' });
        }
      } catch {}
      const sites = JSON.parse(localStorage.getItem('redpoll.demo-sites.v1') || '[]')
        .filter((site) => site.id !== ${JSON.stringify(siteId)});
      localStorage.setItem('redpoll.demo-sites.v1', JSON.stringify(sites));
    })()`);
  }
  socket.close();
}
