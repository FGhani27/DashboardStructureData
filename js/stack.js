(function () {
  const { h, t } = DS;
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
      DS.line(2); DS.log(t('st.overflow', { n: CAP }), 'err');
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
      DS.line(2); DS.log(t('st.underflow'), 'err');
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
    if (!items.length) return DS.log(t('st.empty'), 'warn');
    const it = items[items.length - 1];
    DS.line(2); box(it).classList.add('found');
    DS.log(t('st.peeked', { v: it.v }), 'ok');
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
    DS.log(t('st.cleared'));
  });

  DS.register({
    id: 'stack',
    group: 'Linear',
    get title() { return t('st.title'); },
    get description() { return t('st.desc'); },
    get complexity() { return [['Push', 'O(1)'], ['Pop', 'O(1)'], ['Peek', 'O(1)'], [t('op.search'), 'O(n)']]; },
    mount(stage) {
      sizeV = h('div', { class: 'v' });
      topV = h('div', { class: 'v' });
      lastV = h('div', { class: 'v small' }, '—');
      tube = h('div', { class: 'stack-tube' });
      stage.appendChild(h('div', { class: 'stack-wrap' }, tube,
        h('div', { class: 'side-info' },
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, t('info.size')), sizeV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, t('info.top')), topV),
          h('div', { class: 'info-card' }, h('div', { class: 'k' }, t('info.last')), lastV))));
      ui = DS.controls([
        { type: 'input', id: 'value', placeholder: t('w.value'), value: DS.rand(1, 99), enter: push },
        '|',
        { label: 'Push', variant: 'primary', onClick: push },
        { label: 'Pop', variant: 'danger', onClick: pop },
        { label: 'Peek', onClick: peek },
        '|',
        { label: t('btn.clear'), variant: 'ghost', onClick: clear },
      ]);
      items = [12, 7, 33].map((v) => ({ id: DS.uid(), v }));
      render();
      DS.code('', [t('st.hint1'), t('st.hint2')]);
    },
  });
})();
