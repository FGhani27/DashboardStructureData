(function () {
  const { h } = DS;
  const R = 22;
  const MAX_DEPTH = 5;
  let root, svg, edgeLayer, nodeLayer, stageEl, out, ui;
  let nodeEls, edgeEls, pos;

  const CODE = {
    insert: [
      'insert(x):',
      '  if root == null: root = new Node(x); return',
      '  cur = root',
      '  while true:',
      '    if x == cur.data: return        // no duplicates',
      '    if x < cur.data:',
      '      if cur.left == null: cur.left = new Node(x); return',
      '      cur = cur.left',
      '    else:',
      '      if cur.right == null: cur.right = new Node(x); return',
      '      cur = cur.right',
    ],
    search: [
      'search(x):',
      '  cur = root',
      '  while cur != null:',
      '    if x == cur.data: return cur',
      '    if x < cur.data: cur = cur.left',
      '    else: cur = cur.right',
      '  return null',
    ],
    remove: [
      'delete(x):',
      '  node = search(x)',
      '  if node has 0 children:',
      '    unlink node from parent',
      '  else if node has 1 child:',
      '    replace node with its child',
      '  else:',
      '    s = leftmost node of node.right  // successor',
      '    node.data = s.data',
      '    delete s',
    ],
    pre: ['preorder(node):', '  if node == null: return', '  visit(node)', '  preorder(node.left)', '  preorder(node.right)'],
    in: ['inorder(node):', '  if node == null: return', '  inorder(node.left)', '  visit(node)', '  inorder(node.right)'],
    post: ['postorder(node):', '  if node == null: return', '  postorder(node.left)', '  postorder(node.right)', '  visit(node)'],
    level: ['levelOrder(root):', '  q = queue [root]', '  while q not empty:', '    node = q.dequeue()', '    visit(node)', '    if node.left: q.enqueue(node.left)', '    if node.right: q.enqueue(node.right)'],
  };

  /* ---------- tree helpers ---------- */
  function walk(n, depth, fn, parent = null) {
    if (!n) return;
    walk(n.left, depth + 1, fn, n);
    fn(n, depth, parent);
    walk(n.right, depth + 1, fn, n);
  }
  function count() { let c = 0; walk(root, 0, () => c++); return c; }
  function bstInsert(v) {
    const node = { id: DS.uid(), v, left: null, right: null };
    if (!root) return (root = node);
    let cur = root;
    while (cur.v !== v) {
      const side = v < cur.v ? 'left' : 'right';
      if (!cur[side]) return (cur[side] = node);
      cur = cur[side];
    }
    return null;
  }
  function depthFor(v) {
    let d = 0, cur = root;
    while (cur) { if (cur.v === v) return -1; cur = v < cur.v ? cur.left : cur.right; d++; }
    return d;
  }

  /* ---------- layout & drawing ---------- */
  function layout() {
    const list = [];
    let maxD = 0;
    walk(root, 0, (n, d) => { list.push([n, d]); maxD = Math.max(maxD, d); });
    const W = stageEl.clientWidth, H = stageEl.clientHeight - 60;
    const gapX = Math.min(64, (W - 60) / Math.max(1, list.length));
    const startX = (W - gapX * list.length) / 2 + gapX / 2;
    const gapY = Math.min(78, (H - 70) / Math.max(1, maxD));
    const t = new Map();
    list.forEach(([n, d], i) => t.set(n.id, { x: startX + i * gapX, y: 50 + d * gapY }));
    return t;
  }

  function edges() {
    const list = [];
    walk(root, 0, (n, d, p) => p && list.push([p, n]));
    return list;
  }

  function sync(target) {
    const alive = new Set();
    walk(root, 0, (n, d, p) => {
      alive.add(n.id);
      if (!nodeEls.has(n.id)) {
        const g = DS.svg('g', { class: 't-node' });
        const inner = DS.svg('g', { class: 'inner' });
        inner.appendChild(DS.svg('circle', { class: 'ring', r: R + 6 }));
        inner.appendChild(DS.svg('circle', { r: R }));
        const txt = DS.svg('text');
        txt.textContent = n.v;
        inner.appendChild(txt);
        g.appendChild(inner);
        nodeLayer.appendChild(g);
        nodeEls.set(n.id, g);
        const start = p && pos.get(p.id) ? pos.get(p.id) : target.get(n.id);
        pos.set(n.id, { ...start });
      }
      nodeEls.get(n.id).querySelector('text').textContent = n.v;
    });
    for (const [id, g] of nodeEls) if (!alive.has(id)) { g.remove(); nodeEls.delete(id); pos.delete(id); }

    const liveEdges = new Set();
    edges().forEach(([p, c]) => {
      liveEdges.add(c.id);
      if (!edgeEls.has(c.id)) {
        const line = DS.svg('line', { class: 't-edge' });
        edgeLayer.appendChild(line);
        edgeEls.set(c.id, line);
      }
      edgeEls.get(c.id).dataset.p = p.id;
    });
    for (const [id, l] of edgeEls) if (!liveEdges.has(id)) { l.remove(); edgeEls.delete(id); }
  }

  function draw() {
    for (const [id, g] of nodeEls) {
      const p = pos.get(id);
      g.setAttribute('transform', `translate(${p.x},${p.y})`);
    }
    for (const [cid, l] of edgeEls) {
      const a = pos.get(Number(l.dataset.p)), b = pos.get(cid);
      if (!a || !b) continue;
      l.setAttribute('x1', a.x); l.setAttribute('y1', a.y);
      l.setAttribute('x2', b.x); l.setAttribute('y2', b.y);
    }
  }

  async function relayout(animate = true) {
    const target = layout();
    sync(target);
    if (!animate) {
      target.forEach((t, id) => pos.set(id, { ...t }));
      return draw();
    }
    const from = new Map([...pos].map(([id, p]) => [id, { ...p }]));
    await DS.tween(DS.dur() * 1.4, (k) => {
      target.forEach((t, id) => {
        const f = from.get(id) || t;
        pos.set(id, { x: f.x + (t.x - f.x) * k, y: f.y + (t.y - f.y) * k });
      });
      draw();
    });
  }

  const cls = (n, ...c) => n && nodeEls.get(n.id)?.classList.add(...c);
  const uncls = (n, ...c) => n && nodeEls.get(n.id)?.classList.remove(...c);
  const hotEdge = (n) => n && edgeEls.get(n.id)?.classList.add('hot');
  function clearMarks() {
    nodeEls.forEach((g) => g.setAttribute('class', 't-node'));
    edgeEls.forEach((l) => l.setAttribute('class', 't-edge'));
  }
  function setOutput(label, values = []) {
    out.innerHTML = '';
    out.appendChild(h('span', {}, label));
    values.forEach((v) => out.appendChild(h('span', { class: 'out-chip' }, String(v))));
  }
  const addOut = (v) => out.appendChild(h('span', { class: 'out-chip' }, String(v)));

  async function fadeOut(n) {
    const inner = nodeEls.get(n.id)?.querySelector('.inner');
    if (!inner) return;
    inner.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0)', opacity: 0 }], { duration: DS.dur(), fill: 'forwards' });
    await DS.sleep(DS.baseDur);
  }

  /* ---------- operations ---------- */
  const insert = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value', 1, 99);
    if (x === null) return;
    const d = depthFor(x);
    if (d > MAX_DEPTH) return DS.toast(`Tree would get deeper than ${MAX_DEPTH} levels — try another value`);
    clearMarks(); setOutput('Insert path:');
    DS.code('O(h)', CODE.insert);
    DS.line(1); await DS.step(0.4);
    if (!root) {
      bstInsert(x); await relayout();
      cls(root, 'new'); addOut(x);
      DS.log(`Tree was empty → ${x} becomes the root`, 'ok');
      return;
    }
    DS.line(2);
    let cur = root;
    while (true) {
      cls(cur, 'cur'); addOut(cur.v);
      DS.line(3); await DS.step(0.5);
      DS.line(4);
      if (x === cur.v) {
        cls(cur, 'found');
        DS.log(`${x} already exists — BSTs here keep values unique`, 'warn');
        await DS.step(1.2); clearMarks();
        return;
      }
      await DS.step(0.3);
      const left = x < cur.v;
      const side = left ? 'left' : 'right';
      DS.line(left ? 5 : 8);
      DS.log(`${x} ${left ? '<' : '>'} ${cur.v} → go ${side}`);
      await DS.step(0.5);
      if (!cur[side]) {
        DS.line(left ? 6 : 9);
        const node = bstInsert(x);
        await relayout();
        cls(node, 'new'); hotEdge(node); addOut(x);
        DS.log(`Empty ${side} slot → insert ${x}`, 'ok');
        await DS.step(1.4); clearMarks();
        return;
      }
      DS.line(left ? 7 : 10);
      uncls(cur, 'cur'); cls(cur, 'visited');
      cur = cur[side];
      hotEdge(cur);
      await DS.step(0.4);
    }
  });

  async function walkTo(x, lineMap) {
    let cur = root, parent = null;
    DS.line(lineMap.start);
    while (cur) {
      DS.line(lineMap.loop);
      cls(cur, 'cur'); addOut(cur.v);
      await DS.step(0.6);
      DS.line(lineMap.eq);
      if (cur.v === x) return { cur, parent };
      const left = x < cur.v;
      DS.line(left ? lineMap.left : lineMap.right);
      DS.log(`${x} ${left ? '<' : '>'} ${cur.v} → go ${left ? 'left' : 'right'}`);
      uncls(cur, 'cur'); cls(cur, 'visited');
      parent = cur;
      cur = left ? cur.left : cur.right;
      hotEdge(cur);
      await DS.step(0.5);
    }
    return { cur: null, parent };
  }

  const search = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value', 1, 99);
    if (x === null) return;
    clearMarks(); setOutput('Search path:');
    DS.code('O(h)', CODE.search);
    const { cur } = await walkTo(x, { start: 1, loop: 2, eq: 3, left: 4, right: 5 });
    if (cur) {
      uncls(cur, 'cur'); cls(cur, 'found');
      DS.log(`Found ${x}`, 'ok');
    } else {
      DS.line(6); DS.log(`${x} is not in the tree`, 'warn');
    }
    await DS.step(2); clearMarks();
  });

  function unlink(node, parent, child) {
    if (!parent) root = child;
    else if (parent.left === node) parent.left = child;
    else parent.right = child;
  }

  const remove = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value', 1, 99);
    if (x === null) return;
    clearMarks(); setOutput('Delete path:');
    DS.code('O(h)', CODE.remove);
    DS.line(1);
    const { cur: node, parent } = await walkTo(x, { start: 1, loop: 1, eq: 1, left: 1, right: 1 });
    if (!node) {
      DS.log(`${x} not found — nothing to delete`, 'warn');
      await DS.step(1.2); clearMarks();
      return;
    }
    uncls(node, 'cur'); cls(node, 'del');
    const kids = (node.left ? 1 : 0) + (node.right ? 1 : 0);
    if (kids === 0) {
      DS.line(2); await DS.step(0.5);
      DS.line(3); DS.log(`${x} is a leaf → just remove it`);
      await fadeOut(node);
      unlink(node, parent, null);
    } else if (kids === 1) {
      const child = node.left || node.right;
      DS.line(4); await DS.step(0.5);
      DS.line(5); DS.log(`${x} has one child (${child.v}) → child takes its place`);
      cls(child, 'cmp');
      await fadeOut(node);
      unlink(node, parent, child);
    } else {
      DS.line(6); await DS.step(0.5);
      DS.line(7); DS.log(`${x} has two children → find in-order successor`);
      let sp = node, s = node.right;
      hotEdge(s); cls(s, 'cmp');
      await DS.step(0.6);
      while (s.left) {
        uncls(s, 'cmp'); cls(s, 'visited');
        sp = s; s = s.left;
        hotEdge(s); cls(s, 'cmp');
        await DS.step(0.6);
      }
      uncls(s, 'cmp'); cls(s, 'found');
      DS.log(`Successor = ${s.v}`);
      await DS.step();
      DS.line(8); DS.log(`Copy ${s.v} into the node holding ${x}`);
      node.v = s.v;
      nodeEls.get(node.id).querySelector('text').textContent = s.v;
      uncls(node, 'del'); cls(node, 'new');
      await DS.step();
      DS.line(9); uncls(s, 'found'); cls(s, 'del');
      await fadeOut(s);
      unlink(s, sp, s.right);
    }
    await relayout();
    DS.log(`Deleted ${x}`, 'ok');
    await DS.step(1); clearMarks(); setOutput('');
  });

  const traverse = (kind) => () => DS.run(async () => {
    if (!root) return DS.toast('Tree is empty');
    clearMarks();
    const names = { pre: 'Pre-order', in: 'In-order', post: 'Post-order', level: 'Level-order' };
    setOutput(`${names[kind]}:`);
    DS.code('O(n)', CODE[kind]);
    DS.log(`${names[kind]} traversal started`);
    if (kind === 'level') {
      const q = [root];
      DS.line(1); await DS.step(0.4);
      while (q.length) {
        DS.line(2); await DS.step(0.2);
        const n = q.shift();
        DS.line(3); cls(n, 'cur'); await DS.step(0.4);
        DS.line(4); uncls(n, 'cur'); cls(n, 'visited'); addOut(n.v);
        await DS.step(0.4);
        for (const [i, c] of [[5, n.left], [6, n.right]]) {
          DS.line(i);
          if (c) { q.push(c); cls(c, 'queued'); hotEdge(c); await DS.step(0.35); }
        }
      }
    } else {
      const order = kind === 'pre' ? ['visit', 'left', 'right'] : kind === 'in' ? ['left', 'visit', 'right'] : ['left', 'right', 'visit'];
      const rec = async (n) => {
        DS.line(1);
        if (!n) { await DS.step(0.2); return; }
        cls(n, 'cur'); await DS.step(0.4);
        for (let i = 0; i < 3; i++) {
          DS.line(2 + i);
          if (order[i] === 'visit') {
            uncls(n, 'cur'); cls(n, 'visited'); addOut(n.v);
            DS.log(`visit ${n.v}`);
            await DS.step(0.5);
          } else {
            const c = n[order[i]];
            if (c) { hotEdge(c); await DS.step(0.25); }
            await rec(c);
            DS.line(2 + i);
          }
        }
        uncls(n, 'cur');
      };
      await rec(root);
    }
    DS.line(-1);
    DS.log(`${names[kind]}: ${[...out.querySelectorAll('.out-chip')].map((c) => c.textContent).join(' → ')}`, 'ok');
    await DS.step(2); clearMarks();
  });

  function randomTree() {
    if (DS.busy) return;
    root = null;
    nodeEls.forEach((g) => g.remove()); nodeEls.clear();
    edgeEls.forEach((l) => l.remove()); edgeEls.clear();
    pos.clear();
    const seed = [50, 30, 70, 20, 40, 60, 80];
    const vals = new Set(seed.map((v) => v + DS.rand(-4, 4)));
    while (vals.size < 11) vals.add(DS.rand(5, 95));
    [...vals].forEach((v) => depthFor(v) >= 0 && depthFor(v) <= 4 && bstInsert(v));
    relayout(false);
    setOutput('');
    DS.log(`Built a BST with ${count()} nodes`);
  }

  DS.register({
    id: 'tree',
    group: 'Non-Linear',
    title: 'Binary Search Tree',
    description:
      'A tree is a hierarchy: one root, and every node can have children. In a binary search tree each node has at most two children, ' +
      'with smaller values on the left and larger values on the right, so each comparison discards half of the remaining tree.',
    complexity: [['Search', 'O(log n)'], ['Insert', 'O(log n)'], ['Delete', 'O(log n)'], ['Traversal', 'O(n)'], ['Worst (skewed)', 'O(n)']],
    mount(stage) {
      stageEl = stage;
      stage.classList.add('svg-host');
      svg = DS.svg('svg', { class: 'svg-stage' });
      svg.appendChild(DS.svgDefs());
      edgeLayer = DS.svg('g'); nodeLayer = DS.svg('g');
      svg.appendChild(edgeLayer); svg.appendChild(nodeLayer);
      stage.appendChild(svg);
      out = h('div', { class: 'output-bar' });
      stage.appendChild(out);
      nodeEls = new Map(); edgeEls = new Map(); pos = new Map();
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: '1-99', value: DS.rand(1, 99), enter: insert },
        { label: 'Insert', variant: 'primary', onClick: insert },
        { label: 'Delete', variant: 'danger', onClick: remove },
        { label: 'Search', onClick: search },
        '|',
        { label: 'Pre-order', onClick: traverse('pre') },
        { label: 'In-order', variant: 'ok', onClick: traverse('in') },
        { label: 'Post-order', onClick: traverse('post') },
        { label: 'Level-order', onClick: traverse('level') },
        '|',
        { label: 'Random', variant: 'ghost', onClick: randomTree },
      ]);
      randomTree();
      DS.code('', ['// left subtree  <  node  <  right subtree', '// Try In-order: it prints values sorted!']);
    },
    resize() { if (stageEl && !DS.busy) relayout(false); },
  });
})();
