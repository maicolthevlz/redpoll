import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const endpoint = 'http://127.0.0.1:9222';
const appUrl = process.env['REDPOLL_STUDIO_URL'] ?? 'http://localhost:4310';
const sleep = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function waitFor(check, message, timeout = 24000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await check()) return;
    await sleep(180);
  }
  throw new Error(message);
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

/** Un socket cerrado deja colgada cada llamada en vuelo si nadie la rechaza. */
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
  if (message.method === 'Runtime.exceptionThrown') console.error('BROWSER_EXCEPTION', message.params.exceptionDetails.text);
  if (!message.id) return;
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

/**
 * Toda llamada tiene plazo. Sin él, una orden que el navegador nunca responde
 * deja la prueba colgada en silencio, que es peor que verla fallar: no dice ni
 * dónde se quedó.
 */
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

/**
 * Barras fijas al pie que tapan lo que hay debajo: el panel del editor y la
 * navegación móvil. Un toque tiene que quedar por encima de la que esté visible,
 * o el dedo aterriza en la barra en vez de en el objetivo.
 */
const BOTTOM_BARS = '.editor-bottom-sheet,.mobile-navigation';

const visibleBottomExpression = `(() => {
  const bars=[...document.querySelectorAll(${JSON.stringify(BOTTOM_BARS)})]
    .map((bar)=>bar.getBoundingClientRect())
    .filter((box)=>box.height>0 && box.bottom>innerHeight-2);
  return bars.reduce((top,box)=>Math.min(top,box.top-14), innerHeight-12);
})()`;

async function elementPoint(selector) {
  return evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    const canvas=element.closest('.canvas-area');
    const panel=document.querySelector('.editor-bottom-sheet');
    if(canvas && panel && innerWidth<1100){
      const b=element.getBoundingClientRect(), c=canvas.getBoundingClientRect(), p=panel.getBoundingClientRect();
      canvas.scrollTop += b.top+b.height/2-(c.top+Math.max(80,p.top-c.top)/2);
    } else element.scrollIntoView({ block:'center', inline:'center' });

    const centre=()=>{ const b=element.getBoundingClientRect(); return { x:b.left+b.width/2, y:b.top+b.height/2 }; };
    const reaches=(point)=>point.y>=12 && point.y<=innerHeight-2 && point.x>=1 && point.x<=innerWidth-1
      && document.elementFromPoint(point.x,point.y)?.closest(${JSON.stringify(selector)})===element;

    /**
     * Puntos candidatos dentro del elemento, del centro hacia los bordes. Un
     * elemento seleccionado puede tener su barra contextual encima justo en el
     * centro; el dedo tiene que caer donde de verdad responde el objetivo.
     */
    const candidates=()=>{
      const b=element.getBoundingClientRect();
      const xs=[b.left+b.width/2, b.left+b.width*0.25, b.left+b.width*0.75, b.left+6, b.right-6];
      const ys=[b.top+b.height/2, b.bottom-6, b.top+b.height*0.75, b.top+b.height*0.25, b.top+6];
      const points=[];
      for(const y of ys) for(const x of xs) points.push({ x, y });
      return points;
    };

    // Si el centro del elemento ya está despejado, ése es el punto: recortarlo
    // contra una barra que un modal tapa mandaría el dedo a otra parte.
    let point=centre();
    if(reaches(point)) return point;
    for(const candidate of candidates()) if(reaches(candidate)) return candidate;

    // Sólo cuando no se alcanza se desplaza lo justo para dejarlo sobre la barra
    // visible. Instantáneo a propósito: con animación, la medida siguiente
    // devolvería la posición anterior.
    const overflow=point.y-(${visibleBottomExpression});
    if(overflow>0 && !canvas){
      const scroller=(()=>{
        for(let node=element.parentElement; node; node=node.parentElement){
          const style=getComputedStyle(node);
          if(/(auto|scroll)/.test(style.overflowY) && node.scrollHeight>node.clientHeight) return node;
        }
        return null;
      })();
      const host=scroller??document.documentElement;
      const previous=host.style.scrollBehavior;
      host.style.scrollBehavior='auto';
      if(scroller) scroller.scrollTop += overflow+16;
      else window.scrollBy({ top:overflow+16, behavior:'instant' });
      host.style.scrollBehavior=previous;
      point=centre();
      if(reaches(point)) return point;
      for(const candidate of candidates()) if(reaches(candidate)) return candidate;
    }

    const box=element.getBoundingClientRect();
    return { x:box.left+box.width/2, y:Math.max(12,Math.min(${visibleBottomExpression},box.top+box.height/2)) };
  })()`);
}

async function boxes(sourceSelector, targetSelector) {
  const prepared=await evaluate(`(() => {
    const source=document.querySelector(${JSON.stringify(sourceSelector)});
    const target=document.querySelector(${JSON.stringify(targetSelector)});
    if(!source||!target) return false;
    const scroller=target.closest('.canvas-area');
    const sourceCanvas=source.closest('.canvas-area');
    if(sourceCanvas){ sourceCanvas.style.scrollBehavior='auto'; source.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); }
    else if(scroller){ scroller.style.scrollBehavior='auto'; target.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); }
    else target.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    const sourceStrip=source.closest('.catalog-list,.component-grid,.editor-template-grid');
    if(sourceStrip){ const b=source.getBoundingClientRect(), s=sourceStrip.getBoundingClientRect(); sourceStrip.scrollLeft += b.left-s.left-(s.width-b.width)/2; }
    const sourceScroller=source.closest('.sheet-content');
    if(sourceScroller&&!sourceStrip){ const b=source.getBoundingClientRect(), s=sourceScroller.getBoundingClientRect(); sourceScroller.scrollTop += b.top-s.top-(s.height-b.height)/2; }
    return true;
  })()`);
  if(!prepared) return null;
  await sleep(220);
  return evaluate(`(() => {
    const source=document.querySelector(${JSON.stringify(sourceSelector)});
    const target=document.querySelector(${JSON.stringify(targetSelector)});
    if(!source||!target) return null;
    const scroller=target.closest('.canvas-area'), panel=document.querySelector('.editor-bottom-sheet');
    const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();
    const canvasBottom=scroller&&panel&&innerWidth<1100?panel.getBoundingClientRect().top-14:innerHeight-72;
    const sourceBottom=source.closest('.editor-bottom-sheet')?innerHeight-12:canvasBottom;
    const middle=Math.max(72,Math.min(sourceBottom,a.top+a.height/2));
    /**
     * La sección entera es el asa, pero sus bloques también arrastran y están
     * encima: agarrar por el centro empieza a mover el bloque que haya ahí, no
     * la sección. El dedo tiene que caer en el margen de la sección, que es por
     * donde el usuario la coge.
     */
    const grip=(() => {
      if(!source.matches('.site-section')) return {x:a.left+a.width/2,y:middle};
      const candidates=[{x:a.left+10,y:middle},{x:a.right-10,y:middle},
        {x:a.left+a.width/2,y:Math.max(72,Math.min(sourceBottom,a.top+14))},
        {x:a.left+a.width/2,y:Math.max(72,Math.min(sourceBottom,a.bottom-14))}];
      for(const candidate of candidates){
        const hit=document.elementFromPoint(candidate.x,candidate.y);
        if(hit&&!hit.closest('.rendered-block')&&hit.closest('.site-section')===source) return candidate;
      }
      return {x:a.left+a.width/2,y:middle};
    })();
    return {from:grip,to:{x:b.left+b.width/2,y:Math.max(72,Math.min(canvasBottom,b.top+Math.min(95,Math.max(12,b.height*.3))))}};
  })()`);
}

/**
 * Punto donde soltar sobre un objetivo, ya en marcha el arrastre.
 *
 * El motor magnético sólo engancha una zona de inserción a menos de 88 px
 * (`resolveNearest`), y las zonas son franjas de 8 px entre elementos. Apuntar
 * al 34 % de alto del objetivo caía a ~95 px de la franja en una sección alta:
 * ninguna zona se activaba y el orden final lo decidía el reparto por omisión
 * del CDK, un hueco más abajo del pedido.
 *
 * Así que se apunta a la zona que el editor asocia al objetivo —la que lo
 * precede, o la primera de dentro si es un contenedor— que es además la que el
 * usuario ve iluminarse. Sólo existe durante el arrastre; fuera de él se mide
 * el objetivo como antes.
 */
/**
 * Comprueba que el punto de agarre mueve lo que la prueba dice mover. No basta
 * con `closest(selector)`: un bloque dentro de una sección también lo cumple, y
 * arrastraría el bloque en vez de la sección sin que nada avisara.
 */
async function gripHit(selector, point) {
  return evaluate(`(() => {
    const source=document.querySelector(${JSON.stringify(selector)});
    const hit=document.elementFromPoint(${point.x},${point.y});
    const insideBlock=Boolean(hit&&hit.closest('.rendered-block'));
    const matched=Boolean(hit&&hit.closest(${JSON.stringify(selector)}))
      && !(source&&source.matches('.site-section')&&insideBlock);
    return {tag:hit?.tagName,classes:hit?.className,text:hit?.textContent?.trim().slice(0,40),insideBlock,matched};
  })()`);
}

async function currentTargetPoint(selector) {
  return evaluate(`(() => {
    const target=document.querySelector(${JSON.stringify(selector)});
    if(!target)return null;
    const visible=(node)=>node&&node.getBoundingClientRect().height>0?node:null;
    const previous=target.previousElementSibling;
    const marker=visible(previous&&previous.matches('[data-rp-drop-kind]')?previous:null)
      ?? visible(target.querySelector(':scope > [data-rp-drop-kind]'));
    const b=(marker??target).getBoundingClientRect();
    const canvas=target.closest('.canvas-area'), panel=document.querySelector('.editor-bottom-sheet');
    const bottom=canvas&&panel&&innerWidth<1100?panel.getBoundingClientRect().top-14:innerHeight-72;
    const y=marker?b.top+b.height/2:b.top+Math.min(95,Math.max(12,b.height*.34));
    return {x:b.left+b.width/2,y:Math.max(72,Math.min(bottom,y))};
  })()`);
}

async function tapAt(point) {
  const touch = { x: point.x, y: point.y, radiusX: 7, radiusY: 7, force: .7, id: 1 };
  await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await sleep(40);
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function pointOn(selector) {
  const point = await elementPoint(selector);
  if (!point) throw new Error(`No apareció el objetivo táctil: ${selector}`);
  const hit=await evaluate(`(() => { const node=document.elementFromPoint(${point.x},${point.y}); return {tag:node?.tagName,classes:node?.className,text:node?.textContent?.trim().slice(0,40),matched:Boolean(node?.closest(${JSON.stringify(selector)}))}; })()`);
  if(!hit.matched) throw new Error(`El dedo no quedó sobre ${selector}: ${JSON.stringify({point,hit})}`);
  return point;
}

async function touchTap(selector) {
  await tapAt(await pointOn(selector));
  await sleep(90);
}

/**
 * Pestaña del panel por su nombre, no por su posición. El catálogo crece —Series
 * entró tercera en el bloque 08— y un `nth-child` fijo convierte cada añadido en
 * un fallo del recorrido que no tiene nada que ver con lo que se está probando.
 */
async function tapSheetTab(label) {
  const index = await evaluate(`(() => {
    const buttons=[...document.querySelectorAll('.sheet-tabs button')];
    return buttons.findIndex((button)=>button.textContent.replace(/[^\\p{L}]/gu,'')===${JSON.stringify(label)});
  })()`);
  if (index < 0) throw new Error(`El panel no tiene la pestaña «${label}».`);
  await touchTap(`.sheet-tabs button:nth-child(${index + 1})`);
}

/**
 * Doble toque real: el editor sólo lo reconoce si los dos toques caen sobre el
 * mismo bloque en menos de 380 ms.
 *
 * Un toque previo deja el bloque seleccionado —con su barra contextual ya
 * encima— y sólo entonces se busca el punto. Así los dos toques decisivos van
 * seguidos, sin un viaje al navegador entre medias que se coma el plazo, y
 * ambos caen donde el bloque responde incluso con la barra puesta.
 */
async function touchDoubleTap(selector) {
  await tapAt(await pointOn(selector));
  await sleep(120);
  const point = await pointOn(selector);
  await tapAt(point);
  await sleep(60);
  await tapAt(point);
  await sleep(140);
}

async function touchSwipe(selector, deltaY) {
  const point = await elementPoint(selector);
  if (!point) throw new Error(`No apareció la superficie deslizable: ${selector}`);
  const makeTouch = (y) => ({ x: point.x, y, radiusX: 8, radiusY: 8, force: .8, id: 1 });
  await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [makeTouch(point.y)] });
  for (let index = 1; index <= 12; index += 1) {
    await call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [makeTouch(point.y + deltaY * index / 12)] });
    await sleep(22);
  }
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(360);
}

async function mouseDrag(sourceSelector, targetSelector) {
  const points = await boxes(sourceSelector, targetSelector);
  if (!points) throw new Error(`No se pudo preparar el drag: ${sourceSelector} → ${targetSelector}`);
  const startHit=await evaluate(`(() => { const node=document.elementFromPoint(${points.from.x},${points.from.y}); return {tag:node?.tagName,classes:node?.className,text:node?.textContent?.trim().slice(0,50),source:Boolean(node?.closest(${JSON.stringify(sourceSelector)}))}; })()`);
  if(!startHit.source) throw new Error(`El mouse no quedó sobre ${sourceSelector}: ${JSON.stringify(startHit)}`);
  await call('Input.dispatchMouseEvent', { type:'mouseMoved', x:points.from.x, y:points.from.y });
  await call('Input.dispatchMouseEvent', { type:'mousePressed', x:points.from.x, y:points.from.y, button:'left', buttons:1, clickCount:1 });
  for (let index=1; index<=20; index+=1) {
    await call('Input.dispatchMouseEvent', { type:'mouseMoved', x:points.from.x+(points.to.x-points.from.x)*index/20, y:points.from.y+(points.to.y-points.from.y)*index/20, button:'left', buttons:1 });
    await sleep(27);
  }
  await evaluate(`document.querySelector(${JSON.stringify(targetSelector)})?.scrollIntoView({block:'center',inline:'center',behavior:'instant'})`);
  await sleep(220);
  const adjusted=await currentTargetPoint(targetSelector) ?? points.to;
  await call('Input.dispatchMouseEvent', { type:'mouseMoved', x:adjusted.x, y:adjusted.y, button:'left', buttons:1 });
  await sleep(140);
  await call('Input.dispatchMouseEvent', { type:'mouseReleased', x:adjusted.x, y:adjusted.y, button:'left', buttons:0, clickCount:1 });
  await sleep(720);
}

async function touchDrag(sourceSelector, targetSelector) {
  const points = await boxes(sourceSelector, targetSelector);
  if (!points) throw new Error(`No se pudo preparar el touch drag: ${sourceSelector} → ${targetSelector}`);
  const startHit=await evaluate(`(() => { const hit=document.elementFromPoint(${points.from.x},${points.from.y}); return {tag:hit?.tagName,classes:hit?.className,text:hit?.textContent?.trim().slice(0,40),matched:Boolean(hit?.closest(${JSON.stringify(sourceSelector)}))}; })()`);
  if(!startHit.matched) throw new Error(`El dedo no quedó sobre el origen ${sourceSelector}: ${JSON.stringify(startHit)}`);
  await evaluate(`(() => {
    window.__redpollDragObserver?.disconnect();
    window.__redpollDragVisual={active:false,magnetic:false,lifted:false,preview:false};
    const scan=()=>{ const seen=window.__redpollDragVisual; seen.active ||= document.querySelector('.editor-shell')?.classList.contains('drag-active') === true; seen.magnetic ||= Boolean(document.querySelector('.magnetic-drop-marker[data-rp-magnetic-active=true]')); seen.lifted ||= Boolean(document.querySelector('.drag-lift-label')); seen.preview ||= Boolean(document.querySelector('.cdk-drag-preview')); };
    window.__redpollDragObserver=new MutationObserver(scan);
    window.__redpollDragObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
    scan();
  })()`);
  const touch = (point) => ({ x:point.x, y:point.y, radiusX:7, radiusY:7, force:1, id:1 });
  await call('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[touch(points.from)] });
  await sleep(360);
  let visual={ active:false, magnetic:false, lifted:false, preview:false };
  for (let index=1; index<=24; index+=1) {
    const ratio=index/24;
    await call('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[touch({x:points.from.x+(points.to.x-points.from.x)*ratio,y:points.from.y+(points.to.y-points.from.y)*ratio})] });
    await sleep(30);
    if([5,10,15,20,24].includes(index)){
      await sleep(60);
      const frame=await evaluate(`({ active:document.querySelector('.editor-shell')?.classList.contains('drag-active'), magnetic:Boolean(document.querySelector('.magnetic-drop-marker[data-rp-magnetic-active=true]')), lifted:Boolean(document.querySelector('.drag-lift-label')), preview:Boolean(document.querySelector('.cdk-drag-preview')) })`);
      visual={ active:visual.active||frame.active, magnetic:visual.magnetic||frame.magnetic, lifted:visual.lifted||frame.lifted, preview:visual.preview||frame.preview };
    }
  }
  /**
   * El objetivo puede haber quedado fuera de la ventana: `boxes()` centra el
   * origen, y en un arrastre largo el destino queda a cientos de píxeles por
   * encima. Sin acercarlo, el punto final se recorta contra el borde superior y
   * el dedo suelta sobre la zona de inserción equivocada. `mouseDrag` ya lo
   * acercaba; el camino táctil no.
   */
  await evaluate(`document.querySelector(${JSON.stringify(targetSelector)})?.scrollIntoView({block:'center',inline:'center',behavior:'instant'})`);
  await sleep(220);
  const adjusted=await currentTargetPoint(targetSelector) ?? points.to;
  for (let index=1; index<=8; index+=1) {
    const ratio=index/8;
    await call('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[touch({x:points.to.x+(adjusted.x-points.to.x)*ratio,y:points.to.y+(adjusted.y-points.to.y)*ratio})] });
    await sleep(30);
  }
  await sleep(130);
  await call('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
  await sleep(820);
  const observed=await evaluate(`(() => { window.__redpollDragObserver?.disconnect(); return window.__redpollDragVisual; })()`);
  visual={ active:visual.active||observed.active, magnetic:visual.magnetic||observed.magnetic, lifted:visual.lifted||observed.lifted, preview:visual.preview||observed.preview };
  return visual;
}

async function pinch(selector) {
  const center = await elementPoint(selector);
  if (!center) throw new Error('No apareció el canvas para el gesto de pellizco.');
  const point = (id, x) => ({ id, x, y:center.y, radiusX:7, radiusY:7, force:.8 });
  await call('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[point(1,center.x-28),point(2,center.x+28)] });
  for (let index=1; index<=12; index+=1) {
    const spread=28+index*6;
    await call('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[point(1,center.x-spread),point(2,center.x+spread)] });
    await sleep(28);
  }
  await call('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
  await sleep(350);
}

async function shortcut(key, modifiers) {
  const code = `Key${key.toUpperCase()}`;
  await call('Input.dispatchKeyEvent', { type:'keyDown', key, code, modifiers });
  await call('Input.dispatchKeyEvent', { type:'keyUp', key, code, modifiers });
  await sleep(320);
}

async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format:'png', captureBeyondViewport:false });
  await writeFile(`test-results/${name}`, Buffer.from(result.data,'base64'));
}

function step(number, label) { console.log(`STEP_${String(number).padStart(2,'0')}`, label); }

try {
  await mkdir('test-results', { recursive:true });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('DOM.enable');
  await call('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true, screenWidth:390, screenHeight:844 });
  await call('Emulation.setTouchEmulationEnabled', { enabled:true, maxTouchPoints:5 });
  const navigation=await call('Page.navigate',{url:appUrl});
  if(navigation.errorText) throw new Error(`Chrome no pudo navegar: ${navigation.errorText}`);

  step(1,'previsualizar y crear un restaurante moderno');
  await waitFor(()=>evaluate("document.readyState==='complete' && document.body.textContent.includes('Crear sitio')"),'La pantalla inicial no abrió.');
  await evaluate('localStorage.clear(); location.reload()');
  await waitFor(()=>evaluate("document.querySelectorAll('.template-card').length===4"),'No aparecieron las cuatro plantillas.');
  await touchTap('.template-card[data-template=maximal] footer .secondary');
  await waitFor(()=>evaluate("document.querySelectorAll('app-template-preview .site-section').length===9"),'El ejemplo completo del restaurante no abrió.');
  await touchTap('app-template-preview .preview-device-toggle button:nth-child(3)');
  await waitFor(()=>evaluate("document.querySelector('app-template-preview .preview-frame')?.classList.contains('desktop')"),'El preview de escritorio no respondió.');
  await screenshot('tactile-alpha-template-preview.png');
  // En móvil el «Usar plantilla» de la cabecera está oculto por diseño; el del
  // pie del diálogo es el que ve el usuario.
  await touchTap('app-template-preview .preview-footer .use-button');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.create-panel'))"),'Usar plantilla no abrió la creación.');
  await evaluate(`(() => { const input=document.querySelector('#site-name'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Fuego y Sal Restaurante'); input.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.create-panel button[type=submit]').click(); })()`);
  await waitFor(()=>evaluate("location.pathname.startsWith('/editor/') && document.querySelectorAll('.site-section').length===9"),'No se creó el sitio de restaurante.');

  step(2,'deslizar el bottom sheet por sus tres estados');
  const tabLabels=await evaluate("Array.from(document.querySelectorAll('.sheet-tabs button')).map(button=>button.textContent.replace(/[^\\p{L}]/gu,''))");
  for(const expected of ['Secciones','Componentes','Estilo','Páginas']){
    if(!tabLabels.includes(expected)) throw new Error(`El panel minimizado no ofrece «${expected}». Tiene: ${tabLabels.join(', ')}`);
  }
  await touchSwipe('.sheet-grabber',-165);
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half'"),'El bottom sheet no llegó al estado intermedio.');
  await touchSwipe('.sheet-grabber',-165);
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='full'"),'El bottom sheet no llegó al estado expandido.');
  await touchSwipe('.sheet-grabber',190);
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half'"),'El bottom sheet no bajó al estado intermedio.');
  await touchSwipe('.sheet-grabber',190);
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='peek'"),'El bottom sheet no volvió al estado minimizado.');

  step(3,'seleccionar, deseleccionar y editar texto con doble toque');
  const originalHeading=await evaluate("document.querySelector('.site-section[data-section=hero] h1').innerText");
  await touchTap('.site-section[data-section=hero] h1');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=hero] [data-block=heading].selected')) && document.querySelector('.site-section[data-section=hero] h1')?.contentEditable==='false'"),'Un toque no seleccionó el texto.');
  await touchDoubleTap('.site-section[data-section=hero] h1');
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] h1')?.contentEditable==='true' && Boolean(document.querySelector('.inline-format .finish-edit'))"),'El doble toque no activó la edición directa.');
  await evaluate("document.querySelector('.site-section[data-section=hero] h1').focus(); document.execCommand('selectAll',false)");
  await call('Input.insertText',{text:'Una mesa para recordar'});
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] h1').innerText==='Una mesa para recordar'"),'El título no se editó dentro del canvas.');
  await touchTap('.inline-format .finish-edit');
  await evaluate("document.querySelector('.canvas-area').click()");
  await waitFor(()=>evaluate("!document.querySelector('.rendered-block.selected')"),'Tocar fuera no deseleccionó el elemento.');
  await shortcut('z',2);
  await waitFor(()=>evaluate(`document.querySelector('.site-section[data-section=hero] h1').innerText===${JSON.stringify(originalHeading)}`),'Ctrl+Z no deshizo la edición.');
  await shortcut('z',10);
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] h1').innerText==='Una mesa para recordar'"),'Ctrl+Shift+Z no rehízo la edición.');

  step(4,'cambiar imagen y color sin abrir opciones técnicas');
  await tapSheetTab('Estilo');
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half' && Boolean(document.querySelector('.style-color-row input'))"),'El estilo simple no abrió.');
  await evaluate(`(() => { const input=document.querySelector('.style-color-row input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'#d9472f'); input.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await screenshot('tactile-alpha-upload-source.png');
  await touchSwipe('.sheet-grabber',190);
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='peek'"),'El panel no dejó libre el canvas para editar la imagen.');
  await evaluate("document.querySelector('.site-section[data-section=hero] [data-block=image]').click()");
  // La barra contextual sustituyó a los antiguos `.image-actions`: «Editar
  // contenido» sobre una imagen abre directamente la biblioteca de medios.
  await waitFor(()=>evaluate("Boolean(document.querySelector('.context-toolbar[data-kind=block]'))"),'La imagen no mostró su barra contextual.');
  await evaluate("[...document.querySelectorAll('.context-toolbar[data-kind=block] button')].find(button=>button.textContent.trim()==='Editar contenido').click()");
  await waitFor(()=>evaluate("Boolean(document.querySelector('app-media-library .media-dialog'))"),'La biblioteca de medios no abrió.');
  await touchTap('app-media-library .media-tabs button:nth-child(2)');
  // La pestaña dibuja su contenido después del toque: sin esperar al campo, el
  // nodo se pedía antes de existir y el paso fallaba según lo cargada que
  // estuviera la máquina.
  await waitFor(()=>evaluate("Boolean(document.querySelector('app-media-library input[type=file]'))"),'La pestaña de subida no mostró el selector local de imagen.');
  const documentNode=await call('DOM.getDocument',{depth:-1,pierce:true});
  const imageInput=await call('DOM.querySelector',{nodeId:documentNode.root.nodeId,selector:'app-media-library input[type=file]'});
  if(!imageInput.nodeId) throw new Error('No apareció el selector local de imagen.');
  await call('DOM.setFileInputFiles',{nodeId:imageInput.nodeId,files:[resolve('test-results/tactile-alpha-upload-source.png')]});
  await waitFor(()=>evaluate("Boolean(document.querySelector('app-media-library .media-card'))"),'La imagen no apareció en la biblioteca.');
  await touchTap('app-media-library .media-card');
  await touchTap('app-media-library footer .primary');
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] [data-block=image] img')?.src.startsWith('blob:')"),'La imagen no fue reemplazada.');
  // El texto alternativo vive ahora en la pestaña Imagen del inspector.
  await evaluate("[...document.querySelectorAll('.context-toolbar[data-kind=block] button')].find(button=>button.textContent.trim()==='Estilo').click()");
  await waitFor(()=>evaluate("Boolean(document.querySelector('.property-tabs'))"),'El inspector de la imagen no abrió.');
  await evaluate("[...document.querySelectorAll('.property-tabs button')].find(button=>button.textContent.trim()==='Imagen').click()");
  await waitFor(()=>evaluate("Boolean(document.querySelector('.property-form input[formcontrolname=alt]'))"),'No apareció el texto alternativo de la imagen.');
  await evaluate(`(() => { const alt=document.querySelector('.property-form input[formcontrolname=alt]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(alt,'Interior del restaurante Fuego y Sal'); alt.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] [data-block=image] img')?.alt==='Interior del restaurante Fuego y Sal'"),'El texto alternativo no llegó a la imagen.');
  await evaluate("document.querySelector('.properties-panel .inspector-header button')?.click()");

  // El gesto va de Contacto hacia arriba, no al revés: la composición del
  // restaurante coloca Testimonios antes que Contacto, así que arrastrar
  // Testimonios «encima de Contacto» no movía nada y el paso sólo comprobaba
  // que el orden ya era el esperado.
  step(5,'mover Contacto encima de Testimonios con un dedo y deshacer');
  const expectedRestaurantOrder=await evaluate("(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('testimonials')<order.indexOf('contact'); })()");
  if(!expectedRestaurantOrder) throw new Error('La plantilla no inició con Testimonios antes de Contacto para probar el reordenamiento.');
  await evaluate("Object.defineProperty(navigator,'vibrate',{configurable:true,value:(value)=>{window.__redpollVibrations=(window.__redpollVibrations||[]).concat(value);return true;}}); document.querySelector('.site-section[data-section=contact]').click()");
  // La sección entera es el asa de arrastre; ya no hay un `.section-move` aparte.
  const sectionVisual=await touchDrag('.site-section[data-section=contact]','.site-section[data-section=testimonials]');
  await waitFor(()=>evaluate("(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('contact')<order.indexOf('testimonials'); })()"),'Contacto no quedó encima de Testimonios.');
  if(!sectionVisual.active||!sectionVisual.magnetic||!sectionVisual.lifted||!sectionVisual.preview) throw new Error(`El drag táctil no mostró toda la respuesta visual: ${JSON.stringify(sectionVisual)}`);
  await waitFor(()=>evaluate("(window.__redpollVibrations||[]).length>0"),'El gesto no produjo respuesta háptica.');
  const hapticSignals=await evaluate("(window.__redpollVibrations||[]).length");
  await waitFor(()=>evaluate("Boolean(document.querySelector('.undo-notice button'))"),'No apareció la acción temporal para deshacer.');
  await touchTap('.undo-notice button');
  await waitFor(()=>evaluate("(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('testimonials')<order.indexOf('contact'); })()"),'Deshacer inmediato no restauró el orden.');
  await shortcut('y',2);
  await waitFor(()=>evaluate("(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('contact')<order.indexOf('testimonials'); })()"),'Ctrl+Y no rehízo el movimiento.');

  step(6,'añadir una sección con long press y zonas magnéticas');
  await tapSheetTab('Secciones');
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half' && Boolean(document.querySelector('.catalog-card[data-section-type=faq]'))"),'La pestaña Secciones no abrió su catálogo.');
  const libraryVisual=await touchDrag('.catalog-card[data-section-type=faq] .drag-grip','#sections-canvas .site-section:last-of-type');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=faq].section-selected'))"),'La sección soltada no quedó seleccionada.');
  if(!libraryVisual.active||!libraryVisual.magnetic) throw new Error('La sección nueva no activó zonas magnéticas.');

  step(7,'mover componentes entre secciones y columnas');
  // Componentes es una pestaña propia; el antiguo conmutador dentro de «Añadir» ya no existe.
  await tapSheetTab('Componentes');
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half'"),'El panel no se reabrió para añadir componentes.');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.component-card[data-block-type=columns] .component-drag'))"),'La biblioteca no mostró Componentes.');
  await touchDrag('.component-card[data-block-type=columns] .component-drag','.site-section[data-section=faq] .section-blocks');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual'))"),'No se insertaron columnas.');
  await tapSheetTab('Componentes');
  await waitFor(()=>evaluate("document.querySelector('.editor-bottom-sheet')?.dataset.sheet==='half' && Boolean(document.querySelector('.component-card[data-block-type=text] .component-drag'))"),'El panel no se reabrió en Componentes para añadir texto.');
  await touchDrag('.component-card[data-block-type=text] .component-drag','.site-section[data-section=faq] .columns-visual .nested-drop-zone:first-child');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual .nested-drop-zone:first-child [data-block=text]'))"),'La primera columna no aceptó contenido.');
  await touchDrag('.site-section[data-section=faq] .columns-visual .nested-drop-zone:first-child [data-block=text]','.site-section[data-section=faq] .columns-visual .nested-drop-zone:nth-child(2)');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual .nested-drop-zone:nth-child(2) [data-block=text].selected'))"),'El componente no se movió ni quedó seleccionado en la segunda columna.');
  await touchDrag('.site-section[data-section=contact] [data-block=text]','.site-section[data-section=testimonials] > .section-blocks');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=testimonials] > .section-blocks > [data-block=text].selected'))"),'El componente no se movió entre secciones con touch.');
  await call('Emulation.setTouchEmulationEnabled',{enabled:false});
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false,screenWidth:1280,screenHeight:900});
  await sleep(500);
  await mouseDrag('.component-card[data-block-type=spacer] .component-drag','.site-section[data-section=products] > .section-blocks');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=products] > .section-blocks > [data-block=spacer].selected'))"),'El mouse no insertó el componente en otra sección.');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await sleep(450);
  await evaluate('location.reload()');
  await sleep(900);
  await waitFor(()=>evaluate("Boolean(document.querySelector('.preview-device')) && Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual .nested-drop-zone:nth-child(2) [data-block=text]'))"),'El editor no restauró el estado antes de probar el pellizco.');

  step(8,'ampliar visualmente el canvas con pellizco');
  await touchSwipe('.sheet-grabber',190);
  await pinch('.preview-device');
  const zoomObserved=await evaluate("Number(document.querySelector('.preview-device').style.getPropertyValue('--canvas-zoom'))>1.1 && Boolean(document.querySelector('.zoom-reset'))");
  if(!zoomObserved) throw new Error('El gesto de pellizco no amplió visualmente el canvas.');
  await evaluate("document.querySelector('.zoom-reset').click()");

  step(9,'guardar y capturar móvil, tablet y escritorio');
  await touchTap('.save-action');
  await waitFor(()=>evaluate("document.querySelector('.save-status').textContent.includes('Guardado')"),'No confirmó el guardado.');
  await tapSheetTab('Componentes');
  await screenshot('tactile-alpha-mobile.png');
  // El conmutador ordena móvil, tablet y escritorio. `first-child` es móvil, no
  // escritorio: la captura de escritorio venía saliendo en 390 px.
  await call('Emulation.setDeviceMetricsOverride',{width:820,height:1100,deviceScaleFactor:1,mobile:false});
  await sleep(450);
  await evaluate("document.querySelector('.device-switcher button:nth-child(2)').click()");
  await waitFor(()=>evaluate("Boolean(document.querySelector('.preview-device.tablet'))"),'El conmutador no pasó a tableta.');
  await screenshot('tactile-alpha-tablet.png');
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await sleep(450);
  await evaluate("document.querySelector('.device-switcher button:nth-child(3)').click()");
  await waitFor(()=>evaluate("Boolean(document.querySelector('.preview-device.desktop'))"),'El conmutador no pasó a escritorio.');
  await screenshot('tactile-alpha-desktop.png');

  step(10,'recargar y verificar la persistencia de las tres tareas');
  const editorPath=await evaluate('location.pathname');
  await evaluate('location.reload()');
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] h1')?.innerText==='Una mesa para recordar'"),'El título no persistió.');
  await waitFor(()=>evaluate("document.querySelector('.preview-device').style.getPropertyValue('--site-primary')==='#d9472f'"),'El color no persistió.');
  await waitFor(()=>evaluate("document.querySelector('.site-section[data-section=hero] [data-block=image] img')?.src.startsWith('blob:')"),'La imagen no persistió.');
  await waitFor(()=>evaluate("(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('testimonials')<order.indexOf('contact'); })()"),'El orden Testimonios/Contacto no persistió.');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual .nested-drop-zone:nth-child(2) [data-block=text]'))"),'El contenido entre columnas no persistió.');
  await waitFor(()=>evaluate("Boolean(document.querySelector('.site-section[data-section=testimonials] > .section-blocks > [data-block=text]'))"),'El componente movido entre secciones no persistió.');
  const health=await evaluate("fetch('http://localhost:5051/api/health').then(response=>response.json())");
  const evidence=await evaluate(`({
    path:location.pathname,
    siteName:document.querySelector('.site-identity input')?.value,
    template:document.querySelector('.preview-device')?.dataset.template,
    sections:document.querySelectorAll('.site-section').length,
    heading:document.querySelector('.site-section[data-section=hero] h1')?.innerText,
    primary:document.querySelector('.preview-device').style.getPropertyValue('--site-primary'),
    imageReplaced:document.querySelector('.site-section[data-section=hero] [data-block=image] img')?.src.startsWith('blob:'),
    imageAlt:document.querySelector('.site-section[data-section=hero] [data-block=image] img')?.alt,
    testimonialsAboveContact:(() => { const order=Array.from(document.querySelectorAll('#sections-canvas > .site-section')).map(item=>item.dataset.section); return order.indexOf('testimonials')<order.indexOf('contact'); })(),
    nestedInSecondColumn:Boolean(document.querySelector('.site-section[data-section=faq] .columns-visual .nested-drop-zone:nth-child(2) [data-block=text]')),
    movedBetweenSections:Boolean(document.querySelector('.site-section[data-section=testimonials] > .section-blocks > [data-block=text]')),
    hapticSignals:(window.__redpollVibrations||[]).length,
    simpleMode:document.body.textContent.includes('Modo simple'),
    persistedPath:${JSON.stringify(editorPath)}
  })`);
  evidence.hapticSignals=hapticSignals;
  evidence.bottomSheetStates=['peek','half','full'];
  evidence.touchDragVisual=sectionVisual;
  evidence.pinchZoom=zoomObserved;
  evidence.health=health;
  await writeFile('test-results/tactile-alpha-browser-smoke.json',JSON.stringify(evidence,null,2));
  console.log(JSON.stringify(evidence,null,2));
} finally {
  await call('Browser.close').catch(()=>undefined);
  socket.close();
}
