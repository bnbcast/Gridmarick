/* Post-build: write per-route HTML shells (curated articles + sections) and 404.html.
   Variants hydrate client-side from the SPA fallback, so only core slugs get shells. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const BASE = process.env.GRIDMARICK_BASE_URL || 'https://bnbcast.github.io/Gridmarick';
const D = require('../src/core/data.js');

const html = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function shell({ title, desc, url }) {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace('</head>', `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n</head>`);
}
function write(route, page) {
  const dir = join(dist, ...route.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page);
}

const sections = [
  ['explore', 'Explore', 'Browse and search the datacenter supply chain catalog.'],
  ['studio', 'Studio', 'Supply-chain graph, substitution lab, deployment optimizer and materials scenarios.'],
  ['learn', 'Learn', 'A short curriculum for reading the catalog and studios.'],
  ['about', 'About', 'About Gridmarick, its honesty rules and its architecture.']
];
for (const [route, title, desc] of sections) {
  write(route, shell({ title: title + ' — Gridmarick', desc, url: BASE + '/' + route + '/' }));
}
for (const e of D.CORE) {
  write('c/' + e.slug, shell({
    title: e.name + ' — Gridmarick',
    desc: (e.summary || e.lead || '').slice(0, 180),
    url: BASE + '/c/' + e.slug + '/'
  }));
}
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
console.log('path shells: ' + (D.CORE.length + sections.length) + ' routes + 404.html');
