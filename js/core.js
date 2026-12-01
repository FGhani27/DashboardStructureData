/* Shared helpers used by every visualizer. Exposed on window.DS. */
(function () {
  const DS = (window.DS = {
    views: {},
    order: [],
    speed: 1,
    runId: 0,
    busy: false,
  });

  class Cancelled extends Error {}
  DS.Cancelled = Cancelled;

  DS.register = function (view) {
    DS.views[view.id] = view;
    DS.order.push(view.id);
  };

  DS.baseDur = 450;
  DS.dur = () => DS.baseDur / DS.speed;

  /* Sleep that aborts when the user switches views (runId changes). */
  DS.sleep = function (ms) {
    const id = DS.runId;
    return new Promise((resolve, reject) => {
      setTimeout(() => (id === DS.runId ? resolve() : reject(new Cancelled())), ms / DS.speed);
    });
  };
  DS.step = (mult = 1) => DS.sleep(650 * mult);

  /* Run an animated operation: locks controls, catches cancellation. */
  DS.run = async function (fn) {
    if (DS.busy) return;
    setBusy(true);
    const id = DS.runId;
    try {
      await fn();
    } catch (e) {
      if (!(e instanceof Cancelled)) {
        console.error(e);
        DS.log(String(e.message || e), 'err');
      }
    } finally {
      if (id === DS.runId) {
        setBusy(false);
        DS.line(-1);
      }
    }
  };

  function setBusy(b) {
    DS.busy = b;
    document.querySelectorAll('#controls button, #controls input, #controls select').forEach((el) => {
      if (!el.dataset.always) el.disabled = b;
    });
  }
  DS.setBusy = setBusy;

  /* Tiny element builder. */
  DS.h = function (tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(c) : c);
    }
    return el;
  };

  const SVGNS = 'http://www.w3.org/2000/svg';
  DS.svg = function (tag, attrs = {}) {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  /* Gradient defs shared by tree and graph. */
  DS.svgDefs = function () {
    const defs = DS.svg('defs');
    const grads = {
      nodeGrad: ['#5b3fd1', '#1f6f8b'],
      amberGrad: ['#f59e0b', '#b45309'],
      cyanGrad: ['#06b6d4', '#2563eb'],
      greenGrad: ['#10b981', '#047857'],
      redGrad: ['#ef4444', '#991b1b'],
    };
    for (const [id, [a, b]] of Object.entries(grads)) {
      const g = DS.svg('linearGradient', { id, x1: '0', y1: '0', x2: '1', y2: '1' });
      g.appendChild(DS.svg('stop', { offset: '0%', 'stop-color': a }));
      g.appendChild(DS.svg('stop', { offset: '100%', 'stop-color': b }));
      defs.appendChild(g);
    }
    return defs;
  };

  let uid = 0;
  DS.uid = () => ++uid;
  DS.rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  /* Keyed render with FLIP animation: existing elements glide to their new spot. */
  DS.flip = function (container, items, keyFn, create, update) {
    const existing = new Map();
    [...container.children].forEach((el) => el.dataset.key && existing.set(el.dataset.key, el));
    const first = new Map();
    existing.forEach((el, k) => first.set(k, el.getBoundingClientRect()));

    const els = items.map((item, i) => {
      const k = String(keyFn(item));
      let el = existing.get(k);
      if (!el) {
        el = create(item, i);
        el.dataset.key = k;
        el.classList.add('item', 'enter');
        el.addEventListener('animationend', () => el.classList.remove('enter'), { once: true });
      }
      existing.delete(k);
      if (update) update(el, item, i);
      return el;
    });
    existing.forEach((el) => el.remove());
    els.forEach((el) => container.appendChild(el));

    const moved = [];
    els.forEach((el) => {
      const f = first.get(el.dataset.key);
      if (!f) return;
      const l = el.getBoundingClientRect();
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      if (dx || dy) {
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
        moved.push(el);
      }
    });
    if (moved.length) {
      container.offsetHeight; // force reflow so the inverted position is painted
      moved.forEach((el) => {
        el.style.transition = '';
        el.style.transform = '';
      });
    }
  };

  /* Play the CSS leave animation on an element, then resolve. */
  DS.leave = async function (el) {
    if (!el) return;
    el.classList.add('leave');
    await DS.sleep(DS.baseDur);
  };

  DS.tween = function (duration, onFrame) {
    const id = DS.runId;
    return new Promise((resolve) => {
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      function frame(now) {
        if (id !== DS.runId) return resolve();
        const t = Math.min(1, (now - start) / duration);
        onFrame(ease(t));
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  };

  /* ---------- pseudocode panel ---------- */
  const KW = /\b(if|else|while|for|return|in|not|and|or|to|down|do|new|null|function|continue|break|each)\b/g;
  DS.code = function (title, lines) {
    document.getElementById('codeTitle').textContent = title ? `— ${title}` : '';
    const pre = document.getElementById('code');
    pre.innerHTML = '';
    lines.forEach((ln) => {
      const span = document.createElement('span');
      span.className = 'ln';
      const esc = ln.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const [codePart, comment] = esc.split('//');
      span.innerHTML = codePart.replace(KW, '<span class="kw">$1</span>') +
        (comment !== undefined ? `<span class="cm">//${comment}</span>` : '');
      pre.appendChild(span);
    });
  };
  DS.line = function (i) {
    document.querySelectorAll('#code .ln').forEach((el, j) => el.classList.toggle('on', j === i));
  };

  /* ---------- log ---------- */
  let logN = 0;
  DS.log = function (msg, type = '') {
    const ol = document.getElementById('log');
    const li = DS.h('li', { class: type }, DS.h('span', { class: 'n' }, String(++logN).padStart(2, '0')), DS.h('span', {}, msg));
    ol.prepend(li);
    while (ol.children.length > 60) ol.lastChild.remove();
  };
  DS.clearLog = function () {
    logN = 0;
    document.getElementById('log').innerHTML = '';
  };

  let toastTimer;
  DS.toast = function (msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  };

  /* Read an integer from an input; toast + return null when invalid. */
  DS.num = function (input, label = 'value', min = -999, max = 999) {
    const raw = input.value.trim();
    const n = Number(raw);
    if (raw === '' || !Number.isInteger(n) || n < min || n > max) {
      DS.toast(DS.t('num.invalid', { label: DS.t('w.' + label), min, max }));
      input.focus();
      return null;
    }
    return n;
  };

  /* Build the control bar from a spec. Returns { inputs by id }. */
  DS.controls = function (spec) {
    const bar = document.getElementById('controls');
    bar.innerHTML = '';
    const refs = {};
    spec.forEach((s) => {
      if (s === '|') return bar.appendChild(DS.h('span', { class: 'sep' }));
      if (s.type === 'input') {
        const el = DS.h('input', {
          type: s.inputType || 'number', placeholder: s.placeholder || '', id: 'in-' + s.id,
          value: s.value ?? '', style: s.width ? `width:${s.width}px` : null, 'aria-label': s.placeholder,
        });
        if (s.enter) el.addEventListener('keydown', (e) => e.key === 'Enter' && s.enter());
        refs[s.id] = el;
        bar.appendChild(el);
      } else if (s.type === 'select') {
        const el = DS.h('select', { id: 'in-' + s.id, 'aria-label': s.label });
        (s.options || []).forEach((o) => el.appendChild(DS.h('option', { value: o }, o)));
        refs[s.id] = el;
        bar.appendChild(s.label ? DS.h('span', { class: 'ctl' }, DS.h('label', { class: 'lbl', for: 'in-' + s.id }, s.label), el) : el);
      } else {
        const el = DS.h('button', { type: 'button', class: s.variant || '', onclick: s.onClick }, s.label);
        refs[s.id || s.label] = el;
        bar.appendChild(el);
      }
    });
    return refs;
  };

  DS.head = function (view) {
    const head = document.getElementById('viewHead');
    head.innerHTML = '';
    head.appendChild(DS.h('div', { class: 'eyebrow' }, DS.t(view.group ? 'head.' + view.group : 'head.learn')));
    head.appendChild(DS.h('h1', {}, view.title));
    head.appendChild(DS.h('p', {}, view.description));
    if (view.complexity) {
      const chips = DS.h('div', { class: 'chips' });
      view.complexity.forEach(([op, o]) => chips.appendChild(DS.h('span', { class: 'chip' }, op, DS.h('b', {}, o))));
      head.appendChild(chips);
    }
    head.style.animation = 'none';
    head.offsetHeight;
    head.style.animation = '';
  };
})();
