/* Speed race: run the same operation on two data structures side by side and time them. */
(function () {
  const { h } = DS;
  const tr = DS.t;

  const STRUCTS = ['array', 'linkedlist', 'stack', 'queue', 'tree'];
  const OPS = ['access', 'search', 'insertFront', 'insertEnd', 'delete'];
  const CASES = ['front', 'middle', 'end', 'random'];
  const STEP_MS = 420;

  const BIG_O = {
    array: { access: 'O(1)', search: 'O(n)', insertFront: 'O(n)', insertEnd: 'O(1)', delete: 'O(n)' },
    linkedlist: { access: 'O(n)', search: 'O(n)', insertFront: 'O(1)', insertEnd: 'O(n)', delete: 'O(n)' },
    stack: { access: 'O(n)', search: 'O(n)', insertFront: 'O(n)', insertEnd: 'O(1)', delete: 'O(n)' },
    queue: { access: 'O(n)', search: 'O(n)', insertFront: 'O(n)', insertEnd: 'O(1)', delete: 'O(n)' },
    tree: { access: 'O(n)', search: 'O(log n)', insertFront: 'O(log n)', insertEnd: 'O(log n)', delete: 'O(log n)' },
  };

  /* Exact step count of each animated algorithm. n = size, p = target position, d = depth, s = successor path. */
  const FORMULA = {
    array: { access: '1', search: 'p + 1', insertFront: 'n + 1', insertEnd: '1', delete: 'n' },
    linkedlist: { access: 'p + 1', search: 'p + 1', insertFront: '1', insertEnd: 'n + 1', delete: 'p + 2' },
    stack: { access: '2(n − p) − 1', search: '2(n − p) − 1', insertFront: '2n + 1', insertEnd: '1', delete: '2(n − p) − 1' },
    queue: { access: 'n', search: 'n', insertFront: 'n + 1', insertEnd: '1', delete: 'n' },
    tree: { access: 'p + 1', search: 'd + 1', insertFront: 'd + 1', insertEnd: 'd + 1', delete: 'd + s + 2' },
  };

  function evalFormula(f, vars) {
    const expr = f.replace(/[a-z]/g, (v) => (v in vars ? `(${vars[v]})` : v)).replace(/−/g, '-').replace(/(\d|\))\(/g, '$1*(');
    return Math.round(Function(`return ${expr}`)());
  }
  const substitute = (f, vars) =>
    f.replace(/(\d?)([a-z])(?![a-z])/g, (m, coef, v) => (v in vars ? (coef ? `${coef} × ${vars[v]}` : String(vars[v])) : m));
  const usesVar = (f, v) => new RegExp(`(?<![a-z])${v}(?![a-z])`).test(f);

  /* Steps for a structure of size n when the target sits at position p (BST depth estimated for random input). */
  function predictSteps(s, op, n, p) {
    const d = Math.max(0, Math.log2(n + 1) * 1.39 - 1);
    return Math.max(1, evalFormula(FORMULA[s][op], { n, p, d, s: 0 }));
  }

  const fmtInt = (n) => Math.round(n).toLocaleString(DS.lang === 'id' ? 'id-ID' : 'en-US');
  const fmtRatio = (x) => (x >= 100 ? fmtInt(x) : x >= 10 ? x.toFixed(1).replace(/\.0$/, '') : x.toFixed(2).replace(/\.?0+$/, ''));
  const stepsText = (n) => `${n} ${tr(n === 1 ? 'r.step' : 'r.steps')}`;
  function fmtTime(ms) {
    if (ms < 0.001) return `${(ms * 1e6).toFixed(0)} ns`;
    if (ms < 1) return `${(ms * 1000).toFixed(ms < 0.01 ? 2 : 1)} µs`;
    if (ms < 1000) return `${ms.toFixed(ms < 10 ? 2 : 1)} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  }

  /* ---------- state ---------- */
  let ui, lanesEl, chartEl, formulaEl, benchEl, scaleEl, resultEl;
  let base = [];
  let lanes = [];
  let lastRun = null;

  /* ---------- live chart + scaling graph ---------- */
  let scaleSvg, scaleTabs, raceT0 = 0;
  let scaleAnimId = 0;
  const SCALE_NS = [10, 20, 40, 80, 160, 320, 640, 1280, 2560, 5120, 10000];

  function casePos(n, c) {
    if (c === 'front') return 0;
    if (c === 'end') return Math.max(0, n - 1);
    if (c === 'middle') return Math.floor((n - 1) / 2);
    return Math.floor(n / 2);
  }

  function seriesFor(struct, op, caseName) {
    const tStep = STEP_MS / DS.speed;
    return SCALE_NS.map((n) => {
      const p = casePos(n, caseName);
      const steps = predictSteps(struct, op, n, p);
      return { n, ms: steps * tStep };
    });
  }

  function mountChart() {
    chartEl.className = 'card race-chart';
    chartEl.innerHTML = '';
    chartEl.append(
      h('div', { class: 'rc-head' },
        h('h3', {}, tr('r.chart.title')),
        h('span', { class: 'rc-live' }, tr('r.chart.live'))),
      h('p', { class: 'muted', style: 'margin:0 0 10px;font-size:13px;line-height:1.5' }, tr('r.chart.intro')),
      h('div', { class: 'rc-bars' },
        chartGroup('r.chart.steps', 'steps'),
        chartGroup('r.chart.time', 'time')));
    refreshChart(false);
  }

  function chartGroup(labelKey, key) {
    const g = h('div', { class: 'rc-group' }, h('label', {}, tr(labelKey)));
    const pair = h('div', { class: 'rc-pair' });
  ['a', 'b'].forEach((side) => {
      pair.appendChild(h('div', { class: 'rc-item' },
        h('span', { class: 'rc-name', 'data-chart-name': side }, '—'),
        h('div', { class: 'rc-track' }, h('div', { class: `rc-fill ${side}`, 'data-chart-fill': `${key}-${side}` })),
        h('span', { class: 'rc-val', 'data-chart-val': `${key}-${side}` }, '—')));
    });
    g.appendChild(pair);
    return g;
  }

  function refreshChart(live) {
    if (!chartEl || !lanes.length) return;
    chartEl.classList.toggle('live', !!live);
    const maxSteps = Math.max(1, ...lanes.map((l) => l.steps || 0), 1);
    const times = lanes.map((l) => l.end ?? l.liveMs ?? 0);
    const maxTime = Math.max(1, ...times);
    ['a', 'b'].forEach((side, i) => {
      const lane = lanes[i];
      if (!lane) return;
      const name = chartEl.querySelector(`[data-chart-name="${side}"]`);
      const steps = lane.steps || 0;
      const t = times[i];
      if (name) name.textContent = tr('nav.' + lane.struct);
      const sf = chartEl.querySelector(`[data-chart-fill="steps-${side}"]`);
      const tf = chartEl.querySelector(`[data-chart-fill="time-${side}"]`);
      if (sf) sf.style.width = `${Math.min(100, (steps / maxSteps) * 100)}%`;
      if (tf) tf.style.width = `${Math.min(100, (t / maxTime) * 100)}%`;
      const sv = chartEl.querySelector(`[data-chart-val="steps-${side}"]`);
      const tv = chartEl.querySelector(`[data-chart-val="time-${side}"]`);
      if (sv) sv.textContent = stepsText(steps);
      if (tv) tv.textContent = fmtTime(t);
    });
  }

  function mountScale() {
    scaleEl.className = 'card race-panel scale-panel';
    scaleEl.innerHTML = '';
    scaleEl.append(
      h('div', { class: 'panel-head' },
        h('h3', {}, tr('r.scale.title')),
        h('p', { class: 'muted' }, tr('r.scale.intro'))));
    scaleTabs = h('div', { class: 'scale-tabs' });
    OPS.forEach((op) => {
      const tab = h('button', { type: 'button', class: 'scale-tab' + (op === ui.op.value ? ' active' : ''), onclick: () => selectScaleOp(op) }, tr('r.op.' + op));
      tab.dataset.op = op;
      scaleTabs.appendChild(tab);
    });
    const actions = h('div', { class: 'scale-actions' },
      h('button', { type: 'button', class: 'primary', onclick: () => DS.run(() => playScale(ui.scaleOp || ui.op.value)) }, tr('r.scale.play')),
      h('button', { type: 'button', onclick: () => DS.run(playAllScale) }, tr('r.scale.playAll')));
    scaleSvg = h('div', { class: 'scale-svg-wrap' });
    const legend = h('div', { class: 'scale-legend' },
      h('span', { class: 'la' }, h('i'), h('span', { 'data-scale-leg': 'a' }, 'A')),
      h('span', { class: 'lb' }, h('i'), h('span', { 'data-scale-leg': 'b' }, 'B')));
    scaleEl.append(scaleTabs, actions, scaleSvg, legend, h('p', { class: 'legend-text' }, tr('r.scale.note')));
    ui.scaleOp = ui.op.value;
    drawScale(ui.scaleOp, -1);
  }

  function selectScaleOp(op) {
    if (DS.busy) return;
    ui.scaleOp = op;
    scaleTabs.querySelectorAll('.scale-tab').forEach((t) => t.classList.toggle('active', t.dataset.op === op));
    drawScale(op, -1);
  }

  function drawScale(op, upto) {
    if (!ui || !scaleSvg) return;
    const caseName = ui.case.value;
    const sa = seriesFor(ui.a.value, op, caseName);
    const sb = seriesFor(ui.b.value, op, caseName);
    const maxMs = Math.max(1, ...sa.map((p) => p.ms), ...sb.map((p) => p.ms));
    const nMin = SCALE_NS[0], nMax = SCALE_NS[SCALE_NS.length - 1];
    const W = 640, H = 240, PL = 46, PR = 14, PT = 18, PB = 34;
    const pw = W - PL - PR, ph = H - PT - PB;
    const xOf = (n) => PL + ((Math.log10(n) - Math.log10(nMin)) / (Math.log10(nMax) - Math.log10(nMin))) * pw;
    const yOf = (ms) => PT + (1 - ms / maxMs) * ph;
    const pathD = (pts, end) => {
      const slice = end < 0 ? pts : pts.slice(0, end + 1);
      if (!slice.length) return '';
      return slice.map((p, i) => `${i ? 'L' : 'M'}${xOf(p.n).toFixed(1)},${yOf(p.ms).toFixed(1)}`).join(' ');
    };
    const svg = DS.svg('svg', { class: 'scale-svg', viewBox: `0 0 ${W} ${H}`, role: 'img' });
    for (let g = 0; g <= 4; g++) {
      const y = PT + (g / 4) * ph;
      svg.appendChild(DS.svg('line', { class: 'grid', x1: PL, x2: W - PR, y1: y, y2: y }));
      const ms = maxMs * (1 - g / 4);
      const ax = DS.svg('text', { class: 'axis', x: PL - 6, y: y + 4, 'text-anchor': 'end' });
      ax.textContent = ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}`;
      svg.appendChild(ax);
    }
    [SCALE_NS[0], 100, 1000, 10000].forEach((n) => {
      if (n < nMin || n > nMax) return;
      const x = xOf(n);
      svg.appendChild(DS.svg('line', { class: 'grid', x1: x, x2: x, y1: PT, y2: H - PB }));
      const ax = DS.svg('text', { class: 'axis', x, y: H - 8, 'text-anchor': 'middle' });
      ax.textContent = n >= 1000 ? `${n / 1000}k` : String(n);
      svg.appendChild(ax);
    });
    svg.appendChild(DS.svg('path', { class: 'line-a', d: pathD(sa, upto) }));
    svg.appendChild(DS.svg('path', { class: 'line-b', d: pathD(sb, upto) }));
    sa.forEach((p, i) => {
      if (upto >= 0 && i > upto) return;
      const dot = DS.svg('circle', { class: `dot a${upto >= 0 && i <= upto ? ' on' : upto < 0 ? ' on' : ''}`, cx: xOf(p.n), cy: yOf(p.ms) });
      svg.appendChild(dot);
    });
    sb.forEach((p, i) => {
      if (upto >= 0 && i > upto) return;
      const dot = DS.svg('circle', { class: `dot b${upto >= 0 && i <= upto ? ' on' : upto < 0 ? ' on' : ''}`, cx: xOf(p.n), cy: yOf(p.ms) });
      svg.appendChild(dot);
    });
  if (upto >= 0 && upto < sa.length) {
      const p = sa[upto];
      svg.appendChild(DS.svg('circle', { class: 'cursor', cx: xOf(p.n), cy: yOf(p.ms), r: 7 }));
      svg.classList.add('playing');
    }
    const xLbl = DS.svg('text', { class: 'axis', x: W / 2, y: H - 2, 'text-anchor': 'middle' });
    xLbl.textContent = tr('r.scale.x');
    svg.appendChild(xLbl);
    const yLbl = DS.svg('text', { class: 'axis', x: 12, y: PT + ph / 2, 'text-anchor': 'middle', transform: `rotate(-90,12,${PT + ph / 2})` });
    yLbl.textContent = tr('r.scale.y');
    svg.appendChild(yLbl);
    scaleSvg.innerHTML = '';
    scaleSvg.appendChild(svg);
    const la = scaleEl.querySelector('[data-scale-leg="a"]');
    const lb = scaleEl.querySelector('[data-scale-leg="b"]');
    if (la) la.textContent = `${tr('nav.' + ui.a.value)} (${BIG_O[ui.a.value][op]})`;
    if (lb) lb.textContent = `${tr('nav.' + ui.b.value)} (${BIG_O[ui.b.value][op]})`;
  }

  async function playScale(op) {
    const my = ++scaleAnimId;
    ui.scaleOp = op;
    scaleTabs?.querySelectorAll('.scale-tab').forEach((t) => t.classList.toggle('active', t.dataset.op === op));
    for (let i = 0; i < SCALE_NS.length; i++) {
      if (my !== scaleAnimId) return;
      drawScale(op, i);
      await DS.sleep(280);
    }
    await DS.sleep(120);
    if (my === scaleAnimId) drawScale(op, -1);
  }

  async function playAllScale() {
    for (const op of OPS) {
      if (DS.cancelled) return;
      await playScale(op);
      await DS.sleep(350);
    }
  }


  function newData(n) {
    const pool = Array.from({ length: 90 }, (_, i) => i + 5);
    for (let i = pool.length - 1; i > 0; i--) { const j = DS.rand(0, i); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    base = pool.slice(0, n).map((v) => ({ id: DS.uid(), v }));
  }

  function targetPos(n) {
    const c = ui.case.value;
    if (c === 'front') return 0;
    if (c === 'end') return n - 1;
    if (c === 'middle') return Math.floor((n - 1) / 2);
    return DS.rand(0, n - 1);
  }

  /* ---------- BST helpers for the tree lane ---------- */
  function bstBuild(items) {
    let root = null;
    for (const it of items) {
      const node = { id: it.id, v: it.v, left: null, right: null };
      if (!root) { root = node; continue; }
      let c = root;
      for (;;) {
        const side = it.v < c.v ? 'left' : 'right';
        if (!c[side]) { c[side] = node; break; }
        c = c[side];
      }
    }
    return root;
  }
  function bstInorder(root) {
    const out = [];
    const walk = (n, d, parent) => { if (!n) return; walk(n.left, d + 1, n); out.push({ n, d, parent }); walk(n.right, d + 1, n); };
    walk(root, 0, null);
    return out;
  }

  /* ---------- step plans ---------- */
  function plan(struct, op, items, p) {
    const n = items.length;
    const steps = [];
    const vars = { n, p };
    const id = (i) => items[i].id;
    let newVal;

    if (struct === 'tree') {
      const root = bstBuild(items);
      vars.root = root;
      if (op === 'access') {
        bstInorder(root).slice(0, p + 1).forEach((e, i) => steps.push({ k: 'visit', id: e.n.id, v: e.n.v, last: i === p }));
      } else if (op === 'search' || op === 'delete') {
        const x = items[p].v;
        let c = root, d = 0, parent = null;
        while (c.v !== x) { steps.push({ k: 'visit', id: c.id, v: c.v }); parent = c; c = x < c.v ? c.left : c.right; d++; }
        steps.push({ k: 'visit', id: c.id, v: c.v, last: true, mark: op === 'delete' ? 'del' : 'found' });
        vars.d = d;
        if (op === 'delete') {
          let s = 0;
          if (c.left && c.right) {
            let q = c.right;
            steps.push({ k: 'visit', id: q.id, v: q.v, succ: true }); s++;
            while (q.left) { q = q.left; steps.push({ k: 'visit', id: q.id, v: q.v, succ: true }); s++; }
          }
          vars.s = s;
          steps.push({ k: 'treeRemove', v: x });
        }
      } else {
        const vals = items.map((it) => it.v);
        newVal = op === 'insertFront' ? Math.min(...vals) - 1 : Math.max(...vals) + 1;
        let c = root, d = 0;
        while (c) { steps.push({ k: 'visit', id: c.id, v: c.v }); c = newVal < c.v ? c.left : c.right; d++; }
        vars.d = d;
        steps.push({ k: 'treeInsert', v: newVal });
      }
      return { steps, vars };
    }

    const fresh = () => {
      const vals = new Set(items.map((it) => it.v));
      let v; do v = DS.rand(1, 99); while (vals.has(v));
      return v;
    };

    if (struct === 'array') {
      if (op === 'access') steps.push({ k: 'jump', id: id(p), i: p, v: items[p].v });
      else if (op === 'search') for (let i = 0; i <= p; i++) steps.push({ k: 'visit', id: id(i), v: items[i].v, last: i === p });
      else if (op === 'insertFront') {
        newVal = fresh();
        for (let j = n - 1; j >= 0; j--) steps.push({ k: 'shift', id: id(j), v: items[j].v });
        steps.push({ k: 'insert', at: 0, v: newVal });
      } else if (op === 'insertEnd') steps.push({ k: 'insert', at: n, v: (newVal = fresh()) });
      else {
        for (let i = 0; i <= p; i++) steps.push({ k: 'visit', id: id(i), v: items[i].v, last: i === p, mark: 'remove' });
        for (let j = p + 1; j < n; j++) steps.push({ k: 'shift', id: id(j), v: items[j].v, dir: 'left' });
        steps.push({ k: 'remove', id: id(p), v: items[p].v, free: true });
      }
    } else if (struct === 'linkedlist') {
      if (op === 'access' || op === 'search') for (let i = 0; i <= p; i++) steps.push({ k: 'visit', id: id(i), v: items[i].v, last: i === p });
      else if (op === 'insertFront') steps.push({ k: 'insert', at: 0, v: (newVal = fresh()) });
      else if (op === 'insertEnd') {
        newVal = fresh();
        for (let i = 0; i < n; i++) steps.push({ k: 'visit', id: id(i), v: items[i].v });
        steps.push({ k: 'insert', at: n, v: newVal });
      } else {
        for (let i = 0; i <= p; i++) steps.push({ k: 'visit', id: id(i), v: items[i].v, last: i === p, mark: 'remove' });
        steps.push({ k: 'remove', id: id(p), v: items[p].v });
      }
    } else if (struct === 'stack') {
      if (op === 'insertEnd') steps.push({ k: 'insert', at: n, v: (newVal = fresh()) });
      else if (op === 'insertFront') {
        newVal = fresh();
        for (let j = n - 1; j >= 0; j--) steps.push({ k: 'pop', id: id(j), v: items[j].v });
        steps.push({ k: 'insert', at: 0, v: newVal });
        for (let j = 0; j < n; j++) steps.push({ k: 'push', id: id(j), v: items[j].v });
      } else {
        for (let j = n - 1; j > p; j--) steps.push({ k: 'pop', id: id(j), v: items[j].v });
        if (op === 'delete') steps.push({ k: 'remove', id: id(p), v: items[p].v });
        else steps.push({ k: 'read', id: id(p), v: items[p].v });
        for (let j = p + 1; j < n; j++) steps.push({ k: 'push', id: id(j), v: items[j].v });
      }
    } else if (struct === 'queue') {
      if (op === 'insertEnd') steps.push({ k: 'insert', at: n, v: (newVal = fresh()) });
      else {
        if (op === 'insertFront') steps.push({ k: 'insert', at: n, v: (newVal = fresh()) });
        for (let i = 0; i < n; i++) {
          const target = i === p && op !== 'insertFront';
          steps.push({ k: target && op === 'delete' ? 'drop' : 'rotate', id: id(i), v: items[i].v, hit: target });
        }
      }
    }
    return { steps, vars };
  }

  /* ---------- lanes ---------- */
  function makeLane(struct, op) {
    const lane = { struct, op, items: base.map((it) => ({ ...it })), cls: new Map(), steps: 0 };
    lane.nameEl = h('span', { class: 'lane-name' }, tr('nav.' + struct));
    lane.oEl = h('code', { class: 'o-badge ' + (BIG_O[struct][op] === 'O(1)' ? 'b-fast' : BIG_O[struct][op].includes('log') ? 'b-good' : 'b-slow') }, BIG_O[struct][op]);
    lane.stepsEl = h('span', { class: 'lane-steps' }, stepsText(0));
    lane.timeEl = h('span', { class: 'lane-time' }, '0.00 s');
    lane.msgEl = h('div', { class: 'lane-msg' }, tr('r.ready'));
    lane.fill = h('div', { class: 'lane-fill' });
    lane.stage = h('div', { class: 'lane-stage ' + (struct === 'tree' ? 'tree' : 'linear') });
    lane.el = h('div', { class: 'lane' },
      h('div', { class: 'lane-head' },
        h('div', { class: 'lane-title' }, lane.nameEl, lane.oEl),
        h('div', { class: 'lane-stats' }, lane.stepsEl, lane.timeEl)),
      lane.stage,
      h('div', { class: 'lane-foot' }, lane.msgEl),
      h('div', { class: 'lane-bar' }, lane.fill));
    if (struct === 'tree') lane.root = bstBuild(lane.items);
    else {
      lane.track = h('div', { class: 'rl-track ' + struct });
      lane.stage.appendChild(lane.track);
    }
    return lane;
  }

  const BADGES = {
    linkedlist: (i, n) => [i === 0 && ['bottom', 'head']],
    stack: (i, n) => [i === 0 && ['bottom', 'bottom'], i === n - 1 && ['top', 'top']],
    queue: (i, n) => [i === 0 && ['top', 'front'], i === n - 1 && ['bottom', 'rear']],
    array: (i) => [],
  };

  function renderLinear(lane) {
    const n = lane.items.length;
    DS.flip(lane.track, lane.items, (it) => it.id,
      (it) => h('div', {}, h('div', { class: 'box' }, String(it.v)), lane.struct === 'array' ? h('div', { class: 'idx' }) : null),
      (el, it, i) => {
        el.querySelector('.box').textContent = it.v;
        const idx = el.querySelector('.idx');
        if (idx) idx.textContent = `[${i}]`;
        el.querySelectorAll('.badge').forEach((b) => b.remove());
        BADGES[lane.struct](i, n).filter(Boolean).forEach(([pos, text]) => el.appendChild(h('span', { class: `badge ${pos}` }, text)));
      });
  }

  function renderTree(lane) {
    const W = Math.max(280, lane.stage.clientWidth), H = 210;
    const list = bstInorder(lane.root);
    const maxD = Math.max(1, ...list.map((e) => e.d));
    const gapX = Math.min(52, (W - 40) / Math.max(1, list.length));
    const x0 = (W - gapX * list.length) / 2 + gapX / 2;
    const gapY = Math.min(46, (H - 40) / maxD);
    const pos = new Map(list.map((e, i) => [e.n.id, { x: x0 + i * gapX, y: 22 + e.d * gapY }]));
    const svg = DS.svg('svg', { class: 'svg-stage', viewBox: `0 0 ${W} ${H}` });
    svg.appendChild(DS.svgDefs());
    list.forEach((e) => {
      if (!e.parent) return;
      const a = pos.get(e.parent.id), b = pos.get(e.n.id);
      const hot = lane.cls.has(e.n.id) && lane.cls.has(e.parent.id);
      svg.appendChild(DS.svg('line', { class: 't-edge' + (hot ? ' hot' : ''), x1: a.x, y1: a.y, x2: b.x, y2: b.y }));
    });
    list.forEach((e) => {
      const p = pos.get(e.n.id);
      const g = DS.svg('g', { class: 't-node ' + (lane.cls.get(e.n.id) || ''), transform: `translate(${p.x},${p.y})` });
      g.appendChild(DS.svg('circle', { r: 15 }));
      const txt = DS.svg('text', { style: 'font-size:12px' });
      txt.textContent = e.n.v;
      g.appendChild(txt);
      svg.appendChild(g);
    });
    lane.stage.innerHTML = '';
    lane.stage.appendChild(svg);
  }

  const render = (lane) => (lane.struct === 'tree' ? renderTree(lane) : renderLinear(lane));
  const boxOf = (lane, id) => lane.track.querySelector(`[data-key="${id}"] .box`);

  function bstRemove(root, x) {
    if (!root) return null;
    if (x < root.v) root.left = bstRemove(root.left, x);
    else if (x > root.v) root.right = bstRemove(root.right, x);
    else {
      if (!root.left) return root.right;
      if (!root.right) return root.left;
      let s = root.right;
      while (s.left) s = s.left;
      root.v = s.v; root.id = s.id;
      root.right = bstRemove(root.right, s.v);
    }
    return root;
  }

  async function applyStep(lane, st) {
    if (lane.struct === 'tree') {
      if (st.k === 'visit') {
        lane.cls.forEach((c, id) => c === 'cur' && lane.cls.set(id, 'visited'));
        lane.cls.set(st.id, st.last ? st.mark || 'found' : st.succ ? 'cmp' : 'cur');
        lane.msgEl.textContent = tr(st.last ? 'r.s.found' : 'r.s.visit', { v: st.v });
      } else if (st.k === 'treeInsert') {
        const node = { id: DS.uid(), v: st.v, left: null, right: null };
        let c = lane.root;
        for (;;) { const side = st.v < c.v ? 'left' : 'right'; if (!c[side]) { c[side] = node; break; } c = c[side]; }
        lane.cls.forEach((c2, id) => lane.cls.set(id, 'visited'));
        lane.cls.set(node.id, 'new');
        lane.msgEl.textContent = tr('r.s.insert', { v: st.v });
      } else if (st.k === 'treeRemove') {
        lane.root = bstRemove(lane.root, st.v);
        lane.cls.clear();
        lane.msgEl.textContent = tr('r.s.remove', { v: st.v });
      }
      renderTree(lane);
      return;
    }

    const items = lane.items;
    const box = () => boxOf(lane, st.id);
    lane.track.querySelectorAll('.box.active').forEach((b) => { b.classList.remove('active'); b.classList.add('seen'); });
    switch (st.k) {
      case 'visit':
        box()?.classList.add(st.last ? st.mark || 'found' : 'active');
        lane.msgEl.textContent = tr(st.last ? 'r.s.found' : 'r.s.visit', { v: st.v });
        break;
      case 'jump':
        box()?.classList.add('found');
        lane.msgEl.textContent = tr('r.s.jump', { i: st.i, v: st.v });
        break;
      case 'read':
        box()?.classList.add('found');
        lane.msgEl.textContent = tr('r.s.read', { v: st.v });
        break;
      case 'shift':
        box()?.classList.add('compare', st.dir === 'left' ? 'nudge-l' : 'nudge-r');
        lane.msgEl.textContent = tr(st.dir === 'left' ? 'r.s.shiftL' : 'r.s.shift', { v: st.v });
        break;
      case 'pop':
        box()?.classList.add('out');
        lane.msgEl.textContent = tr('r.s.pop', { v: st.v });
        break;
      case 'push':
        box()?.classList.remove('out');
        lane.msgEl.textContent = tr('r.s.push', { v: st.v });
        break;
      case 'insert': {
        const it = { id: DS.uid(), v: st.v };
        items.splice(st.at, 0, it);
        lane.track.querySelectorAll('.box').forEach((b) => b.classList.remove('nudge-r', 'nudge-l'));
        renderLinear(lane);
        boxOf(lane, it.id)?.classList.add('new');
        lane.msgEl.textContent = tr('r.s.insert', { v: st.v });
        break;
      }
      case 'remove': {
        box()?.classList.add('remove');
        const el = lane.track.querySelector(`[data-key="${st.id}"]`);
        el?.classList.add('leave');
        items.splice(items.findIndex((it) => it.id === st.id), 1);
        lane.track.querySelectorAll('.box').forEach((b) => b.classList.remove('nudge-r', 'nudge-l'));
        setTimeout(() => lane.track.isConnected && renderLinear(lane), DS.dur());
        lane.msgEl.textContent = tr('r.s.remove', { v: st.v });
        break;
      }
      case 'rotate':
      case 'drop': {
        const i = items.findIndex((it) => it.id === st.id);
        const [it] = items.splice(i, 1);
        if (st.k === 'rotate') {
          items.push(it);
          renderLinear(lane);
          boxOf(lane, it.id)?.classList.add(st.hit ? 'found' : 'active');
          lane.msgEl.textContent = tr(st.hit ? 'r.s.rotateHit' : 'r.s.rotate', { v: st.v });
        } else {
          lane.track.querySelector(`[data-key="${st.id}"]`)?.classList.add('leave');
          setTimeout(() => lane.track.isConnected && renderLinear(lane), DS.dur());
          lane.msgEl.textContent = tr('r.s.drop', { v: st.v });
        }
        break;
      }
    }
  }

  async function runLane(lane, steps, total, t0) {
    lane.el.classList.add('running');
    lane.msgEl.textContent = tr('r.running');
    let counted = 0;
    for (const st of steps) {
      await applyStep(lane, st);
      if (st.free) continue;
      counted++;
      lane.steps = counted;
      lane.stepsEl.textContent = stepsText(counted);
      lane.fill.style.width = `${(counted / total) * 100}%`;
      refreshChart(true);
      await DS.sleep(STEP_MS);
    }
    lane.end = performance.now() - t0;
    lane.track?.querySelectorAll('.box.compare, .box.seen').forEach((b) => b.classList.remove('compare', 'seen'));
    lane.timeEl.textContent = fmtTime(lane.end);
    lane.el.classList.remove('running');
    lane.el.classList.add('finished');
  }

  function buildLanes() {
    lanesEl.innerHTML = '';
    lanes = [makeLane(ui.a.value, ui.op.value), makeLane(ui.b.value, ui.op.value)];
    lanes.forEach((lane, i) => {
      lanesEl.appendChild(lane.el);
      if (i === 0) lanesEl.appendChild(h('div', { class: 'vs-badge' }, tr('r.vs')));
    });
    lanes.forEach(render);
    resultEl.innerHTML = '';
    resultEl.className = 'race-result';
    const op = ui.op.value;
    const lines = [];
    lanes.forEach((lane, i) => {
      lines.push(`// ${'AB'[i]}: ${tr('nav.' + lane.struct)} — ${tr('r.op.' + op)} — ${BIG_O[lane.struct][op]}`);
      lines.push(`steps_${'AB'[i]} = ${FORMULA[lane.struct][op]}`);
    });
    lines.push(`T = steps × t_step   // t_step = ${Math.round(STEP_MS / DS.speed)} ms`);
    lines.push(tr('r.codeHint'));
    DS.code(tr('r.op.' + op), lines);
  }

  /* ---------- race ---------- */
  const race = () => DS.run(async () => {
    const n = base.length;
    const op = ui.op.value;
    const p = targetPos(n);
    buildLanes();
    lanes.forEach((l) => { l.steps = 0; l.liveMs = 0; });
    mountChart();
    refreshChart(true);
    const plans = lanes.map((lane) => plan(lane.struct, op, lane.items, p));
    const counts = plans.map((pl) => pl.steps.filter((s) => !s.free).length);
    const maxSteps = Math.max(...counts);
    DS.log(tr('r.log.start', { a: tr('nav.' + lanes[0].struct), b: tr('nav.' + lanes[1].struct), op: tr('r.op.' + op), p }));

    const t0 = performance.now();
    let ticking = true;
    const tick = () => {
      if (!ticking) return;
      lanes.forEach((lane, i) => { if (lane.end == null) { lane.liveMs = performance.now() - t0; lane.timeEl.textContent = fmtTime(lane.liveMs); } refreshChart(true); });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    await Promise.all(lanes.map((lane, i) => runLane(lane, plans[i].steps, maxSteps, t0)));
    ticking = false;

    const [A, B] = lanes;
    if (counts[0] === counts[1]) {
      resultEl.classList.add('tie');
      resultEl.textContent = tr('r.tie', { n: counts[0] });
    } else {
      const wi = counts[0] < counts[1] ? 0 : 1;
      lanes[wi].el.classList.add('winner');
      lanes[1 - wi].el.classList.add('loser');
      lanes[wi].el.querySelector('.lane-head').appendChild(h('span', { class: 'win-tag' }, tr('r.winner')));
      const x = fmtRatio(Math.max(...counts) / Math.min(...counts));
      resultEl.classList.add('win');
      resultEl.textContent = tr('r.winMsg', { w: tr('nav.' + lanes[wi].struct), a: counts[wi], b: counts[1 - wi], x, ms: fmtTime(Math.abs(A.end - B.end)) });
    }
    DS.log(resultEl.textContent, 'ok');
    lastRun = { op, p, n, tStep: STEP_MS / DS.speed, lanes: lanes.map((l, i) => ({ struct: l.struct, steps: counts[i], vars: plans[i].vars, measured: l.end })) };
    refreshChart(false);
    renderFormula();
    drawScale(op, -1);
    await DS.sleep(200);
    await bench();
  });

  /* ---------- formula panel ---------- */
  function renderFormula() {
    formulaEl.innerHTML = '';
    formulaEl.appendChild(h('div', { class: 'panel-head' },
      h('h3', {}, tr('r.f.title')), h('p', { class: 'muted' }, tr('r.f.intro'))));
    if (!lastRun) { formulaEl.appendChild(h('p', { class: 'muted pending' }, tr('r.f.pending'))); return; }
    const { op, tStep } = lastRun;
    const grid = h('div', { class: 'calc-grid' });
    lastRun.lanes.forEach((L) => {
      const f = FORMULA[L.struct][op];
      const vars = { ...L.vars };
      delete vars.root;
      const usedVars = Object.fromEntries(Object.entries(vars).filter(([k]) => usesVar(f, k)));
      const steps = evalFormula(f, vars);
      const est = steps * tStep;
      const bigP = lastRun.p / Math.max(1, lastRun.n - 1);
      const at1M = predictSteps(L.struct, op, 1e6, Math.round(bigP * (1e6 - 1)));
      const row = (k, v, cls = '') => h('div', { class: 'calc-row ' + cls }, h('span', { class: 'calc-k' }, k), h('span', { class: 'calc-v' }, v));
      grid.appendChild(h('div', { class: 'calc-card' },
        h('div', { class: 'calc-title' }, h('b', {}, tr('nav.' + L.struct)), h('span', {}, tr('r.op.' + op)), h('code', { class: 'o-badge b-slow' }, BIG_O[L.struct][op])),
        row(tr('r.f.vars'), Object.entries(usedVars).map(([k, v]) => `${k} = ${v}`).join(', ') || '—'),
        row(tr('r.f.steps'), h('code', {}, `steps = ${f}`)),
        row(tr('r.f.subst'), h('code', {}, substitute(f, usedVars) === String(steps) ? `steps = ${steps}` : `steps = ${substitute(f, usedVars)} = ${steps}`)),
        row(tr('r.f.time'), h('code', {}, 'T = steps × t_step')),
        row(tr('r.f.calc'), h('code', {}, `T = ${steps} × ${Math.round(tStep)} ms = ${fmtInt(est)} ms`), 'hl'),
        row(tr('r.f.measured'), h('code', {}, `${fmtInt(L.measured)} ms  (Δ ${fmtInt(Math.abs(L.measured - est))} ms)`)),
        row(tr('r.f.growth'), tr('r.f.growthText', { s: fmtInt(at1M) }))));
    });
    formulaEl.appendChild(grid);
    const [a, b] = lastRun.lanes;
    const ratio = Math.max(a.steps, b.steps) / Math.min(a.steps, b.steps);
    formulaEl.appendChild(h('div', { class: 'calc-summary' },
      h('code', {}, `T_${tr('nav.' + a.struct)} / T_${tr('nav.' + b.struct)} = ${a.steps} / ${b.steps} = ${(a.steps / b.steps).toFixed(2)}`),
      h('span', {}, ratio === 1 ? tr('r.f.equal') : tr('r.f.faster', { w: tr('nav.' + (a.steps < b.steps ? a.struct : b.struct)), x: fmtRatio(ratio) }))));
    formulaEl.appendChild(h('p', { class: 'legend-text' }, tr('r.f.legend')));
  }

  /* ---------- real benchmark ---------- */
  class LNode { constructor(v) { this.v = v; this.next = null; } }
  class Queue {
    constructor(vals) { this.a = vals.slice(); this.h = 0; }
    get size() { return this.a.length - this.h; }
    enq(x) { this.a.push(x); }
    deq() {
      const x = this.a[this.h++];
      if (this.h > 4096 && this.h * 2 > this.a.length) { this.a = this.a.slice(this.h); this.h = 0; }
      return x;
    }
  }
  function bstIns(t, x) {
    const node = { v: x, left: null, right: null };
    if (!t.root) { t.root = node; return; }
    let c = t.root;
    for (;;) {
      if (x === c.v) return;
      const side = x < c.v ? 'left' : 'right';
      if (!c[side]) { c[side] = node; return; }
      c = c[side];
    }
  }

  const IMPL = {
    array: {
      build: (vals) => vals.slice(),
      access: (s, i) => s[i],
      search: (s, x) => { for (let i = 0; i < s.length; i++) if (s[i] === x) return i; return -1; },
      insertFront: (s, x) => s.unshift(x),
      insertEnd: (s, x) => s.push(x),
      delete: (s, x) => { for (let i = 0; i < s.length; i++) if (s[i] === x) { s.splice(i, 1); return i; } return -1; },
    },
    linkedlist: {
      build(vals) {
        const l = { head: null };
        let tail = null;
        for (const v of vals) { const node = new LNode(v); if (tail) tail.next = node; else l.head = node; tail = node; }
        return l;
      },
      access(l, i) { let c = l.head; while (i-- > 0 && c) c = c.next; return c && c.v; },
      search(l, x) { let c = l.head; while (c && c.v !== x) c = c.next; return c ? 1 : 0; },
      insertFront(l, x) { const node = new LNode(x); node.next = l.head; l.head = node; },
      insertEnd(l, x) {
        const node = new LNode(x);
        if (!l.head) { l.head = node; return; }
        let c = l.head;
        while (c.next) c = c.next;
        c.next = node;
      },
      delete(l, x) {
        if (!l.head) return;
        if (l.head.v === x) { l.head = l.head.next; return; }
        let c = l.head;
        while (c.next && c.next.v !== x) c = c.next;
        if (c.next) c.next = c.next.next;
      },
    },
    stack: {
      build: (vals) => ({ a: vals.slice(), tmp: [] }),
      access(s, i) {
        const { a, tmp } = s;
        while (a.length > i + 1) tmp.push(a.pop());
        const v = a[a.length - 1];
        while (tmp.length) a.push(tmp.pop());
        return v;
      },
      search(s, x) {
        const { a, tmp } = s;
        let found = 0;
        while (a.length) { const v = a.pop(); tmp.push(v); if (v === x) { found = 1; break; } }
        while (tmp.length) a.push(tmp.pop());
        return found;
      },
      insertFront(s, x) {
        const { a, tmp } = s;
        while (a.length) tmp.push(a.pop());
        a.push(x);
        while (tmp.length) a.push(tmp.pop());
      },
      insertEnd: (s, x) => s.a.push(x),
      delete(s, x) {
        const { a, tmp } = s;
        while (a.length) { const v = a.pop(); if (v === x) break; tmp.push(v); }
        while (tmp.length) a.push(tmp.pop());
      },
    },
    queue: {
      build: (vals) => new Queue(vals),
      access(q, i) { let v; const n = q.size; for (let k = 0; k < n; k++) { const x = q.deq(); if (k === i) v = x; q.enq(x); } return v; },
      search(q, x) { let f = 0; const n = q.size; for (let k = 0; k < n; k++) { const y = q.deq(); if (y === x) f = 1; q.enq(y); } return f; },
      insertFront(q, x) { const n = q.size; q.enq(x); for (let k = 0; k < n; k++) q.enq(q.deq()); },
      insertEnd: (q, x) => q.enq(x),
      delete(q, x) { const n = q.size; for (let k = 0; k < n; k++) { const y = q.deq(); if (y !== x) q.enq(y); } },
    },
    tree: {
      build(vals) { const t = { root: null }; for (const v of vals) bstIns(t, v); return t; },
      access(t, k) {
        const st = [];
        let c = t.root;
        while (c || st.length) {
          while (c) { st.push(c); c = c.left; }
          c = st.pop();
          if (k-- === 0) return c.v;
          c = c.right;
        }
      },
      search(t, x) { let c = t.root; while (c && c.v !== x) c = x < c.v ? c.left : c.right; return c ? 1 : 0; },
      insertFront: (t, x) => bstIns(t, x),
      insertEnd: (t, x) => bstIns(t, x),
      delete(t, x) {
        const del = (node, v) => {
          if (!node) return null;
          if (v < node.v) node.left = del(node.left, v);
          else if (v > node.v) node.right = del(node.right, v);
          else {
            if (!node.left) return node.right;
            if (!node.right) return node.left;
            let s = node.right;
            while (s.left) s = s.left;
            node.v = s.v;
            node.right = del(node.right, s.v);
          }
          return node;
        };
        t.root = del(t.root, x);
      },
    },
  };

  function shuffled(n) {
    const a = Array.from({ length: n }, (_, i) => i * 2);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  let sink = 0;
  function measure(struct, op, N, caseName) {
    const vals = shuffled(N);
    const posOf = () => (caseName === 'front' ? 0 : caseName === 'end' ? N - 1 : caseName === 'middle' ? N >> 1 : Math.floor(Math.random() * N));
    const avgP = caseName === 'random' ? N >> 1 : posOf();
    const predicted = predictSteps(struct, op, N, avgP);
    let R = Math.max(3, Math.min(200000, Math.floor(4e6 / predicted)));
    if (op === 'delete') R = Math.min(R, N >> 2);
    if (struct === 'tree' && op.startsWith('insert')) R = Math.min(R, 20000);

    const args = [];
    if (op === 'access') for (let i = 0; i < R; i++) args.push(posOf());
    else if (op === 'search') for (let i = 0; i < R; i++) args.push(vals[posOf()]);
    else if (op === 'delete') {
      const order = vals.slice();
      if (caseName === 'end') order.reverse();
      else if (caseName === 'middle') { const m = N >> 1; order.splice(0, m - (R >> 1)); }
      else if (caseName === 'random') order.sort(() => Math.random() - 0.5);
      for (let i = 0; i < R; i++) args.push(order[i]);
    } else for (let i = 0; i < R; i++) args.push(Math.floor(Math.random() * N) * 2 + 1);

    const impl = IMPL[struct];
    const warm = impl.build(vals);
    for (let i = 0; i < Math.min(R, 50); i++) sink ^= impl[op](warm, args[i]) | 0;

    // performance.now() is coarse (~0.1 ms) without cross-origin isolation, so repeat whole rounds on a
    // fresh structure until enough time has accumulated; rebuilding is not timed.
    const fn = impl[op];
    const wall = performance.now();
    let total = 0, rounds = 0;
    do {
      const s = impl.build(vals);
      const t0 = performance.now();
      for (let i = 0; i < R; i++) sink ^= fn(s, args[i]) | 0;
      total += performance.now() - t0;
      rounds++;
    } while (total < 15 && rounds < 200 && performance.now() - wall < 600);
    return { R: R * rounds, total, avg: total / (R * rounds), predicted, N };
  }

  async function bench() {
    if (!lanes.length) return;
    const N = Number(ui.N.value);
    const op = ui.op.value;
    const caseName = ui.case.value;
    benchEl.innerHTML = '';
    benchEl.appendChild(benchHead());
    const status = h('p', { class: 'muted pending' }, tr('r.b.measuring'));
    benchEl.appendChild(status);
    const res = [];
    for (const lane of lanes) {
      await new Promise((r) => setTimeout(r, 40));
      res.push({ struct: lane.struct, ...measure(lane.struct, op, N, caseName) });
    }
    status.remove();
    const maxAvg = Math.max(...res.map((r) => r.avg));
    const grid = h('div', { class: 'calc-grid' });
    res.forEach((r) => {
      const row = (k, v, cls = '') => h('div', { class: 'calc-row ' + cls }, h('span', { class: 'calc-k' }, k), h('span', { class: 'calc-v' }, v));
      grid.appendChild(h('div', { class: 'calc-card' },
        h('div', { class: 'calc-title' }, h('b', {}, tr('nav.' + r.struct)), h('span', {}, tr('r.op.' + op)), h('span', { class: 'muted' }, `N = ${fmtInt(N)}`)),
        row(tr('r.b.reps'), h('code', {}, `R = ${fmtInt(r.R)}`)),
        row(tr('r.b.total'), h('code', {}, fmtTime(r.total))),
        row(tr('r.b.avg'), h('code', {}, `${fmtTime(r.total)} ÷ ${fmtInt(r.R)} = ${fmtTime(r.avg)}`), 'hl'),
        row(tr('r.b.ops'), h('code', {}, fmtInt(1000 / r.avg))),
        row(tr('r.b.pred'), h('code', {}, `${FORMULA[r.struct][op]} ≈ ${fmtInt(r.predicted)}`)),
        h('div', { class: 'bench-bar' }, h('div', { class: 'bench-fill ' + (r.avg === maxAvg ? 'slow' : 'fast'), style: `width:${Math.max(1.5, (r.avg / maxAvg) * 100)}%` }))));
    });
    benchEl.appendChild(grid);
    const [a, b] = res;
    const fast = a.avg <= b.avg ? a : b, slow = fast === a ? b : a;
    const measured = slow.avg / fast.avg;
    const predicted = Math.max(a.predicted, b.predicted) / Math.min(a.predicted, b.predicted);
    benchEl.appendChild(h('div', { class: 'calc-summary' },
      h('span', {}, measured < 1.15 ? tr('r.b.same') : tr('r.b.faster', { w: tr('nav.' + fast.struct), x: fmtRatio(measured) })),
      h('span', { class: 'muted' }, tr('r.b.predRatio', { x: fmtRatio(predicted) }))));
    benchEl.appendChild(h('p', { class: 'legend-text' }, tr('r.b.note')));
    DS.log(tr('r.log.bench', { a: tr('nav.' + a.struct), ta: fmtTime(a.avg), b: tr('nav.' + b.struct), tb: fmtTime(b.avg), n: fmtInt(N) }), 'ok');
  }

  function benchHead() {
    return h('div', { class: 'panel-head' }, h('h3', {}, tr('r.b.title')), h('p', { class: 'muted' }, tr('r.b.intro')));
  }

  function resetView() {
    if (DS.busy) return;
    lastRun = null;
    buildLanes();
    mountChart();
    drawScale(ui?.scaleOp || ui?.op?.value || 'search', -1);
    renderFormula();
    benchEl.innerHTML = '';
    benchEl.appendChild(benchHead());
    benchEl.appendChild(h('p', { class: 'muted pending' }, tr('r.f.pending')));
  }

  DS.register({
    id: 'race',
    group: 'Compare',
    get title() { return tr('r.title'); },
    get description() { return tr('r.desc'); },
    mount(stage) {
      stage.className = 'stage plain';
      lanesEl = h('div', { class: 'lanes' });
      resultEl = h('div', { class: 'race-result' });
      chartEl = h('div', {});
      formulaEl = h('div', { class: 'card race-panel' });
      benchEl = h('div', { class: 'card race-panel' });
      scaleEl = h('div', {});
      stage.append(lanesEl, resultEl, chartEl, formulaEl, benchEl, scaleEl);

      const opt = (sel, values, labelKey) => { sel.innerHTML = ''; values.forEach((v) => sel.appendChild(h('option', { value: v }, tr(labelKey(v))))); };
      ui = DS.controls([
        { type: 'select', id: 'a', label: 'A' },
        { label: '⇄', id: 'swap', onClick: () => { if (DS.busy) return; [ui.a.value, ui.b.value] = [ui.b.value, ui.a.value]; resetView(); } },
        { type: 'select', id: 'b', label: 'B' },
        '|',
        { type: 'select', id: 'op', label: tr('r.op') },
        { type: 'select', id: 'case', label: tr('r.case') },
        { type: 'select', id: 'n', label: 'n' },
        '|',
        { label: tr('r.start'), variant: 'primary', onClick: race },
        { label: tr('r.newData'), variant: 'ghost', onClick: () => { if (DS.busy) return; newData(Number(ui.n.value)); resetView(); } },
        '|',
        { type: 'select', id: 'N', label: 'N' },
        { label: tr('r.b.run'), onClick: () => DS.run(bench) },
      ]);
      ui.swap.title = tr('r.swap');
      opt(ui.a, STRUCTS, (s) => 'nav.' + s);
      opt(ui.b, STRUCTS, (s) => 'nav.' + s);
      opt(ui.op, OPS, (o) => 'r.op.' + o);
      opt(ui.case, CASES, (c) => 'r.case.' + c);
      ui.n.innerHTML = '';
      [6, 8, 10, 12, 14].forEach((n) => ui.n.appendChild(h('option', { value: n }, String(n))));
      ui.N.innerHTML = '';
      [1000, 10000, 100000].forEach((n) => ui.N.appendChild(h('option', { value: n }, fmtInt(n))));
      ui.a.value = 'linkedlist';
      ui.b.value = 'queue';
      ui.op.value = 'search';
      ui.case.value = 'middle';
      ui.n.value = '10';
      ui.N.value = '10000';
      ['a', 'b', 'op', 'case'].forEach((k) => ui[k].addEventListener('change', () => { ui.scaleOp = ui.op.value; resetView(); }));
      ui.n.addEventListener('change', () => { newData(Number(ui.n.value)); resetView(); });
      newData(10);
      mountScale();
      resetView();
    },
    resize() { if (!DS.busy && lanes.length) lanes.filter((l) => l.struct === 'tree').forEach(renderTree); },
  });
})();
