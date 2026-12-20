// Reactive Signals + Internal 63-Agent Node Engine & Topology Renderer
// Pure reactive micro-store (inspired by Signals + OnPush fine-grained updates)

let _activeEffect = null;

function createSignal(initialValue) {
  let value = initialValue;
  const subs = new Set();
  const read = () => {
    if (_activeEffect) subs.add(_activeEffect);
    return value;
  };
  read.set = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(value) : nextValue;
    if (Object.is(value, resolved)) return;
    value = resolved;
    for (const fn of [...subs]) fn();
  };
  read.update = (updater) => read.set(updater(value));
  read.peek = () => value;
  return read;
}

function createComputed(computeFn) {
  const sig = createSignal(undefined);
  const runner = () => {
    const prev = _activeEffect;
    _activeEffect = runner;
    try {
      sig.set(computeFn());
    } finally {
      _activeEffect = prev;
    }
  };
  runner();
  const read = () => sig();
  read.peek = () => sig.peek();
  return read;
}

function createEffect(fn) {
  let cleanup = null;
  const runner = () => {
    if (typeof cleanup === 'function') cleanup();
    const prev = _activeEffect;
    _activeEffect = runner;
    try {
      cleanup = fn();
    } finally {
      _activeEffect = prev;
    }
  };
  runner();
  return () => {
    if (typeof cleanup === 'function') cleanup();
  };
}

const NODE_GROUP_ROLES = [
  'Mix Sculptor',
  'Vocal Agent',
  'Motion Shaper',
  'Master Bus',
  'Scope Probe',
  'Smart Assist',
  'Legacy Chain'
];

const NODE_PORT_LABELS = [
  ['Raw Stem', 'Sculpted Bus'],
  ['Dry Mic', 'Pocket Vox'],
  ['Mono Send', 'Stereo Wet'],
  ['Pre Master', 'Ceiling Out'],
  ['Tap Bus', 'Telemetry'],
  ['Analysis In', 'Smart Out'],
  ['OG Mic In', 'Final Print']
];

function inferAgentRole(spec) {
  const m = spec.model;
  if (m === 'cymatics') return 'Resonance Engine';
  if (m === 'legacy') return '10-Stage OG Chain';
  if (m === 'master-ai' || m === 'ai-mix' || m === 'ai-eq' || m === 'mix-assistant') return 'Neural Balancer';
  if (m === 'spectrum' || m === 'loudness' || m === 'scope' || m === 'vector' || m === 'phase' || m === 'spectrogram' || m === 'tuner') return 'Precision Analyzer';
  if (m === 'compress' || m === 'master-comp' || m === 'maximizer' || m === 'smart-dynamics' || m === 'gate') return 'Dynamics Guard';
  if (m === 'eq' || m === 'eq-dyn' || m === 'master-eq' || m === 'linear' || m === 'filter') return 'Spectral Router';
  return NODE_GROUP_ROLES[spec.group] || 'DSP Agent';
}

function buildAgentRegistry(cat = catalog, grps = groups) {
  const baseNodes = cat.map((spec, i) => {
    const grp = grps[spec.group] || ['Studio', '#78e7ff', 'RACK'];
    const ports = NODE_PORT_LABELS[spec.group] || ['In', 'Out'];
    const activeByDefault = i === 0 || spec.group === 0 || spec.group === 3 || spec.model === 'cymatics' || spec.model === 'legacy';
    return {
      index: i,
      rackNumber: spec.index,
      id: spec.id,
      model: spec.model,
      name: spec.name,
      description: spec.description,
      group: spec.group,
      groupName: grp[0],
      groupTag: grp[2],
      color: grp[1],
      role: inferAgentRole(spec),
      inPort: ports[0],
      outPort: ports[1],
      status: activeByDefault ? 'active' : 'standby',
      latencyMs: Number((0.4 + ((i * 7) % 19) * 0.18).toFixed(2)),
      loadPct: Number((8 + ((i * 11) % 34)).toFixed(1)),
      peakDb: -14.2 + ((i % 7) * 0.9),
      grDb: spec.group === 0 || spec.group === 3 ? 2.4 : 0.6,
      controls: spec.controls.map((c) => ({ ...c })),
      values: spec.controls.map((c) => c.value),
      upstream: [],
      downstream: []
    };
  });
  return baseNodes;
}

function buildDefaultEdges(agents) {
  const edges = [];
  const seen = new Set();
  const addEdge = (from, to, kind = 'signal') => {
    if (from === to || from < 0 || to < 0 || from >= agents.length || to >= agents.length) return;
    const key = from + '>' + to;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ id: key, from, to, kind });
  };

  // Group indices to form a coherent studio audio routing graph
  const byGroup = Array.from({ length: 7 }, (_, g) => agents.filter((a) => a.group === g).map((a) => a.index));

  // Sequential chains inside each stage & key studio cross-stage handoffs
  for (let g = 0; g < byGroup.length; g++) {
    const list = byGroup[g];
    for (let j = 0; j < list.length - 1; j++) {
      // Connect sequentially in 2 parallel lanes inside big groups to form clean DAG threads
      if (j + 2 < list.length && g <= 2) {
        addEdge(list[j], list[j + 2], 'signal');
      } else {
        addEdge(list[j], list[j + 1], 'signal');
      }
    }
    if (list.length > 2 && g <= 2) addEdge(list[0], list[1], 'delegate');
  }

  // Cross-stage studio bus routing:
  // Mix & Punch (0) -> Vocal Booth (1) & Sauce (2) -> Final Master (3) -> Meters & Scope (4)
  // Smart Assist (5) feeds sidechain/consult links into Mix, Master, Meters
  // Legacy Vocal Rack (6, idx 62) connects Vocal Booth -> Final Master
  const g0 = byGroup[0], g1 = byGroup[1], g2 = byGroup[2], g3 = byGroup[3], g4 = byGroup[4], g5 = byGroup[5], g6 = byGroup[6];
  if (g0.length && g1.length) {
    addEdge(g0[2] ?? g0[0], g1[0], 'handoff');
    addEdge(g0[g0.length - 1], g1[1] ?? g1[0], 'handoff');
  }
  if (g1.length && g2.length) {
    addEdge(g1[g1.length - 1], g2[0], 'handoff');
    addEdge(g1[Math.floor(g1.length / 2)], g2[Math.min(3, g2.length - 1)], 'handoff');
  }
  if (g0.length && g3.length) {
    addEdge(g0[g0.length - 1], g3[0], 'signal');
  }
  if (g2.length && g3.length) {
    addEdge(g2[g2.length - 1], g3[1] ?? g3[0], 'signal');
    addEdge(g2[Math.floor(g2.length / 2)], g3[2] ?? g3[0], 'handoff');
  }
  if (g1.length && g6.length) {
    addEdge(g1[0], g6[0], 'handoff');
    if (g3.length) addEdge(g6[0], g3[0], 'signal');
  }
  if (g3.length && g4.length) {
    addEdge(g3[g3.length - 1], g4[0], 'telemetry');
    const cymIdx = agents.findIndex((a) => a.model === 'cymatics');
    if (cymIdx >= 0) {
      addEdge(g3[Math.min(3, g3.length - 1)], cymIdx, 'telemetry');
      if (g6.length) addEdge(g6[0], cymIdx, 'telemetry');
    }
    if (g4.length > 2) addEdge(g3[Math.min(2, g3.length - 1)], g4[2], 'telemetry');
  }
  if (g5.length && g3.length) {
    addEdge(g5[0], g3[0], 'assist');
    addEdge(g5[Math.min(4, g5.length - 1)], g3[g3.length - 1], 'assist');
    if (g4.length) addEdge(g4[0], g5[0], 'telemetry');
  }

  for (const e of edges) {
    agents[e.from].downstream.push(e.to);
    agents[e.to].upstream.push(e.from);
  }
  return edges;
}

function filterAgentNodes(agents, { query = '', group = -1, status = 'all' } = {}) {
  const q = String(query || '').toLowerCase().trim();
  return agents.filter((a) => {
    if (group >= 0 && a.group !== group) return false;
    if (status && status !== 'all' && a.status !== status) return false;
    if (!q) return true;
    const hay = `${a.rackNumber} ${a.name} ${a.groupName} ${a.role} ${a.model} ${a.description}`.toLowerCase();
    return hay.includes(q);
  });
}

function buildTopologyLayout(mode, agents, edges, grps = groups) {
  const n = agents.length;
  const positions = new Array(n);
  const hubs = [];
  const stageColumns = [];

  if (mode === 'radial') {
    hubs.push({ id: 'core-hub', label: 'STUDIO 285 CORE', sub: n + ' FX AGENTS', x: 0, y: 0, r: 58, color: '#78e7ff', kind: 'core' });
    const gCounts = Array.from({ length: grps.length }, (_, g) => agents.filter((a) => a.group === g));
    const hubRadius = 215;
    for (let g = 0; g < grps.length; g++) {
      const a0 = -Math.PI / 2 + (g / grps.length) * Math.PI * 2;
      const hx = Math.cos(a0) * hubRadius;
      const hy = Math.sin(a0) * hubRadius;
      const members = gCounts[g];
      hubs.push({
        id: 'hub-' + g,
        group: g,
        label: grps[g][0],
        sub: members.length + ' NODES',
        x: hx,
        y: hy,
        r: 30,
        color: grps[g][1],
        kind: 'group'
      });

      const sectorSpan = (Math.PI * 2) / grps.length;
      const arcPad = sectorSpan * 0.84;
      members.forEach((agent, k) => {
        const ring = members.length > 9 && k % 2 === 1 ? 1 : 0;
        const frac = members.length === 1 ? 0.5 : k / (members.length - 1);
        const ang = a0 - arcPad * 0.5 + frac * arcPad;
        const dist = 360 + ring * 78;
        positions[agent.index] = {
          index: agent.index,
          x: Math.cos(ang) * dist,
          y: Math.sin(ang) * dist,
          r: agent.model === 'cymatics' || agent.model === 'legacy' ? 22 : 17,
          hubX: hx,
          hubY: hy,
          tier: ring
        };
      });
    }
  } else if (mode === 'mesh') {
    // Organic agent hand-off mesh (clustered glowing rings across wide canvas)
    const centers = [
      [-430, -170],
      [-410, 175],
      [0, -210],
      [390, -165],
      [420, 165],
      [0, 195],
      [0, 0]
    ];
    for (let g = 0; g < grps.length; g++) {
      const members = agents.filter((a) => a.group === g);
      const [cx, cy] = centers[g] || [0, 0];
      const baseR = members.length <= 2 ? 0 : 95 + members.length * 4.5;
      members.forEach((agent, k) => {
        if (members.length === 1) {
          positions[agent.index] = { index: agent.index, x: cx, y: cy, r: 26, tier: 0 };
        } else {
          const ang = (k / members.length) * Math.PI * 2 - Math.PI / 2 + g * 0.35;
          const jitterR = baseR * (0.86 + ((k * 37) % 10) * 0.032);
          positions[agent.index] = {
            index: agent.index,
            x: cx + Math.cos(ang) * jitterR,
            y: cy + Math.sin(ang) * jitterR,
            r: agent.model === 'cymatics' ? 24 : 18,
            tier: k % 2
          };
        }
      });
    }
  } else {
    // Agentic Flow DAG: clean left-to-right multi-stage processing columns
    const colOrder = [0, 1, 2, 6, 3, 4, 5];
    const colSpacing = 186;
    const totalW = (colOrder.length - 1) * colSpacing;
    colOrder.forEach((g, colIdx) => {
      const members = agents.filter((a) => a.group === g);
      const xBase = -totalW / 2 + colIdx * colSpacing;
      const splitCols = members.length > 8 ? 2 : 1;
      stageColumns.push({ group: g, label: grps[g][0], color: grps[g][1], x: xBase });
      members.forEach((agent, k) => {
        const subCol = splitCols === 2 ? k % 2 : 0;
        const row = splitCols === 2 ? Math.floor(k / 2) : k;
        const totalRows = Math.ceil(members.length / splitCols);
        const ySpacing = totalRows > 6 ? 72 : 84;
        const x = xBase + (splitCols === 2 ? (subCol === 0 ? -38 : 38) : 0);
        const y = (row - (totalRows - 1) / 2) * ySpacing;
        positions[agent.index] = {
          index: agent.index,
          x,
          y,
          r: agent.model === 'cymatics' || agent.model === 'legacy' ? 21 : 17,
          tier: colIdx
        };
      });
    });
  }

  return {
    mode,
    nodes: positions,
    edges: edges.map((e) => ({ ...e })),
    hubs,
    stageColumns
  };
}

function createNodeEngine(initialCatalog = catalog, initialGroups = groups) {
  const initialAgents = buildAgentRegistry(initialCatalog, initialGroups);
  const initialEdges = buildDefaultEdges(initialAgents);

  const agentsSignal = createSignal(initialAgents);
  const edgesSignal = createSignal(initialEdges);
  const selectedIdxSignal = createSignal(0);
  const topologyModeSignal = createSignal('flow'); // 'flow' | 'radial' | 'mesh'
  const searchQuerySignal = createSignal('');
  const groupFilterSignal = createSignal(-1);
  const statusFilterSignal = createSignal('all'); // 'all' | 'active' | 'standby' | 'bypassed'
  const logFilterSignal = createSignal('all'); // 'all' | 'signal' | 'routing' | 'desk'
  const pulseSignal = createSignal({ idx: -1, ts: 0, token: 0 });
  const eventsSignal = createSignal([
    {
      id: 1,
      ts: '00:00:01',
      level: 'SIGNAL',
      category: 'signal',
      agentIdx: 0,
      agentName: initialAgents[0].name,
      color: initialAgents[0].color,
      message: '63 FX audio agents mounted into Studio 285 signal bus.'
    },
    {
      id: 2,
      ts: '00:00:02',
      level: 'ROUTING',
      category: 'routing',
      agentIdx: initialAgents.findIndex((a) => a.model === 'legacy'),
      agentName: 'Legacy Vocal Rack',
      color: initialGroups[6][1],
      message: '10-stage OG chain linked Vocal Booth -> Final Master -> Cymatic Engine.'
    }
  ]);

  let nextEventId = 3;
  const startStamp = Date.now();
  const formatClock = () => {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join(':');
  };

  function pushEvent(category, level, agentIdx, message) {
    const list = agentsSignal.peek();
    const ag = list[agentIdx] || list[selectedIdxSignal.peek()] || list[0];
    const entry = {
      id: nextEventId++,
      ts: formatClock(),
      elapsedMs: Date.now() - startStamp,
      level,
      category,
      agentIdx: ag ? ag.index : 0,
      agentName: ag ? ag.name : 'Studio Core',
      color: ag ? ag.color : '#78e7ff',
      message
    };
    eventsSignal.update((prev) => [entry, ...prev].slice(0, 80));
  }

  const filteredAgents = createComputed(() =>
    filterAgentNodes(agentsSignal(), {
      query: searchQuerySignal(),
      group: groupFilterSignal(),
      status: statusFilterSignal()
    })
  );

  const selectedAgent = createComputed(() => {
    const list = agentsSignal();
    const idx = selectedIdxSignal();
    return list[idx] || list[0];
  });

  const filteredEvents = createComputed(() => {
    const f = logFilterSignal();
    const list = eventsSignal();
    return f === 'all' ? list : list.filter((ev) => ev.category === f);
  });

  const telemetrySummary = createComputed(() => {
    const list = agentsSignal();
    let active = 0, standby = 0, bypassed = 0, loadSum = 0, latSum = 0;
    for (const a of list) {
      if (a.status === 'active') {
        active++;
        loadSum += a.loadPct;
        latSum += a.latencyMs;
      } else if (a.status === 'bypassed') {
        bypassed++;
      } else {
        standby++;
      }
    }
    return {
      total: list.length,
      active,
      standby,
      bypassed,
      avgLoadPct: active ? Number((loadSum / active).toFixed(1)) : 0,
      chainLatencyMs: Number(latSum.toFixed(1))
    };
  });

  function selectNode(idx, source = 'matrix') {
    if (!Number.isInteger(idx) || idx < 0 || idx >= agentsSignal.peek().length) return;
    if (selectedIdxSignal.peek() === idx) return;
    selectedIdxSignal.set(idx);
    const ag = agentsSignal.peek()[idx];
    if (source !== 'silent') {
      pushEvent('signal', 'FOCUS', idx, `${ag.name} focused (${ag.role}) via ${source}.`);
    }
  }

  function setNodeStatus(idx, nextStatus, silent = false) {
    agentsSignal.update((list) =>
      list.map((a) => (a.index === idx ? { ...a, status: nextStatus } : a))
    );
    const ag = agentsSignal.peek()[idx];
    if (!silent && ag) {
      pushEvent(
        'routing',
        nextStatus === 'bypassed' ? 'BYPASS' : nextStatus === 'active' ? 'ACTIVE' : 'STANDBY',
        idx,
        `${ag.name} switched to ${nextStatus.toUpperCase()}.`
      );
    }
  }

  function toggleBypass(idx) {
    const ag = agentsSignal.peek()[idx];
    if (!ag) return;
    setNodeStatus(idx, ag.status === 'bypassed' ? 'active' : 'bypassed');
  }

  function soloNode(idx) {
    const target = agentsSignal.peek()[idx];
    if (!target) return;
    const peers = new Set([idx, ...target.upstream, ...target.downstream]);
    agentsSignal.update((list) =>
      list.map((a) => ({
        ...a,
        status: peers.has(a.index) ? 'active' : 'standby'
      }))
    );
    pushEvent('routing', 'SOLO', idx, `Isolated signal chain around ${target.name} (${peers.size} linked nodes active).`);
  }

  function activateAllNodes() {
    agentsSignal.update((list) => list.map((a) => ({ ...a, status: 'active' })));
    pushEvent('routing', 'BUS', selectedIdxSignal.peek(), 'All 63 effect agents armed active across the studio bus.');
  }

  function resetAllToDefaults() {
    const fresh = buildAgentRegistry(initialCatalog, initialGroups);
    agentsSignal.set(fresh);
    pushEvent('desk', 'RESET', selectedIdxSignal.peek(), 'Studio agent matrix reset to factory defaults.');
  }

  let lastKnobLogAt = 0;
  function syncKnob(idx, pIdx, value, label, formattedVal) {
    agentsSignal.update((list) =>
      list.map((a) => {
        if (a.index !== idx) return a;
        const nextVals = [...a.values];
        nextVals[pIdx] = value;
        const ctrl = a.controls[pIdx];
        const norm = ctrl ? (value - ctrl.min) / Math.max(1e-6, ctrl.max - ctrl.min) : 0.5;
        const nextLoad = Number(Math.max(4, Math.min(92, a.loadPct * 0.7 + norm * 24 + 5)).toFixed(1));
        return {
          ...a,
          values: nextVals,
          status: a.status === 'bypassed' ? 'bypassed' : 'active',
          loadPct: nextLoad
        };
      })
    );
    const now = Date.now();
    if (now - lastKnobLogAt > 280) {
      lastKnobLogAt = now;
      pushEvent('desk', 'DESK SYNC', idx, `${label} -> ${formattedVal}`);
    }
  }

  function syncResetSingle(idx) {
    agentsSignal.update((list) =>
      list.map((a) =>
        a.index === idx ? { ...a, values: a.controls.map((c) => c.value) } : a
      )
    );
    pushEvent('desk', 'RESET', idx, '6 desk knobs restored to rack baseline.');
  }

  function fireSignalPulse(idx = selectedIdxSignal.peek(), originLabel = 'Node Trigger') {
    const targetIdx = idx >= 0 && idx < agentsSignal.peek().length ? idx : 0;
    const prev = pulseSignal.peek();
    pulseSignal.set({ idx: targetIdx, ts: Date.now(), token: prev.token + 1 });
    setNodeStatus(targetIdx, 'active', true);
    const ag = agentsSignal.peek()[targetIdx];
    pushEvent('signal', 'PULSE', targetIdx, `${originLabel} routed beat transient through ${ag.name} -> ${ag.downstream.length} downstream node(s).`);
  }

  function updateLiveDsp(idx, frameData, vals) {
    if (!frameData) return;
    let peak = -16;
    if (typeof frameData.rms === 'number') peak = -32 + frameData.rms * 30;
    else if (typeof frameData.liveIn === 'number') peak = frameData.liveIn;
    else if (typeof frameData.value === 'number') peak = -24 + Math.abs(frameData.value) * 20;
    const gr = typeof frameData.grDb === 'number' ? frameData.grDb : 0;
    agentsSignal.update((list) => {
      const a = list[idx];
      if (!a) return list;
      const next = [...list];
      next[idx] = {
        ...a,
        values: vals ? [...vals] : a.values,
        peakDb: Number(peak.toFixed(1)),
        grDb: Number(gr.toFixed(1))
      };
      return next;
    });
  }

  return {
    agents: agentsSignal,
    edges: edgesSignal,
    selectedIdx: selectedIdxSignal,
    topologyMode: topologyModeSignal,
    searchQuery: searchQuerySignal,
    groupFilter: groupFilterSignal,
    statusFilter: statusFilterSignal,
    logFilter: logFilterSignal,
    pulse: pulseSignal,
    events: eventsSignal,
    filteredAgents,
    selectedAgent,
    filteredEvents,
    telemetrySummary,
    selectNode,
    setNodeStatus,
    toggleBypass,
    soloNode,
    activateAllNodes,
    resetAllToDefaults,
    syncKnob,
    syncResetSingle,
    fireSignalPulse,
    updateLiveDsp,
    pushEvent,
    setTopologyMode: (m) => {
      if (m === 'flow' || m === 'radial' || m === 'mesh') {
        topologyModeSignal.set(m);
        pushEvent('routing', 'VIEW', selectedIdxSignal.peek(), `Topology switched to ${m.toUpperCase()} layout.`);
      }
    },
    setSearch: (q) => searchQuerySignal.set(String(q || '')),
    setGroupFilter: (g) => groupFilterSignal.set(Number(g)),
    setStatusFilter: (s) => statusFilterSignal.set(s || 'all'),
    setLogFilter: (lf) => logFilterSignal.set(lf || 'all')
  };
}

function createNodeMatrixUI(engine, hooks = {}) {
  const canvas = document.getElementById('node-canvas');
  const listEl = document.getElementById('node-agent-list');
  const countEl = document.getElementById('node-list-count');
  const searchEl = document.getElementById('node-search');
  const groupEl = document.getElementById('node-group-filter');
  const statusWrap = document.getElementById('node-status-filter');
  const topoWrap = document.getElementById('node-topo-modes');
  const summaryEl = document.getElementById('node-summary-bar');
  const inspectorEl = document.getElementById('node-inspector');
  const streamEl = document.getElementById('node-stream-list');
  const streamFilterWrap = document.getElementById('node-stream-filters');
  if (!canvas || !listEl) return { refreshNow() {}, destroy() {} };

  const ctx = canvas.getContext('2d');
  let camX = 0, camY = 0, camZoom = 0.62, hoverNode = -1, raf = 0, timerId = 0, tick = 0, lastMs = 0, autoFit = true;
  let cachedMode = '', cachedLayout = null;
  let drag = null;
  const fitButton = document.getElementById('node-fit');
  const minZoom = 0.14;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isPageVisible() {
    return document.body.dataset.page === 'nodes' && !document.hidden;
  }

  function ensureLayout() {
    const mode = engine.topologyMode();
    if (mode !== cachedMode || !cachedLayout) {
      cachedMode = mode;
      cachedLayout = buildTopologyLayout(mode, engine.agents.peek(), engine.edges.peek(), groups);
    }
    return cachedLayout;
  }

  function setAutoFit(enabled) {
    autoFit = enabled;
    fitButton?.setAttribute('aria-pressed', String(enabled));
  }

  function fitView(forceMode = engine.topologyMode()) {
    const layout = forceMode === cachedMode && cachedLayout ? cachedLayout : buildTopologyLayout(forceMode, engine.agents.peek(), engine.edges.peek(), groups);
    cachedMode = forceMode;
    cachedLayout = layout;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const nd of layout.nodes) {
      if (!nd) continue;
      if (nd.x - 56 < minX) minX = nd.x - 56;
      if (nd.x + 56 > maxX) maxX = nd.x + 56;
      if (nd.y - 44 < minY) minY = nd.y - 44;
      if (nd.y + 52 > maxY) maxY = nd.y + 52;
    }
    if (!Number.isFinite(minX)) {
      camX = 0; camY = 0; camZoom = 0.68;
      return;
    }
    camX = (minX + maxX) * 0.5;
    camY = (minY + maxY) * 0.5;
    const rc = canvas.getBoundingClientRect();
    const vw = rc.width > 120 ? rc.width : 760;
    const vh = rc.height > 120 ? rc.height : 580;
    const spanW = Math.max(200, maxX - minX);
    const spanH = Math.max(200, maxY - minY);
    camZoom = Math.max(minZoom, Math.min(1.05, Math.min((vw - 36) / spanW, (vh - 44) / spanH)));
  }
  fitView('flow');

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round(rect.width * dpr));
    const h = Math.max(260, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function screenToWorld(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (cx - rect.width * 0.5) / camZoom + camX,
      y: (cy - rect.height * 0.5) / camZoom + camY
    };
  }

  function hitTestCanvas(cx, cy) {
    const layout = ensureLayout();
    const pt = screenToWorld(cx, cy);
    let best = -1, bestDist = Infinity;
    for (const nd of layout.nodes) {
      if (!nd) continue;
      const d = Math.hypot(pt.x - nd.x, pt.y - nd.y);
      const hitR = nd.r + 10 / Math.max(0.4, camZoom);
      if (d <= hitR && d < bestDist) {
        best = nd.index;
        bestDist = d;
      }
    }
    return best;
  }

  function drawNodeGlyph(c, x, y, r, group, color) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 1.6;
    c.beginPath();
    const s = r * 0.42;
    if (group === 0) {
      // EQ / Mix fader sliders
      c.moveTo(-s, s * 0.6); c.lineTo(-s, -s * 0.6);
      c.moveTo(0, s * 0.8); c.lineTo(0, -s * 0.8);
      c.moveTo(s, s * 0.5); c.lineTo(s, -s * 0.7);
      c.stroke();
      c.fillRect(-s - 2, -2, 4, 4);
      c.fillRect(-2, -s * 0.45, 4, 4);
      c.fillRect(s - 2, 1, 4, 4);
    } else if (group === 1) {
      // Vocal waveform pulse
      c.moveTo(-s * 1.1, 0);
      c.lineTo(-s * 0.45, -s * 0.8);
      c.lineTo(0, s * 0.85);
      c.lineTo(s * 0.5, -s * 0.55);
      c.lineTo(s * 1.1, 0);
      c.stroke();
    } else if (group === 2) {
      // Sauce & Motion orbit
      c.arc(0, 0, s * 0.72, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(s * 0.5, -s * 0.45, 2.2, 0, Math.PI * 2);
      c.fill();
    } else if (group === 3) {
      // Master limiter crown/layers
      c.moveTo(-s, s * 0.35); c.lineTo(0, -s * 0.7); c.lineTo(s, s * 0.35); c.closePath();
      c.stroke();
      c.beginPath(); c.moveTo(-s, s * 0.8); c.lineTo(s, s * 0.8); c.stroke();
    } else if (group === 4) {
      // Scope / Cymatic crosshairs
      c.arc(0, 0, s * 0.75, 0, Math.PI * 2);
      c.moveTo(-s, 0); c.lineTo(s, 0);
      c.moveTo(0, -s); c.lineTo(0, s);
      c.stroke();
    } else if (group === 5) {
      // Smart Assist 4-point spark
      c.moveTo(0, -s); c.lineTo(s * 0.3, -s * 0.3); c.lineTo(s, 0); c.lineTo(s * 0.3, s * 0.3);
      c.lineTo(0, s); c.lineTo(-s * 0.3, s * 0.3); c.lineTo(-s, 0); c.lineTo(-s * 0.3, -s * 0.3);
      c.closePath();
      c.stroke();
    } else {
      // Legacy Rack stack
      c.rect(-s, -s * 0.75, s * 2, s * 0.55);
      c.rect(-s, s * 0.15, s * 2, s * 0.55);
      c.stroke();
    }
    c.restore();
  }

  function renderCanvas() {
    if (!isPageVisible()) return;
    resizeCanvas();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const layout = ensureLayout();
    const agents = engine.agents.peek();
    const selIdx = engine.selectedIdx.peek();
    const selAgent = agents[selIdx] || agents[0];
    const query = engine.searchQuery.peek().toLowerCase().trim();
    const matchSet = new Set(engine.filteredAgents.peek().map((a) => a.index));
    const pulse = engine.pulse.peek();
    const pulseElapsed = (Date.now() - pulse.ts) / 1000;
    const pulseBoost = pulse.ts && pulseElapsed < 2.2 ? 1 - pulseElapsed / 2.2 : 0;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Background mesh grid
    ctx.fillStyle = '#060b16';
    ctx.fillRect(0, 0, w, h);

    const gridGap = 36 * camZoom;
    if (gridGap >= 14) {
      ctx.strokeStyle = 'rgba(72, 102, 145, 0.11)';
      ctx.lineWidth = 1;
      const offX = ((w * 0.5 - camX * camZoom) % gridGap + gridGap) % gridGap;
      const offY = ((h * 0.5 - camY * camZoom) % gridGap + gridGap) % gridGap;
      ctx.beginPath();
      for (let gx = offX; gx < w; gx += gridGap) {
        ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
      }
      for (let gy = offY; gy < h; gy += gridGap) {
        ctx.moveTo(0, gy); ctx.lineTo(w, gy);
      }
      ctx.stroke();
    }

    // Apply camera transform
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camX, -camY);

    // Radial concentric guide rings or Flow lane guides
    if (layout.mode === 'radial') {
      ctx.strokeStyle = 'rgba(120, 231, 255, 0.10)';
      ctx.lineWidth = 1;
      for (const rad of [215, 360, 438]) {
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Hub spokes & category connections
      for (const hub of layout.hubs) {
        if (hub.kind === 'group') {
          ctx.strokeStyle = hub.color + '44';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(hub.x, hub.y);
          ctx.stroke();
        }
      }
      for (const nd of layout.nodes) {
        if (!nd) continue;
        const ag = agents[nd.index];
        ctx.strokeStyle = ag.status === 'bypassed' ? 'rgba(90,110,140,0.22)' : ag.color + '3a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(nd.hubX, nd.hubY);
        const mx = (nd.hubX + nd.x) * 0.5;
        const my = (nd.hubY + nd.y) * 0.5;
        ctx.quadraticCurveTo(mx * 0.94, my * 0.94, nd.x, nd.y);
        ctx.stroke();
      }
    } else if (layout.mode === 'flow') {
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Consolas, monospace';
      ctx.textAlign = 'center';
      for (const col of layout.stageColumns) {
        ctx.strokeStyle = col.color + '24';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(col.x, -420);
        ctx.lineTo(col.x, 420);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = col.color + 'cc';
        ctx.fillText(col.label.toUpperCase(), col.x, -432);
      }
    }

    // Signal routing bezier edges + animated signal packets
    const selUpstream = new Set(selAgent.upstream);
    const selDownstream = new Set(selAgent.downstream);

    for (let ei = 0; ei < layout.edges.length; ei++) {
      const e = layout.edges[ei];
      const p1 = layout.nodes[e.from];
      const p2 = layout.nodes[e.to];
      if (!p1 || !p2) continue;
      const aFrom = agents[e.from];
      const aTo = agents[e.to];
      const isLiveEdge = aFrom.status !== 'bypassed' && aTo.status !== 'bypassed';
      const isFocusedEdge = e.from === selIdx || e.to === selIdx;

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5;
      const curveOffset = layout.mode === 'flow' ? Math.sin(ei * 1.3) * 18 : Math.min(48, Math.hypot(dx, dy) * 0.16) * (ei % 2 ? 1 : -1);
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = (-dy / len) * curveOffset;
      const ny = (dx / len) * curveOffset;
      const cpx = mx + nx;
      const cpy = my + ny;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(cpx, cpy, p2.x, p2.y);

      if (isFocusedEdge) {
        ctx.strokeStyle = e.to === selIdx ? '#78e7ff' : '#ffd08a';
        ctx.lineWidth = 2.4;
      } else if (isLiveEdge) {
        ctx.strokeStyle = aFrom.color + (aFrom.status === 'active' || aTo.status === 'active' ? '5c' : '29');
        ctx.lineWidth = aFrom.status === 'active' ? 1.45 : 1.0;
      } else {
        ctx.strokeStyle = 'rgba(105, 125, 155, 0.18)';
        ctx.lineWidth = 0.9;
      }

      if (!isLiveEdge) ctx.setLineDash([4, 5]);
      else if (e.kind === 'assist' || e.kind === 'telemetry') ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving signal packet dot along active or focused edges
      if (isLiveEdge && (aFrom.status === 'active' || isFocusedEdge)) {
        const speed = isFocusedEdge ? 0.58 + pulseBoost * 0.9 : 0.28;
        const u = ((tick * speed + ei * 0.19) % 1);
        const inv = 1 - u;
        const px = inv * inv * p1.x + 2 * inv * u * cpx + u * u * p2.x;
        const py = inv * inv * p1.y + 2 * inv * u * cpy + u * u * p2.y;
        ctx.fillStyle = isFocusedEdge ? '#ffffff' : aFrom.color;
        ctx.beginPath();
        ctx.arc(px, py, isFocusedEdge ? 3.4 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Radial Hubs (in Radial view)
    for (const hub of layout.hubs) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, hub.r, 0, Math.PI * 2);
      ctx.fillStyle = hub.kind === 'core' ? '#091426' : '#0b1526';
      ctx.fill();
      ctx.lineWidth = hub.kind === 'core' ? 2.4 : 1.8;
      ctx.strokeStyle = hub.color;
      ctx.stroke();
      ctx.fillStyle = '#eef3ff';
      ctx.textAlign = 'center';
      ctx.font = hub.kind === 'core' ? '700 12px ui-monospace, monospace' : '700 10px system-ui, sans-serif';
      ctx.fillText(hub.label, hub.x, hub.y - 2);
      ctx.fillStyle = hub.color;
      ctx.font = '600 9px ui-monospace, monospace';
      ctx.fillText(hub.sub, hub.x, hub.y + 12);
      ctx.restore();
    }

    // All 63 Effect Agent Nodes
    for (let i = 0; i < layout.nodes.length; i++) {
      const nd = layout.nodes[i];
      if (!nd) continue;
      const ag = agents[i];
      const isSelected = i === selIdx;
      const isHover = i === hoverNode;
      const isPeer = selUpstream.has(i) || selDownstream.has(i);
      const inFilter = matchSet.has(i);
      const dimmed = !inFilter && !isSelected;

      ctx.save();
      if (dimmed) ctx.globalAlpha = query ? 0.2 : 0.28;

      // Halo glow for selected, pulsed, or hovered nodes (lightweight concentric halo)
      if (isSelected || isHover || (pulse.idx === i && pulseBoost > 0.02)) {
        const glowR = nd.r + (isSelected ? 10 + pulseBoost * 9 : 6);
        ctx.fillStyle = ag.color + '26';
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer ring (double ring aesthetic matching reference screenshots)
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, nd.r + 3.5, 0, Math.PI * 2);
      ctx.strokeStyle = isSelected ? '#ffffff' : ag.status === 'bypassed' ? '#4a5c78' : ag.color + (isPeer ? 'cc' : '66');
      ctx.lineWidth = isSelected ? 2.2 : 1.1;
      ctx.stroke();

      // Main circle fill + inner ring
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, nd.r, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#142540' : '#0a1220';
      ctx.fill();
      ctx.lineWidth = isSelected ? 2.2 : 1.5;
      ctx.strokeStyle = ag.status === 'bypassed' ? '#586882' : ag.color;
      ctx.stroke();

      // Inner glyph
      drawNodeGlyph(ctx, nd.x, nd.y, nd.r, ag.group, ag.status === 'bypassed' ? '#6d7f9c' : ag.color);

      // Status indicator dot on node shoulder
      ctx.beginPath();
      ctx.arc(nd.x + nd.r * 0.72, nd.y - nd.r * 0.72, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = ag.status === 'active' ? '#39d7a8' : ag.status === 'bypassed' ? '#e5687a' : '#8ea7c7';
      ctx.fill();

      // Node index & name label when legible
      if (camZoom >= 0.38 || isSelected || isHover || isPeer) {
        ctx.fillStyle = isSelected ? '#ffffff' : '#dce8fa';
        ctx.font = (isSelected ? '700 ' : '600 ') + '10.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ag.name, nd.x, nd.y + nd.r + 15);
      }
      if (isSelected || isHover) {
        ctx.fillStyle = ag.color;
        ctx.font = '600 8.5px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('#' + String(ag.rackNumber).padStart(2, '0') + ' · ' + ag.role.toUpperCase(), nd.x, nd.y + nd.r + 27);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(ms) {
    raf = 0;
    if (!isPageVisible() || reducedMotion) {
      lastMs = 0;
      return;
    }
    const dt = Math.min(0.12, Math.max(0.02, (ms - (lastMs || ms)) / 1000));
    lastMs = ms;
    tick += dt;
    renderCanvas();
    timerId = setTimeout(() => {
      timerId = 0;
      if (isPageVisible() && !reducedMotion) raf = requestAnimationFrame(loop);
    }, 75);
  }

  function startLoop() {
    if (!raf && !timerId && isPageVisible() && !reducedMotion) raf = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (timerId) {
      clearTimeout(timerId);
      timerId = 0;
    }
    lastMs = 0;
  }

  // DOM List, Inspector & Signal Stream bound cleanly via Signals (OnPush-style targeted updates)
  function renderAgentDirectory() {
    const filtered = engine.filteredAgents();
    const selIdx = engine.selectedIdx();
    if (countEl) countEl.textContent = String(filtered.length).padStart(2, '0') + ' / ' + engine.agents.peek().length;

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'node-empty';
      const p = document.createElement('p');
      p.textContent = 'No audio agents match this filter.';
      const clr = document.createElement('button');
      clr.type = 'button';
      clr.textContent = 'Clear Filters';
      clr.addEventListener('click', () => {
        engine.setSearch('');
        engine.setGroupFilter(-1);
        engine.setStatusFilter('all');
        if (searchEl) searchEl.value = '';
        if (groupEl) groupEl.value = '-1';
      });
      empty.append(p, clr);
      listEl.replaceChildren(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const ag of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node-agent-row';
      btn.dataset.nodeIdx = String(ag.index);
      btn.setAttribute('aria-current', String(ag.index === selIdx));
      btn.style.setProperty('--node-color', ag.color);

      const num = document.createElement('span');
      num.className = 'node-num';
      num.textContent = String(ag.rackNumber).padStart(2, '0');

      const main = document.createElement('div');
      main.className = 'node-row-main';
      const title = document.createElement('strong');
      title.textContent = ag.name;
      const meta = document.createElement('span');
      meta.textContent = ag.groupName + ' · ' + ag.role;
      main.append(title, meta);

      const st = document.createElement('span');
      st.className = 'node-status-tag is-' + ag.status;
      st.textContent = ag.status === 'active' ? 'ON' : ag.status === 'bypassed' ? 'BYP' : 'STBY';

      btn.append(num, main, st);
      btn.addEventListener('click', () => {
        engine.selectNode(ag.index, 'directory');
      });
      frag.append(btn);
    }
    listEl.replaceChildren(frag);
  }

  function renderSummary() {
    if (!summaryEl) return;
    const sum = engine.telemetrySummary();
    const mode = engine.topologyMode();
    summaryEl.innerHTML =
      `<span><b>${sum.active}</b> Active</span>` +
      `<span><b>${sum.standby}</b> Standby</span>` +
      `<span><b>${sum.bypassed}</b> Bypassed</span>` +
      `<span>Load <b>${sum.avgLoadPct}%</b></span>` +
      `<span>Chain <b>${sum.chainLatencyMs} ms</b></span>` +
      `<span>View <b>${mode.toUpperCase()}</b></span>`;
  }

  function renderInspector() {
    if (!inspectorEl) return;
    const ag = engine.selectedAgent();
    const all = engine.agents.peek();
    const upNames = ag.upstream.slice(0, 3).map((i) => all[i]?.name).filter(Boolean);
    const downNames = ag.downstream.slice(0, 3).map((i) => all[i]?.name).filter(Boolean);

    inspectorEl.replaceChildren();

    const head = document.createElement('div');
    head.className = 'node-insp-head';
    const idBox = document.createElement('div');
    const ey = document.createElement('p');
    ey.className = 'eyebrow';
    ey.style.color = ag.color;
    ey.textContent = '#' + String(ag.rackNumber).padStart(2, '0') + ' / ' + ag.groupName.toUpperCase();
    const title = document.createElement('h3');
    title.textContent = ag.name;
    const roleLine = document.createElement('p');
    roleLine.className = 'node-insp-role';
    roleLine.textContent = ag.role + ' · ' + ag.inPort + ' -> ' + ag.outPort;
    idBox.append(ey, title, roleLine);

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'node-open-btn';
    openBtn.id = 'node-open-booth';
    openBtn.textContent = 'Open in Booth';
    openBtn.addEventListener('click', () => {
      if (typeof hooks.openInBooth === 'function') hooks.openInBooth(ag.index);
    });
    head.append(idBox, openBtn);

    const desc = document.createElement('p');
    desc.className = 'node-insp-desc';
    desc.textContent = ag.description;

    // Quick Node Actions
    const actions = document.createElement('div');
    actions.className = 'node-insp-actions';
    const bypBtn = document.createElement('button');
    bypBtn.type = 'button';
    bypBtn.id = 'node-toggle-bypass';
    bypBtn.setAttribute('aria-pressed', String(ag.status === 'bypassed'));
    bypBtn.textContent = ag.status === 'bypassed' ? 'Enable Agent' : 'Bypass';
    bypBtn.addEventListener('click', () => engine.toggleBypass(ag.index));

    const soloBtn = document.createElement('button');
    soloBtn.type = 'button';
    soloBtn.id = 'node-solo-chain';
    soloBtn.textContent = 'Solo Chain';
    soloBtn.addEventListener('click', () => engine.soloNode(ag.index));

    const trigBtn = document.createElement('button');
    trigBtn.type = 'button';
    trigBtn.id = 'node-fire-pulse';
    trigBtn.textContent = 'Fire Signal';
    trigBtn.addEventListener('click', () => {
      engine.fireSignalPulse(ag.index, 'Inspector Trigger');
      if (typeof hooks.fireBoothPulse === 'function') hooks.fireBoothPulse(ag.index);
    });
    actions.append(bypBtn, soloBtn, trigBtn);

    // Live Telemetry Grid (tabular-nums)
    const stats = document.createElement('div');
    stats.className = 'node-stat-grid';
    const statItems = [
      ['Status', ag.status.toUpperCase()],
      ['DSP Load', ag.loadPct.toFixed(1) + '%'],
      ['Latency', ag.latencyMs.toFixed(2) + ' ms'],
      ['Peak Level', ag.peakDb.toFixed(1) + ' dBFS']
    ];
    for (const [k, v] of statItems) {
      const cell = document.createElement('div');
      const sp = document.createElement('span');
      sp.textContent = k;
      const st = document.createElement('strong');
      st.textContent = v;
      cell.append(sp, st);
      stats.append(cell);
    }

    // Signal Routing I/O Handoff Chips (clickable peer jumps)
    const routing = document.createElement('div');
    routing.className = 'node-io-grid';
    const buildIoCol = (label, ids) => {
      const col = document.createElement('div');
      const cap = document.createElement('span');
      cap.className = 'node-io-label';
      cap.textContent = label;
      col.append(cap);
      if (!ids.length) {
        const none = document.createElement('em');
        none.textContent = 'Bus Entry';
        col.append(none);
      } else {
        for (const pid of ids) {
          const peer = all[pid];
          if (!peer) continue;
          const link = document.createElement('button');
          link.type = 'button';
          link.className = 'node-peer-btn';
          link.textContent = peer.name;
          link.addEventListener('click', () => engine.selectNode(peer.index, 'routing edge'));
          col.append(link);
        }
      }
      return col;
    };
    routing.append(
      buildIoCol('Upstream Input (' + ag.upstream.length + ')', ag.upstream.slice(0, 3)),
      buildIoCol('Downstream Out (' + ag.downstream.length + ')', ag.downstream.slice(0, 3))
    );

    // Synced 6 Studio Desk Parameters readout
    const knobsWrap = document.createElement('div');
    knobsWrap.className = 'node-desk-knobs';
    ag.controls.forEach((ctrl, pIdx) => {
      const row = document.createElement('div');
      const val = ag.values[pIdx] ?? ctrl.value;
      const txt = Number.isInteger(val) ? val + ctrl.unit : Number(val).toFixed(1) + ctrl.unit;
      const lbl = document.createElement('span');
      lbl.textContent = ctrl.label;
      const out = document.createElement('strong');
      out.textContent = txt;
      row.append(lbl, out);
      knobsWrap.append(row);
    });

    inspectorEl.append(head, desc, actions, stats, routing, knobsWrap);
  }

  function renderStream() {
    if (!streamEl) return;
    const evs = engine.filteredEvents();
    const frag = document.createDocumentFragment();
    for (const ev of evs.slice(0, 24)) {
      const row = document.createElement('div');
      row.className = 'node-stream-row';
      const ts = document.createElement('span');
      ts.className = 'stream-ts';
      ts.textContent = ev.ts;

      const lvl = document.createElement('span');
      lvl.className = 'stream-lvl is-' + ev.category;
      lvl.textContent = ev.level;

      const who = document.createElement('button');
      who.type = 'button';
      who.className = 'stream-agent';
      who.style.color = ev.color;
      who.textContent = ev.agentName;
      who.addEventListener('click', () => engine.selectNode(ev.agentIdx, 'stream log'));

      const msg = document.createElement('span');
      msg.className = 'stream-msg';
      msg.textContent = ev.message;

      row.append(ts, lvl, who, msg);
      frag.append(row);
    }
    streamEl.replaceChildren(frag);
  }

  function syncToolbarPressedStates() {
    const mode = engine.topologyMode();
    if (topoWrap) {
      topoWrap.querySelectorAll('button[data-topo]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.topo === mode))
      );
    }
    const st = engine.statusFilter();
    if (statusWrap) {
      statusWrap.querySelectorAll('button[data-status]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.status === st))
      );
    }
    const lf = engine.logFilter();
    if (streamFilterWrap) {
      streamFilterWrap.querySelectorAll('button[data-log]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.log === lf))
      );
    }
  }

  // Populate group select options once
  if (groupEl && !groupEl.options.length) {
    groupEl.add(new Option('All Categories (63)', '-1'));
    groups.forEach((g, idx) => groupEl.add(new Option(g[0], String(idx))));
  }

  searchEl?.addEventListener('input', (e) => engine.setSearch(e.target.value));
  searchEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = engine.filteredAgents.peek()[0];
      if (first) engine.selectNode(first.index, 'search enter');
    }
  });
  groupEl?.addEventListener('change', (e) => engine.setGroupFilter(Number(e.target.value)));

  statusWrap?.querySelectorAll('button[data-status]').forEach((b) =>
    b.addEventListener('click', () => engine.setStatusFilter(b.dataset.status))
  );
  topoWrap?.querySelectorAll('button[data-topo]').forEach((b) =>
    b.addEventListener('click', () => {
      const m = b.dataset.topo;
      engine.setTopologyMode(m);
      setAutoFit(true);
      fitView(m);
      renderCanvas();
    })
  );
  streamFilterWrap?.querySelectorAll('button[data-log]').forEach((b) =>
    b.addEventListener('click', () => engine.setLogFilter(b.dataset.log))
  );

  document.getElementById('node-zoom-in')?.addEventListener('click', () => {
    setAutoFit(false);
    camZoom = Math.min(2.2, camZoom * 1.18);
    renderCanvas();
  });
  document.getElementById('node-zoom-out')?.addEventListener('click', () => {
    setAutoFit(false);
    camZoom = Math.max(minZoom, camZoom / 1.18);
    renderCanvas();
  });
  fitButton?.addEventListener('click', () => {
    setAutoFit(true);
    fitView(engine.topologyMode());
    renderCanvas();
  });
  document.getElementById('node-arm-all')?.addEventListener('click', () => engine.activateAllNodes());
  document.getElementById('node-pulse-btn')?.addEventListener('click', () => {
    const idx = engine.selectedIdx.peek();
    engine.fireSignalPulse(idx, 'Bus Trigger');
    if (typeof hooks.fireBoothPulse === 'function') hooks.fireBoothPulse(idx);
  });

  // Canvas pointer pan, click to select, dblclick to open in Booth
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType !== 'touch') return;
    const rc = canvas.getBoundingClientRect();
    const cx = e.clientX - rc.left, cy = e.clientY - rc.top;
    const hit = hitTestCanvas(cx, cy);
    drag = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      startCamX: camX,
      startCamY: camY,
      hit,
      moved: false
    };
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rc = canvas.getBoundingClientRect();
    const cx = e.clientX - rc.left, cy = e.clientY - rc.top;
    if (drag && drag.id === e.pointerId) {
      const dist = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
      if (dist > 5) drag.moved = true;
      if (drag.moved) {
        setAutoFit(false);
        camX = drag.startCamX - (e.clientX - drag.sx) / camZoom;
        camY = drag.startCamY - (e.clientY - drag.sy) / camZoom;
        renderCanvas();
      }
      return;
    }
    const prev = hoverNode;
    hoverNode = hitTestCanvas(cx, cy);
    canvas.style.cursor = hoverNode >= 0 ? 'pointer' : 'grab';
    if (prev !== hoverNode) renderCanvas();
  });

  const endPointer = (e, isUp) => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    if (isUp && !d.moved && d.hit >= 0) {
      engine.selectNode(d.hit, 'node graph');
      const layout = ensureLayout();
      const target = layout.nodes[d.hit];
      if (target) renderCanvas();
    }
  };
  canvas.addEventListener('pointerup', (e) => endPointer(e, true));
  canvas.addEventListener('pointercancel', (e) => endPointer(e, false));
  canvas.addEventListener('dblclick', (e) => {
    const rc = canvas.getBoundingClientRect();
    const hit = hitTestCanvas(e.clientX - rc.left, e.clientY - rc.top);
    if (hit >= 0) {
      engine.selectNode(hit, 'graph double-click');
      if (typeof hooks.openInBooth === 'function') hooks.openInBooth(hit);
    }
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (document.activeElement !== canvas || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      setAutoFit(false);
      camZoom = Math.max(minZoom, Math.min(2.2, camZoom * factor));
      renderCanvas();
    },
    { passive: false }
  );

  // Fine-grained reactive subscriptions
  const unsubs = [
    createEffect(renderAgentDirectory),
    createEffect(renderSummary),
    createEffect(renderInspector),
    createEffect(renderStream),
    createEffect(syncToolbarPressedStates)
  ];

  const ro = new ResizeObserver(() => {
    if (!isPageVisible()) return;
    if (autoFit) fitView();
    renderCanvas();
  });
  ro.observe(canvas);

  return {
    onShow() {
      resizeCanvas();
      if (autoFit) fitView();
      renderCanvas();
      startLoop();
    },
    onHide() {
      stopLoop();
    },
    refreshNow() {
      if (isPageVisible()) renderCanvas();
    },
    destroy() {
      stopLoop();
      ro.disconnect();
      unsubs.forEach((u) => u());
    }
  };
}
