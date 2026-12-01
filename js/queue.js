(function () {
  const { h } = DS;
  const CAP = 8;
  let items, pipe, ui, sizeV, frontV, rearV, lastV;

  const CODE = {
    enqueue: ['enqueue(x):', '  if size == capacity: error "Queue Full"', '  rear = (rear + 1) % capacity', '  queue[rear] = x', '  size = size + 1'],
    dequeue: ['dequeue():', '  if size == 0: error "Queue Empty"', '  x = queue[front]', '  front = (front + 1) % capacity', '  size = size - 1', '  return x'],
    peek: ['front():', '  if size == 0: error "empty"', '  return queue[front]'],
  };

  const itemEl = (it) => pipe.querySelector(`[data-key="${it.id}"]`);
  const box = (it) => itemEl(it)?.querySelector('.box');

  function setBadge(el, cls, text, on) {
    const b = el.querySelector(`.badge.${cls}`);
    if (on && !b) el.appendChild(h('span', { class: `badge ${cls}` }, text));
    if (!on && b) b.remove();
  }

  function render() {
    DS.flip(pipe, items, (it) => it.id,
      (it) => h('div', {}, h('div', { class: 'box' }, String(it.v))),
      (el, it, i) => {
        setBadge(el, 'top', 'front', i === 0);
        setBadge(el, 'bottom', 'rear', i === items.length - 1);
      });
    sizeV.textContent = `${items.length} / ${CAP}`;
    frontV.textContent = items.length ? items[0].v : '—';
    rearV.textContent = items.length ? items[items.length - 1].v : '—';
  }

  const enqueue = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value');
    if (x === null) return;
    DS.code('O(1)', CODE.enqueue);
    DS.line(1); await DS.step(0.4);
    if (items.length >= CAP) return DS.log(`Queue is full (capacity ${CAP})`, 'err');
    DS.line(2); await DS.step(0.4);
    DS.line(3);
    const it = { id: DS.uid(), v: x };
    items.push(it); render();
    box(it).classList.add('new');
    DS.line(4); DS.log(`enqueue(${x}) at the rear`, 'ok');
    lastV.textContent = `enqueue(${x})`;
    ui.value.value = DS.rand(1, 99);
    await DS.step();
    box(it)?.classList.remove('new');
  });

  const dequeue = () => DS.run(async () => {
    DS.code('O(1)', CODE.dequeue);
    DS.line(1); await DS.step(0.4);
    if (!items.length) return DS.log('Queue is empty — nothing to dequeue', 'err');
    const it = items[0];
    DS.line(2); box(it).classList.add('remove');
    await DS.step(0.7);
    DS.line(3);
    await DS.leave(itemEl(it));
    items.shift(); render();
    DS.line(5); DS.log(`dequeue() → ${it.v}; everyone moves up`, 'ok');
    lastV.textContent = `dequeue() = ${it.v}`;
  });

  const peek = () => DS.run(async () => {
    DS.code('O(1)', CODE.peek);
    DS.line(1); await DS.step(0.4);
    if (!items.length) return DS.log('Queue is empty', 'warn');
    DS.line(2); box(items[0]).classList.add('found');
    DS.log(`front() → ${items[0].v}`, 'ok');
    lastV.textContent = `front() = ${items[0].v}`;
    await DS.step(1.5);
    box(items[0])?.classList.remove('found');
  });

  const clear = () => DS.run(async () => {
    while (items.length) {
      await DS.leave(itemEl(items[0]));
      items.shift(); render();
    }
    DS.log('Queue cleared');
  });

  DS.register({
    id: 'queue',
    group: 'Linear',
    title: 'Queue (FIFO)',
    description:
      'A queue adds items at the rear and removes them from the front: the first item in is the first one out (First-In, First-Out). ' +
      'It is used for task scheduling, print jobs, message buffers and breadth-first search.',
    complexity: [['Enqueue', 'O(1)'], ['Dequeue', 'O(1)'], ['Front', 'O(1)'], ['Search', 'O(n)']],
    mount(stage) {
      sizeV = h('div', { class: 'v' });
      frontV = h('div', { class: 'v' });
      rearV = h('div', { class: 'v' });
      lastV = h('div', { class: 'v small' }, '—');
      pipe = h('div', { class: 'queue-pipe' });
      stage.appendChild(h('div', { class: 'queue-wrap' }, pipe,
        h('div', { class: 'info-row' },
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Size'), sizeV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Front'), frontV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Rear'), rearV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Last operation'), lastV))));
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: 'value', value: DS.rand(1, 99), enter: enqueue },
        '|',
        { label: 'Enqueue', variant: 'primary', onClick: enqueue },
        { label: 'Dequeue', variant: 'danger', onClick: dequeue },
        { label: 'Front', onClick: peek },
        '|',
        { label: 'Clear', variant: 'ghost', onClick: clear },
      ]);
      items = [5, 18, 42, 9].map((v) => ({ id: DS.uid(), v }));
      render();
      DS.code('', ['// Items enter at the rear (right)', '// and leave from the front (left).']);
    },
  });
})();
