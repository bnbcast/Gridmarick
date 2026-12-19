/* Gridmarick pure logic: power sizing, cooling, supply-chain graph analysis,
   substitution scoring, deployment optimization, material scenario paths.
   No DOM, no Math.random, no Date. UMD for browser + Node tests.

   Honesty contract: every numeric model here is a transparent, simplified
   engineering/economic approximation for study and comparison only. It is not
   a procurement, design, or investment tool. Inputs supplied by the catalog
   are illustrative archetypes, not measured industry data. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GridmarickLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function round(v, dp) { var p = Math.pow(10, dp == null ? 3 : dp); return Math.round(v * p) / p; }

  /* ---------- deterministic RNG (mulberry32 + FNV-1a string seed) ---------- */
  function seededRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(str) {
    var h = 0x811c9dc5, s = String(str);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }

  /* ---------- power / transformers ---------- */
  // Required transformer nameplate (MVA) for a load in MW at a power factor,
  // with headroom as a fraction (e.g. 0.25 = 25% spare for N+1-style growth).
  function transformerMva(loadMW, pf, headroom) {
    if (!(loadMW > 0)) return 0;
    var p = pf > 0 ? pf : 1;
    var h = headroom == null ? 0 : Math.max(0, headroom);
    return round((loadMW / p) * (1 + h), 2);
  }
  // Loss model: no-load (core) loss is constant; load (copper) loss scales
  // with loadFactor^2. Returns kW and annual energy at 8,760 h/yr.
  function transformerLosses(coreKW, loadKW, loadFactor) {
    var lf = clamp(loadFactor == null ? 1 : loadFactor, 0, 1.5);
    var copper = (loadKW || 0) * lf * lf;
    var total = (coreKW || 0) + copper;
    return { coreKW: coreKW || 0, loadKW: round(copper, 3), totalKW: round(total, 3), annualMWh: round(total * 8.76, 1) };
  }
  // Annual energy cost of losses.
  function lossCost(coreKW, loadKW, loadFactor, pricePerMWh) {
    return round(transformerLosses(coreKW, loadKW, loadFactor).annualMWh * (pricePerMWh || 0), 0);
  }
  // CapEx + discounted lifetime loss cost (no-load + load losses).
  function transformerTco(capex, coreKW, loadKW, loadFactor, pricePerMWh, years, discount) {
    var d = discount == null ? 0 : discount;
    var annual = lossCost(coreKW, loadKW, loadFactor, pricePerMWh);
    var pv = 0;
    for (var y = 1; y <= (years || 20); y++) pv += annual / Math.pow(1 + d, y);
    return round((capex || 0) + pv, 0);
  }

  /* ---------- cooling ---------- */
  // Liquid flow (L/min, water-like) carrying heatKW at a temperature rise deltaT (K).
  function liquidFlowLpm(heatKW, deltaT, cp) {
    if (!(heatKW > 0) || !(deltaT > 0)) return 0;
    var c = cp || 4.187; // kJ/kg·K
    return round((heatKW / (c * deltaT)) * 60, 2);
  }
  // CDUs needed for a hall: racks × rackKW of liquid load served by cduKW units.
  // redundancy: 'N' | 'N+1' | '2N'.
  function cduCount(racks, rackKW, cduKW, redundancy) {
    var load = Math.max(0, racks || 0) * Math.max(0, rackKW || 0);
    if (!(cduKW > 0)) return { loadKW: round(load, 1), primary: 0, total: 0, capacityKW: 0, redundancy: redundancy || 'N' };
    var primary = Math.ceil(load / cduKW);
    var total = redundancy === '2N' ? primary * 2 : redundancy === 'N+1' ? primary + 1 : primary;
    return { loadKW: round(load, 1), primary: primary, total: total, capacityKW: round(total * cduKW, 1), redundancy: redundancy || 'N' };
  }
  // Facility PUE from IT load plus cooling and other electrical losses (kW).
  function pueEstimate(itKW, coolingKW, lossesKW) {
    if (!(itKW > 0)) return 0;
    return round((itKW + (coolingKW || 0) + (lossesKW || 0)) / itKW, 3);
  }
  // Water use effectiveness, L per kWh of IT load, for evaporative heat rejection.
  // Approximation: ~1.6 L evaporated per kWh of rejected heat; blowdown = evap/(cycles-1).
  function wueEstimate(itKW, pue, evapFraction, cycles) {
    if (!(itKW > 0) || !(pue >= 1)) return 0;
    var rejected = itKW * (pue - 1);
    var evap = rejected * clamp(evapFraction == null ? 1 : evapFraction, 0, 1) * 1.6;
    var c = Math.max(cycles || 1, 1);
    var blowdown = c > 1 ? evap / (c - 1) : 0;
    return round((evap + blowdown) / itKW, 3);
  }

  /* ---------- supply-chain graph ---------- */
  // nodes: [{id, tier, leadWeeks, suppliers, regionShare}] ; edges: [[from, to]]
  function graphIndex(nodes, edges) {
    var byId = {}, out = {}, inc = {};
    nodes.forEach(function (n) { byId[n.id] = n; out[n.id] = []; inc[n.id] = []; });
    (edges || []).forEach(function (e) {
      if (out[e[0]] && inc[e[1]]) { out[e[0]].push(e[1]); inc[e[1]].push(e[0]); }
    });
    return { byId: byId, out: out, inc: inc, nodes: nodes };
  }
  // Longest lead-time path through the DAG (from any node to any sink).
  function criticalPath(nodes, edges) {
    var g = graphIndex(nodes, edges);
    var memo = {}, visiting = {};
    function best(id) {
      if (memo[id] != null) return memo[id];
      if (visiting[id]) return { weeks: 0, path: [] }; // cycle guard
      visiting[id] = true;
      var node = g.byId[id];
      var next = { weeks: 0, path: [] };
      (g.out[id] || []).forEach(function (to) {
        var r = best(to);
        if (r.weeks > next.weeks) next = r;
      });
      visiting[id] = false;
      memo[id] = { weeks: round((node ? node.leadWeeks || 0 : 0) + next.weeks, 1), path: [id].concat(next.path) };
      return memo[id];
    }
    var overall = { weeks: 0, path: [] };
    nodes.forEach(function (n) {
      var r = best(n.id);
      if (r.weeks > overall.weeks) overall = r;
    });
    return overall;
  }
  // Nodes with zero or one supplier (single-source exposure).
  function singleSource(nodes) {
    return nodes.filter(function (n) { return (n.suppliers || 0) <= 1; }).map(function (n) { return n.id; });
  }
  // 0..100 bottleneck index: long lead time, few suppliers, region concentration.
  function bottleneckScore(node) {
    var lead = clamp((node.leadWeeks || 0) / 80, 0, 1);            // 80+ weeks saturates
    var supp = 1 - clamp(((node.suppliers || 1) - 1) / 11, 0, 1);  // 1 supplier saturates, 12+ = 0
    var conc = clamp(node.regionShare == null ? 0.5 : node.regionShare, 0, 1);
    return Math.round(100 * (0.45 * lead + 0.35 * supp + 0.20 * conc));
  }

  /* ---------- substitution analysis ---------- */
  // criteria: [{key, weight, higherBetter}] ; option.scores[key] in 0..10.
  function scoreOption(option, criteria) {
    var wsum = 0, acc = 0;
    (criteria || []).forEach(function (c) {
      var w = Math.max(0, c.weight || 0);
      wsum += w;
      var raw = (option.scores || {})[c.key];
      var s = clamp(raw == null ? 5 : raw, 0, 10) / 10;
      acc += w * (c.higherBetter === false ? 1 - s : s);
    });
    return wsum > 0 ? round(100 * acc / wsum, 1) : 0;
  }
  function rankOptions(options, criteria) {
    return (options || []).map(function (o) { return { option: o, score: scoreOption(o, criteria) }; })
      .sort(function (a, b) { return b.score - a.score || String(a.option.id).localeCompare(String(b.option.id)); });
  }

  /* ---------- deployment optimization ---------- */
  // site: {power, water, climate, policy, cost} each 0..10 (10 = best), queueYears.
  var SITE_WEIGHTS = { power: 0.30, water: 0.15, climate: 0.15, policy: 0.20, cost: 0.20 };
  function siteScore(site, weights) {
    var w = {};
    Object.keys(SITE_WEIGHTS).forEach(function (k) { w[k] = weights && weights[k] != null ? weights[k] : SITE_WEIGHTS[k]; });
    var acc = 0, wsum = 0;
    Object.keys(w).forEach(function (k) {
      wsum += w[k];
      acc += w[k] * clamp((site[k] == null ? 5 : site[k]) / 10, 0, 1);
    });
    var queuePenalty = clamp((site.queueYears || 0) / 6, 0, 1);
    var base = wsum ? acc / wsum : 0;
    return round(100 * clamp(base * (1 - 0.25 * queuePenalty), 0, 1), 1);
  }
  function rankSites(sites, weights) {
    return (sites || []).map(function (s) { return { site: s, score: siteScore(s, weights) }; })
      .sort(function (a, b) { return b.score - a.score || String(a.site.id).localeCompare(String(b.site.id)); });
  }
  // Greedy MW allocation in ranked order, capped per site.
  function allocateMW(sites, totalMW, maxPerSite, weights) {
    var ranked = rankSites(sites, weights);
    var remaining = totalMW, out = [];
    for (var i = 0; i < ranked.length && remaining > 0; i++) {
      var s = ranked[i].site;
      var cap = Math.min(maxPerSite == null ? totalMW : maxPerSite, s.maxMW == null ? totalMW : s.maxMW);
      var take = Math.min(cap, remaining);
      if (take > 0) { out.push({ id: s.id, mw: round(take, 1), score: ranked[i].score }); remaining = round(remaining - take, 1); }
    }
    return { allocation: out, unallocatedMW: remaining };
  }

  /* ---------- materials / economics ---------- */
  // Deterministic price scenario: base × (1+drift)^t × (1 + vol·noise), noise in [-1,1].
  function pricePath(base, drift, vol, years, seed) {
    var rnd = seededRng(seed || 1), out = [];
    for (var y = 0; y < (years || 10); y++) {
      var noise = (rnd() * 2 - 1) * (vol || 0);
      out.push(round(base * Math.pow(1 + (drift || 0), y) * (1 + noise), 2));
    }
    return out;
  }
  // Levelized cost index: capex spread over life at a discount rate + annual opex.
  function lcoeIndex(capex, opexAnnual, years, discount, outputAnnual) {
    if (!(years > 0) || !(outputAnnual > 0)) return 0;
    var d = discount || 0, crf = d > 0 ? d / (1 - Math.pow(1 + d, -years)) : 1 / years;
    return round(((capex || 0) * crf + (opexAnnual || 0)) / outputAnnual, 3);
  }

  /* ---------- formatting ---------- */
  function fmtKW(kw) {
    if (kw == null || isNaN(kw)) return '—';
    if (Math.abs(kw) >= 1e6) return round(kw / 1e6, 2) + ' GW';
    if (Math.abs(kw) >= 1000) return round(kw / 1000, 2) + ' MW';
    return round(kw, 1) + ' kW';
  }
  function fmtMW(mw) {
    if (mw == null || isNaN(mw)) return '—';
    return Math.abs(mw) >= 1000 ? round(mw / 1000, 2) + ' GW' : round(mw, 1) + ' MW';
  }
  function fmtWeeks(w) { return w == null ? '—' : round(w, 1) + (round(w, 1) === 1 ? ' week' : ' weeks'); }
  function fmtPct(x, dp) { return x == null || isNaN(x) ? '—' : round(x * 100, dp == null ? 1 : dp) + '%'; }

  return {
    clamp: clamp, round: round,
    seededRng: seededRng, hashSeed: hashSeed,
    transformerMva: transformerMva, transformerLosses: transformerLosses,
    lossCost: lossCost, transformerTco: transformerTco,
    liquidFlowLpm: liquidFlowLpm, cduCount: cduCount, pueEstimate: pueEstimate, wueEstimate: wueEstimate,
    graphIndex: graphIndex, criticalPath: criticalPath, singleSource: singleSource, bottleneckScore: bottleneckScore,
    scoreOption: scoreOption, rankOptions: rankOptions,
    SITE_WEIGHTS: SITE_WEIGHTS, siteScore: siteScore, rankSites: rankSites, allocateMW: allocateMW,
    pricePath: pricePath, lcoeIndex: lcoeIndex,
    fmtKW: fmtKW, fmtMW: fmtMW, fmtWeeks: fmtWeeks, fmtPct: fmtPct
  };
});
