(() => {
  const canvas = document.querySelector('#field');
  if (document.documentElement.classList.contains('embedded-study')) return;
  const ctx = canvas.getContext('2d', {alpha: true});
  if (!ctx) return;
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const readingArticle = document.querySelector('#viewport');
  let w, h, particles, frame = 0, previous = 0, phase = 0, moving = false;
  const pointer = {x: -10000, y: -10000};
  function syncMotion() {
    const galleryMotion = document.documentElement.dataset.motion;
    const preferred = galleryMotion ? galleryMotion === 'on' : document.body.hasAttribute('data-system-motion') ? !system.matches : !document.body.matches('.reduce,.reduced');
    const readingPage=readingArticle && (!document.body.classList.contains('at-cover')||document.body.classList.contains('reading'));
    const inChapter=!document.body.classList.contains('exploring') && document.querySelector('#stage .scene.active:not(#profile)');
    moving = preferred && !readingPage && !inChapter && !deskReading
      && !document.querySelector('dialog[open]') && !document.hidden;
    cancelAnimationFrame(frame);
    frame = 0;
    leave();
    schedule();
  }
  let deskReading=document.body.classList.contains('exploring') && location.hash.startsWith('#desk/');
  document.addEventListener('desk:route',e=>{deskReading=['material','more'].includes(e.detail);syncMotion();});
  document.addEventListener('cv:chapter',syncMotion);
  function random(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rand = random(814);
    const count = Math.min(1150, Math.round(w * h / 490));
    particles = Array.from({length: count}, (_, i) => ({
      u: rand() * 1.14 - .07, v: rand() - .5, salt: rand(), radius: .42 + rand() ** 2 * 1.15,
      layer: i % 3, dust: i % 4 === 0, light: rand() > .52,
      opacity: .16 + rand() * .38, dx: 0, dy: 0
    }));
    schedule();
  }
  function ribbon(x, v, layer) {
    const a = x * 6.5 + phase;
    return .63 + .22 * Math.sin(x * 5.3 + layer * .58 + phase * .6)
      + .078 * Math.sin(a * 1.9 + layer * .4)
      + v * (.12 + .16 * Math.cos(a + layer * .55)) + .065 * Math.sin(v * 4.5 + a);
  }
  function draw(time) {
    frame = 0;
    if (document.hidden || !w || !h) return;
    if (moving && time - previous < 1000 / 30) { schedule(); return; }
    if (moving) phase += Math.min((time - previous) / 1000, .08) * .15;
    previous = time;
    ctx.clearRect(0, 0, w, h);
    // Fine contour lines keep the flowing surface visible between the grains.
    for (let line = 0; line < 15; line++) {
      const v = (line % 5) / 5 - .4, layer = Math.floor(line / 5);
      ctx.beginPath();
      for (let j = 0; j <= 80; j++) {
        const u = j / 80;
        const x = u * w, y = ribbon(u, v, layer) * h;
        if (j === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.strokeStyle = line % 4 ? 'rgba(255,251,243,.19)' : 'rgba(188,122,141,.105)';
      ctx.lineWidth = line % 4 ? .9 : .6;
      ctx.stroke();
    }
    for (const p of particles) {
      const u = p.u + .009 * Math.sin(phase + p.v * 2 + p.layer);
      const x = u * w;
      const y = (p.dust ? p.salt : ribbon(u,p.v,p.layer) + (p.salt-.5) * .045) * h;
      const rx = x - pointer.x, ry = y - pointer.y, dist = Math.hypot(rx, ry);
      const force = moving && dist < 130 ? (1 - dist / 130) ** 2 * 48 / Math.max(dist, 1) : 0;
      p.dx += ((rx - ry * .45) * force - p.dx) * .18;
      p.dy += ((ry + rx * .45) * force - p.dy) * .18;
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.light ? '#fffefa' : '#b38392';
      ctx.beginPath();
      ctx.arc(x + p.dx, y + p.dy, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (moving) schedule();
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function track(event) {
    if (!moving) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }
  function leave() { pointer.x = pointer.y = -10000; }
  window.addEventListener('pointermove', track, {passive: true});
  window.addEventListener('pointerdown', track, {passive: true});
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('pointercancel', leave);
  window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(syncMotion).observe(document.body, {attributes: true, attributeFilter: ['class']});
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('toggle', event => { if (event.target.tagName === 'DIALOG') syncMotion(); }, true);
  window.addEventListener('gallerymotion', syncMotion);
  system.addEventListener('change', syncMotion);
  resize();
  syncMotion();
})();
