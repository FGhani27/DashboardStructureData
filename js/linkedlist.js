(function () {
  const { h } = DS;
  const MAX = 9;
  let items, track, ui;
  const NULL = { id: 'null' };

  const CODE = {
    insert: [
      'insertAt(i, x):',
      '  node = new Node(x)',
      '  if i == 0:',
      '    node.next = head; head = node; return',
      '  prev = head',
      '  for k = 1 to i - 1:',
      '    prev = prev.next          // walk the chain',
      '  node.next = prev.next',
      '  prev.next = node',
    ],
    remove: [
      'delete(x):',
      '  if head.data == x:',
      '    head = head.next; return',
      '  prev = head',
      '  while prev.next != null and prev.next.data != x:',
      '    prev = prev.next',
      '  if prev.next == null: return   // not found',
      '  prev.next = prev.next.next     // unlink',
    ],
    search: ['search(x):', '  cur = head', '  while cur != null:', '    if cur.data == x: return cur', '    cur = cur.next', '  return null'],
  };

  const arrowSvg = () => {
    const s = DS.svg('svg', { class: 'arrow', viewBox: '0 0 54 20' });
    s.appendChild(DS.svg('path', { d: 'M4 10 H44' }));
    s.appendChild(DS.svg('path', { class: 'head', d: 'M42 4 L52 10 L42 16 Z' }));
    return s;
  };

  const itemEl = (it) => track.querySelector(`[data-key="${it.id}"]`);
  const box = (it) => itemEl(it)?.querySelector('.box');
  const arrow = (it) => itemEl(it)?.querySelector('.arrow');
  const STATES = ['active', 'compare', 'found', 'remove', 'new', 'dim'];

  function clearMarks() {
    track.querySelectorAll('.box').forEach((b) => b.classList.remove(...STATES));
    track.querySelectorAll('.arrow').forEach((a) => a.classList.remove('hot'));
    track.querySelectorAll('.badge.ptr').forEach((b) => b.remove());
  }

  function setPtr(it, label) {
    track.querySelectorAll(`.badge.ptr[data-l="${label}"]`).forEach((b) => b.remove());
    const node = itemEl(it)?.querySelector('.node');
    if (!node) return;
    const others = node.querySelectorAll('.badge.ptr').length;
    node.appendChild(h('span', { class: 'badge ptr', 'data-l': label, style: others ? 'top:-54px' : null }, label));
  }

  function render() {
    DS.flip(track, [...items, NULL], (it) => it.id,
      (it) => it === NULL
        ? h('div', {}, h('div', { class: 'null-box' }, 'NULL'))
        : h('div', {}, h('div', { class: 'node' }, h('div', { class: 'box' }, String(it.v)), h('div', { class: 'next' })), arrowSvg()),
      (el, it, i) => {
        if (it === NULL) return;
        el.querySelector('.box').textContent = it.v;
        const node = el.querySelector('.node');
        const hb = node.querySelector('.badge.bottom');
        if (i === 0 && !hb) node.appendChild(h('span', { class: 'badge bottom' }, 'head'));
        if (i !== 0 && hb) hb.remove();
      });
  }

  function randomFill() {
    items = Array.from({ length: 5 }, () => ({ id: DS.uid(), v: DS.rand(1, 99) }));
    track.innerHTML = '';
    render();
    DS.log('Created a list with 5 random nodes');
  }

  async function insertAt(i, x) {
    if (items.length >= MAX) return DS.toast(`Keep it readable: max ${MAX} nodes`);
    clearMarks();
    DS.code(i === 0 ? 'O(1)' : 'O(n)', CODE.insert);
    DS.line(0); DS.log(`Insert ${x} at position ${i}`);
    await DS.step(0.4);
    const node = { id: DS.uid(), v: x };
    if (i === 0) {
      DS.line(1);
      items.unshift(node); render();
      box(node).classList.add('new'); setPtr(node, 'node');
      await DS.step();
      DS.line(3); arrow(node).classList.add('hot');
      DS.log('node.next = head, then head = node', 'ok');
      await DS.step(1.5); clearMarks();
      return;
    }
    DS.line(4);
    let prev = 0;
    setPtr(items[prev], 'prev'); box(items[prev]).classList.add('active');
    await DS.step();
    for (let k = 1; k <= i - 1; k++) {
      DS.line(5); arrow(items[prev]).classList.add('hot');
      await DS.step(0.5);
      DS.line(6); box(items[prev]).classList.remove('active');
      prev++;
      setPtr(items[prev], 'prev'); box(items[prev]).classList.add('active');
      DS.log(`prev → ${items[prev].v}`);
      await DS.step(0.7);
    }
    track.querySelectorAll('.arrow').forEach((a) => a.classList.remove('hot'));
    DS.line(1);
    items.splice(prev + 1, 0, node); render();
    box(node).classList.add('new'); setPtr(node, 'node');
    await DS.step();
    DS.line(7); arrow(node).classList.add('hot');
    DS.log(`node.next = ${items[prev + 2] ? items[prev + 2].v : 'NULL'}`);
    await DS.step();
    DS.line(8); arrow(items[prev]).classList.add('hot');
    DS.log(`prev.next = node (${x})`, 'ok');
    await DS.step(1.5); clearMarks();
  }

  const getX = () => DS.num(ui.value, 'value');
  const insHead = () => DS.run(async () => { const x = getX(); if (x !== null) await insertAt(0, x); });
  const insTail = () => DS.run(async () => { const x = getX(); if (x !== null) await insertAt(items.length, x); });
  const insIdx = () => DS.run(async () => {
    const x = getX(); if (x === null) return;
    const i = DS.num(ui.index, 'position', 0, items.length); if (i === null) return;
    await insertAt(i, x);
  });

  const remove = () => DS.run(async () => {
    const x = getX(); if (x === null) return;
    if (!items.length) return DS.toast('List is empty');
    clearMarks();
    DS.code('O(n)', CODE.remove);
    DS.line(1); box(items[0]).classList.add('compare'); setPtr(items[0], 'head');
    await DS.step();
    if (items[0].v === x) {
      DS.line(2); box(items[0]).classList.replace('compare', 'remove');
      DS.log(`Head holds ${x}: head = head.next`);
      await DS.step();
      const gone = items.shift();
      await DS.leave(itemEl(gone));
      render(); clearMarks();
      DS.log(`Deleted ${x}`, 'ok');
      return;
    }
    box(items[0]).classList.remove('compare');
    DS.line(3);
    let prev = 0;
    setPtr(items[0], 'prev'); box(items[0]).classList.add('active');
    await DS.step(0.6);
    while (prev + 1 < items.length) {
      DS.line(4); box(items[prev + 1]).classList.add('compare'); arrow(items[prev]).classList.add('hot');
      DS.log(`Check prev.next = ${items[prev + 1].v}`);
      await DS.step(0.7);
      if (items[prev + 1].v === x) break;
      DS.line(5);
      box(items[prev + 1]).classList.remove('compare');
      box(items[prev]).classList.remove('active');
      arrow(items[prev]).classList.remove('hot');
      prev++;
      setPtr(items[prev], 'prev'); box(items[prev]).classList.add('active');
      await DS.step(0.5);
    }
    if (prev + 1 >= items.length) {
      DS.line(6); DS.log(`${x} not found`, 'warn');
      await DS.step(1.2); clearMarks();
      return;
    }
    const target = items[prev + 1];
    box(target).classList.replace('compare', 'remove');
    DS.line(7); DS.log(`prev.next = ${items[prev + 2] ? items[prev + 2].v : 'NULL'} (skip ${x})`);
    await DS.step();
    items.splice(prev + 1, 1);
    await DS.leave(itemEl(target));
    render();
    await DS.step(0.6); clearMarks();
    DS.log(`Deleted ${x}`, 'ok');
  });

  const search = () => DS.run(async () => {
    const x = getX(); if (x === null) return;
    clearMarks();
    DS.code('O(n)', CODE.search);
    DS.line(1);
    for (let i = 0; i < items.length; i++) {
      setPtr(items[i], 'cur'); box(items[i]).classList.add('compare');
      DS.line(2); await DS.step(0.4);
      DS.line(3); DS.log(`cur.data = ${items[i].v}`);
      await DS.step(0.5);
      if (items[i].v === x) {
        box(items[i]).classList.replace('compare', 'found');
        DS.log(`Found ${x} after ${i + 1} hop(s)`, 'ok');
        await DS.step(2); clearMarks();
        return;
      }
      box(items[i]).classList.replace('compare', 'dim');
      DS.line(4); arrow(items[i]).classList.add('hot');
      await DS.step(0.5);
      arrow(items[i]).classList.remove('hot');
    }
    DS.line(5); DS.log(`Reached NULL — ${x} not in list`, 'warn');
    await DS.step(1.5); clearMarks();
  });

  DS.register({
    id: 'linkedlist',
    group: 'Linear',
    title: 'Singly Linked List',
    description:
      'A linked list is a chain of nodes. Each node stores a value and a pointer to the next node, so nodes can live anywhere in memory. ' +
      'Inserting at the head is instant, but reaching the k-th node means following k pointers from the head.',
    complexity: [['Access', 'O(n)'], ['Search', 'O(n)'], ['Insert head', 'O(1)'], ['Insert at i', 'O(n)'], ['Delete', 'O(n)']],
    mount(stage) {
      track = h('div', { class: 'll-track' });
      stage.appendChild(track);
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: 'value', value: DS.rand(1, 99), enter: insTail },
        { type: 'input', id: 'index', placeholder: 'position' },
        '|',
        { label: 'Insert head', variant: 'primary', onClick: insHead },
        { label: 'Insert tail', onClick: insTail },
        { label: 'Insert at position', onClick: insIdx },
        { label: 'Delete value', variant: 'danger', onClick: remove },
        { label: 'Search', onClick: search },
        '|',
        { label: 'Random', variant: 'ghost', onClick: () => !DS.busy && randomFill() },
      ]);
      randomFill();
      DS.code('', ['// Each node = [ data | next ].', '// The last node points to NULL.']);
    },
  });
})();
