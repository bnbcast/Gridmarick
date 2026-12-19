/* GridmarickData — pure UMD core: curated datacenter-supply-chain articles plus a
   deterministic parametric catalog generator, studio datasets (supply-chain graphs,
   substitution families, deployment regions, policy instruments, materials).

   Honesty rules (enforced by tests):
   - Curated articles are conceptual and link official organizations only; no invented PDFs.
   - Every generated entry is a labelled MODEL VARIANT: no price, availability, lead time,
     efficiency figure or market share is claimed for a real product.
   - Region / option / material scores are ILLUSTRATIVE archetype indices for the
     optimizer, not measured industry data.
   - No live quotes, no current lead times, no company-capacity claims. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GridmarickData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ============================== helpers ============================== */

  var _slugCache = {}, _slugCacheN = 0;
  function slugify(s) {
    var key = String(s);
    var hit = _slugCache[key];
    if (hit !== undefined) return hit;
    var out = key.toLowerCase()
      .replace(/µ/g, 'u').replace(/Δ/g, 'd').replace(/–|—/g, '-')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (_slugCacheN < 20000) { _slugCache[key] = out; _slugCacheN++; }
    return out;
  }
  function round(v, dp) { var p = Math.pow(10, dp == null ? 2 : dp); return Math.round(v * p) / p; }
  function product(axes) {
    var keys = Object.keys(axes);
    var combos = [{}];
    keys.forEach(function (k) {
      var next = [];
      combos.forEach(function (base) {
        axes[k].forEach(function (v) {
          var c = {};
          for (var bk in base) c[bk] = base[bk];
          c[k] = v;
          next.push(c);
        });
      });
      combos = next;
    });
    return combos;
  }

  var HONESTY = 'Parametric model variant for study only — not a product listing; no price, availability, lead time or efficiency is claimed.';
  var ILLUSTRATIVE = 'Illustrative archetype indices for the optimizer, not measured industry data.';
  var ASSUMPTIONS_NOTE = 'Lead times, capacities and scores in studios are illustrative assumptions for comparison only — verify against current manufacturer, utility and regulator data.';

  function core(o) {
    o.core = true; o.variant = false;
    o.specs = o.specs || []; o.sources = o.sources || []; o.tags = o.tags || [];
    o.summary = o.summary || ''; o.lead = o.lead || ''; o.how = o.how || '';
    return o;
  }
  // Lean variant record: specs/metrics/name are rebuilt on demand from the
  // generator (g) and its combo values, so a million entries stay affordable.
  function variant(familySlug, slug, name, cat, g, combo) {
    return { slug: slug, name: name, cat: cat, familySlug: familySlug, variant: true, core: false, g: g, combo: combo };
  }

  // Extra permutation axes layered onto generator families at scale.
  // Each entry: values + how to render a spec row (label / fmt).
  var EXTRA = {
    tx: { freq: { values: [50, 60], label: 'Frequency', fmt: function (v) { return v + ' Hz'; } } },
    cdu: {
      pump: { values: ['single', 'dual'], label: 'Pump configuration' },
      filter: { values: ['standard', 'high'], label: 'Filtration class' },
      pipe: { values: ['dn50', 'dn80', 'dn100'], label: 'Pipe size' }
    },
    rackcool: {
      red: { values: ['N', 'N+1', '2N'], label: 'Redundancy' },
      pue: { values: [1.1, 1.2, 1.3, 1.4, 1.5], label: 'Target PUE', fmt: function (v) { return 'PUE ' + v; } }
    },
    deploy: {
      source: { values: ['grid', 'gas', 'nuclear-ppa', 'solar-storage'], label: 'Power source archetype' },
      node: { values: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], label: 'Interconnect node archetype' }
    },
    blueprint: { grid: { values: ['ample', 'constrained', 'queue'], label: 'Grid state archetype' } },
    policy: {
      actor: { values: ['developer', 'utility', 'community'], label: 'Primary actor' },
      stage: { values: ['proposed', 'enacted', 'implemented', 'contested', 'sunset'], label: 'Policy stage' }
    },
    supplier: {
      tier: { values: ['t1', 't2', 't3', 't4', 't5'], label: 'Supply tier archetype' },
      subtier: { values: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], label: 'Sub-tier archetype' }
    },
    bom: { tier: { values: ['t1', 't2', 't3', 't4'], label: 'BOM tier' } },
    queue: { year: { values: [2022, 2023, 2024, 2025, 2026], label: 'Snapshot year' } },
    material: { region: { values: ['asia', 'eu', 'us', 'latam', 'africa'], label: 'Supply region archetype' } },
    ups: { mod: { values: ['monolithic', 'modular', 'rack'], label: 'Form factor' } },
    cable: { shield: { values: ['unshielded', 'shielded', 'armored'], label: 'Shield type' } },
    sheet: {
      enclosure: { values: ['open', 'nema1', 'nema12', 'ip54'], label: 'Enclosure class' },
      testregime: { values: ['routine', 'type', 'special', 'design', 'field'], label: 'Test regime' }
    },
    clause: { scope: { values: ['product', 'test', 'install'], label: 'Clause scope' } },
    substn: { yard: { values: ['indoor', 'outdoor'], label: 'Yard type' } },
    water: { discharge: { values: ['sewer', 'reuse', 'zero-liquid'], label: 'Discharge route' } },
    upgrade: { driver: { values: ['load', 'generation', 'reliability'], label: 'Upgrade driver' } },
    subst: { weights: { values: ['w1', 'w2', 'w3', 'w4'], label: 'Weight set' } },
    sitescore: {
      watermode: { values: ['air', 'evap', 'dry'], label: 'Cooling water mode' },
      policymode: { values: ['open', 'restricted', 'incentive'], label: 'Policy stance archetype' },
      gridmode: { values: ['ample', 'tight', 'queue'], label: 'Grid state archetype' }
    },
    tco: {
      disc: { values: ['low', 'high'], label: 'Discount rate band' },
      escalation: { values: ['flat', 'mid', 'high'], label: 'Energy price escalation' }
    },
    fleet: { region: { values: ['us', 'eu', 'asia', 'india', 'latam'], label: 'Fleet region archetype' } },
    plate: { fins: { values: ['low', 'medium', 'high', 'ultra'], label: 'Fin density' } },
    pdu: { mon: { values: ['none', 'basic', 'outlet'], label: 'Monitoring level' } },
    tariff: { tou: { values: ['flat', 'peak', 'super-peak'], label: 'Time-of-use block' } },
    tower: { drift: { values: ['std', 'high-eff', 'plume-abated'], label: 'Drift/plume option' } }
  };

  function comboKeys(cfg) {
    var keys = Object.keys(cfg.axes);
    var ex = EXTRA[cfg.prefix] || {};
    Object.keys(ex).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    return keys;
  }
  function comboToObject(cfg, combo) {
    var c = {}, keys = comboKeys(cfg);
    keys.forEach(function (k, i) { c[k] = combo[i]; });
    return c;
  }
  function extraSpecs(prefix, c) {
    var ex = EXTRA[prefix] || {};
    return Object.keys(ex).map(function (k) {
      var d = ex[k];
      return [d.label, d.fmt ? d.fmt(c[k]) : String(c[k])];
    });
  }

  /* ============================== categories ============================== */

  var CATEGORIES = [
    'Power & Transformers',
    'Electrical Steel & Magnetics',
    'Balance of Plant',
    'Cables & Conductors',
    'Cooling: Air',
    'Cooling: Liquid',
    'Heat Rejection & Water',
    'Racks & Compute Loads',
    'Manufacturers & Suppliers',
    'Standards & Codes',
    'Policy & Economics',
    'Grid & Siting',
    'Critical Materials',
    'Deployment Archetypes'
  ];

  var CATEGORY_META = {
    'Power & Transformers': { short: 'Power', blurb: 'LPTs, GSUs, distribution units, switchgear, substations, UPS and the transformer fleet.' },
    'Electrical Steel & Magnetics': { short: 'Steel', blurb: 'Grain-oriented and non-oriented electrical steel, amorphous alloys, cores and laminations.' },
    'Balance of Plant': { short: 'BoP', blurb: 'UPS, batteries, generators, transfer switches, PDUs, busway and breakers.' },
    'Cables & Conductors': { short: 'Cables', blurb: 'MV/HV cable, busbar, copper and aluminum conductors.' },
    'Cooling: Air': { short: 'Air cooling', blurb: 'CRAH/CRAC, chillers, economizers, rear-door exchangers.' },
    'Cooling: Liquid': { short: 'Liquid cooling', blurb: 'CDUs, cold plates, manifolds, quick disconnects, immersion, coolants.' },
    'Heat Rejection & Water': { short: 'Heat rejection', blurb: 'Cooling towers, dry coolers, treatment trains, WUE.' },
    'Racks & Compute Loads': { short: 'Racks', blurb: 'AI racks, rack density bands and the load side of the power chain.' },
    'Manufacturers & Suppliers': { short: 'Suppliers', blurb: 'Supplier landscapes for transformers, cooling and semiconductors.' },
    'Standards & Codes': { short: 'Standards', blurb: 'IEEE C57, IEC 60076, ASHRAE, OCP and NFPA 70 conventions.' },
    'Policy & Economics': { short: 'Policy', blurb: 'Interconnection reform, tariffs, incentives, water permits, moratoria.' },
    'Grid & Siting': { short: 'Grid', blurb: 'ISO/RTO archetypes, queue dynamics and datacenter regions.' },
    'Critical Materials': { short: 'Materials', blurb: 'Copper, aluminum, electrical steel, rare earths, gallium and more.' },
    'Deployment Archetypes': { short: 'Deployment', blurb: 'Hyperscale campuses, AI factories, colocation and edge.' }
  };

  /* ============================== curated core ============================== */

  var CORE = [

    /* ---- Power & Transformers ---- */
    core({
      slug: 'large-power-transformer', name: 'Large Power Transformer (LPT)', cat: 'Power & Transformers', domain: 'Transformers',
      summary: 'The multi-hundred-MVA, high-voltage transformer class that steps generation up to transmission and transmission down to datacenter campuses.',
      lead: 'A large power transformer (LPT) is the multi-hundred-MVA unit at the top of the datacenter power chain: generator step-up (GSU) transformers connect plants to the transmission grid, and transmission-to-subtransmission units feed the campus substation. LPTs are long-lead, often custom-engineered equipment.',
      how: 'What matters when mapping the supply chain: nameplate MVA and voltage class, cooling class (ONAN/ONAF/OFAF/ODAF), impedance and loss evaluation, transport constraints (weight and size), and factory test capacity. Lead time and factory slots, not just steel, are the usual bottleneck; verify current figures with manufacturers.',
      specs: [['Typical range', '100–1,000+ MVA'], ['Voltage class', '69–765 kV'], ['Cooling', 'ONAN/ONAF/OFAF/ODAF'], ['Key inputs', 'GOES core steel, copper or aluminum windings, insulation paper, tank steel'], ['Test regime', 'Routine + design tests (IEEE C57 / IEC 60076)']],
      tags: ['transformers', 'power', 'long-lead', 'grid'],
      sources: [{ label: 'IEEE', url: 'https://www.ieee.org' }]
    }),
    core({
      slug: 'medium-power-transformer', name: 'Medium Power Transformer', cat: 'Power & Transformers', domain: 'Transformers',
      summary: 'The workhorse class between distribution units and LPTs, typically tens to ~100 MVA at subtransmission voltages.',
      lead: 'Medium power transformers sit between distribution transformers and large power transformers: they often interconnect subtransmission and distribution networks or serve large industrial and datacenter loads.',
      how: 'Check voltage ratio, MVA, impedance, cooling class and loss evaluation. For datacenters they are commonly part of the campus substation chain; the exact split between utility-owned and customer-owned equipment varies by region and interconnection agreement.',
      specs: [['Typical range', '10–100 MVA'], ['Voltage class', '34.5–161 kV'], ['Cooling', 'ONAN/ONAF'], ['Datacenter role', 'Campus subtransmission / distribution interface']],
      tags: ['transformers', 'power', 'campus']
    }),
    core({
      slug: 'distribution-transformer', name: 'Distribution Transformer', cat: 'Power & Transformers', domain: 'Transformers',
      summary: 'Small transformers (kVA to a few MVA) stepping down to utilization voltage near the load.',
      lead: 'Distribution transformers step medium voltage down to the low voltage used inside a facility or by nearby customers. They are numerous and standardized compared with LPTs.',
      how: 'Key specs: kVA rating, primary/secondary voltages, winding material (copper vs aluminum), efficiency class (DOE/EU tiers), and mounting (pad, pole, dry-type indoor). During shortages, these units have been a datacenter and utility bottleneck too; verify availability with suppliers.',
      specs: [['Typical range', '25 kVA – 5 MVA'], ['Voltage class', 'Primary 4–35 kV'], ['Types', 'Pad-mount, pole-mount, dry-type'], ['Efficiency', 'Regulated minimum efficiency tiers']],
      tags: ['transformers', 'distribution', 'power']
    }),
    core({
      slug: 'dry-type-transformer', name: 'Dry-Type Transformer', cat: 'Power & Transformers', domain: 'Transformers',
      summary: 'Transformers without liquid insulation, common indoors where fire risk and containment favor air or cast-resin designs.',
      lead: 'Dry-type transformers use cast resin or air insulation instead of oil. They are common inside buildings and datacenter electrical rooms because they avoid oil containment and reduce fire-load concerns.',
      how: 'Trade-offs: oil-filled units generally handle larger MVA and run cooler; dry-type units suit indoor placement and smaller ratings. Compare temperature rise class, insulation class (F/H), losses and short-circuit strength on the actual datasheet.',
      specs: [['Typical range', '30 kVA – 15 MVA'], ['Insulation', 'Cast resin or air'], ['Cooling', 'AN/AF'], ['Placement', 'Indoor, oil-free']],
      tags: ['transformers', 'indoor', 'power']
    }),
    core({
      slug: 'solid-state-transformer', name: 'Solid-State Transformer (SST)', cat: 'Power & Transformers', domain: 'Transformers',
      summary: 'Power-electronic alternative to the iron-and-copper transformer, converting through high-frequency stages.',
      lead: 'A solid-state transformer (or power-electronic transformer) converts AC to a high-frequency stage and back, shrinking magnetics dramatically. In datacenters it is attractive because it can deliver regulated DC or variable AC outputs and integrate voltage conversion with power management.',
      how: 'Why it is not everywhere yet: cost, reliability, protection coordination and thermal management of power electronics. When comparing, track efficiency across load range, fault behavior, serviceability and the semiconductors it depends on.',
      specs: [['Core idea', 'HF AC link + power electronics'], ['Advantages', 'Smaller, regulated output, DC-friendly'], ['Challenges', 'Cost, reliability, protection'], ['Datacenter angle', 'Direct DC distribution, managed power']],
      tags: ['transformers', 'power-electronics', 'emerging']
    }),
    core({
      slug: 'gas-insulated-switchgear', name: 'Gas-Insulated Switchgear (GIS)', cat: 'Power & Transformers', domain: 'Switchgear',
      summary: 'Compact, metal-enclosed HV switchgear using insulating gas (SF6 or alternatives).',
      lead: 'GIS packs high-voltage breakers, disconnectors and busbars into a compact metal enclosure insulated by gas. It is common in space-constrained urban and datacenter substations.',
      how: 'Key considerations: SF6 is a potent greenhouse gas, so leakage monitoring, gas handling and alternative-gas designs matter. Compare voltage class, breaking capacity, bay count, footprint and service access.',
      specs: [['Voltage class', '72.5–800 kV'], ['Insulation', 'SF6 or alternative gas'], ['Drivers', 'Footprint, reliability, environment'], ['Datacenter angle', 'Urban substations, campus HV yards']],
      tags: ['switchgear', 'power', 'substation']
    }),
    core({
      slug: 'air-insulated-switchgear', name: 'Air-Insulated Switchgear (AIS)', cat: 'Power & Transformers', domain: 'Switchgear',
      summary: 'Outdoor or indoor open-air switchgear with visible isolation, common in substations.',
      lead: 'AIS uses air as the insulating medium with physically separated equipment on a yard: breakers, disconnectors, current/voltage transformers and busbars.',
      how: 'AIS needs more land than GIS but is simpler to inspect and maintain. For a datacenter campus substation, yard footprint, site layout and protection scheme are the practical constraints.',
      specs: [['Voltage class', '15–800 kV'], ['Insulation', 'Air'], ['Trade-off', 'Land use vs maintainability'], ['Typical use', 'Transmission and subtransmission yards']],
      tags: ['switchgear', 'substation', 'power']
    }),
    core({
      slug: 'vacuum-circuit-breaker', name: 'Vacuum Circuit Breaker (VCB)', cat: 'Power & Transformers', domain: 'Switchgear',
      summary: 'Medium-voltage breaker that interrupts current in a vacuum, the common workhorse up to ~40.5 kV.',
      lead: 'Vacuum circuit breakers interrupt fault current inside a vacuum bottle. They are widely used in MV distribution and datacenter MV switchgear.',
      how: 'Check rated voltage, normal and short-circuit current, interrupting time, mechanical life and the protection relay pairing. Breaker types are a small but real supply-chain node in the electrical BOM.',
      specs: [['Voltage class', '7.2–40.5 kV typical'], ['Arc medium', 'Vacuum'], ['Life drivers', 'Mechanical operations, contact wear'], ['Pairing', 'Protection relays, CTs']],
      tags: ['switchgear', 'mv', 'power']
    }),
    core({
      slug: 'busway', name: 'Busway (Busduct)', cat: 'Power & Transformers', domain: 'Distribution',
      summary: 'Prefabricated conductor runs for high-current distribution inside a facility, an alternative to cable.',
      lead: 'Busway is a factory-built conductor assembly (often copper or aluminum bars in a housing) used for high-current runs from switchgear to PDUs and racks.',
      how: 'Compare ampere rating, short-circuit withstand, conductor material, plug-in vs feeder sections, and thermal expansion handling. In a datacenter the busway topology (run layout) shapes how racks are provisioned.',
      specs: [['Rating', 'Hundreds to thousands of amps'], ['Conductor', 'Copper or aluminum'], ['Forms', 'Feeder, plug-in, lighting'], ['Datacenter angle', 'Power distribution to rows and racks']],
      tags: ['distribution', 'power', 'inside-plant']
    }),
    core({
      slug: 'substation-configurations', name: 'Substation Configurations', cat: 'Power & Transformers', domain: 'Substation',
      summary: 'Arrangements of buses, breakers and transformer bays that determine redundancy and cost.',
      lead: 'Substation topology decides how many faults can be tolerated without losing load: single bus, main-and-transfer, ring bus, breaker-and-a-half and double-bus-double-breaker are common families.',
      how: 'For a datacenter campus the utility interconnection agreement drives the required configuration. Compare reliability (how many elements can fail without losing a bay), land use, breaker count and protection complexity. Verify requirements with the serving utility.',
      specs: [['Common families', 'Single bus, ring, breaker-and-a-half, double-bus-double-breaker'], ['Key trade-off', 'Redundancy vs cost and land'], ['Datacenter driver', 'N+1 or 2N campus supply'], ['Interface', 'Utility interconnection agreement']],
      tags: ['substation', 'power', 'reliability']
    }),
    core({
      slug: 'transformer-fleet-aging', name: 'Transformer Fleet Aging', cat: 'Power & Transformers', domain: 'Fleet',
      summary: 'Why the installed base of transformers matters: age, loading, maintenance and replacement capacity.',
      lead: 'Many grids run transformers well past their nominal design life. Aging fleets interact with long new-unit lead times: if replacements are slow, utilities postpone retirement, raise loading limits and manage risk with monitoring.',
      how: 'What analysts track: age distribution, dissolved-gas analysis, loading history, spares pools and refurbishment capacity. Any fleet study should use utility data; the entries here are archetypes for structure, not actual fleet statistics.',
      specs: [['Health signals', 'DGA, thermal imaging, oil tests, loading'], ['Levers', 'Monitoring, refurbishment, spares, new builds'], ['Interaction', 'Long lead times discourage retirement'], ['Data sources', 'Utility filings (verify current)']],
      tags: ['transformers', 'fleet', 'reliability']
    }),
    core({
      slug: 'transformer-tco', name: 'Transformer Total Cost of Ownership', cat: 'Power & Transformers', domain: 'Economics',
      summary: 'How loss evaluation turns a transformer purchase into a life-cycle decision, not just a capex number.',
      lead: 'A transformer has a purchase price and a lifetime energy bill from core (no-load) and load losses. Utilities often evaluate bids with a "loss evaluation" formula that prices each kW of loss, so a cheaper unit can lose overall.',
      how: 'The studio model: annual loss energy = (core kW + load kW × load factor²) × 8,760 h; discount that over the asset life and add capex. Real procurement uses utility-specific loss-evaluation factors; the tool is for comparison intuition only.',
      specs: [['Core loss', 'Constant while energized'], ['Load loss', 'Scales with load factor squared'], ['Typical life', '20–40+ years'], ['Why it matters', 'Losses often exceed purchase price over life']],
      tags: ['transformers', 'economics', 'tco']
    }),

    /* ---- Electrical steel & magnetics ---- */
    core({
      slug: 'grain-oriented-electrical-steel', name: 'Grain-Oriented Electrical Steel (GOES)', cat: 'Electrical Steel & Magnetics', domain: 'Steel',
      summary: 'Cold-rolled silicon steel with grain oriented along the rolling direction: the core material for high-efficiency transformers.',
      lead: 'Grain-oriented electrical steel (GOES) is silicon steel processed so the crystal grains align along the rolling direction, minimizing core loss in the magnetization direction. It is the dominant transformer core material and a narrow, concentrated supply chain.',
      how: 'Key parameters: nominal thickness (commonly ~0.18–0.35 mm), specific core loss (W/kg at 1.7 T / 50 Hz), induction B800 or B50, coating type and surface insulation. Few mills worldwide make high-grade GOES; when evaluating supply risk, distinguish mill capacity from mere steelmaking capacity. Verify grades with the mill.',
      specs: [['Thickness', '~0.18–0.35 mm'], ['Key property', 'Low core loss in rolling direction'], ['Producers', 'A small set of specialized mills (verify current)'], ['Transformer role', 'Wound or stacked cores']],
      tags: ['goes', 'steel', 'magnetics', 'critical-material'],
      sources: [{ label: 'IEEE Magnetics Society', url: 'https://www.ieee.org' }]
    }),
    core({
      slug: 'non-oriented-electrical-steel', name: 'Non-Oriented Electrical Steel (NOES)', cat: 'Electrical Steel & Magnetics', domain: 'Steel',
      summary: 'Electrical steel with more isotropic magnetic properties, used in motors, generators and some cores.',
      lead: 'Non-oriented electrical steel is used where the flux path is not aligned (rotating machines) or where cost matters more than the last fraction of core loss. In datacenter supply chains it appears in motors, generators and auxiliary equipment.',
      how: 'Compare loss grades, thickness, stacking factor and lamination coatings. For transformer cores, GOES usually wins on loss; NOES is common in motors and less demanding magnetics.',
      specs: [['Thickness', '~0.35–0.65 mm'], ['Use', 'Motors, generators, auxiliaries'], ['Property', 'More isotropic than GOES'], ['Grades', 'By loss class']],
      tags: ['noes', 'steel', 'magnetics']
    }),
    core({
      slug: 'amorphous-metal-core', name: 'Amorphous Metal Core', cat: 'Electrical Steel & Magnetics', domain: 'Magnetics',
      summary: 'Glassy iron-based alloy ribbon with very low core loss, used in high-efficiency distribution transformers.',
      lead: 'Amorphous metal ribbon (iron-boron-silicon glass) has no crystalline grains, so magnetization is easier and no-load loss is markedly lower than with GOES. Distribution transformers use wound amorphous cores where efficiency matters.',
      how: 'Trade-offs: lower no-load loss but typically lower saturation flux density and different mechanical handling, often higher cost. Compare core loss, noise, space factor and total cost of ownership, not just one number.',
      specs: [['Form', 'Thin ribbon (tens of µm)'], ['Benefit', 'Very low no-load loss'], ['Trade-offs', 'Cost, handling, saturation'], ['Use', 'Efficient distribution transformers']],
      tags: ['amorphous', 'magnetics', 'efficiency']
    }),
    core({
      slug: 'transformer-core-lamination', name: 'Transformer Core Lamination', cat: 'Electrical Steel & Magnetics', domain: 'Magnetics',
      summary: 'Cut, stacked or wound sheets of electrical steel that form the magnetic circuit of a transformer.',
      lead: 'A transformer core is built from thin insulated steel laminations (or wound ribbon) shaped into a magnetic circuit. Core construction (step-lap, mitered, wound) affects no-load loss, noise and assembly labor.',
      how: 'Key specs: lamination thickness, grade of electrical steel, stacking factor, limb-to-yoke geometry and core type (core-form vs shell-form). Core building is labor- and skill-intensive, a quiet constraint behind transformer capacity.',
      specs: [['Types', 'Wound, stacked mitered, step-lap'], ['Input', 'GOES / NOES / amorphous ribbon'], ['Drivers', 'No-load loss, noise, labor'], ['Supply-chain note', 'Skilled core builders are a constraint']],
      tags: ['cores', 'magnetics', 'transformers']
    }),

    /* ---- Balance of plant ---- */
    core({
      slug: 'ups-double-conversion', name: 'Double-Conversion UPS', cat: 'Balance of Plant', domain: 'UPS',
      summary: 'Online UPS that rectifies AC to DC and inverts back, isolating the load from input disturbances.',
      lead: 'A double-conversion (online) UPS continually converts AC to DC and back, so the IT load rides through sags, surges and transfer events on battery or DC bus. It is the classic datacenter topology.',
      how: 'Compare efficiency across load range (eco vs online mode), battery type and runtime, modularity, and transfer behavior. Redundancy strings (N+1, 2N) multiply the UPS count; the studio computes CDU-style counts for any redundancy string.',
      specs: [['Topology', 'AC→DC→AC online'], ['Load protection', 'Sags, surges, transfer isolation'], ['Efficiency driver', 'Load level and mode'], ['Redundancy', 'N, N+1, 2N common']],
      tags: ['ups', 'power', 'reliability']
    }),
    core({
      slug: 'lithium-ion-bess', name: 'Lithium-Ion Battery Energy Storage', cat: 'Balance of Plant', domain: 'Storage',
      summary: 'Li-ion battery strings behind UPS and grid services, from short-ride-through to hours of capacity.',
      lead: 'Li-ion batteries increasingly replace lead-acid in UPS strings because of energy density, cycle life and footprint. Beyond ride-through, they support grid services and peak shifting.',
      how: 'Compare chemistry (LFP vs NMC), thermal safety design, state-of-charge window, cycle life and fire suppression requirements. Codes vary by jurisdiction; verify with the local authority.',
      specs: [['Chemistries', 'LFP, NMC'], ['Use', 'UPS ride-through, grid services'], ['Trade-offs', 'Energy density vs thermal risk'], ['Checks', 'UL/code listing, fire suppression']],
      tags: ['batteries', 'ups', 'storage']
    }),
    core({
      slug: 'vrla-battery', name: 'VRLA Lead-Acid Battery', cat: 'Balance of Plant', domain: 'Storage',
      summary: 'Valve-regulated lead-acid batteries: the incumbent UPS chemistry, heavy and cheap per kWh but cycle-limited.',
      lead: 'VRLA batteries are sealed lead-acid units common in legacy UPS rooms. They are inexpensive per kWh but heavy, temperature-sensitive and limited in cycle life.',
      how: 'Compare with Li-ion on footprint, replacement interval, temperature tolerance and recycling infrastructure. Battery rooms need ventilation and code-compliant safety design.',
      specs: [['Chemistry', 'Lead-acid, sealed'], ['Strength', 'Cost per kWh, recyclability'], ['Weakness', 'Weight, cycle life, heat'], ['Use', 'UPS ride-through']],
      tags: ['batteries', 'ups', 'legacy']
    }),
    core({
      slug: 'standby-generator',
      name: 'Standby Generator', cat: 'Balance of Plant', domain: 'Generators',
      summary: 'Diesel or gas generator sets providing long-duration backup when the grid or UPS ride-through ends.',
      lead: 'Standby generators bridge outages longer than battery ride-through. In datacenters they are typically diesel, with gas turbines and fuels cells as alternatives.',
      how: 'Consider fuel storage and permitting, emissions rules, start time and reliability testing, and sizing against the full campus load. Generators add air-permit requirements that can shape a project as much as the equipment itself.',
      specs: [['Fuels', 'Diesel, gas, fuel cell'], ['Role', 'Long-duration backup'], ['Constraints', 'Emissions permits, fuel storage'], ['Testing', 'Regular load-bank runs']],
      tags: ['generators', 'backup', 'power']
    }),
    core({
      slug: 'automatic-transfer-switch',
      name: 'Automatic Transfer Switch (ATS)', cat: 'Balance of Plant', domain: 'Distribution',
      summary: 'Switches load between utility and generator (or between sources) automatically on loss of supply.',
      lead: 'ATS equipment detects supply failure and transfers load to an alternate source. Reliability and break-before-make behavior matter as much as rating.',
      how: 'Check ampacity, transfer time, service rating, bypass isolation (for maintenance) and coordination with UPS and breakers. Large datacenters often use complex multi-ATS schemes.',
      specs: [['Function', 'Source transfer'], ['Types', 'Open / closed transition'], ['Features', 'Bypass isolation, service entrance'], ['Coordination', 'UPS, breakers, generators']],
      tags: ['distribution', 'backup', 'power']
    }),
    core({
      slug: 'rack-pdu', name: 'Rack PDU', cat: 'Balance of Plant', domain: 'Distribution',
      summary: 'Power distribution inside the rack: metered, switched or basic outlets from the row busway.',
      lead: 'Rack PDUs distribute power from row or rack feeds to servers and accelerators, increasingly with per-outlet metering and switching for capacity management.',
      how: 'Compare input topology, outlet types, amperage, metering granularity and redundancy schemes (A/B feeds). At high rack densities, high-current 3-phase feeds and 400 V DC options are discussed; verify with your equipment vendor.',
      specs: [['Types', 'Basic, metered, switched, outlet-level'], ['Feeds', 'Single or A/B redundant'], ['Density drivers', 'Higher rack kW → higher current'], ['Monitoring', 'Per-rack or per-outlet']],
      tags: ['pdu', 'distribution', 'racks']
    }),

    /* ---- Cables & conductors ---- */
    core({
      slug: 'mv-power-cable', name: 'Medium-Voltage Power Cable', cat: 'Cables & Conductors', domain: 'Cable',
      summary: 'Shielded cable for 5–35 kV distribution inside campuses and to substations.',
      lead: 'MV cable (typically XLPE-insulated copper or aluminum conductors with semicon shields and armor) carries power from substations to unit substations and electrical rooms.',
      how: 'Ampacity depends on conductor size, insulation, installation (tray, conduit, buried, duct bank), ambient temperature and grouping. Copper conducts better per area; aluminum is lighter and cheaper per amp in many sizes.',
      specs: [['Voltage', '5–35 kV class'], ['Insulation', 'XLPE, EPR'], ['Conductor', 'Copper or aluminum'], ['Install', 'Tray, conduit, duct bank, direct buried']],
      tags: ['cable', 'mv', 'distribution']
    }),
    core({
      slug: 'busbar', name: 'Busbar', cat: 'Cables & Conductors', domain: 'Conductor',
      summary: 'Solid bar conductors for high-current joints inside switchgear, substations and busway.',
      lead: 'Busbars conduct current between switchgear elements, transformers and distribution sections. Copper and aluminum bars dominate.',
      how: 'Check current rating, short-circuit withstand, plating, temperature rise and joints. Busbar is one of the most copper-intensive parts of the electrical plant.',
      specs: [['Material', 'Copper or aluminum'], ['Forms', 'Rigid bar, laminated flex, busway'], ['Drivers', 'Current, fault level, temperature'], ['Datacenter angle', 'Every major electrical room']],
      tags: ['busbar', 'copper', 'distribution']
    }),
    core({
      slug: 'copper-conductor', name: 'Copper Conductor', cat: 'Cables & Conductors', domain: 'Material',
      summary: 'The default high-conductivity conductor for windings, busbars and cable in dense power systems.',
      lead: 'Copper is the benchmark conductor: high conductivity, robust connections, but heavy and expensive. Transformers, motors, busbars and dense cable all compete for it.',
      how: 'When mapping exposure: copper intensity per MW varies by design (dry vs oil transformers, aluminum vs copper windings, busway vs cable). Compare conductivity, cost, weight and connection reliability rather than assuming one metal wins everywhere.',
      specs: [['Conductivity', 'High (IACS benchmark)'], ['Trade-offs', 'Cost, weight, theft risk'], ['Alternatives', 'Aluminum, aluminum alloys'], ['Uses', 'Windings, busbars, cable']],
      tags: ['copper', 'materials', 'conductors']
    }),

    /* ---- Cooling: air ---- */
    core({
      slug: 'crah-unit', name: 'CRAH Unit', cat: 'Cooling: Air', domain: 'Air cooling',
      summary: 'Computer-room air handler: chilled-water coil and fans moving air through a data hall.',
      lead: 'A CRAH is the chilled-water version of precision cooling: a coil and fan array deliver conditioned air to the white space. CRAC units use direct-expansion refrigerant instead.',
      how: 'Compare airflow, coil entering conditions, fan efficiency (EC vs AC), redundancy, and whether the design is room-based, row-based or in-row. At high rack densities air becomes limited by the volume it can move; that is the bridge to liquid cooling.',
      specs: [['Medium', 'Chilled water (CRAH) or DX (CRAC)'], ['Key specs', 'Airflow, cooling kW, fan power'], ['Layout', 'Room, row, in-row'], ['Limit', 'Air volume and rack density']],
      tags: ['cooling', 'air', 'crah']
    }),
    core({
      slug: 'centrifugal-chiller', name: 'Centrifugal Chiller', cat: 'Cooling: Air', domain: 'Chillers',
      summary: 'The large compressor-based machine making chilled water for air handlers and CDU loops.',
      lead: 'Chillers are the main cooling plants behind air handlers and liquid-cooling heat rejection, compressing refrigerant in a cycle to produce chilled water.',
      how: 'Compare COP/IPLV across part-load, refrigerant (regulated HFC phase-down matters), condenser type (water vs air), and operating envelope. Chiller plant efficiency often dominates a facility PUE.',
      specs: [['Role', 'Chilled-water production'], ['Metric', 'COP / IPLV', 'Water-cooled or air-cooled'], ['Drivers', 'Efficiency at real part-load']],
      tags: ['chillers', 'cooling', 'hvac']
    }),
    core({
      slug: 'rear-door-heat-exchanger', name: 'Rear-Door Heat Exchanger', cat: 'Cooling: Air', domain: 'Air cooling',
      summary: 'A liquid-cooled coil mounted on the rack rear door, capturing heat close to the source.',
      lead: 'A rear-door heat exchanger replaces hot-aisle air with a door-mounted coil: server exhaust passes through it and heat moves to a facility water loop. It is a retrofit-friendly step between air and direct-to-chip.',
      how: 'Compare heat capture fraction, air pressure drop, water temperature needed, and leak risk. It complements cold plates rather than replacing them at very high density.',
      specs: [['Placement', 'Rack rear door'], ['Medium', 'Facility water'], ['Benefit', 'Higher density for air-cooled IT'], ['Limits', 'Airflow pressure drop, partial capture']],
      tags: ['cooling', 'air', 'liquid-assist']
    }),
    core({
      slug: 'airside-economizer', name: 'Airside Economizer', cat: 'Cooling: Air', domain: 'Air cooling',
      summary: 'Using outside air or free cooling when conditions allow, cutting chiller energy.',
      lead: 'An airside economizer blends or directly uses outside air when it is cool enough, bypassing mechanical cooling. Climate determines how many hours a year it helps.',
      how: 'Measure free-cooling hours by climate, filtration needs in dirty-air locations, humidity control, and the trade-off between compressor savings and fan energy. Cold climates score high; hot humid ones less.',
      specs: [['Mechanism', 'Outside-air or waterside free cooling'], ['Climate-dependent', 'Yes'], ['Trade-offs', 'Filtration, humidity, controls'], ['Benefit', 'Chiller energy reduction']],
      tags: ['cooling', 'air', 'efficiency']
    }),

    /* ---- Cooling: liquid ---- */
    core({
      slug: 'cdu', name: 'Coolant Distribution Unit (CDU)', cat: 'Cooling: Liquid', domain: 'Liquid cooling',
      summary: 'The pump/heat-exchanger skid that isolates the IT liquid loop from facility water and delivers it to racks.',
      lead: 'A CDU is the boundary between the facility water loop and the IT coolant loop: pumps, plate heat exchangers, filtration, controls and sensors in one skid. Capacity (kW), redundancy (N, N+1, 2N) and approach temperature drive rack density support.',
      how: 'Compare kW capacity, primary/secondary ΔT, approach temperature, redundancy, floor or in-row footprint, and leak detection. Higher approach temperatures let facility water run warmer, enabling more economizer hours. The studio sizes CDU counts from rack load and redundancy.',
      specs: [['Function', 'Isolate + pump IT coolant'], ['Key specs', 'kW, ΔT approach, redundancy'], ['Redundancy', 'N / N+1 / 2N'], ['Interfaces', 'Facility water, manifolds, controls']],
      tags: ['cdu', 'liquid-cooling', 'critical'],
      sources: [{ label: 'Open Compute Project (liquid cooling specs)', url: 'https://www.opencompute.org' }]
    }),
    core({
      slug: 'cold-plate', name: 'Direct-to-Chip Cold Plate', cat: 'Cooling: Liquid', domain: 'Liquid cooling',
      summary: 'A finned copper or aluminum plate clamped to a chip, carrying heat into the liquid loop.',
      lead: 'Cold plates mount on processors and accelerators, transferring heat through a thermal interface material into microchannel fins and then the coolant. They are the front line of direct-to-chip cooling.',
      how: 'Compare thermal resistance, flow rate and pressure drop, coolant compatibility, maximum pressure rating and serviceability. Emphasize leak risk management: loop design, quick disconnects and detection matter as much as the plate.',
      specs: [['Materials', 'Copper, aluminum, nickel plating'], ['Key metrics', 'Thermal resistance, pressure drop'], ['Coolants', 'Water-glycol, dielectric variants'], ['Risk', 'Leak containment and detection']],
      tags: ['cold-plate', 'liquid-cooling', 'chips']
    }),
    core({
      slug: 'coolant-manifold', name: 'Coolant Manifold', cat: 'Cooling: Liquid', domain: 'Liquid cooling',
      summary: 'Distribution pipe feeding rack rows with balanced flow and isolation per drop.',
      lead: 'Manifolds distribute coolant from CDUs to rows of racks with balanced flow, valves and quick disconnects. Flow balance and pressure drop decide whether the last rack gets its design flow.',
      how: 'Check pipe size, flow balance method (reverse-return, balancing valves), isolation, leak detection and material compatibility. Manifolds are where many small leaks and flow problems actually live.',
      specs: [['Function', 'Row distribution'], ['Materials', 'Stainless, copper, PEX-a variants'], ['Key issues', 'Balance, ΔP, isolation'], ['Safety', 'Leak detection, drain points']],
      tags: ['manifold', 'liquid-cooling', 'distribution']
    }),
    core({
      slug: 'quick-disconnect', name: 'Liquid Quick Disconnect (QD)', cat: 'Cooling: Liquid', domain: 'Liquid cooling',
      summary: 'Dripless couplings that let racks and components be connected and serviced without draining loops.',
      lead: 'Quick disconnects allow safe connection and disconnection under pressure with minimal spill. They are small parts with outsized reliability impact: a leaking QD can threaten a whole rack.',
      how: 'Compare flow coefficient (Cv), pressure drop, spillage per disconnect, material compatibility, locking and cycle life. Standardization across vendors is an open question in the industry.',
      specs: [['Function', 'Dripless connect under pressure'], ['Metrics', 'Cv, spillage, cycle life'], ['Materials', 'Brass, stainless, seals'], ['Issue', 'Cross-vendor standardization']],
      tags: ['quick-disconnect', 'liquid-cooling', 'reliability']
    }),
    core({
      slug: 'immersion-tank', name: 'Immersion Cooling Tank', cat: 'Cooling: Liquid', domain: 'Liquid cooling',
      summary: 'Servers submerged in dielectric fluid (single-phase or two-phase), with heat moved to an external loop.',
      lead: 'Immersion cooling puts servers directly into a tank of dielectric fluid. Single-phase fluid is pumped to a heat exchanger; two-phase fluid boils off and condenses, moving more heat with less pumping.',
      how: 'Compare heat density, fluid cost and flammability, maintenance access, component compatibility (adhesives, connectors) and tank footprint. Standards and service models are less mature than air or cold-plate.',
      specs: [['Types', 'Single-phase, two-phase'], ['Fluids', 'Hydrocarbons, fluorochemicals, esters'], ['Benefit', 'Very high density capture'], ['Challenges', 'Service access, fluid management']],
      tags: ['immersion', 'liquid-cooling', 'dielectric']
    }),
    core({
      slug: 'dielectric-coolant', name: 'Dielectric Coolant', cat: 'Cooling: Liquid', domain: 'Fluid',
      summary: 'Electrically insulating heat-transfer fluids for immersion and some direct-contact systems.',
      lead: 'Dielectric fluids must both insulate electronics and carry heat. Families include hydrocarbon oils, esters, silicone fluids, and fluorochemicals (some under environmental scrutiny).',
      how: 'Compare dielectric strength, thermal conductivity, viscosity, flash point, material compatibility, GWP and cost. Fluid choice cascades into pump power, heat exchanger design and maintenance.',
      specs: [['Families', 'Mineral oil, PAO, esters, silicones, fluorochemicals'], ['Key metrics', 'Dielectric strength, viscosity, flash point, GWP'], ['Trade-offs', 'Thermal vs electrical vs environmental'], ['Compatibility', 'Test with actual hardware']],
      tags: ['coolant', 'dielectric', 'liquid-cooling']
    }),

    /* ---- Heat rejection & water ---- */
    core({
      slug: 'cooling-tower', name: 'Cooling Tower', cat: 'Heat Rejection & Water', domain: 'Heat rejection',
      summary: 'Evaporative heat rejection towers rejecting facility heat to atmosphere with water losses.',
      lead: 'Cooling towers reject heat by evaporating water, which is thermodynamically effective but consumes water and requires treatment and blowdown.',
      how: 'Key specs: approach to wet-bulb, fan power, drift eliminators, cycles of concentration and plume. Water-stressed regions force dry or hybrid designs; the trade-off is energy for water.',
      specs: [['Types', 'Evaporative, adiabatic, hybrid'], ['Driver', 'Wet-bulb temperature'], ['Water metrics', 'Cycles of concentration, drift, blowdown'], ['Trade-off', 'Water use vs compressor energy']],
      tags: ['cooling-tower', 'water', 'heat-rejection']
    }),
    core({
      slug: 'dry-cooler', name: 'Dry Cooler', cat: 'Heat Rejection & Water', domain: 'Heat rejection',
      summary: 'Air-cooled heat exchanger rejecting heat without evaporation: no water, more fan energy.',
      lead: 'A dry cooler is a finned coil with fans: the liquid loop rejects heat to ambient air with no evaporation. It consumes no water (beyond cleaning) but needs more fan energy and can lose capacity in hot weather.',
      how: 'Compare capacity at design dry-bulb, fan power, footprint, noise and freeze protection. In hot climates dry coolers may need adiabatic assist on peak days; that hybrid is another configuration axis in the catalog.',
      specs: [['Medium', 'Air (dry)'], ['Benefit', 'Near-zero water use'], ['Cost', 'Fan energy, footprint, weather limits'], ['Hybrid option', 'Adiabatic pre-cooling on peaks']],
      tags: ['dry-cooler', 'water', 'heat-rejection']
    }),
    core({
      slug: 'water-treatment-train', name: 'Water Treatment Train', cat: 'Heat Rejection & Water', domain: 'Water',
      summary: 'Filtration, softening, reverse osmosis, biocides and chemistry protecting cooling loops.',
      lead: 'Water treatment keeps cooling systems from scaling, corroding and biofouling. Trains combine makeup-water conditioning with loop chemistry and blowdown control.',
      how: 'Compare water source quality (municipal, reclaimed, well, surface), treatment process, cycles of concentration and discharge permits. Higher cycles save water but demand better treatment.',
      specs: [['Processes', 'Filtration, softening, RO, biocide, anti-scalant'], ['Source quality', 'Drives treatment choice'], ['Metrics', 'Cycles of concentration, LSI, conductance'], ['Constraint', 'Discharge permit']],
      tags: ['water', 'treatment', 'heat-rejection']
    }),

    /* ---- Racks & compute loads ---- */
    core({
      slug: 'ai-rack', name: 'AI Rack (Accelerator Platform)', cat: 'Racks & Compute Loads', domain: 'Racks',
      summary: 'The GPU/accelerator rack at the center of datacenter demand: high power, high heat, liquid-cooled.',
      lead: 'An AI rack holds accelerator modules, CPUs, memory, NICs and power shelves, with density that has outpaced air cooling. It is the demand driver pulling transformers, CDUs and grid connections.',
      how: 'Compare power per rack, cooling required, networking topology, and the supply chain of the accelerator itself (advanced packaging, HBM, foundry). Beware of vendor power claims: sustained wall power depends on workload and configuration.',
      specs: [['Trend', 'Rising kW per rack'], ['Cooling', 'Liquid (cold plate or immersion)'], ['Key inputs', 'Accelerators, HBM, networking, power shelves'], ['Supply-chain depth', 'Foundry, packaging, memory']],
      tags: ['ai', 'racks', 'demand-driver']
    }),
    core({
      slug: 'rack-density-bands', name: 'Rack Density Bands', cat: 'Racks & Compute Loads', domain: 'Racks',
      summary: 'How kW per rack maps to viable cooling: air at low density, liquid at high density.',
      lead: 'Rack density is the coupling between compute and cooling. Traditional enterprise racks run a few kW; AI racks reach far higher. The exact thresholds are design-dependent, so treat the bands in this encyclopedia as archetypes.',
      how: 'The catalog maps rack kW × cooling solution × climate band. In practice: room air for the lowest densities, rear-door exchangers for mid, direct-to-chip for high, immersion for extreme. Verify vendor limits for real equipment.',
      specs: [['Low density', 'Air room cooling archetype'], ['Mid density', 'Rear-door / in-row liquid assist'], ['High density', 'Direct-to-chip liquid'], ['Extreme density', 'Immersion or advanced liquid']],
      tags: ['racks', 'cooling', 'mapping']
    }),

    /* ---- Deployment ---- */
    core({
      slug: 'hyperscale-campus', name: 'Hyperscale Datacenter Campus', cat: 'Deployment Archetypes', domain: 'Deployment',
      summary: 'Hundreds of MW across multiple buildings, with dedicated substations and utility interconnection.',
      lead: 'Hyperscale campuses aggregate hundreds of MW of IT load into a coordinated site with its own substation, water strategy and construction phasing. They are the main unit of power demand in the datacenter boom.',
      how: 'For siting analysis the drivers are: available transmission capacity, interconnection queue time, water, land, climate, incentives and community/political constraints. Any ranking depends heavily on weights; the optimizer exposes that.',
      specs: [['Scale', 'Hundreds of MW+'], ['Power path', 'Transmission → substation → transformers → UPS → racks'], ['Siting drivers', 'Grid, water, land, policy, climate'], ['Phasing', 'Multi-building, multi-year']],
      tags: ['deployment', 'hyperscale', 'campus']
    }),
    core({
      slug: 'ai-factory', name: 'AI Factory', cat: 'Deployment Archetypes', domain: 'Deployment',
      summary: 'A datacenter optimized for AI training/inference: dense liquid-cooled racks and networking.',
      lead: 'An "AI factory" is a datacenter whose design centers on accelerator clusters: very high rack power, liquid cooling, heavy east-west networking and large power blocks.',
      how: 'Distinguish from a general-purpose datacenter by power density, cooling distribution, and the tight coupling between construction schedule and accelerator delivery. Power availability usually dominates the schedule.',
      specs: [['Load profile', 'High and bursty'], ['Cooling', 'Liquid-primary'], ['Key constraint', 'Power + accelerators'], ['Metric', 'Effective training throughput per MW']],
      tags: ['deployment', 'ai', 'factory']
    }),
    core({
      slug: 'colocation-datacenter', name: 'Colocation Datacenter', cat: 'Deployment Archetypes', domain: 'Deployment',
      summary: 'Wholesale or retail space rented to multiple tenants with shared infrastructure.',
      lead: 'Colocation providers build the shell, power and cooling and rent cages or suites to tenants. Wholesale deals lease large blocks; retail serves smaller deployments.',
      how: 'For a colo tenant, the key questions are power density offered per hall, cooling type, redundancy level, cross-connect fabric and price structure (per kW + power pass-through). Verify published specs.',
      specs: [['Model', 'Wholesale / retail'], ['Infrastructure', 'Shared power, cooling, security'], ['Tenant view', 'kW price, density, redundancy'], ['Differentiator', 'Interconnection and ecosystem']],
      tags: ['deployment', 'colocation', 'multi-tenant']
    }),
    core({
      slug: 'edge-datacenter', name: 'Edge Datacenter', cat: 'Deployment Archetypes', domain: 'Deployment',
      summary: 'Small, distributed facilities close to users for latency-sensitive workloads.',
      lead: 'Edge sites are small (tens of kW to a few MW) and numerous, trading scale efficiency for latency and resilience.',
      how: 'Constraints differ from hyperscale: unattended operation, unreliable grids, limited cooling space and difficult maintenance. Compare with central sites on latency, cost per kW and redundancy.',
      specs: [['Scale', 'Tens of kW – few MW'], ['Driver', 'Latency, locality, resilience'], ['Challenges', 'Unattended ops, grid quality'], ['Cooling', 'Mostly air with some liquid']],
      tags: ['deployment', 'edge', 'distributed']
    }),

    /* ---- Grid & siting ---- */
    core({
      slug: 'interconnection-queue', name: 'Interconnection Queue', cat: 'Grid & Siting', domain: 'Grid',
      summary: 'The backlog of generators and large loads waiting for studies and agreements before connecting to the grid.',
      lead: 'New generation and large loads must go through an interconnection process: application, feasibility/impact studies, agreements and network upgrades. Queues have grown enormous in several regions, dominated by requests that may never be built.',
      how: 'Watch: queue volume, study cycle length, withdrawal rates, cluster windows and reforms (see FERC Order 2023). For datacenter loads, "large load" interconnection rules are evolving; verify the current tariff with the ISO/RTO.',
      specs: [['Stages', 'Application → studies → agreement → construction'], ['Problems', 'Backlog, speculative entries, upgrade cost'], ['Reforms', 'Cluster studies, deposits, readiness requirements'], ['Datacenter angle', 'Large loads increasingly face new rules']],
      tags: ['grid', 'interconnection', 'queue'],
      sources: [{ label: 'FERC', url: 'https://www.ferc.gov' }]
    }),
    core({
      slug: 'pjm-interconnection', name: 'PJM Interconnection', cat: 'Grid & Siting', domain: 'Grid',
      summary: 'The largest US RTO, central to datacenter load growth in the mid-Atlantic and beyond.',
      lead: 'PJM is a regional transmission organization covering all or parts of many US states including the biggest datacenter market. It runs capacity, energy and interconnection processes for both generation and large loads.',
      how: 'For datacenter siting: capacity market outcomes, large-load interconnection rules, transmission planning and state-level policy all interact. Queue positions and costs change; verify with PJM filings, not stale summaries.',
      specs: [['Type', 'US RTO/ISO'], ['Market', 'Capacity + energy + ancillary'], ['Datacenter relevance', 'Huge load growth region'], ['Verify', 'pjm.com tariffs and queue data']],
      tags: ['pjm', 'iso', 'grid'],
      sources: [{ label: 'PJM', url: 'https://www.pjm.com' }]
    }),
    core({
      slug: 'ercot-grid', name: 'ERCOT', cat: 'Grid & Siting', domain: 'Grid',
      summary: 'Texas grid operator known for energy-only market design and rapid datacenter/load growth.',
      lead: 'ERCOT manages the bulk power system for most of Texas under its own interconnection regime (outside FERC jurisdiction for most intrastate matters). Its energy-only market and fast load growth make it a key datacenter region.',
      how: 'Track load forecasts, generation queue, transmission constraints and large-load interconnection rules. Texas holds many datacenter projects; actual build rates depend on power availability at specific nodes.',
      specs: [['Type', 'US ISO (Texas)'], ['Market', 'Energy-only + ancillary'], ['Datacenter relevance', 'Major load-growth region'], ['Verify', 'ercot.com public data']],
      tags: ['ercot', 'iso', 'grid'],
      sources: [{ label: 'ERCOT', url: 'https://www.ercot.com' }]
    }),
    core({
      slug: 'northern-virginia', name: 'Northern Virginia (Loudoun)', cat: 'Grid & Siting', domain: 'Region',
      summary: 'The largest datacenter market in the world, anchored in Loudoun County, Virginia.',
      lead: 'Northern Virginia is widely described as the world\u2019s largest datacenter market, driven by proximity to the capital, fiber infrastructure and utility ecosystem. Load growth there strains transmission and raises policy questions.',
      how: 'What to check for siting: Dominion Energy interconnection rules, local zoning and land use, transmission capacity, water constraints and state incentives. Do not rely on conventional wisdom; verify current utility and county filings.',
      specs: [['Region', 'US mid-Atlantic'], ['Utility (verify)', 'Dominion Energy in much of the area'], ['Status', 'Largest market archetype'], ['Key constraints', 'Power, land, local policy']],
      tags: ['region', 'us', 'hyperscale'],
      sources: [{ label: 'US EIA (regional data)', url: 'https://www.eia.gov' }]
    }),

    /* ---- Critical materials ---- */
    core({
      slug: 'critical-materials-overview', name: 'Critical Materials Overview', cat: 'Critical Materials', domain: 'Materials',
      summary: 'The materials whose supply concentration constrains the power and cooling build-out.',
      lead: 'Datacenter supply chains rest on a handful of concentrated materials: copper and aluminum for conductors, electrical steel for magnetics, rare earths for magnets, gallium/germanium for semiconductors, lithium and nickel for batteries, and silver for electronics.',
      how: 'A material is "critical" when supply is concentrated, hard to substitute quickly, and demand is inelastic. For each material ask: where is it mined, refined, and turned into a usable product? Often the bottleneck is refining or fabrication, not mining.',
      specs: [['Examples', 'Copper, aluminum, GOES, rare earths, gallium, germanium, lithium, silver'], ['Key question', 'Mining vs refining vs fabrication'], ['Risk shape', 'Concentration + slow substitution'], ['Response', 'Recycling, substitution, stockpiling, new capacity']],
      tags: ['materials', 'critical', 'supply-chain']
    }),
    core({
      slug: 'copper', name: 'Copper', cat: 'Critical Materials', domain: 'Materials',
      summary: 'The conductor metal at the base of every electrical design, from windings to busbar to cable.',
      lead: 'Copper is the conductive backbone of power equipment. Datacenters use it in transformers, switchgear, busway, cable, and printed circuit boards, plus the grid expansion that feeds them.',
      how: 'Watch: mine and refinery capacity, ore grade trends, recycling share, and demand from grids, EVs and buildings. Prices are cyclical and scenario-dependent; this encyclopedia shows illustrative scenarios only, never live quotes.',
      specs: [['Uses', 'Windings, cable, busbar, PCB'], ['Supply', 'Mining + refining + recycling'], ['Substitutes', 'Aluminum (partial, heavier)'], ['Scenario tool', 'Price paths in the studio (illustrative)']],
      tags: ['copper', 'materials', 'conductors']
    }),
    core({
      slug: 'rare-earth-magnets', name: 'Rare-Earth Magnets', cat: 'Critical Materials', domain: 'Materials',
      summary: 'NdFeB and related magnets used in generators, motors and cooling-system pumps, concentrated in few producers.',
      lead: 'Neodymium-iron-boron magnets power compact motors and generators. Mining, separation and magnet-making are concentrated, and export controls have made supply risk a policy topic.',
      how: 'Track: mine vs separation vs magnet capacity (different stages), heavy rare earth use, recycling, and magnet-free alternatives. Verify the current trade policy measures; they change.',
      specs: [['Types', 'NdFeB, SmCo'], ['Stages', 'Mine → separation → magnet'], ['Risks', 'Concentration, export controls'], ['Alternatives', 'Ferrite, wound-field designs']],
      tags: ['rare-earth', 'materials', 'magnets']
    }),
    core({
      slug: 'gallium-germanium', name: 'Gallium & Germanium', cat: 'Critical Materials', domain: 'Materials',
      summary: 'By-product semiconductor materials central to high-performance chips and photonics.',
      lead: 'Gallium (GaN power devices, compound semiconductors) and germanium (optics, some semiconductors) are produced largely as by-products, mostly refined in a few countries.',
      how: 'Because they are by-products, supply follows the primary metal, making them hard to expand independently. Export controls on these materials make them a datacenter supply-chain topic; verify current measures.',
      specs: [['Gallium uses', 'GaN power, RF, LEDs'], ['Germanium uses', 'Optics, semiconductors'], ['Supply shape', 'By-product, concentrated refining'], ['Policy', 'Export controls (verify current)']],
      tags: ['semiconductor', 'materials', 'critical']
    }),

    /* ---- Suppliers ---- */
    core({
      slug: 'transformer-supplier-landscape', name: 'Transformer Supplier Landscape', cat: 'Manufacturers & Suppliers', domain: 'Suppliers',
      summary: 'The concentrated set of power-transformer manufacturers and the constraint points around them.',
      lead: 'Transformer manufacturing is concentrated in a limited number of firms and factories. Capacity is constrained by factories, skilled labor (winding, core building) and test bays, not just steel.',
      how: 'When mapping: separate GOES mills, core builders, winding/assembly plants and test capacity. Names of major manufacturers include ABB, Siemens Energy, Hitachi Energy, GE Vernova, Hyundai Electric, Mitsubishi Electric, Toshiba, Prolec, Virginia Transformer, Delta Star, TBEA and others; capacity claims change, so verify from filings.',
      specs: [['Constraint points', 'Factory slots, skilled labor, test bays, core steel'], ['Examples of firms', 'ABB, Siemens Energy, Hitachi Energy, GE Vernova, Hyundai Electric, Prolec, TBEA, … (verify current)'], ['Regional concentration', 'Multiple regions, high utilization'], ['Datacenter impact', 'Years-long queues for large units']],
      tags: ['suppliers', 'transformers', 'landscape']
    }),
    core({
      slug: 'cooling-supplier-landscape', name: 'Cooling Supplier Landscape', cat: 'Manufacturers & Suppliers', domain: 'Suppliers',
      summary: 'CDU, cold plate, manifold, QD and chiller vendors, from large HVAC groups to specialists.',
      lead: 'Liquid cooling supply splits between large HVAC/electrical groups and specialists: CDUs, cold plates, manifolds, quick disconnects, chillers, dry coolers. Consolidation and partnerships have been rapid as AI demand grew.',
      how: 'Compare by component: CDU vendors, cold-plate vendors, QD vendors, chiller makers, heat-rejection makers. Verify current product capacities from datasheets rather than marketing claims, and ask about service and leak liability.',
      specs: [['Segments', 'CDU, cold plate, manifold, QD, chillers, heat rejection'], ['Players', 'Vertiv, nVent, Boyd, CoolIT, Danfoss, Stulz, Munters, SPX, Johnson Controls, Trane, Carrier and others (verify)'], ['Change rate', 'High consolidation/partnership activity'], ['Key question', 'Who owns the leak risk?']],
      tags: ['suppliers', 'cooling', 'landscape']
    }),
    core({
      slug: 'semiconductor-supplier-landscape', name: 'Semiconductor Supplier Landscape', cat: 'Manufacturers & Suppliers', domain: 'Suppliers',
      summary: 'Foundry, memory, packaging and networking suppliers behind accelerator racks.',
      lead: 'The compute side of the supply chain runs from chip design (NVIDIA, AMD, Broadcom, Marvell, and hyperscaler in-house designs) through foundry (TSMC, Samsung, Intel) to memory (SK Hynix, Samsung, Micron) and advanced packaging.',
      how: 'The accelerator supply chain is the deepest part of the map: HBM, CoWoS-style packaging, substrates, networking optics. Any capacity constraint there propagates into AI factory build schedules; verify with company disclosures.',
      specs: [['Designers', 'NVIDIA, AMD, Broadcom, Marvell, hyperscaler ASICs'], ['Foundry', 'TSMC, Samsung, Intel'], ['Memory', 'SK Hynix, Samsung, Micron'], ['Packaging', 'Advanced 2.5D/3D (capacity-constrained)']],
      tags: ['suppliers', 'semiconductors', 'ai']
    }),

    /* ---- Standards ---- */
    core({
      slug: 'ieee-c57-series', name: 'IEEE C57 Series (Transformers)', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'The IEEE standards family for transformer requirements, testing, and loss evaluation in North America.',
      lead: 'The IEEE C57 series covers power transformers, distribution transformers, regulators and testing conventions. It is one of the reference frameworks behind US transformer specifications.',
      how: 'Use it to understand what a manufacturer datasheet should state: ratings, temperature rise, impedance, losses, dielectric tests. For procurement, cite the exact standard revision; standards evolve.',
      specs: [['Scope', 'Transformer requirements and tests'], ['Region', 'North America (IEEE)'], ['Counterpart', 'IEC 60076 internationally'], ['Tip', 'Always cite the revision']],
      tags: ['standards', 'ieee', 'transformers'],
      sources: [{ label: 'IEEE', url: 'https://www.ieee.org' }]
    }),
    core({
      slug: 'iec-60076', name: 'IEC 60076 (Power Transformers)', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'The international power-transformer standard: ratings, testing, losses, thermal behaviour.',
      lead: 'IEC 60076 is the international family for power transformers, the counterpart to IEEE C57. It defines rating plates, tests (routine, type, special), insulation coordination, losses and temperature rise.',
      how: 'When comparing transformer datasheets across regions, check which standard was used: equivalent ratings can be specified differently. Also check national deviations (e.g. EU loss regulations).',
      specs: [['Scope', 'Power transformers internationally'], ['Region', 'Global (IEC)'], ['Pair', 'IEEE C57 in North America'], ['Watch', 'National deviations']],
      tags: ['standards', 'iec', 'transformers'],
      sources: [{ label: 'IEC', url: 'https://www.iec.ch' }]
    }),
    core({
      slug: 'ashrae-thermal-guidelines', name: 'ASHRAE Thermal Guidelines', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'Environmental classes for IT equipment and datacenter facility guidance.',
      lead: 'ASHRAE\u2019s datacenter series defines recommended and allowable environmental envelopes for IT equipment and guidance for cooling systems. It underpins how designers decide between air and liquid and how wide the operating envelope is.',
      how: 'Check the current edition\u2019s classes (A1–A4 etc.) against actual equipment ratings. Economizer hours in this encyclopedia are archetypes based on climate bands, not an ASHRAE calculation.',
      specs: [['Scope', 'IT environmental envelope, thermal guidance'], ['Region', 'Global reference'], ['Used for', 'Operating conditions, economizer strategy'], ['Caution', 'Equipment vendor ratings govern']],
      tags: ['standards', 'ashrae', 'cooling'],
      sources: [{ label: 'ASHRAE', url: 'https://www.ashrae.org' }]
    }),
    core({
      slug: 'open-compute-project-standards', name: 'Open Compute Project (OCP)', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'Open hardware specs from rack and power to liquid-cooling interfaces and immersion.',
      lead: 'OCP publishes open specifications for datacenter hardware: racks, power shelves, cold plates, manifolds, immersion and more. It is where much of the liquid-cooling standardization conversation happens.',
      how: 'Useful for understanding interface standardization (manifolds, QDs, CDUs) and open hardware design. Adoption varies by vendor; verify which spec revision a product claims.',
      specs: [['Scope', 'Open datacenter hardware specs'], ['Areas', 'Racks, power, cooling, immersion'], ['Value', 'Interface standardization'], ['Verify', 'Spec revision claimed by a vendor']],
      tags: ['standards', 'ocp', 'liquid-cooling'],
      sources: [{ label: 'Open Compute Project', url: 'https://www.opencompute.org' }]
    }),
    core({
      slug: 'nfpa-70-nec', name: 'NFPA 70 (National Electrical Code)', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'The US electrical installation code that governs wiring, grounding and datacenter electrical rooms.',
      lead: 'The NEC sets minimum requirements for electrical installations in the US, including the datacenter-relevant articles on wiring methods, grounding, transformers and energy storage.',
      how: 'Local jurisdictions adopt and amend it; always verify the adopted edition. For energy storage and liquid cooling, code sections have been evolving quickly.',
      specs: [['Scope', 'US electrical installation'], ['Adoption', 'State/local, with amendments'], ['Relevant articles', 'Grounding, transformers, ESS, wiring'], ['Check', 'Adopted edition in your jurisdiction']],
      tags: ['standards', 'nfpa', 'electrical'],
      sources: [{ label: 'NFPA', url: 'https://www.nfpa.org' }]
    }),

    /* ---- Policy ---- */
    core({
      slug: 'policy-instruments', name: 'Datacenter Policy Instruments', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'The toolkit governments use to shape datacenter build-out: incentives, tariffs, permits, rules and moratoria.',
      lead: 'Policy affects every supply-chain segment. Instruments range from tax credits and manufacturing subsidies to tariffs, interconnection rules, water permits, efficiency standards and outright moratoria. This entry is the family template for policy variants.',
      how: 'For each instrument ask: who is the target (developer, manufacturer, utility, community), what is the fiscal or regulatory lever, and what is the observed effect vs stated intent? Verify current status from official sources; policy changes fast.',
      specs: [['Instrument types', 'Incentive, tariff, permit, standard, moratorium, procurement'], ['Targets', 'Developer, manufacturer, utility, community'], ['Evaluation', 'Stated intent vs measured effect'], ['Caution', 'Status changes quickly']],
      tags: ['policy', 'economics', 'framework'],
      sources: [{ label: 'US DOE', url: 'https://www.energy.gov' }]
    }),
    core({
      slug: 'ferc-order-2023', name: 'FERC Order 2023 (Interconnection Reform)', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'US federal interconnection reform: cluster studies, readiness deposits, and queue discipline.',
      lead: 'FERC Order 2023 (issued 2023, with later compliance orders) reformed generator interconnection procedures: cluster-study windows, stricter site control and readiness requirements, deposits, and penalties for speculative entries.',
      how: 'Why it matters for datacenters: shorter queues mean faster generation and large-load service, but readiness deposits raise the cost of holding a position. Verify implementation status per RTO; compliance filings roll out over years.',
      specs: [['Type', 'US federal regulation'], ['Target', 'Transmission interconnection'], ['Mechanisms', 'Cluster studies, deposits, readiness'], ['Datacenter link', 'Queue time → power availability']],
      tags: ['policy', 'ferc', 'interconnection'],
      sources: [{ label: 'FERC', url: 'https://www.ferc.gov' }]
    }),
    core({
      slug: 'section-232-steel-tariffs', name: 'Section 232 Steel Tariffs', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'US tariffs on steel and derivative products, touching transformer cores, tanks and structures.',
      lead: 'Section 232 (Trade Expansion Act of 1962) tariffs on steel and aluminum affect datacenter construction costs: transformers, switchgear enclosures, structures and towers all contain significant steel.',
      how: 'Derivative-product coverage and rates have changed over time. For supply-chain analysis, trace which equipment inputs are steel-heavy and whether exemptions apply. Verify current tariff schedules with US Customs/CBP or the Federal Register.',
      specs: [['Type', 'US tariff (national security)'], ['Target', 'Steel, aluminum, derivatives'], ['Supply-chain link', 'Transformer tanks, structures, enclosures'], ['Verify', 'Federal Register / CBP']],
      tags: ['policy', 'tariff', 'steel'],
      sources: [{ label: 'US International Trade Commission', url: 'https://www.usitc.gov' }]
    }),
    core({
      slug: 'advanced-manufacturing-credit', name: 'Advanced Manufacturing Credit (45X)', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'US production credit for advanced manufacturing, including components relevant to the energy supply chain.',
      lead: 'Section 45X of the US tax code provides a production credit for advanced manufacturing, including solar/wind components, batteries, and critical-minerals processing. Its exact covered items and phase-out schedule matter for plant economics.',
      how: 'Manufacturers evaluate plants on the credit value plus demand. For supply-chain mapping, identify which components are credited and how policy changes shift capacity announcements. Verify current rules with IRS guidance.',
      specs: [['Type', 'US production tax credit'], ['Target', 'Advanced manufacturing'], ['Mechanisms', 'Per-unit credit'], ['Caution', 'Rules and political durability change']],
      tags: ['policy', 'incentive', 'manufacturing'],
      sources: [{ label: 'US Department of Energy', url: 'https://www.energy.gov' }]
    }),
    core({
      slug: 'eu-net-zero-industry-act', name: 'EU Net-Zero Industry Act', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'EU framework targeting domestic manufacturing capacity for net-zero technologies.',
      lead: 'The Net-Zero Industry Act (adopted 2024) aims to expand EU manufacturing of net-zero technologies with benchmarks for domestic production, faster permitting and support measures.',
      how: 'For datacenter supply chains, track which component categories are covered and how national implementation grants unfold. Verify current status in the EU Official Journal rather than summaries.',
      specs: [['Type', 'EU regulation'], ['Target', 'Net-zero technology manufacturing'], ['Mechanisms', 'Permitting speed, benchmarks, support'], ['Datacenter link', 'Grid, batteries, heat pumps, components']],
      tags: ['policy', 'eu', 'manufacturing'],
      sources: [{ label: 'European Union', url: 'https://europa.eu' }]
    }),
    core({
      slug: 'water-withdrawal-permits', name: 'Water Withdrawal & Discharge Permits', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'The permits that decide whether evaporative cooling is allowed, and at what water cost.',
      lead: 'Water use for cooling is governed by state/local withdrawal rights and discharge permits. In water-stressed regions, permits can be the binding constraint on a datacenter design.',
      how: 'Compare municipal supply agreements, groundwater rights, reclaimed-water options and stormwater/discharge rules. A permit is often site-specific; no generic answer exists. Verify with the local authority.',
      specs: [['Type', 'Environmental/utility permit'], ['Target', 'Water withdrawal and discharge'], ['Datacenter link', 'Evaporative cooling feasibility'], ['Alternatives', 'Dry coolers, reclaimed water, closed loops']],
      tags: ['policy', 'water', 'permit'],
      sources: [{ label: 'US EPA', url: 'https://www.epa.gov' }]
    }),
    core({
      slug: 'datacenter-moratoria', name: 'Datacenter Moratoria & Restrictions', cat: 'Policy & Economics', domain: 'Policy',
      summary: 'Local and national pauses on datacenter approvals when power, water or land constraints bind.',
      lead: 'Some jurisdictions have paused or tightened datacenter approvals. Examples discussed publicly include Dublin (grid connection restrictions) and Singapore (an earlier moratorium with later green conditions), plus US counties with zoning pauses. Status changes frequently.',
      how: 'For siting analysis, treat local policy as a scored factor, not a constant. Track municipal zoning, utility connection rules and state legislation. Verify current rules from the jurisdiction before assuming anything.',
      specs: [['Type', 'Regulatory / planning restriction'], ['Target', 'New datacenter approvals or connections'], ['Examples', 'Dublin grid limits, Singapore pause (verify current)'], ['Effect', 'Shifts projects to other regions']],
      tags: ['policy', 'moratorium', 'siting']
    }),

    /* ---- Supply chain & methods ---- */
    core({
      slug: 'supply-chain-map', name: 'Datacenter Supply Chain Map', cat: 'Deployment Archetypes', domain: 'Method',
      summary: 'A tiered map from raw material through components and systems to a powered datacenter.',
      lead: 'The supply chain is a tiered DAG: raw materials (copper, electrical steel, silicon) → components (windings, cores, chips, cold plates) → modules (transformers, CDUs, servers) → systems (substation, rack hall) → deployment (campus). Bottlenecks live where lead time, supplier concentration or region concentration spikes.',
      how: 'Use the Supply Chain Studio to trace a product through tiers, compute the longest lead-time path and flag single-source nodes. The graph values are illustrative; replace them with current data from filings and utility documents when doing real analysis.',
      specs: [['Model', 'Tiered directed graph'], ['Nodes', 'Material, component, module, system, deployment'], ['Metrics', 'Lead weeks, suppliers, region share'], ['Output', 'Critical path + bottleneck score']],
      tags: ['supply-chain', 'method', 'graph']
    }),
    core({
      slug: 'substitution-analysis', name: 'Substitution Analysis', cat: 'Deployment Archetypes', domain: 'Method',
      summary: 'Comparing alternatives across weighted criteria instead of a single "best" answer.',
      lead: 'Substitution means replacing one component or architecture with an alternative: air cooling with liquid, GOES with amorphous steel, copper with aluminum, diesel generators with batteries. Every substitution trades metrics.',
      how: 'Score each option on criteria (capacity, cost, efficiency, water, maturity) with weights you choose. The Substitution Lab makes the trade-off explicit. Scores in the catalog are illustrative archetype indices, not measured performance.',
      specs: [['Method', 'Weighted multi-criteria scoring'], ['Criteria', 'Capacity, cost, efficiency, water, maturity'], ['Caution', 'Weights decide the winner'], ['Data', 'Illustrative indices']],
      tags: ['method', 'substitution', 'analysis']
    }),
    core({
      slug: 'site-selection', name: 'Datacenter Site Selection', cat: 'Deployment Archetypes', domain: 'Method',
      summary: 'Ranking regions on power, water, climate, policy and cost for datacenter deployment.',
      lead: 'Site selection weighs available power, water, climate (cooling energy), policy (permits, incentives, restrictions) and cost. The "best" site depends on which factors bind for a given design.',
      how: 'The Deployment Optimizer scores regions with weighted criteria and allocates a MW budget greedily. Region scores are illustrative archetypes: verify with utility queue data, water authorities and local planning documents before any real decision.',
      specs: [['Criteria', 'Power, water, climate, policy, cost'], ['Method', 'Weighted score + greedy MW allocation'], ['Caveat', 'Weights drive conclusions'], ['Data', 'Illustrative archetypes']],
      tags: ['method', 'siting', 'optimization']
    }),
    core({
      slug: 'equipment-datasheets', name: 'Equipment Datasheet Conventions', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'What a trustworthy equipment datasheet contains, and how variants in this catalog are labelled.',
      lead: 'A real datasheet states exactly what was tested, at what conditions, under which standard revision. This encyclopedia\u2019s generated entries are explicitly model variants: combinations of specs for study, with no manufacturer or product claimed.',
      how: 'When reading a real datasheet: find the standard (IEEE/IEC/UL), the test conditions, the tolerance, and the revision date. When reading this catalog: assume every variant is illustrative unless it is a curated article.',
      specs: [['Real datasheet', 'Standard, conditions, tolerances, revision'], ['Catalog variant', 'Labelled model variant, no product claimed'], ['Trust check', 'Who tested what, when'], ['This project', 'Educational only']],
      tags: ['standards', 'datasheets', 'method']
    }),
    core({
      slug: 'standards-overview', name: 'Standards Overview (Power & Cooling)', cat: 'Standards & Codes', domain: 'Standards',
      summary: 'How IEEE, IEC, UL, ASHRAE and OCP standards fit together across the datacenter.',
      lead: 'Standards are the grammar of the supply chain: IEEE and IEC for transformers, UL for safety listings, ASHRAE for thermal envelopes, OCP for open hardware interfaces, NFPA for installation, plus local codes.',
      how: 'Map each piece of equipment to its standard family. For cross-region comparisons, check whether a product is certified to the standard of the destination market: an IEC-tested transformer may not carry UL listing, and vice versa.',
      specs: [['Power', 'IEEE C57, IEC 60076'], ['Installation', 'NFPA 70 / local codes'], ['Thermal', 'ASHRAE'], ['Open hardware', 'OCP'], ['Safety', 'UL and equivalents']],
      tags: ['standards', 'framework', 'compliance']
    }),
    core({
      slug: 'grid-interconnection-upgrades', name: 'Grid Interconnection Upgrades', cat: 'Grid & Siting', domain: 'Grid',
      summary: 'The network upgrades (lines, substations, transformers) a new load or generator triggers, and who pays.',
      lead: 'Interconnection studies identify upgrades needed to serve a new load or generator: new substations, reconductoring, transformer replacements, or wider system upgrades. Cost allocation is often the central dispute.',
      how: 'Distinguish network upgrades (shared) from direct interconnection facilities (dedicated). For large loads, the utility may require direct facilities plus contributions to network upgrades. Verify the tariff; rules differ by jurisdiction.',
      specs: [['Types', 'Direct facilities, network upgrades'], ['Who pays', 'Developer, utility, ratepayers (varies)'], ['Study stages', 'Feasibility → impact → facilities'], ['Datacenter driver', 'Large loads stress local networks']],
      tags: ['grid', 'interconnection', 'upgrades']
    }),
    core({
      slug: 'grid-services-tariffs', name: 'Grid Services & Tariffs', cat: 'Grid & Siting', domain: 'Grid',
      summary: 'The rate structures and services that determine what power actually costs at a datacenter.',
      lead: 'Power cost is more than energy price: capacity charges, demand charges, transmission, ancillary services and time-of-use patterns all apply. Large loads often negotiate special contracts.',
      how: 'Compare energy, demand, capacity and ancillary components across ISOs. Datacenters with flat, high load factors care most about capacity and transmission cost allocation; those with flexibility can capture value from demand response. Verify tariffs.',
      specs: [['Components', 'Energy, demand, capacity, transmission, ancillary'], ['ISO variability', 'Different markets, different rules'], ['Large-load contracts', 'Often negotiated'], ['Lever', 'Flexibility and location']],
      tags: ['grid', 'tariffs', 'economics']
    })
  ];

  /* ============================== generators ============================== */

  function expand(cfg, g) {
    var keys = Object.keys(cfg.axes);
    var lists = keys.map(function (k) { return cfg.axes[k]; });
    var lens = lists.map(function (a) { return a.length; });
    var total = lens.reduce(function (a, b) { return a * b; }, 1);
    var nkeys = keys.length;
    var out = new Array(total);
    for (var n = 0; n < total; n++) {
      var rem = n, combo = new Array(nkeys), c = {}, slug = cfg.prefix;
      for (var i = nkeys - 1; i >= 0; i--) { combo[i] = lists[i][rem % lens[i]]; rem = (rem / lens[i]) | 0; }
      for (var j = 0; j < nkeys; j++) { c[keys[j]] = combo[j]; slug += '-' + slugify(combo[j]); }
      out[n] = variant(cfg.family, slug, cfg.name(c), cfg.cat, g, combo);
    }
    return out;
  }

  var C = {
    cooling4: 'Cooling: Liquid', coolingAir: 'Cooling: Air', heat: 'Heat Rejection & Water',
    power: 'Power & Transformers', steel: 'Electrical Steel & Magnetics', bop: 'Balance of Plant',
    cable: 'Cables & Conductors', racks: 'Racks & Compute Loads', suppliers: 'Manufacturers & Suppliers',
    standards: 'Standards & Codes', policy: 'Policy & Economics', grid: 'Grid & Siting',
    materials: 'Critical Materials', deploy: 'Deployment Archetypes'
  };
  var CLIMATE = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
  var TX_APP = { gsu: 'Generator step-up', sub: 'Substation', dcyard: 'Datacenter yard' };

  var GEN = [
    /* 1. transformer datasheets: 11 × 10 × 4 × 3 × 2 × 2 = 5,280 */
    { prefix: 'tx', family: 'large-power-transformer', cat: C.power,
      axes: { kv: [13.8, 25, 34.5, 69, 115, 138, 161, 230, 345, 500, 765], mva: [10, 20, 35, 60, 100, 150, 250, 400, 600, 800], cooling: ['ONAN', 'ONAF', 'OFAF', 'ODAF'], app: ['gsu', 'sub', 'dcyard'], phase: ['1', '3'] },
      name: function (c) { return c.mva + ' MVA ' + c.kv + ' kV ' + c.cooling + ' Transformer — ' + TX_APP[c.app] + ', ' + (c.phase === '3' ? 'three-phase' : 'single-phase') + ', ' + c.freq + ' Hz'; },
      specs: function (c) {
        var i = c.phase === '3' ? c.mva * 1000 / (Math.sqrt(3) * c.kv) : c.mva * 1000 / c.kv;
        return [['Voltage class', c.kv + ' kV'], ['Nameplate', c.mva + ' MVA'], ['Cooling class', c.cooling], ['Application', TX_APP[c.app]], ['Phase', c.phase + 'φ'], ['Rated current', round(i, 1) + ' A']];
      },
      metrics: function (c) { return { mva: c.mva, kv: c.kv, cooling: c.cooling, phase: +c.phase }; } },

    /* 2. GOES grade matrix: 6 × 7 × 4 × 6 = 1,008 */
    { prefix: 'goes', family: 'grain-oriented-electrical-steel', cat: C.steel,
      axes: { thk: [0.18, 0.20, 0.23, 0.27, 0.30, 0.35], loss: [0.65, 0.80, 0.95, 1.10, 1.30, 1.50, 1.70], coat: ['C3', 'C4', 'C5', 'C6'], origin: ['japan', 'eu', 'us', 'korea', 'china', 'india'] },
      name: function (c) { return 'GOES ' + c.thk + ' mm · ' + c.loss + ' W/kg · coating ' + c.coat + ' (' + c.origin.toUpperCase() + ' origin archetype)'; },
      specs: function (c) { return [['Nominal thickness', c.thk + ' mm'], ['Specific core loss', c.loss + ' W/kg @ 1.7 T, 50 Hz (archetype)'], ['Coating', c.coat], ['Origin archetype', c.origin.toUpperCase()], ['Use', 'Transformer cores']]; },
      metrics: function (c) { return { thicknessMM: c.thk, lossWkg: c.loss, coating: c.coat }; } },

    /* 3. core builds: 6 × 3 × 3 × 4 = 216 */
    { prefix: 'core', family: 'transformer-core-lamination', cat: C.steel,
      axes: { thk: [0.18, 0.23, 0.27, 0.30, 0.35, 0.65], core: ['wound', 'mitered', 'step-lap'], mat: ['goes', 'noes', 'amorphous'], band: ['<1-mva', '1-10-mva', '10-100-mva', '100+-mva'] },
      name: function (c) { return 'Core build ' + c.core + ' · ' + c.mat.toUpperCase() + ' ' + c.thk + ' mm · ' + c.band; },
      specs: function (c) { return [['Core type', c.core], ['Material', c.mat.toUpperCase()], ['Lamination thickness', c.thk + ' mm'], ['Size band', c.band]]; },
      metrics: function (c) { return { coreType: c.core, material: c.mat, thicknessMM: c.thk }; } },

    /* 4. CDU configurations: 7 × 6 × 3 × 9 × 3 × 3 × 3 = 30,618 */
    { prefix: 'cdu', family: 'cdu', cat: C.cooling4,
      axes: { kw: [300, 500, 750, 1000, 1500, 2000, 2500], rackkw: [30, 60, 100, 132, 150, 250], red: ['N', 'N+1', '2N'], climate: CLIMATE, fluid: ['water', 'pg25', 'dielectric'], loop: ['central', 'distributed', 'in-row'], approach: ['5K', '8K', '12K'] },
      name: function (c) { return c.kw + ' kW CDU · ' + c.rackkw + ' kW racks · ' + c.red + ' · ' + c.climate.toUpperCase() + ' · ' + c.fluid + ' · ' + c.loop + ' · ' + c.approach + ' approach'; },
      specs: function (c) {
        var racks = Math.ceil(c.kw / c.rackkw);
        return [['CDU capacity', c.kw + ' kW'], ['Design rack density', c.rackkw + ' kW/rack'], ['Redundancy', c.red], ['Climate band', c.climate.toUpperCase()], ['Coolant', c.fluid], ['Loop architecture', c.loop], ['Approach ΔT', c.approach], ['Racks supported (archetype)', racks]];
      },
      metrics: function (c) { return { cduKW: c.kw, rackKW: c.rackkw, redundancy: c.red }; } },

    /* 5. rack → cooling mapping: 19 × 6 × 9 × 3 = 3,078 */
    { prefix: 'rackcool', family: 'rack-density-bands', cat: C.racks,
      axes: { rackkw: [10, 20, 30, 40, 50, 60, 80, 100, 120, 132, 150, 180, 200, 250, 300, 400, 600, 800, 1000], sol: ['air-room', 'air-rdhx', 'dlc', 'immersion-1p', 'immersion-2p', 'rdhx-liquid'], climate: CLIMATE, dt: ['5K', '10K', '15K'] },
      name: function (c) { return c.rackkw + ' kW rack → ' + c.sol + ' · ' + c.climate.toUpperCase() + ' · ΔT ' + c.dt; },
      specs: function (c) {
        var flow = round(c.rackkw / (4.187 * parseInt(c.dt)) * 60, 1);
        return [['Rack density', c.rackkw + ' kW'], ['Cooling solution', c.sol], ['Climate band', c.climate.toUpperCase()], ['Design ΔT', c.dt], ['Liquid flow if fully liquid', flow + ' L/min']];
      },
      metrics: function (c) { return { rackKW: c.rackkw, solution: c.sol, dtK: parseInt(c.dt) }; } },

    /* 6. deployment scenarios: 40 × 6 × 3 × 4 × 3 = 8,640 */
    { prefix: 'deploy', family: 'hyperscale-campus', cat: C.deploy,
      axes: { region: 'REGION_SLUGS', mw: [50, 100, 200, 300, 500, 1000], cooling: ['air', 'dlc', 'immersion'], queue: ['queued', 'studied', 'ia-executed', 'energized'], water: ['low', 'medium', 'high'] },
      name: function (c) { return c.mw + ' MW campus · ' + regionLabel(c.region) + ' · ' + c.cooling + ' cooling · queue ' + c.queue + ' · water ' + c.water; },
      specs: function (c) { return [['Region', regionLabel(c.region)], ['IT load', c.mw + ' MW'], ['Cooling archetype', c.cooling], ['Queue stage', c.queue], ['Water stress archetype', c.water], ['Note', ILLUSTRATIVE]]; },
      metrics: function (c) { return { region: c.region, mw: c.mw, cooling: c.cooling }; } },

    /* 7. deployment blueprints: 40 × 4 × 3 × 4 = 1,920 */
    { prefix: 'blueprint', family: 'ai-factory', cat: C.deploy,
      axes: { region: 'REGION_SLUGS', scale: ['edge', 'colo', 'campus', 'gigacampus'], cooling: ['air', 'dlc', 'immersion'], source: ['grid', 'gas', 'nuclear-ppa', 'solar-storage'] },
      name: function (c) { return c.scale + ' blueprint · ' + regionLabel(c.region) + ' · ' + c.cooling + ' · ' + c.source; },
      specs: function (c) { return [['Region', regionLabel(c.region)], ['Scale band', c.scale], ['Cooling archetype', c.cooling], ['Power source archetype', c.source], ['Note', ILLUSTRATIVE]]; },
      metrics: function (c) { return { region: c.region, scale: c.scale, source: c.source }; } },

    /* 8. policy variants: 34 × 16 × 12 = 6,528 */
    { prefix: 'policy', family: 'policy-instruments', cat: C.policy,
      axes: { jur: ['us-federal', 'us-va', 'us-tx', 'us-ca', 'us-or', 'us-wa', 'us-az', 'us-ga', 'us-oh', 'us-ia', 'us-ny', 'us-il', 'us-nc', 'us-nj', 'us-ma', 'us-pa', 'eu', 'de', 'fr', 'nl', 'ie', 'pl', 'se', 'es', 'it', 'uk', 'jp', 'kr', 'cn', 'in', 'sg', 'au', 'ca', 'br'], inst: ['interconnection-queue', 'tariff-incentive', 'tax-credit', 'manufacturing-subsidy', 'steel-tariff', 'water-permit', 'efficiency-standard', 'pue-disclosure', 'land-use-permit', 'grid-study-requirement', 'critical-minerals-export-control', 'procurement-requirement', 'emissions-standard', 'noise-ordinance', 'substation-cost-allocation', 'datacenter-moratorium'], year: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027] },
      name: function (c) { return c.jur.toUpperCase() + ' · ' + c.inst.replace(/-/g, ' ') + ' · ' + c.year; },
      specs: function (c) { return [['Jurisdiction', c.jur.toUpperCase()], ['Instrument', c.inst.replace(/-/g, ' ')], ['Year', String(c.year)], ['Status', 'Archetype only — verify current law']]; },
      metrics: function (c) { return { jurisdiction: c.jur, instrument: c.inst, year: c.year }; } },

    /* 9. supplier presence matrix: 40 × 8 × 8 = 2,560 */
    { prefix: 'supplier', family: 'transformer-supplier-landscape', cat: C.suppliers,
      axes: { who: 'SUPPLIER_SLUGS', region: ['japan', 'south-korea', 'china', 'india', 'usa', 'mexico', 'eu', 'gulf'], cls: ['transformers', 'switchgear', 'cooling-liquid', 'cooling-air', 'cables', 'batteries-ups', 'electrical-steel', 'racks-pdu'] },
      name: function (c) { return supplierLabel(c.who) + ' · ' + c.region.toUpperCase() + ' presence archetype · ' + c.cls; },
      specs: function (c) { return [['Supplier', supplierLabel(c.who)], ['Region archetype', c.region.toUpperCase()], ['Product class', c.cls], ['Note', 'Presence is a scenario archetype, not a claim about the company']]; },
      metrics: function (c) { return { supplier: c.who, region: c.region, productClass: c.cls }; } },

    /* 10. BOM paths: 60 × 6 × 4 = 1,440 */
    { prefix: 'bom', family: 'supply-chain-map', cat: C.deploy,
      axes: { prod: 'BOM_PRODUCT_SLUGS', comp: ['core-steel', 'copper-winding', 'coolant-loop', 'power-module', 'controls', 'enclosure'], opt: ['oem-integrated', 'tier-1', 'single-source', 'regional'] },
      name: function (c) { return 'BOM · ' + bomLabel(c.prod) + ' · ' + c.comp + ' · ' + c.opt; },
      specs: function (c) { return [['Product archetype', bomLabel(c.prod)], ['Component', c.comp], ['Sourcing option', c.opt], ['Note', 'Structural archetype only']]; },
      metrics: function (c) { return { product: c.prod, component: c.comp, option: c.opt }; } },

    /* 11. interconnection queue archetypes: 9 × 6 × 6 × 3 = 972 */
    { prefix: 'queue', family: 'interconnection-queue', cat: C.grid,
      axes: { iso: ['pjm', 'ercot', 'miso', 'caiso', 'spp', 'nyiso', 'iso-ne', 'wecc', 'serc'], mw: [10, 50, 100, 300, 500, 1000], tech: ['gas', 'solar', 'wind', 'storage', 'nuclear', 'datacenter-load'], stage: ['active', 'ia', 'withdrawn'] },
      name: function (c) { return c.iso.toUpperCase() + ' queue · ' + c.mw + ' MW ' + c.tech + ' · ' + c.stage; },
      specs: function (c) { return [['ISO/RTO archetype', c.iso.toUpperCase()], ['Request size', c.mw + ' MW'], ['Technology', c.tech], ['Queue stage', c.stage], ['Note', 'Archetype only — verify live queue data']]; },
      metrics: function (c) { return { iso: c.iso, mw: c.mw, tech: c.tech, stage: c.stage }; } },

    /* 12. material scenarios: 12 × 6 × 10 = 720 */
    { prefix: 'mat', family: 'critical-materials-overview', cat: C.materials,
      axes: { mat: ['copper', 'aluminum', 'electrical-steel', 'amorphous-alloy', 'rare-earth-nd', 'gallium', 'germanium', 'lithium', 'nickel', 'silver', 'polysilicon', 'cobalt'], scen: ['base', 'high', 'low', 'shock', 'supply-crunch', 'efficiency'], year: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034] },
      name: function (c) { return c.mat + ' · ' + c.scen + ' scenario · ' + c.year; },
      specs: function (c) { var s = SCEN[ c.scen ]; return [['Material', c.mat], ['Scenario', c.scen], ['Year', String(c.year)], ['Drift assumption', (s.drift * 100).toFixed(1) + '%/yr'], ['Volatility assumption', (s.vol * 100).toFixed(0) + '%'], ['Note', 'Index path only — not a price forecast']]; },
      metrics: function (c) { return { material: c.mat, scenario: c.scen, year: c.year }; } },

    /* 13. coolant compatibility: 15 × 6 × 3 = 270 */
    { prefix: 'coolant', family: 'dielectric-coolant', cat: C.cooling4,
      axes: { fluid: ['water', 'pg25', 'pg50', 'eg25', 'hfe', 'fc-40', 'pao', 'mineral-oil', 'ester', 'silicone', 'r134a', 'r1234ze', 'r513a', 'ammonia', 'co2'], metal: ['copper', 'aluminum', 'stainless-304', 'brass', 'carbon-steel', 'nickel'], temp: ['cold', 'warm', 'hot'] },
      name: function (c) { return c.fluid.toUpperCase() + ' coolant · ' + c.metal + ' · ' + c.temp + ' band'; },
      specs: function (c) { return [['Fluid', c.fluid.toUpperCase()], ['Contact metal', c.metal], ['Temperature band', c.temp], ['Compatibility', 'Check manufacturer data before any use']]; },
      metrics: function (c) { return { fluid: c.fluid, metal: c.metal }; } },

    /* 14. heat rejection units: 6 × 9 × 3 × 3 = 486 */
    { prefix: 'reject', family: 'dry-cooler', cat: C.heat,
      axes: { kw: [100, 250, 500, 1000, 2000, 5000], climate: CLIMATE, fan: ['ec-axial', 'ac-axial', 'centrifugal'], mode: ['dry', 'adiabatic', 'evaporative'] },
      name: function (c) { return c.kw + ' kW heat rejection · ' + c.climate.toUpperCase() + ' · ' + c.fan + ' · ' + c.mode; },
      specs: function (c) { return [['Heat rejection capacity', c.kw + ' kW'], ['Climate band', c.climate.toUpperCase()], ['Fan type', c.fan], ['Rejection mode', c.mode], ['Water use', c.mode === 'dry' ? 'None (dry)' : c.mode]]; },
      metrics: function (c) { return { kw: c.kw, climate: c.climate, mode: c.mode }; } },

    /* 15. UPS/BESS variants: 5 × 6 × 5 × 4 = 600 */
    { prefix: 'ups', family: 'ups-double-conversion', cat: C.bop,
      axes: { topo: ['sts', 'ups-double-conversion', 'ups-line-interactive', 'flywheel', 'bess'], kw: [100, 250, 500, 1000, 2000, 4000], chem: ['vrla', 'lfp', 'nmc', 'flywheel', 'supercap'], min: [5, 10, 15, 30] },
      name: function (c) { return c.topo + ' · ' + c.kw + ' kW · ' + c.chem + ' · ' + c.min + ' min'; },
      specs: function (c) { return [['Topology', c.topo], ['Capacity', c.kw + ' kW'], ['Storage chemistry', c.chem], ['Runtime', c.min + ' min']]; },
      metrics: function (c) { return { topology: c.topo, kw: c.kw, chemistry: c.chem, minutes: c.min }; } },

    /* 16. cable ampacity variants: 2 × 14 × 3 × 4 = 336 */
    { prefix: 'cable', family: 'mv-power-cable', cat: C.cable,
      axes: { cond: ['copper', 'aluminum'], size: [1, 2, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 240], ins: ['xlpe', 'epr', 'pvc'], install: ['tray', 'conduit', 'buried', 'busway'] },
      name: function (c) { return c.cond + ' cable ' + c.size + ' mm² · ' + c.ins + ' · ' + c.install; },
      specs: function (c) {
        var base = { copper: 5.5, aluminum: 3.5 }[c.cond] * c.size;
        var k = { xlpe: 1.0, epr: 0.95, pvc: 0.8 }[c.ins] * { tray: 1.0, conduit: 0.85, buried: 0.9, busway: 1.1 }[c.install];
        return [['Conductor', c.cond], ['Cross-section', c.size + ' mm²'], ['Insulation', c.ins.toUpperCase()], ['Installation', c.install], ['Ampacity (rough archetype)', Math.round(base * k) + ' A']];
      },
      metrics: function (c) { return { conductor: c.cond, sizeMM2: c.size, insulation: c.ins, install: c.install }; } },

    /* 17. equipment datasheet variants: 15 × 8 × 3 × 5 = 1,800 */
    { prefix: 'sheet', family: 'equipment-datasheets', cat: C.standards,
      axes: { eq: ['lpt', 'mpt', 'distribution-tx', 'dry-tx', 'gis', 'ais', 'vcb', 'busway', 'ups', 'crah', 'chiller', 'cdu', 'cold-plate', 'dry-cooler', 'pdu'], spec: ['rating', 'losses', 'impedance', 'temperature-rise', 'protection', 'efficiency', 'noise', 'cooling'], ed: ['2020', '2023', '2026'], region: ['us', 'eu', 'asia', 'india', 'gulf'] },
      name: function (c) { return c.eq + ' datasheet · ' + c.spec + ' · edition ' + c.ed + ' · ' + c.region; },
      specs: function (c) { return [['Equipment', c.eq], ['Spec block', c.spec], ['Standard edition', c.ed], ['Region', c.region.toUpperCase()], ['Note', 'Model variant — not a real datasheet']]; },
      metrics: function (c) { return { equipment: c.eq, spec: c.spec, edition: c.ed }; } },

    /* 18. standard clause variants: 20 × 10 × 3 = 600 */
    { prefix: 'clause', family: 'standards-overview', cat: C.standards,
      axes: { std: ['ieee-c57-12', 'ieee-c57-90', 'ieee-c57-91', 'ieee-519', 'iec-60076-1', 'iec-60076-7', 'iec-60076-10', 'iec-60909', 'iec-61439', 'iec-62040', 'ul-1561', 'ul-9540', 'nfpa-70-450', 'nfpa-70-700', 'nfpa-70-706', 'ashrae-guideline-1', 'ocp-liquid', 'ocp-immersion', 'iso-3746', 'ieee-1547'], area: ['rating', 'losses', 'impedance', 'thermal', 'dielectric', 'protection', 'safety', 'cooling', 'efficiency', 'interconnection'], ed: ['legacy', 'current', 'draft'] },
      name: function (c) { return c.std.toUpperCase() + ' · ' + c.area + ' · ' + c.ed; },
      specs: function (c) { return [['Standard', c.std.toUpperCase()], ['Clause area', c.area], ['Edition archetype', c.ed], ['Note', 'Archetype only — cite the real revision']]; },
      metrics: function (c) { return { standard: c.std, area: c.area }; } },

    /* 19. substation configurations: 8 × 6 × 5 × 2 = 480 */
    { prefix: 'substn', family: 'substation-configurations', cat: C.power,
      axes: { kv: [69, 115, 138, 161, 230, 345, 500, 765], mva: [50, 100, 200, 400, 600, 800], bay: ['single-bus', 'main-transfer', 'ring', 'breaker-half', 'double-bus'], red: ['n-1', 'n-2'] },
      name: function (c) { return c.kv + ' kV substation · ' + c.mva + ' MVA · ' + c.bay + ' · ' + c.red; },
      specs: function (c) { return [['Voltage', c.kv + ' kV'], ['Transformer bank', c.mva + ' MVA'], ['Bus arrangement', c.bay], ['Reliability target', c.red]]; },
      metrics: function (c) { return { kv: c.kv, mva: c.mva, bay: c.bay }; } },

    /* 20. water treatment trains: 5 × 6 × 4 × 5 = 600 */
    { prefix: 'water', family: 'water-treatment-train', cat: C.heat,
      axes: { src: ['municipal', 'reclaimed', 'groundwater', 'surface', 'seawater'], treat: ['filtration', 'softening', 'ro', 'softening-ro', 'biocide', 'ro-biocide'], mode: ['tower', 'adiabatic', 'dry-hybrid', 'immersion-hx'], cycles: [3, 4, 5, 6, 8] },
      name: function (c) { return c.src + ' water · ' + c.treat + ' · ' + c.mode + ' · ' + c.cycles + ' cycles'; },
      specs: function (c) { return [['Water source', c.src], ['Treatment', c.treat], ['Cooling mode', c.mode], ['Cycles of concentration', String(c.cycles)]]; },
      metrics: function (c) { return { source: c.src, treatment: c.treat, coolingMode: c.mode, cycles: c.cycles }; } },

    /* 21. grid upgrade archetypes: 9 × 6 × 6 × 5 = 1,620 */
    { prefix: 'upgrade', family: 'grid-interconnection-upgrades', cat: C.grid,
      axes: { iso: ['pjm', 'ercot', 'miso', 'caiso', 'spp', 'nyiso', 'iso-ne', 'wecc', 'serc'], type: ['new-substation', 'reconductor', 'transformer-replace', 'series-capacitor', 'line-upgrade', 'protection'], mw: [50, 100, 200, 500, 1000, 2000], year: [2024, 2025, 2026, 2027, 2028] },
      name: function (c) { return c.iso.toUpperCase() + ' upgrade · ' + c.type + ' · ' + c.mw + ' MW · ' + c.year; },
      specs: function (c) { return [['ISO/RTO archetype', c.iso.toUpperCase()], ['Upgrade type', c.type], ['Size', c.mw + ' MW'], ['Study year', String(c.year)], ['Note', 'Archetype only']]; },
      metrics: function (c) { return { iso: c.iso, upgrade: c.type, mw: c.mw, year: c.year }; } },

    /* 22. substitution score sheets: 12 × 6 × 4 × 5 = 1,440 */
    { prefix: 'subst', family: 'substitution-analysis', cat: C.deploy,
      axes: { comp: ['cooling', 'transformer', 'core-material', 'conductor', 'ups', 'backup', 'heat-rejection', 'rack-density', 'cdu-loop', 'pump', 'qd', 'fluid'], alt: ['opt-a', 'opt-b', 'opt-c', 'opt-d', 'opt-e', 'opt-f'], scen: ['balanced', 'capex-first', 'efficiency-first', 'water-first'], profile: ['p1', 'p2', 'p3', 'p4', 'p5'] },
      name: function (c) { return 'Substitution sheet · ' + c.comp + ' · ' + c.alt + ' · ' + c.scen + ' · ' + c.profile; },
      specs: function (c) { return [['Component family', c.comp], ['Alternative', c.alt], ['Scenario', c.scen], ['Weight profile', c.profile], ['Note', 'Score sheet archetype']]; },
      metrics: function (c) { return { component: c.comp, alternative: c.alt, scenario: c.scen }; } },

    /* 23. site score sheets: 40 × 6 × 3 × 5 = 3,600 */
    { prefix: 'sitescore', family: 'site-selection', cat: C.deploy,
      axes: { region: 'REGION_SLUGS', mw: [50, 100, 200, 300, 500, 1000], cooling: ['air', 'dlc', 'immersion'], profile: ['balanced', 'power-first', 'water-first', 'policy-first', 'cost-first'] },
      name: function (c) { return 'Site score · ' + regionLabel(c.region) + ' · ' + c.mw + ' MW · ' + c.cooling + ' · ' + c.profile; },
      specs: function (c) { return [['Region', regionLabel(c.region)], ['Scale', c.mw + ' MW'], ['Cooling', c.cooling], ['Weight profile', c.profile], ['Note', ILLUSTRATIVE]]; },
      metrics: function (c) { return { region: c.region, mw: c.mw, cooling: c.cooling }; } },

    /* 24. transformer TCO sheets: 10 × 8 × 6 × 5 × 3 = 7,200 */
    { prefix: 'tco', family: 'transformer-tco', cat: C.power,
      axes: { mva: [10, 20, 35, 60, 100, 150, 250, 400, 600, 800], lf: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], price: [30, 40, 50, 60, 80, 100], grade: ['a', 'b', 'c', 'd', 'e'], years: [10, 20, 30] },
      name: function (c) { return 'TCO · ' + c.mva + ' MVA · LF ' + c.lf + ' · $' + c.price + '/MWh · loss grade ' + c.grade + ' · ' + c.years + ' yr'; },
      specs: function (c) { return [['Nameplate', c.mva + ' MVA'], ['Load factor', String(c.lf)], ['Energy price', '$' + c.price + '/MWh (archetype)'], ['Loss grade', c.grade], ['Evaluation period', c.years + ' yr'], ['Note', 'Model variant']]; },
      metrics: function (c) { return { mva: c.mva, loadFactor: c.lf, price: c.price, grade: c.grade, years: c.years }; } },

    /* 25. fleet aging: 8 × 10 × 4 = 320 */
    { prefix: 'fleet', family: 'transformer-fleet-aging', cat: C.power,
      axes: { age: [10, 20, 30, 40, 50, 60, 70, 80], mva: [10, 20, 35, 60, 100, 150, 250, 400, 600, 800], duty: ['light', 'normal', 'heavy', 'overload'] },
      name: function (c) { return 'Fleet unit · ' + c.age + ' yr · ' + c.mva + ' MVA · ' + c.duty + ' duty'; },
      specs: function (c) { return [['Age', c.age + ' yr'], ['Nameplate', c.mva + ' MVA'], ['Duty archetype', c.duty], ['Note', 'Archetype only']]; },
      metrics: function (c) { return { ageYears: c.age, mva: c.mva, duty: c.duty }; } },

    /* 26. cold plate variants: 5 × 6 × 4 × 3 = 360 */
    { prefix: 'plate', family: 'cold-plate', cat: C.cooling4,
      axes: { channel: ['microchannel', 'pin-fin', 'skived', 'mesh', 'jet'], flow: [0.5, 1, 1.5, 2, 3, 4], fluid: ['water', 'pg25', 'dielectric', 'two-phase'], body: ['copper', 'aluminum', 'nickel-plated'] },
      name: function (c) { return c.channel + ' cold plate · ' + c.flow + ' L/min · ' + c.fluid + ' · ' + c.body; },
      specs: function (c) { return [['Channel type', c.channel], ['Flow', c.flow + ' L/min'], ['Fluid', c.fluid], ['Body material', c.body]]; },
      metrics: function (c) { return { channel: c.channel, flowLpm: c.flow, fluid: c.fluid }; } },

    /* 27. rack PDU variants: 4 × 10 × 3 × 3 = 360 */
    { prefix: 'pdu', family: 'rack-pdu', cat: C.bop,
      axes: { type: ['basic', 'metered', 'switched', 'outlet-metered'], rackkw: [10, 20, 30, 40, 60, 80, 100, 132, 150, 200], red: ['single', 'a-b', '2n'], plug: ['c13-c19', 'c19', 'dc-400v'] },
      name: function (c) { return c.type + ' PDU · ' + c.rackkw + ' kW · ' + c.red + ' · ' + c.plug; },
      specs: function (c) { return [['PDU type', c.type], ['Rack density', c.rackkw + ' kW'], ['Feed redundancy', c.red], ['Plug standard', c.plug]]; },
      metrics: function (c) { return { type: c.type, rackKW: c.rackkw, redundancy: c.red }; } },

    /* 28. grid services tariffs: 9 × 8 × 8 = 576 */
    { prefix: 'tariff', family: 'grid-services-tariffs', cat: C.grid,
      axes: { iso: ['pjm', 'ercot', 'miso', 'caiso', 'spp', 'nyiso', 'iso-ne', 'wecc', 'serc'], svc: ['energy', 'capacity', 'demand', 'transmission', 'ancillary', 'reactive', 'reserve', 'black-start'], year: [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] },
      name: function (c) { return c.iso.toUpperCase() + ' tariff · ' + c.svc + ' · ' + c.year; },
      specs: function (c) { return [['ISO/RTO', c.iso.toUpperCase()], ['Service component', c.svc], ['Year', String(c.year)], ['Note', 'Archetype only — verify tariff']]; },
      metrics: function (c) { return { iso: c.iso, service: c.svc, year: c.year }; } },

    /* 29. cooling tower variants: 5 × 9 × 3 × 4 = 540 */
    { prefix: 'tower', family: 'cooling-tower', cat: C.heat,
      axes: { kw: [250, 500, 1000, 2000, 5000], climate: CLIMATE, fan: ['axial', 'centrifugal', 'ec'], fill: ['film', 'splash', 'hybrid', 'closed-circuit'] },
      name: function (c) { return c.kw + ' kW tower · ' + c.climate.toUpperCase() + ' · ' + c.fan + ' fan · ' + c.fill + ' fill'; },
      specs: function (c) { return [['Heat rejection', c.kw + ' kW'], ['Climate band', c.climate.toUpperCase()], ['Fan type', c.fan], ['Fill type', c.fill]]; },
      metrics: function (c) { return { kw: c.kw, climate: c.climate, fill: c.fill }; } }
  ];

  /* ---- axes needing external lists ---- */
  var REGION_ARCHETYPES = {
    'us-hyperscale': { label: 'US hyperscale hub (mid-Atlantic)', power: 3, water: 5, climate: 6, policy: 7, cost: 6, queueYears: 5, maxMW: 1200 },
    'us-sunbelt': { label: 'US Sun Belt metro', power: 4, water: 3, climate: 5, policy: 7, cost: 7, queueYears: 3, maxMW: 900 },
    'eu-flap': { label: 'EU FLAP-D metro', power: 3, water: 6, climate: 6, policy: 5, cost: 4, queueYears: 5, maxMW: 600 },
    'nordics': { label: 'Nordics', power: 8, water: 9, climate: 10, policy: 6, cost: 5, queueYears: 2, maxMW: 800 },
    'canada': { label: 'Canada', power: 7, water: 9, climate: 9, policy: 6, cost: 6, queueYears: 2, maxMW: 700 },
    'latam': { label: 'Latin America metro', power: 4, water: 6, climate: 5, policy: 5, cost: 8, queueYears: 3, maxMW: 500 },
    'gulf': { label: 'Gulf metro', power: 5, water: 1, climate: 2, policy: 8, cost: 7, queueYears: 2, maxMW: 600 },
    'india': { label: 'India metro', power: 4, water: 2, climate: 4, policy: 6, cost: 9, queueYears: 3, maxMW: 500 },
    'se-asia': { label: 'Southeast Asia metro', power: 4, water: 3, climate: 3, policy: 6, cost: 7, queueYears: 2, maxMW: 500 },
    'china': { label: 'China tier-1 metro', power: 6, water: 4, climate: 5, policy: 4, cost: 8, queueYears: 1, maxMW: 900 },
    'jp-kr': { label: 'Japan / Korea metro', power: 4, water: 6, climate: 6, policy: 5, cost: 4, queueYears: 3, maxMW: 500 },
    'australia': { label: 'Australia metro', power: 5, water: 3, climate: 7, policy: 6, cost: 6, queueYears: 3, maxMW: 600 }
  };
  var REGION_LIST = [
    ['ashburn-va', 'Northern Virginia (Ashburn)', 'us-hyperscale'], ['charlotte-nc', 'Charlotte, NC', 'us-hyperscale'],
    ['dallas-tx', 'Dallas–Fort Worth, TX', 'us-sunbelt'], ['phoenix-az', 'Phoenix, AZ', 'us-sunbelt'],
    ['atlanta-ga', 'Atlanta, GA', 'us-sunbelt'], ['columbus-oh', 'Columbus, OH', 'us-hyperscale'],
    ['chicago-il', 'Chicago, IL', 'us-hyperscale'], ['santa-clara-ca', 'Santa Clara, CA', 'us-hyperscale'],
    ['hillsboro-or', 'Hillsboro, OR', 'us-hyperscale'], ['quincy-wa', 'Quincy, WA', 'us-hyperscale'],
    ['council-bluffs-ia', 'Council Bluffs, IA', 'us-hyperscale'], ['salt-lake-ut', 'Salt Lake City, UT', 'us-sunbelt'],
    ['frankfurt-de', 'Frankfurt, DE', 'eu-flap'], ['amsterdam-nl', 'Amsterdam, NL', 'eu-flap'],
    ['dublin-ie', 'Dublin, IE', 'eu-flap'], ['london-uk', 'London, UK', 'eu-flap'],
    ['paris-fr', 'Paris, FR', 'eu-flap'], ['madrid-es', 'Madrid, ES', 'eu-flap'],
    ['milan-it', 'Milan, IT', 'eu-flap'], ['warsaw-pl', 'Warsaw, PL', 'eu-flap'],
    ['stockholm-se', 'Stockholm, SE', 'nordics'], ['oslo-no', 'Oslo, NO', 'nordics'],
    ['helsinki-fi', 'Helsinki, FI', 'nordics'], ['toronto-ca', 'Toronto, CA', 'canada'],
    ['sao-paulo-br', 'São Paulo, BR', 'latam'], ['monterrey-mx', 'Monterrey, MX', 'latam'],
    ['dubai-ae', 'Dubai, AE', 'gulf'], ['riyadh-sa', 'Riyadh, SA', 'gulf'],
    ['mumbai-in', 'Mumbai, IN', 'india'], ['hyderabad-in', 'Hyderabad, IN', 'india'],
    ['chennai-in', 'Chennai, IN', 'india'], ['singapore-sg', 'Singapore, SG', 'se-asia'],
    ['jakarta-id', 'Jakarta, ID', 'se-asia'], ['johor-my', 'Johor, MY', 'se-asia'],
    ['shanghai-cn', 'Shanghai, CN', 'china'], ['beijing-cn', 'Beijing, CN', 'china'],
    ['tokyo-jp', 'Tokyo, JP', 'jp-kr'], ['seoul-kr', 'Seoul, KR', 'jp-kr'],
    ['sydney-au', 'Sydney, AU', 'australia'], ['melbourne-au', 'Melbourne, AU', 'australia']
  ];
  var REGION_SLUGS = REGION_LIST.map(function (r) { return r[0]; });
  var REGION_BY_SLUG = {};
  REGION_LIST.forEach(function (r) {
    var a = REGION_ARCHETYPES[r[2]];
    REGION_BY_SLUG[r[0]] = { id: r[0], name: r[1], archetype: r[2], archetypeLabel: a.label, power: a.power, water: a.water, climate: a.climate, policy: a.policy, cost: a.cost, queueYears: a.queueYears, maxMW: a.maxMW };
  });
  function regionLabel(slug) { return REGION_BY_SLUG[slug] ? REGION_BY_SLUG[slug].name : slug; }

  var SUPPLIERS = [
    ['abb', 'ABB'], ['siemens-energy', 'Siemens Energy'], ['hitachi-energy', 'Hitachi Energy'], ['ge-vernova', 'GE Vernova'],
    ['hyundai-electric', 'Hyundai Electric'], ['mitsubishi-electric', 'Mitsubishi Electric'], ['toshiba', 'Toshiba'],
    ['prolec', 'Prolec'], ['virginia-transformer', 'Virginia Transformer'], ['delta-star', 'Delta Star'], ['tbea', 'TBEA'],
    ['eaton', 'Eaton'], ['schneider-electric', 'Schneider Electric'], ['hubbell', 'Hubbell'], ['s-and-c-electric', 'S&C Electric'],
    ['powell-industries', 'Powell Industries'], ['legrand', 'Legrand'],
    ['vertiv', 'Vertiv'], ['nvent', 'nVent'], ['boyd', 'Boyd'], ['coolit', 'CoolIT Systems'], ['motivair', 'Motivair'],
    ['danfoss', 'Danfoss'], ['munters', 'Munters'], ['spx-cooling', 'SPX Cooling Tech'], ['johnson-controls', 'Johnson Controls'],
    ['trane', 'Trane'], ['carrier', 'Carrier'], ['stulz', 'STULZ'], ['rittal', 'Rittal'], ['delta-electronics', 'Delta Electronics'],
    ['nvidia', 'NVIDIA'], ['amd', 'AMD'], ['broadcom', 'Broadcom'], ['marvell', 'Marvell'], ['intel', 'Intel'],
    ['micron', 'Micron'], ['sk-hynix', 'SK hynix'], ['samsung-electronics', 'Samsung Electronics'], ['tsmc', 'TSMC']
  ];
  var SUPPLIER_SLUGS = SUPPLIERS.map(function (s) { return s[0]; });
  var SUPPLIER_NAME = {}; SUPPLIERS.forEach(function (s) { SUPPLIER_NAME[s[0]] = s[1]; });
  function supplierLabel(slug) { return SUPPLIER_NAME[slug] || slug; }

  var BOM_PRODUCTS = [
    ['ai-rack', 'AI accelerator rack'], ['hpc-rack', 'HPC rack'], ['storage-rack', 'Storage rack'],
    ['lpt-500', '500 MVA large power transformer'], ['lpt-100', '100 MVA power transformer'],
    ['dist-tx', 'Distribution transformer'], ['dry-tx', 'Dry-type transformer'],
    ['gis-bay', 'GIS bay'], ['ais-yard', 'AIS yard'], ['mv-switchgear', 'MV switchgear'],
    ['ups-1mw', '1 MW UPS'], ['bess-10mwh', '10 MWh battery storage'], ['genset-2mw', '2 MW generator set'],
    ['cdu-1mw', '1 MW CDU'], ['cdu-2mw', '2 MW CDU'], ['cold-plate-gpu', 'GPU cold plate'],
    ['manifold-row', 'Row manifold'], ['qd-pair', 'Quick-disconnect pair'],
    ['immersion-tank', 'Immersion tank'], ['dry-cooler-2mw', '2 MW dry cooler'], ['cooling-tower-cell', 'Cooling tower cell'],
    ['chiller-2mw', '2 MW chiller'], ['crah-500kw', '500 kW CRAH'], ['rdhx-rack', 'Rear-door heat exchanger'],
    ['pdu-3ph', '3-phase rack PDU'], ['busway-run', 'Busway run'], ['mv-cable-run', 'MV cable run'],
    ['substation-230', '230 kV substation'], ['substation-345', '345 kV substation'],
    ['goes-coil', 'GOES core coil'], ['amorphous-core', 'Amorphous core'], ['hvdc-terminal', 'HVDC terminal'],
    ['sst-module', 'SST module'], ['gpu-server', 'GPU server'], ['cpu-server', 'CPU server'],
    ['hbm-stack', 'HBM stack'], ['cowos-line', 'Advanced packaging line'], ['optic-800g', '800G optical module'],
    ['nic-400g', '400G NIC'], ['psu-shelf', 'Power shelf'], ['bbu-shelf', 'BBU shelf'],
    ['solar-pp', 'Solar plant'], ['wind-pp', 'Wind plant'], ['gas-ct', 'Gas turbine'], ['smr', 'Small modular reactor'],
    ['grid-tie', 'Grid tie substation'], ['interconnect-line', 'Interconnection line'],
    ['water-train', 'Water treatment train'], ['water-tank', 'Water storage tank'],
    ['fire-suppression', 'Fire suppression system'], ['leak-detection', 'Leak detection system'],
    ['dcim-software', 'DCIM software'], ['bms', 'Building management system'],
    ['fiber-backbone', 'Fiber backbone'], ['landing-station', 'Subsea landing station'],
    ['edge-cabinet', 'Edge cabinet'], ['colo-cage', 'Colo cage'], ['campus-shell', 'Campus shell'],
    ['battery-recycling', 'Battery recycling line'], ['recycling-line', 'Steel recycling line']
  ];
  var BOM_SLUGS = BOM_PRODUCTS.map(function (p) { return p[0]; });
  var BOM_NAME = {}; BOM_PRODUCTS.forEach(function (p) { BOM_NAME[p[0]] = p[1]; });
  function bomLabel(slug) { return BOM_NAME[slug] || slug; }

  var SCEN = {
    base: { drift: 0.02, vol: 0.10 }, high: { drift: 0.08, vol: 0.15 }, low: { drift: -0.03, vol: 0.12 },
    shock: { drift: 0.15, vol: 0.35 }, 'supply-crunch': { drift: 0.25, vol: 0.30 }, efficiency: { drift: -0.01, vol: 0.08 }
  };

  /* ============================== catalog assembly ============================== */

  var _catalog = null;
  var _bySlug = null;

  function resolvedAxes(cfg) {
    var axes = {};
    Object.keys(cfg.axes).forEach(function (k) {
      var v = cfg.axes[k];
      if (v === 'REGION_SLUGS') axes[k] = REGION_SLUGS;
      else if (v === 'SUPPLIER_SLUGS') axes[k] = SUPPLIER_SLUGS;
      else if (v === 'BOM_PRODUCT_SLUGS') axes[k] = BOM_SLUGS;
      else axes[k] = v;
    });
    var ex = EXTRA[cfg.prefix] || {};
    Object.keys(ex).forEach(function (k) { axes[k] = ex[k].values; });
    return axes;
  }

  function generateCatalog() {
    var out = [];
    CORE.forEach(function (c) {
      var e = {};
      for (var k in c) e[k] = c[k];
      e.variant = false; e.core = true;
      out.push(e);
    });
    GEN.forEach(function (cfg, g) {
      expand({ prefix: cfg.prefix, family: cfg.family, cat: cfg.cat, axes: resolvedAxes(cfg), name: cfg.name, specs: cfg.specs, metrics: cfg.metrics }, g)
        .forEach(function (e) { out.push(e); });
    });
    return out;
  }

  function catalog() { if (!_catalog) _catalog = generateCatalog(); return _catalog; }

  // Entry counts without materializing the catalog (for the home page).
  function catalogStats() {
    var perCat = {}, total = CORE.length;
    CATEGORIES.forEach(function (c) { perCat[c] = 0; });
    CORE.forEach(function (e) { perCat[e.cat] = (perCat[e.cat] || 0) + 1; });
    GEN.forEach(function (cfg) {
      var axes = resolvedAxes(cfg), n = 1;
      Object.keys(axes).forEach(function (k) { n *= axes[k].length; });
      total += n;
      perCat[cfg.cat] = (perCat[cfg.cat] || 0) + n;
    });
    return { total: total, perCategory: perCat };
  }
  function totalCount() { return catalogStats().total; }

  function bySlug() {
    if (_bySlug) return _bySlug;
    _bySlug = {};
    catalog().forEach(function (e) { _bySlug[e.slug] = e; });
    return _bySlug;
  }

  // Resolve an entry for rendering: variants rebuild their specs and inherit
  // family lead/how/sources from the template article.
  function resolveEntry(slug) {
    var map = bySlug();
    var e = map[slug];
    if (!e) return null;
    if (!e.variant) return e;
    var f = map[e.familySlug] || {};
    var cfg = GEN[e.g];
    var c = comboToObject(cfg, e.combo);
    return {
      slug: e.slug, name: e.name, cat: e.cat, summary: e.name,
      lead: (f.lead || '') + ' This entry is a parametric model variant: ' + HONESTY,
      how: f.how || '',
      specs: (f.specs || []).concat(cfg.specs ? cfg.specs(c) : []).concat(extraSpecs(cfg.prefix, c)),
      tags: (f.tags || []).concat(['model-variant']),
      sources: f.sources || [], variant: true,
      familySlug: e.familySlug, familyName: f.name || e.familySlug,
      honesty: HONESTY, metrics: cfg.metrics ? cfg.metrics(c) : {}
    };
  }

  function search(q, limit) {
    var query = String(q || '').toLowerCase().trim();
    if (!query) return [];
    var terms = query.split(/\s+/), out = [], cap = limit || 50;
    var cat = catalog();
    for (var i = 0; i < cat.length && out.length < cap; i++) {
      var e = cat[i];
      var hay = (e.slug + ' ' + e.name + ' ' + e.cat + ' ' + (e.familySlug || '') + ' ' +
        (e.combo ? e.combo.join(' ') : '') + ' ' +
        (e.variant ? '' : (e.tags || []).join(' ') + ' ' + (e.specs || []).map(function (s) { return s[0] + ' ' + s[1]; }).join(' '))).toLowerCase();
      var ok = true;
      for (var j = 0; j < terms.length; j++) if (hay.indexOf(terms[j]) < 0) { ok = false; break; }
      if (ok) out.push(e);
    }
    return out;
  }

  /* ============================== studio datasets ============================== */

  var SUPPLY_CHAINS = [
    {
      id: 'ai-rack', name: 'AI rack (liquid-cooled)', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'goes', label: 'GOES coil steel', tier: 1, leadWeeks: 45, suppliers: 4, regionShare: 0.6 },
        { id: 'copper', label: 'Copper conductor', tier: 1, leadWeeks: 12, suppliers: 8, regionShare: 0.4 },
        { id: 'silicon', label: 'Advanced silicon', tier: 1, leadWeeks: 30, suppliers: 3, regionShare: 0.9 },
        { id: 'hbm', label: 'HBM memory', tier: 1, leadWeeks: 20, suppliers: 3, regionShare: 0.85 },
        { id: 'core-build', label: 'Core lamination & build', tier: 2, leadWeeks: 10, suppliers: 6, regionShare: 0.5 },
        { id: 'winding', label: 'Winding & assembly', tier: 2, leadWeeks: 8, suppliers: 8, regionShare: 0.4 },
        { id: 'packaging', label: 'Advanced packaging', tier: 2, leadWeeks: 18, suppliers: 2, regionShare: 0.8 },
        { id: 'lpt', label: 'Large power transformer', tier: 3, leadWeeks: 60, suppliers: 5, regionShare: 0.5 },
        { id: 'switchgear', label: 'MV/HV switchgear', tier: 3, leadWeeks: 30, suppliers: 6, regionShare: 0.45 },
        { id: 'gpu-module', label: 'GPU module', tier: 3, leadWeeks: 10, suppliers: 3, regionShare: 0.7 },
        { id: 'cold-plate', label: 'Cold plate', tier: 3, leadWeeks: 10, suppliers: 4, regionShare: 0.5 },
        { id: 'cdu', label: 'CDU', tier: 3, leadWeeks: 14, suppliers: 5, regionShare: 0.45 },
        { id: 'server', label: 'Server integration', tier: 4, leadWeeks: 8, suppliers: 6, regionShare: 0.5 },
        { id: 'rack', label: 'Rack integration', tier: 4, leadWeeks: 6, suppliers: 5, regionShare: 0.4 },
        { id: 'substation', label: 'Campus substation', tier: 4, leadWeeks: 40, suppliers: 6, regionShare: 0.45 },
        { id: 'factory', label: 'AI factory energized', tier: 5, leadWeeks: 0, suppliers: 99, regionShare: 0 }
      ],
      edges: [['goes', 'core-build'], ['core-build', 'lpt'], ['copper', 'winding'], ['winding', 'lpt'],
        ['silicon', 'packaging'], ['hbm', 'packaging'], ['packaging', 'gpu-module'], ['gpu-module', 'server'],
        ['cold-plate', 'server'], ['server', 'rack'], ['lpt', 'substation'], ['switchgear', 'substation'],
        ['cdu', 'factory'], ['rack', 'factory'], ['substation', 'factory']]
    },
    {
      id: 'lpt', name: 'Large power transformer', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'goes', label: 'GOES mill', tier: 1, leadWeeks: 45, suppliers: 4, regionShare: 0.6 },
        { id: 'insulation', label: 'Insulation paper & board', tier: 1, leadWeeks: 16, suppliers: 5, regionShare: 0.5 },
        { id: 'copper-w', label: 'Winding copper', tier: 1, leadWeeks: 14, suppliers: 7, regionShare: 0.4 },
        { id: 'tank', label: 'Tank & fabrication', tier: 2, leadWeeks: 18, suppliers: 6, regionShare: 0.4 },
        { id: 'core', label: 'Core building', tier: 2, leadWeeks: 12, suppliers: 5, regionShare: 0.5 },
        { id: 'winding', label: 'Coil winding', tier: 2, leadWeeks: 16, suppliers: 5, regionShare: 0.45 },
        { id: 'assembly', label: 'Assembly & oil fill', tier: 3, leadWeeks: 10, suppliers: 5, regionShare: 0.45 },
        { id: 'test', label: 'Factory test', tier: 3, leadWeeks: 6, suppliers: 8, regionShare: 0.4 },
        { id: 'transport', label: 'Heavy transport', tier: 4, leadWeeks: 8, suppliers: 4, regionShare: 0.3 },
        { id: 'substation', label: 'Substation installed', tier: 5, leadWeeks: 24, suppliers: 6, regionShare: 0.45 }
      ],
      edges: [['goes', 'core'], ['insulation', 'assembly'], ['copper-w', 'winding'], ['core', 'assembly'],
        ['winding', 'assembly'], ['tank', 'assembly'], ['assembly', 'test'], ['test', 'transport'], ['transport', 'substation']]
    },
    {
      id: 'cdu', name: 'CDU (1 MW class)', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'copper', label: 'Copper', tier: 1, leadWeeks: 12, suppliers: 8, regionShare: 0.4 },
        { id: 'stainless', label: 'Stainless steel', tier: 1, leadWeeks: 10, suppliers: 7, regionShare: 0.4 },
        { id: 'pump', label: 'Pump', tier: 2, leadWeeks: 12, suppliers: 5, regionShare: 0.4 },
        { id: 'hx', label: 'Plate heat exchanger', tier: 2, leadWeeks: 10, suppliers: 5, regionShare: 0.45 },
        { id: 'controls', label: 'Controls & sensors', tier: 2, leadWeeks: 8, suppliers: 6, regionShare: 0.5 },
        { id: 'qd', label: 'Quick disconnects', tier: 3, leadWeeks: 6, suppliers: 3, regionShare: 0.6 },
        { id: 'cdu-assembly', label: 'CDU assembly', tier: 3, leadWeeks: 8, suppliers: 5, regionShare: 0.45 },
        { id: 'test', label: 'Factory test', tier: 4, leadWeeks: 3, suppliers: 8, regionShare: 0.4 },
        { id: 'row', label: 'Rack row commissioned', tier: 5, leadWeeks: 4, suppliers: 6, regionShare: 0.4 }
      ],
      edges: [['copper', 'hx'], ['stainless', 'hx'], ['pump', 'cdu-assembly'], ['hx', 'cdu-assembly'],
        ['controls', 'cdu-assembly'], ['qd', 'cdu-assembly'], ['cdu-assembly', 'test'], ['test', 'row']]
    },
    {
      id: 'goes', name: 'GOES to transformer core', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'iron', label: 'Iron ore / scrap', tier: 1, leadWeeks: 8, suppliers: 10, regionShare: 0.3 },
        { id: 'steelmaking', label: 'Steelmaking', tier: 2, leadWeeks: 10, suppliers: 6, regionShare: 0.4 },
        { id: 'hot-roll', label: 'Hot rolling', tier: 2, leadWeeks: 6, suppliers: 5, regionShare: 0.5 },
        { id: 'cold-roll', label: 'Cold rolling', tier: 3, leadWeeks: 8, suppliers: 4, regionShare: 0.6 },
        { id: 'anneal', label: 'Decarburizing anneal', tier: 3, leadWeeks: 6, suppliers: 4, regionShare: 0.6 },
        { id: 'coating', label: 'Insulation coating', tier: 4, leadWeeks: 4, suppliers: 4, regionShare: 0.6 },
        { id: 'slitting', label: 'Slitting', tier: 4, leadWeeks: 3, suppliers: 6, regionShare: 0.5 },
        { id: 'lamination', label: 'Lamination cut', tier: 5, leadWeeks: 4, suppliers: 6, regionShare: 0.5 }
      ],
      edges: [['iron', 'steelmaking'], ['steelmaking', 'hot-roll'], ['hot-roll', 'cold-roll'], ['cold-roll', 'anneal'],
        ['anneal', 'coating'], ['coating', 'slitting'], ['slitting', 'lamination']]
    },
    {
      id: 'distribution-tx', name: 'Distribution transformer', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'goes', label: 'GOES / amorphous ribbon', tier: 1, leadWeeks: 40, suppliers: 5, regionShare: 0.6 },
        { id: 'copper', label: 'Copper / aluminum', tier: 1, leadWeeks: 12, suppliers: 8, regionShare: 0.4 },
        { id: 'core', label: 'Core build', tier: 2, leadWeeks: 8, suppliers: 6, regionShare: 0.5 },
        { id: 'winding', label: 'Winding', tier: 2, leadWeeks: 8, suppliers: 7, regionShare: 0.45 },
        { id: 'assembly', label: 'Assembly & tank', tier: 3, leadWeeks: 8, suppliers: 6, regionShare: 0.45 },
        { id: 'test', label: 'Testing', tier: 3, leadWeeks: 3, suppliers: 8, regionShare: 0.4 },
        { id: 'utility', label: 'Utility warehouse', tier: 4, leadWeeks: 6, suppliers: 7, regionShare: 0.4 },
        { id: 'site', label: 'Site served', tier: 5, leadWeeks: 2, suppliers: 9, regionShare: 0.35 }
      ],
      edges: [['goes', 'core'], ['copper', 'winding'], ['core', 'assembly'], ['winding', 'assembly'],
        ['assembly', 'test'], ['test', 'utility'], ['utility', 'site']]
    },
    {
      id: 'campus', name: '300 MW campus delivery', note: ASSUMPTIONS_NOTE,
      nodes: [
        { id: 'interconnect', label: 'Interconnection study', tier: 1, leadWeeks: 100, suppliers: 3, regionShare: 0.5 },
        { id: 'tx', label: 'Transformer supply', tier: 2, leadWeeks: 70, suppliers: 5, regionShare: 0.5 },
        { id: 'substation', label: 'Substation build', tier: 3, leadWeeks: 50, suppliers: 6, regionShare: 0.45 },
        { id: 'switchgear', label: 'Switchgear', tier: 3, leadWeeks: 30, suppliers: 6, regionShare: 0.45 },
        { id: 'shell', label: 'Building shell', tier: 3, leadWeeks: 20, suppliers: 12, regionShare: 0.3 },
        { id: 'racks', label: 'Rack & cooling fit-out', tier: 4, leadWeeks: 16, suppliers: 8, regionShare: 0.4 },
        { id: 'commissioning', label: 'Commissioning', tier: 4, leadWeeks: 10, suppliers: 8, regionShare: 0.4 },
        { id: 'go-live', label: 'Campus energized', tier: 5, leadWeeks: 0, suppliers: 99, regionShare: 0 }
      ],
      edges: [['interconnect', 'substation'], ['tx', 'substation'], ['substation', 'switchgear'],
        ['switchgear', 'commissioning'], ['shell', 'racks'], ['racks', 'commissioning'], ['commissioning', 'go-live']]
    }
  ];

  var SUBSTITUTIONS = [
    {
      id: 'cooling', name: 'Rack cooling architecture',
      criteria: [
        { key: 'capacity', label: 'Thermal capacity', weight: 0.25, higherBetter: true },
        { key: 'capex', label: 'CapEx index', weight: 0.20, higherBetter: false },
        { key: 'efficiency', label: 'Efficiency', weight: 0.20, higherBetter: true },
        { key: 'water', label: 'Water use', weight: 0.15, higherBetter: false },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.20, higherBetter: true }
      ],
      options: [
        { id: 'air-room', name: 'Room air cooling', scores: { capacity: 4, capex: 9, efficiency: 5, water: 8, maturity: 10 } },
        { id: 'air-rdhx', name: 'Rear-door liquid assist', scores: { capacity: 6, capex: 6, efficiency: 6, water: 7, maturity: 8 } },
        { id: 'dlc', name: 'Direct-to-chip liquid', scores: { capacity: 9, capex: 5, efficiency: 9, water: 7, maturity: 7 } },
        { id: 'immersion-1p', name: 'Immersion (single-phase)', scores: { capacity: 9, capex: 3, efficiency: 8, water: 6, maturity: 5 } },
        { id: 'immersion-2p', name: 'Immersion (two-phase)', scores: { capacity: 10, capex: 2, efficiency: 9, water: 6, maturity: 3 } }
      ]
    },
    {
      id: 'transformer', name: 'Transformer technology',
      criteria: [
        { key: 'capacity', label: 'Capacity at HV', weight: 0.25, higherBetter: true },
        { key: 'capex', label: 'CapEx index', weight: 0.20, higherBetter: false },
        { key: 'efficiency', label: 'Efficiency', weight: 0.20, higherBetter: true },
        { key: 'footprint', label: 'Footprint', weight: 0.15, higherBetter: false },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.20, higherBetter: true }
      ],
      options: [
        { id: 'oil-lpt', name: 'Oil-filled LPT', scores: { capacity: 10, capex: 7, efficiency: 8, footprint: 5, maturity: 10 } },
        { id: 'dry-tx', name: 'Dry-type', scores: { capacity: 5, capex: 5, efficiency: 6, footprint: 7, maturity: 9 } },
        { id: 'sst', name: 'Solid-state transformer', scores: { capacity: 4, capex: 2, efficiency: 7, footprint: 9, maturity: 3 } }
      ]
    },
    {
      id: 'core-material', name: 'Transformer core material',
      criteria: [
        { key: 'loss', label: 'Core loss (low is good)', weight: 0.30, higherBetter: true },
        { key: 'cost', label: 'Cost index', weight: 0.20, higherBetter: false },
        { key: 'flux', label: 'Saturation flux', weight: 0.20, higherBetter: true },
        { key: 'workability', label: 'Manufacturability', weight: 0.15, higherBetter: true },
        { key: 'maturity', label: 'Supply maturity', weight: 0.15, higherBetter: true }
      ],
      options: [
        { id: 'goes', name: 'GOES', scores: { loss: 7, cost: 6, flux: 9, workability: 9, maturity: 9 } },
        { id: 'noes', name: 'NOES', scores: { loss: 4, cost: 8, flux: 8, workability: 8, maturity: 9 } },
        { id: 'amorphous', name: 'Amorphous metal', scores: { loss: 10, cost: 4, flux: 6, workability: 5, maturity: 6 } }
      ]
    },
    {
      id: 'conductor', name: 'Power conductor',
      criteria: [
        { key: 'conductivity', label: 'Conductivity', weight: 0.30, higherBetter: true },
        { key: 'cost', label: 'Cost index', weight: 0.25, higherBetter: false },
        { key: 'weight', label: 'Weight', weight: 0.15, higherBetter: false },
        { key: 'thermal', label: 'Thermal capacity', weight: 0.15, higherBetter: true },
        { key: 'corrosion', label: 'Corrosion resistance', weight: 0.15, higherBetter: true }
      ],
      options: [
        { id: 'copper', name: 'Copper', scores: { conductivity: 10, cost: 4, weight: 4, thermal: 9, corrosion: 8 } },
        { id: 'aluminum', name: 'Aluminum', scores: { conductivity: 6, cost: 8, weight: 9, thermal: 7, corrosion: 7 } },
        { id: 'al-alloy', name: 'Aluminum alloy', scores: { conductivity: 6, cost: 7, weight: 8, thermal: 8, corrosion: 7 } }
      ]
    },
    {
      id: 'ups', name: 'UPS / ride-through energy storage',
      criteria: [
        { key: 'energy', label: 'Energy density', weight: 0.25, higherBetter: true },
        { key: 'cost', label: 'Cost index', weight: 0.20, higherBetter: false },
        { key: 'cycles', label: 'Cycle life', weight: 0.20, higherBetter: true },
        { key: 'safety', label: 'Thermal safety', weight: 0.20, higherBetter: true },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.15, higherBetter: true }
      ],
      options: [
        { id: 'vrla', name: 'VRLA lead-acid', scores: { energy: 3, cost: 9, cycles: 3, safety: 8, maturity: 10 } },
        { id: 'lfp', name: 'Li-ion LFP', scores: { energy: 9, cost: 6, cycles: 9, safety: 8, maturity: 8 } },
        { id: 'nmc', name: 'Li-ion NMC', scores: { energy: 10, cost: 5, cycles: 8, safety: 6, maturity: 8 } },
        { id: 'flywheel', name: 'Flywheel', scores: { energy: 2, cost: 4, cycles: 10, safety: 10, maturity: 6 } },
        { id: 'supercap', name: 'Supercapacitor', scores: { energy: 2, cost: 3, cycles: 10, safety: 9, maturity: 5 } }
      ]
    },
    {
      id: 'backup', name: 'Backup generation',
      criteria: [
        { key: 'capex', label: 'CapEx index', weight: 0.20, higherBetter: false },
        { key: 'duration', label: 'Duration capability', weight: 0.25, higherBetter: true },
        { key: 'emissions', label: 'Emissions (low is good)', weight: 0.20, higherBetter: true },
        { key: 'startup', label: 'Fast start', weight: 0.15, higherBetter: true },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.20, higherBetter: true }
      ],
      options: [
        { id: 'diesel', name: 'Diesel genset', scores: { capex: 7, duration: 6, emissions: 2, startup: 7, maturity: 10 } },
        { id: 'gas', name: 'Gas turbine', scores: { capex: 5, duration: 8, emissions: 5, startup: 6, maturity: 9 } },
        { id: 'fuel-cell', name: 'Fuel cell', scores: { capex: 3, duration: 8, emissions: 8, startup: 8, maturity: 4 } },
        { id: 'bess', name: 'Battery storage', scores: { capex: 5, duration: 3, emissions: 9, startup: 10, maturity: 7 } }
      ]
    },
    {
      id: 'heat-rejection', name: 'Heat rejection',
      criteria: [
        { key: 'water', label: 'Water use (low is good)', weight: 0.25, higherBetter: true },
        { key: 'capacity', label: 'Capacity in heat', weight: 0.25, higherBetter: true },
        { key: 'energy', label: 'Energy efficiency', weight: 0.20, higherBetter: true },
        { key: 'capex', label: 'CapEx index', weight: 0.15, higherBetter: false },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.15, higherBetter: true }
      ],
      options: [
        { id: 'tower', name: 'Cooling tower', scores: { water: 2, capacity: 10, energy: 9, capex: 8, maturity: 10 } },
        { id: 'dry', name: 'Dry cooler', scores: { water: 10, capacity: 6, energy: 5, capex: 6, maturity: 9 } },
        { id: 'adiabatic', name: 'Adiabatic', scores: { water: 6, capacity: 8, energy: 7, capex: 6, maturity: 7 } },
        { id: 'hybrid', name: 'Hybrid', scores: { water: 7, capacity: 8, energy: 7, capex: 5, maturity: 6 } }
      ]
    },
    {
      id: 'rack-density', name: 'Rack density strategy',
      criteria: [
        { key: 'density', label: 'kW per rack', weight: 0.30, higherBetter: true },
        { key: 'capex', label: 'CapEx per MW', weight: 0.20, higherBetter: false },
        { key: 'efficiency', label: 'Cooling efficiency', weight: 0.20, higherBetter: true },
        { key: 'complexity', label: 'Operational simplicity', weight: 0.15, higherBetter: true },
        { key: 'maturity', label: 'Deployment maturity', weight: 0.15, higherBetter: true }
      ],
      options: [
        { id: 'low', name: 'Low density (air)', scores: { density: 3, capex: 9, efficiency: 5, complexity: 9, maturity: 10 } },
        { id: 'mid', name: 'Mid density (liquid assist)', scores: { density: 6, capex: 6, efficiency: 7, complexity: 7, maturity: 8 } },
        { id: 'high', name: 'High density (DLC)', scores: { density: 9, capex: 5, efficiency: 9, complexity: 5, maturity: 7 } },
        { id: 'extreme', name: 'Extreme (immersion)', scores: { density: 10, capex: 3, efficiency: 9, complexity: 3, maturity: 4 } }
      ]
    }
  ];

  var MATERIALS = [
    { id: 'copper', name: 'Copper', base: 100, unit: 'index', role: 'Windings, cable, busbar', source: 'Mining + refining + recycling' },
    { id: 'aluminum', name: 'Aluminum', base: 100, unit: 'index', role: 'Conductors, structures, heat exchangers', source: 'Bauxite → alumina → smelting' },
    { id: 'electrical-steel', name: 'Electrical steel', base: 100, unit: 'index', role: 'Transformer and motor cores', source: 'Specialized steel mills' },
    { id: 'amorphous-alloy', name: 'Amorphous alloy', base: 100, unit: 'index', role: 'High-efficiency cores', source: 'Specialized alloy ribbon' },
    { id: 'rare-earth-nd', name: 'Neodymium', base: 100, unit: 'index', role: 'Magnets in motors and generators', source: 'Mine → separation → magnet' },
    { id: 'gallium', name: 'Gallium', base: 100, unit: 'index', role: 'GaN power and RF devices', source: 'By-product refining' },
    { id: 'germanium', name: 'Germanium', base: 100, unit: 'index', role: 'Optics, semiconductors', source: 'By-product refining' },
    { id: 'lithium', name: 'Lithium', base: 100, unit: 'index', role: 'Batteries', source: 'Brine / hard rock → refining' },
    { id: 'nickel', name: 'Nickel', base: 100, unit: 'index', role: 'Batteries, stainless steel', source: 'Mining → refining' },
    { id: 'silver', name: 'Silver', base: 100, unit: 'index', role: 'Electronics contacts', source: 'Mining + recycling' },
    { id: 'polysilicon', name: 'Polysilicon', base: 100, unit: 'index', role: 'Semiconductors and solar', source: 'Purification' },
    { id: 'cobalt', name: 'Cobalt', base: 100, unit: 'index', role: 'Batteries, superalloys', source: 'By-product of copper/nickel' }
  ];

  var POLICIES = [
    { id: 'ferc-order-2023', name: 'FERC Order 2023', jurisdiction: 'US federal', type: 'interconnection', year: 2023, status: 'implemented with RTO compliance filings (verify)', summary: 'Reforms generator interconnection: cluster study windows, readiness deposits, penalties for speculative entries.', source: 'https://www.ferc.gov' },
    { id: 'section-232', name: 'Section 232 steel tariffs', jurisdiction: 'US federal', type: 'tariff', year: 2018, status: 'modified over time (verify)', summary: 'National-security tariffs on steel/aluminum and derivatives, affecting equipment costs.', source: 'https://www.usitc.gov' },
    { id: '45x', name: 'Advanced manufacturing credit (45X)', jurisdiction: 'US federal', type: 'incentive', year: 2022, status: 'enacted, rules evolving (verify)', summary: 'Production credit for advanced manufacturing including batteries and critical minerals processing.', source: 'https://www.energy.gov' },
    { id: 'nzia', name: 'EU Net-Zero Industry Act', jurisdiction: 'EU', type: 'manufacturing', year: 2024, status: 'in force (verify implementation)', summary: 'Framework to scale EU manufacturing of net-zero technologies with permitting and benchmarks.', source: 'https://europa.eu' },
    { id: 'eed-dc-reporting', name: 'EU data-centre efficiency reporting', jurisdiction: 'EU', type: 'disclosure', year: 2024, status: 'delegated rules evolving (verify)', summary: 'Energy-efficiency directive obligations include data-centre reporting on energy and sustainability metrics.', source: 'https://europa.eu' },
    { id: 'dublin-grid-limits', name: 'Dublin data-centre grid restrictions', jurisdiction: 'Ireland', type: 'interconnection', year: 2021, status: 'evolving (verify with CRU)', summary: 'Grid connection restrictions for new data centres in the Dublin region due to system constraints.' },
    { id: 'singapore-pause', name: 'Singapore data-centre pause & green conditions', jurisdiction: 'Singapore', type: 'moratorium', year: 2019, status: 'pause lifted with conditions (verify)', summary: 'A pause on new data-centre approvals, later replaced by efficiency-linked conditions for new capacity.' },
    { id: 'pjm-large-load', name: 'PJM large-load interconnection rules', jurisdiction: 'PJM / US', type: 'interconnection', year: 2024, status: 'under revision (verify)', summary: 'RTO rules for large loads (including data centres) are being revised; co-location and cost allocation are contested.', source: 'https://www.pjm.com' },
    { id: 'china-pue', name: 'China data-centre PUE requirements', jurisdiction: 'China', type: 'efficiency', year: 2021, status: 'evolving (verify)', summary: 'Efficiency requirements for new data centres in various provinces, tightening over time.' },
    { id: 'virginia-local', name: 'Northern Virginia local land-use policy', jurisdiction: 'Virginia, US', type: 'land-use', year: 2023, status: 'county-by-county (verify)', summary: 'Counties around Ashburn have been tightening zoning, noise and land-use reviews for data centres.' },
    { id: 'water-permits', name: 'Water withdrawal permitting', jurisdiction: 'Many (US state/local)', type: 'water', year: 1972, status: 'varies', summary: 'Withdrawal and discharge permits govern evaporative cooling feasibility; reclaimed water is a growing alternative.', source: 'https://www.epa.gov' },
    { id: 'moratoria-local', name: 'Local data-centre moratoria', jurisdiction: 'Multiple localities', type: 'moratorium', year: 2025, status: 'varies (verify)', summary: 'Several US cities/counties have debated or enacted pauses on data-centre approvals; status is local and changes fast.' }
  ];

  /* ---------- compact export format ----------
     The catalog on disk is a recipe, not a million documents: family
     templates (written once) + per-entry axis combinations. */
  function compactEntry(e) {
    if (!e.variant) return { slug: e.slug, name: e.name, cat: e.cat, core: true };
    return { slug: e.slug, name: e.name, cat: e.cat, family: e.familySlug, g: e.g, combo: e.combo };
  }
  function exportManifest() {
    return {
      format: 'gridmarick-catalog-manifest',
      version: 1,
      honesty: HONESTY,
      categories: CATEGORIES,
      total: catalogStats().total,
      coreArticles: CORE.map(function (e) { return { slug: e.slug, name: e.name, cat: e.cat }; }),
      generators: GEN.map(function (cfg, g) {
        var axes = resolvedAxes(cfg);
        var dims = {};
        Object.keys(axes).forEach(function (k) {
          dims[k] = { count: axes[k].length, values: axes[k].slice(0, 64).map(function (v) { return String(v); }) };
        });
        return {
          g: g, prefix: cfg.prefix, family: cfg.family, cat: cfg.cat,
          entries: Object.keys(axes).reduce(function (n, k) { return n * axes[k].length; }, 1),
          axes: dims
        };
      })
    };
  }

  /* ============================== exports ============================== */

  return {
    CATEGORIES: CATEGORIES, CATEGORY_META: CATEGORY_META,
    HONESTY: HONESTY, ILLUSTRATIVE: ILLUSTRATIVE, ASSUMPTIONS_NOTE: ASSUMPTIONS_NOTE,
    CORE: CORE,
    generateCatalog: generateCatalog, catalog: catalog, bySlug: bySlug,
    catalogStats: catalogStats, totalCount: totalCount,
    resolveEntry: resolveEntry, search: search,
    compactEntry: compactEntry, exportManifest: exportManifest,
    SUPPLY_CHAINS: SUPPLY_CHAINS, SUBSTITUTIONS: SUBSTITUTIONS,
    REGIONS: REGION_LIST.map(function (r) { return REGION_BY_SLUG[r[0]]; }),
    REGION_ARCHETYPES: REGION_ARCHETYPES,
    MATERIALS: MATERIALS, POLICIES: POLICIES,
    SCEN: SCEN
  };
});
