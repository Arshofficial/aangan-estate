// When a browser can't run the live 3D film, the site still opens: the hero and the Welcome tour play as a
// slow slideshow of the detailed renders and film stills. site.js, or a load failure, calls vedaraStills().
(() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = f => ({ src: `renders/${f}-1600.jpg`, set: `renders/${f}-800.jpg 800w, renders/${f}-1600.jpg 1600w` }), F = f => ({ src: `stills/${f}.jpg`, set: '' });
  const HERO = [R('r4-aerial-golden'), R('r1-entrance'), R('r3-hall'), R('r6-aerial-night')];
  const TOUR = [
    ['The arrival', 'A walled 30,000 sq ft estate, with parking along the front', [R('r5-aerial-site'), F('gate')]],
    ['Through the gate', 'Guard room, power room and surveillance, right of the entrance', [F('gatehouse')]],
    ['Reception and owner’s suite', 'Where every booking and arrangement begins', [F('office')]],
    ['The grounds', 'Lawns, the lotus pond, the garden and the glass-fronted house', [F('pond'), F('garden'), R('r2-forecourt'), R('r1-entrance')]],
    ['Puja and havan hall', 'The ground-floor hall, set for a havan', [F('puja')]],
    ['The residences', 'Family rooms, a lounge and the bride getting ready upstairs', [F('bride')]],
    ['The ceremony', 'A 2,400 sq ft pillar-free marriage hall', [R('r3-hall'), F('mandap')]],
    ['After dark', 'Pool deck, bar, kitchen and the tent ground', [F('pool'), F('tents'), R('r6-aerial-night')]],
  ];
  const SLIDES = TOUR.flatMap((c, i) => c[2].map(im => ({ im, i }))), HOLD = 6.5;
  let on = false, touring = false, paused = false, n = 0, t = 0, last = 0, chapter = -1, box, layers, top = 0;

  function show(im) {
    top ^= 1; const el = layers[top], other = layers[top ^ 1];
    const reveal = () => { if (layers[top] !== el) return; el.classList.remove('go'); void el.offsetWidth; el.classList.add('on', 'go'); other.classList.remove('on'); };
    el.srcset = im.set; el.sizes = 'max(100vw, 170vh)'; el.src = im.src;
    el.decode ? el.decode().then(reveal, reveal) : reveal();
  }
  const list = () => touring ? SLIDES.map(s => s.im) : HERO;
  function go(k) {
    n = k; t = 0; show(list()[n]); new Image().src = list()[(n + 1) % list().length].src;
    if (!touring || SLIDES[n].i === chapter) return;
    chapter = SLIDES[n].i; const el = $('tour'); el.classList.remove('cap-on'); void el.offsetWidth;
    $('captitle').textContent = TOUR[chapter][0]; $('capsub').textContent = TOUR[chapter][1]; el.classList.add('cap-on');
    [...$('tchapters').children].forEach((b, i) => b.classList.toggle('on', i === chapter));
  }
  function start() { touring = true; paused = false; chapter = -1; $('tplay').textContent = 'Pause'; document.body.classList.add('touring'); $('tour').hidden = false; document.documentElement.requestFullscreen?.().catch(() => {}); go(0); }
  function end() { touring = false; paused = false; document.body.classList.remove('touring'); $('tour').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); go(0); $('estate').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  function pause() { paused = !paused; box.classList.toggle('paused', paused); $('tplay').textContent = paused ? 'Play' : 'Pause'; }
  function next(d) { const k = n + d; if (touring && k >= SLIDES.length) return end(); go((k + list().length) % list().length); }
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (paused || document.hidden) return; t += dt;
    if (touring) $('progfill').style.width = ((n + Math.min(1, t / HOLD)) / SLIDES.length * 100).toFixed(2) + '%';
    if (t >= HOLD) next(1);
  }

  window.vedaraStills = why => {
    if (on) return; on = window.vedaraNo3D = true; console.warn('[film] showing stills instead of live 3D:', why);
    const wasTouring = document.body.classList.contains('touring');
    box = document.createElement('div'); box.id = 'stillfilm'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Views of the estate, lit for a wedding');
    layers = [new Image(), new Image()]; layers.forEach(i => { i.alt = ''; box.append(i); });
    $('film').after(box); $('film').hidden = true;
    document.querySelectorAll('img[data-shot]').forEach(img => { if (!img.getAttribute('src')) { img.loading = 'lazy'; img.src = `stills/${img.dataset.shot}.jpg`; } img.closest('figure')?.classList.add('ready'); });
    $('tchapters').innerHTML = TOUR.map((c, i) => `<button type="button" data-i="${i}" title="${c[0]}"><span>${c[0]}</span></button>`).join('');
    // capture phase, so these take over from the live film's own handlers if it had already started
    document.addEventListener('click', e => {
      const b = e.target.closest?.('#welcome,#replay,#texit,#tplay,#tchapters button'); if (!b) return; e.stopPropagation();
      if (b.id === 'welcome') start(); else if (b.id === 'replay') { scrollTo({ top: 0 }); start(); } else if (b.id === 'texit') end(); else if (b.id === 'tplay') pause();
      else go(SLIDES.findIndex(s => s.i === +b.dataset.i));
    }, true);
    addEventListener('keydown', e => {
      if (!touring) return; const k = { Escape: end, ' ': pause, ArrowRight: () => next(1), ArrowLeft: () => go(Math.max(0, n - 1)) }[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); k(); }
    }, true);
    if (wasTouring) start(); else go(0);
    last = performance.now(); requestAnimationFrame(tick); $('loader').classList.add('done');
  };
  // the film's own files or the 3D library failing before the page is ready
  addEventListener('error', e => { if (!$('loader').classList.contains('done') && !/booking/.test(e.filename || '')) window.vedaraStills(e.message || 'load error'); });
  if (new URLSearchParams(location.search).has('no3d')) window.vedaraStills('requested');
})();
