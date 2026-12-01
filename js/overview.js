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
        art: () => miniSvg([[80, 14], [40, 46], [120, 46], [20, 78], [60, 78], [140, 78]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]]) },
      { id: 'graph', title: 'Graph', text: 'Vertices connected by edges in any pattern. Model networks, maps and dependencies; explore with BFS/DFS.',
        art: () => miniSvg([[20, 45], [65, 15], [65, 75], [110, 45], [150, 15], [150, 75]], [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 2], [4, 5]]) },
    ],
  };

  function miniSvg(nodes, edges) {
    const svg = DS.svg('svg', { class: 'mini-svg', viewBox: '0 0 160 92' });
    edges.forEach(([a, b]) => svg.appendChild(DS.svg('line', { x1: nodes[a][0], y1: nodes[a][1], x2: nodes[b][0], y2: nodes[b][1] })));
    nodes.forEach(([x, y]) => svg.appendChild(DS.svg('circle', { cx: x, cy: y, r: 10 })));
    return svg;
  }

  DS.register({
    id: 'overview',
    title: 'Data Structures, Animated',
    description:
      'A data structure is a way of organising data so it can be used efficiently. Linear structures arrange elements in a sequence, ' +
      'one after another. Non-linear structures arrange elements in a hierarchy or network, where one element can connect to many. ' +
      'Pick a structure below and watch every operation step by step.',
    noBottom: true,
    mount(stage) {
      stage.className = 'stage plain';
      let delay = 0;
      for (const [group, list] of Object.entries(cards)) {
        stage.appendChild(h('div', { class: 'ov-section-title' }, `${group} data structures`));
        const grid = h('div', { class: 'ov-grid' });
        list.forEach((c) => {
          const card = h('a', { class: 'ov-card', href: '#' + c.id, style: `animation-delay:${delay}ms` },
            h('div', { class: 'ov-art' }, c.art()),
            h('h3', {}, c.title),
            h('p', {}, c.text),
            h('span', { class: 'go' }, 'Open visualizer →'));
          delay += 60;
          grid.appendChild(card);
        });
        stage.appendChild(grid);
      }

      stage.appendChild(h('div', { class: 'ov-section-title' }, 'Time complexity cheat sheet'));
      const rows = [
        ['Array', 'O(1)', 'O(n)', 'O(n)', 'O(n)'],
        ['Linked List', 'O(n)', 'O(n)', 'O(1) at head', 'O(1) at head'],
        ['Stack', 'O(n)', 'O(n)', 'O(1) push', 'O(1) pop'],
        ['Queue', 'O(n)', 'O(n)', 'O(1) enqueue', 'O(1) dequeue'],
        ['BST (balanced)', 'O(log n)', 'O(log n)', 'O(log n)', 'O(log n)'],
        ['Graph (adj. list)', '—', 'O(V + E)', 'O(1) edge', 'O(E) edge'],
      ];
      const table = h('table', { class: 'compare-table' },
        h('thead', {}, h('tr', {}, ...['Structure', 'Access', 'Search', 'Insert', 'Delete'].map((t) => h('th', {}, t)))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, h('td', {}, r[0]), ...r.slice(1).map((c) => h('td', {}, h('code', {}, c)))))));
      stage.appendChild(h('div', { class: 'card' }, table));
    },
  });
})();
