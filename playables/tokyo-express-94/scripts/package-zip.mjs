import { execSync } from 'node:child_process';
import { existsSync, statSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve('dist');
const outZip = resolve('tokyo-express-94-yt.zip');

if (!existsSync(distDir)) {
  console.error('dist/ folder not found. Run `npm run build` first.');
  process.exit(1);
}

if (existsSync(outZip)) {
  unlinkSync(outZip);
}

if (process.platform === 'win32') {
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${distDir}\\*' -DestinationPath '${outZip}' -Force"`, {
    stdio: 'inherit'
  });
} else {
  execSync(`cd "${distDir}" && zip -r "${outZip}" .`, { stdio: 'inherit' });
}

const sizeBytes = statSync(outZip).size;
const sizeMiB = (sizeBytes / (1024 * 1024)).toFixed(2);
console.log(`\nCreated ${outZip} (${sizeMiB} MiB)`);
console.log(`YouTube Playables limit check: ${Number(sizeMiB) < 15 ? 'PASS (<15 MiB recommended)' : 'CHECK SIZE'}`);
