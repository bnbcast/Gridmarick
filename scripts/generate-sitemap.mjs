/* Post-build: sitemap.xml + robots.txt for curated routes. */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const BASE = process.env.GRIDMARICK_BASE_URL || 'https://bnbcast.github.io/Gridmarick';
const D = require('../src/core/data.js');

const urls = [BASE + '/', ...['explore', 'studio', 'learn', 'about'].map((s) => BASE + '/' + s + '/'),
  ...D.CORE.map((e) => BASE + '/c/' + e.slug + '/')];

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => '  <url><loc>' + u + '</loc></url>').join('\n') + '\n</urlset>\n';
writeFileSync(join(dist, 'sitemap.xml'), xml);
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + BASE + '/sitemap.xml\n');
console.log('sitemap: ' + urls.length + ' urls + robots.txt');
