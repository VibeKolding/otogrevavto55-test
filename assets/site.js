(function () {
  'use strict';
  var w = window, d = document, b = d.body;
  var EDIT = false;

  var YM = 51913466;
  function goal(n) { if (!EDIT && typeof w.ym === 'function') { try { w.ym(YM, 'reachGoal', n); } catch (e) {} } }
  if (!EDIT) {
    w.ym = w.ym || function () { (w.ym.a = w.ym.a || []).push(arguments); };
    w.ym.l = 1 * new Date();
    w.ym(YM, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
    var load = function () {};
    var idle = function () { if (w.requestIdleCallback) { w.requestIdleCallback(load, { timeout: 3000 }); } else { setTimeout(load, 1500); } };
    if (d.readyState === 'complete') { idle(); } else { w.addEventListener('load', idle); }
  }
  var cs = EDIT ? null : d.getElementById('o5-cs'), csb = d.getElementById('o5-cs-box'), csa = null;
  function picks(a) { return !!cs && a.getAttribute('href').indexOf('tel:') === 0 && !a.hasAttribute('data-zayavka') && !a.closest('#o5-cs,.o5-tels'); }
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) { return; }
    var h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-zayavka')) { setTimeout(function () { var l = d.getElementById('ld'); if (l && !l.hidden) { goal('zayavka_otkryta'); } }, 300); }
    else if (h.indexOf('tel:') === 0) { if (!picks(a)) { goal('zvonok'); } }
    else if (/^https:\/\/([a-z0-9-]+\.)?max\.ru\//.test(h)) { goal('max'); }
  }, true);

  var bar = d.getElementById('o5-bar'), act = d.getElementById('o5-heroact'), pg = d.getElementById('o5-page');
  if (bar) {
    if (!act || !('IntersectionObserver' in w)) { bar.classList.add('o5-on'); }
    else { new IntersectionObserver(function (e) { var x = e[e.length - 1]; bar.classList.toggle('o5-on', x.isIntersecting && x.intersectionRatio >= .98); }, { rootMargin: '100000px 0px -100% 0px', threshold: [0, .98, 1] }).observe(act); }
  }

  var hs = [].slice.call(d.querySelectorAll('image[data-h]')), hero = d.querySelector('.o5-hero-img');
  function fill() { hs.splice(0).forEach(function (x) { x.setAttribute('href', x.getAttribute('data-h')); x.removeAttribute('data-h'); }); w.removeEventListener('scroll', fill); }
  if (hs.length) { if (!hero || hero.complete) { fill(); } else { hero.addEventListener('load', fill); hero.addEventListener('error', fill); w.addEventListener('scroll', fill, { passive: true }); setTimeout(fill, 5000); } }
  [].forEach.call(d.querySelectorAll('.o5-word'), function (x) {
    if (!('IntersectionObserver' in w)) { x.classList.add('o5-on'); return; }
    var io = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { x.classList.add('o5-on'); io.disconnect(); } }, { rootMargin: '1200px 0px' }); io.observe(x);
  });
  var gl = d.querySelector('.o5-fact-glow');
  if (gl && 'IntersectionObserver' in w) { new IntersectionObserver(function (e) { gl.classList.toggle('o5-live', e[e.length - 1].intersectionRatio >= .6); }, { threshold: [0, .6] }).observe(gl); }

  var mn = d.getElementById('o5-menu'), mo = d.getElementById('o5-menu-o'), mx = d.getElementById('o5-menu-x');
  if (mn && mo && mx) {
    var mset = function (on, back) { mn.hidden = !on; b.classList.toggle('o5-lock', on); mo.setAttribute('aria-expanded', on ? 'true' : 'false'); if (pg && 'inert' in pg) { pg.inert = on; } if (on) { mx.focus({ preventScroll: true }); } else if (back) { mo.focus({ preventScroll: true }); } };
    mo.addEventListener('click', function () { mset(true); });
    mx.addEventListener('click', function () { mset(false, true); });
    mn.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('a') : null; if (a) { mset(false); } });
    d.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.keyCode === 27) && !mn.hidden) { mset(false, true); } });
    w.addEventListener('pageshow', function () { mset(false); });
  }

  if (cs && csb) {
    var csset = function (on, back) { if (cs.hidden === !on) { return; } cs.hidden = !on; b.classList.toggle('o5-lock', on); if (pg && 'inert' in pg) { pg.inert = on; } if (on) { csb.focus({ preventScroll: true }); } else if (back && csa) { (csa.getClientRects().length || !mo ? csa : mo).focus({ preventScroll: true }); } };
    w.o5call = function () { csa = null; csset(true); };
    [].forEach.call(d.querySelectorAll('a[href^="tel:"]'), function (a) { if (picks(a)) { a.setAttribute('aria-haspopup', 'dialog'); } });
    d.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null, a = t && t.closest('a[href]');
      if (a && picks(a)) { e.preventDefault(); csa = e.detail ? null : a; csset(true); return; }
      if (!t || cs.hidden) { return; }
      if (t.closest('[data-cs-x]')) { csset(false, true); } else if (t.closest('#o5-cs a')) { setTimeout(function () { csset(false); }, 500); }
    });
    d.addEventListener('keydown', function (e) {
      if (cs.hidden) { return; }
      if (e.key === 'Escape' || e.keyCode === 27) { e.stopPropagation(); csset(false, true); return; }
      if (e.key !== 'Tab') { return; }
      e.stopPropagation();
      var f = csb.querySelectorAll('a,button'), n = f.length, i = [].indexOf.call(f, d.activeElement);
      if (e.shiftKey ? i <= 0 : i === n - 1) { e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); }
    });
    w.addEventListener('pageshow', function () { csset(false); });
  }

  var cards = d.querySelector('.o5-cards'), cn = d.getElementById('o5-count-n'), ct = 0;
  if (cards && cn) {
    cards.addEventListener('scroll', function () {
      if (ct) { return; }
      ct = requestAnimationFrame(function () { ct = 0; var k = cards.children, s = k[1].offsetLeft - k[0].offsetLeft, i = Math.round(cards.scrollLeft / s) + 1; if (cards.scrollLeft + cards.clientWidth >= cards.scrollWidth - 4) { i = k.length; } cn.textContent = i; });
    });
  }

  var fw = d.getElementById('o5f'), fs = d.getElementById('o5f-scr'), fo = d.getElementById('o5f-open'), fe = d.getElementById('o5f-err'), fv = null;
  function fplay(t, far) {
    fe.hidden = true;
    if (!fv) {
      fv = d.createElement('video'); fv.controls = true; fv.preload = 'auto'; fv.setAttribute('playsinline', ''); fv.setAttribute('webkit-playsinline', ''); fv.setAttribute('aria-label', 'Ролик «Анатомия запуска»');
      fv.addEventListener('error', function () { if (fv) { fs.removeChild(fv); fv = null; fo.hidden = false; fe.hidden = false; } });
      fv.src = fw.getAttribute('data-film'); fs.appendChild(fv); fo.hidden = true; goal('rolik');
    }
    var v = fv;
    function go() { try { v.currentTime = t; } catch (x) {} }
    if (v.readyState > 0) { go(); } else if (t) { v.addEventListener('loadedmetadata', function on() { v.removeEventListener('loadedmetadata', on); go(); }); }
    var p = v.play(); if (p && p['catch']) { p['catch'](function () {}); }
    if (far) { var r = fs.getBoundingClientRect(), h = w.innerHeight; if (r.top < 0 || r.bottom > h) { w.scrollTo(0, Math.max(0, r.top + (w.pageYOffset || 0) - Math.max(0, (h - r.height) / 2))); } } else { v.focus({ preventScroll: true }); }
  }
  if (fw) {
    fo.addEventListener('click', function () { fplay(0); });
    fw.addEventListener('click', function (e) { var k = e.target.closest ? e.target.closest('[data-t]') : null; if (k) { fplay(+k.getAttribute('data-t'), true); } });
    d.addEventListener('click', function (e) { if (fv && e.target.closest && e.target.closest('a[href^="tel:"]')) { fv.pause(); } }, true);
  }

  if (b.classList.contains('o5-swipe')) {
    var up = b.getAttribute('data-up') || '/otogrevavto55-test/', sx = 0, sy = 0, dx = 0, on = 0, drag = 0;
    var goBack = function () { var r = d.referrer || ''; if (r && r.indexOf(location.protocol + '//' + location.host + '/') === 0 && history.length > 1) { history.back(); } else { location.href = up; } };
    var reset = function () { pg.style.transition = ''; pg.style.transform = ''; b.classList.remove('o5-drag'); };
    w.addEventListener('pageshow', reset);
    d.addEventListener('touchstart', function (e) { var l = d.getElementById('ld'); if (e.touches.length !== 1 || (l && !l.hidden) || (cs && !cs.hidden)) { on = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; drag = 0; on = 1; pg.style.transition = ''; }, { passive: true });
    d.addEventListener('touchmove', function (e) {
      if (!on) { return; } var x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy;
      if (!drag) { if (Math.abs(y) > 12 && Math.abs(y) >= Math.abs(x)) { on = 0; return; } if (x > 14 && x > Math.abs(y) * 1.6) { drag = 1; b.classList.add('o5-drag'); } else { return; } }
      dx = Math.max(0, x); pg.style.transform = 'translate3d(' + dx + 'px,0,0)';
    }, { passive: true });
    var end = function () { if (!drag) { on = 0; return; } on = 0; drag = 0; pg.style.transition = 'transform .2s ease-out'; if (dx > 90) { pg.style.transform = 'translate3d(100%,0,0)'; setTimeout(goBack, 190); } else { pg.style.transform = ''; setTimeout(reset, 220); } };
    d.addEventListener('touchend', end); d.addEventListener('touchcancel', end);
  }

  var an = d.getElementById('o5-ann'), until = an ? +an.getAttribute('data-until') : 0;
  if (until) { var left = until * 1000 - Date.now(); if (left <= 0) { an.hidden = true; } else if (left < 864e5) { setTimeout(function () { an.hidden = true; }, left); } }

})();
