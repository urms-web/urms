/* ==========================================================================
   URMS — Brands page origin filtering, route diagram sync, and one spotlight
   slider per origin region (Taiwan, Middle East, China, Americas & Europe)
   ========================================================================== */
(function () {
  'use strict';

  try {
    localStorage.removeItem('urms-brand-stage-bg');
    localStorage.removeItem('urms-brand-stage-blend');
  } catch (e) {}

  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-origin-filter]'));
  var stack = document.getElementById('brand-grid');
  var cards = stack ? Array.prototype.slice.call(stack.querySelectorAll('.brand-card')) : [];
  var sections = stack ? Array.prototype.slice.call(stack.querySelectorAll('.rg-section')) : [];
  var countEl = document.getElementById('brand-count');
  var wallLinks = Array.prototype.slice.call(document.querySelectorAll('.brand-wall-tile'));
  var routesDiagram = document.querySelector('[data-routes-diagram]');
  var routeNodes = Array.prototype.slice.call(document.querySelectorAll('.route-node[data-route-origin]'));
  var routeLanes = Array.prototype.slice.call(document.querySelectorAll('[data-lane-origin]'));

  if (!cards.length || !sections.length) return;

  var total = cards.length;
  var highlightTimer = null;
  var resizeTimer = null;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Hover-to-switch only where there is a real pointer that can hover (mouse, trackpad)
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var pad2 = function (n) {
    return (n < 10 ? '0' : '') + n;
  };

  /* ---------- one slider per region ---------- */
  var makeSlider = function (section) {
    var track = section.querySelector('.rg-track');
    var prevBtn = section.querySelector('[data-rg-prev]');
    var nextBtn = section.querySelector('[data-rg-next]');
    var countOut = section.querySelector('[data-rg-count]');
    var nav = section.querySelector('.rg-nav');
    var own = Array.prototype.slice.call(track.querySelectorAll('.brand-card'));
    var active = null;
    var goal = null;        // card an eased glide is heading to
    var anim = null;        // requestAnimationFrame id of that glide
    var ticking = false;
    var hoverTimer = null;
    var hoverCard = null;
    var hoverLockUntil = 0;
    var lastX = -1;
    var lastY = -1;

    var visible = function () {
      return own.filter(function (c) { return !c.hidden; });
    };

    var setActive = function (card) {
      if (!card || card === active) return;
      active = card;
      own.forEach(function (c) {
        c.classList.toggle('is-active', c === card);
      });
      var vis = visible();
      var idx = vis.indexOf(card);
      if (countOut && idx >= 0) {
        countOut.innerHTML = '<b>' + pad2(idx + 1) + '</b> / ' + pad2(vis.length);
      }
      if (prevBtn) prevBtn.disabled = idx <= 0;
      if (nextBtn) nextBtn.disabled = idx >= vis.length - 1;
    };

    // Size and fade follow the scroll position every frame (--dist: 0 centred, 1 a slot away),
    // so cards grow and shrink in step with the glide instead of popping at the halfway point.
    var paint = function () {
      var mid = track.scrollLeft + track.clientWidth / 2;
      var best = null;
      var bestD = Infinity;
      visible().forEach(function (c) {
        var slot = c.offsetWidth + (parseFloat(window.getComputedStyle(track).columnGap) || 0);
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        c.style.setProperty('--dist', Math.min(1, d / slot).toFixed(3));
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      });
      setActive(best);
    };

    var stopGlide = function () {
      if (anim) window.cancelAnimationFrame(anim);
      anim = null;
      goal = null;
      track.style.scrollSnapType = '';
    };

    var ease = function (t) {
      // easeInOutCubic: gentle start, gentle landing
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    var centre = function (card, smooth) {
      if (!card) return;
      var to = Math.max(0, Math.min(track.scrollWidth - track.clientWidth,
        card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2));
      var from = track.scrollLeft;
      var dist = to - from;
      if (anim) window.cancelAnimationFrame(anim);
      anim = null;
      if (smooth === false || reduceMotion || Math.abs(dist) < 1) {
        goal = null;
        track.style.scrollSnapType = '';
        track.scrollLeft = to;
        paint();
        return 0;
      }
      // Our own eased glide (snap paused so it cannot tug the motion), then snap resumes
      var dur = Math.min(950, 560 + Math.abs(dist) * 0.18);
      var start = null;
      goal = card;
      track.style.scrollSnapType = 'none';
      var frame = function (now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / dur);
        track.scrollLeft = from + dist * ease(t);
        if (t < 1) {
          anim = window.requestAnimationFrame(frame);
        } else {
          anim = null;
          goal = null;
          track.style.scrollSnapType = '';
          paint();
        }
      };
      anim = window.requestAnimationFrame(frame);
      return dur;
    };

    var focusOn = function (card, smooth) {
      return centre(card, smooth);
    };

    var step = function (delta) {
      var vis = visible();
      var idx = vis.indexOf(goal || active);
      var target = vis[Math.max(0, Math.min(vis.length - 1, idx + delta))];
      if (target && target !== (goal || active)) focusOn(target, true);
    };

    // Start on the 2nd card when there are 3+, so both neighbours flank it
    var reset = function () {
      var vis = visible();
      section.hidden = !vis.length;
      if (nav) nav.style.visibility = vis.length > 1 ? '' : 'hidden';
      stopGlide();
      active = null;
      if (!vis.length) return;
      focusOn(vis[vis.length > 2 ? 1 : 0], false);
    };

    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        paint();
      });
    }, { passive: true });

    // A swipe, wheel or press takes over from a glide in progress
    ['wheel', 'touchstart', 'pointerdown'].forEach(function (type) {
      track.addEventListener(type, function () { if (anim) stopGlide(); }, { passive: true });
    });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    });

    own.forEach(function (c) {
      // Clicking / tapping a faded neighbour brings it into the spotlight
      c.addEventListener('click', function (e) {
        if (c !== active) {
          e.preventDefault();
          focusOn(c, true);
        }
      });
      // Tabbing onto a link inside a faded card also brings it into view
      // (keyboard focus only, so a tap on a faded card's link still just focuses the card)
      c.addEventListener('focusin', function (e) {
        var keyboard = false;
        try { keyboard = e.target.matches(':focus-visible'); } catch (err) {}
        if (keyboard && c !== active) focusOn(c, true);
      });
    });

    // Resting the pointer on a faded neighbour glides it into the spotlight.
    // It only reacts to real pointer movement, so a card sliding in under a
    // still pointer does not set off a chain of switches.
    if (canHover) {
      var cancelHover = function () {
        if (hoverTimer) window.clearTimeout(hoverTimer);
        hoverTimer = null;
        hoverCard = null;
      };

      track.addEventListener('mousemove', function (e) {
        if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) < 3) return;
        lastX = e.clientX;
        lastY = e.clientY;
        var card = e.target.closest ? e.target.closest('.brand-card') : null;
        if (!card || card === active || card === goal || card.hidden) {
          cancelHover();
          return;
        }
        if (card === hoverCard) return;
        cancelHover();
        hoverCard = card;
        hoverTimer = window.setTimeout(function () {
          hoverTimer = null;
          if (Date.now() < hoverLockUntil || hoverCard !== card) {
            hoverCard = null;
            return;
          }
          hoverCard = null;
          hoverLockUntil = Date.now() + (focusOn(card, true) || 0) + 80;
        }, 160);
      });

      track.addEventListener('mouseleave', cancelHover);
    }

    return {
      section: section,
      cards: own,
      reset: reset,
      focusOn: focusOn,
      recentre: function () { if (active) centre(active, false); else paint(); }
    };
  };

  var sliders = sections.map(makeSlider);

  var sliderFor = function (card) {
    for (var i = 0; i < sliders.length; i += 1) {
      if (sliders[i].cards.indexOf(card) >= 0) return sliders[i];
    }
    return null;
  };

  /* ---------- origin filters and the route drawing ---------- */
  var syncRouteDiagram = function (origin) {
    if (!routesDiagram) return;
    var filtered = origin !== 'all';
    routesDiagram.classList.toggle('is-filtered', filtered);
    routeNodes.forEach(function (node) {
      var active = filtered && node.getAttribute('data-route-origin') === origin;
      node.classList.toggle('is-active', active);
    });
    routeLanes.forEach(function (lane) {
      var active = filtered && lane.getAttribute('data-lane-origin') === origin;
      lane.classList.toggle('is-active', active);
    });
  };

  var applyFilter = function (origin) {
    var visibleCount = 0;

    filterBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-origin-filter') === origin;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    syncRouteDiagram(origin);

    cards.forEach(function (card) {
      var matches = origin === 'all' || card.getAttribute('data-origin') === origin;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
        card.classList.add('visible');
      }
    });

    if (countEl) {
      countEl.textContent = 'Showing ' + visibleCount + ' of ' + total + ' brands';
    }

    sliders.forEach(function (s) { s.reset(); });
  };

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-origin-filter') || 'all');
    });
  });

  window.addEventListener('resize', function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      sliders.forEach(function (s) { s.recentre(); });
    }, 100);
  });

  // Supply-route drawing beside the directory intro: a region applies its filter; URMS resets to All
  Array.prototype.slice.call(document.querySelectorAll('[data-route-origin]')).forEach(function (node) {
    var origin = node.getAttribute('data-route-origin') || 'all';
    var go = function () { applyFilter(origin); };
    node.addEventListener('click', go);
    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
    if (origin !== 'all') {
      var setHover = function (on) {
        routeLanes.forEach(function (lane) {
          if (lane.getAttribute('data-lane-origin') === origin) {
            lane.classList.toggle('is-hover', on);
          }
        });
      };
      node.addEventListener('mouseenter', function () { setHover(true); });
      node.addEventListener('mouseleave', function () { setHover(false); });
      node.addEventListener('focus', function () { setHover(true); });
      node.addEventListener('blur', function () { setHover(false); });
    }
  });

  /* ---------- logo wall: jump to the brand in its region slider ---------- */
  var highlightCard = function (target) {
    if (!target) return;
    if (highlightTimer) window.clearTimeout(highlightTimer);
    cards.forEach(function (c) { c.classList.remove('is-highlighted'); });
    target.classList.add('is-highlighted');
    highlightTimer = window.setTimeout(function () {
      target.classList.remove('is-highlighted');
    }, 1800);
  };

  wallLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      var target = document.getElementById(href.slice(1));
      var slider = target ? sliderFor(target) : null;
      if (!slider) return;

      e.preventDefault();
      if (target.hidden) applyFilter('all');
      slider.focusOn(target, false);
      slider.section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      highlightCard(target);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', href);
      }
    });
  });

  // Initial state: every region shows its slider, focused on its 2nd brand
  cards.forEach(function (c) { c.classList.add('visible'); });
  sliders.forEach(function (s) { s.reset(); });

  // Arriving with #brand-xx in the address: open that brand in its region
  if (window.location.hash) {
    var fromHash = document.getElementById(window.location.hash.slice(1));
    var hashSlider = fromHash ? sliderFor(fromHash) : null;
    if (hashSlider) {
      hashSlider.focusOn(fromHash, false);
      window.setTimeout(function () {
        hashSlider.section.scrollIntoView({ block: 'start' });
      }, 0);
    }
  }
})();
