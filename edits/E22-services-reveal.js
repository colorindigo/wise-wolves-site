/* Парный скрипт E22 (смысл — в E22-services-reveal.css). Сборку сайта (Remit.astro: класс is-assembling, обработчик
   прокрутки) не отключить извне — её обработчик анонимный. Поэтому: снимаются её классы и наклон, её запись сдвига и
   прозрачности перекрыта стилем, а её финальная перемотка (scrollTo на разницу верха секции и сцены) становится нулевой —
   сцена теперь стоит ровно у верха секции. Карточки выезжают порциями тем же механизмом классов, что E11 (wwP / wwP--in). */
(function () {
  var STEP = 120, DUR = 2000, io = null, cards = [];
  function wrap() { return document.querySelector('.puzzle-wrap[data-assemble]') || document.querySelector('.puzzle-wrap'); }
  function settle(el) { el.classList.remove('wwP', 'wwP--in'); el.style.removeProperty('--wwP-d'); }
  function seen(entries) {
    var list = [];
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
      io.unobserve(e.target);
      if (e.boundingClientRect.bottom <= 0) { settle(e.target); return; }
      list.push({ el: e.target, r: e.boundingClientRect });
    });
    if (!list.length) return;
    // Владелец 11.12.2026: «подгружай Brokerage вместе, чтоб дыры не было, со всеми блоками, а не пока до неё дошёл». Как
    // только въехала первая карточка, остальные (ещё не въехавшие) выезжают с ней одной порцией, по тому же шагу.
    cards.forEach(function (c) {
      if (!c.classList.contains('wwP') || c.classList.contains('wwP--in') || list.some(function (o) { return o.el === c; })) return;
      io.unobserve(c); list.push({ el: c, r: c.getBoundingClientRect() });
    });
    list.forEach(function (o) { o.r = o.el.getBoundingClientRect(); });   // все места — в один момент, иначе порядок рядов сбивается
    list.sort(function (a, b) { return a.r.top - b.r.top; });
    var rows = [];
    list.forEach(function (o) { var row = rows[rows.length - 1]; if (row && Math.abs(o.r.top - row[0].r.top) <= 24) row.push(o); else rows.push([o]); });
    var i = 0;
    rows.forEach(function (row) {
      row.sort(function (a, b) { return a.r.left - b.r.left; });
      row.forEach(function (o) {
        var el = o.el, d = Math.min(i++, 10) * STEP;
        el.style.setProperty('--wwP-d', d + 'ms');
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('wwP--in'); }); });
        setTimeout(function () { settle(el); }, d + DUR + 100);
      });
    });
  }
  function on() {
    var w = wrap(); if (!w || io) return;
    w.classList.remove('is-assembling', 'is-done'); w.classList.add('wwNoAsm');
    w.querySelectorAll('.puzzle-stage > *').forEach(function (c) { c.style.zoom = ''; });
    cards = [].slice.call(w.querySelectorAll('.puzzle__piece'));
    // текст внутри карточек — не отдельные порции E11 (класс без пары wwP--in не действует)
    setTimeout(function () { cards.forEach(function (c) { c.querySelectorAll('.wwP').forEach(function (x) { x.classList.remove('wwP'); }); }); }, 0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    io = new IntersectionObserver(seen, { rootMargin: '0px 0px -18% 0px' });
    cards.forEach(function (c) { c.classList.add('wwP'); io.observe(c); });
  }
  function off() {
    if (io) { io.disconnect(); io = null; }
    cards.forEach(settle); cards = [];
    var w = wrap(); if (w) w.classList.remove('wwNoAsm');
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E22 = { title: 'Карточки услуг: без сборки пазлом, появляются порциями, как весь контент', on: on, off: off };
})();
