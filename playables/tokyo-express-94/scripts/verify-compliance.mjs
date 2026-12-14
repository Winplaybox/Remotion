import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const distDir = resolve('dist');
const srcDir = resolve('src');

let failures = 0;
function check(label, pass, detail) {
  const mark = pass ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${label} — ${detail}`);
  if (!pass) failures += 1;
}

if (!existsSync(distDir)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const indexPath = join(distDir, 'index.html');
const indexHtml = readFileSync(indexPath, 'utf8');

// 1. YouTube Playables SDK script tag order
const sdkTag = 'https://www.youtube.com/game_api/v1';
const sdkIdx = indexHtml.indexOf(sdkTag);
const moduleIdx = indexHtml.indexOf('type="module"');
check(
  'YT Playables SDK <script> first in <head>',
  sdkIdx !== -1 && (moduleIdx === -1 || sdkIdx < moduleIdx),
  sdkIdx !== -1 ? `index=${sdkIdx}, appModule=${moduleIdx}` : 'Missing SDK script tag'
);

// 2. Walk dist/ to check sizes & zero external URLs
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const distFiles = walk(distDir);
let totalBytes = 0;
let maxFileBytes = 0;
let maxFileName = '';
const badExternalUrls = [];

for (const file of distFiles) {
  const bytes = statSync(file).size;
  totalBytes += bytes;
  if (bytes > maxFileBytes) {
    maxFileBytes = bytes;
    maxFileName = file.replace(distDir, 'dist');
  }
  if (/\.(html|js|css)$/i.test(file)) {
    const content = readFileSync(file, 'utf8');
    const matches = content.match(/https?:\/\/[^\s"'`)<>]+/g) ?? [];
    for (const url of matches) {
      if (!url.startsWith(sdkTag) && !url.startsWith('http://www.w3.org/')) {
        badExternalUrls.push(`${file.replace(distDir, 'dist')}: ${url}`);
      }
    }
  }
}

const totalMiB = totalBytes / (1024 * 1024);
const maxKiB = maxFileBytes / 1024;
check(
  'Total uncompressed bundle < 15 MiB recommended',
  totalMiB < 15,
  `${totalMiB.toFixed(2)} MiB`
);
check(
  'Every individual file < 512 KiB ideal',
  maxKiB < 512,
  `Largest file: ${maxFileName} (${maxKiB.toFixed(1)} KiB)`
);
check(
  'Zero external CDN / analytics / API URLs in dist/',
  badExternalUrls.length === 0,
  badExternalUrls.length === 0 ? 'Clean offline bundle' : badExternalUrls.slice(0, 5).join('; ')
);

// 3. Verify required SDK lifecycle hooks exist in source
const srcFiles = walk(srcDir).filter((f) => f.endsWith('.ts'));
const srcCorpus = srcFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
const requiredHooks = [
  'firstFrameReady',
  'gameReady',
  'onPause',
  'onResume',
  'onAudioEnabledChange',
  'saveData',
  'loadData',
  'sendScore',
  'requestInterstitialAd',
  'requestRewardedAd'
];
const missingHooks = requiredHooks.filter((h) => !srcCorpus.includes(h));
check(
  'All ytgame SDK lifecycle, save, score & ad hooks present',
  missingHooks.length === 0,
  missingHooks.length === 0 ? `${requiredHooks.length}/${requiredHooks.length} hooks verified` : `Missing: ${missingHooks.join(', ')}`
);

// 4. Verify zero fetch() / XMLHttpRequest in src/ (YT Playables strict sandbox)
const hasNetworkApi = /\bfetch\s*\(|new\s+XMLHttpRequest\b|navigator\.sendBeacon\b/.test(srcCorpus);
check('Zero prohibited fetch/XHR calls in src/', !hasNetworkApi, hasNetworkApi ? 'Found network call!' : 'Clean');

if (failures > 0) {
  console.error(`\nCompliance check FAILED (${failures} issue(s)).`);
  process.exit(1);
}
console.log('\nALL YOUTUBE PLAYABLES & CROSS-PLATFORM COMPLIANCE CHECKS PASSED.');
