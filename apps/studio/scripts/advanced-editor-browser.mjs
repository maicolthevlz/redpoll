import { mkdir, writeFile } from 'node:fs/promises';

const endpoint = process.env['REDPOLL_CHROME_ENDPOINT'] ?? 'http://127.0.0.1:9333';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const outputDirectory = '../../test-results/bloque-03-advanced';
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
  } catch { return false; }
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
  const response = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  return response.result.value;
}

async function click(selector) {
  const clicked = await evaluate(`(() => { const node=document.querySelector(${JSON.stringify(selector)}); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció ${selector}`);
  await sleep(260);
}

async function clickByText(selector, label) {
  const clicked = await evaluate(`(() => { const node=[...document.querySelectorAll(${JSON.stringify(selector)})].find(item=>item.textContent.includes(${JSON.stringify(label)})); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció ${label}`);
  await sleep(260);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${outputDirectory}/${name}`, Buffer.from(result.data, 'base64'));
}

async function tactileDrag(sourceSelector, targetSelector) {
  const prepared = await evaluate(`(() => { const source=document.querySelector(${JSON.stringify(sourceSelector)}); const target=document.querySelector(${JSON.stringify(targetSelector)}); if(!source||!target)return false; source.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); return true; })()`);
  if (!prepared) throw new Error('No se pudieron resolver origen y destino del gesto.');
  await sleep(240);
  const points = await evaluate(`(() => {
    const source=document.querySelector(${JSON.stringify(sourceSelector)}),target=document.querySelector(${JSON.stringify(targetSelector)});
    const a=source.getBoundingClientRect(),b=target.getBoundingClientRect(),sheet=document.querySelector('.editor-bottom-sheet')?.getBoundingClientRect();
    const bottom=sheet?.top ? sheet.top-16 : innerHeight-16;
    return {from:{x:a.left+a.width/2,y:Math.max(80,Math.min(bottom,a.top+a.height/2))},to:{x:b.left+b.width/2,y:Math.max(80,Math.min(bottom,b.top+b.height/2))}};
  })()`);
  const { from, to } = points;
  const startHit = await evaluate(`(() => { const hit=document.elementFromPoint(${from.x},${from.y}); return {matched:Boolean(hit?.closest(${JSON.stringify(sourceSelector)})),tag:hit?.tagName,classes:hit?.className}; })()`);
  if (!startHit.matched) throw new Error(`El gesto no inició sobre el bloque: ${JSON.stringify(startHit)}`);
  await evaluate(`(() => {
    window.__advancedDrag={active:false,magnetic:false,announcements:[]};
    window.__advancedObserver=new MutationObserver(()=>{
      window.__advancedDrag.active ||= document.querySelector('.editor-shell')?.classList.contains('drag-active') === true;
      window.__advancedDrag.magnetic ||= Boolean(document.querySelector('[data-rp-magnetic-active="true"]'));
      const status=document.querySelector('.drag-status')?.textContent?.trim();
      if(status && !window.__advancedDrag.announcements.includes(status)) window.__advancedDrag.announcements.push(status);
    });
    window.__advancedObserver.observe(document.body,{subtree:true,childList:true,attributes:true});
  })()`);
  const touch = (position) => ({ id: 1, x: position.x, y: position.y, radiusX: 8, radiusY: 8, force: .9 });
  await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch(from)] });
  await sleep(390);
  for (let index = 1; index <= 28; index += 1) {
    const ratio = index / 28;
    await call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [touch({ x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio })] });
    await sleep(34);
  }
  const adjusted = await evaluate(`(() => { const target=document.querySelector(${JSON.stringify(targetSelector)}),sheet=document.querySelector('.editor-bottom-sheet')?.getBoundingClientRect(); const box=target.getBoundingClientRect(),bottom=sheet?.top?sheet.top-16:innerHeight-16; return {x:box.left+box.width/2,y:Math.max(80,Math.min(bottom,box.top+box.height/2))}; })()`);
  for (let index = 1; index <= 10; index += 1) {
    const ratio = index / 10;
    await call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [touch({ x: to.x + (adjusted.x - to.x) * ratio, y: to.y + (adjusted.y - to.y) * ratio })] });
    await sleep(36);
  }
  await sleep(180);
  await screenshot('02-zona-magnetica-activa.png');
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(900);
  return evaluate(`(() => { window.__advancedObserver?.disconnect(); return window.__advancedDrag; })()`);
}

await mkdir(outputDirectory, { recursive: true });
await call('Page.enable');
await call('Runtime.enable');
await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });

let siteId = '';
try {
  await call('Page.navigate', { url: `${appUrl}/templates` });
  await waitFor(() => evaluate(`document.querySelectorAll('app-template-card').length>0`), 'No cargaron las plantillas.');
  await click('app-template-card .primary');
  await waitFor(() => evaluate(`Boolean(document.querySelector('#site-name'))`), 'No abrió el creador.');
  const testName = `Núcleo táctil ${Date.now().toString().slice(-6)}`;
  await evaluate(`(() => { const input=document.querySelector('#site-name'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,${JSON.stringify(testName)}); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await click('.create-panel button[type=submit]');
  await waitFor(() => evaluate(`location.pathname.startsWith('/editor/') && Boolean(document.querySelector('.site-section'))`), 'No abrió el editor.');
  siteId = await evaluate(`location.pathname.split('/').pop()`);

  await clickByText('.sheet-tabs button', 'Páginas');
  await clickByText('.advanced-pages button', 'Nueva página');
  await waitFor(() => evaluate(`document.querySelectorAll('.page-card').length===2`), 'La segunda página no apareció.');
  await clickByText('.sheet-tabs button', 'Páginas');
  await screenshot('01-multipagina-real.png');
  const multipageBefore = await evaluate(`({cards:document.querySelectorAll('.page-card').length,active:document.querySelector('.page-card.active strong')?.textContent,slugs:[...document.querySelectorAll('.page-card small')].map(node=>node.textContent)})`);

  await clickByText('.page-select', 'Inicio');
  await click('.sheet-grabber button');
  await click('.sheet-grabber button');
  await sleep(250);
  await evaluate(`document.querySelector('.canvas-area').scrollTop=0`);
  const beforeOrder = await evaluate(`[...document.querySelectorAll('.site-section[data-section="hero"] > .section-blocks > .rendered-block')].map(node=>node.dataset.block)`);
  const gesture = await tactileDrag('.site-section[data-section="hero"] [data-block="heading"]', '.site-section[data-section="hero"] [data-block="button-group"]');
  const afterOrder = await evaluate(`[...document.querySelectorAll('.site-section[data-section="hero"] > .section-blocks > .rendered-block')].map(node=>node.dataset.block)`);
  if (JSON.stringify(beforeOrder) === JSON.stringify(afterOrder)) throw new Error('El gesto activó el imán pero no cambió el orden persistente.');
  await screenshot('03-despues-del-gesto.png');

  await click('app-editor-top-bar .save-action');
  await waitFor(() => evaluate(`['synced','conflict'].includes(document.querySelector('.save-status')?.dataset.state)`), 'El sitio no llegó al backend.', 20000);
  const remote = await evaluate(`fetch('http://localhost:5051/api/sites/${siteId}').then(async response=>({status:response.status,body:await response.json()}))`);
  await call('Page.reload');
  await waitFor(() => evaluate(`Boolean(document.querySelector('.editor-bottom-sheet'))`), 'El editor no recargó.');
  await clickByText('.sheet-tabs button', 'Páginas');
  const persistence = await evaluate(`({pages:document.querySelectorAll('.page-card').length,schema:JSON.parse(localStorage.getItem('redpoll.demo-sites.v1')).find(site=>site.id===${JSON.stringify(siteId)})?.schemaVersion,homePageId:JSON.parse(localStorage.getItem('redpoll.demo-sites.v1')).find(site=>site.id===${JSON.stringify(siteId)})?.homePageId})`);
  await screenshot('04-persistencia-recargada.png');

  const evidence = {
    siteId,
    multipageBefore,
    gesture,
    beforeOrder,
    afterOrder,
    orderChanged: JSON.stringify(beforeOrder) !== JSON.stringify(afterOrder),
    remote: { status: remote.status, version: remote.body.version, schemaVersion: remote.body.document.schemaVersion, pages: remote.body.document.pages.length },
    persistence,
  };
  await writeFile(`${outputDirectory}/browser-evidence.json`, JSON.stringify(evidence, null, 2));
  await writeFile(`${outputDirectory}/automated-walkthrough.json`, JSON.stringify({ actions: ['crear sitio','crear segunda página','volver a Inicio','mantener pulsado','mover bloque','activar imán','soltar','guardar','sincronizar CRUD','recargar','comprobar schema 5 y páginas'], evidence }, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  if (siteId) {
    await evaluate(`(async()=>{ try { const response=await fetch('http://localhost:5051/api/sites/${siteId}'); if(response.ok){ const remote=await response.json(); await fetch('http://localhost:5051/api/sites/${siteId}?expectedVersion='+remote.version,{method:'DELETE'}); } } catch {} const sites=JSON.parse(localStorage.getItem('redpoll.demo-sites.v1')||'[]').filter(site=>site.id!==${JSON.stringify(siteId)}); localStorage.setItem('redpoll.demo-sites.v1',JSON.stringify(sites)); })()`);
  }
  socket.close();
}
