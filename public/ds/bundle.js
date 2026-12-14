/* Tardigrade behaviours: slider, carousel, compare. Plain DOM, no dependencies. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function q(root, sel) { return root.querySelector(sel); }
  function qa(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  /* Hero slider: [data-tg-slider] > .tg-slider__track > .tg-slide; optional .tg-dots, [data-prev], [data-next]. */
  function slider(el, opts) {
    opts = opts || {};
    var track = q(el, '.tg-slider__track');
    var slides = qa(track, '.tg-slide');
    var dotsBox = q(el, '.tg-dots');
    var i = 0, timer = null;
    var interval = opts.interval != null ? opts.interval : Number(el.getAttribute('data-interval') || 6000);
    if (dotsBox && !dotsBox.children.length) {
      slides.forEach(function (_, n) {
        var b = document.createElement('button');
        b.className = 'tg-dot'; b.type = 'button'; b.setAttribute('aria-label', 'Slide ' + (n + 1));
        dotsBox.appendChild(b);
      });
    }
    var dots = dotsBox ? qa(dotsBox, '.tg-dot') : [];
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      slides.forEach(function (s, k) { s.setAttribute('aria-hidden', k !== i); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i); });
    }
    function play() { stop(); if (interval > 0 && !reduce) timer = setInterval(function () { go(i + 1); }, interval); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    qa(el, '[data-prev]').forEach(function (b) { b.addEventListener('click', function () { go(i - 1); play(); }); });
    qa(el, '[data-next]').forEach(function (b) { b.addEventListener('click', function () { go(i + 1); play(); }); });
    el.addEventListener('mouseenter', stop); el.addEventListener('mouseleave', play);
    el.addEventListener('focusin', stop);
    go(0); play();
    return { go: go, play: play, stop: stop };
  }

  /* Card carousel: [data-tg-carousel] with .tg-carousel__track; per-view from --per; buttons [data-prev]/[data-next] anywhere inside, or in the element named by data-controls. */
  function carousel(el) {
    var track = q(el, '.tg-carousel__track');
    var items = Array.prototype.slice.call(track.children);
    var scope = el.getAttribute('data-controls') ? document.getElementById(el.getAttribute('data-controls')) : el;
    var prev = qa(scope, '[data-prev]'), next = qa(scope, '[data-next]');
    var dotsBox = q(scope, '.tg-dots');
    var i = 0;
    function per() { return Math.max(1, Math.round(parseFloat(getComputedStyle(track).getPropertyValue('--per')) || 3)); }
    function max() { return Math.max(0, items.length - per()); }
    function go(n) {
      i = Math.min(Math.max(n, 0), max());
      var step = items[1] ? items[1].offsetLeft - items[0].offsetLeft : 0;
      track.style.transform = 'translateX(' + (-step * i) + 'px)';
      prev.forEach(function (b) { b.disabled = i === 0; });
      next.forEach(function (b) { b.disabled = i === max(); });
      if (dotsBox) qa(dotsBox, '.tg-dot').forEach(function (d, k) { d.setAttribute('aria-current', k === i); });
    }
    if (dotsBox && !dotsBox.children.length) {
      for (var k = 0; k <= max(); k++) {
        var b = document.createElement('button'); b.className = 'tg-dot'; b.type = 'button'; b.setAttribute('aria-label', 'Go to ' + (k + 1));
        (function (n) { b.addEventListener('click', function () { go(n); }); })(k);
        dotsBox.appendChild(b);
      }
    }
    prev.forEach(function (b) { b.addEventListener('click', function () { go(i - 1); }); });
    next.forEach(function (b) { b.addEventListener('click', function () { go(i + 1); }); });
    window.addEventListener('resize', function () { go(i); });
    go(0);
    return { go: go };
  }

  /* Before/after: [data-tg-compare]; drag, click or arrow keys on the handle move --pos. */
  function compare(el) {
    var handle = q(el, '.tg-compare__handle');
    var pos = 50, dragging = false;
    function set(p) {
      pos = Math.min(100, Math.max(0, p));
      el.style.setProperty('--pos', pos + '%');
      if (handle) handle.setAttribute('aria-valuenow', Math.round(pos));
    }
    function fromEvent(e) { var r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); }
    el.addEventListener('pointerdown', function (e) { dragging = true; el.setPointerCapture(e.pointerId); fromEvent(e); });
    el.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    el.addEventListener('pointerup', function () { dragging = false; });
    if (handle) handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { set(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { set(pos + 5); e.preventDefault(); }
    });
    set(Number(el.getAttribute('data-start') || 50));
    return { set: set };
  }

  function init(root) {
    root = root || document;
    qa(root, '[data-tg-slider]').forEach(function (el) { if (!el._tg) el._tg = slider(el); });
    qa(root, '[data-tg-carousel]').forEach(function (el) { if (!el._tg) el._tg = carousel(el); });
    qa(root, '[data-tg-compare]').forEach(function (el) { if (!el._tg) el._tg = compare(el); });
  }

  window.Tardigrade = { slider: slider, carousel: carousel, compare: compare, init: init };
})();
