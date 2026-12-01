(function () {
  const { h } = DS;

  const cards = {
    Linear: [
      { id: 'array', title: 'Array', text: 'Contiguous memory slots addressed by index. Instant access, costly inserts in the middle.',
        art: () => h('div', { class: 'mini-arr' }, h('span'), h('span'), h('span'), h('span'), h('span')) },
      { id: 'linkedlist', title: 'Linked List', text: 'Nodes scattered in memory, each pointing to the next. Cheap inserts, sequential access.',
        art: () => h('div', { class: 'mini-ll' }, h('span'), h('i'), h('span'), h('i'), h('span'), h('i'), h('span')) },
      { id: 'stack', title: 'Stack', text: 'Last-In, First-Out. Push and pop only at the top — like a pile of plates or the call stack.',
        art: () => h('div', { class: 'mini-stack' }, h('span'), h('span'), h('span'), h('span')) },
      { id: 'queue', title: 'Queue', text: 'First-In, First-Out. Enqueue at the rear, dequeue at the front — like a line at a ticket booth.',
        art: () => h('div', { class: 'mini-q' }, ...Array.from({ length: 8 }, () => h('span'))) },
    ],
    'Non-Linear': [
      { id: 'tree', title: 'Binary Search Tree', text: 'Hierarchical nodes where left < parent < right. Search, insert and delete in O(log n) when balanced.',
        art: () => miniTree() },
      { id: 'graph', title: 'Graph', text: 'Vertices connected by edges in any pattern. Model networks, maps and dependencies; explore with BFS/DFS.',
        art: () => miniGraph() },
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

  /* ---------- small helpers ---------- */
  const section = (id, eyebrow, title, intro) =>
    h('section', { class: 'ov-section', id: 'ov-' + id },
      h('div', { class: 'ov-eyebrow' }, eyebrow),
      h('h2', { class: 'ov-h2' }, title),
      intro ? h('p', { class: 'ov-intro' }, intro) : null);

  function badgeClass(o) {
    if (/O\(1\)/.test(o)) return 'b-fast';
    if (/log/.test(o)) return 'b-good';
    if (/deg/.test(o)) return 'b-good';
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
  function jumpNav() {
    const items = [['what', 'What is it?'], ['why', 'Why use it?'], ['explore', 'Visualizers'], ['deep', 'Deep dive & code'], ['compare', 'Comparison'], ['choose', 'Which to use?']];
    return h('div', { class: 'jump-nav' }, ...items.map(([id, label]) => h('button', { type: 'button', class: 'jump', onclick: () => scrollTo(id) }, label)));
  }

  function whatSection() {
    const s = section('what', 'Basics', 'What is a data structure?');
    s.appendChild(h('div', { class: 'what-grid' },
      h('div', { class: 'card what-card' },
        h('p', {}, 'A ', h('b', {}, 'data structure'), ' is a way of storing and organising data in memory so it can be used efficiently. ' +
          'It defines how values are arranged, how they relate to each other, and which operations — access, search, insert, delete — are cheap or expensive.'),
        h('p', {}, 'Think of a library. Books stacked randomly on the floor still hold the same information, but finding one takes forever. ' +
          'Put them on numbered shelves (an array), in a catalogue sorted by title (a tree), or link related topics together (a graph), and the same task becomes fast.'),
        h('div', { class: 'formula' }, h('span', {}, 'Program'), h('i', {}, '='), h('span', {}, 'Data structures'), h('i', {}, '+'), h('span', {}, 'Algorithms')),
        h('p', { class: 'muted' }, 'Niklaus Wirth, the creator of Pascal, used this as the title of his famous book: choosing how to store data is half of programming.')),
      h('div', { class: 'type-col' },
        h('div', { class: 'card type-card' },
          h('div', { class: 'type-art' }, h('div', { class: 'mini-ll' }, h('span'), h('i'), h('span'), h('i'), h('span'), h('i'), h('span'))),
          h('h3', {}, 'Linear'),
          h('p', {}, 'Elements form a sequence: each one has a single "previous" and "next". Easy to traverse from start to end.'),
          h('div', { class: 'tags' }, ...['Array', 'Linked List', 'Stack', 'Queue'].map((t) => h('span', { class: 'tag' }, t)))),
        h('div', { class: 'card type-card' },
          h('div', { class: 'type-art' }, miniTree()),
          h('h3', {}, 'Non-linear'),
          h('p', {}, 'Elements form a hierarchy or a network: one element can connect to many others. Great for relationships.'),
          h('div', { class: 'tags' }, ...['Tree', 'Binary Search Tree', 'Graph'].map((t) => h('span', { class: 'tag' }, t)))))));
    return s;
  }

  function whySection() {
    const s = section('why', 'Motivation', 'Why use data structures?',
      'The same data can be stored in many ways. The structure you choose decides how fast your program runs, how much memory it uses and how easy the code is to write.');
    s.appendChild(h('div', { class: 'benefit-grid' }, ...DS.learn.benefits.map((b, i) =>
      h('div', { class: 'card benefit', style: `animation-delay:${i * 60}ms` },
        h('div', { class: 'benefit-ico' }, b.ico), h('h3', {}, b.title), h('p', {}, b.text)))));

    const race = h('div', { class: 'card race' },
      h('div', { class: 'race-head' },
        h('div', {}, h('h3', {}, 'Why it matters: find 1 name among 1,000,000'), h('p', { class: 'muted' }, 'Worst-case number of comparisons.')),
        h('button', { type: 'button', class: 'primary', onclick: () => runRace(race) }, 'Run race')),
      raceRow('Unsorted array / linked list — linear search', 'O(n)', 1000000, 'slow'),
      raceRow('Balanced binary search tree — halve every step', 'O(log n)', 20, 'good'),
      raceRow('Array access when you already know the index', 'O(1)', 1, 'fast'));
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
    rows.forEach((r) => (r.querySelector('.race-bar').style.width = '0%'));
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      rows.forEach((r) => {
        const steps = Number(r.dataset.steps);
        const local = Math.min(1, t * (steps === 1000000 ? 1 : 6));
        const k = 1 - Math.pow(1 - local, 3);
        r.querySelector('.race-bar').style.width = `${Math.max(0.6, (steps / 1000000) * 100) * k}%`;
        const n = Math.round(steps * k);
        r.querySelector('.race-num').textContent = `${n.toLocaleString('en-US')} step${n === 1 ? '' : 's'}`;
      });
      if (t < 1 && card.isConnected) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function exploreSection() {
    const s = section('explore', 'Interactive', 'Watch them in action', 'Open a visualizer to run every operation step by step, with pseudocode and a log.');
    let delay = 0;
    for (const [group, list] of Object.entries(cards)) {
      s.appendChild(h('div', { class: 'ov-section-title' }, `${group} data structures`));
      const grid = h('div', { class: 'ov-grid' });
      list.forEach((c) => {
        grid.appendChild(h('a', { class: 'ov-card', href: '#' + c.id, style: `animation-delay:${delay}ms` },
          h('div', { class: 'ov-art' }, c.art()),
          h('h3', {}, c.title),
          h('p', {}, c.text),
          h('span', { class: 'go' }, 'Open visualizer →')));
        delay += 60;
      });
      s.appendChild(grid);
    }
    return s;
  }

  let selectTab;
  function deepSection() {
    const s = section('deep', 'Deep dive', 'Why each structure is important — and how to use it in a real project',
      'Pick a structure to see why it matters, where you meet it in real software, and a working JavaScript implementation of a real use case.');
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const panel = h('div', { class: 'card deep-panel' });
    const list = DS.learn.structures;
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
    const copy = h('button', { type: 'button', class: 'ghost tiny copy' }, 'Copy');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(st.code); copy.textContent = 'Copied!'; }
      catch { copy.textContent = 'Select & copy'; }
      setTimeout(() => (copy.textContent = 'Copy'), 1500);
    });
    return h('div', { class: 'deep' },
      h('div', { class: 'deep-head' },
        h('div', {}, h('h3', {}, st.title), h('div', { class: 'tagline' }, st.tagline)),
        h('a', { class: 'btn-link', href: '#' + st.id }, 'Open visualizer →')),
      h('div', { class: 'deep-grid' },
        h('div', { class: 'deep-text' },
          h('h4', {}, 'Why it is important'),
          h('p', {}, st.why),
          h('div', { class: 'pros-cons' },
            h('div', {}, h('h4', { class: 'pro' }, 'Strengths'), h('ul', { class: 'pc pro' }, ...st.strengths.map((x) => h('li', {}, x)))),
            h('div', {}, h('h4', { class: 'con' }, 'Trade-offs'), h('ul', { class: 'pc con' }, ...st.weaknesses.map((x) => h('li', {}, x))))),
          h('h4', {}, 'Where it is used in real life'),
          h('div', { class: 'uses' }, ...st.uses.map(([t, d]) => h('div', { class: 'use' }, h('b', {}, t), h('span', {}, d))))),
        h('div', { class: 'deep-code' },
          h('div', { class: 'code-head' }, h('span', { class: 'dot violet' }), h('span', {}, st.caseTitle), copy),
          codeEl)));
  }

  function compareSection() {
    const s = section('compare', 'Comparison', 'Add, delete, insert and search compared',
      'Average time complexity of each operation. n = number of elements, V = vertices, E = edges, deg = number of neighbours.');
    const { cols, rows } = DS.learn.compare;
    const cell = (v) => (Array.isArray(v)
      ? h('td', {}, ...v.map(([label, o]) => h('div', { class: 'op' }, badge(o), label ? h('span', { class: 'op-l' }, label) : null)))
      : h('td', { class: 'note' }, v));
    const table = h('table', { class: 'compare-table big' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Structure'), ...cols.map((c) => h('th', {}, c)))),
      h('tbody', {}, ...rows.map(([name, ...rest]) => h('tr', {}, h('td', { class: 'name' }, name), ...rest.map(cell)))));
    s.appendChild(h('div', { class: 'card table-wrap' }, table,
      h('div', { class: 'legend o-legend' },
        h('span', {}, badge('O(1)'), 'constant — instant'),
        h('span', {}, badge('O(log n)'), 'logarithmic — very fast'),
        h('span', {}, badge('O(n)'), 'linear — grows with data'),
        h('span', { class: 'muted' }, '* amortised: occasionally the array resizes'))));
    return s;
  }

  function chooseSection() {
    const s = section('choose', 'Cheat sheet', 'Which one should I use?');
    s.appendChild(h('div', { class: 'guide' }, ...DS.learn.guide.map(([need, use]) => {
      const st = DS.learn.structures.find((x) => x.title === use);
      return h('button', { type: 'button', class: 'guide-row', onclick: () => { selectTab(st.id); scrollTo('deep'); } },
        h('span', { class: 'need' }, need), h('span', { class: 'arrow-r' }, '→'), h('span', { class: 'use-it' }, use));
    })));
    return s;
  }

  DS.register({
    id: 'overview',
    title: 'Data Structures, Animated',
    description:
      'Learn what data structures are, why every program depends on them, and how arrays, linked lists, stacks, queues, trees and graphs ' +
      'work — with animations, real-world use cases, working code and a side-by-side comparison.',
    noBottom: true,
    mount(stage) {
      stage.className = 'stage plain';
      [jumpNav(), whatSection(), whySection(), exploreSection(), deepSection(), compareSection(), chooseSection()]
        .forEach((el) => stage.appendChild(el));
      setTimeout(() => stage.isConnected && runRace(stage.querySelector('.race')), 600);
    },
  });
})();
