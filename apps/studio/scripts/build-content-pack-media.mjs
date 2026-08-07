/**
 * Genera las derivadas responsive de los ContentPack a partir de sus masters.
 *
 * Los masters viven fuera de `public/` para que nunca se sirvan; sólo se publican
 * las derivadas WebP. Se usa el mismo encoder del navegador que emplea
 * `BrowserMediaImageProcessor` en producción, de modo que un medio integrado y uno
 * subido por el usuario tengan la misma calidad.
 *
 * Requiere Chrome o Edge con DevTools Protocol en 9222, igual que el resto de
 * scripts del repo. La salida se versiona; no se ejecuta en cada build.
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mastersRoot = resolve(here, '../content-packs');
const publicRoot = resolve(here, '../public/assets/content-packs');
const endpoint = 'http://127.0.0.1:9222';
const WIDTHS = [320, 640, 1024, 1536];
const QUALITY = 0.86;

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

/** Redimensiona y codifica dentro de la página; devuelve las derivadas en base64. */
function encodeInPage(dataUrl, widths, quality) {
  return `(async () => {
    const blob = await (await fetch(${JSON.stringify(dataUrl)})).blob();
    const bitmap = await createImageBitmap(blob);
    const source = { width: bitmap.width, height: bitmap.height };
    const toBase64 = (out) => new Promise((done) => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result.split(',')[1]);
      reader.readAsDataURL(out);
    });
    const results = [];
    for (const width of ${JSON.stringify(widths)}) {
      if (width > source.width) continue;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = Math.max(1, Math.round(source.height * width / source.width));
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'high';
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const encoded = await new Promise((done) => canvas.toBlob(done, 'image/webp', ${quality}));
      if (!encoded) throw new Error('El navegador no pudo codificar WebP a ' + width + 'px.');
      results.push({ width, height: canvas.height, base64: await toBase64(encoded), bytes: encoded.size });
    }
    bitmap.close();
    return { width: source.width, height: source.height, results };
  })()`;
}

const packs = await readdir(mastersRoot, { withFileTypes: true });
const manifest = [];

for (const pack of packs.filter((entry) => entry.isDirectory())) {
  const masters = (await readdir(join(mastersRoot, pack.name))).filter((name) => /\.(png|jpg|jpeg|webp)$/i.test(name));
  await mkdir(join(publicRoot, pack.name), { recursive: true });
  for (const master of masters) {
    const slot = master.replace(/\.[^.]+$/, '');
    const bytes = await readFile(join(mastersRoot, pack.name, master));
    const mime = /\.png$/i.test(master) ? 'image/png' : /\.webp$/i.test(master) ? 'image/webp' : 'image/jpeg';
    const dataUrl = `data:${mime};base64,${bytes.toString('base64')}`;
    const encoded = await evaluate(encodeInPage(dataUrl, WIDTHS, QUALITY));
    const emitted = [];
    for (const variant of encoded.results) {
      const file = `${slot}-${variant.width}.webp`;
      await writeFile(join(publicRoot, pack.name, file), Buffer.from(variant.base64, 'base64'));
      emitted.push({ file, width: variant.width, height: variant.height, bytes: variant.bytes });
      console.log(`  ${pack.name}/${file} — ${(variant.bytes / 1024).toFixed(1)} kB`);
    }
    manifest.push({
      pack: pack.name,
      slot,
      master,
      masterBytes: bytes.length,
      width: encoded.width,
      height: encoded.height,
      variants: emitted,
    });
  }
}

await writeFile(join(mastersRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nDerivadas generadas para ${manifest.length} slot(s).`);
socket.close();
