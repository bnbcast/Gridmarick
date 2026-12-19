import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';

const D = window.GridmarickData;
const L = window.GridmarickLogic;
const LEARN = window.GridmarickLearn;
const Studio = lazy(() => import('./Studio.jsx'));

const STATS = D.catalogStats();
const nf = new Intl.NumberFormat('en-US');

/* ---------- routing ---------- */
function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean).map(decodeURIComponent);
  if (!parts.length) return { page: 'home' };
  if (parts[0] === 'c') return { page: 'article', slug: parts[1] || '' };
  if (parts[0] === 'explore') {
    if (parts[1] === 'q') return { page: 'explore', query: parts.slice(2).join('/') };
    return { page: 'explore', cat: parts.slice(1).join('/') || null };
  }
  if (['studio', 'learn', 'about'].indexOf(parts[0]) >= 0) return { page: parts[0] };
  return { page: 'notfound', raw: h };
}
function go(hash) { window.location.hash = hash; }
function Link({ to, children, className }) {
  return <a className={className} href={'#/' + to} onClick={(e) => { e.preventDefault(); go(to); }}>{children}</a>;
}

/* ---------- shared bits ---------- */
function Chip({ children, tone }) { return <span className={'chip' + (tone ? ' chip-' + tone : '')}>{children}</span>; }
function Stat({ value, label }) {
  return <div className="stat"><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>;
}

function VirtualList({ items, height, rowHeight, render }) {
  const [top, setTop] = useState(0);
  const start = Math.max(0, Math.floor(top / rowHeight) - 4);
  const end = Math.min(items.length, Math.ceil((top + height) / rowHeight) + 4);
  return (
    <div className="vlist" style={{ height }} onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <div style={{ height: items.length * rowHeight, position: 'relative' }}>
        {items.slice(start, end).map((item, i) => (
          <div key={item.slug} className="vrow" style={{ position: 'absolute', top: (start + i) * rowHeight, left: 0, right: 0, height: rowHeight }}>
            {render(item)}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- palette ---------- */
function Palette({ onClose }) {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  useEffect(() => { if (inputRef.current) inputRef.current.focus(); }, []);
  const results = useMemo(() => {
    const query = q.toLowerCase().trim();
    if (!query) return D.CORE.slice(0, 8);
    return D.CORE.filter(e => (e.slug + ' ' + e.name + ' ' + e.cat + ' ' + (e.tags || []).join(' ')).toLowerCase().indexOf(query) >= 0).slice(0, 8);
  }, [q]);
  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
        <input ref={inputRef} className="palette-input" placeholder="Search curated articles, or press Enter to search all 1M+ entries…"
          value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'Enter' && q.trim()) { onClose(); go('explore/q/' + encodeURIComponent(q.trim())); }
          }} />
        <div className="palette-list">
          {results.map(e => (
            <button key={e.slug} className="palette-row" onClick={() => { onClose(); go('c/' + e.slug); }}>
              <span className="palette-name">{e.name}</span>
              <span className="palette-cat">{e.cat}</span>
            </button>
          ))}
          {q.trim() && (
            <button className="palette-row palette-all" onClick={() => { onClose(); go('explore/q/' + encodeURIComponent(q.trim())); }}>
              Search all {nf.format(STATS.total)} entries for “{q.trim()}” →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Header({ route, onSearch }) {
  const items = [
    ['', 'Home'], ['explore', 'Explore'], ['studio', 'Studio'], ['learn', 'Learn'], ['about', 'About']
  ];
  return (
    <header className="header">
      <Link to="" className="brand">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><rect x="1" y="1" width="22" height="22" rx="6" fill="url(#bg)" /><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0A84FF" /><stop offset=".55" stopColor="#BF5AF2" /><stop offset="1" stopColor="#FF9F0A" /></linearGradient></defs><path d="M5 17V11h3.5v6M10.2 17V6h3.5v11M15.4 17v-4h3.5v4" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinejoin="round" /></svg>
        </span>
        <span className="brand-name">Gridmarick</span>
      </Link>
      <nav className="nav">
        {items.map(([h, label]) => (
          <Link key={h} to={h} className={'nav-link' + (route.page === (h || 'home') ? ' active' : '')}>{label}</Link>
        ))}
      </nav>
      <button className="searchbtn" onClick={onSearch}>
        <span>Search</span><kbd>⌘K</kbd>
      </button>
    </header>
  );
}

/* ---------- home ---------- */
function Home({ onSearch }) {
  const cats = D.CATEGORIES;
  const featured = ['large-power-transformer', 'grain-oriented-electrical-steel', 'cdu', 'hyperscale-campus', 'interconnection-queue', 'copper']
    .map(s => D.CORE.find(e => e.slug === s)).filter(Boolean);
  return (
    <main className="page">
      <section className="hero">
        <div className="hero-kicker">Datacenter supply chain · power · cooling · policy</div>
        <h1>The datacenter supply chain, <span className="grad">mapped.</span></h1>
        <p className="hero-sub">
          An encyclopedia of transformers, electrical steel, cooling systems, critical materials and grid policy —
          with a supply-chain studio, a substitution lab and a deployment optimizer.
        </p>
        <div className="hero-actions">
          <Link to="explore" className="btn btn-primary">Explore the catalog</Link>
          <Link to="studio" className="btn">Open the studio</Link>
        </div>
        <div className="stats">
          <Stat value={nf.format(STATS.total)} label="catalog entries" />
          <Stat value={nf.format(D.CORE.length)} label="curated articles" />
          <Stat value={String(D.CATEGORIES.length)} label="domains" />
          <Stat value="4" label="studio tools" />
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Domains</h2><Link to="explore" className="muted-link">Browse all →</Link></div>
        <div className="cat-grid">
          {cats.map(c => (
            <Link key={c} to={'explore/' + encodeURIComponent(c)} className="cat-card">
              <div className="cat-card-top"><span className="cat-name">{c}</span><span className="cat-count">{nf.format(STATS.perCategory[c] || 0)}</span></div>
              <p className="cat-blurb">{(D.CATEGORY_META[c] || {}).blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Featured articles</h2></div>
        <div className="feature-grid">
          {featured.map(e => (
            <Link key={e.slug} to={'c/' + e.slug} className="feature-card">
              <Chip>{e.cat}</Chip>
              <h3>{e.name}</h3>
              <p>{e.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Studios</h2><Link to="studio" className="muted-link">Open →</Link></div>
        <div className="tool-grid">
          {[
            ['Supply-chain graph', 'Trace a product through tiers, find the critical path and single-source nodes.'],
            ['Substitution lab', 'Score alternatives (air vs liquid, GOES vs amorphous, copper vs aluminum) on your weights.'],
            ['Deployment optimizer', 'Rank regions on power, water, climate, policy and cost, then allocate a MW budget.'],
            ['Materials scenario', 'Deterministic illustrative price paths per material and scenario.']
          ].map(([t, d]) => <div key={t} className="tool-card"><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>

      <section className="section honesty">
        <h2>What this is (and is not)</h2>
        <p>
          Educational reference only. Generated entries are labelled <b>model variants</b> — not products, with no price,
          availability, lead time or efficiency claimed. Studio scores are illustrative archetype indices, not measured
          industry data. Verify everything against current manufacturer, utility and regulator sources. Not engineering,
          procurement or investment advice.
        </p>
      </section>
    </main>
  );
}

/* ---------- explore ---------- */
function Explore({ initialCat, initialQuery }) {
  const [all, setAll] = useState(null);
  const [cat, setCat] = useState(initialCat || '');
  const [q, setQ] = useState(initialQuery || '');
  const [coreOnly, setCoreOnly] = useState(false);
  const [building, setBuilding] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setAll(D.catalog());
      setBuilding(false);
    }, 30);
    return () => clearTimeout(t);
  }, []);

  const items = useMemo(() => {
    if (!all) return [];
    if (q.trim()) {
      const hits = D.search(q, 400);
      return coreOnly ? hits.filter(e => !e.variant) : hits;
    }
    let list = cat ? all.filter(e => e.cat === cat) : all;
    if (coreOnly) list = list.filter(e => !e.variant);
    return list;
  }, [all, q, cat, coreOnly]);

  return (
    <main className="page">
      <div className="explore-head">
        <h1>Explore</h1>
        <p className="muted">{building ? 'Preparing ' + nf.format(STATS.total) + ' entries…' : nf.format(items.length) + ' entries' + (q ? ' matching “' + q + '”' : cat ? ' in ' + cat : '')}</p>
      </div>
      <div className="explore-controls">
        <input className="text-input" placeholder="Full-text search across the catalog…" value={q} onChange={e => setQ(e.target.value)} />
        <label className="toggle"><input type="checkbox" checked={coreOnly} onChange={e => setCoreOnly(e.target.checked)} /> Curated only</label>
      </div>
      <div className="chips">
        <button className={'chip-btn' + (!cat ? ' on' : '')} onClick={() => setCat('')}>All</button>
        {D.CATEGORIES.map(c => (
          <button key={c} className={'chip-btn' + (cat === c ? ' on' : '')} onClick={() => setCat(cat === c ? '' : c)}>{c}</button>
        ))}
      </div>
      {building ? <div className="empty">Building the catalog in-browser…</div> : (
        items.length === 0 ? <div className="empty">No entries match. Try fewer words.</div> :
          <VirtualList items={items} height={560} rowHeight={64} render={e => (
            <Link to={'c/' + e.slug} className="entry-row">
              <div className="entry-main">
                <div className="entry-name">{e.name}</div>
                <div className="entry-meta">{e.cat}{e.variant ? ' · model variant' : ' · curated article'}</div>
              </div>
              <span className="entry-arrow">→</span>
            </Link>
          )} />
      )}
    </main>
  );
}

/* ---------- article ---------- */
function Article({ slug }) {
  const [entry, setEntry] = useState(undefined);
  useEffect(() => {
    setEntry(undefined);
    const t = setTimeout(() => setEntry(D.resolveEntry(slug)), 20);
    return () => clearTimeout(t);
  }, [slug]);
  if (entry === undefined) return <main className="page"><div className="empty">Resolving entry…</div></main>;
  if (entry === null) return <main className="page"><div className="empty">No entry “{slug}”. <Link to="explore">Browse the catalog →</Link></div></main>;
  return (
    <main className="page article">
      <div className="article-crumbs"><Link to="explore" className="muted-link">Explore</Link> / {entry.cat}</div>
      <h1>{entry.name}</h1>
      <div className="article-chips">
        <Chip tone="accent">{entry.cat}</Chip>
        {entry.variant ? <Chip tone="warn">model variant</Chip> : <Chip tone="ok">curated</Chip>}
        {entry.variant && <Chip>family: {entry.familyName}</Chip>}
      </div>
      {entry.variant && (
        <div className="callout warn">
          <b>Model variant.</b> {entry.honesty} This entry inherits the family article and adds an illustrative spec combination.
        </div>
      )}
      <p className="article-lead">{entry.lead}</p>
      {entry.how && <><h2>How to read it</h2><p>{entry.how}</p></>}
      <h2>Specifications</h2>
      <table className="spec-table"><tbody>
        {entry.specs.map(([k, v], i) => <tr key={i}><th>{k}</th><td>{v}</td></tr>)}
      </tbody></table>
      {entry.tags && entry.tags.length > 0 && <div className="article-tags">{entry.tags.map(t => <Chip key={t}>{t}</Chip>)}</div>}
      <h2>Sources</h2>
      {entry.sources && entry.sources.length > 0 ? (
        <ul className="sources">{entry.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a> <span className="muted">{s.url}</span></li>)}</ul>
      ) : <p className="muted">No external source is attached to this entry. Curated articles link official organizations only; variants intentionally carry no sources.</p>}
      {entry.variant && (
        <div className="article-footer-nav">
          <Link to={'c/' + entry.familySlug} className="btn">Read the family article: {entry.familyName} →</Link>
        </div>
      )}
    </main>
  );
}

/* ---------- learn ---------- */
function Learn() {
  const [active, setActive] = useState(LEARN.LESSONS[0].id);
  const [picked, setPicked] = useState(null);
  const lesson = LEARN.LESSONS.find(l => l.id === active);
  const quiz = lesson.quiz;
  return (
    <main className="page learn">
      <h1>Learn</h1>
      <p className="muted">A short curriculum for reading the catalog and the studios.</p>
      <div className="learn-layout">
        <aside className="learn-list">
          {LEARN.LESSONS.map((l, i) => (
            <button key={l.id} className={'learn-item' + (l.id === active ? ' on' : '')}
              onClick={() => { setActive(l.id); setPicked(null); }}>
              <span className="learn-num">{i + 1}</span>
              <span>{l.title}</span>
              <span className="learn-min">{l.minutes} min</span>
            </button>
          ))}
        </aside>
        <article className="learn-body">
          <h2>{lesson.title}</h2>
          {lesson.body.map((p, i) => <p key={i}>{p}</p>)}
          <div className="quiz">
            <h3>Quick check</h3>
            <p className="quiz-q">{quiz.q}</p>
            <div className="quiz-options">
              {quiz.options.map((o, i) => (
                <button key={i} className={'quiz-opt' + (picked === i ? (i === quiz.answer ? ' correct' : ' wrong') : '') + (picked != null && i === quiz.answer ? ' correct' : '')}
                  onClick={() => setPicked(i)}>{o}</button>
              ))}
            </div>
            {picked != null && <p className="quiz-explain"><b>{picked === quiz.answer ? 'Correct.' : 'Not quite.'}</b> {quiz.explain}</p>}
          </div>
        </article>
      </div>
    </main>
  );
}

/* ---------- about ---------- */
function About() {
  return (
    <main className="page about">
      <h1>About Gridmarick</h1>
      <p>
        Gridmarick is a datacenter supply-chain encyclopedia: {nf.format(STATS.total)} catalog entries across
        power and transformers, electrical steel and magnetics, cooling (air and liquid), heat rejection and water,
        balance of plant, cables, racks, suppliers, standards, policy, grid/siting regions, critical materials and
        deployment archetypes.
      </p>
      <h2>Honesty rules</h2>
      <ul>
        <li>Curated articles are conceptual and link official organizations only (IEEE, IEC, FERC, PJM, ERCOT, ASHRAE, OCP, NFPA, EPA, EIA, EU, DOE…). No invented datasheet PDFs.</li>
        <li>Generated entries are labelled <b>model variants</b>: combinations of specifications for study, with no product, price, lead time or efficiency claimed.</li>
        <li>Studio region/option scores are <b>illustrative archetype indices</b>, not measured industry data.</li>
        <li>No live prices or market data. Material paths are deterministic illustrations.</li>
      </ul>
      <h2>How it is built</h2>
      <p>
        A pure UMD core (<code>src/core/data.js</code>, <code>logic.js</code>, <code>learn.js</code>) shared by the
        React app and the Node smoke tests, a hash-routed SPA, and a deterministic permutation generator that expands
        curated families into the full catalog. The catalog is generated in-browser on first use.
      </p>
      <h2>Disclaimer</h2>
      <p className="callout warn">Educational reference only — not engineering, procurement or investment advice. Verify all figures against current official sources before making decisions.</p>
      <h2>License</h2>
      <p>MIT. Third-party documents are linked, not redistributed.</p>
    </main>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [route, setRoute] = useState(parseHash());
  const [palette, setPalette] = useState(false);
  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(p => !p); }
      if (e.key === 'Escape') setPalette(false);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey); };
  }, []);

  let page;
  if (route.page === 'home') page = <Home />;
  else if (route.page === 'explore') page = <Explore initialCat={route.cat} initialQuery={route.query} />;
  else if (route.page === 'article') page = <Article slug={route.slug} />;
  else if (route.page === 'studio') page = <Suspense fallback={<main className="page"><div className="empty">Loading studio…</div></main>}><Studio /></Suspense>;
  else if (route.page === 'learn') page = <Learn />;
  else if (route.page === 'about') page = <About />;
  else page = <main className="page"><div className="empty">Page not found. <Link to="">Go home →</Link></div></main>;

  return (
    <div className="app">
      <Header route={route} onSearch={() => setPalette(true)} />
      {page}
      <footer className="footer">
        <span>Gridmarick · datacenter supply-chain encyclopedia</span>
        <span>Educational only · MIT</span>
      </footer>
      {palette && <Palette onClose={() => setPalette(false)} />}
    </div>
  );
}
