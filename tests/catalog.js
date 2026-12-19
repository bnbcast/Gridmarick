'use strict';
module.exports = function runCatalogTests({ t, assert, D }) {
  /* --- Catalog scale & integrity (objective: >= 1,000K = 1,000,000 entries) --- */
  const cat = D.catalog();
  t('catalog >= 1,000,000 entries', () => assert.ok(cat.length >= 1000000, 'got ' + cat.length));
  t('analytic totalCount matches materialized catalog', () => assert.equal(D.totalCount(), cat.length));
  t('catalog is memoized (same reference)', () => assert.equal(D.catalog(), cat));
  t('all slugs unique', () => assert.equal(new Set(cat.map(c => c.slug)).size, cat.length));
  t('all slugs well-formed', () => {
    const re = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    cat.forEach(c => { if (!re.test(c.slug)) assert.fail(c.slug); });
  });
  t('every entry has slug/name/category', () => cat.forEach(c => {
    assert.ok(c.slug && c.name && c.cat, String(c.slug));
    assert.ok(D.CATEGORIES.indexOf(c.cat) >= 0, c.slug + ' cat=' + c.cat);
  }));
  t('variants are lean model variants with resolvable families', () => {
    const coreSlugs = new Set(D.CORE.map(c => c.slug));
    cat.forEach(c => {
      if (!c.variant) return;
      assert.equal(c.core, false, c.slug);
      assert.ok(Array.isArray(c.combo) && c.combo.length > 0, c.slug + ' combo');
      assert.ok(typeof c.g === 'number', c.slug + ' generator index');
      assert.ok(coreSlugs.has(c.familySlug), c.slug + ' family=' + c.familySlug);
      assert.ok(!('sources' in c), c.slug + ' variant must not carry sources');
    });
  });
  t('specific generated slug exists (axis order stable)', () => {
    const map = D.bySlug();
    assert.ok(map['tx-230-100-onaf-sub-3-60'], 'expected tx variant missing');
    assert.ok(map['cdu-1000-132-n-1-c4-water-central-8k-single-standard-dn80'], 'expected cdu variant missing');
  });
  t('resolveEntry rebuilds specs for a variant', () => {
    const e = D.resolveEntry('tx-230-100-onaf-sub-3-60');
    assert.ok(e && e.variant, 'resolved');
    assert.match(e.lead, /model variant/i);
    assert.ok(e.specs.length >= 6, 'specs=' + e.specs.length);
    assert.ok(e.specs.some(s => s[0] === 'Frequency' && s[1] === '60 Hz'), 'extra axis spec present');
    assert.ok(e.sources.every(s => /^https:\/\//.test(s.url)));
  });
  t('resolveEntry returns curated article unchanged', () => {
    const e = D.resolveEntry('large-power-transformer');
    assert.ok(e && !e.variant && e.lead);
  });
  t('core articles >= 40 with deep fields', () => {
    assert.ok(D.CORE.length >= 40, 'core=' + D.CORE.length);
    D.CORE.forEach(c => {
      assert.ok(c.lead && c.how, c.slug + ' lead/how');
      assert.ok(c.specs.length >= 3, c.slug + ' specs');
      assert.ok(c.summary, c.slug + ' summary');
      (c.sources || []).forEach(s => assert.ok(/^https:\/\//.test(s.url), c.slug + ' source'));
    });
  });
  t('every category populated', () => {
    const counts = {};
    cat.forEach(c => { counts[c.cat] = (counts[c.cat] || 0) + 1; });
    D.CATEGORIES.forEach(k => assert.ok(counts[k] > 0, k + ' count=' + counts[k]));
  });
  t('family coverage: every core family has variants where documented', () => {
    const fams = new Set(cat.filter(c => c.variant).map(c => c.familySlug));
    ['large-power-transformer', 'grain-oriented-electrical-steel', 'cdu', 'rack-density-bands',
      'hyperscale-campus', 'policy-instruments', 'interconnection-queue', 'critical-materials-overview',
      'supply-chain-map', 'substitution-analysis', 'site-selection', 'transformer-tco',
      'dielectric-coolant', 'dry-cooler', 'ups-double-conversion', 'mv-power-cable',
      'equipment-datasheets', 'standards-overview', 'substation-configurations',
      'water-treatment-train', 'grid-interconnection-upgrades', 'cold-plate', 'rack-pdu',
      'grid-services-tariffs', 'cooling-tower', 'transformer-fleet-aging',
      'transformer-supplier-landscape', 'ai-factory'].forEach(f => assert.ok(fams.has(f), 'no variants for ' + f));
  });
  t('search finds entries by name terms', () => {
    const hits = D.search('cddu', 5); // no match expected on a typo
    assert.equal(hits.length, 0);
    const ok = D.search('cdu 1000', 5);
    assert.ok(ok.length > 0 && ok.every(h => h.slug.indexOf('cdu') === 0));
    const nested = D.search('cu', 3);
    assert.ok(nested.length > 0);
  });
  t('catalogStats totals add up', () => {
    const s = D.catalogStats();
    assert.equal(s.total, cat.length);
    const sum = Object.values(s.perCategory).reduce((a, b) => a + b, 0);
    assert.equal(sum, cat.length);
  });

  return cat;
};
