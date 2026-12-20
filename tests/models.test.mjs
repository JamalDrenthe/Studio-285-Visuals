import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const src = join(root, 'src');

function loadDspContext() {
  const code = ['catalog.js', 'scenes.js', 'nodes.js']
    .map((x) => readFileSync(join(src, x), 'utf8'))
    .join('\n');
  const ctx = {};
  vm.runInNewContext(
    code +
      '\nthis.groups = groups; this.catalog = catalog; this.frame = frame; this.build4DSlices = build4DSlices; this.dspMeta = dspMeta;' +
      '\nthis.createSignal = createSignal; this.createComputed = createComputed; this.createEffect = createEffect;' +
      '\nthis.buildAgentRegistry = buildAgentRegistry; this.buildDefaultEdges = buildDefaultEdges; this.filterAgentNodes = filterAgentNodes;' +
      '\nthis.buildTopologyLayout = buildTopologyLayout; this.createNodeEngine = createNodeEngine;',
    ctx
  );
  return ctx;
}

function inspect(z) {
  if (typeof z === 'number' && !Number.isFinite(z)) throw Error('Non-finite value');
  if (typeof z === 'function') return Array.from({ length: 65 }, (_, i) => inspect(z(i / 64)));
  if (Array.isArray(z)) return z.map(inspect);
  if (z !== null && typeof z === 'object') {
    return Object.fromEntries(Object.entries(z).map(([k, v]) => [k, inspect(v)]));
  }
  return z;
}

test('all 63 visual plug-in models have 6 live-synced knobs producing finite, distinct geometry', () => {
  const { catalog, frame } = loadDspContext();
  const deadKnobs = [];
  const specs = catalog.map((s) => {
    const base = s.controls.map((c) => c.value);
    const f0 = frame(s, base, 0.8, 'Vocal', false);
    const fingerprint = JSON.stringify(inspect(f0));
    for (const p of ['Vocal', 'Drums', 'Mix']) {
      for (const b of [false, true]) {
        for (const field of ['min', 'max', 'value']) {
          inspect(frame(s, s.controls.map((c) => c[field]), 1.2, p, b));
        }
      }
    }
    const knobResponses = s.controls.map((c, i) => {
      const other = [...base];
      other[i] = c.value === c.max ? c.min : c.max;
      const changed = JSON.stringify(inspect(frame(s, other, 0.8, 'Vocal', false))) !== fingerprint;
      if (!changed) deadKnobs.push(`${s.model}[${i}:${c.label}]`);
      return changed;
    });
    return {
      id: s.id,
      name: s.name,
      group: s.group,
      controls: s.controls.length,
      fingerprint,
      allKnobsLive: knobResponses.every(Boolean),
      axes4D: f0.axes4D,
      yUnit: f0.yUnit,
    };
  });

  assert.equal(specs.length, 63);
  assert.equal(new Set(specs.map((z) => z.id)).size, 63);
  assert.equal(new Set(specs.map((z) => z.fingerprint)).size, 63);
  assert.deepEqual(
    Array.from({ length: 7 }, (_, i) => specs.filter((s) => s.group === i).length),
    [10, 10, 15, 8, 9, 10, 1]
  );
  assert.deepEqual(deadKnobs, []);
  assert.ok(specs.every((s) => s.controls === 6 && s.allKnobsLive));
  assert.ok(specs.every((s) => Array.isArray(s.axes4D) && s.axes4D.length === 4 && typeof s.yUnit === 'string'));
});

test('semantic 4D slices are non-degenerate across W for all 63 effects', () => {
  const { catalog, build4DSlices } = loadDspContext();
  const degenerate = [];
  for (const s of catalog) {
    const base = s.controls.map((c) => c.value);
    const slices = build4DSlices(s, base, 2.5, 'Vocal', false);
    assert.equal(slices.length, 5);
    const first = JSON.stringify(inspect(slices[0].frame));
    const last = JSON.stringify(inspect(slices[4].frame));
    if (first === last) degenerate.push(s.model);
  }
  assert.deepEqual(degenerate, []);
});

test('core audio DSP invariants and Cymatic Engine are physically accurate', () => {
  const { catalog, frame } = loadDspContext();
  const byModel = (m) => catalog.find((s) => s.model === m);

  // Cymatic Engine: 4 modal peaks, 4 bands, note detection, and all 6 knobs responsive
  const cymFx = byModel('cymatics');
  assert.ok(cymFx && cymFx.controls.length === 6);
  const cym220 = frame(cymFx, [68, 75, 0, 64, 220, 100], 1.0, 'Vocal', false);
  const cym440 = frame(cymFx, [68, 75, 0.5, 90, 440, 130], 1.0, 'Vocal', false);
  assert.equal(cym220.type, 'cymatics');
  assert.equal(cym220.peaks.length, 4);
  assert.ok(cym440.peaks[0].frequencyHz > cym220.peaks[0].frequencyHz * 1.8);
  assert.ok(cym440.wCoordinate > cym220.wCoordinate);
  assert.ok(cym440.chamberZoom > cym220.chamberZoom);

  // Phase Meter: 0 deg = +1 (MONO / LOCKED), 180 deg = -1 (OUT OF PHASE)
  const phaseIn = frame(byModel('phase'), [0, 100, 350, 0, 0, -20], 1.0, 'Vocal', false);
  const phaseOut = frame(byModel('phase'), [180, 100, 350, 0, 0, -20], 1.0, 'Vocal', false);
  assert.ok(phaseIn.amount > 0.95 && phaseIn.subLabel === 'MONO / LOCKED');
  assert.ok(phaseOut.amount < -0.95 && phaseOut.subLabel === 'OUT OF PHASE');

  // Tuner: 0 cents = LOCKED IN, +30 cents = SHARP, transpose shifts target note
  const tunerOk = frame(byModel('tuner'), [440, 0, 100, 0, 55, -36], 1.0, 'Vocal', false);
  const tunerSharp = frame(byModel('tuner'), [440, 30, 100, 3, 55, -36], 1.0, 'Vocal', false);
  assert.equal(tunerOk.subLabel, 'LOCKED IN');
  assert.equal(tunerSharp.subLabel, 'SHARP');
  assert.ok(tunerSharp.noteLabel.startsWith('C5'));

  // Compressor: produces positive GR when active and 0 GR when bypassed (compare)
  const compOn = frame(byModel('compress'), [-45, 8, 4, 5, 120, 3], 1.2, 'Drums', false);
  const compBypass = frame(byModel('compress'), [-45, 8, 4, 5, 120, 3], 1.2, 'Drums', true);
  assert.ok(compOn.grDb > 0.5);
  assert.equal(compBypass.grDb, 0);

  // Bitcrusher: wet staircase moves synchronously with t
  const crushT1 = frame(byModel('crusher'), [5, 12, 100, 18, 6, 9500], 0.6, 'Vocal', false);
  const crushT2 = frame(byModel('crusher'), [5, 12, 100, 18, 6, 9500], 2.1, 'Vocal', false);
  assert.notEqual(
    JSON.stringify(inspect(crushT1.arr[1].fn)),
    JSON.stringify(inspect(crushT2.arr[1].fn))
  );

  // Vectorscope: 0 deg phase gives positive correlation, 180 deg gives negative correlation
  const vecIn = frame(byModel('vector'), [100, 60, 0, 100, 0, 55], 1.0, 'Mix', false);
  const vecOut = frame(byModel('vector'), [100, 60, 180, 100, 0, 55], 1.0, 'Mix', false);
  assert.ok(vecIn.correlation > 0.5);
  assert.ok(vecOut.correlation < -0.5);

  // Vocal Align: 0% strength leaves offset between markers & takeMarkers; 100% aligns them
  const alignLoose = frame(byModel('align'), [0, 180, 28, 55, 76, 60], 1.0, 'Vocal', false);
  const alignTight = frame(byModel('align'), [100, 180, 28, 55, 76, 60], 1.0, 'Vocal', false);
  assert.ok(Math.abs(alignLoose.markers[0] - alignLoose.takeMarkers[0]) > 0.02);
  assert.ok(Math.abs(alignTight.markers[0] - alignTight.takeMarkers[0]) < 1e-6);

  // Stem Separator: all 4 stems have distinct acoustic waveforms
  const stems = frame(byModel('stems'), [90, 10, 100, 100, 100, 100], 1.0, 'Mix', false);
  const sigs = new Set(stems.lanes.map((l) => JSON.stringify(inspect(l.fn))));
  assert.equal(sigs.size, 4);
});

test('acoustic impulse triggers realistic transient surges across DSP models', () => {
  const { catalog, frame } = loadDspContext();
  const byModel = (m) => catalog.find((s) => s.model === m);

  const compCalm = frame(byModel('compress'), [-24, 6, 6, 10, 120, 3], 1.0, 'Vocal', false, 0);
  const compHit = frame(byModel('compress'), [-24, 6, 6, 10, 120, 3], 1.0, 'Vocal', false, 1);
  assert.ok(compHit.liveIn > compCalm.liveIn);
  assert.ok(compHit.grDb > compCalm.grDb);

  const cymCalm = frame(byModel('cymatics'), [68, 75, 0, 64, 220, 100], 1.0, 'Drums', false, 0);
  const cymHit = frame(byModel('cymatics'), [68, 75, 0, 64, 220, 100], 1.0, 'Drums', false, 1);
  assert.ok(cymHit.rms > cymCalm.rms);

  const legacyFx = byModel('legacy');
  assert.equal(legacyFx.controls[2].value, -6.5);
  assert.equal(legacyFx.controls.length, 6);
  const chainCalm = frame(legacyFx, [2, 3, -6.5, 28, 64, 72], 1.0, 'Vocal', false, 0);
  const chainHit = frame(legacyFx, [2, 3, -6.5, 28, 64, 72], 1.0, 'Vocal', false, 1);
  assert.equal(chainCalm.nodes.length, 10);
  assert.deepEqual(
    Array.from(chainCalm.nodes, (n) => n.full),
    ['Center Wave', 'VocalComp 8:1', 'Tight & Close', 'Heavy & Wide', 'SpitClear', 'Mackie High', 'Kill Mic Rumble', 'High Hiss Cut', 'Normalize 70%', 'Hard Limiting']
  );
  assert.ok(chainCalm.nodes[1].spec.includes('Fast Attack'));
  assert.ok(chainCalm.nodes[2].spec.includes('Smooth 0%'));
  assert.ok(chainCalm.nodes[3].spec.includes('Gaussian'));
  assert.ok(chainCalm.nodes[8].spec.includes('70%'));
  assert.ok(chainCalm.nodes[9].spec.includes('-6.5 dB'));
  const avgCalm = chainCalm.nodes.reduce((a, n) => a + n.level, 0) / chainCalm.nodes.length;
  const avgHit = chainHit.nodes.reduce((a, n) => a + n.level, 0) / chainHit.nodes.length;
  assert.ok(avgHit > avgCalm);

  const specCalm = frame(byModel('spectrum'), [54, 43, -72, 3, 65, 72], 1.0, 'Vocal', false, 0);
  const specHit = frame(byModel('spectrum'), [54, 43, -72, 3, 65, 72], 1.0, 'Vocal', false, 1);
  assert.ok(specHit.arr[0].fn(0.35) > specCalm.arr[0].fn(0.35));
});

test('reactive Signals engine maps all 63 effects to agents with valid 3-mode topologies and live sync', () => {
  const {
    createSignal,
    createComputed,
    createEffect,
    buildTopologyLayout,
    createNodeEngine,
    groups
  } = loadDspContext();

  // Pure Signal / Computed / Effect propagation
  const count = createSignal(2);
  const doubled = createComputed(() => count() * 2);
  let seen = 0;
  const stop = createEffect(() => {
    seen = doubled();
  });
  assert.equal(seen, 4);
  count.set(7);
  assert.equal(doubled(), 14);
  assert.equal(seen, 14);
  stop();

  const engine = createNodeEngine();
  assert.equal(engine.agents().length, 63);
  assert.ok(engine.edges().length >= 60);

  // Search filtering finds Cymatic Engine & Legacy Vocal Rack accurately
  engine.setSearch('cymatic');
  assert.equal(engine.filteredAgents().length, 1);
  assert.equal(engine.filteredAgents()[0].model, 'cymatics');
  engine.setSearch('');
  assert.equal(engine.filteredAgents().length, 63);

  // All 3 topology modes produce 63 finite node coordinates
  for (const mode of ['flow', 'radial', 'mesh']) {
    const layout = buildTopologyLayout(mode, engine.agents(), engine.edges(), groups);
    assert.equal(layout.nodes.length, 63);
    for (const nd of layout.nodes) {
      assert.ok(Number.isFinite(nd.x) && Number.isFinite(nd.y) && Number.isFinite(nd.r));
    }
    if (mode === 'radial') {
      assert.equal(layout.hubs.length, 8); // 1 core + 7 groups
    }
  }

  // Bypass / Solo / Desk knob sync propagate via reactive summary & stream events
  const cymIdx = engine.agents().find((a) => a.model === 'cymatics').index;
  engine.selectNode(cymIdx, 'unit test');
  assert.equal(engine.selectedAgent().model, 'cymatics');
  engine.toggleBypass(cymIdx);
  assert.equal(engine.selectedAgent().status, 'bypassed');
  assert.ok(engine.telemetrySummary().bypassed >= 1);

  engine.toggleBypass(cymIdx);
  engine.syncKnob(cymIdx, 0, 88, 'Resonance Q', '88%');
  assert.equal(engine.selectedAgent().values[0], 88);
  assert.ok(engine.events().some((e) => e.category === 'desk' && e.message.includes('88%')));

  engine.soloNode(cymIdx);
  assert.equal(engine.selectedAgent().status, 'active');
  engine.activateAllNodes();
  assert.equal(engine.telemetrySummary().active, 63);
});

test('built index.html contains synced title, meta tags, Cymatic WebGL2 canvas, 2D/3D/4D modes, and Node Matrix page', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('<title>JD Studio 285 · Visual Plug-in Suite</title>'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('id="cymatic-gl"'));
  assert.ok(html.includes('id="cym-preset"'));
  assert.ok(html.includes('id="mode-4d"'));
  assert.ok(html.includes('id="fx-impulse"'));
  assert.ok(html.includes('id="fx-explode"'));
  assert.ok(html.includes('id="fx-scan"'));
  assert.ok(html.includes('id="fx-plane"'));
  assert.ok(html.includes('id="fx-wslice"'));
  assert.ok(html.includes('id="nav-nodes"'));
  assert.ok(html.includes('id="node-page"'));
  assert.ok(html.includes('id="node-canvas"'));
  assert.ok(html.includes('id="node-search"'));
  assert.ok(html.includes('createNodeEngine'));
  assert.ok(html.includes('hitTest'));
  assert.ok(html.includes('render4D'));
  assert.ok(!html.includes('/* STYLES */'));
  assert.ok(!html.includes('/* APPLICATION */'));
});
