import { writeFileSync, readFileSync } from 'fs';
import { vitrea } from '../src/content/demos/vitrea';
import { pulso } from '../src/content/demos/pulso';
import { niebla } from '../src/content/demos/niebla';
import { exportHTML } from '../src/app/html';
const rt = readFileSync('runtime-dist/runtime.js', 'utf8');
const base = process.argv[2] || undefined;
for (const [k, f] of [['vitrea', vitrea], ['pulso', pulso], ['niebla', niebla]] as const) {
  const s = f(); writeFileSync(`tmp/${k}.html`, exportHTML(s, rt, { threeBase: base })); writeFileSync(`tmp/${k}.json`, JSON.stringify(s));
  console.log(k, Object.keys(s.pages[0].nodes).length, 'nodos');
}
