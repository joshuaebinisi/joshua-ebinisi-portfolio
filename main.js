/* Joshua Ebinisi. Portfolio interactions. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the copyright year in the footer follows the visitor's calendar, so it turns to 2027 on its own on January 1 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) { el.textContent = new Date().getFullYear(); });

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
    for (var k = 0; k < 70; k++) {
      var ls = document.createElement('span');
      ls.className = 'star' + (Math.random() < 0.18 ? ' star--accent' : '');
      ls.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      ls.style.setProperty('--y', (Math.random() * 100).toFixed(1) + '%');
      ls.style.setProperty('--s', (Math.random() * 2.5 + 1.8).toFixed(1) + 'px');
      ls.style.setProperty('--o', (Math.random() * 0.45 + 0.5).toFixed(2));
      ls.style.setProperty('--dur', (Math.random() * 5 + 5).toFixed(1) + 's');
      ls.style.setProperty('--delay', (Math.random() * -8).toFixed(1) + 's');
      ls.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(1) + 'px');
      ls.style.setProperty('--dy', (Math.random() * 38 + 17).toFixed(1) + 'px');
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

  /* ---- Hide or show the top bar. The arrow at the right end of the bar hides it, the Show bar pill brings it back, and the choice is remembered ---- */
  var navHide = document.getElementById('navHide');
  var navShow = document.getElementById('navShow');
  var setNavHidden = function (hidden) {
    if (hidden) setMenu(false);
    root.classList.toggle('nav-hidden', hidden);
    try { localStorage.setItem('navHidden', hidden ? '1' : '0'); } catch (e) {}
    /* keyboard focus moves to the control that is still on screen */
    (hidden ? navShow : navHide).focus({ preventScroll: true });
  };
  if (navHide && navShow) {
    navHide.addEventListener('click', function () { setNavHidden(true); });
    navShow.addEventListener('click', function () { setNavHidden(false); });
  }

  /* ---- A link marked data-jump (the last words of the question in the Markets tile) scrolls to the question form, then puts the cursor in the answer box ---- */
  Array.prototype.forEach.call(document.querySelectorAll('a[data-jump]'), function (a) {
    a.addEventListener('click', function (e) {
      var target = document.getElementById((a.getAttribute('href') || '').slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      var field = target.querySelector('textarea');
      if (field) setTimeout(function () { field.focus({ preventScroll: true }); }, reduceMotion ? 0 : 700);
    });
  });

  /* ---- Seamless marquee: fill one half past the screen width, then repeat it so -50% loops cleanly. Copies are hidden from screen readers and the tab key ---- */
  var track = document.getElementById('marquee');
  if (track && track.firstElementChild) {
    var first = track.firstElementChild;
    var copyOf = function () {
      var c = first.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(c.querySelectorAll('a'), function (a) { a.tabIndex = -1; });
      return c;
    };
    var half = 1, reach = Math.max(window.screen.width || 0, window.innerWidth || 0);
    while (track.getBoundingClientRect().width < reach && half < 12) { track.appendChild(copyOf()); half++; }
    for (var d = 0; d < half; d++) track.appendChild(copyOf());
  }

  /* ---- Floating star field in the hero, Ciridae-style ---- */
  var starField = document.getElementById('heroStars');
  if (starField) {
    /* the sky fills with about one star per 8,000 square pixels of the hero, never fewer than 60 and never more than 160 */
    var STAR_COUNT = Math.max(60, Math.min(160, Math.round((starField.offsetWidth * starField.offsetHeight) / 8000)));
    for (var i = 0; i < STAR_COUNT; i++) {
      var star = document.createElement('span');
      star.className = 'star' + (Math.random() < 0.18 ? ' star--accent' : '');
      star.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      star.style.setProperty('--y', (Math.random() * 100).toFixed(1) + '%');
      /* most stars are small dots, a few are bigger so the sky has depth */
      star.style.setProperty('--s', (Math.random() < 0.1 ? Math.random() * 2 + 4 : Math.random() * 2.5 + 1.8).toFixed(1) + 'px');
      star.style.setProperty('--o', (Math.random() * 0.45 + 0.5).toFixed(2));
      star.style.setProperty('--dur', (Math.random() * 5 + 5).toFixed(1) + 's');
      star.style.setProperty('--delay', (Math.random() * -8).toFixed(1) + 's');
      /* each star roams a wide loop, up to about 30px sideways and 55px up, so the sky keeps moving */
      star.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(1) + 'px');
      star.style.setProperty('--dy', (Math.random() * 38 + 17).toFixed(1) + 'px');
      starField.appendChild(star);
    }
  }

  /* ---- The sun by day and the moon by night, from the visitor's own clock ---- */
  var sky = document.getElementById('peakSky');
  var moonCut = document.getElementById('moonCut');
  if (sky && moonCut) {
    /* the moon follows the real phase, a full moon around the full phase and a crescent the rest of the month */
    var SYNODIC = 29.530588853;
    var NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); /* a known new moon */
    var age = (((Date.now() - NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
    var phase = age / SYNODIC; /* 0 is new and .5 is full */
    var lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    if (lit >= 0.8) {
      moonCut.setAttribute('cx', '120'); /* the cut-out slides clear of the disc, so it is a full moon */
    } else {
      var width = Math.max(lit, 0.16) * 2 * 28 * 0.9;
      moonCut.setAttribute('cx', ((phase < 0.5 ? -1 : 1) * width).toFixed(1)); /* waxing is lit on the right, waning on the left */
    }
    var skyHint = (window.location.search.match(/[?&]sky=(day|night)/) || [])[1];
    var setSky = function () {
      var h = new Date().getHours();
      sky.setAttribute('data-sky', skyHint || (h >= 6 && h < 18 ? 'day' : 'night'));
    };
    setSky();
    setInterval(setSky, 60000);
  }

  /* ---- A clip that is left running stops by itself after 5 plays in a row, so a forgotten video does not loop all day ----
     the count restarts whenever the clip is paused, so only an unbroken run reaches 5 */
  var MAX_PLAYS = 5;
  var limitPlays = function (v, before, after) {
    var plays = 0, last = 0;
    v.addEventListener('timeupdate', function () {
      var t = v.currentTime;
      /* a loop shows up as the time jumping from the last second of the clip back to the start, a scrub from the middle does not count */
      if (v.duration && last >= v.duration - 1 && t < last - 0.5 && ++plays >= MAX_PLAYS) {
        plays = 0;
        last = 0;
        if (before) before();
        v.pause();
        v.currentTime = 0;
        if (after) after();
        return;
      }
      last = t;
    });
    v.addEventListener('pause', function () { plays = 0; last = 0; });
  };

  /* ---- Clips play on their own while they are in front of you, muted, and stop when they scroll away ---- */
  var autoplayInView = function (v, area, hooks) {
    var ctl = { inView: function () { return false; } };
    hooks = hooks || {};
    if (reduceMotion || !('IntersectionObserver' in window)) return ctl;
    if (navigator.connection && navigator.connection.saveData) return ctl;
    v.muted = true; /* browsers only let a clip start by itself when it is silent, the controls turn the sound on */
    var inView = false, userStopped = false, ourPause = false;
    var start = function () {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    };
    var stop = function () {
      if (!v.paused) { ourPause = true; v.pause(); }
      if (hooks.onStop) hooks.onStop();
    };
    /* someone pressing pause on the clip keeps it paused until it has scrolled out of view and back */
    v.addEventListener('pause', function () {
      if (ourPause) ourPause = false;
      else if (inView) userStopped = true;
    });
    v.addEventListener('playing', function () { if (hooks.onPlay) hooks.onPlay(); });
    /* after 5 plays in a row it stops and stays stopped until it has scrolled out of view and back */
    limitPlays(v, function () { ourPause = true; userStopped = true; }, hooks.onStop);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        /* in front of you means half of the clip is showing, or half of the screen is full of it */
        inView = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5);
        if (inView) { if (!userStopped && !document.hidden) start(); }
        else { userStopped = false; stop(); }
      });
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    io.observe(area || v);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (!v.paused) { ourPause = true; v.pause(); } }
      else if (inView && !userStopped) start();
    });
    ctl.inView = function () { return inView; };
    return ctl;
  };
  Array.prototype.forEach.call(document.querySelectorAll('video[data-autoplay]'), function (v) { autoplayInView(v, v.closest('figure, button') || v); });

  /* ---- Tooltip tap support (touch devices don't fire :hover) ---- */
  var tooltips = Array.prototype.slice.call(document.querySelectorAll('.tooltip-trigger'));
  /* a click shows the tip for two seconds and then puts it away, even if the pointer or focus is still on it */
  var tipReset = function (t) {
    clearTimeout(t._tipTimer);
    t.classList.remove('is-open', 'tip-off');
  };
  tooltips.forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      tooltips.forEach(function (t) { if (t !== el) tipReset(t); });
      tipReset(el);
      el.classList.add('is-open');
      el._tipTimer = setTimeout(function () {
        el.classList.remove('is-open');
        el.classList.add('tip-off');
        el.blur();
      }, 2000);
    });
    el.addEventListener('mouseleave', function () { tipReset(el); });
    el.addEventListener('focus', function () { el.classList.remove('tip-off'); });
  });
  document.addEventListener('click', function () { tooltips.forEach(tipReset); });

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
              '.desk__lead, .desk__table, .panel, .row, .contact__side, .foot, .fun-card, .resume-strip, ' +
              '.thesis__meta, .peak__legend li, .ugc';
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
  var manRest = null; /* set by the mountain block, moves the stick man to the layer that has been completed */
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
    /* base camp is Houston at 80 ft, and the Let's build together section carries on down to sea level so the page ends at 0 ft */
    var maxRef = docH - window.innerHeight * 0.65; /* the furthest the reading line can go */
    var contact = document.getElementById('contact');
    var contactTop = contact ? contact.getBoundingClientRect().top + window.scrollY : maxRef;
    pts.push({ y: Math.min(contactTop, maxRef - 1), a: BASE_FT });
    pts.push({ y: maxRef, a: 0 });
    var alt = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      if (ref >= pts[i].y && ref < pts[i + 1].y) {
        var span = pts[i + 1].y - pts[i].y || 1;
        alt = pts[i].a + (pts[i + 1].a - pts[i].a) * ((ref - pts[i].y) / span);
        break;
      }
    }
    if (ref < pts[0].y) alt = SUMMIT_FT;
    if (ref >= pts[pts.length - 1].y) alt = 0;
    hudAlt.textContent = fmt(alt);
    hudFill.style.setProperty('--p', (1 - alt / SUMMIT_FT).toFixed(3));
    /* the camp count follows the scroll in both directions: every camp whose top has gone past the reading line counts */
    if (hudCamps) {
      var line = window.innerHeight * 0.45, passed = 0;
      camps.forEach(function (el) { if (el.getBoundingClientRect().top <= line) passed++; });
      hudCamps.textContent = passed;
    }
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
    if (manRest) manRest();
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
  /* the stick man slides down to the layer that is pointed at and climbs back up for a higher one.
     When nothing is pointed at he waits on the layer of the furthest camp that has been reached, and once all eight are done he goes back up to the flag */
  var man = document.getElementById('peakMan');
  var MAN_HOME = [335, 68];
  var MAN_TRAIL = [[363, 150], [401, 210], [443, 270], [465, 330], [512, 390], [567, 450], [617, 510], [638, 541]]; /* feet on the right slope at each layer, and on the top edge of the last one so he never sinks into the mountain */
  var manAt = -1, manSettle = null, manHomeTimer = null, manPointed = false;
  var manTo = function (i) {
    if (!man || i === manAt) return;
    var down = i > manAt; /* the flag counts as above layer 01 */
    var pt = i < 0 ? MAN_HOME : MAN_TRAIL[i];
    man.style.transform = 'translate(' + pt[0] + 'px, ' + pt[1] + 'px)';
    man.classList.remove('is-top', 'is-slide', 'is-climb', 'is-hold');
    man.classList.add(down ? 'is-slide' : 'is-climb');
    manAt = i;
    clearTimeout(manSettle);
    manSettle = setTimeout(function () {
      man.classList.remove('is-slide', 'is-climb');
      man.classList.add(i < 0 ? 'is-top' : 'is-hold');
    }, 820);
  };
  /* where he waits, the layer of the furthest camp reached, or the flag at the start and again when every camp is done */
  var manRestIndex = function () {
    if (seenCount >= TOTAL_CAMPS) return -1;
    var top = -1;
    for (var n = 1; n <= TOTAL_CAMPS; n++) if (seen[n]) top = n - 1;
    return top;
  };
  manRest = function () { if (!manPointed) manTo(manRestIndex()); };
  var setHot = function (i, on) {
    [bands[i], legendLinks[i]].forEach(function (el) { if (el) el.classList.toggle('is-hot', on); });
    clearTimeout(manHomeTimer);
    if (on) { manPointed = true; manTo(i); }
    else manHomeTimer = setTimeout(function () { manPointed = false; manTo(manRestIndex()); }, 180);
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
    Array.prototype.forEach.call(document.querySelectorAll('.feature, .project, .panel'), function (el) {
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

  /* ---- UGC switch: Faceless / Talking head, Faceless first, routed by #faceless and #talking-head ---- */
  (function () {
    var KEYS = ['faceless', 'talking-head'];
    var card = document.getElementById('ugc');
    var tabs = KEYS.map(function (k) { return document.getElementById('tab-' + k); });
    var panes = KEYS.map(function (k) { return document.getElementById('panel-' + k); });
    if (!card || tabs.indexOf(null) > -1 || panes.indexOf(null) > -1) return;

    var show = function (key, focus, writeHash) {
      if (KEYS.indexOf(key) < 0) key = KEYS[0];
      KEYS.forEach(function (k, i) {
        var on = k === key;
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
        tabs[i].tabIndex = on ? 0 : -1;
        panes[i].hidden = !on;
      });
      /* only a person's own click or arrow key writes the hash, so a plain visit keeps a clean URL */
      if (writeHash) {
        try { if (location.hash.slice(1) !== key) history.replaceState(null, '', '#' + key); } catch (err) {}
      }
      if (focus) tabs[KEYS.indexOf(key)].focus();
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(KEYS[i], false, true); });
      t.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault();
        var dir = ev.key === 'ArrowRight' ? 1 : -1;
        show(KEYS[(i + dir + KEYS.length) % KEYS.length], true, true);
      });
    });

    var fromHash = function () {
      var k = location.hash.slice(1);
      return KEYS.indexOf(k) > -1 ? k : null;
    };

    /* arriving on /#faceless or /#talking-head opens that side and lands on the card */
    var start = fromHash();
    show(start || KEYS[0], false, false);
    if (start) {
      var land = function () {
        if (root.classList.contains('has-loader')) { setTimeout(land, 200); return; }
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        card.scrollIntoView();
        root.style.scrollBehavior = prev;
      };
      if (document.readyState === 'complete') land();
      else window.addEventListener('load', land);
    }

    /* following a #faceless or #talking-head link on the page itself */
    window.addEventListener('hashchange', function () {
      var k = fromHash();
      if (!k) return;
      show(k, false, false);
      jumping = true;
      clearTimeout(jumpTimer);
      jumpTimer = setTimeout(function () { jumping = false; checkNow(); }, 1300);
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  })();

  /* a travel card lists its pictures in data-photos (file names, no extension), with data-alts as the captions.
     data-video adds one clip at the end. Files live in assets/travel, thumbnails end in -t.jpg */
  var travelMedia = function (el) {
    var base = el.getAttribute('data-base') || 'assets/travel/'; /* a card can point at another folder, the analytics shots use assets/ugc/ */
    var names = (el.getAttribute('data-photos') || '').split('|').filter(Boolean);
    var alts = (el.getAttribute('data-alts') || '').split('|');
    var out = names.map(function (n, i) { return { src: base + n + '.jpg', thumb: base + n + '-t.jpg', alt: alts[i] || '' }; });
    var vids = (el.getAttribute('data-video') || '').split('|').filter(Boolean);
    var valts = (el.getAttribute('data-video-alt') || '').split('|');
    var clips = vids.map(function (v, i) {
      return { video: true, src: base + v + '.mp4', thumb: base + v + '-t.jpg', poster: base + v + '-poster.jpg', alt: valts[i] || 'Video' };
    });
    /* data-video-first lets a clip lead the card instead of the photos */
    return el.hasAttribute('data-video-first') ? clips.concat(out) : out.concat(clips);
  };
  /* a travel card whose cover is a clip plays it, muted and looping, while the pointer is over the card */
  Array.prototype.forEach.call(document.querySelectorAll('.travel__card[data-video-first]'), function (card) {
    var art = card.querySelector('.travel__art');
    var lead = travelMedia(card)[0];
    if (!art || !lead || !lead.video) return;
    var v = document.createElement('video');
    v.className = 'travel__clip';
    v.muted = true;
    v.loop = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.preload = 'none'; /* nothing downloads until the card is hovered */
    v.poster = lead.poster;
    v.src = lead.src;
    art.appendChild(v);
    v.addEventListener('playing', function () { card.classList.add('is-playing'); });
    var on = function () {
      if (reduceMotion) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    };
    var off = function () { v.pause(); v.currentTime = 0; card.classList.remove('is-playing'); };
    /* the cover clip also plays by itself while the card is in front of you, and then the pointer leaving does not stop it */
    var watch = autoplayInView(v, card, { onStop: function () { card.classList.remove('is-playing'); if (v.currentTime) v.currentTime = 0; } });
    var offUnlessWatched = function () { if (!watch.inView()) off(); };
    card.addEventListener('mouseenter', on);
    card.addEventListener('mouseleave', offUnlessWatched);
    card.addEventListener('focus', on);
    card.addEventListener('blur', offUnlessWatched);
  });
  var thumbButton = function (m, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'thumb' + (m.video ? ' thumb--video' : '');
    b.setAttribute('aria-label', label + m.alt);
    var im = new Image();
    im.src = m.thumb;
    im.alt = '';
    im.loading = 'lazy';
    b.appendChild(im);
    return b;
  };

  /* ---- Pull cards: the hover pushout is CSS, a click pulls a collector card out that spins 360 ---- */
  (function () {
    var pull = document.getElementById('pull');
    if (!pull) return;
    var byId = function (id) { return document.getElementById(id); };
    var dialog = byId('pullDialog'), stage = byId('pullStage'), fly = byId('pullFly'), flt = byId('pullFloat');
    var card = byId('pullCard'), body = byId('pullBody'), numEl = byId('pullNum'), kindEl = byId('pullKind'), campEl = byId('pullCamp');
    var spinBtn = byId('pullSpin'), closeBtn = byId('pullClose');
    var SRC = '.project, .prog-item, .rows .row, .ledger tbody tr, [data-pull]';
    var KINDS = [
      { sel: '[data-pull]', type: 'data' }, /* the label comes from the attribute */
      { sel: '.project', kind: 'Project', type: 'clone' },
      { sel: '.prog-item', kind: 'Program', type: 'clone' },
      { sel: '.rows .row', kind: 'Leadership', type: 'clone' },
      { sel: '.ledger tbody tr', kind: 'Strategy', type: 'strategy' }
    ];
    var kindOf = function (el) {
      for (var i = 0; i < KINDS.length; i++) {
        var k = KINDS[i];
        if (!el.matches(k.sel)) continue;
        if (k.type !== 'data') return { kind: k.kind, type: k.type, sel: k.sel };
        var isPhoto = el.classList.contains('travel__card') || el.classList.contains('hist__stop') || el.classList.contains('lo-snap') || el.classList.contains('ugc-shot__card') || el.classList.contains('lo-air__card');
        return { kind: el.getAttribute('data-pull'), type: isPhoto ? 'photo' : 'feature', sel: k.sel };
      }
      return null;
    };
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    /* a heading's text with line breaks read as spaces, so Governance<br>AI News Bot is not squashed together */
    var textOf = function (n) { return n.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); };
    var S = { open: false, closing: false, src: null, last: null, ry: 0, rx: 0, vy: 0, tiltX: 0, tiltY: 0,
              shine: -80, shineT: -80, t0: 0, wide: false, dragging: false, tween: null, raf: 0 };

    Array.prototype.forEach.call(document.querySelectorAll(SRC), function (el) {
      el.classList.add('pullable');
      el.tabIndex = 0;
      el.setAttribute('aria-haspopup', 'dialog');
      /* a hidden picture starts downloading the first time the card is pointed at, so it is ready by the time it is pulled out */
      if (el.getAttribute('data-pull-photo')) {
        var warm = function () { new Image().src = el.getAttribute('data-pull-photo'); el.removeEventListener('pointerenter', warm); el.removeEventListener('focus', warm); };
        el.addEventListener('pointerenter', warm);
        el.addEventListener('focus', warm);
      }
      if (el.tagName !== 'TR' && el.tagName !== 'BUTTON') {
        var t = el.querySelector('.project__name, .aside-card__title, .feature__role, .row__title, .panel__title, .resume-strip__title');
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', (t ? textOf(t) : 'Card') + ', press Enter to pull the card out');
      }
    });

    /* fill the card from the element that was clicked */
    var build = function (el, k) {
      var title = '';
      body.className = 'pull__body';
      if (k.type === 'strategy') {
        var cells = el.children;
        var heads = el.closest('table').querySelectorAll('thead th');
        var facts = '';
        for (var i = 1; i < cells.length; i++) {
          facts += '<div><dt>' + esc(heads[i].textContent) + '</dt><dd' + (cells[i].classList.contains('pos') ? ' class="pos"' : '') + '>' +
                   esc(cells[i].textContent.trim()) + '</dd></div>';
        }
        title = cells[0].textContent.trim();
        body.innerHTML = '<h3 class="aside-card__title">' + esc(title) + '</h3>' +
          '<dl class="pull__facts">' + facts + '</dl>' +
          '<p class="body-copy">' + esc(el.getAttribute('data-desc') || '') + '</p>' +
          '<p class="pull__note">Historical backtest on demo capital, rules held fixed. Past performance is not indicative of future results.</p>';
      } else if (k.type === 'photo') {
        /* a travel card: the picture (or the state mark) fills the card, with a row of thumbnails when there is more than one */
        title = (el.getAttribute('aria-label') || '').split(', pull')[0];
        var isHist = el.classList.contains('hist__stop'); /* a history stop captions the card with its own line */
        var stEl = el.querySelector('.travel__st');
        var status = isHist || !stEl ? '' : stEl.textContent;
        var items = travelMedia(el);
        var frame = document.createElement('div');
        frame.className = 'pull__photo';
        var note = document.createElement('p');
        note.className = 'pull__note';
        body.classList.add('pull__body--photo');
        if (el.classList.contains('ugc-shot__card')) body.classList.add('pull__body--shot'); /* a screenshot is shown whole, never cropped */
        body.textContent = '';
        body.appendChild(frame);
        var thumbs = null, show = null;
        if (items.length) {
          var buttons = [];
          show = function (i) {
            var m = items[i], node;
            frame.textContent = '';
            if (m.video) {
              node = document.createElement('video');
              node.controls = true;
              node.loop = true;
              node.muted = true; /* starts silent, the controls turn the sound on */
              if (!reduceMotion) node.autoplay = true;
              node.setAttribute('playsinline', '');
              node.preload = 'metadata';
              node.poster = m.poster;
              node.src = m.src;
              node.setAttribute('aria-label', m.alt);
              limitPlays(node); /* the pulled card stops a forgotten clip after 5 plays too, and the play button starts it again */
            } else {
              node = new Image();
              node.src = m.src;
              node.alt = m.alt;
            }
            frame.appendChild(node);
            note.textContent = isHist ? el.querySelector('.hist__text').textContent : (status ? status + ' · ' + m.alt : m.alt);
            buttons.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
          };
          if (items.length > 1) {
            thumbs = document.createElement('div');
            thumbs.className = 'pull__thumbs';
            thumbs.setAttribute('role', 'group');
            thumbs.setAttribute('aria-label', 'Photos from ' + title);
            items.forEach(function (m, i) {
              var b = thumbButton(m, m.video ? 'Play the clip, ' : 'Show ');
              b.addEventListener('click', function () { show(i); });
              buttons.push(b);
              thumbs.appendChild(b);
            });
          }
          show(Math.min(S.start || 0, items.length - 1));
        } else {
          var art = el.querySelector('.travel__art').cloneNode(true);
          art.className = 'pull__photo';
          body.replaceChild(art, frame);
          note.textContent = status;
        }
        if (thumbs) body.appendChild(thumbs);
        body.insertAdjacentHTML('beforeend', '<h3 class="aside-card__title">' + esc(title) + '</h3>');
        body.appendChild(note);
        /* a history stop can carry the place's own website, shown under the description */
        if (isHist && el.getAttribute('data-url')) {
          var site = document.createElement('a');
          site.className = 'pull__link';
          site.href = el.getAttribute('data-url');
          site.target = '_blank';
          site.rel = 'noopener noreferrer';
          site.innerHTML = 'Visit the website <span aria-hidden="true">&#8599;</span>';
          body.appendChild(site);
        }
      } else {
        body.innerHTML = el.innerHTML;
        if (k.type === 'feature') body.classList.add('pull__body--feature');
        if (k.kind === 'Program') body.classList.add('pull__body--prog');
        if (k.kind === 'Leadership') body.classList.add('pull__body--row');
        if (el.classList.contains('panel')) body.classList.add('pull__body--panel');
        if (el.classList.contains('resume-strip')) body.classList.add('pull__body--resume'); /* the QR code, big and centred */
        Array.prototype.forEach.call(body.querySelectorAll('[id], [tabindex]'), function (n) { n.removeAttribute('id'); n.removeAttribute('tabindex'); });
        var h = body.querySelector('.project__name, .aside-card__title, .feature__role, .row__title, .panel__title, .resume-strip__title');
        if (h && k.kind === 'Leadership' && h.firstChild) title = h.firstChild.textContent.trim(); /* the small line under the role stays out of the title */
        else title = h ? textOf(h) : '';
        /* a card can keep a picture back until it is pulled out. data-pull-photo is the file and data-pull-photo-pos picks the part that shows */
        var pic = el.getAttribute('data-pull-photo');
        if (pic) {
          var pf = document.createElement('figure');
          pf.className = 'pull__pic';
          var pim = new Image();
          pim.src = pic;
          pim.alt = el.getAttribute('data-pull-photo-alt') || '';
          pim.style.objectPosition = el.getAttribute('data-pull-photo-pos') || '50% 50%';
          pf.appendChild(pim);
          body.insertBefore(pf, body.firstChild);
        }
      }
      var group = el.getAttribute('data-pull-group');
      var all = Array.prototype.slice.call(document.querySelectorAll(group ? '[data-pull-group="' + group + '"]' : k.sel))
        .filter(function (n) { return n.getAttribute('data-pull') !== 'Next stop'; });
      numEl.textContent = el.getAttribute('data-pull-no') ? el.getAttribute('data-pull-no') : k.kind === 'Next stop' ? 'Up next' : all.length < 2 ? 'Snapshot' : 'No. ' + pad(all.indexOf(el) + 1) + ' / ' + pad(all.length);
      kindEl.textContent = k.kind;
      var camp = el.closest('[data-camp]');
      campEl.textContent = camp ? 'Camp ' + pad(+camp.getAttribute('data-camp')) + ' · ' + fmt(camp.getAttribute('data-alt')) + ' ft' : '';
      dialog.setAttribute('aria-label', (k.kind + ': ' + title).replace(/\s+/g, ' '));
    };

    /* size the card to the screen: width first, then scale down if it is taller than the view */
    var layout = function () {
      var w = Math.min(window.innerWidth * 0.92, S.wide ? 540 : 440);
      flt.style.width = w + 'px';
      flt.style.setProperty('--pw', w + 'px');
      var h = card.offsetHeight;
      var fit = Math.max(0.55, Math.min(1, (window.innerHeight - 175) / h));
      stage.style.width = (w * fit) + 'px';
      stage.style.height = (h * fit) + 'px';
      flt.style.marginLeft = (-w / 2) + 'px';
      flt.style.marginTop = (-h / 2) + 'px';
      flt.style.scale = fit;
    };

    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var tweenTo = function (to, ms, done) {
      S.vy = 0;
      if (reduceMotion) { S.tween = null; S.ry = to; if (done) done(); return; }
      S.tween = { from: S.ry, to: to, t0: performance.now(), ms: ms, done: done };
    };
    var snap180 = function () { return Math.round(S.ry / 180) * 180; };
    /* a 1.5 second sweep every 5.2 seconds, first one just after the card lands (reduced motion keeps the line off the card) */
    var idleSweep = function (now) {
      if (reduceMotion) return -80;
      var p = ((now - S.t0 + 3700) % 5200) / 1500;
      return p < 1 ? -80 + ease(p) * 260 : -80;
    };
    var flip = function (dir) { tweenTo(snap180() + 180 * dir, 650); };

    var frame = function (now) {
      if (!S.open && !S.closing) return;
      if (S.tween) {
        var p = Math.min((now - S.tween.t0) / S.tween.ms, 1);
        S.ry = S.tween.from + (S.tween.to - S.tween.from) * ease(p);
        if (p >= 1) { var cb = S.tween.done; S.tween = null; if (cb) cb(); }
      } else if (S.dragging) {
        S.vy *= 0.85; /* only recent motion counts as the throw */
      } else if (!reduceMotion) {
        if (Math.abs(S.vy) > 0.05) { S.ry += S.vy; S.vy *= 0.94; }
        else { S.vy = 0; S.ry += (snap180() - S.ry) * 0.12; } /* settle face-on */
      }
      if (!S.dragging) S.rx += ((reduceMotion ? 0 : S.tiltX) - S.rx) * 0.12;
      var ry = S.ry + (S.tween || S.dragging || reduceMotion ? 0 : S.tiltY);
      card.style.transform = 'rotateX(' + S.rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      var m = ((ry % 360) + 360) % 360;
      /* iOS lets a video show through the back of a turned card, so the front is hidden once it faces away */
      card.classList.toggle('is-back', m > 90 && m < 270);
      /* a clip stops while the card rests on its back, and carries on when the front comes round again */
      var backUp = Math.abs(Math.round((S.tween ? S.tween.to : snap180()) / 180)) % 2 === 1;
      Array.prototype.forEach.call(body.querySelectorAll('video'), function (v) {
        if (backUp) { if (!v.paused) { v.dataset.flipPaused = '1'; v.pause(); } }
        else if (v.dataset.flipPaused) {
          delete v.dataset.flipPaused;
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      });
      /* the glare follows the mouse while the card floats, sweeps across while it turns, and when nobody is pointing at the card
         a silver line still crosses it every few seconds (idleSweep) instead of resting off the card for good */
      if (!S.tween && !S.dragging && finePointer) {
        S.shine += ((S.shineT <= -79 ? idleSweep(now) : S.shineT) - S.shine) * 0.15;
      } else if (!S.tween && !S.dragging && Math.abs(S.vy) < 0.05 && Math.abs(snap180() - S.ry) < 1) {
        S.shine += (idleSweep(now) - S.shine) * 0.3;
      } else S.shine = ((m % 180) / 180) * 260 - 80;
      card.style.setProperty('--shine', S.shine.toFixed(1));
      S.raf = requestAnimationFrame(frame);
    };

    /* where the card flies from and back to */
    var flight = function (el) {
      var sr = el.getBoundingClientRect(), cr = fly.getBoundingClientRect();
      var sc = Math.max(0.3, Math.min(1.1, Math.min(sr.width / cr.width, (sr.height / cr.height) * 1.2)));
      return 'translate(' + ((sr.left + sr.width / 2) - (cr.left + cr.width / 2)) + 'px,' +
             ((sr.top + sr.height / 2) - (cr.top + cr.height / 2)) + 'px) scale(' + sc + ')';
    };

    var open = function (el, start) {
      var k = kindOf(el);
      if (!k || S.open || S.closing) return;
      S.start = start || 0; /* which picture a travel card opens on */
      S.src = el;
      S.last = document.activeElement;
      build(el, k);
      pull.hidden = false;
      root.classList.add('is-pulling');
      S.ry = 0; S.rx = 0; S.vy = 0; S.tiltX = 0; S.tiltY = 0; S.tween = null;
      S.shine = -80; S.shineT = -80; S.t0 = performance.now(); S.wide = k.type === 'feature' && !el.classList.contains('resume-strip');
      card.classList.remove('is-back');
      card.style.transform = '';
      layout();
      pull.classList.remove('is-bagged');
      void pull.offsetWidth;
      pull.classList.add('is-bagged');
      el.classList.add('is-pulled');
      if (!reduceMotion) {
        fly.style.transition = 'none';
        fly.style.transform = flight(el);
        fly.style.opacity = '0';
        void fly.offsetWidth;
        fly.style.transition = 'transform .75s cubic-bezier(.2,.85,.25,1.08), opacity .2s ease';
        fly.style.transform = 'translate(0,0) scale(1)';
        fly.style.opacity = '1';
        tweenTo(360, 1100, function () { S.ry = 0; });
      }
      S.open = true;
      cancelAnimationFrame(S.raf);
      S.raf = requestAnimationFrame(frame);
      requestAnimationFrame(function () { pull.classList.add('is-on'); });
      dialog.focus({ preventScroll: true });
    };

    var close = function () {
      if (!S.open) return;
      S.open = false;
      S.closing = true;
      S.dragging = false;
      drag = null;
      card.classList.remove('is-dragging');
      pull.classList.remove('is-on');
      Array.prototype.forEach.call(body.querySelectorAll('video'), function (v) { v.pause(); });
      var finish = function () {
        S.closing = false;
        pull.classList.remove('is-bagged');
        cancelAnimationFrame(S.raf);
        pull.hidden = true;
        root.classList.remove('is-pulling');
        fly.style.transition = 'none';
        fly.style.transform = '';
        fly.style.opacity = '';
        if (S.src) S.src.classList.remove('is-pulled');
        if (S.last && S.last.focus) S.last.focus({ preventScroll: true });
        S.src = null;
      };
      if (reduceMotion || !S.src) { finish(); return; }
      fly.style.transition = 'transform .5s cubic-bezier(.5,0,.75,.2), opacity .4s ease .1s';
      fly.style.transform = flight(S.src);
      fly.style.opacity = '0';
      tweenTo(Math.round(S.ry / 360) * 360, 500);
      setTimeout(finish, 540);
    };

    /* click a card to pull it out */
    document.addEventListener('click', function (e) {
      if (S.open || S.closing) return;
      var el = e.target.closest && e.target.closest(SRC);
      if (!el || !el.classList.contains('pullable')) return;
      var inner = e.target.closest('a, button');
      if (inner && inner !== el) return; /* links and buttons inside a card keep doing their own job */
      if (window.getSelection && String(window.getSelection())) return; /* selecting text is not a click */
      open(el);
    });
    /* the thumbnails under the travel dots open that place's card on the picture that was tapped */
    document.addEventListener('pull:open', function (e) {
      if (e.detail && e.detail.el) open(e.detail.el, e.detail.index);
    });
    document.addEventListener('keydown', function (e) {
      if (S.open || S.closing) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target;
      if (!t.classList || !t.classList.contains('pullable')) return;
      e.preventDefault();
      open(t);
    });

    /* drag to spin, tap to flip */
    var drag = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      if (e.target.closest('a, button, video')) return;
      drag = { id: e.pointerId, lx: e.clientX, ly: e.clientY, moved: 0, t0: performance.now() };
      S.dragging = true;
      S.tween = null;
      S.vy = 0;
      card.classList.add('is-dragging');
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    });
    card.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly;
      drag.lx = e.clientX; drag.ly = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      S.ry += dx * 0.7;
      S.vy = dx * 0.7;
      S.rx = Math.max(-28, Math.min(28, S.rx - dy * 0.25));
    });
    var endDrag = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var wasTap = drag.moved < 6 && performance.now() - drag.t0 < 450;
      drag = null;
      S.dragging = false;
      card.classList.remove('is-dragging');
      if (wasTap) flip(1);
      else if (reduceMotion) { S.vy = 0; S.ry = snap180(); }
    };
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);

    /* the card leans toward the pointer while it floats (fine pointers only) */
    if (finePointer) {
      pull.addEventListener('pointermove', function (e) {
        if (!S.open || S.dragging) return;
        var r = card.getBoundingClientRect();
        var nx = Math.max(-1.2, Math.min(1.2, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        var ny = Math.max(-1.2, Math.min(1.2, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        S.tiltY = nx * 16;
        S.tiltX = -ny * 13;
        S.shineT = Math.max(-30, Math.min(110, ((e.clientX - r.left) / r.width) * 100 - 16));
      });
      pull.addEventListener('pointerleave', function () { S.tiltX = 0; S.tiltY = 0; S.shineT = -80; });
    }

    spinBtn.addEventListener('click', function () { reduceMotion ? flip(1) : tweenTo(snap180() + 360, 1100); });
    closeBtn.addEventListener('click', close);
    pull.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-pull-close') || e.target === dialog || e.target === stage) close();
    });
    pull.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) {
      if (!S.open) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); flip(1); }
      else if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(dialog.querySelectorAll('a[href], button'), function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }, true);
    window.addEventListener('resize', function () { if (S.open) layout(); });
  })();

  /* ---- Carousels: the card in the middle is the active one, dots and arrows move the track ---- */
  var carousel = function (o) {
    var track = document.getElementById(o.track);
    var dotsBox = document.getElementById(o.dots);
    if (!track || !dotsBox) return;
    var cards = Array.prototype.slice.call(track.querySelectorAll(o.cards));
    var prevBtn = document.getElementById(o.prev);
    var nextBtn = document.getElementById(o.next);
    var current = 0;
    var go = function (i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var c = cards[i];
      track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var dots = cards.map(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'travel__dot';
      b.setAttribute('aria-label', 'Go to ' + (c.getAttribute('aria-label') || '').split(', pull')[0]);
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      return b;
    });
    var update = function () {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bestD = Infinity;
      cards.forEach(function (c, i) {
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      current = best;
      cards.forEach(function (c, i) { c.classList.toggle('is-active', i === best); });
      dots.forEach(function (d, i) {
        if (i === best) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (o.onActive) o.onActive(best, cards);
    };
    var queued = false;
    track.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { update(); queued = false; });
    }, { passive: true });
    /* the arrows never run out, past the last card the next arrow starts over at the first and the previous arrow on the first goes to the last */
    if (prevBtn) prevBtn.addEventListener('click', function () { go((current - 1 + cards.length) % cards.length); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go((current + 1) % cards.length); });
    window.addEventListener('resize', update);
    update();
  };

  /* travel: the strip under the dots shows the pictures from whichever place is in the middle */
  (function () {
    var shotCap = document.getElementById('travelShotCap');
    var shotBox = document.getElementById('travelThumbs');
    var shownFor = -1;
    var renderShots = function (i, cards) {
      if (!shotCap || !shotBox || i === shownFor) return;
      shownFor = i;
      var c = cards[i], items = travelMedia(c);
      var place = (c.getAttribute('aria-label') || '').split(', pull')[0];
      shotBox.textContent = '';
      var upNext = c.classList.contains('travel__card--next'); /* the globe on the next stop is a stand-in, so it stays out of the strip */
      if (upNext || !items.length) {
        shotCap.textContent = upNext ? 'No photos yet. Those come after the trip.' : 'Photos from here are on the way.';
        return;
      }
      var n = items.filter(function (m) { return !m.video; }).length;
      var clip = items.length - n;
      shotCap.textContent = place + ' \u00b7 ' + n + (n === 1 ? ' photo' : ' photos') + (clip ? (clip === 1 ? ' and a clip' : ' and ' + clip + ' clips') : '');
      items.forEach(function (m, idx) {
        var b = thumbButton(m, m.video ? 'Play the clip, ' : 'Open photo, ');
        b.addEventListener('click', function () {
          document.dispatchEvent(new CustomEvent('pull:open', { detail: { el: c, index: idx } }));
        });
        shotBox.appendChild(b);
      });
    };
    carousel({ track: 'travelTrack', dots: 'travelDots', prev: 'travelPrev', next: 'travelNext', cards: '.travel__card', onActive: renderShots });
  })();

  /* jazz styles: the four pills sit side by side and the artists drop down under the row.
     A tap or click opens that one and closes the others, a mouse hover opens it too, and keyboard focus is handled in the stylesheet */
  (function () {
    var rows = Array.prototype.slice.call(document.querySelectorAll('.lo-genres > div'));
    var closeOthers = function (keep) {
      rows.forEach(function (r) {
        if (r === keep) return;
        clearTimeout(r._t);
        r.classList.remove('is-hover', 'is-open');
        var b = r.querySelector('button');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    };
    rows.forEach(function (row) {
      var btn = row.querySelector('button');
      if (!btn) return;
      row.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(row._t);
        closeOthers(row);
        row.classList.add('is-hover');
      });
      /* a short pause before it closes lets the pointer cross the small gap from the pill down to its panel */
      row.addEventListener('pointerleave', function () {
        row._t = setTimeout(function () { row.classList.remove('is-hover'); }, 220);
      });
      btn.addEventListener('click', function () {
        var open = !row.classList.contains('is-open');
        rows.forEach(function (r) {
          r.classList.remove('is-open');
          var b = r.querySelector('button');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
  })();

  /* history slides the same way */
  carousel({ track: 'histTrack', dots: 'histDots', prev: 'histPrev', next: 'histNext', cards: '.hist__stop' });

  /* ---- The question: a mailto that opens the visitor's email app with their answer ready to send ---- */
  (function () {
    var form = document.getElementById('askForm');
    var link = document.querySelector('#contact a[href^="mailto:"]'); /* the address that is on the contact section */
    if (!form || !link) return;
    var ans = document.getElementById('askAnswer');
    var who = document.getElementById('askName');
    var note = document.getElementById('askNote');
    var to = link.getAttribute('href').replace('mailto:', '').split('?')[0];
    var sendBtn = form.querySelector('button[type="submit"]');
    /* an answer needs at least 3 letters or numbers before it can be sent */
    var enough = function () { return (ans.value.match(/[\p{L}\p{N}]/gu) || []).length >= 3; };
    var sync = function () { if (sendBtn) sendBtn.setAttribute('aria-disabled', enough() ? 'false' : 'true'); };
    ans.addEventListener('input', function () { ans.classList.remove('is-invalid'); note.textContent = ''; sync(); });
    sync();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var answer = ans.value.trim();
      if (!enough()) {
        ans.classList.add('is-invalid');
        note.textContent = answer ? 'Your answer needs at least 3 letters or numbers before it can be sent.' : 'Write your answer first, then send it.';
        ans.focus();
        return;
      }
      var name = who.value.trim();
      var text = answer + (name ? '\n\nFrom ' + name : '');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('What surprised me about Josh the most') +
        '&body=' + encodeURIComponent(text);
      note.textContent = 'Opening your email app with your answer ready to send.';
      setTimeout(function () {
        note.textContent = 'If nothing opened, copy your answer and email it to ' + to + '. ';
        var copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'lo-link';
        copy.textContent = 'Copy answer';
        copy.addEventListener('click', function () {
          var done = function () { copy.textContent = 'Copied'; };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { ans.select(); });
          else ans.select();
        });
        note.appendChild(copy);
      }, 1800);
    });
  })();
})();
