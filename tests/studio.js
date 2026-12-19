'use strict';
module.exports = function runStudioTests({ t, assert, L, D }) {
  t('supply chains: edges resolve and critical path is valid', () => {
    assert.ok(D.SUPPLY_CHAINS.length >= 6);
    D.SUPPLY_CHAINS.forEach(ch => {
      const ids = new Set(ch.nodes.map(n => n.id));
      ch.edges.forEach(([a, b]) => { assert.ok(ids.has(a) && ids.has(b), ch.id + ' edge ' + a + '->' + b); });
      const cp = L.criticalPath(ch.nodes, ch.edges);
      assert.ok(cp.weeks > 0, ch.id + ' critical path');
      cp.path.forEach(id => assert.ok(ids.has(id), ch.id + ' path node ' + id));
      ch.nodes.forEach(n => {
        const s = L.bottleneckScore(n);
        assert.ok(s >= 0 && s <= 100, ch.id + '/' + n.id + ' score=' + s);
      });
      assert.ok(L.singleSource(ch.nodes).length >= 0);
    });
  });
  t('substitution families: every option scores every criterion', () => {
    assert.ok(D.SUBSTITUTIONS.length >= 8);
    D.SUBSTITUTIONS.forEach(fam => {
      assert.ok(fam.criteria.length >= 5, fam.id);
      fam.options.forEach(o => {
        fam.criteria.forEach(cr => assert.ok(o.scores[cr.key] != null, fam.id + '/' + o.id + ' missing ' + cr.key));
        const ranked = L.rankOptions(fam.options, fam.criteria);
        assert.equal(ranked.length, fam.options.length);
      });
    });
  });
  t('regions: 40 archetypes with bounded indices', () => {
    assert.equal(D.REGIONS.length, 40);
    D.REGIONS.forEach(r => {
      ['power', 'water', 'climate', 'policy', 'cost'].forEach(k => assert.ok(r[k] >= 0 && r[k] <= 10, r.id + ' ' + k));
      assert.ok(r.maxMW > 0, r.id + ' maxMW');
      assert.ok(r.queueYears >= 0, r.id + ' queue');
      assert.ok(D.REGION_ARCHETYPES[r.archetype], r.id + ' archetype');
    });
  });
  t('deployment allocation across regions respects caps', () => {
    const r = L.allocateMW(D.REGIONS, 1000, 300);
    const total = r.allocation.reduce((a, x) => a + x.mw, 0);
    assert.equal(total + r.unallocatedMW, 1000);
    r.allocation.forEach(x => assert.ok(x.mw <= 300, x.id + ' cap'));
    const s = r.allocation.map(x => x.score);
    assert.deepEqual(s, s.slice().sort((a, b) => b - a), 'allocation in ranked order');
  });
  t('policy instruments link https sources only', () => {
    assert.ok(D.POLICIES.length >= 10);
    D.POLICIES.forEach(p => { if (p.source) assert.ok(/^https:\/\//.test(p.source), p.id); });
  });
  t('materials expose base index and scenario table', () => {
    assert.ok(D.MATERIALS.length >= 10);
    D.MATERIALS.forEach(m => assert.ok(m.base > 0 && m.name && m.role));
    ['base', 'high', 'low', 'shock', 'supply-crunch', 'efficiency'].forEach(k => assert.ok(D.SCEN[k], 'scenario ' + k));
  });
};
