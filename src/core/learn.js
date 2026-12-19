/* Gridmarick learn: a short curriculum with quiz questions.
   Pure UMD data (no DOM) so the Node tests can read it too. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GridmarickLearn = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LESSONS = [
    {
      id: 'power-story', title: 'Why data centers are a power story', minutes: 4,
      body: [
        'Every workload runs on electricity, and the electricity has to travel a chain: generation, transmission, substations, transformers, switchgear, UPS, PDUs, racks. Any weak link in that chain limits how fast capacity can be added.',
        'The datacenter boom is therefore also a grid and manufacturing story. When analysts talk about "bottlenecks," they usually mean a specific node: transformer factory slots, interconnection queue time, turbine capacity, water permits, or skilled labor.'
      ],
      quiz: {
        q: 'Which of these is a power-chain bottleneck rather than a compute bottleneck?',
        options: ['GPU packaging capacity', 'Transformer factory slots', 'HBM memory supply', 'Rack integration labor'],
        answer: 1,
        explain: 'Transformer factory slots sit in the electrical chain that feeds the campus, not in the chip supply chain.'
      }
    },
    {
      id: 'power-chain', title: 'The power chain, transmission to rack', minutes: 5,
      body: [
        'A typical large campus: transmission lines → utility substation → campus transformers → switchgear → UPS → PDUs/busway → rack PDUs → servers. Each conversion loses some energy and each stage has its own lead time.',
        'Redundancy (N, N+1, 2N) multiplies equipment counts. A "2N" design can roughly double UPS and switchgear compared with N, which matters when equipment is scarce.'
      ],
      quiz: {
        q: 'What does 2N redundancy roughly do to the number of UPS units?',
        options: ['Halves them', 'Does not change them', 'Doubles them', 'Quadruples them'],
        answer: 2,
        explain: '2N means two full independent paths, so equipment count roughly doubles versus N.'
      }
    },
    {
      id: 'transformers-steel', title: 'Transformers and electrical steel', minutes: 5,
      body: [
        'Transformers move power between voltage levels using a magnetic core and windings. The core is built from thin steel laminations (or wound ribbon) chosen to minimize loss.',
        'Grain-oriented electrical steel (GOES) is specialized stuff: only a few mills worldwide make the highest grades. That concentration is why transformer shortages are often described as steel-plus-labor-plus-test-bay constraints, not one single input.'
      ],
      quiz: {
        q: 'Why is GOES called "grain-oriented"?',
        options: ['Its grains are randomly arranged', 'Its crystal grains are aligned to minimize loss along the magnetization direction', 'It is oriented by the customer', 'It contains oriented copper grains'],
        answer: 1,
        explain: 'Grain orientation aligns the magnetic domains with the flux direction, reducing core loss.'
      }
    },
    {
      id: 'air-vs-liquid', title: 'Air versus liquid cooling', minutes: 5,
      body: [
        'Air cooling moves heat by moving a lot of air. It is simple and mature, but at high rack densities the air volume needed becomes impractical.',
        'Liquid cooling moves heat in a fluid with far higher heat capacity: direct-to-chip cold plates, immersion, or rear-door exchangers. The trade-offs are capex, complexity, leak risk and water use.',
        'The honest answer is a portfolio: air for low density, liquid assist for mid, direct-to-chip for high, immersion for extreme or specialized cases.'
      ],
      quiz: {
        q: 'What is the main physical advantage of liquid over air cooling?',
        options: ['Liquid is cheaper in every case', 'Liquid carries far more heat per unit volume', 'Liquid eliminates leaks', 'Liquid needs no pumps'],
        answer: 1,
        explain: 'Water-like fluids have much higher heat capacity and density than air, so they move more heat with less flow volume.'
      }
    },
    {
      id: 'cdu-spec', title: 'Reading a CDU specification', minutes: 4,
      body: [
        'A coolant distribution unit (CDU) isolates the IT loop from the facility water loop. The headline number is kW capacity, but the important details are the approach temperature, the design ΔT, redundancy, and the pump and filtration configuration.',
        'A better approach temperature (smaller gap) costs heat-exchanger area or flow. A warmer facility loop enables more economizer hours. Redundancy multiplies the number of units needed: the studio computes N, N+1 and 2N counts.'
      ],
      quiz: {
        q: '100 racks at 100 kW on 1 MW CDUs with N+1 redundancy need how many CDUs?',
        options: ['10', '11', '20', '9'],
        answer: 1,
        explain: '10 MW / 1 MW = 10 primary units, plus one spare = 11.'
      }
    },
    {
      id: 'queues-siting', title: 'Interconnection queues and siting', minutes: 5,
      body: [
        'Before a large load or generator connects, the grid operator studies impacts and assigns upgrades. Queues grew enormous because many requests were speculative, and study cycles are slow.',
        'Siting therefore weighs power availability, queue time, water, climate, policy and cost. No region wins on everything: the optimizer makes the trade-off explicit with weights you choose.'
      ],
      quiz: {
        q: 'Which factor is NOT part of the deployment optimizer in this app?',
        options: ['Grid/power availability', 'Water availability', 'Brand of GPU', 'Climate/cooling'],
        answer: 2,
        explain: 'The optimizer scores regions on power, water, climate, policy and cost archetypes; compute vendor choice is a separate decision.'
      }
    },
    {
      id: 'materials', title: 'Critical materials, briefly', minutes: 4,
      body: [
        'Electrical infrastructure rests on concentrated materials: copper, aluminum, electrical steel, rare earths, gallium, germanium, lithium and silver. Concentration can sit in mining, refining, or fabrication.',
        'A supply-chain analyst asks at each stage: how many producers, how substitutable, how long to add capacity? Price scenarios in this app are illustrative index paths, not forecasts.'
      ],
      quiz: {
        q: 'Why can a material be "critical" even if mining is diversified?',
        options: ['Because prices are always high', 'Because refining or fabrication can be concentrated in a few places', 'Because it is heavy', 'Because it is always rare'],
        answer: 1,
        explain: 'The bottleneck stage is often refining or fabrication, not the mine.'
      }
    },
    {
      id: 'multi-criteria', title: 'Thinking in trade-offs', minutes: 4,
      body: [
        'Engineering decisions are multi-criteria: capacity, cost, efficiency, water, maturity. A single "best" answer only exists after you decide the weights.',
        'The substitution lab lets you change weights and watch the ranking move. If a choice flips under small weight changes, that is a signal the decision is fragile and needs more evidence.'
      ],
      quiz: {
        q: 'If a ranking flips when weights change slightly, what does it suggest?',
        options: ['The model is broken', 'The decision is fragile and needs stronger evidence', 'Weights do not matter', 'The options are identical'],
        answer: 1,
        explain: 'Weight sensitivity reveals how robust the conclusion is.'
      }
    }
  ];

  return { LESSONS: LESSONS };
});
