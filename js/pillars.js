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
