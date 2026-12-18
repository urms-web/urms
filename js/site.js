/* URMS — shared behaviour: header state, mobile menu, home carousel,
   scroll reveal and the contact form. */
(function () {
  'use strict';

  /* ---- Header: transparent over the hero, white after scrolling -------- */
  var nav = document.querySelector('.site-nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 60); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Mobile menu ----------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    var setMenu = function (open) {
      nav.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---- Home carousel --------------------------------------------------- */
  var carousel = document.querySelector('.hero-carousel');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-dot'));
    var current = 0;
    var timer = null;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var show = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        s.classList.toggle('active', n === current);
        s.setAttribute('aria-hidden', String(n !== current));
      });
      dots.forEach(function (d, n) {
        d.classList.toggle('active', n === current);
        d.setAttribute('aria-current', n === current ? 'true' : 'false');
      });
    };
    var stop = function () { if (timer) { window.clearInterval(timer); timer = null; } };
    var start = function () {
      if (reduced || slides.length < 2) return;
      stop();
      timer = window.setInterval(function () { show(current + 1); }, 6500);
    };

    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); start(); }); });
    var nextBtn = carousel.querySelector('.carousel-next');
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); start(); });
    var prevBtn = carousel.querySelector('.carousel-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); start(); });
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    show(0);
    start();
  }

  /* ---- Scroll reveal ---------------------------------------------------
     Items that come into view together play one after another, in reading
     order (top to bottom, then left to right). Text blocks bring their lines
     in one by one. Content on screen when the page opens plays quicker than
     content reached by scrolling. Tables and button rows are simply shown. */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var revealNow = function (el) { el.classList.add('visible'); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEXT_TAGS = /^(H1|H2|H3|H4|H5|P|UL|OL|BLOCKQUOTE|NAV)$/;
  var TEXT_CLASSES = /eyebrow|orange-rule|meta-bar|-foot|ctas|btn|label|actions/;
  var isTextLine = function (k) { return TEXT_TAGS.test(k.tagName) || TEXT_CLASSES.test(k.className || ''); };
  var revealLoadPhase = true;
  setTimeout(function () { revealLoadPhase = false; }, 700);

  items = items.filter(function (el) {
    /* Brand slider cards keep their own behaviour (css/brands.css) */
    if (el.closest('.rg-track')) return true;
    if (el.matches('table, .spec-table, .grade-table, .btn, .cta-actions')) {
      el.classList.add('rv-static', 'visible'); return false;
    }
    el.classList.add('rv');
    var kids = Array.prototype.slice.call(el.children);
    if (kids.length > 1 && kids.every(isTextLine)) {
      el.classList.add('rv-kids');
      kids.forEach(function (k) { k.classList.add('rv-unit'); });
    }
    return true;
  });

  var playReveals = function (els) {
    els.sort(function (a, b) {
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.top - rb.top) > 40 ? ra.top - rb.top : ra.left - rb.left;
    });
    var step = revealLoadPhase ? 60 : 90;
    var dur = revealLoadPhase ? 450 : 600;
    var n = 0;
    els.forEach(function (el) {
      if (!el.classList.contains('rv')) { revealNow(el); return; }
      (el.classList.contains('rv-kids') ? Array.prototype.slice.call(el.children) : [el]).forEach(function (u) {
        u.style.transitionDelay = Math.min(n * step, 540) + 'ms';
        u.style.transitionDuration = dur + 'ms';
        n++;
      });
      revealNow(el);
    });
  };

  if ('IntersectionObserver' in window && !reduceMotion) {
    var pendingReveals = [], revealFrame = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { pendingReveals.push(entry.target); io.unobserve(entry.target); }
      });
      if (pendingReveals.length && !revealFrame) {
        revealFrame = requestAnimationFrame(function () {
          revealFrame = 0; var batch = pendingReveals; pendingReveals = []; playReveals(batch);
        });
      }
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(revealNow);
  }

  /* ---- Contact form ----------------------------------------------------
     The site is static, so there is no server to receive the form. Submitting
     opens the visitor's email app with the message filled in, addressed to
     the address in data-mailto-form. Swap this for a form service if needed.
     Also supports prefilling from Products catalog RFQ links (?rfq=...). */
  var form = document.querySelector('[data-mailto-form]');
  if (form) {
    var rfqAttached = false;
    try {
      var params = new URLSearchParams(window.location.search);
      var rfqParam = (params.get('rfq') || '').trim();
      var sectorParam = (params.get('sector') || '').trim();
      var interestParam = (params.get('interest') || '').trim();

      var serviceSel = form.querySelector('#service');
      var messageBox = form.querySelector('#message');
      var rfqBanner = document.getElementById('rfq-prefill-banner');
      var rfqChips = document.getElementById('rfq-prefill-chips');
      var rfqClear = document.getElementById('rfq-prefill-clear');

      var selectOptionByText = function (sel, text) {
        if (!sel || !text) return;
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].text.toLowerCase() === text.toLowerCase()) {
            sel.selectedIndex = i;
            break;
          }
        }
      };

      if (interestParam) {
        selectOptionByText(serviceSel, interestParam);
      } else if (rfqParam || sectorParam) {
        selectOptionByText(serviceSel, 'Product Quote / RFQ');
      }

      if (rfqParam || sectorParam) {
        rfqAttached = true;
        var items = rfqParam ? rfqParam.split('|').map(function (s) { return s.trim(); }).filter(Boolean) : [];
        if (rfqBanner && rfqChips) {
          rfqChips.innerHTML = '';
          if (sectorParam) {
            var sChip = document.createElement('span');
            sChip.className = 'rfq-prefill-chip';
            sChip.textContent = 'Line: ' + sectorParam;
            rfqChips.appendChild(sChip);
          }
          items.forEach(function (item) {
            var chip = document.createElement('span');
            chip.className = 'rfq-prefill-chip';
            chip.textContent = item;
            rfqChips.appendChild(chip);
          });
          rfqBanner.hidden = false;
        }

        if (messageBox && !messageBox.value.trim()) {
          var lines = ['Request for Quotation (RFQ)'];
          if (sectorParam) lines.push('Product line: ' + sectorParam);
          if (items.length) {
            lines.push('Selected catalog items:');
            items.forEach(function (item) { lines.push('- ' + item); });
          }
          lines.push('');
          lines.push('Estimated quantity & packaging (FCL / bulk):');
          lines.push('Destination port & preferred Incoterms:');
          lines.push('Target delivery schedule:');
          lines.push('Additional specification / TDS / COA notes:');
          messageBox.value = lines.join('\n');
        }

        if (rfqClear) {
          rfqClear.addEventListener('click', function () {
            rfqAttached = false;
            if (rfqBanner) rfqBanner.hidden = true;
            if (messageBox) messageBox.value = '';
            try { sessionStorage.removeItem('urms-rfq-items'); } catch (err) {}
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', window.location.pathname);
            }
          });
        }
      }
    } catch (e) {}

    var lastFormattedBody = '';
    var copyBtn = form.querySelector('[data-copy-enquiry]');
    var copyFeedback = form.querySelector('.copy-feedback');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastFormattedBody) return;
        var done = function () {
          if (copyFeedback) {
            copyFeedback.textContent = 'Copied to clipboard';
            copyFeedback.hidden = false;
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastFormattedBody).then(done).catch(function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = lastFormattedBody;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (err) {}
          document.body.removeChild(ta);
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var get = function (key) { return String(data.get(key) || '').trim(); };
      var body = [
        'Name: ' + get('first_name') + ' ' + get('last_name'),
        'Company: ' + get('company'),
        'Email: ' + get('email'),
        'Phone: ' + get('phone'),
        'Country: ' + get('country'),
        'Area of interest: ' + get('service'),
        '',
        get('message')
      ].join('\n');
      lastFormattedBody = body;

      var status = form.querySelector('.form-status');
      var statusText = form.querySelector('.form-status-text');
      var subjectPrefix = (rfqAttached || get('service') === 'Product Quote / RFQ') ? 'Product RFQ: ' : 'Website enquiry: ';
      var subject = subjectPrefix + get('company');
      var endpoint = (form.getAttribute('data-form-endpoint') || '').trim();

      if (copyFeedback) copyFeedback.hidden = true;

      if (endpoint) {
        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject: subject,
            name: get('first_name') + ' ' + get('last_name'),
            company: get('company'),
            email: get('email'),
            phone: get('phone'),
            country: get('country'),
            service: get('service'),
            message: get('message')
          })
        }).then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          if (statusText) statusText.textContent = 'Thank you — your enquiry has been sent directly to our commercial desk. We will respond shortly.';
          if (status) status.hidden = false;
          form.reset();
        }).catch(function () {
          if (status) status.hidden = false;
          window.location.href = 'mailto:' + form.getAttribute('data-mailto-form') +
            '?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(body);
        }).finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
        return;
      }

      if (status) status.hidden = false;
      window.location.href = 'mailto:' + form.getAttribute('data-mailto-form') +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();

/* 2026-11-27: Products page B2B catalog (CSV-driven plastics grade finder with
   Origin & MFI, sorting, cards view, direct TDS PDF download + fallback,
   cross-tab search, quick-view drawer, side-by-side compare & RFQ tray) */
(function () {
  'use strict';

  var finder = document.querySelector('[data-grade-finder]');
  var specCatalogs = Array.prototype.slice.call(document.querySelectorAll('[data-spec-catalog]'));
  if (!finder && !specCatalogs.length) return;

  var esc = function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  var slugify = function (str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };

  /* RFC-4180 CSV parser that also accepts tab-separated lines pasted from Excel */
  var parseCsvLines = function (raw) {
    var rows = [];
    String(raw || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed || trimmed.charAt(0) === '#') return;
      if (line.indexOf('\t') !== -1 && line.indexOf('"') === -1) {
        rows.push(line.split('\t').map(function (c) { return c.trim(); }));
        return;
      }
      var cells = [], cur = '', inQ = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line.charAt(i);
        if (inQ) {
          if (ch === '"' && line.charAt(i + 1) === '"') { cur += '"'; i++; }
          else if (ch === '"') { inQ = false; }
          else { cur += ch; }
        } else {
          if (ch === '"') { inQ = true; }
          else if (ch === ',') { cells.push(cur.trim()); cur = ''; }
          else { cur += ch; }
        }
      }
      cells.push(cur.trim());
      rows.push(cells);
    });
    var header = rows.length && /^(grade|polymer)$/i.test(rows[0][0] || '') ? rows.shift() : null;
    var polymerFirst = !header || /^polymer$/i.test(header[0] || '');
    return { rows: rows, polymerFirst: polymerFirst };
  };

  var PRODUCER_FULL = {
    'formosa plastics': 'Formosa Plastics Corporation (FPC)',
    'formosa chemicals & fibre': 'Formosa Chemicals & Fibre Corporation (FCFC)',
    'taisox': 'Formosa Plastics Corporation — Taisox (FPC)',
    'yungsox': 'Formosa Plastics Corporation — Yungsox (FPC)',
    'tairipro': 'Formosa Chemicals & Fibre — Tairipro (FCFC)',
    'tairirex': 'Formosa Chemicals & Fibre — Tairirex (FCFC)',
    'marlex': 'Chevron Phillips Chemical (Marlex)',
    'sabic': 'SABIC (Saudi Basic Industries Corporation)',
    'tasnee': 'Tasnee (National Industrialization Company)',
    'zpc': 'Zhejiang Petroleum & Chemical (ZPC / Rongsheng)',
    'sinopec': 'Sinopec (China Petroleum & Chemical Corp.)',
    'hengli': 'Hengli Petrochemical Co., Ltd.',
    'shenhua': 'CHN Energy / Shenhua Chemical',
    'jinneng': 'Jinneng Science & Technology',
    'oriental': 'Oriental Energy',
    'dongguan grand (dgr)': 'Dongguan Grand Resource (DGR)',
    'dongguan grand': 'Dongguan Grand Resource (DGR)',
    'dgr': 'Dongguan Grand Resource (DGR)',
    'basf': 'BASF SE',
    'exxon': 'ExxonMobil Chemical',
    'gon': 'Qingdao Gon Technology (GON)'
  };

  var FAMILY_MAP = [
    { match: /pp\s*homo/i, key: 'pp-homo', label: 'PP homopolymer', desc: 'Stiff, clear and easy to process for yarn, non-wovens, film and injection parts.' },
    { match: /pp\s*(block|impact|random|copo)/i, key: 'pp-copo', label: 'PP copolymer', desc: 'Impact copolymers for toughness and random copolymers for clarity, including medical grades.' },
    { match: /^hdpe$/i, key: 'hdpe', label: 'High-density polyethylene (HDPE)', desc: 'For film, blow-moulded bottles and drums, yarn, injection parts and pressure pipe.' },
    { match: /^ldpe$/i, key: 'ldpe', label: 'Low-density polyethylene (LDPE)', desc: 'Soft, clear film grades for flexible packaging and extrusion lamination.' },
    { match: /^m?lldpe$/i, key: 'lldpe', label: 'Linear low-density PE (LLDPE)', desc: 'Tough film grades plus high-flow injection moulding and rotomoulding resins.' },
    { match: /^eva$/i, key: 'eva', label: 'Ethylene vinyl acetate (EVA)', desc: 'Flexible EVA resins across 18%–28% VA content for footwear foam, adhesives and soft applications.' },
    { match: /^(abs|gpps|hips|san)$/i, key: 'styrenics', label: 'Styrenics (ABS · GPPS · HIPS)', desc: 'Engineering and general-purpose styrenics for appliance housings, electronics, packaging and consumer goods.' },
    { match: /^pc$/i, key: 'pc', label: 'Polycarbonate (PC)', desc: 'High-impact transparent polycarbonate resins for optical, electrical, automotive and industrial parts.' }
  ];

  var resolveFamily = function (polymer) {
    for (var i = 0; i < FAMILY_MAP.length; i++) {
      if (FAMILY_MAP[i].match.test(polymer)) return FAMILY_MAP[i];
    }
    return { key: slugify(polymer) || 'other', label: polymer || 'Other polymer', desc: 'Commercial ' + polymer + ' grade supplied via URMS global network.' };
  };

  var APP_MAP = [
    { match: /blow/i, key: 'blow', label: 'Blow moulding' },
    { match: /non[\s-]*woven/i, key: 'non-woven', label: 'Non-woven' },
    { match: /medical/i, key: 'medical', label: 'Medical' },
    { match: /injection/i, key: 'injection', label: 'Injection moulding' },
    { match: /roto/i, key: 'roto', label: 'Rotomoulding' },
    { match: /lamination/i, key: 'lamination', label: 'Lamination' },
    { match: /raffia|woven/i, key: 'raffia', label: 'Raffia & woven sacks' },
    { match: /yarn|monofilament/i, key: 'yarn', label: 'Yarn' },
    { match: /fiber|fibre/i, key: 'fiber', label: 'Fiber' },
    { match: /pipe|cable/i, key: 'pipe', label: 'Pipe' },
    { match: /foam|hot-melt/i, key: 'foam', label: 'Foam & hot-melt' },
    { match: /film/i, key: 'film', label: 'Film' }
  ];

  var resolveApp = function (appText) {
    for (var i = 0; i < APP_MAP.length; i++) {
      if (APP_MAP[i].match.test(appText)) return APP_MAP[i];
    }
    return { key: slugify(appText) || 'general', label: appText || 'General' };
  };

  var normalizeTds = function (raw) {
    var val = String(raw || '').trim();
    if (!val) return '';
    if (/^(https?:\/\/|\/|tds\/)/i.test(val)) return val;
    return 'tds/' + val;
  };

  var SECTOR_META = {
    Plastics: {
      scale: '25 kg bags · 20\' or 40\' FCL container loads',
      docs: 'Producer TDS (downloadable where listed), Safety Data Sheet (SDS) and other documents upon request'
    },
    Textiles: {
      scale: 'Compressed bales · Palletized cartons · 20\' & 40\'HC FCL container loads',
      docs: 'Mill specification sheet, shade/denier QA & GRS chain-of-custody (on recycled grades)'
    },
    Composites: {
      scale: 'Bobbins, rolls, drums & IBCs · Air freight, reefer & FCL sea shipments',
      docs: 'Technical qualification data sheet, tensile/resin COA & cold-chain tracking where required'
    },
    Metal: {
      scale: 'Bundles, coils & ingots · FCL container loads to structured contract volumes',
      docs: 'Assay / chemical composition certificate, mill test report & independent port survey'
    },
    Petrochemicals: {
      scale: 'ISO tanks, flexitanks & drums · Parcel tankers to full cargo lots',
      docs: 'Certificate of analysis (COA), Safety Data Sheet (SDS) & independent cargo inspection'
    },
    Energy: {
      scale: 'Bulk carriers, tankers & LNG carriers · Spot cargoes to long-term supply contracts',
      docs: 'Quality and quantity certificates, origin documents & independent inspection'
    }
  };

  var ITEMS = [];
  var ITEM_MAP = {};
  var registerItem = function (item) {
    ITEMS.push(item);
    ITEM_MAP[item.id] = item;
  };

  /* 1. Build Plastics grade rows directly from js/plastics-data.js CSV */
  var plasticRows = [];
  var polymerOrder = [];
  /* 2026-12-11: brand logos shown on the grade finder rows (img/brands) */
  var BRAND_LOGOS = {
    'sinopec': 'sinopec-en.png', 'hengli': 'hengli-official.png', 'shenhua': 'chn-energy.png',
    'jinneng': 'jinneng.png', 'oriental': 'oriental-energy.png', 'dongguan grand (dgr)': 'dgr.png',
    'dongguan grand': 'dgr.png', 'dgr': 'dgr.png', 'yungsox': 'fpc-tw.png', 'taisox': 'fpc-tw.png',
    'formosa plastics': 'fpc-tw.png', 'tairipro': 'fcfc-stacked.png', 'tairirex': 'fcfc-stacked.png',
    'formosa chemicals & fibre': 'fcfc-stacked.png', 'zpc': 'rongsheng-zpc.png', 'marlex': 'cpchem.png',
    'basf': 'basf.svg', 'sabic': 'sabic.svg', 'tasnee': 'tasnee.svg', 'exxon': 'exxonmobil.svg',
    'exxonmobil': 'exxonmobil.svg', 'gon': 'gon-official.png', 'qapco': 'qapco-2025.png'
  };
  var mfiBandOf = function (mfi) {
    if (!mfi) return '';
    if (mfi.indexOf('%') !== -1) return 'va';
    var n = parseFloat(String(mfi).replace(',', '.'));
    if (isNaN(n)) return '';
    if (n < 1) return 'low';
    if (n <= 10) return 'mid';
    if (n <= 30) return 'high';
    return 'vhigh';
  };
  var familyMeta = {}, familyOrder = [];
  var producerSet = {};
  var originSet = {};
  var appMeta = {}, appOrder = [];

  if (finder) {
    var tbodyEl = finder.querySelector('#grade-list');
    var parsedObj = parseCsvLines(window.URMS_PLASTICS_CSV || '');
    var parsed = parsedObj.rows;
    var polymerFirst = parsedObj.polymerFirst;

    parsed.forEach(function (cols, idx) {
      var polymer = ((polymerFirst ? cols[0] : cols[2]) || '').trim();
      var code = ((polymerFirst ? cols[1] : cols[0]) || '').trim();
      if (!code) return;
      var producerDisplay = ((polymerFirst ? cols[2] : cols[1]) || '').trim();
      var origin = (cols[3] || '').trim();
      var mfi = (cols[4] || '').trim();
      var appText = (cols[5] || '').trim();
      var tdsHref = normalizeTds(cols[6] || '');

      var producerFull = PRODUCER_FULL[producerDisplay.toLowerCase()] || producerDisplay;
      var isFormosa = /formosa|taisox|yungsox|tairipro|tairirex/i.test(producerDisplay);
      var fam = resolveFamily(polymer);
      var appInfo = resolveApp(appText);
      var id = 'plas-' + idx + '-' + slugify(code);

      if (!familyMeta[fam.key]) {
        familyMeta[fam.key] = { key: fam.key, label: fam.label, count: 0 };
        familyOrder.push(fam.key);
      }
      familyMeta[fam.key].count++;
      if (polymer && polymerOrder.indexOf(polymer) === -1) polymerOrder.push(polymer);
      if (producerDisplay) producerSet[producerDisplay] = true;
      if (origin) originSet[origin] = true;
      if (!appMeta[appInfo.key]) {
        appMeta[appInfo.key] = appInfo.label;
        appOrder.push(appInfo.key);
      }

      var complianceNote = [];
      if (isFormosa) complianceNote.push('Authorized Formosa Group distributor supply');
      if (appInfo.key === 'medical') complianceNote.push('Specialized medical grade (ISO 10993 / ISO 13485 discipline)');
      if (!complianceNote.length) complianceNote.push('Sourced directly from vetted global producer');

      var searchHay = [polymer, fam.label, code, producerDisplay, producerFull, origin, mfi, appText, appInfo.label].join(' ').toLowerCase();

      var logoFile = BRAND_LOGOS[producerDisplay.toLowerCase()];
      var isVa = mfi.indexOf('%') !== -1;
      var tr = document.createElement('li');
      tr.className = 'gf-item';
      tr.setAttribute('data-item-id', id);
      tr.innerHTML = [
        '<span class="gf-logo">' + (logoFile ? '<img src="img/brands/' + logoFile + '" alt="' + esc(producerDisplay) + '" loading="lazy" />' : '<span>' + esc(producerDisplay) + '</span>') + '</span>',
        '<div class="gf-name">',
        '  <span class="gf-poly">' + esc(polymer) + '</span>',
        '  <div class="gf-code"><button type="button" class="grade-trigger" data-open-spec="' + id + '">' + esc(code) + '</button><span class="gf-brand" title="' + esc(producerFull) + '">' + esc(producerDisplay) + '</span></div>',
        '  <div class="gf-tags"><span>' + esc(appText) + '</span>' + (origin ? '<span>' + esc(origin) + '</span>' : '') + (tdsHref ? '<span>TDS available</span>' : '') + '</div>',
        '</div>',
        '<div class="gf-mfi"><span class="num">' + (mfi ? esc(mfi) : '&mdash;') + '</span><span class="gf-mfi-k">' + (isVa ? 'VA content' : 'MFI g/10 min') + '</span></div>',
        '<div class="g-act"></div>'
      ].join('');

      if (tbodyEl) tbodyEl.appendChild(tr);
      plasticRows.push(tr);

      var mfiNum = parseFloat(String(mfi).replace(',', '.'));
      var mfiLabelShort = mfi ? (mfi.indexOf('%') !== -1 ? 'VA ' + mfi : 'MFI ' + mfi) : '';
      registerItem({
        id: id,
        kind: 'plastics',
        sector: 'Plastics',
        title: code,
        rfqLabel: producerDisplay + ' ' + code + ' (' + polymer + (origin ? ', ' + origin : '') + (mfiLabelShort ? ', ' + mfiLabelShort : '') + ')',
        producerShort: producerDisplay,
        producerDisplay: producerDisplay,
        producerFull: producerFull,
        family: fam.key,
        polymer: polymer,
        formOrPolymer: polymer,
        origin: origin,
        mfi: mfi,
        mfiNum: isNaN(mfiNum) ? null : mfiNum,
        mfiBand: mfiBandOf(mfi),
        searchHay: searchHay,
        appKey: appInfo.key,
        application: appText,
        tdsHref: tdsHref,
        hasTdsFile: !!tdsHref,
        description: fam.desc,
        compliance: complianceNote.join(' · '),
        scale: SECTOR_META.Plastics.scale,
        docs: tdsHref ? 'Producer TDS (PDF ready for direct download), Safety Data Sheet (SDS) and other documents upon request' : SECTOR_META.Plastics.docs,
        tr: tr,
        order: idx
      });
    });

    /* Auto-populate dynamic counts & filter dropdowns from CSV */
    var totalGrades = plasticRows.length;
    var producerNames = Object.keys(producerSet).sort(function (a, b) {
      var af = /formosa|taisox|yungsox|tairipro|tairirex/i.test(a) ? 0 : 1;
      var bf = /formosa|taisox|yungsox|tairipro|tairirex/i.test(b) ? 0 : 1;
      if (af !== bf) return af - bf;
      return a.localeCompare(b);
    });
    var originNames = Object.keys(originSet).sort(function (a, b) { return a.localeCompare(b); });

    var setText = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
    setText('metric-grades', totalGrades);
    setText('metric-producers', producerNames.length);
    setText('metric-families', familyOrder.length);

    var moreBtnEl = finder.querySelector('.finder-more button');
    if (moreBtnEl) moreBtnEl.textContent = 'Show all ' + totalGrades + ' grades';
  }

  /* 2. Harvest Textiles, Composites & Metal spec rows */
  specCatalogs.forEach(function (wrap) {
    var sector = wrap.getAttribute('data-spec-catalog') || 'Products';
    var rows = Array.prototype.slice.call(wrap.querySelectorAll('.spec-table tbody tr'));
    var searchInput = wrap.querySelector('[data-spec-search]');
    var countEl = wrap.querySelector('[data-spec-count]');
    var meta = SECTOR_META[sector] || SECTOR_META.Plastics;

    rows.forEach(function (tr, idx) {
      var nameEl = tr.querySelector('.s-name');
      var formCell = tr.querySelector('td[data-label="Form"]');
      var useCell = tr.querySelector('td[data-label="Used for"]');
      var name = nameEl ? nameEl.textContent.trim() : '';
      var formText = formCell ? formCell.textContent.trim() : '';
      var useText = useCell ? useCell.textContent.trim() : '';
      var id = sector.toLowerCase() + '-' + idx + '-' + slugify(name);

      var complianceNote = 'Certified global producer sourcing · Coordinated by URMS 24/7 desk';
      if (sector === 'Textiles' && /recycled|esg/i.test(name + ' ' + formText + ' ' + useText)) {
        complianceNote = 'GRS (Global Recycled Standard) chain-of-custody traceability available';
      } else if (sector === 'Composites') {
        complianceNote = 'Technical specification evaluation and process qualification by URMS team';
      } else if (sector === 'Metal') {
        complianceNote = 'Sourced from established smelters and traders matched to specification';
      } else if (sector === 'Petrochemicals') {
        complianceNote = 'Sourced from refineries and cracking operations across Asia, the Middle East and Europe';
      } else if (sector === 'Energy') {
        complianceNote = 'Multi-origin procurement with spot and long-term contract options';
      }

      var item = {
        id: id,
        kind: 'spec',
        sector: sector,
        title: name,
        rfqLabel: name + ' (' + sector + ')',
        producerShort: 'Certified producers',
        producerDisplay: 'URMS Global Network',
        producerFull: 'Certified international producers across Asia, Middle East, Europe & Americas',
        family: '',
        polymer: formText,
        formOrPolymer: formText,
        origin: '',
        mfi: '',
        mfiNum: null,
        appKey: '',
        application: useText,
        tdsHref: '',
        hasTdsFile: false,
        description: name + ' supplied in ' + formText.toLowerCase() + ' form for ' + useText.toLowerCase() + '. Tailored specifications, trial lots and commercial schedules available on request.',
        compliance: complianceNote,
        scale: meta.scale,
        docs: meta.docs,
        tr: tr,
        order: idx
      };

      tr.setAttribute('data-item-id', id);
      tr.setAttribute('data-spec-hay', (name + ' ' + formText + ' ' + useText + ' ' + sector).toLowerCase());
      if (nameEl) {
        nameEl.innerHTML = '<button type="button" class="grade-trigger" data-open-spec="' + id + '">' + esc(name) + '</button>';
      }
      registerItem(item);
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var terms = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        var shown = 0;
        rows.forEach(function (tr) {
          var hay = tr.getAttribute('data-spec-hay') || '';
          var ok = terms.every(function (w) { return hay.indexOf(w) !== -1; });
          tr.hidden = !ok;
          if (ok) shown++;
        });
        if (countEl) {
          countEl.textContent = shown === rows.length
            ? 'Showing all ' + rows.length + ' products'
            : 'Showing ' + shown + ' of ' + rows.length + ' products';
        }
      });
    }
  });

  /* ---- Persistent RFQ & Compare state ---- */
  var STORAGE_RFQ = 'urms-rfq-items';
  var STORAGE_CMP = 'urms-compare-items';
  var loadList = function (key) {
    try {
      var raw = sessionStorage.getItem(key);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(function (id) { return !!ITEM_MAP[id]; }) : [];
    } catch (e) { return []; }
  };
  var saveList = function (key, list) {
    try { sessionStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
  };

  var state = {
    rfq: loadList(STORAGE_RFQ),
    compare: loadList(STORAGE_CMP).slice(0, 4),
    view: 'table',
    sortKey: '',
    sortDir: 'asc',
    drawerId: null,
    compareOpen: false,
    lastFocus: null
  };

  var buildContactUrl = function (itemIds, sectorLabel, interestLabel) {
    var params = new URLSearchParams();
    params.set('interest', interestLabel || 'Product Quote / RFQ');
    if (itemIds && itemIds.length) {
      var labels = itemIds.map(function (id) { return ITEM_MAP[id] ? ITEM_MAP[id].rfqLabel : id; });
      params.set('rfq', labels.join(' | '));
    }
    if (sectorLabel) params.set('sector', sectorLabel);
    return 'contact.html?' + params.toString();
  };

  var buildTdsLinkHtml = function (item, extraClass, labelWithFile, labelFallback) {
    var cls = extraClass || 'btn-row-spec btn-row-tds';
    if (item.hasTdsFile) {
      return '<a class="' + cls + ' has-file" href="' + esc(item.tdsHref) + '" target="_blank" rel="noopener" title="Download watermarked TDS (PDF)">' + (labelWithFile || 'TDS &#8595;') + '</a>';
    }
    return '<a class="' + cls + '" href="' + esc(buildContactUrl([item.id], item.sector, 'TDS / COA / Sample Request')) + '" title="Request Technical Data Sheet (TDS)">' + (labelFallback || 'TDS') + '</a>';
  };

  var buildBatchMailto = function (itemIds) {
    var labels = itemIds.map(function (id) { return ITEM_MAP[id] ? ('- ' + ITEM_MAP[id].rfqLabel) : ''; }).filter(Boolean);
    var body = [
      'Hello URMS,',
      '',
      'Please send your offer and Technical Data Sheets (TDS) for the following catalog items:',
      labels.join('\n'),
      '',
      'Estimated quantity / packaging:',
      'Destination port / Incoterms:',
      'Target delivery schedule:'
    ].join('\n');
    return 'mailto:marketing@urms.com?subject=' + encodeURIComponent('Product RFQ (' + labels.length + ' items)') +
      '&body=' + encodeURIComponent(body);
  };

  /* Render row action buttons: TDS on Plastics polymers, Specs on Textiles/Composites/Metal */
  var syncRowActions = function () {
    ITEMS.forEach(function (item) {
      var actCell = item.tr.querySelector('.g-act');
      if (!actCell) return;
      var inRfq = state.rfq.indexOf(item.id) !== -1;
      var inCmp = state.compare.indexOf(item.id) !== -1;
      item.tr.classList.toggle('in-rfq', inRfq);
      item.tr.classList.toggle('is-cmp', inCmp);
      if (item.kind === 'plastics') {
        actCell.innerHTML = [
          '<label class="gf-cmp" title="Select up to 4 grades to compare side by side">',
          '  <input type="checkbox" data-toggle-compare="' + item.id + '"' + (inCmp ? ' checked' : '') + ' />',
          '  <span class="gf-box" aria-hidden="true"></span><span>Compare</span>',
          '</label>',
          buildTdsLinkHtml(item, 'gf-btn gf-tds', 'TDS &#8595;', 'Request TDS'),
          '<button type="button" class="gf-btn gf-rfq' + (inRfq ? ' is-added' : '') + '" data-toggle-rfq="' + item.id + '" aria-pressed="' + inRfq + '">' + (inRfq ? '&#10003; In quote' : '+ Quote') + '</button>'
        ].join('');
        return;
      }
      var midAction = '<button type="button" class="btn-row-spec" data-open-spec="' + item.id + '">Specs</button>';
      actCell.innerHTML = [
        '<div class="row-b2b-actions">',
        '  <label class="cmp-check' + (inCmp ? ' is-checked' : '') + '" title="Select to compare side by side">',
        '    <input type="checkbox" data-toggle-compare="' + item.id + '"' + (inCmp ? ' checked' : '') + ' />',
        '    <span>Cmp</span>',
        '  </label>',
        '  ' + midAction,
        '  <button type="button" class="btn-row-rfq' + (inRfq ? ' is-added' : '') + '" data-toggle-rfq="' + item.id + '" aria-pressed="' + inRfq + '">' + (inRfq ? '&#10003; Quote' : '+ Quote') + '</button>',
        '</div>'
      ].join('');
    });
  };

  /* ---- Overlays & Sticky Tray ---- */
  var drawerOverlay = document.getElementById('prod-drawer-overlay');
  var drawerContent = document.getElementById('prod-drawer-content');
  var compareOverlay = document.getElementById('prod-compare-overlay');
  var compareContent = document.getElementById('prod-compare-content');
  var tray = document.getElementById('prod-rfq-tray');
  var traySummary = document.getElementById('prod-tray-summary');
  var trayActions = document.getElementById('prod-tray-actions');
  var tabRfqShortcut = document.getElementById('tab-rfq-shortcut');
  var tabRfqCount = document.getElementById('tab-rfq-count');

  var renderTray = function () {
    if (tabRfqShortcut && tabRfqCount) {
      tabRfqShortcut.hidden = state.rfq.length === 0;
      tabRfqCount.textContent = String(state.rfq.length);
      if (state.rfq.length > 0) tabRfqShortcut.setAttribute('href', buildContactUrl(state.rfq));
    }
    if (!tray || !traySummary || !trayActions) return;
    var hasAny = state.rfq.length > 0 || state.compare.length > 0;
    tray.classList.toggle('is-visible', hasAny);
    tray.setAttribute('aria-hidden', String(!hasAny));
    document.body.classList.toggle('has-catalog-tray', hasAny);
    if (!hasAny) return;

    /* 2026-12-11: compare slots on the left, quote list on the right */
    var nCmp = state.compare.length, nRfq = state.rfq.length, ready = nCmp >= 2;
    var slots = '';
    for (var si = 0; si < 4; si++) {
      var sit = ITEM_MAP[state.compare[si]];
      slots += sit
        ? '<span class="tray-slot is-filled"><b>' + esc(sit.title) + '</b><small>' + esc(sit.kind === 'plastics' ? sit.producerShort : sit.sector) + '</small>' +
          '<button type="button" data-remove-compare="' + sit.id + '" aria-label="Remove ' + esc(sit.title) + ' from compare">&times;</button></span>'
        : '<span class="tray-slot" aria-hidden="true">Add grade</span>';
    }
    traySummary.innerHTML = '<span class="tray-label">Compare <em>' + nCmp + '/4</em></span>' +
      '<div class="tray-slots">' + slots + '</div>' +
      '<button type="button" class="tray-btn" data-open-compare' + (ready ? '' : ' disabled title="Select at least 2 items to compare"') + '>Compare</button>' +
      (nCmp ? '<button type="button" class="tray-clear" data-clear-compare>Clear</button>' : '');
    trayActions.innerHTML = '<span class="tray-label">Quote list <em>' + nRfq + '</em></span>' +
      (nRfq
        ? '<button type="button" class="tray-clear" data-clear-rfq>Clear</button>' +
          '<a class="tray-mail" href="' + esc(buildBatchMailto(state.rfq)) + '">Email</a>' +
          '<a class="btn-orange tray-quote" href="' + esc(buildContactUrl(state.rfq)) + '">Request quote &rarr;</a>'
        : '<span class="btn-orange tray-quote is-disabled" aria-disabled="true">Request quote &rarr;</span>');
  };

  var renderDrawer = function (shouldFocus) {
    if (!drawerOverlay || !drawerContent) return;
    var it = state.drawerId ? ITEM_MAP[state.drawerId] : null;
    if (!it) {
      drawerOverlay.classList.remove('is-open');
      drawerOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = state.compareOpen ? 'hidden' : '';
      return;
    }

    var inRfq = state.rfq.indexOf(it.id) !== -1;
    var inCmp = state.compare.indexOf(it.id) !== -1;

    var extraRows = '';
    if (it.kind === 'plastics') {
      var mfiDt = (it.mfi && it.mfi.indexOf('%') !== -1) ? 'VA Content' : 'MFI (g/10 min)';
      extraRows =
        '<div class="spec-dl-row"><dt>Origin</dt><dd>' + (it.origin ? esc(it.origin) : 'Available on confirmation') + '</dd></div>' +
        '<div class="spec-dl-row"><dt>' + mfiDt + '</dt><dd>' + (it.mfi ? esc(it.mfi) : 'See TDS') + '</dd></div>';
    }

    var primaryBtn = it.kind === 'plastics'
      ? (it.hasTdsFile
          ? '<a class="btn-orange" href="' + esc(it.tdsHref) + '" target="_blank" rel="noopener">Download TDS (PDF) &#8595;</a>'
          : '<a class="btn-orange" href="' + esc(buildContactUrl([it.id], it.sector, 'TDS / COA / Sample Request')) + '">Request TDS &amp; quote &rarr;</a>')
      : '<a class="btn-orange" href="' + esc(buildContactUrl([it.id], it.sector, 'Product Quote / RFQ')) + '">Request quote &rarr;</a>';

    drawerContent.innerHTML = [
      '<div class="drawer-head">',
      '  <div class="drawer-head-meta">',
      '    <span class="drawer-code">' + esc(it.sector) + '</span>',
      '    <span class="drawer-sector">' + esc(it.formOrPolymer) + '</span>',
      '  </div>',
      '  <button type="button" class="drawer-close" data-close-drawer aria-label="Close specifications">&times;</button>',
      '</div>',
      '<div class="drawer-body">',
      '  <h2 class="drawer-title" id="prod-drawer-title">' + esc(it.title) + '</h2>',
      '  <div class="drawer-subtitle">' + esc(it.producerFull) + '</div>',
      '  <p class="drawer-desc">' + esc(it.description) + '</p>',
      '  <dl class="spec-dl">',
      '    <div class="spec-dl-row"><dt>' + (it.kind === 'plastics' ? 'Polymer' : 'Form') + '</dt><dd>' + esc(it.formOrPolymer) + '</dd></div>',
      '    <div class="spec-dl-row"><dt>Producer / Source</dt><dd>' + esc(it.producerFull) + '</dd></div>',
      extraRows,
      '    <div class="spec-dl-row"><dt>Primary Uses</dt><dd>' + esc(it.application) + '</dd></div>',
      '    <div class="spec-dl-row"><dt>Supply Discipline</dt><dd>' + esc(it.compliance) + '</dd></div>',
      '    <div class="spec-dl-row"><dt>Commercial Scale</dt><dd>' + esc(it.scale) + '</dd></div>',
      '    <div class="spec-dl-row"><dt>Documentation</dt><dd>' + esc(it.docs) + '</dd></div>',
      '  </dl>',
      '</div>',
      '<div class="drawer-foot">',
      '  <button type="button" class="btn-outline" data-toggle-compare-btn="' + it.id + '">' + (inCmp ? '&#10003; Comparing' : 'Compare') + '</button>',
      '  <button type="button" class="btn-outline" data-toggle-rfq="' + it.id + '">' + (inRfq ? '&#10003; In quote list' : '+ Add to quote') + '</button>',
      '  ' + primaryBtn,
      '</div>'
    ].join('');

    drawerOverlay.classList.add('is-open');
    drawerOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (shouldFocus) {
      var closeBtn = drawerContent.querySelector('[data-close-drawer]');
      if (closeBtn) closeBtn.focus();
    }
  };

  var renderCompareModal = function (shouldFocus) {
    if (!compareOverlay || !compareContent) return;
    if (!state.compareOpen || state.compare.length < 2) {
      state.compareOpen = false;
      compareOverlay.classList.remove('is-open');
      compareOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = state.drawerId ? 'hidden' : '';
      return;
    }

    var list = state.compare.map(function (id) { return ITEM_MAP[id]; }).filter(Boolean);
    var cols = list.map(function (it) {
      return [
        '<th class="compare-col-head">',
        '  <div class="compare-col-top">',
        '    <span class="label">' + esc(it.sector) + '</span>',
        '    <button type="button" class="compare-remove" data-remove-compare="' + it.id + '">Remove</button>',
        '  </div>',
        '  <div class="compare-col-title">' + esc(it.title) + '</div>',
        '</th>'
      ].join('');
    }).join('');

    var row = function (label, fn) {
      return '<tr><th class="compare-row-label" scope="row">' + label + '</th>' +
        list.map(function (it) { return '<td>' + fn(it) + '</td>'; }).join('') + '</tr>';
    };

    var hasPlastics = list.some(function (it) { return it.kind === 'plastics'; });

    compareContent.innerHTML = [
      '<div class="drawer-head">',
      '  <div class="drawer-head-meta">',
      '    <span class="drawer-code">Compare</span>',
      '    <span class="drawer-sector">' + list.length + ' items selected (max 4)</span>',
      '  </div>',
      '  <div class="drawer-head-actions">',
      '    <button type="button" class="compare-remove" data-clear-compare>Clear all</button>',
      '    <button type="button" class="drawer-close" data-close-compare aria-label="Close comparison">&times;</button>',
      '  </div>',
      '</div>',
      '<div class="compare-body">',
      '  <table class="compare-table">',
      '    <thead><tr><th class="compare-row-label">Attribute</th>' + cols + '</tr></thead>',
      '    <tbody>',
      row('Producer / Source', function (it) { return esc(it.producerFull); }),
      row('Polymer / Form', function (it) { return esc(it.formOrPolymer); }),
      (hasPlastics ? row('Origin', function (it) { return it.origin ? esc(it.origin) : '&mdash;'; }) : ''),
      (hasPlastics ? row('MFI (g/10 min)', function (it) { return it.mfi ? esc(it.mfi) : '&mdash;'; }) : ''),
      row('Applications', function (it) { return esc(it.application); }),
      row('Supply Discipline', function (it) { return esc(it.compliance); }),
      row('Commercial Scale', function (it) { return esc(it.scale); }),
      row('Action', function (it) {
        var inRfq = state.rfq.indexOf(it.id) !== -1;
        var secondBtn = it.kind === 'plastics'
          ? buildTdsLinkHtml(it, 'btn-row-spec btn-row-tds', 'Download TDS &#8595;', 'Request TDS &rarr;')
          : '<a class="btn-row-spec" href="' + esc(buildContactUrl([it.id], it.sector, 'Product Quote / RFQ')) + '">Direct quote &rarr;</a>';
        return '<div class="compare-col-actions">' +
          '<button type="button" class="btn-row-rfq' + (inRfq ? ' is-added' : '') + '" data-toggle-rfq="' + it.id + '">' + (inRfq ? '&#10003; In quote list' : '+ Add to quote') + '</button>' +
          secondBtn +
          '</div>';
      }),
      '    </tbody>',
      '  </table>',
      '</div>'
    ].join('');

    compareOverlay.classList.add('is-open');
    compareOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (shouldFocus) {
      var closeBtn = compareContent.querySelector('[data-close-compare]');
      if (closeBtn) closeBtn.focus();
    }
  };

  /* ---- Plastics Grade Finder: filter sidebar + grade list (2026-12-11) ----
     Tick-box facets (OR inside a group, AND across groups) with live counts,
     search, sort, removable filter chips and a mobile slide-in filter panel. */
  var applyFinder = function () {};
  if (finder) {
    var listEl = finder.querySelector('#grade-list');
    var search = finder.querySelector('#grade-search');
    var sortSel = finder.querySelector('#grade-sort');
    var facetsEl = finder.querySelector('#gf-facets');
    var rail = finder.querySelector('#gf-rail');
    var railToggle = finder.querySelector('.gf-filter-toggle');
    var railBadge = finder.querySelector('.gf-filter-n');
    var railDone = finder.querySelector('.gf-rail-done');
    var railClose = finder.querySelector('.gf-rail-close');
    var activeChipsWrap = finder.querySelector('#active-filter-chips');
    var count = finder.querySelector('.finder-count');
    var empty = finder.querySelector('.finder-empty');
    var more = finder.querySelector('.finder-more');
    var LIMIT = 12, expanded = false;
    var plasticItems = ITEMS.filter(function (it) { return it.kind === 'plastics'; });
    var orderedItems = plasticItems.slice();
    var total = plasticItems.length;

    var MFI_BANDS = [
      { value: 'low', label: 'Under 1', chip: 'MFI under 1' },
      { value: 'mid', label: '1 to 10', chip: 'MFI 1 to 10' },
      { value: 'high', label: '10 to 30', chip: 'MFI 10 to 30' },
      { value: 'vhigh', label: 'Over 30', chip: 'MFI over 30' },
      { value: 'va', label: 'EVA (VA %)', chip: 'EVA (VA %)' }
    ];
    var GROUPS = [
      { key: 'polymer', title: 'Polymer', field: 'polymer', options: polymerOrder.map(function (v) { return { value: v, label: v }; }) },
      { key: 'app', title: 'Application', field: 'appKey', options: appOrder.map(function (k) { return { value: k, label: appMeta[k] }; }) },
      { key: 'mfi', title: 'Melt flow (g/10 min)', field: 'mfiBand', options: MFI_BANDS.filter(function (b) {
        return plasticItems.some(function (it) { return it.mfiBand === b.value; });
      }) },
      { key: 'producer', title: 'Brand', field: 'producerDisplay', limit: 6, options: producerNames.map(function (v) { return { value: v, label: v }; }) },
      { key: 'origin', title: 'Origin', field: 'origin', options: originNames.map(function (v) { return { value: v, label: v }; }) }
    ];
    var GROUP_MAP = {};
    GROUPS.forEach(function (G) { GROUP_MAP[G.key] = G; });
    var sel = { polymer: [], app: [], mfi: [], producer: [], origin: [] };

    var terms = function () { return search.value.trim().toLowerCase().split(/\s+/).filter(Boolean); };
    var matches = function (it, skipKey, q) {
      if (q.length && !q.every(function (w) { return it.searchHay.indexOf(w) !== -1; })) return false;
      for (var g = 0; g < GROUPS.length; g++) {
        var G = GROUPS[g];
        if (G.key === skipKey) continue;
        if (sel[G.key].length && sel[G.key].indexOf(it[G.field]) === -1) return false;
      }
      return true;
    };
    var facetCount = function () {
      return GROUPS.reduce(function (n, G) { return n + sel[G.key].length; }, 0);
    };

    /* Build the facet groups once; later renders only update counts and ticks */
    facetsEl.innerHTML = GROUPS.map(function (G) {
      var opts = G.options.map(function (o, i) {
        var extra = G.limit && i >= G.limit;
        return '<label class="gf-opt' + (extra ? ' is-extra' : '') + '">' +
          '<input type="checkbox" data-facet="' + G.key + '" value="' + esc(o.value) + '" />' +
          '<span class="gf-box" aria-hidden="true"></span>' +
          '<span class="gf-lbl">' + esc(o.label) + '</span>' +
          '<span class="gf-n" data-facet-n></span></label>';
      }).join('');
      var moreBtn = G.limit && G.options.length > G.limit
        ? '<button type="button" class="gf-more" data-facet-more aria-expanded="false">Show all ' + G.options.length + '</button>' : '';
      return '<div class="gf-group" data-group="' + G.key + '">' +
        '<button type="button" class="gf-group-head" aria-expanded="true" id="gf-h-' + G.key + '" aria-controls="gf-b-' + G.key + '">' + esc(G.title) + '</button>' +
        '<div class="gf-group-body" id="gf-b-' + G.key + '" role="group" aria-labelledby="gf-h-' + G.key + '">' + opts + moreBtn + '</div></div>';
    }).join('');
    var facetInputs = Array.prototype.slice.call(facetsEl.querySelectorAll('input[data-facet]'));

    var updateFacets = function (q) {
      facetInputs.forEach(function (input) {
        var G = GROUP_MAP[input.getAttribute('data-facet')];
        var on = sel[G.key].indexOf(input.value) !== -1;
        var n = 0;
        plasticItems.forEach(function (it) { if (it[G.field] === input.value && matches(it, G.key, q)) n++; });
        input.checked = on;
        var lab = input.parentNode;
        lab.classList.toggle('is-zero', !n && !on);
        lab.classList.toggle('is-on', on);
        lab.querySelector('[data-facet-n]').textContent = String(n);
      });
    };

    var chipLabel = function (key, value) {
      var G = GROUP_MAP[key];
      for (var i = 0; i < G.options.length; i++) {
        if (G.options[i].value === value) return G.options[i].chip || G.options[i].label;
      }
      return value;
    };
    var renderActiveChips = function () {
      var list = [];
      GROUPS.forEach(function (G) {
        sel[G.key].forEach(function (v) { list.push({ k: G.key, v: v, t: chipLabel(G.key, v) }); });
      });
      var qText = search.value.trim();
      if (qText) list.push({ k: 'search', v: '', t: '“' + qText + '”' });
      if (!list.length) {
        activeChipsWrap.hidden = true;
        activeChipsWrap.innerHTML = '';
        return;
      }
      activeChipsWrap.hidden = false;
      activeChipsWrap.innerHTML = list.map(function (c) {
        return '<button type="button" class="gf-chip" data-remove-filter="' + c.k + '" data-v="' + esc(c.v) + '" aria-label="Remove filter ' + esc(c.t) + '">' +
          esc(c.t) + '<span aria-hidden="true">&times;</span></button>';
      }).join('') + (list.length > 1 ? '<button type="button" class="gf-clear" data-clear-filters>Clear all</button>' : '');
    };

    var sortRows = function () {
      orderedItems = plasticItems.slice().sort(function (a, b) {
        if (!state.sortKey) return a.order - b.order;
        if (state.sortKey === 'mfi') {
          /* EVA (VA %) values are not melt flow, keep them after real MFI values */
          var av = a.mfiBand === 'va' ? null : a.mfiNum, bv = b.mfiBand === 'va' ? null : b.mfiNum;
          if (av === null && bv === null) return a.order - b.order;
          if (av === null) return 1;
          if (bv === null) return -1;
          var diff = av - bv;
          return diff === 0 ? a.order - b.order : (state.sortDir === 'desc' ? -diff : diff);
        }
        var getStr = function (it) {
          if (state.sortKey === 'code') return it.title.toLowerCase();
          if (state.sortKey === 'producer') return it.producerDisplay.toLowerCase();
          if (state.sortKey === 'origin') return it.origin.toLowerCase();
          return '';
        };
        var va = getStr(a), vb = getStr(b);
        if (!va && vb) return 1;
        if (va && !vb) return -1;
        var cmp = va.localeCompare(vb, undefined, { numeric: true });
        if (!cmp) cmp = a.order - b.order;
        return state.sortDir === 'desc' ? -cmp : cmp;
      });
      orderedItems.forEach(function (it) { listEl.appendChild(it.tr); });
      plasticRows = orderedItems.map(function (it) { return it.tr; });
      sortSel.value = state.sortKey ? state.sortKey + '|' + state.sortDir : '';
    };

    applyFinder = function () {
      var q = terms();
      var nFacets = facetCount();
      var filtered = !!(q.length || nFacets);
      var shown = 0, visible = 0;
      orderedItems.forEach(function (it) {
        var ok = matches(it, null, q);
        if (ok) shown++;
        var hide = !ok || (!filtered && !state.sortKey && !expanded && shown > LIMIT);
        it.tr.hidden = hide;
        if (!hide) visible++;
      });
      var limited = visible < shown;
      more.hidden = !limited;
      count.innerHTML = '<span class="num">' + shown + '</span> ' + (shown === 1 ? 'grade' : 'grades') +
        '<small>' + (filtered ? 'match of ' + total : (limited ? 'showing ' + visible : 'listed')) + '</small>';
      empty.hidden = shown !== 0;
      listEl.hidden = shown === 0;
      updateFacets(q);
      renderActiveChips();
      var nActive = nFacets + (q.length ? 1 : 0);
      if (railBadge) {
        railBadge.hidden = !nActive;
        railBadge.textContent = String(nActive);
      }
      if (railDone) railDone.textContent = 'Show ' + shown + ' ' + (shown === 1 ? 'grade' : 'grades');
    };

    var clearFilters = function () {
      GROUPS.forEach(function (G) { sel[G.key] = []; });
      search.value = '';
    };
    var resetAllFinder = function () {
      clearFilters();
      state.sortKey = ''; state.sortDir = 'asc';
      sortRows(); applyFinder();
    };

    /* Mobile / tablet: filters slide in from the left */
    var setRail = function (open) {
      rail.classList.toggle('is-open', open);
      document.body.classList.toggle('gf-rail-open', open);
      railToggle.setAttribute('aria-expanded', String(open));
      if (open) { var f = rail.querySelector('input, button'); if (f) f.focus(); }
      else railToggle.focus();
    };
    railToggle.addEventListener('click', function () { setRail(!rail.classList.contains('is-open')); });
    railClose.addEventListener('click', function () { setRail(false); });
    railDone.addEventListener('click', function () {
      setRail(false);
      finder.querySelector('.gf-main').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rail.classList.contains('is-open')) setRail(false);
    });

    facetsEl.addEventListener('change', function (e) {
      var input = e.target.closest('input[data-facet]');
      if (!input) return;
      var list = sel[input.getAttribute('data-facet')];
      var i = list.indexOf(input.value);
      if (input.checked && i === -1) list.push(input.value);
      if (!input.checked && i !== -1) list.splice(i, 1);
      applyFinder();
    });
    facetsEl.addEventListener('click', function (e) {
      var head = e.target.closest('.gf-group-head');
      if (head) {
        var open = head.getAttribute('aria-expanded') !== 'true';
        head.setAttribute('aria-expanded', String(open));
        head.parentNode.classList.toggle('is-collapsed', !open);
        return;
      }
      var moreBtn = e.target.closest('[data-facet-more]');
      if (moreBtn) {
        var grp = moreBtn.closest('.gf-group');
        var showing = grp.classList.toggle('show-extra');
        moreBtn.setAttribute('aria-expanded', String(showing));
        moreBtn.textContent = showing ? 'Show fewer' : 'Show all ' + grp.querySelectorAll('.gf-opt').length;
      }
    });
    activeChipsWrap.addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) { clearFilters(); applyFinder(); return; }
      var btn = e.target.closest('[data-remove-filter]');
      if (!btn) return;
      var k = btn.getAttribute('data-remove-filter');
      if (k === 'search') search.value = '';
      else {
        var i = sel[k].indexOf(btn.getAttribute('data-v'));
        if (i !== -1) sel[k].splice(i, 1);
      }
      applyFinder();
    });
    search.addEventListener('input', applyFinder);
    sortSel.addEventListener('change', function () {
      var parts = sortSel.value.split('|');
      state.sortKey = parts[0] || '';
      state.sortDir = parts[1] || 'asc';
      sortRows(); applyFinder();
    });
    more.querySelector('button').addEventListener('click', function () {
      expanded = true; applyFinder();
      var next = plasticRows[LIMIT] && plasticRows[LIMIT].querySelector('.grade-trigger');
      if (next) next.focus({ preventScroll: true });
    });
    var emptyReset = finder.querySelector('[data-empty-reset]');
    if (emptyReset) emptyReset.addEventListener('click', function () { resetAllFinder(); search.focus(); });

    /* Deep links such as products.html?polymer=hdpe&use=blow&origin=Taiwan&q=Marlex */
    var params = new URLSearchParams(window.location.search);
    /* polymer can list several, comma-separated (?polymer=hdpe,ldpe,lldpe) */
    var pfs = (params.get('polymer') || '').toLowerCase().split(',').map(function (v) { return v.trim(); }).filter(Boolean);
    if (pfs.length) {
      plasticItems.forEach(function (it) {
        if ((pfs.indexOf(it.family) !== -1 || pfs.indexOf(it.polymer.toLowerCase()) !== -1) && sel.polymer.indexOf(it.polymer) === -1) sel.polymer.push(it.polymer);
      });
    }
    var pu = params.get('use');
    if (pu && appMeta[pu]) sel.app.push(pu);
    var po = params.get('origin');
    if (po && originNames.indexOf(po) !== -1) sel.origin.push(po);
    if (params.get('q')) search.value = params.get('q');
  }

  /* ---- Global UI refresh & delegated B2B interactions ---- */
  var refreshAll = function () {
    syncRowActions();
    applyFinder();
    renderTray();
    if (state.drawerId) renderDrawer(false);
    if (state.compareOpen) renderCompareModal(false);
  };

  var toggleRfq = function (id) {
    if (!ITEM_MAP[id]) return;
    var idx = state.rfq.indexOf(id);
    if (idx === -1) state.rfq.push(id);
    else state.rfq.splice(idx, 1);
    saveList(STORAGE_RFQ, state.rfq);
    refreshAll();
  };

  var toggleCompare = function (id) {
    if (!ITEM_MAP[id]) return;
    var idx = state.compare.indexOf(id);
    if (idx !== -1) state.compare.splice(idx, 1);
    else {
      if (state.compare.length >= 4) state.compare.shift();
      state.compare.push(id);
    }
    saveList(STORAGE_CMP, state.compare);
    refreshAll();
  };

  document.addEventListener('click', function (e) {
    var openSpec = e.target.closest('[data-open-spec]');
    if (openSpec) {
      state.lastFocus = document.activeElement;
      state.drawerId = openSpec.getAttribute('data-open-spec');
      renderDrawer(true);
      return;
    }

    var rfqBtn = e.target.closest('[data-toggle-rfq]');
    if (rfqBtn) {
      toggleRfq(rfqBtn.getAttribute('data-toggle-rfq'));
      return;
    }

    var cmpBtn = e.target.closest('[data-toggle-compare-btn]');
    if (cmpBtn) {
      toggleCompare(cmpBtn.getAttribute('data-toggle-compare-btn'));
      return;
    }

    var rmCmp = e.target.closest('[data-remove-compare]');
    if (rmCmp) {
      var id = rmCmp.getAttribute('data-remove-compare');
      var i = state.compare.indexOf(id);
      if (i !== -1) {
        state.compare.splice(i, 1);
        saveList(STORAGE_CMP, state.compare);
        refreshAll();
      }
      return;
    }

    if (e.target.closest('[data-clear-rfq]')) {
      state.rfq = [];
      saveList(STORAGE_RFQ, state.rfq);
      refreshAll();
      return;
    }

    if (e.target.closest('[data-clear-compare]')) {
      state.compare = [];
      state.compareOpen = false;
      saveList(STORAGE_CMP, state.compare);
      renderCompareModal(false);
      refreshAll();
      return;
    }

    if (e.target.closest('[data-open-compare]')) {
      if (state.compare.length >= 2) {
        state.lastFocus = document.activeElement;
        state.compareOpen = true;
        renderCompareModal(true);
      }
      return;
    }

    if (e.target.closest('[data-close-drawer]') || e.target === drawerOverlay) {
      state.drawerId = null;
      renderDrawer(false);
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
      return;
    }

    if (e.target.closest('[data-close-compare]') || e.target === compareOverlay) {
      state.compareOpen = false;
      renderCompareModal(false);
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var cmpInput = e.target.closest('[data-toggle-compare]');
    if (cmpInput) toggleCompare(cmpInput.getAttribute('data-toggle-compare'));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.drawerId) {
        state.drawerId = null;
        renderDrawer(false);
        if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
      } else if (state.compareOpen) {
        state.compareOpen = false;
        renderCompareModal(false);
        if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
      }
    }
  });

  refreshAll();
})();

/* 2026-11-18: Products page tabs (Plastics, Textiles, Composites, Metal) */
(function () {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('a.product-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  if (!tabs.length || !panels.length) return;
  var bar = document.querySelector('.product-tabs');
  /* Scroll position at which the tab bar just reaches its sticky place under the menu */
  var barTop = function () {
    var before = bar.previousElementSibling;
    var natural = before ? before.getBoundingClientRect().bottom + window.scrollY : 0;
    return Math.max(0, Math.round(natural - (parseFloat(getComputedStyle(bar).top) || 0)));
  };

  var show = function (id) {
    panels.forEach(function (p) { p.classList.toggle('is-active', p.id === id); });
    tabs.forEach(function (t) {
      if (t.getAttribute('href') === '#' + id) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    /* Elements that were hidden never scrolled into view, so reveal them now */
    var active = document.getElementById(id);
    if (active) active.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
  };

  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var id = t.getAttribute('href').slice(1);
      show(id);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      /* Keep the tab bar in view without jumping back to the top of the page */
      var top = barTop();
      if (window.scrollY > top) window.scrollTo(0, top);
    });
  });

  /* Open the panel named in the address (#textiles), or the one holding the
     linked element (#grades sits inside Plastics) */
  var fromHash = function () {
    var hash = window.location.hash.slice(1);
    var target = hash && document.getElementById(hash);
    var panel = target && (target.hasAttribute('data-panel') ? target : target.closest('[data-panel]'));
    if (!panel) return;
    show(panel.id);
    var go = function () {
      if (panel === target) window.scrollTo(0, barTop());
      else target.scrollIntoView();
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();

/* 2026-12-17: Industries tags link to one product (products.html?product=naphtha#petrochemicals-products):
   bring that row to the middle of the screen and flash it */
(function () {
  'use strict';
  var want = (new URLSearchParams(window.location.search).get('product') || '').trim().toLowerCase();
  var hash = window.location.hash.slice(1);
  var scope = hash && document.getElementById(hash);
  if (!want || !scope) return;
  var row = Array.prototype.slice.call(scope.querySelectorAll('.spec-table tbody tr')).filter(function (tr) {
    var n = tr.querySelector('.s-name');
    return n && n.textContent.trim().toLowerCase() === want;
  })[0];
  if (!row) return;
  var go = function () {
    setTimeout(function () {
      row.scrollIntoView({ block: 'center' });
      row.classList.add('is-linked');
    }, 60);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
})();

/* 2026-11-27: News category filters & Market Brief reading drawer */
(function () {
  'use strict';
  var filterBar = document.querySelector('[data-news-filters]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.news-card[data-news-cat]'));
  if (!filterBar || !cards.length) return;

  var btns = Array.prototype.slice.call(filterBar.querySelectorAll('[data-cat]'));
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-cat');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      cards.forEach(function (card) {
        card.hidden = !!cat && card.getAttribute('data-news-cat') !== cat;
      });
    });
  });

  var overlay = document.getElementById('news-drawer-overlay');
  var drawer = document.getElementById('news-drawer-content');
  if (!overlay || !drawer) return;

  var lastFocus = null;
  var esc = function (str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var closeDrawer = function () {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  var openBrief = function (card) {
    lastFocus = document.activeElement;
    var date = (card.querySelector('.label') || {}).textContent || '';
    var cat = card.getAttribute('data-news-cat-label') || '';
    var title = (card.querySelector('h3') || {}).textContent || '';
    var summary = (card.querySelector('p') || {}).textContent || '';
    var takeaway = card.getAttribute('data-news-takeaway') || '';
    var sector = card.getAttribute('data-news-sector') || '';
    var img = card.querySelector('img');
    var imgSrc = img ? img.getAttribute('src') : '';

    var contactHref = 'contact.html?interest=Marketing+%2F+Market+Intelligence&sector=' + encodeURIComponent(sector || cat);

    drawer.innerHTML = [
      '<div class="drawer-head">',
      '  <div class="drawer-head-meta">',
      '    <span class="drawer-code">' + esc(cat) + '</span>',
      '    <span class="drawer-sector">' + esc(date) + '</span>',
      '  </div>',
      '  <button type="button" class="drawer-close" data-close-news aria-label="Close brief">&times;</button>',
      '</div>',
      '<div class="drawer-body">',
      (imgSrc ? '  <div class="img-wrap" style="aspect-ratio:16/9;margin-bottom:22px;"><img class="site-img" src="' + esc(imgSrc) + '" alt="' + esc(title) + '" /></div>' : ''),
      '  <h2 class="drawer-title" id="news-drawer-title">' + esc(title) + '</h2>',
      '  <div class="drawer-subtitle">URMS Market Intelligence Brief</div>',
      '  <p class="drawer-desc">' + esc(summary) + '</p>',
      (takeaway ? '  <dl class="spec-dl"><div class="spec-dl-row"><dt>Buyer Takeaway</dt><dd>' + esc(takeaway) + '</dd></div><div class="spec-dl-row"><dt>Coverage Desk</dt><dd>URMS Commodity Marketing &amp; Sourcing Desk (24/7 global monitoring)</dd></div></dl>' : ''),
      '</div>',
      '<div class="drawer-foot">',
      '  <a class="btn-outline" href="products.html">Browse catalog</a>',
      '  <a class="btn-orange" href="' + esc(contactHref) + '">Discuss this market &rarr;</a>',
      '</div>'
    ].join('');

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = drawer.querySelector('[data-close-news]');
    if (closeBtn) closeBtn.focus();
  };

  cards.forEach(function (card) {
    var btn = card.querySelector('[data-open-news]');
    if (btn) btn.addEventListener('click', function () { openBrief(card); });
  });
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || e.target.closest('[data-close-news]')) closeDrawer();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeDrawer();
  });
})();

/* ---- Image guard: no right-click menu or drag-to-save on pictures ------
   Stops casual saving of photos, logos, the map and background photos.
   Text, links and form fields keep their normal menu so visitors can still
   copy emails, phone numbers and grade names. (Screenshots still work.) */
(function () {
  'use strict';
  var MEDIA = 'img, picture, svg, canvas, video';
  var isText = function (el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    }
    return false;
  };
  var allowMenu = function (el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest(MEDIA)) return false;
    if (el.isContentEditable || el.closest('input, textarea, select')) return true;
    var link = el.closest('a[href]');
    if (link) return !link.querySelector(MEDIA);
    if (window.getSelection && String(window.getSelection())) return true;
    return isText(el);
  };
  document.addEventListener('contextmenu', function (e) {
    if (!allowMenu(e.target)) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && (t.closest(MEDIA) || (t.matches('a') && t.querySelector(MEDIA)))) e.preventDefault();
  });
  document.querySelectorAll('img').forEach(function (img) { img.setAttribute('draggable', 'false'); });
})();
