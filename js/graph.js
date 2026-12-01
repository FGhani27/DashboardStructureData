(function () {
  const { h } = DS;
  const tr = DS.t;
  const R = 22;
  const MAX_NODES = 12;
  const LETTERS = 'ABCDEFGHIJKL';
  let nodes, edgeSet, svg, edgeLayer, nodeLayer, host, ui;
  let nodeEls, edgeEls, adjList, frontierEl, frontierTitle, orderEl;

  const CODE = {
    bfs: [
      'BFS(start):',
      '  visited = {start}; q = queue [start]',
      '  while q not empty:',
      '    u = q.dequeue()',
      '    visit(u)',
      '    for v in neighbors(u):',
      '      if v not in visited:',
      '        visited.add(v); q.enqueue(v)',
    ],
    dfs: [
      'DFS(start):',
      '  stack = [start]; visited = {}',
      '  while stack not empty:',
      '    u = stack.pop()',
      '    if u in visited: continue',
      '    visited.add(u); visit(u)',
      '    for v in reversed(neighbors(u)):',
      '      if v not in visited: stack.push(v)',
    ],
    path: [
      'shortestPath(s, t):            // unweighted',
      '  run BFS from s, recording parent[v] = u',
      '  stop as soon as t is dequeued',
      '  path = []',
      '  for v = t; v != null; v = parent[v]:',
      '    path.prepend(v)',
      '  return path',
    ],
  };

  const DEFAULT = {
    nodes: [['A', 0.06, 0.5], ['B', 0.28, 0.15], ['C', 0.28, 0.85], ['D', 0.5, 0.4], ['E', 0.5, 0.8], ['F', 0.72, 0.15], ['G', 0.72, 0.62], ['H', 0.94, 0.4]],
    edges: ['A|B', 'A|C', 'B|D', 'C|D', 'C|E', 'D|F', 'E|G', 'F|G', 'F|H', 'G|H'],
  };

  const key = (a, b) => [a, b].sort().join('|');
  const neighbors = (u) => [...edgeSet].map((e) => e.split('|')).filter((p) => p.includes(u)).map((p) => (p[0] === u ? p[1] : p[0])).sort();

  /* ---------- drawing ---------- */
  const PAD = 40;
  function px(n) {
    const W = host.clientWidth, H = host.clientHeight;
    return { x: PAD + n.x * (W - 2 * PAD), y: PAD + n.y * (H - 2 * PAD) };
  }

  function build() {
    edgeLayer.innerHTML = ''; nodeLayer.innerHTML = '';
    nodeEls = new Map(); edgeEls = new Map();
    edgeSet.forEach((k) => {
      const l = DS.svg('line', { class: 't-edge' });
      edgeLayer.appendChild(l); edgeEls.set(k, l);
    });
    nodes.forEach((n) => {
      const g = DS.svg('g', { class: 't-node drag' });
      const inner = DS.svg('g', { class: 'inner' });
      inner.appendChild(DS.svg('circle', { class: 'ring', r: R + 6 }));
      inner.appendChild(DS.svg('circle', { r: R }));
      const t = DS.svg('text'); t.textContent = n.id;
      inner.appendChild(t);
      g.appendChild(inner);
      g.addEventListener('pointerdown', (e) => startDrag(e, n));
      nodeLayer.appendChild(g); nodeEls.set(n.id, g);
    });
    draw(); clearMarks(); renderAdj(); refreshSelects();
  }

  function draw() {
    const P = new Map(nodes.map((n) => [n.id, px(n)]));
    nodeEls.forEach((g, id) => { const p = P.get(id); g.setAttribute('transform', `translate(${p.x},${p.y})`); });
    edgeEls.forEach((l, k) => {
      const [a, b] = k.split('|').map((id) => P.get(id));
      l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y);
    });
  }

  function startDrag(e, n) {
    e.preventDefault();
    const g = nodeEls.get(n.id);
    g.setPointerCapture(e.pointerId);
    const rect = host.getBoundingClientRect();
    const move = (ev) => {
      n.x = Math.min(1, Math.max(0, (ev.clientX - rect.left - PAD) / (rect.width - 2 * PAD)));
      n.y = Math.min(1, Math.max(0, (ev.clientY - rect.top - PAD) / (rect.height - 2 * PAD)));
      draw();
    };
    const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); };
    g.addEventListener('pointermove', move);
    g.addEventListener('pointerup', up);
  }

  const cls = (id, ...c) => nodeEls.get(id)?.classList.add(...c);
  const uncls = (id, ...c) => nodeEls.get(id)?.classList.remove(...c);
  const edge = (a, b) => edgeEls.get(key(a, b));
  function clearMarks() {
    const start = ui?.start?.value;
    nodeEls.forEach((g, id) => g.setAttribute('class', 't-node drag' + (id === start ? ' start' : '')));
    edgeEls.forEach((l) => l.setAttribute('class', 't-edge'));
    adjList?.querySelectorAll('li').forEach((li) => li.classList.remove('hl'));
  }

  function renderAdj() {
    adjList.innerHTML = '';
    nodes.forEach((n) => adjList.appendChild(h('li', { 'data-id': n.id }, h('b', {}, n.id), '→ ', neighbors(n.id).join(', ') || '∅')));
  }
  const hlAdj = (id) => adjList.querySelectorAll('li').forEach((li) => li.classList.toggle('hl', li.dataset.id === id));

  function showFrontier(title, list) {
    frontierTitle.textContent = title;
    frontierEl.innerHTML = '';
    list.forEach((id) => frontierEl.appendChild(h('span', {}, id)));
  }
  function resetPanels(title = tr('g.frontier')) {
    showFrontier(title, []);
    orderEl.innerHTML = '';
  }
  const addOrder = (id) => orderEl.appendChild(h('span', {}, id));

  function refreshSelects() {
    if (!ui) return;
    ['start', 'target', 'from', 'to'].forEach((k, i) => {
      const sel = ui[k];
      const prev = sel.value;
      sel.innerHTML = '';
      nodes.forEach((n) => sel.appendChild(h('option', { value: n.id }, n.id)));
      const fallback = [nodes[0], nodes[nodes.length - 1], nodes[0], nodes[1]][i];
      sel.value = nodes.some((n) => n.id === prev) ? prev : fallback?.id;
    });
  }

  /* ---------- algorithms ---------- */
  const bfs = () => DS.run(async () => {
    const s = ui.start.value;
    clearMarks(); resetPanels(tr('g.queue'));
    DS.code('O(V + E)', CODE.bfs);
    DS.log(tr('g.bfsStart', { s }));
    const visited = new Set([s]);
    const q = [s];
    DS.line(1); cls(s, 'queued'); showFrontier(tr('g.queue'), q);
    await DS.step();
    while (q.length) {
      DS.line(2); await DS.step(0.25);
      const u = q.shift();
      DS.line(3); showFrontier(tr('g.queue'), q);
      uncls(u, 'queued'); cls(u, 'cur'); hlAdj(u);
      await DS.step(0.6);
      DS.line(4); addOrder(u); DS.log(tr('t.visit', { v: u }));
      await DS.step(0.4);
      for (const v of neighbors(u)) {
        DS.line(5); edge(u, v).classList.add('hot');
        await DS.step(0.45);
        DS.line(6);
        if (!visited.has(v)) {
          DS.line(7);
          visited.add(v); q.push(v);
          cls(v, 'queued'); edge(u, v).setAttribute('class', 't-edge tree');
          showFrontier(tr('g.queue'), q);
          DS.log(tr('g.discover', { v }));
          await DS.step(0.5);
        } else {
          edge(u, v).classList.remove('hot');
        }
      }
      uncls(u, 'cur'); cls(u, 'visited');
    }
    hlAdj(null);
    DS.log(tr('g.bfsOrder', { o: [...orderEl.children].map((c) => c.textContent).join(' → ') }), 'ok');
  });

  const dfs = () => DS.run(async () => {
    const s = ui.start.value;
    clearMarks(); resetPanels(tr('g.stack'));
    DS.code('O(V + E)', CODE.dfs);
    DS.log(tr('g.dfsStart', { s }));
    const visited = new Set();
    const parent = new Map();
    const stack = [s];
    DS.line(1); cls(s, 'queued'); showFrontier(tr('g.stack'), stack);
    await DS.step();
    while (stack.length) {
      DS.line(2); await DS.step(0.25);
      const u = stack.pop();
      DS.line(3); showFrontier(tr('g.stack'), stack);
      await DS.step(0.3);
      DS.line(4);
      if (visited.has(u)) { DS.log(tr('g.skip', { u })); await DS.step(0.3); continue; }
      visited.add(u);
      DS.line(5); uncls(u, 'queued'); cls(u, 'cur'); hlAdj(u); addOrder(u);
      if (parent.has(u)) edge(parent.get(u), u).setAttribute('class', 't-edge tree');
      DS.log(tr('t.visit', { v: u }));
      await DS.step(0.6);
      for (const v of neighbors(u).reverse()) {
        DS.line(6);
        if (!visited.has(v)) {
          DS.line(7);
          edge(u, v).classList.add('hot');
          stack.push(v); parent.set(v, u); cls(v, 'queued');
          showFrontier(tr('g.stack'), stack);
          await DS.step(0.45);
          if (!edge(u, v).classList.contains('tree')) edge(u, v).classList.remove('hot');
        }
      }
      uncls(u, 'cur'); cls(u, 'visited');
    }
    hlAdj(null);
    DS.log(tr('g.dfsOrder', { o: [...orderEl.children].map((c) => c.textContent).join(' → ') }), 'ok');
  });

  const shortest = () => DS.run(async () => {
    const s = ui.start.value, t = ui.target.value;
    clearMarks(); resetPanels(tr('g.queue'));
    DS.code('O(V + E)', CODE.path);
    DS.log(tr('g.pathStart', { s, t }));
    const parent = new Map([[s, null]]);
    const q = [s];
    DS.line(1); cls(s, 'queued');
    let found = false;
    while (q.length) {
      const u = q.shift();
      showFrontier(tr('g.queue'), q);
      uncls(u, 'queued'); cls(u, 'cur'); addOrder(u);
      await DS.step(0.45);
      if (u === t) { found = true; DS.line(2); uncls(u, 'cur'); cls(u, 'found'); break; }
      for (const v of neighbors(u)) {
        if (!parent.has(v)) {
          parent.set(v, u); q.push(v);
          cls(v, 'queued'); edge(u, v).setAttribute('class', 't-edge tree');
          showFrontier(tr('g.queue'), q);
          await DS.step(0.35);
        }
      }
      uncls(u, 'cur'); cls(u, 'visited');
    }
    if (!found) {
      DS.log(tr('g.unreachable', { s, t }), 'err');
      return;
    }
    await DS.step(0.6);
    DS.line(3);
    nodeEls.forEach((g, id) => { if (id !== t) g.setAttribute('class', 't-node drag'); });
    edgeEls.forEach((l) => l.setAttribute('class', 't-edge'));
    const path = [];
    for (let v = t; v !== null; v = parent.get(v)) {
      DS.line(4); path.unshift(v);
      DS.line(5); cls(v, 'found');
      const p = parent.get(v);
      if (p) edge(p, v).setAttribute('class', 't-edge path');
      await DS.step(0.6);
    }
    DS.line(6);
    showFrontier(tr('g.path'), path);
    DS.log(tr('g.pathDone', { p: path.join(' → '), n: path.length - 1, edges: tr(path.length === 2 ? 'g.edges1' : 'g.edgesN') }), 'ok');
  });

  /* ---------- editing ---------- */
  function addEdge() {
    if (DS.busy) return;
    const a = ui.from.value, b = ui.to.value;
    if (a === b) return DS.toast(tr('g.pickTwo'));
    const k = key(a, b);
    if (edgeSet.has(k)) return DS.toast(tr('g.edgeExists', { a, b }));
    edgeSet.add(k); build();
    edge(a, b).setAttribute('class', 't-edge hot');
    DS.log(tr('g.edgeAdded', { a, b }), 'ok');
  }
  function removeEdge() {
    if (DS.busy) return;
    const k = key(ui.from.value, ui.to.value);
    if (!edgeSet.has(k)) return DS.toast(tr('g.noEdge'));
    edgeSet.delete(k); build();
    DS.log(tr('g.edgeRemoved', { e: k.replace('|', ' — ') }), 'warn');
  }
  function addNode() {
    if (DS.busy) return;
    if (nodes.length >= MAX_NODES) return DS.toast(tr('g.maxNodes', { n: MAX_NODES }));
    const id = [...LETTERS].find((l) => !nodes.some((n) => n.id === l));
    nodes.push({ id, x: 0.1 + Math.random() * 0.8, y: 0.1 + Math.random() * 0.8 });
    const others = nodes.filter((n) => n.id !== id);
    edgeSet.add(key(id, others[DS.rand(0, others.length - 1)].id));
    build();
    DS.log(tr('g.nodeAdded', { id }), 'ok');
  }
  function randomGraph() {
    if (DS.busy) return;
    const n = DS.rand(7, 10);
    nodes = [];
    const cols = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      nodes.push({ id: LETTERS[i], x: (col + 0.5) / cols + (Math.random() - 0.5) * 0.08, y: row ? 0.75 + Math.random() * 0.2 : 0.05 + Math.random() * 0.2 });
    }
    edgeSet = new Set();
    for (let i = 1; i < n; i++) edgeSet.add(key(LETTERS[i], LETTERS[DS.rand(Math.max(0, i - cols - 1), i - 1)]));
    for (let k = 0; k < Math.floor(n / 2); k++) {
      const a = DS.rand(0, n - 1), b = DS.rand(0, n - 1);
      if (a !== b && Math.abs((a % cols) - (b % cols)) <= 1) edgeSet.add(key(LETTERS[a], LETTERS[b]));
    }
    build(); resetPanels();
    DS.log(tr('g.random', { n, e: edgeSet.size }));
  }
  function reset() {
    if (DS.busy) return;
    nodes = DEFAULT.nodes.map(([id, x, y]) => ({ id, x, y }));
    edgeSet = new Set(DEFAULT.edges);
    build(); resetPanels();
  }

  DS.register({
    id: 'graph',
    group: 'Non-Linear',
    get title() { return tr('g.title'); },
    get description() { return tr('g.desc'); },
    get complexity() { return [['BFS', 'O(V + E)'], ['DFS', 'O(V + E)'], [tr('op.addEdge'), 'O(1)'], [tr('op.space'), 'O(V + E)']]; },
    mount(stage) {
      stage.className = 'stage plain';
      host = h('div', { class: 'stage svg-host' });
      svg = DS.svg('svg', { class: 'svg-stage' });
      svg.appendChild(DS.svgDefs());
      edgeLayer = DS.svg('g'); nodeLayer = DS.svg('g');
      svg.appendChild(edgeLayer); svg.appendChild(nodeLayer);
      host.appendChild(svg);

      adjList = h('ul', { class: 'adj' });
      frontierTitle = h('div', { class: 'k' }, tr('g.frontier'));
      frontierEl = h('div', { class: 'frontier' });
      orderEl = h('div', { class: 'frontier order' });
      const legend = h('div', { class: 'legend' },
        h('span', {}, h('i', { style: 'background:#f59e0b' }), tr('g.lg.current')),
        h('span', {}, h('i', { style: 'background:#06b6d4' }), tr('g.lg.frontier')),
        h('span', {}, h('i', { style: 'background:#10b981' }), tr('g.lg.visited')),
        h('span', {}, h('i', { style: 'background:#f472b6' }), tr('g.lg.path')));
      stage.appendChild(h('div', { class: 'graph-layout' }, host,
        h('aside', { class: 'graph-side' },
          h('div', { class: 'info-card' }, frontierTitle, frontierEl),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, tr('g.order')), orderEl),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, tr('g.adj')), adjList),
          h('div', { class: 'info-card' }, legend))));

      ui = DS.controls([
        { type: 'select', id: 'start', label: tr('g.start') },
        { label: 'BFS', variant: 'primary', onClick: bfs },
        { label: 'DFS', variant: 'ok', onClick: dfs },
        { type: 'select', id: 'target', label: tr('g.target') },
        { label: tr('btn.shortest'), onClick: shortest },
        '|',
        { type: 'select', id: 'from', label: tr('g.edge') },
        { type: 'select', id: 'to' },
        { label: '+ Edge', onClick: addEdge },
        { label: '− Edge', variant: 'danger', onClick: removeEdge },
        { label: '+ Node', onClick: addNode },
        '|',
        { label: tr('btn.random'), variant: 'ghost', onClick: randomGraph },
        { label: tr('btn.reset'), variant: 'ghost', onClick: reset },
      ]);
      ui.start.addEventListener('change', () => !DS.busy && clearMarks());
      reset();
      DS.code('', [tr('g.hint1'), tr('g.hint2')]);
    },
    resize() { if (host) draw(); },
  });
})();
