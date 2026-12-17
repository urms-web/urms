/* 2026-12-10 About "Why URMS" section: count 0 to 25 once when the big number scrolls into view. */
(function () {
  var el = document.querySelector('.ws-count');
  if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var to = +el.getAttribute('data-to'); el.textContent = '0';
  new IntersectionObserver(function (es, ob) {
    if (!es[0].isIntersecting) return; ob.disconnect();
    var t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
  }, { threshold: 0.4 }).observe(el);
})();

/* 2026-12-17 About "Why URMS": drifting people network beside the heading. Points link up when close; a few orange
   points pulse. Runs only while on screen; one still frame when reduced motion is on. */
(function () {
  var box = document.querySelector('.why-net'), cv = box && box.querySelector('canvas');
  if (!cv || !cv.getContext) return;
  var cx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, nodes = [], on = false, raf = 0, seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function size() {
    var r = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0);
    var want = Math.max(30, Math.min(70, Math.round(W * H / 2800)));
    while (nodes.length < want) nodes.push({ x: rnd(), y: rnd(), vx: (rnd() - .5) * .00022, vy: (rnd() - .5) * .00022, o: nodes.length % 8 === 0, ph: rnd() * 6.28 });
    nodes.length = want;
  }
  function draw(t) {
    cx.clearRect(0, 0, W, H);
    var R = Math.min(Math.max(W, H) * .2, 150), pts = [], i, j;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!still) { n.x += n.vx * 16; n.y += n.vy * 16; if (n.x < 0 || n.x > 1) n.vx *= -1; if (n.y < 0 || n.y > 1) n.vy *= -1; }
      var dx = n.x - .5, dy = n.y - .5, e = (dx * dx + dy * dy) * 4;
      pts.push({ x: n.x * W, y: n.y * H, n: n, f: Math.max(0, Math.min(1, 1.15 - e * .6)) });
    }
    cx.lineWidth = 1.2;
    for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
      var a = pts[i], b = pts[j], d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
      if (d < R) {
        var al = Math.min(1, (1 - d / R) * .9 * Math.min(a.f, b.f));
        cx.strokeStyle = (a.n.o || b.n.o) ? 'rgba(255,81,2,' + al + ')' : 'rgba(255,255,255,' + al * .7 + ')';
        cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
      }
    }
    for (i = 0; i < pts.length; i++) {
      var p = pts[i], s = p.n.o ? 3 + Math.sin(t / 700 + p.n.ph) : 2;
      if (p.n.o) { cx.fillStyle = 'rgba(255,81,2,' + .3 * p.f + ')'; cx.beginPath(); cx.arc(p.x, p.y, s * 3, 0, 7); cx.fill(); }
      cx.fillStyle = p.n.o ? 'rgba(255,81,2,' + p.f + ')' : 'rgba(255,255,255,' + p.f + ')';
      cx.beginPath(); cx.arc(p.x, p.y, s, 0, 7); cx.fill();
    }
    if (on && !still) raf = requestAnimationFrame(draw);
  }
  size(); draw(0);
  if ('ResizeObserver' in window) new ResizeObserver(function () { size(); if (!on || still) draw(0); }).observe(box);
  if (still || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v && !on) { on = true; raf = requestAnimationFrame(draw); }
    else if (!v && on) { on = false; cancelAnimationFrame(raf); }
  }).observe(box);
})();
