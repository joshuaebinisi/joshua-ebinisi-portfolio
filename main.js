/* Joshua Ebinisi. Portfolio interactions. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Sticky nav state ---- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add('is-stuck');
    else nav.classList.remove('is-stuck');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Theme toggle (dark default, choice remembered) ---- */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = themeToggle.querySelector('.theme-toggle__label');
  var syncThemeToggle = function () {
    var isLight = root.getAttribute('data-theme') === 'light';
    themeLabel.textContent = isLight ? 'Dark' : 'Light';
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  };
  themeToggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeToggle();
  });
  syncThemeToggle();

  /* ---- Intro loader (space theme, plays on every load) ---- */
  var loader = document.getElementById('loader');
  if (loader && root.classList.contains('has-loader')) {
    var loaderStars = document.getElementById('loaderStars');
    for (var k = 0; k < 40; k++) {
      var ls = document.createElement('span');
      ls.className = 'star' + (Math.random() < 0.15 ? ' star--accent' : '');
      ls.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      ls.style.setProperty('--y', (Math.random() * 100).toFixed(1) + '%');
      ls.style.setProperty('--s', (Math.random() * 2.5 + 1.5).toFixed(1) + 'px');
      ls.style.setProperty('--o', (Math.random() * 0.4 + 0.35).toFixed(2));
      ls.style.setProperty('--dur', (Math.random() * 5 + 5).toFixed(1) + 's');
      ls.style.setProperty('--delay', (Math.random() * -8).toFixed(1) + 's');
      ls.style.setProperty('--dx', (Math.random() * 14 - 7).toFixed(1) + 'px');
      ls.style.setProperty('--dy', (Math.random() * 10 + 6).toFixed(1) + 'px');
      loaderStars.appendChild(ls);
    }

    var steps = ['Calibrating orbit', 'Charting the star field', 'Loading the backtests', 'Syncing the desk', 'Ready for launch'];
    var fillEl = document.getElementById('loaderFill');
    var pctEl = document.getElementById('loaderPct');
    var statusEl = document.getElementById('loaderStatus');
    var MIN_MS = 2400, MAX_MS = 6000;
    var t0 = performance.now();
    var pageLoaded = document.readyState === 'complete';
    var finished = false;
    window.addEventListener('load', function () { pageLoaded = true; });

    var finish = function () {
      if (finished) return;
      finished = true;
      fillEl.style.transform = 'scaleX(1)';
      pctEl.textContent = '100%';
      statusEl.textContent = steps[steps.length - 1];
      setTimeout(function () {
        loader.classList.add('is-done');
        root.classList.add('is-loaded');
        setTimeout(function () {
          root.classList.remove('has-loader');
          loader.remove();
        }, 1000);
        setTimeout(function () { if (window.__welcome) window.__welcome(); }, 1500);
      }, 280);
    };

    var tick = function (now) {
      if (finished) return;
      var t = now - t0;
      var eased = 1 - Math.pow(1 - Math.min(t / MIN_MS, 1), 3);
      var p = Math.min(eased, (pageLoaded || t > MAX_MS) ? 1 : 0.9);
      fillEl.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      pctEl.textContent = Math.round(p * 100) + '%';
      statusEl.textContent = steps[Math.min(Math.floor(p * steps.length), steps.length - 1)];
      if (p >= 1) finish();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    loader.addEventListener('click', finish);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') finish(); });
  }

  if (!root.classList.contains('has-loader')) {
    setTimeout(function () { if (window.__welcome) window.__welcome(); }, 1200);
  }

  /* ---- Mobile menu ---- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('menu');
  var setMenu = function (open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('is-open'));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false);
  });

  /* ---- Seamless marquee (duplicate track so -50% loops cleanly) ---- */
  var track = document.getElementById('marquee');
  if (track) track.innerHTML += track.innerHTML;

  /* ---- Floating star field in the hero, Ciridae-style ---- */
  var starField = document.getElementById('heroStars');
  if (starField) {
    var STAR_COUNT = 26;
    for (var i = 0; i < STAR_COUNT; i++) {
      var star = document.createElement('span');
      star.className = 'star' + (Math.random() < 0.15 ? ' star--accent' : '');
      star.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      star.style.setProperty('--y', (Math.random() * 100).toFixed(1) + '%');
      star.style.setProperty('--s', (Math.random() * 2.5 + 1.5).toFixed(1) + 'px');
      star.style.setProperty('--o', (Math.random() * 0.4 + 0.35).toFixed(2));
      star.style.setProperty('--dur', (Math.random() * 5 + 5).toFixed(1) + 's');
      star.style.setProperty('--delay', (Math.random() * -8).toFixed(1) + 's');
      star.style.setProperty('--dx', (Math.random() * 14 - 7).toFixed(1) + 'px');
      star.style.setProperty('--dy', (Math.random() * 10 + 6).toFixed(1) + 'px');
      starField.appendChild(star);
    }
  }

  /* ---- Tooltip tap support (touch devices don't fire :hover) ---- */
  var tooltips = Array.prototype.slice.call(document.querySelectorAll('.tooltip-trigger'));
  tooltips.forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      var wasOpen = el.classList.contains('is-open');
      tooltips.forEach(function (t) { t.classList.remove('is-open'); });
      el.classList.toggle('is-open', !wasOpen);
    });
  });
  document.addEventListener('click', function () {
    tooltips.forEach(function (t) { t.classList.remove('is-open'); });
  });

  /* ---- Active section in nav ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var map = {};
  links.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    if (id) map[id] = a;
  });
  var sectionEls = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          var active = map[entry.target.id];
          if (active) active.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionEls.forEach(function (s) { spy.observe(s); });
  }
  /* =============================================================
     MOUNTAIN LAYER: camps, altitude tracker, achievement toasts,
     scroll reveals, hover play. Everything here is optional polish.
     ============================================================= */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion;

  /* ---- Word-by-word reveal (invo style) ---- */
  var splitWords = function (rootEl) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            w.style.setProperty('--wi', Math.min(n++, 26));
            w.textContent = part;
            frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') {
          walk(c);
        }
      });
    })(rootEl);
  };

  /* ---- Scroll reveals ---- */
  var revealTargets = [];
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var sel = '.sec-head__index, .sec-head__note, .feature, .aside-card, .projects__label, .project, ' +
              '.desk__lead, .desk__table, .panel, .row, .contact__side, .foot, .fun-card, .resume-card, ' +
              '.thesis__meta, .peak__legend li';
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(sel); });
      var i = Math.min(sibs.indexOf(el), 8);
      el.classList.add('reveal');
      el.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
      revealTargets.push(el);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sec-head__title, .thesis__text, .desk__lead .lead, .contact__title'), function (el) {
      splitWords(el);
      revealTargets.push(el);
    });
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---- Achievement toasts ---- */
  var toastBox = document.getElementById('toasts');
  var toast = function (title, body, icon) {
    if (!toastBox) return;
    while (toastBox.children.length >= 2) toastBox.removeChild(toastBox.firstChild);
    var t = document.createElement('div');
    t.className = 'toast';
    var ico = document.createElement('span');
    ico.className = 'toast__ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = icon || '\u25B2';
    var wrap = document.createElement('span');
    var a = document.createElement('span');
    a.className = 'toast__t';
    a.textContent = title;
    var b = document.createElement('span');
    b.className = 'toast__b';
    b.textContent = body;
    wrap.appendChild(a); wrap.appendChild(b);
    t.appendChild(ico); t.appendChild(wrap);
    toastBox.appendChild(t);
    setTimeout(function () { t.classList.add('is-out'); }, 3300);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3700);
  };
  var welcomed = false;
  window.__welcome = function () {
    if (welcomed) return;
    welcomed = true;
    toast('Achievement unlocked', 'Arrived at the summit', '\u2726');
  };

  /* ---- Camps, altitude tracker, visited state ---- */
  var SUMMIT_FT = 14000, BASE_FT = 80, TOTAL_CAMPS = 8;
  var camps = Array.prototype.slice.call(document.querySelectorAll('[data-camp]'))
    .sort(function (a, b) { return a.getAttribute('data-camp') - b.getAttribute('data-camp'); });
  var bands = Array.prototype.slice.call(document.querySelectorAll('.peak__band'));
  var legendLinks = Array.prototype.slice.call(document.querySelectorAll('.peak__legend a'));
  var hudAlt = document.getElementById('hudAlt');
  var hudFill = document.getElementById('hudFill');
  var hudCamps = document.getElementById('hudCamps');
  var hud = document.getElementById('hud');
  var seen = {};
  var seenCount = 0;
  var jumping = false;
  var jumpTimer = null;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  var updateAltitude = function () {
    if (!hudAlt || !camps.length) return;
    var docH = document.documentElement.scrollHeight;
    var ref = window.scrollY + window.innerHeight * 0.35;
    var pts = [{ y: window.innerHeight * 0.35, a: SUMMIT_FT }]; /* scrollY 0 reads the full summit height */
    camps.forEach(function (el) {
      pts.push({ y: el.getBoundingClientRect().top + window.scrollY, a: +el.getAttribute('data-alt') });
    });
    pts.push({ y: docH, a: BASE_FT });
    var alt = BASE_FT;
    for (var i = 0; i < pts.length - 1; i++) {
      if (ref >= pts[i].y && ref < pts[i + 1].y) {
        var span = pts[i + 1].y - pts[i].y || 1;
        alt = pts[i].a + (pts[i + 1].a - pts[i].a) * ((ref - pts[i].y) / span);
        break;
      }
    }
    if (ref < pts[0].y) alt = SUMMIT_FT;
    hudAlt.textContent = fmt(alt);
    hudFill.style.setProperty('--p', (1 - (alt - BASE_FT) / (SUMMIT_FT - BASE_FT)).toFixed(3));
  };

  var mark = function (n) {
    [bands[n - 1], legendLinks[n - 1]].forEach(function (el) { if (el) el.classList.add('is-seen'); });
  };

  var visit = function (el) {
    var n = +el.getAttribute('data-camp');
    if (seen[n]) return;
    seen[n] = true;
    seenCount++;
    mark(n);
    if (hudCamps) hudCamps.textContent = seenCount;
    toast('Camp ' + (n < 10 ? '0' + n : n) + ' reached', el.getAttribute('data-name') + ' \u00B7 ' + fmt(el.getAttribute('data-alt')) + ' ft', '\u25B2');
    if (seenCount === TOTAL_CAMPS) {
      setTimeout(function () { toast('Mountain cleared', 'All 8 camps visited', '\u2726'); }, 3900);
    }
  };

  var checkNow = function () {
    var vh = window.innerHeight;
    camps.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top <= vh * 0.45 && r.bottom >= vh * 0.35) visit(el);
    });
  };

  if ('IntersectionObserver' in window) {
    var campIO = new IntersectionObserver(function (entries) {
      if (jumping) return;
      entries.forEach(function (entry) { if (entry.isIntersecting) visit(entry.target); });
    }, { rootMargin: '-35% 0px -55% 0px' });
    camps.forEach(function (el) { campIO.observe(el); });
  }

  /* in-page links glide past other camps without checking in to them */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    jumping = true;
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(function () { jumping = false; checkNow(); }, 1300);
  });

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateAltitude(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateAltitude);
  window.addEventListener('load', updateAltitude);
  updateAltitude();

  /* ---- The mountain: layer and legend stay in sync, label follows the pointer ---- */
  var peak = document.getElementById('peak');
  var tip = document.getElementById('peakTip');
  var stage = peak ? peak.querySelector('.peak__stage') : null;
  var setHot = function (i, on) {
    [bands[i], legendLinks[i]].forEach(function (el) { if (el) el.classList.toggle('is-hot', on); });
  };
  var labelFor = function (i) {
    var a = legendLinks[i];
    return a ? a.getAttribute('data-label') + ' · ' + a.getAttribute('data-ft') + ' ft' : '';
  };
  bands.forEach(function (band, i) {
    band.addEventListener('mouseenter', function () { setHot(i, true); });
    band.addEventListener('mouseleave', function () { setHot(i, false); if (tip) tip.classList.remove('is-on'); });
    band.addEventListener('focus', function () { setHot(i, true); });
    band.addEventListener('blur', function () { setHot(i, false); });
    band.addEventListener('mousemove', function (e) {
      if (!tip || !stage) return;
      var r = stage.getBoundingClientRect();
      tip.textContent = labelFor(i);
      tip.style.left = (e.clientX - r.left) + 'px';
      tip.style.top = (e.clientY - r.top) + 'px';
      tip.classList.add('is-on');
    });
  });
  legendLinks.forEach(function (link, i) {
    link.addEventListener('mouseenter', function () { setHot(i, true); });
    link.addEventListener('mouseleave', function () { setHot(i, false); });
  });

  /* ---- Hover and cursor play (fine pointers only) ---- */
  if (finePointer) {
    /* mountain parallax */
    var hero = document.getElementById('hero');
    if (hero && peak) {
      hero.addEventListener('pointermove', function (e) {
        var r = peak.getBoundingClientRect();
        var px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        var py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        peak.style.setProperty('--px', px.toFixed(3));
        peak.style.setProperty('--py', py.toFixed(3));
      });
      hero.addEventListener('pointerleave', function () {
        peak.style.setProperty('--px', 0);
        peak.style.setProperty('--py', 0);
      });
    }

    /* cards tilt toward the pointer */
    Array.prototype.forEach.call(document.querySelectorAll('.feature, .project, .panel, .fun-card, .resume-card'), function (el) {
      el.classList.add('tilt');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tilt, .interactive-card'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var k = r.width > 700 ? 0.35 : 1;
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 6 * k).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 5 * k).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });

    /* buttons lean toward the pointer */
    Array.prototype.forEach.call(document.querySelectorAll('.btn'), function (btn) {
      btn.style.transition = 'color .3s ease, border-color .3s ease, background-color .3s ease, transform .25s ease-out';
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        var y = (e.clientY - (r.top + r.height / 2)) * 0.32;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    /* soft orange cursor follower */
    var cursor = document.getElementById('cursor');
    if (cursor) {
      root.classList.add('has-cursor');
      var cx = 0, cy = 0, tx = 0, ty = 0, running = false, placed = false;
      var step = function () {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
        if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) requestAnimationFrame(step);
        else running = false;
      };
      document.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!placed) { cx = tx; cy = ty; placed = true; }
        cursor.classList.toggle('is-link', !!e.target.closest('a, button, .peak__band'));
        if (!running) { running = true; requestAnimationFrame(step); }
      });
      document.documentElement.addEventListener('mouseleave', function () { cursor.style.opacity = 0; });
      document.documentElement.addEventListener('mouseenter', function () { cursor.style.opacity = ''; });
    }
  }
})();
