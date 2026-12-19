'use strict';
module.exports = function runLogicTests({ t, assert, approx, L }) {
  /* --- power / transformers --- */
  t('transformerMva: 100 MW at pf 0.95 with 25% headroom', () => {
    approx(L.transformerMva(100, 0.95, 0.25), 131.58, 0.01);
    assert.equal(L.transformerMva(0, 0.95, 0.25), 0);
  });
  t('transformerLosses: 10 kW core + 100 kW load at 50%', () => {
    const r = L.transformerLosses(10, 100, 0.5);
    approx(r.loadKW, 25);
    approx(r.totalKW, 35);
    approx(r.annualMWh, 306.6, 0.1);
  });
  t('lossCost and transformerTco discount losses', () => {
    approx(L.lossCost(10, 100, 0.5, 50), 15330, 1);
    approx(L.transformerTco(100000, 10, 100, 0.5, 50, 20, 0.05), 291046, 2);
  });

  /* --- cooling --- */
  t('liquidFlowLpm: 1 MW at 10 K delta-T', () => approx(L.liquidFlowLpm(1000, 10), 1433.01, 0.1));
  t('cduCount: N, N+1 and 2N', () => {
    const n = L.cduCount(100, 100, 1000, 'N');
    assert.equal(n.primary, 10); assert.equal(n.total, 10); assert.equal(n.capacityKW, 10000);
    const n1 = L.cduCount(100, 100, 1000, 'N+1');
    assert.equal(n1.total, 11); assert.equal(n1.capacityKW, 11000);
    const n2 = L.cduCount(100, 100, 1000, '2N');
    assert.equal(n2.total, 20);
    assert.equal(L.cduCount(10, 100, 0, 'N').total, 0);
  });
  t('pueEstimate: 1000 IT + 200 cooling + 100 losses', () => assert.equal(L.pueEstimate(1000, 200, 100), 1.3));
  t('wueEstimate: PUE 1.3, full evaporation, 5 cycles', () => assert.equal(L.wueEstimate(1000, 1.3, 1, 5), 0.6));

  /* --- supply-chain graph --- */
  const nodes = [{ id: 'a', leadWeeks: 10 }, { id: 'b', leadWeeks: 20 }, { id: 'c', leadWeeks: 5 }, { id: 'd', leadWeeks: 12 }];
  const edges = [['a', 'b'], ['b', 'c'], ['d', 'c']];
  t('criticalPath: longest lead-time chain a-b-c = 35 weeks', () => {
    const r = L.criticalPath(nodes, edges);
    assert.equal(r.weeks, 35);
    assert.deepEqual(r.path, ['a', 'b', 'c']);
  });
  t('singleSource flags <= 1 supplier', () => {
    assert.deepEqual(L.singleSource([{ id: 'a', suppliers: 1 }, { id: 'b', suppliers: 3 }, { id: 'c', suppliers: 0 }]), ['a', 'c']);
  });
  t('bottleneckScore saturates at 100', () => {
    assert.equal(L.bottleneckScore({ leadWeeks: 80, suppliers: 1, regionShare: 1 }), 100);
    assert.ok(L.bottleneckScore({ leadWeeks: 10, suppliers: 9, regionShare: 0.2 }) < 30);
  });

  /* --- substitution --- */
  t('scoreOption weighted average (0..10 -> 0..100)', () => {
    assert.equal(L.scoreOption({ scores: { a: 10, b: 5 } }, [{ key: 'a', weight: 1 }, { key: 'b', weight: 1 }]), 75);
    assert.equal(L.scoreOption({ scores: { a: 10 } }, [{ key: 'a', weight: 1, higherBetter: false }]), 0);
  });
  t('rankOptions orders by score', () => {
    const ranked = L.rankOptions([{ id: 'x', scores: { a: 2 } }, { id: 'y', scores: { a: 8 } }], [{ key: 'a', weight: 1 }]);
    assert.equal(ranked[0].option.id, 'y');
  });

  /* --- deployment --- */
  t('siteScore: neutral site = 50, strong power = 65', () => {
    const neutral = { power: 5, water: 5, climate: 5, policy: 5, cost: 5, queueYears: 0 };
    assert.equal(L.siteScore(neutral), 50);
    assert.equal(L.siteScore(Object.assign({}, neutral, { power: 10 })), 65);
  });
  t('queue years penalize the score', () => {
    const s = { power: 5, water: 5, climate: 5, policy: 5, cost: 5 };
    assert.ok(L.siteScore(Object.assign({ queueYears: 6 }, s)) < L.siteScore(Object.assign({ queueYears: 0 }, s)));
  });
  t('allocateMW fills ranked sites up to caps', () => {
    const r = L.allocateMW([{ id: 'a', maxMW: 100 }, { id: 'b', maxMW: 100 }], 150, 100);
    assert.deepEqual(r.allocation.map(x => [x.id, x.mw]), [['a', 100], ['b', 50]]);
    assert.equal(r.unallocatedMW, 0);
    const r2 = L.allocateMW([{ id: 'a', maxMW: 100 }], 150, 100);
    assert.equal(r2.unallocatedMW, 50);
  });

  /* --- materials / economics --- */
  t('pricePath deterministic without noise', () => assert.deepEqual(L.pricePath(100, 0.1, 0, 3, 1), [100, 110, 121]));
  t('seededRng deterministic per seed', () => {
    const a = L.seededRng(42), b = L.seededRng(42);
    assert.equal(a(), b());
    assert.equal(a(), b());
    assert.notEqual(L.seededRng(42)(), L.seededRng(43)());
  });
  t('lcoeIndex: CRF + opex over output', () => approx(L.lcoeIndex(1000, 50, 20, 0.08, 100), 1.519, 0.002));

  /* --- formatting --- */
  t('formatters', () => {
    assert.equal(L.fmtKW(1500), '1.5 MW');
    assert.equal(L.fmtKW(2500000), '2.5 GW');
    assert.equal(L.fmtMW(2500), '2.5 GW');
    assert.equal(L.fmtPct(0.1234), '12.3%');
    assert.equal(L.fmtWeeks(1), '1 week');
  });
};
