/* Парный скрипт E21: карточки Insights появляются по одной, слева направо. Владелец 11.12.2026: «инсайты появляются
   стрёмно — чтоб друг за другом, а не кучей и дёргано». Было (E11): лента — одна порция, все карточки выезжали разом.
   Стало: когда лента поднялась на 18 % экрана, карточки выезжают классами E11 (wwP / wwP--in: 60 px снизу за 2 с,
   проявление 1.6 с) с шагом 120 мс слева направо — и те, что за правым краем ленты, тоже, по времени, а не по видимости:
   иначе они не пересекли бы экран и остались бы невидимыми. */
(function () {
  var STEP = 120, DUR = 2000, io = null, cards = [], timers = [];
  function settle(el) { el.classList.remove('wwP', 'wwP--in'); el.style.removeProperty('--wwP-d'); }
  function on() {
    var rail = document.querySelector('.newsroom .newsroom__rail');
    if (!rail || io) return;
    rail.classList.remove('wwP', 'wwP--in'); rail.style.removeProperty('--wwP-d');   // порция E11 ленты целиком
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cards = [].slice.call(rail.querySelectorAll('.article'));
    cards.forEach(function (c) { c.classList.add('wwP'); });
    io = new IntersectionObserver(function (es) {
      var e = es[0];
      if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
      io.disconnect(); io = null;
      if (e.boundingClientRect.bottom <= 0) { cards.forEach(settle); return; }
      cards.forEach(function (c, i) {
        var d = i * STEP;
        c.style.setProperty('--wwP-d', d + 'ms');
        requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('wwP--in'); }); });
        timers.push(setTimeout(function () { settle(c); }, d + DUR + 100));
      });
    }, { rootMargin: '0px 0px -18% 0px' });
    io.observe(rail);
  }
  function off() {
    if (io) { io.disconnect(); io = null; }
    timers.forEach(clearTimeout); timers = [];
    cards.forEach(settle); cards = [];
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E21 = { title: 'Insights: карточки как карточки услуг, лента во всю ширину, появление по одной', on: on, off: off };
})();
