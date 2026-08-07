import { mkdir, writeFile } from 'node:fs/promises';

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const outputDirectory = '../../test-results/bloque-01';
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function waitFor(check, message, timeout = 60000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await check()) return;
    await sleep(180);
  }
  throw new Error(message);
}

const targets = await fetch(`${endpoint}/json/list`).then((response) => response.json());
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

async function click(selector) {
  const clicked = await evaluate(`(() => { const node=document.querySelector(${JSON.stringify(selector)}); if(!node)return false; node.click(); return true; })()`);
  if (!clicked) throw new Error(`No apareció el control ${selector}`);
  await sleep(100);
}

async function viewport(width, height) {
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600, screenWidth: width, screenHeight: height });
  await sleep(350);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`${outputDirectory}/${name}`, Buffer.from(result.data, 'base64'));
}

async function uploadGenerated(selector, specs) {
  const serialized = JSON.stringify(specs);
  await evaluate(`(async () => {
    const input=document.querySelector(${JSON.stringify(selector)});
    if(!input) throw new Error('No existe el selector de archivo');
    const specs=${serialized};
    const transfer=new DataTransfer();
    for(const [index,spec] of specs.entries()) {
      const canvas=document.createElement('canvas'); canvas.width=spec.width||1600; canvas.height=spec.height||900;
      const context=canvas.getContext('2d');
      const gradient=context.createLinearGradient(0,0,canvas.width,canvas.height);
      gradient.addColorStop(0,spec.colors[0]); gradient.addColorStop(1,spec.colors[1]); context.fillStyle=gradient; context.fillRect(0,0,canvas.width,canvas.height);
      context.fillStyle='rgba(255,255,255,.72)'; context.beginPath(); context.arc(canvas.width*(.2+index*.08),canvas.height*.36,canvas.height*.2,0,Math.PI*2); context.fill();
      context.fillStyle='rgba(15,20,35,.78)'; context.font='700 72px sans-serif'; context.fillText(spec.label,canvas.width*.08,canvas.height*.82);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      const target=spec.bytes||blob.size;
      const padding=new Uint8Array(Math.max(0,target-blob.size));
      transfer.items.add(new File([blob,padding],spec.name,{type:'image/png'}));
    }
    input.files=transfer.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));
  })()`);
}

try {
  await mkdir(outputDirectory, { recursive: true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: `window.__redpollCls=0; try { new PerformanceObserver((list)=>{ for(const entry of list.getEntries()){ if(!entry.hadRecentInput) window.__redpollCls+=entry.value; } }).observe({type:'layout-shift',buffered:true}); } catch {}` });
  await viewport(390, 844);
  await call('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"), 'La portada no abrió.');
  await evaluate(`(async()=>{ localStorage.clear(); await new Promise(resolve=>{ const request=indexedDB.deleteDatabase('redpoll.media.v1'); request.onsuccess=request.onerror=request.onblocked=()=>resolve(); }); location.reload(); })()`);
  await waitFor(() => evaluate("document.querySelectorAll('.template-card').length===4"), 'No aparecieron las plantillas.');
  await click('.template-card[data-template=maximal] .use-template');
  await waitFor(() => evaluate("Boolean(document.querySelector('.create-panel'))"), 'No abrió el formulario de creación.');
  await evaluate(`(() => { const input=document.querySelector('#site-name'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,'REDPOLL Medios'); input.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.create-panel button[type=submit]').click(); })()`);
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') || Boolean(document.querySelector('.site-card'))"), 'El sitio no se creó.');
  if (!await evaluate("location.pathname.startsWith('/editor/')")) await click('.site-card');
  await waitFor(() => evaluate("location.pathname.startsWith('/editor/') && Boolean(document.querySelector('.site-section[data-section=about] [data-block=image]'))"), 'El editor no abrió.');

  await click('.site-section[data-section=about] [data-block=image] .media-empty');
  await waitFor(() => evaluate("Boolean(document.querySelector('app-media-library .empty-library'))"), 'La biblioteca vacía no apareció.');
  await screenshot('01-biblioteca-vacia.png');

  await click('app-media-library .media-tabs button:nth-child(2)');
  await uploadGenerated('app-media-library input[type=file]', [{ name:'foto-redpoll-3mb.png', label:'REDPOLL', colors:['#ff6b6b','#6658f5'], bytes:3*1024*1024, width:1600, height:900 }]);
  await waitFor(() => evaluate("document.querySelectorAll('app-media-library .media-card').length===1 && !document.querySelector('app-media-library .media-card img')?.src.includes('undefined')"), 'La foto de 3 MB no terminó de procesarse.');
  await screenshot('02-subida.png');
  await click('app-media-library .media-card');
  await click('app-media-library footer .primary');
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=about] [data-block=image] img')?.src.startsWith('blob:')"), 'La imagen real no llegó al lienzo.');
  await evaluate(`(() => { const block=document.querySelector('.site-section[data-section=about] [data-block=image]'); block.scrollIntoView({block:'center'}); block.click(); })()`);
  await waitFor(() => evaluate("Boolean(document.querySelector('.image-actions'))"), 'No aparecieron las acciones de imagen.');
  await evaluate(`(() => { const alt=document.querySelector('.image-actions input'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(alt,'Equipo creativo de REDPOLL'); alt.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('.image-actions button:nth-child(2)').click(); })()`);
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=about] [data-block=image] img')?.style.objectFit==='contain'"), 'El ajuste contener no se aplicó.');
  await click('.preview-action');
  await evaluate(`(() => { const block=document.querySelector('.site-section[data-section=about] [data-block=image]'); const canvas=block.closest('.canvas-area'); const b=block.getBoundingClientRect(),c=canvas.getBoundingClientRect(); canvas.scrollTop+=b.top-c.top-(c.height-b.height)/2; })()`);
  await sleep(350);
  await screenshot('03-imagen-lienzo.png');
  await click('.preview-action');

  await click('.image-actions button:first-child');
  await waitFor(() => evaluate("Boolean(document.querySelector('app-media-library'))"), 'La biblioteca no reabrió.');
  await click('app-media-library .media-tabs button:nth-child(2)');
  await uploadGenerated('app-media-library input[type=file]', [{ name:'demasiado-grande.png', label:'8 MB', colors:['#ff9b4a','#d93065'], bytes:8*1024*1024, width:800, height:500 }]);
  await waitFor(() => evaluate("document.querySelector('app-media-library .media-error')?.textContent.includes('5 MB')"), 'No apareció el error de 5 MB.');
  await screenshot('07-error-tamano.png');
  await click('app-media-library .icon-button');

  await click('.library-tabs button:nth-child(2)');
  await waitFor(() => evaluate("Boolean(document.querySelector('.add-kind-switch button:nth-child(2)'))"), 'La biblioteca Añadir no abrió.');
  await click('.add-kind-switch button:nth-child(2)');
  await waitFor(() => evaluate("Boolean(document.querySelector('.component-card[data-block-type=gallery] .quick-add'))"), 'El catálogo de componentes no abrió.');
  await click('.component-card[data-block-type=gallery] .quick-add');
  await waitFor(() => evaluate("Boolean(document.querySelector('[data-block=gallery].selected'))"), 'No se añadió la galería.');
  await click('[data-block=gallery] .block-toolbar button:first-child');
  await waitFor(() => evaluate("Boolean(document.querySelector('app-media-library'))"), 'La biblioteca de la galería no abrió.');
  await click('app-media-library .media-tabs button:nth-child(2)');
  await uploadGenerated('app-media-library input[type=file]', [
    {name:'galeria-1.png',label:'UNO',colors:['#ff8a65','#7e57c2'],width:1200,height:800},
    {name:'galeria-2.png',label:'DOS',colors:['#26c6da','#1565c0'],width:1200,height:800},
    {name:'galeria-3.png',label:'TRES',colors:['#ffee58','#ef5350'],width:1200,height:800},
    {name:'galeria-4.png',label:'CUATRO',colors:['#66bb6a','#00897b'],width:1200,height:800},
    {name:'galeria-5.png',label:'CINCO',colors:['#ab47bc','#ec407a'],width:1200,height:800},
    {name:'galeria-6.png',label:'SEIS',colors:['#ffa726','#5c6bc0'],width:1200,height:800}
  ]);
  await waitFor(() => evaluate("document.querySelectorAll('app-media-library .media-card.selected').length===6"), 'Las seis imágenes no quedaron seleccionadas.', 90000);
  await click('app-media-library footer .primary');
  await waitFor(() => evaluate("document.querySelectorAll('[data-block=gallery] .gallery-visual img').length===6"), 'La galería no renderizó seis imágenes.', 60000);

  await evaluate("document.querySelector('[data-block=gallery]').scrollIntoView({block:'center'}); document.querySelector('.preview-action').click()");
  await sleep(500);
  await viewport(390, 844); await click('.device-switcher button:nth-child(3)'); await evaluate("document.querySelector('[data-block=gallery]').scrollIntoView({block:'center'})"); await screenshot('04-galeria-390.png');
  await viewport(768, 900); await click('.device-switcher button:nth-child(2)'); await evaluate("document.querySelector('[data-block=gallery]').scrollIntoView({block:'center'})"); await screenshot('05-galeria-768.png');
  await viewport(1440, 1000); await click('.device-switcher button:first-child'); await evaluate("document.querySelector('[data-block=gallery]').scrollIntoView({block:'center'})"); await screenshot('06-galeria-1440.png');

  const path = await evaluate('location.pathname');
  await call('Page.navigate', { url: `${appUrl}${path}` });
  await waitFor(() => evaluate("document.querySelectorAll('[data-block=gallery] .gallery-visual img').length===6"), 'La galería no persistió tras recargar.', 60000);
  await waitFor(() => evaluate("document.querySelector('.site-section[data-section=about] [data-block=image] img')?.style.objectFit==='contain'"), 'El ajuste contener no persistió.', 60000);
  const evidence = await evaluate(`(async()=>({
    path:location.pathname,
    mediaAssets:await new Promise((resolve,reject)=>{const request=indexedDB.open('redpoll.media.v1');request.onsuccess=()=>{const tx=request.result.transaction('assets','readonly');const all=tx.objectStore('assets').getAll();all.onsuccess=()=>resolve(all.result.length);all.onerror=()=>reject(all.error)};request.onerror=()=>reject(request.error)}),
    imagePersisted:document.querySelector('.site-section[data-section=about] [data-block=image] img')?.src.startsWith('blob:'),
    imageFit:document.querySelector('.site-section[data-section=about] [data-block=image] img')?.style.objectFit,
    imageAlt:document.querySelector('.site-section[data-section=about] [data-block=image] img')?.alt,
    imageWidth:Number(document.querySelector('.site-section[data-section=about] [data-block=image] img')?.getAttribute('width')),
    imageHeight:Number(document.querySelector('.site-section[data-section=about] [data-block=image] img')?.getAttribute('height')),
    srcsetEntries:document.querySelector('.site-section[data-section=about] [data-block=image] img')?.srcset.split(',').length,
    galleryImages:document.querySelectorAll('[data-block=gallery] .gallery-visual img').length,
    galleryColumns:getComputedStyle(document.querySelector('[data-block=gallery] .gallery-visual')).gridTemplateColumns.split(' ').length,
    localStorageHasDataImage:(localStorage.getItem('redpoll.demo-sites.v1')||'').includes('data:image'),
    cumulativeLayoutShift:Number((window.__redpollCls||0).toFixed(4))
  }))()`);
  await writeFile(`${outputDirectory}/browser-evidence.json`, JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  socket.close();
}
