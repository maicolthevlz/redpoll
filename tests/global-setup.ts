import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

/** Algunas pruebas cargan el runtime compilado (el editor lo incrusta con ?raw). Si aún no
    existe runtime-dist/, se compila una vez antes de empezar. */
export default function setup() {
  if (!existsSync('runtime-dist/runtime.js')) execSync('npm run build:runtime', { stdio: 'inherit' });
}
