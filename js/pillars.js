/* Home page "Four pillars": pointing at or tabbing to a panel opens it. */
(function () {
  document.querySelectorAll('.pp-panels').forEach(function (root) {
    var panels = root.querySelectorAll('.pp-panel');
    panels.forEach(function (p) {
      function open() { panels.forEach(function (x) { x.classList.toggle('is-on', x === p); }); }
      p.addEventListener('mouseenter', open);
      p.addEventListener('focus', open);
    });
  });
})();

/* Home slider: the photos of slides 2 to 4 load once the first screen is finished (see home-headings.css). */
(function () {
  function ready() { document.documentElement.classList.add('slides-ready'); }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
})();
