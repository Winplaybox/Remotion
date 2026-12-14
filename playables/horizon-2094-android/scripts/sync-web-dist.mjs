import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const sourceDist = resolve('../tokyo-express-94/dist');
const targetWww = resolve('www');

if (!existsSync(sourceDist)) {
  console.error('Build playables/tokyo-express-94 first (`npm run build`).');
  process.exit(1);
}

if (existsSync(targetWww)) {
  rmSync(targetWww, { recursive: true, force: true });
}
mkdirSync(targetWww, { recursive: true });
cpSync(sourceDist, targetWww, { recursive: true });
console.log(`Synced ${sourceDist} -> ${targetWww}`);
