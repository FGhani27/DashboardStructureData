(function () {
  const { h } = DS;
  const CAP = 8;
  let items, tube, ui, sizeV, topV, lastV;

  const CODE = {
    push: ['push(x):', '  if top == capacity - 1:', '    error "Stack Overflow"', '  top = top + 1', '  stack[top] = x'],
    pop: ['pop():', '  if top == -1:', '    error "Stack Underflow"', '  x = stack[top]', '  top = top - 1', '  return x'],
    peek: ['peek():', '  if top == -1: error "empty"', '  return stack[top]'],
  };

  const itemEl = (it) => tube.querySelector(`[data-key="${it.id}"]`);
  const box = (it) => itemEl(it)?.querySelector('.box');

  function render() {
    DS.flip(tube, items, (it) => it.id,
      (it) => h('div', {}, h('div', { class: 'box' }, String(it.v))),
      (el, it, i) => {
        const b = el.querySelector('.badge.side');
        const isTop = i === items.length - 1;
        if (isTop && !b) el.appendChild(h('span', { class: 'badge side' }, '← top'));
        if (!isTop && b) b.remove();
      });
    sizeV.textContent = `${items.length} / ${CAP}`;
    topV.textContent = items.length ? items[items.length - 1].v : '—';
  }

  const push = () => DS.run(async () => {
    const x = DS.num(ui.value, 'value');
    if (x === null) return;
    DS.code('O(1)', CODE.push);
    DS.line(1); await DS.step(0.5);
    if (items.length >= CAP) {
      DS.line(2); DS.log(`Stack Overflow — capacity is ${CAP}`, 'err');
      tube.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300, iterations: 2 });
      return;
    }
    DS.line(3); await DS.step(0.4);
    DS.line(4);
    const it = { id: DS.uid(), v: x };
    items.push(it); render();
    box(it).classList.add('new');
    DS.log(`push(${x}) → top = ${items.length - 1}`, 'ok');
    lastV.textContent = `push(${x})`;
    ui.value.value = DS.rand(1, 99);
    await DS.step();
    box(it)?.classList.remove('new');
  });

  const pop = () => DS.run(async () => {
    DS.code('O(1)', CODE.pop);
    DS.line(1); await DS.step(0.5);
    if (!items.length) {
      DS.line(2); DS.log('Stack Underflow — nothing to pop', 'err');
      return;
    }
    const it = items[items.length - 1];
    DS.line(3); box(it).classList.add('remove');
    await DS.step(0.7);
    DS.line(4);
    await DS.leave(itemEl(it));
    items.pop(); render();
    DS.line(5); DS.log(`pop() → ${it.v}`, 'ok');
    lastV.textContent = `pop() = ${it.v}`;
  });

  const peek = () => DS.run(async () => {
    DS.code('O(1)', CODE.peek);
    DS.line(1); await DS.step(0.4);
    if (!items.length) return DS.log('Stack is empty', 'warn');
    const it = items[items.length - 1];
    DS.line(2); box(it).classList.add('found');
    DS.log(`peek() → ${it.v} (not removed)`, 'ok');
    lastV.textContent = `peek() = ${it.v}`;
    await DS.step(1.5);
    box(it)?.classList.remove('found');
  });

  const clear = () => DS.run(async () => {
    while (items.length) {
      const it = items[items.length - 1];
      await DS.leave(itemEl(it));
      items.pop(); render();
    }
    DS.log('Stack cleared');
  });

  DS.register({
    id: 'stack',
    group: 'Linear',
    title: 'Stack (LIFO)',
    description:
      'A stack only lets you touch its top: the last item pushed is the first one popped (Last-In, First-Out). ' +
      'It powers undo buttons, browser back history, expression parsing and the function call stack.',
    complexity: [['Push', 'O(1)'], ['Pop', 'O(1)'], ['Peek', 'O(1)'], ['Search', 'O(n)']],
    mount(stage) {
      sizeV = h('div', { class: 'v' });
      topV = h('div', { class: 'v' });
      lastV = h('div', { class: 'v small' }, '—');
      tube = h('div', { class: 'stack-tube' });
      stage.appendChild(h('div', { class: 'stack-wrap' }, tube,
        h('div', { class: 'side-info' },
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Size'), sizeV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Top element'), topV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, 'Last operation'), lastV))));
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: 'value', value: DS.rand(1, 99), enter: push },
        '|',
        { label: 'Push', variant: 'primary', onClick: push },
        { label: 'Pop', variant: 'danger', onClick: pop },
        { label: 'Peek', onClick: peek },
        '|',
        { label: 'Clear', variant: 'ghost', onClick: clear },
      ]);
      items = [12, 7, 33].map((v) => ({ id: DS.uid(), v }));
      render();
      DS.code('', ['// Only the top of the stack is reachable.', '// push adds on top, pop removes from top.']);
    },
  });
})();
