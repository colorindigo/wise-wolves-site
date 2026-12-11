/* Парный скрипт E16: врезка «One private app…» и сцена с двумя 3D-телефонами (media/e16/scene.js).
   Сцена — модуль three.js; грузится, когда блок подходит к экрану (за 600 px), и выключается вместе с правкой.
   Кнопка «Explore the membership» — круглая кнопка E03: её цвета E03 снимает при загрузке, поэтому здесь они
   выставляются явно — белая на чёрном (правка включена) и тёмная на белом (выключена).
   Инверсия шапки над секцией снята (владелец 11.12.2026: «тут чёрный убираем, пусть как раньше белая была»). */
(function () {
  var src = document.currentScript && document.currentScript.src;
  var SCENE = new URL('../media/e16/scene.js', src || location.href).href;
  var view = null, io = null, alive = 0;
  function sec() { return document.querySelector('.platform.platform--white'); }
  function paintLink(dark) {
    var a = document.querySelector('.platform--white .platform__link');
    if (!a) return;
    var fill = dark ? '#fff' : 'rgb(11, 31, 46)', lab = dark ? 'rgb(11, 31, 46)' : '#fff';
    if (!a.classList.contains('wbBtn')) return;
    // Только переменные E03. Заливка в style с !important перебивала прозрачный фон наведения: надпись цвета заливки
    // пропадала на заливке (владелец 11.12.2026: «ховеры на кнопках уже 2 раза сломаны и не видно»).
    a.style.removeProperty('background-color'); a.style.removeProperty('color');
    a.style.setProperty('--wb-fill', fill); a.style.setProperty('--wb-lab', lab); a.style.setProperty('--wb-hv', fill);
  }
  function on() {
    var s = sec(); if (!s) return;
    s.classList.add('e16');
    var shots = s.querySelector('.platform__shots');
    if (!shots.querySelector('.e16-stage')) {
      var st = document.createElement('div'); st.className = 'e16-stage';
      st.setAttribute('role', 'img');
      st.setAttribute('aria-label', 'Two Wise Wolves app phones: tap the left one to go from the splash screen through onboarding into the home screen; the right one shows the home screen refreshing its balance and chart.');
      shots.append(st);
    }
    // E03 мог собрать кнопку раньше; после него — тоже (порядок правок в панели)
    paintLink(true); setTimeout(function () { paintLink(true); }, 0);
    var my = ++alive;
    io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect(); io = null;
      import(SCENE).then(function (m) {
        return m.mount(shots.querySelector('.e16-stage'), { cancelled: function () { return my !== alive; } });
      }).then(function (v) {
        if (!v) return;
        if (my !== alive) { v.destroy(); return; }
        view = v; window.__e16 = v;
      }).catch(function (e) { console.warn('E16', e); });
    }, { rootMargin: '600px 0px' });
    io.observe(shots);
  }
  function off() {
    alive++;
    if (io) { io.disconnect(); io = null; }
    if (view) { view.destroy(); view = null; window.__e16 = null; }
    var s = sec(); if (!s) return;
    s.classList.remove('e16');
    var st = s.querySelector('.e16-stage'); if (st) st.remove();
    paintLink(false);
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E16 = { title: 'Блок «One private app…» — секция на чёрном, два 3D-телефона: онбординг по клику и обновление главной', on: on, off: off };
})();
