/* Post-build bundle budget gate: gzip sizes over dist assets. */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(root, 'dist', 'assets');

const files = readdirSync(assets).filter((f) => !/\.(map|html)$/.test(f));
let raw = 0, gz = 0, jsRaw = 0, jsGz = 0;
const rows = [];
for (const f of files) {
  const buf = readFileSync(join(assets, f));
  const g = gzipSync(buf, { level: 9 }).length;
  raw += buf.length; gz += g;
  if (f.endsWith('.js')) { jsRaw += buf.length; jsGz += g; }
  rows.push([f, buf.length, g]);
}
rows.sort((a, b) => b[2] - a[2]).forEach(([f, r, g]) => console.log('  ' + String(Math.round(g / 1024)).padStart(4) + ' kB gz  ' + String(Math.round(r / 1024)).padStart(4) + ' kB raw  ' + f));

const budgets = { jsRaw: 400 * 1024, jsGz: 160 * 1024, totalRaw: 600 * 1024, totalGz: 200 * 1024 };
const fail = [];
if (jsRaw > budgets.jsRaw) fail.push('JS raw ' + jsRaw + ' > ' + budgets.jsRaw);
if (jsGz > budgets.jsGz) fail.push('JS gzip ' + jsGz + ' > ' + budgets.jsGz);
if (raw > budgets.totalRaw) fail.push('total raw ' + raw + ' > ' + budgets.totalRaw);
if (gz > budgets.totalGz) fail.push('total gzip ' + gz + ' > ' + budgets.totalGz);
if (!rows.some(([f]) => /Studio/i.test(f))) fail.push('lazy Studio chunk missing');

console.log('bundle: JS ' + Math.round(jsGz / 1024) + ' kB gz / ' + Math.round(jsRaw / 1024) + ' kB raw · total ' + Math.round(gz / 1024) + ' kB gz');
if (fail.length) { console.error('BUNDLE GATE FAIL\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('bundle gate: PASS');
