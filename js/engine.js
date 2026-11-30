/* Step engine.
   Each slide owns one paused GSAP timeline, cut into steps (see js/slides.js).
   - Entering a slide plays its first step (the opening).
   - Every press of the right arrow, space, PageDown or a clicker plays the next step live.
   - Going back jumps to the previous step's finished state.
   - Clicking the slide, or pressing R, replays the current step.
   reveal.js does the navigation: each step after the first is an invisible fragment. */
(function () {
  const params = new URLSearchParams(location.search);
  const STATIC = params.has('static') || params.has('print-pdf');
  const SPEED = parseFloat(params.get('speed') || '1');
  const decks = new Map();

  function build(section) {
    const def = window.SLIDES[section.dataset.anim];
    if (!def) return;
    const tl = gsap.timeline({ paused: true });
    const binds = [];
    const watchers = [];
    const api = {
      // show a number that is tweened through a proxy object, e.g. 0.40 counting up to 0.53
      bind(selector, proxy, digits = 2) { binds.push([section.querySelector(selector), proxy, digits]); return proxy; },
      // redraw something (a canvas) whenever the timeline moves: playing, seeking, going back
      watch(fn) { watchers.push(fn); },
      section,
    };
    const steps = def(api);
    const ends = [];
    let t = 0;
    steps.forEach((fn) => {
      const sub = gsap.timeline();
      fn(sub);
      tl.add(sub, t);
      t += Math.max(sub.duration(), 0.01);
      ends.push(t);
    });
    for (let i = 1; i < steps.length; i++) {
      const f = document.createElement('span');
      f.className = 'fragment step-frag';
      f.setAttribute('data-fragment-index', String(i - 1));
      section.appendChild(f);
    }
    const sync = () => { binds.forEach(([el, p, d]) => { if (el) el.textContent = p.v.toFixed(d); }); watchers.forEach((fn) => fn()); };
    tl.eventCallback('onUpdate', sync);
    const d = { tl, ends, state: -1, runner: null, sync, n: steps.length };
    decks.set(section, d);
  }

  function stop(d) { if (d.runner) { d.runner.kill(); d.runner = null; } d.tl.pause(); }
  function seek(d, s) {                       // show the finished state of step s
    stop(d);
    d.tl.seek(s < 0 ? 0 : d.ends[Math.min(s, d.n - 1)], false);
    d.sync();
    d.state = s;
  }
  function play(d, s) {                       // animate step s, starting from the end of step s - 1
    stop(d);
    const from = s === 0 ? 0 : d.ends[s - 1];
    d.tl.seek(from, false);
    d.state = s;
    if (STATIC) { seek(d, s); return; }
    d.runner = d.tl.tweenFromTo(from, d.ends[s], { ease: 'none', onComplete: () => { d.runner = null; } });
    d.runner.timeScale(SPEED);
  }

  const stateNow = () => { const f = Reveal.getIndices().f; return (f === undefined || f === null || f < 0) ? 0 : f + 1; };
  const current = () => decks.get(Reveal.getCurrentSlide());
  function replay() { const d = current(); if (d && d.state >= 0) play(d, d.state); }

  document.querySelectorAll('.reveal .slides > section[data-anim]').forEach(build);

  Reveal.initialize({
    width: 1920, height: 1080, margin: 0, minScale: 0.1, maxScale: 3,
    center: false, hash: true, controls: false, progress: true, slideNumber: 'c/t',
    transition: 'fade', transitionSpeed: 'fast', backgroundTransition: 'none',
    pdfSeparateFragments: false, pdfMaxPagesPerSlide: 1,
    keyboard: { 82: replay },
    plugins: [RevealNotes],
  });

  Reveal.on('ready', (e) => {
    decks.forEach((d, sec) => { if (sec !== e.currentSlide) seek(d, d.n - 1); });
    const d = decks.get(e.currentSlide);
    if (!d) return;
    const s = stateNow();
    if (STATIC || s > 0) seek(d, s); else play(d, 0);
  });
  Reveal.on('slidechanged', (e) => {
    const prev = decks.get(e.previousSlide);
    if (prev && prev.runner) seek(prev, prev.state);
    const d = decks.get(e.currentSlide);
    if (!d) return;
    const s = stateNow();
    if (s === 0 && !STATIC) play(d, 0); else seek(d, s);
  });
  Reveal.on('fragmentshown', () => { const d = current(); if (!d) return; const s = stateNow(); if (s === d.state + 1 && !STATIC) play(d, s); else seek(d, s); });
  Reveal.on('fragmenthidden', () => { const d = current(); if (d) seek(d, stateNow()); });
  Reveal.on('overviewshown', () => decks.forEach((d) => seek(d, d.n - 1)));
  Reveal.on('overviewhidden', () => { const d = current(); if (d) seek(d, stateNow()); });

  document.addEventListener('click', (e) => { if (e.target.closest('.reveal .slides > section') && !Reveal.isOverview()) replay(); });

  // for automated checks
  window.__deck = { idle: () => { const d = current(); return !d || !d.runner; }, state: () => { const d = current(); return d ? [d.state, d.n] : null; } };
})();
