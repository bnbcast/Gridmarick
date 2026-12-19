import React, { useMemo, useState } from 'react';

const D = window.GridmarickData;
const L = window.GridmarickLogic;
const nf = new Intl.NumberFormat('en-US');

const TABS = [
  ['chain', 'Supply chain'],
  ['subst', 'Substitution'],
  ['deploy', 'Deployment'],
  ['materials', 'Materials']
];

function Slider({ label, value, min, max, step, onChange, display }) {
  return (
    <label className="slider">
      <span className="slider-head"><span>{label}</span><span className="slider-val">{display != null ? display : value}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
    </label>
  );
}

function Bar({ value, max, tone }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return <div className="bar"><div className={'bar-fill' + (tone ? ' bar-' + tone : '')} style={{ width: pct + '%' }} /></div>;
}

/* ---------- 1. supply chain ---------- */
function ChainStudio() {
  const [chainId, setChainId] = useState(D.SUPPLY_CHAINS[0].id);
  const chain = D.SUPPLY_CHAINS.find(c => c.id === chainId);
  const tiers = [1, 2, 3, 4, 5];
  const [mult, setMult] = useState({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 });
  const nodes = useMemo(() => chain.nodes.map(n => ({ ...n, effLead: Math.round(n.leadWeeks * (mult[n.tier] || 1) * 10) / 10 })), [chain, mult]);
  const cp = useMemo(() => L.criticalPath(nodes, chain.edges), [nodes, chain]);
  const cpSet = new Set(cp.path);
  const ranked = useMemo(() => nodes.slice().sort((a, b) => L.bottleneckScore(b) - L.bottleneckScore(a)).slice(0, 6), [nodes]);
  return (
    <div className="studio-panel">
      <div className="studio-row">
        <label className="field"><span>Product archetype</span>
          <select value={chainId} onChange={e => setChainId(e.target.value)}>
            {D.SUPPLY_CHAINS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <div className="studio-result">
          <div className="result-kicker">Critical path</div>
          <div className="result-big">{L.fmtWeeks(cp.weeks)}</div>
          <div className="result-sub">{cp.path.length} nodes · longest lead-time chain</div>
        </div>
      </div>

      <div className="slider-grid">
        {tiers.map(t => (
          <Slider key={t} label={'Tier ' + t + ' lead multiplier'} value={mult[t]} min={0.5} max={2} step={0.1}
            display={mult[t].toFixed(1) + '×'} onChange={v => setMult(m => ({ ...m, [t]: v }))} />
        ))}
      </div>

      <div className="chain-board">
        {tiers.map(t => (
          <div key={t} className="chain-col">
            <div className="chain-col-head">Tier {t}</div>
            {nodes.filter(n => n.tier === t).map(n => {
              const score = L.bottleneckScore(n);
              return (
                <div key={n.id} className={'chain-node' + (cpSet.has(n.id) ? ' on-path' : '')}>
                  <div className="chain-node-top"><span className="chain-node-name">{n.label}</span></div>
                  <div className="chain-node-meta">{n.effLead} wk · {n.suppliers} supplier{n.suppliers === 1 ? '' : 's'}</div>
                  <div className="chain-node-score"><span>Bottleneck</span><Bar value={score} max={100} tone={score >= 60 ? 'warn' : score >= 40 ? 'mid' : 'ok'} /><b>{score}</b></div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="rank-grid">
        {ranked.map(n => (
          <div key={n.id} className="rank-row">
            <span className="rank-name">{n.label}</span>
            <Bar value={L.bottleneckScore(n)} max={100} tone="warn" />
            <span className="rank-val">{L.bottleneckScore(n)}</span>
          </div>
        ))}
      </div>
      <p className="note">{chain.note} Bottleneck index = lead time (45%) + supplier scarcity (35%) + region concentration (20%).</p>
    </div>
  );
}

/* ---------- 2. substitution ---------- */
function SubstStudio() {
  const [famId, setFamId] = useState(D.SUBSTITUTIONS[0].id);
  const fam = D.SUBSTITUTIONS.find(f => f.id === famId);
  const [weights, setWeights] = useState(() => Object.fromEntries(fam.criteria.map(c => [c.key, c.weight])));
  const criteria = useMemo(() => fam.criteria.map(c => ({ ...c, weight: weights[c.key] == null ? c.weight : weights[c.key] })), [fam, weights]);
  const ranked = useMemo(() => L.rankOptions(fam.options, criteria), [fam, criteria]);
  return (
    <div className="studio-panel">
      <div className="studio-row">
        <label className="field"><span>Component family</span>
          <select value={famId} onChange={e => {
            const f = D.SUBSTITUTIONS.find(x => x.id === e.target.value);
            setFamId(f.id);
            setWeights(Object.fromEntries(f.criteria.map(c => [c.key, c.weight])));
          }}>
            {D.SUBSTITUTIONS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </label>
        <div className="studio-result">
          <div className="result-kicker">Top option</div>
          <div className="result-big">{ranked[0].option.name}</div>
          <div className="result-sub">score {ranked[0].score} / 100</div>
        </div>
      </div>

      <div className="slider-grid">
        {fam.criteria.map(c => (
          <Slider key={c.key} label={c.label + (c.higherBetter === false ? ' (lower better)' : '')} value={criteria.find(x => x.key === c.key).weight}
            min={0} max={1} step={0.05} display={criteria.find(x => x.key === c.key).weight.toFixed(2)} onChange={v => setWeights(w => ({ ...w, [c.key]: v }))} />
        ))}
      </div>

      <div className="subst-list">
        {ranked.map((r, i) => (
          <div key={r.option.id} className={"subst-row" + (i === 0 ? ' win' : '')}>
            <span className="subst-rank">{i + 1}</span>
            <span className="subst-name">{r.option.name}</span>
            <Bar value={r.score} max={100} tone={i === 0 ? 'ok' : 'mid'} />
            <span className="subst-score">{r.score}</span>
            <div className="subst-detail">
              {fam.criteria.map(c => (
                <span key={c.key} className="subst-pill">{c.label}: {r.option.scores[c.key]}/10</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="note">{D.ILLUSTRATIVE} Scores are archetype indices (0–10) for comparison, not measured performance. Weights decide the winner.</p>
    </div>
  );
}

/* ---------- 3. deployment ---------- */
const SITE_CRITERIA = [
  ['power', 'Grid/power availability'],
  ['water', 'Water availability'],
  ['climate', 'Climate (cooling)'],
  ['policy', 'Policy environment'],
  ['cost', 'Cost environment']
];
function DeployStudio() {
  const [weights, setWeights] = useState({ ...L.SITE_WEIGHTS });
  const [mw, setMw] = useState(1000);
  const [maxSite, setMaxSite] = useState(300);
  const ranked = useMemo(() => L.rankSites(D.REGIONS, weights), [weights]);
  const alloc = useMemo(() => L.allocateMW(D.REGIONS, mw, maxSite, weights), [mw, maxSite, weights]);
  return (
    <div className="studio-panel">
      <div className="studio-row">
        <div className="studio-result">
          <div className="result-kicker">Best site under your weights</div>
          <div className="result-big">{ranked[0].site.name}</div>
          <div className="result-sub">score {ranked[0].score} / 100 · {ranked[0].site.archetypeLabel}</div>
        </div>
        <div className="studio-result">
          <div className="result-kicker">Allocation</div>
          <div className="result-big">{nf.format(Math.round(alloc.allocation.reduce((a, x) => a + x.mw, 0)))} MW</div>
          <div className="result-sub">{alloc.unallocatedMW > 0 ? alloc.unallocatedMW + ' MW unallocated' : 'fully allocated across ' + alloc.allocation.length + ' sites'}</div>
        </div>
      </div>

      <div className="slider-grid">
        {SITE_CRITERIA.map(([k, label]) => (
          <Slider key={k} label={label} value={weights[k]} min={0} max={1} step={0.05} display={weights[k].toFixed(2)}
            onChange={v => setWeights(w => ({ ...w, [k]: v }))} />
        ))}
        <Slider label="MW budget" value={mw} min={100} max={5000} step={100} display={nf.format(mw) + ' MW'} onChange={setMw} />
        <Slider label="Max per site" value={maxSite} min={50} max={1200} step={50} display={maxSite + ' MW'} onChange={setMaxSite} />
      </div>

      <div className="two-col">
        <div>
          <h3 className="mini-head">Region ranking</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>Region</th><th>Score</th><th>Queue</th></tr></thead>
              <tbody>
                {ranked.slice(0, 14).map((r, i) => (
                  <tr key={r.site.id}>
                    <td>{i + 1}</td><td>{r.site.name}</td>
                    <td><div className="cell-bar"><Bar value={r.score} max={100} tone={i === 0 ? 'ok' : 'mid'} /><span>{r.score}</span></div></td>
                    <td>{r.site.queueYears} yr</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3 className="mini-head">MW allocation (greedy by score)</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Region</th><th>MW</th><th>Score</th></tr></thead>
              <tbody>
                {alloc.allocation.map(a => (
                  <tr key={a.id}><td>{D.REGIONS.find(r => r.id === a.id).name}</td><td>{nf.format(a.mw)}</td><td>{a.score}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <p className="note">{D.ILLUSTRATIVE} Queue years and indices are archetypes per region type, not current measurements. Verify with utility and ISO queue data.</p>
    </div>
  );
}

/* ---------- 4. materials ---------- */
function MaterialsStudio() {
  const [matId, setMatId] = useState(D.MATERIALS[0].id);
  const [scenId, setScenId] = useState('base');
  const mat = D.MATERIALS.find(m => m.id === matId);
  const scen = D.SCEN[scenId];
  const path = useMemo(() => L.pricePath(100, scen.drift, scen.vol, 10, L.hashSeed(matId)), [matId, scen]);
  const W = 560, H = 200, pad = 24;
  const min = Math.min(...path) * 0.9, max = Math.max(...path) * 1.1;
  const x = i => pad + (i / (path.length - 1)) * (W - pad * 2);
  const y = v => H - pad - ((v - min) / (max - min)) * (H - pad * 2);
  const pts = path.map((v, i) => x(i) + ',' + y(v)).join(' ');
  return (
    <div className="studio-panel">
      <div className="studio-row">
        <label className="field"><span>Material</span>
          <select value={matId} onChange={e => setMatId(e.target.value)}>
            {D.MATERIALS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label className="field"><span>Scenario</span>
          <select value={scenId} onChange={e => setScenId(e.target.value)}>
            {Object.keys(D.SCEN).map(k => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        <div className="studio-result">
          <div className="result-kicker">10-year path (index)</div>
          <div className="result-big">{path[path.length - 1]}</div>
          <div className="result-sub">start {path[0]} · drift {(scen.drift * 100).toFixed(0)}%/yr · vol {(scen.vol * 100).toFixed(0)}%</div>
        </div>
      </div>
      <div className="chart-card">
        <svg viewBox={'0 0 ' + W + ' ' + H} className="chart" role="img" aria-label="illustrative price path">
          {[0, 0.25, 0.5, 0.75, 1].map(f => <line key={f} x1={pad} x2={W - pad} y1={pad + f * (H - pad * 2)} y2={pad + f * (H - pad * 2)} className="grid-line" />)}
          <polyline points={pts} className="path-line" />
          {path.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" className="path-dot" />)}
          {path.map((v, i) => i % 3 === 0 && <text key={'t' + i} x={x(i)} y={H - 6} className="axis-text">{2025 + i}</text>)}
        </svg>
      </div>
      <div className="mat-facts">
        <div><span className="fact-k">Role</span><span>{mat.role}</span></div>
        <div><span className="fact-k">Supply chain shape</span><span>{mat.source}</span></div>
        <div><span className="fact-k">Unit</span><span>{mat.unit} (base 100) — illustrative only</span></div>
      </div>
      <p className="note">Deterministic illustrative index paths (seeded per material). Not prices, not forecasts. {D.HONESTY}</p>
    </div>
  );
}

export default function Studio() {
  const [tab, setTab] = useState('chain');
  return (
    <main className="page studio">
      <div className="studio-head">
        <h1>Gridmarick Studio</h1>
        <p className="muted">Interactive models over the supply chain. All figures are illustrative archetypes for comparison.</p>
      </div>
      <div className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={'tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'chain' && <ChainStudio />}
      {tab === 'subst' && <SubstStudio />}
      {tab === 'deploy' && <DeployStudio />}
      {tab === 'materials' && <MaterialsStudio />}
    </main>
  );
}
