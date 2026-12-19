/* Compact catalog export.
   The catalog is a recipe: family templates (written once) + axis combos.
   This script writes that recipe as JSON, streams full entry lists as JSONL
   when you actually want the raw rows, and estimates the disk savings.

   Usage:
     node scripts/export-catalog.mjs                     # write data/manifest.json
     node scripts/export-catalog.mjs --jsonl data/export/catalog.jsonl [--gz] [--cat "Cooling: Liquid"] [--limit 50000]
     node scripts/export-catalog.mjs --estimate          # sample-based size comparison
*/
import { writeFileSync, mkdirSync, createWriteStream } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createGzip } from 'node:zlib';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const D = require('../src/core/data.js');

const args = process.argv.slice(2);
function arg(name) { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : null; }
const kb = (n) => (n / 1024).toFixed(1) + ' kB';
const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';

if (args.includes('--estimate')) {
  const cat = D.catalog();
  const sampleSize = 2000;
  const step = Math.max(1, Math.floor(cat.length / sampleSize));
  let full = 0, comp = 0, n = 0;
  for (let i = 0; i < cat.length && n < sampleSize; i += step, n++) {
    full += Buffer.byteLength(JSON.stringify(D.resolveEntry(cat[i].slug)));
    comp += Buffer.byteLength(JSON.stringify(D.compactEntry(cat[i])));
  }
  const shared = D.CORE.reduce((a, e) => a + (e.lead || '').length + (e.how || '').length, 0);
  const scale = cat.length / n;
  console.log('sample: ' + n + ' entries of ' + cat.length);
  console.log('  full resolved entry:   ' + kb(full / n) + ' avg  → projected ' + mb(full * scale) + '');
  console.log('  compact JSONL entry:   ' + kb(comp / n) + ' avg  → projected ' + mb(comp * scale) + '');
  console.log('  ratio: ' + ((full / comp).toFixed(1)) + '× smaller in compact form');
  console.log('  shared family text:    ' + kb(shared) + ' written once across ' + D.CORE.length + ' core articles');
} else if (arg('jsonl') || args.includes('--jsonl')) {
  const outPath = join(root, arg('jsonl') || 'data/export/catalog.jsonl');
  mkdirSync(dirname(outPath), { recursive: true });
  const cat = D.catalog();
  const catFilter = arg('cat');
  const limit = arg('limit') ? parseInt(arg('limit'), 10) : Infinity;
  const gz = args.includes('--gz');
  const finalPath = gz ? outPath + '.gz' : outPath;
  const ws = createWriteStream(finalPath);
  const sink = gz ? createGzip({ level: 9 }) : null;
  if (sink) sink.pipe(ws);
  let count = 0, bytes = 0;
  for (const e of cat) {
    if (count >= limit) break;
    if (catFilter && e.cat !== catFilter) continue;
    const line = JSON.stringify(D.compactEntry(e)) + '\n';
    bytes += Buffer.byteLength(line);
    if (sink) { if (!sink.write(line)) await new Promise((r) => sink.once('drain', r)); }
    else if (!ws.write(line)) await new Promise((r) => ws.once('drain', r));
    count++;
  }
  if (sink) sink.end(); else ws.end();
  await new Promise((r) => ws.on('finish', r));
  console.log('wrote ' + count + ' entries (' + mb(bytes) + ' raw) to ' + finalPath);
} else {
  const out = join(root, 'data', 'manifest.json');
  mkdirSync(dirname(out), { recursive: true });
  const manifest = D.exportManifest();
  writeFileSync(out, JSON.stringify(manifest, null, 1) + '\n');
  console.log('manifest: ' + manifest.total + ' entries across ' + manifest.generators.length +
    ' generators + ' + manifest.coreArticles.length + ' curated articles → ' + kb(Buffer.byteLength(JSON.stringify(manifest))) + ' at ' + out);
}
