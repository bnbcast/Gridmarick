# Gridmarick

**Datacenter supply-chain encyclopedia & studios** — reference-grade articles on
transformers, electrical steel, cooling, critical materials, grid policy and siting,
fused with interactive studios: a supply-chain graph, a substitution lab, a deployment
optimizer and a materials scenario explorer.

- **1,047,556 catalog entries** in 14 domains, generated deterministically from
  74 curated articles and 29 permutation families (see `docs/PLAN.md` for the table).
  Every entry is addressable (`#/c/<slug>`).
- **Studio**: critical-path and bottleneck analysis over tiered supply-chain graphs,
  weighted substitution scoring (air vs liquid, GOES vs amorphous, copper vs aluminum…),
  region ranking + greedy MW allocation, and seeded material price paths.
- **Learn**: an 8-lesson curriculum with quick-check quizzes.
- Pure UMD core (`src/core/{data,logic,learn}.js`) shared by the React app and the
  Node smoke tests; hash routing; static hosting only.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # catalog integrity + million-entry gate + logic goldens + studio checks
npm run build      # production build to dist/ (+ route shells, sitemap, bundle gate)
npm run export     # compact recipe manifest → data/manifest.json
```

Requires Node 18+. No backend, no accounts.

## The data model: a recipe, not a million documents

Storing a million fully-written entries would be gigabytes. Gridmarick stores the
**recipe**: family templates written once, plus axis combinations per entry. Full
articles are materialized on demand (`resolveEntry`), and specs are rebuilt from the
generator. Exported evidence from `npm run export:estimate`:

| Form | Avg per entry | Projected for 1,047,556 entries |
|---|---:|---:|
| Fully resolved entry (JSON) | ~1.8 kB | ~1.79 GB |
| Compact row (JSONL) | ~0.3 kB | ~263 MB |
| Recipe manifest (all axes + article index) | — | **24 kB** (`data/manifest.json`) |

`node scripts/export-catalog.mjs --jsonl <path> [--gz] [--cat <category>] [--limit N]`
streams compact rows when you actually need the raw data on disk
(a 10,000-entry gzipped sample is ~87 kB).

## Architecture

| File | Role |
|---|---|
| `src/core/data.js` | UMD catalog core: 74 curated articles, 29 generator families, studio datasets (chains, substitutions, 40 regions, policies, materials), compact export |
| `src/core/logic.js` | UMD pure core: power/cooling sizing, supply-chain critical path, substitution scoring, deployment allocation, seeded scenario paths |
| `src/core/learn.js` | UMD curriculum data (lessons + quizzes) |
| `src/App.jsx` | Hash-routed shell: Home, Explore (virtualized, 1M rows), Article, Learn, About, ⌘K palette |
| `src/Studio.jsx` | Lazy-loaded studio: supply chain · substitution · deployment · materials |
| `src/styles.css` | Design tokens, dark-first with light-mode media query |
| `tests/` | `smoke.js` runner + focused suites (`catalog.js`, `logic.js`, `studio.js`) |
| `scripts/` | `gen-path-shells.mjs`, `generate-sitemap.mjs`, `check-bundle.mjs`, `export-catalog.mjs` |
| `docs/PLAN.md` | Architecture, catalog table, honesty policy, roadmap |

## Honesty rules

- Generated entries are labelled **model variants** — not products, with no price,
  availability, lead time or efficiency claimed.
- Region/option/material scores are **illustrative archetype indices**, not measured
  industry data.
- Curated articles link official organizations only (IEEE, IEC, FERC, PJM, ERCOT,
  ASHRAE, OCP, NFPA, EPA, EIA, EU, DOE…). No invented datasheet PDFs.
- No live prices or market data anywhere.

> Educational reference only — not engineering, procurement or investment advice.
> Verify everything against current manufacturer, utility and regulator sources.

## Deployment

Static build. For GitHub Pages under a subpath:

```bash
VITE_BASE=/Gridmarick/ npm run build
```

`.github/workflows/deploy.yml` runs tests, builds, and deploys `dist/` to Pages on
every push to `main`.

## License

MIT — see `LICENSE`. Third-party documents are linked, not redistributed.
