(function () {
  const { h, t } = DS;

  const cards = {
    Linear: [
      { id: 'array', art: () => h('div', { class: 'mini-arr' }, h('span'), h('span'), h('span'), h('span'), h('span')) },
      { id: 'linkedlist', art: () => h('div', { class: 'mini-ll' }, h('span'), h('i'), h('span'), h('i'), h('span'), h('i'), h('span')) },
      { id: 'stack', art: () => h('div', { class: 'mini-stack' }, h('span'), h('span'), h('span'), h('span')) },
      { id: 'queue', art: () => h('div', { class: 'mini-q' }, ...Array.from({ length: 8 }, () => h('span'))) },
    ],
    'Non-Linear': [
      { id: 'tree', art: () => miniTree() },
      { id: 'graph', art: () => miniGraph() },
    ],
    Compare: [
      { id: 'race', art: () => h('div', { class: 'mini-race' }, h('div', {}, h('i'), h('span', {}, '0.42 s')), h('div', {}, h('i'), h('span', {}, '2.94 s'))) },
    ],
  };

  function miniSvg(nodes, edges) {
    const svg = DS.svg('svg', { class: 'mini-svg', viewBox: '0 0 160 92' });
    edges.forEach(([a, b]) => svg.appendChild(DS.svg('line', { x1: nodes[a][0], y1: nodes[a][1], x2: nodes[b][0], y2: nodes[b][1] })));
    nodes.forEach(([x, y]) => svg.appendChild(DS.svg('circle', { cx: x, cy: y, r: 10 })));
    return svg;
  }
  const miniTree = () => miniSvg([[80, 14], [40, 46], [120, 46], [20, 78], [60, 78], [140, 78]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]]);
  const miniGraph = () => miniSvg([[20, 45], [65, 15], [65, 75], [110, 45], [150, 15], [150, 75]], [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 2], [4, 5]]);

  /* Landing page content for the active language; code samples always come from learn.js. */
  function content() {
    const base = DS.learn;
    const loc = DS.learnI18n && DS.learnI18n[DS.lang];
    if (!loc) return { benefits: base.benefits, structures: base.structures, rows: base.compare.rows, guide: base.guide };
    return {
      benefits: base.benefits.map((b, i) => ({ ...b, ...loc.benefits[i] })),
      structures: base.structures.map((s) => ({ ...s, ...loc.structures[s.id] })),
      rows: loc.compare,
      guide: loc.guide,
    };
  }

  /* ---------- small helpers ---------- */
  const section = (id, key, intro = true) =>
    h('section', { class: 'ov-section', id: 'ov-' + id },
      h('div', { class: 'ov-eyebrow' }, t(`o.${key}.eyebrow`)),
      h('h2', { class: 'ov-h2' }, t(`o.${key}.title`)),
      intro ? h('p', { class: 'ov-intro' }, t(`o.${key}.intro`)) : null);

  function badgeClass(o) {
    if (/O\(1\)/.test(o)) return 'b-fast';
    if (/log|deg/.test(o)) return 'b-good';
    return 'b-slow';
  }
  const badge = (o) => h('code', { class: 'o-badge ' + badgeClass(o) }, o);

  const JS_RE = /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(class|constructor|return|const|let|new|if|else|while|for|of|this|null|true|false|continue|delete|get|yield)\b|\b(\d+)\b/g;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function highlight(src) {
    let out = '', last = 0;
    src.replace(JS_RE, (m, cm, str, kw, num, idx) => {
      out += esc(src.slice(last, idx));
      const cls = cm ? 'cm' : str ? 'st' : kw ? 'kw' : 'nu';
      out += `<span class="${cls}">${esc(m)}</span>`;
      last = idx + m.length;
      return m;
    });
    return out + esc(src.slice(last));
  }

  const scrollTo = (id) => document.getElementById('ov-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  /* ---------- sections ---------- */
  function identityCard() {
    const field = (label, value, mono) =>
      h('div', { class: 'id-field' }, h('span', { class: 'id-label' }, label), h('span', { class: 'id-value' + (mono ? ' mono' : '') }, value));
    return h('div', { class: 'identity' },
      h('div', { class: 'id-badge' }, h('span', {}, 'MCS'), h('b', {}, '101')),
      h('div', { class: 'id-main' },
        h('div', { class: 'id-eyebrow' }, t('id.assignment')),
        h('div', { class: 'id-course' }, 'MCS101 — Topics In Programming')),
      h('div', { class: 'id-fields' },
        field(t('id.name'), 'Fajar Abdul Ghani'),
        field(t('id.nim'), '20260804022', true)));
  }

  function jumpNav() {
    const ids = ['what', 'why', 'explore', 'deep', 'compare', 'choose'];
    return h('div', { class: 'jump-nav' }, ...ids.map((id) => h('button', { type: 'button', class: 'jump', onclick: () => scrollTo(id) }, t('o.jump.' + id))));
  }

  function whatSection() {
    const s = section('what', 'what', false);
    s.appendChild(h('div', { class: 'what-grid' },
      h('div', { class: 'card what-card' },
        h('p', {}, t('o.what.p1a'), h('b', {}, t('o.what.p1b')), t('o.what.p1c')),
        h('p', {}, t('o.what.p2')),
        h('div', { class: 'formula' }, h('span', {}, t('o.what.program')), h('i', {}, '='), h('span', {}, t('o.what.ds')), h('i', {}, '+'), h('span', {}, t('o.what.algo'))),
        h('p', { class: 'muted' }, t('o.what.wirth'))),
      h('div', { class: 'type-col' },
        h('div', { class: 'card type-card' },
          h('div', { class: 'type-art' }, h('div', { class: 'mini-ll' }, h('span'), h('i'), h('span'), h('i'), h('span'), h('i'), h('span'))),
          h('h3', {}, t('o.linear')),
          h('p', {}, t('o.linear.text')),
          h('div', { class: 'tags' }, ...['array', 'linkedlist', 'stack', 'queue'].map((id) => h('span', { class: 'tag' }, t('nav.' + id))))),
        h('div', { class: 'card type-card' },
          h('div', { class: 'type-art' }, miniTree()),
          h('h3', {}, t('o.nonlinear')),
          h('p', {}, t('o.nonlinear.text')),
          h('div', { class: 'tags' }, ...[t('o.tree'), t('nav.tree'), t('nav.graph')].map((x) => h('span', { class: 'tag' }, x)))))));
    return s;
  }

  function whySection(c) {
    const s = section('why', 'why');
    s.appendChild(h('div', { class: 'benefit-grid' }, ...c.benefits.map((b, i) =>
      h('div', { class: 'card benefit', style: `animation-delay:${i * 60}ms` },
        h('div', { class: 'benefit-ico' }, b.ico), h('h3', {}, b.title), h('p', {}, b.text)))));

    const race = h('div', { class: 'card race' },
      h('div', { class: 'race-head' },
        h('div', {}, h('h3', {}, t('o.race.title')), h('p', { class: 'muted' }, t('o.race.sub'))),
        h('button', { type: 'button', class: 'primary', onclick: () => runRace(race) }, t('o.race.run'))),
      raceRow(t('o.race.linear'), 'O(n)', 1000000, 'slow'),
      raceRow(t('o.race.bst'), 'O(log n)', 20, 'good'),
      raceRow(t('o.race.index'), 'O(1)', 1, 'fast'));
    s.appendChild(race);
    return s;
  }

  function raceRow(label, o, steps, kind) {
    return h('div', { class: 'race-row', 'data-steps': steps },
      h('div', { class: 'race-label' }, h('span', {}, label), badge(o)),
      h('div', { class: 'race-track' }, h('div', { class: 'race-bar ' + kind })),
      h('div', { class: 'race-num' }, '0'));
  }

  function runRace(card) {
    const rows = [...card.querySelectorAll('.race-row')];
    const dur = 2600;
    const start = performance.now();
    const locale = DS.lang === 'id' ? 'id-ID' : 'en-US';
    rows.forEach((r) => (r.querySelector('.race-bar').style.width = '0%'));
    function frame(now) {
      const p = Math.min(1, (now - start) / dur);
      rows.forEach((r) => {
        const steps = Number(r.dataset.steps);
        const local = Math.min(1, p * (steps === 1000000 ? 1 : 6));
        const k = 1 - Math.pow(1 - local, 3);
        r.querySelector('.race-bar').style.width = `${Math.max(0.6, (steps / 1000000) * 100) * k}%`;
        const n = Math.round(steps * k);
        r.querySelector('.race-num').textContent = `${n.toLocaleString(locale)} ${t(n === 1 ? 'o.race.step1' : 'o.race.stepN')}`;
      });
      if (p < 1 && card.isConnected) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function exploreSection() {
    const s = section('explore', 'explore');
    let delay = 0;
    for (const [group, list] of Object.entries(cards)) {
      s.appendChild(h('div', { class: 'ov-section-title' }, t('o.group.' + group)));
      const grid = h('div', { class: 'ov-grid' });
      list.forEach((c) => {
        grid.appendChild(h('a', { class: 'ov-card', href: '#' + c.id, style: `animation-delay:${delay}ms` },
          h('div', { class: 'ov-art' }, c.art()),
          h('h3', {}, t('nav.' + c.id)),
          h('p', {}, t('o.card.' + c.id)),
          h('span', { class: 'go' }, t('o.open'))));
        delay += 60;
      });
      s.appendChild(grid);
    }
    return s;
  }

  let selectTab;
  function deepSection(c) {
    const s = section('deep', 'deep');
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const panel = h('div', { class: 'card deep-panel' });
    const list = c.structures;
    const buttons = list.map((st) => {
      const b = h('button', { type: 'button', class: 'tab', role: 'tab', onclick: () => selectTab(st.id) }, st.title);
      tabs.appendChild(b);
      return b;
    });
    selectTab = (id) => {
      const st = list.find((x) => x.id === id);
      buttons.forEach((b, i) => b.classList.toggle('active', list[i].id === id));
      panel.innerHTML = '';
      panel.appendChild(renderDeep(st));
      panel.style.animation = 'none'; panel.offsetHeight; panel.style.animation = '';
    };
    s.appendChild(tabs);
    s.appendChild(panel);
    selectTab(list[0].id);
    return s;
  }

  function renderDeep(st) {
    const codeEl = h('pre', { class: 'code-block' });
    codeEl.innerHTML = highlight(st.code);
    const copy = h('button', { type: 'button', class: 'ghost tiny copy' }, t('o.copy'));
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(st.code); copy.textContent = t('o.copied'); }
      catch { copy.textContent = t('o.copyFail'); }
      setTimeout(() => (copy.textContent = t('o.copy')), 1500);
    });
    return h('div', { class: 'deep' },
      h('div', { class: 'deep-head' },
        h('div', {}, h('h3', {}, st.title), h('div', { class: 'tagline' }, st.tagline)),
        h('a', { class: 'btn-link', href: '#' + st.id }, t('o.open'))),
      h('div', { class: 'deep-grid' },
        h('div', { class: 'deep-text' },
          h('h4', {}, t('o.deep.why')),
          h('p', {}, st.why),
          h('div', { class: 'pros-cons' },
            h('div', {}, h('h4', { class: 'pro' }, t('o.deep.strengths')), h('ul', { class: 'pc pro' }, ...st.strengths.map((x) => h('li', {}, x)))),
            h('div', {}, h('h4', { class: 'con' }, t('o.deep.tradeoffs')), h('ul', { class: 'pc con' }, ...st.weaknesses.map((x) => h('li', {}, x))))),
          h('h4', {}, t('o.deep.uses')),
          h('div', { class: 'uses' }, ...st.uses.map(([title, d]) => h('div', { class: 'use' }, h('b', {}, title), h('span', {}, d))))),
        h('div', { class: 'deep-code' },
          h('div', { class: 'code-head' }, h('span', { class: 'dot violet' }), h('span', {}, st.caseTitle), copy),
          codeEl)));
  }

  function compareSection(c) {
    const s = section('compare', 'cmp');
    const cell = (v) => (Array.isArray(v)
      ? h('td', {}, ...v.map(([label, o]) => h('div', { class: 'op' }, badge(o), label ? h('span', { class: 'op-l' }, label) : null)))
      : h('td', { class: 'note' }, v));
    const table = h('table', { class: 'compare-table big' },
      h('thead', {}, h('tr', {}, h('th', {}, t('o.cmp.structure')), ...t('o.cmp.cols').map((col) => h('th', {}, col)))),
      h('tbody', {}, ...c.rows.map(([name, ...rest]) => h('tr', {}, h('td', { class: 'name' }, name), ...rest.map(cell)))));
    s.appendChild(h('div', { class: 'card table-wrap' }, table,
      h('div', { class: 'legend o-legend' },
        h('span', {}, badge('O(1)'), t('o.lg.const')),
        h('span', {}, badge('O(log n)'), t('o.lg.log')),
        h('span', {}, badge('O(n)'), t('o.lg.lin')),
        h('span', { class: 'muted' }, t('o.lg.amort')))));
    return s;
  }

  function chooseSection(c) {
    const s = section('choose', 'choose', false);
    s.appendChild(h('div', { class: 'guide' }, ...c.guide.map(([need, id]) => {
      const st = c.structures.find((x) => x.id === id);
      return h('button', { type: 'button', class: 'guide-row', onclick: () => { selectTab(id); scrollTo('deep'); } },
        h('span', { class: 'need' }, need), h('span', { class: 'arrow-r' }, '→'), h('span', { class: 'use-it' }, st.title));
    })));
    return s;
  }

  DS.register({
    id: 'overview',
    get title() { return t('o.title'); },
    get description() { return t('o.desc'); },
    noBottom: true,
    mount(stage) {
      stage.className = 'stage plain';
      const c = content();
      [identityCard(), jumpNav(), whatSection(), whySection(c), exploreSection(), deepSection(c), compareSection(c), chooseSection(c)]
        .forEach((el) => stage.appendChild(el));
      setTimeout(() => stage.isConnected && runRace(stage.querySelector('.race')), 600);
    },
  });
})();
