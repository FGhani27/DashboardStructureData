(function () {
  const stage = document.getElementById('stage');
  const bottom = document.getElementById('bottom');
  let current = null;

  function show(id) {
    const view = DS.views[id] || DS.views.overview;
    if (current && current.unmount) current.unmount();
    DS.runId++;
    DS.setBusy(false);
    current = view;

    stage.className = 'stage';
    stage.innerHTML = '';
    stage.removeAttribute('style');
    document.getElementById('controls').innerHTML = '';
    DS.clearLog();
    DS.code('', []);
    bottom.classList.toggle('hidden', !!view.noBottom);

    document.querySelectorAll('.nav-item').forEach((a) => {
      a.classList.toggle('active', a.dataset.view === view.id);
      if (a.dataset.view === view.id) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    document.title = `${view.title} — DS Visualizer`;
    DS.head(view);
    view.mount(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function route() {
    show(location.hash.replace('#', '') || 'overview');
  }

  const speed = document.getElementById('speed');
  const speedOut = document.getElementById('speedOut');
  function applySpeed() {
    DS.speed = Number(speed.value);
    speedOut.textContent = `${DS.speed}x`;
    document.documentElement.style.setProperty('--dur', `${Math.round(DS.dur())}ms`);
  }
  speed.addEventListener('input', applySpeed);
  applySpeed();

  document.querySelectorAll('.lang-btn').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.lang === DS.lang) return;
      DS.setLang(b.dataset.lang);
      route();
    }));
  document.querySelectorAll('.theme-btn').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.theme === DS.theme) return;
      DS.setTheme(b.dataset.theme);
    }));
  DS.applyStatic();

  document.getElementById('clearLog').addEventListener('click', DS.clearLog);
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => current && current.resize && current.resize());

  (function topbarOnScroll() {
    const bar = document.querySelector('.topbar');
    if (!bar) return;
    let lastY = window.scrollY;
    let ticking = false;
    const MIN = 72;
    const DELTA = 10;
    function update() {
      const y = window.scrollY;
      if (y <= MIN) {
        bar.classList.remove('is-hidden', 'is-revealed');
      } else if (y - lastY > DELTA) {
        bar.classList.add('is-hidden');
        bar.classList.remove('is-revealed');
      } else if (lastY - y > DELTA) {
        bar.classList.remove('is-hidden');
        bar.classList.add('is-revealed');
      }
      lastY = y;
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
  })();

  route();
})();
