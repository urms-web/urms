/* URMS: Sustainability page. The journey line beside the framework points
   (blue at the ocean end, orange, green at the forest end) draws downward as
   the reader scrolls, and each point's dot lights up as the line reaches it.
   Without JavaScript, or with reduced motion, the full line and dots show. */
(function () {
  'use strict';

  var list = document.querySelector('.section-framework .framework-list');
  if (!list) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var items = list.querySelectorAll('.framework-item');
  var DOT_OFFSET = 45; // dot centre below the top of each point (see .framework-item::before)
  var ticking = false;

  list.classList.add('is-animated');

  function update() {
    ticking = false;
    var rect = list.getBoundingClientRect();
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    var tip = viewH * 0.62; // the line's tip follows a point a little below the middle of the screen
    var progress = rect.height ? (tip - rect.top) / rect.height : 1;
    progress = Math.max(0, Math.min(1, progress));
    list.style.setProperty('--line-p', progress.toFixed(4));
    for (var i = 0; i < items.length; i++) {
      var dotY = items[i].getBoundingClientRect().top + DOT_OFFSET;
      items[i].classList.toggle('is-lit', dotY <= tip);
    }
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
})();
