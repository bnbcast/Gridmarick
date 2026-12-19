# Gridmarick — Plan & Architecture

**Goal (locked):** a datacenter supply-chain encyclopedia with interactive studios,
carrying 1,000K (1,000,000+) catalog entries, built as a pure UMD core + hash-routed
React SPA, tested by zero-dependency Node suites, deployed to GitHub Pages.

## Run

```
npm install
npm run dev      # http://localhost:3000
npm test         # node tests/smoke.js
npm run build    # vite build + path shells + sitemap + bundle gate
npm run export   # compact recipe manifest → data/manifest.json
```

## Data honesty policy

- No live prices, market data, or current lead times anywhere. Material paths are
  deterministic illustrations, not forecasts.
- Every generated entry is a labelled **model variant** with no manufacturer,
  product, price, availability or efficiency claimed. Its article inherits the
  family template and appends illustrative spec combinations.
- Region / substitution / material scores are **illustrative archetype indices**
  (0–10) for the optimizer, not measurements.
- Curated articles link official organizations only; no invented PDF URLs.
- Educational only: not engineering, procurement or investment advice.

## Catalog: 1,047,556 entries from 74 curated articles + 29 families

`data.js:generateCatalog()` iterates each family's axis product odometer-style
(no intermediate combo arrays) and emits lean records
`{ slug, name, cat, familySlug, g, combo }`. Specs, metrics and family text are
rebuilt on demand by `resolveEntry(slug)`; `catalog()` memoizes. `catalogStats()`
computes counts analytically so the home page never materializes the catalog.

| Generator | Entries | Axes |
|---|---:|---|
| cdu (Cooling: Liquid) | 367,416 | kw × rackkw × red × climate × fluid × loop × approach × pump × filter × pipe |
| deploy (Deployment Archetypes) | 207,360 | region × mw × cooling × queue × water × source × node |
| supplier (Manufacturers & Suppliers) | 102,400 | who × region × cls × tier × subtier |
| policy (Policy & Economics) | 97,920 | jur × inst × year × actor × stage |
| sitescore (Deployment Archetypes) | 97,200 | region × mw × cooling × profile × watermode × policymode × gridmode |
| rackcool (Racks & Compute Loads) | 46,170 | rackkw × sol × climate × dt × red × pue |
| tco (Power & Transformers) | 43,200 | mva × lf × price × grade × years × disc × escalation |
| sheet (Standards & Codes) | 36,000 | eq × spec × ed × region × enclosure × testregime |
| blueprint (Deployment Archetypes) | 5,760 | region × scale × cooling × source × grid |
| bom (Deployment Archetypes) | 5,760 | prod × comp × opt × tier |
| subst (Deployment Archetypes) | 5,760 | comp × alt × scen × profile × weights |
| tx (Power & Transformers) | 5,280 | kv × mva × cooling × app × phase × freq |
| queue (Grid & Siting) | 4,860 | iso × mw × tech × stage × year |
| upgrade (Grid & Siting) | 4,860 | iso × type × mw × year × driver |
| ups (Balance of Plant) | 1,800 | topo × kw × chem × min × mod |
| clause (Standards & Codes) | 1,800 | std × area × ed × scope |
| water (Heat Rejection & Water) | 1,800 | src × treat × mode × cycles × discharge |
| tariff (Grid & Siting) | 1,728 | iso × svc × year × tou |
| tower (Heat Rejection & Water) | 1,620 | kw × climate × fan × fill × drift |
| fleet (Power & Transformers) | 1,600 | age × mva × duty × region |
| plate (Cooling: Liquid) | 1,440 | channel × flow × fluid × body × fins |
| pdu (Balance of Plant) | 1,080 | type × rackkw × red × plug × mon |
| goes (Electrical Steel & Magnetics) | 1,008 | thk × loss × coat × origin |
| cable (Cables & Conductors) | 1,008 | cond × size × ins × install × shield |
| substn (Power & Transformers) | 960 | kv × mva × bay × red × yard |
| mat (Critical Materials) | 720 | mat × scen × year |
| reject (Heat Rejection & Water) | 486 | kw × climate × fan × mode |
| coolant (Cooling: Liquid) | 270 | fluid × metal × temp |
| core (Electrical Steel & Magnetics) | 216 | thk × core × mat × band |

Extra permutation axes per family live in the `EXTRA` table so a family's base axes
stay readable. The inline generator is the same for every family; `expand(cfg, g)`
yields deterministic, unique slugs.

## Domains (14)

Power & Transformers · Electrical Steel & Magnetics · Balance of Plant ·
Cables & Conductors · Cooling: Air · Cooling: Liquid · Heat Rejection & Water ·
Racks & Compute Loads · Manufacturers & Suppliers · Standards & Codes ·
Policy & Economics · Grid & Siting · Critical Materials · Deployment Archetypes

## Pure core (`logic.js`, golden-tested)

- Power: `transformerMva`, `transformerLosses`, `lossCost`, `transformerTco`.
- Cooling: `liquidFlowLpm`, `cduCount` (N/N+1/2N), `pueEstimate`, `wueEstimate`.
- Supply chain: `graphIndex`, `criticalPath` (DAG longest path), `singleSource`,
  `bottleneckScore` (lead 45% + supplier scarcity 35% + region concentration 20%).
- Substitution: `scoreOption`, `rankOptions` (weighted multi-criteria).
- Deployment: `siteScore`, `rankSites`, `allocateMW` (greedy with caps).
- Materials: `seededRng` (mulberry32), `hashSeed` (FNV-1a), `pricePath`, `lcoeIndex`.

No DOM, no `Math.random`, no `Date`; invalid inputs return 0 rather than `NaN`.

## Studio

1. **Supply chain** — 6 product archetypes as tiered DAGs; tier lead-multiplier sliders
   recompute the critical path and bottleneck ranking.
2. **Substitution** — 8 component families × 3–5 alternatives scored on 5 criteria
   with adjustable weights.
3. **Deployment** — 40 regions (12 archetypes × attributes), weight sliders, MW budget
   and max-per-site, greedy allocation tables.
4. **Materials** — 12 materials × 6 scenarios, seeded 10-year index path chart.

## Tests (zero-dependency Node)

`tests/smoke.js` runs suites from `tests/{catalog,logic,studio}.js`:

- catalog: ≥ 1,000,000 entries, analytic total equals materialized count,
  memoization, unique well-formed slugs, lean variant shape with resolvable families,
  `resolveEntry` rebuilds specs, curated depth, category coverage, family coverage,
  search, stats.
- logic: golden values for every formula (e.g. 100 MW at pf .95 + 25% headroom =
  131.58 MVA; critical path 35 weeks on a 4-node DAG; PUE 1.3; WUE 0.6 L/kWh).
- studio: chain edges resolve, substitution score completeness, 40 bounded regions,
  allocation respects caps and rank order, https-only policy sources, scenario table.

## App

Hash-routed SPA (`#/`, `#/explore`, `#/explore/q/<query>`, `#/c/<slug>`, `#/studio`,
`#/learn`, `#/about`). Explore is a hand-rolled virtual list over 1M entries
(row windowing, no dependency). The 1M catalog materializes once on first Explore/
Article use (~5 s on a desktop, memoized; the home page stays instant via analytic
counts). Studio is lazy-loaded. ⌘K palette searches curated articles and hands off
to full-catalog search.

## Build & deploy

- `gen-path-shells.mjs`: per-route HTML shells for the 74 curated articles + 4 sections,
  plus `404.html` SPA fallback.
- `generate-sitemap.mjs`: `sitemap.xml` (79 URLs) + `robots.txt`.
- `check-bundle.mjs`: gzip budget gate (measured: JS 96 kB gz, total 100 kB gz).
- GitHub Actions (`.github/workflows/deploy.yml`): test → build with
  `VITE_BASE=/Gridmarick/` → deploy `dist/` to Pages.

## Non-goals

- No backend, accounts, or live data feeds.
- Not a procurement or engineering design tool; no product claims.
- No claim that generated entries describe real equipment.

## Roadmap ideas

- Progressive catalog generation in idle chunks to smooth the first Explore.
- Per-category lazy generation.
- JSONL download from the Explore view.
- More curated deep articles (each new family automatically scales).
