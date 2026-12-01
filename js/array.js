(function () {
  const { h, t } = DS;
  const MAX = 12;
  let items, track, ui;

  const CODE = {
    access: ['get(arr, i):', '  address = base + i * size  // direct jump', '  return arr[i]'],
    insert: ['insert(arr, i, x):', '  for j = n - 1 down to i:', '    arr[j + 1] = arr[j]   // shift right', '  arr[i] = x', '  n = n + 1'],
    remove: ['remove(arr, i):', '  x = arr[i]', '  for j = i to n - 2:', '    arr[j] = arr[j + 1]   // shift left', '  n = n - 1', '  return x'],
    search: ['linearSearch(arr, x):', '  for i = 0 to n - 1:', '    if arr[i] == x:', '      return i', '  return -1'],
    sort: ['bubbleSort(arr):', '  for i = 0 to n - 2:', '    for j = 0 to n - i - 2:', '      if arr[j] > arr[j + 1]:', '        swap(arr[j], arr[j + 1])', '    // arr[n-i-1] is now in place'],
  };

  const box = (it) => track.querySelector(`[data-key="${it.id}"] .box`);
  const mark = (it, ...cls) => box(it)?.classList.add(...cls);
  const unmark = (it, ...cls) => box(it)?.classList.remove(...cls);
  const STATES = ['active', 'compare', 'found', 'remove', 'new', 'done', 'dim'];
  const clearMarks = () => track.querySelectorAll('.box').forEach((b) => b.classList.remove(...STATES));
  const GAP = { id: 'gap', gap: true };

  function render() {
    if (!items.length) {
      track.innerHTML = '';
      track.appendChild(h('div', { class: 'empty-hint' }, t('a.empty')));
      return;
    }
    track.querySelector('.empty-hint')?.remove();
    DS.flip(track, items, (it) => it.id,
      (it) => h('div', {}, h('div', { class: it.gap ? 'box gap' : 'box' }), h('div', { class: 'idx' }), h('div', { class: 'mem-row' })),
      (el, it, i) => {
        el.querySelector('.box').textContent = it.gap ? '' : it.v;
        el.querySelector('.idx').textContent = `[${i}]`;
        el.querySelector('.mem-row').textContent = '0x' + (0x1000 + i * 4).toString(16);
      });
  }

  function randomFill() {
    items = Array.from({ length: 8 }, () => ({ id: DS.uid(), v: DS.rand(1, 99) }));
    track.innerHTML = '';
    render();
    DS.log(t('a.filled'));
  }

  const access = () => DS.run(async () => {
    const i = DS.num(ui.index, 'index', 0, Math.max(0, items.length - 1));
    if (i === null) return;
    clearMarks();
    DS.code('O(1)', CODE.access);
    DS.line(0); await DS.step(0.5);
    DS.line(1); DS.log(t('a.address', { i, addr: '0x' + (0x1000 + i * 4).toString(16) }));
    await DS.step();
    DS.line(2); mark(items[i], 'found');
    DS.log(t('a.accessOk', { i, v: items[i].v }), 'ok');
    await DS.step(1.5); clearMarks();
  });

  const insert = () => DS.run(async () => {
    if (items.length >= MAX) return DS.toast(t('a.full', { n: MAX }));
    const x = DS.num(ui.value, 'value');
    if (x === null) return;
    let i = ui.index.value.trim() === '' ? items.length : DS.num(ui.index, 'index', 0, items.length);
    if (i === null) return;
    clearMarks();
    DS.code('O(n)', CODE.insert);
    DS.line(0); DS.log(t('a.insertStart', { x, i }));
    items.push(GAP); render();
    await DS.step(0.5);
    for (let j = items.length - 2; j >= i; j--) {
      DS.line(1); mark(items[j], 'active');
      await DS.step(0.4);
      DS.line(2); DS.log(t('a.shift', { j, v: items[j].v, k: j + 1 }));
      [items[j], items[j + 1]] = [items[j + 1], items[j]];
      render();
      await DS.step(0.5);
      unmark(items[j + 1], 'active');
    }
    DS.line(3);
    const it = { id: DS.uid(), v: x };
    items[i] = it;
    render(); mark(it, 'new');
    await DS.step();
    DS.line(4); DS.log(t('a.inserted', { x, i, n: items.length }), 'ok');
    await DS.step(); clearMarks();
  });

  const remove = () => DS.run(async () => {
    if (!items.length) return DS.toast(t('a.isEmpty'));
    const i = DS.num(ui.index, 'index', 0, items.length - 1);
    if (i === null) return;
    clearMarks();
    DS.code('O(n)', CODE.remove);
    DS.line(1); mark(items[i], 'remove'); DS.log(t('a.removeStart', { i, v: items[i].v }));
    await DS.step();
    const gone = items[i];
    await DS.leave(track.querySelector(`[data-key="${gone.id}"]`));
    items[i] = GAP;
    render();
    for (let j = i; j < items.length - 1; j++) {
      DS.line(2); mark(items[j + 1], 'active');
      await DS.step(0.4);
      DS.line(3); DS.log(t('a.shift', { j: j + 1, v: items[j + 1].v, k: j }));
      [items[j], items[j + 1]] = [items[j + 1], items[j]];
      render();
      await DS.step(0.5);
      unmark(items[j], 'active');
    }
    items.pop();
    render();
    DS.line(4); await DS.step(0.5);
    DS.line(5); DS.log(t('a.removed', { v: gone.v, n: items.length }), 'ok');
    if (!items.length) render();
  });

  const search = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value');
    if (x === null) return;
    clearMarks();
    DS.code('O(n)', CODE.search);
    for (let i = 0; i < items.length; i++) {
      DS.line(1); mark(items[i], 'compare');
      await DS.step(0.5);
      DS.line(2); DS.log(t('a.compare', { i, v: items[i].v, x }));
      await DS.step(0.5);
      if (items[i].v === x) {
        unmark(items[i], 'compare'); mark(items[i], 'found');
        DS.line(3); DS.log(t('a.found', { x, i }), 'ok');
        await DS.step(2); clearMarks();
        return;
      }
      unmark(items[i], 'compare'); mark(items[i], 'dim');
    }
    DS.line(4); DS.log(t('a.notFound', { x }), 'warn');
    await DS.step(1.5); clearMarks();
  });

  const sort = () => DS.run(async () => {
    clearMarks();
    DS.code('O(n²)', CODE.sort);
    const n = items.length;
    for (let i = 0; i < n - 1; i++) {
      DS.line(1);
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        DS.line(2);
        mark(items[j], 'compare'); mark(items[j + 1], 'compare');
        await DS.step(0.5);
        DS.line(3);
        if (items[j].v > items[j + 1].v) {
          DS.line(4); DS.log(t('a.swap', { a: items[j].v, b: items[j + 1].v }));
          [items[j], items[j + 1]] = [items[j + 1], items[j]];
          render();
          swapped = true;
          await DS.step(0.7);
        }
        unmark(items[j], 'compare'); unmark(items[j + 1], 'compare');
      }
      DS.line(5); mark(items[n - i - 1], 'done');
      if (!swapped) break;
    }
    items.forEach((it) => mark(it, 'done'));
    DS.log(t('a.sorted'), 'ok');
    await DS.step(1.5); clearMarks();
  });

  DS.register({
    id: 'array',
    group: 'Linear',
    get title() { return t('a.title'); },
    get description() { return t('a.desc'); },
    get complexity() {
      return [[t('op.access'), 'O(1)'], [t('op.search'), 'O(n)'], [t('op.insert'), 'O(n)'], [t('op.delete'), 'O(n)'], [t('op.append'), 'O(1)*']];
    },
    mount(stage) {
      track = h('div', { class: 'array-track' });
      stage.appendChild(track);
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: t('w.value'), value: DS.rand(1, 99), enter: insert },
        { type: 'input', id: 'index', placeholder: t('w.index') },
        '|',
        { label: t('btn.insert'), variant: 'primary', onClick: insert },
        { label: t('btn.removeAt'), variant: 'danger', onClick: remove },
        { label: t('btn.access'), onClick: access },
        { label: t('btn.search'), onClick: search },
        { label: t('btn.sort'), variant: 'ok', onClick: sort },
        '|',
        { label: t('btn.random'), variant: 'ghost', onClick: () => !DS.busy && randomFill() },
      ]);
      items = [];
      randomFill();
      DS.code('', [t('a.hint1'), t('a.hint2')]);
    },
  });
})();
