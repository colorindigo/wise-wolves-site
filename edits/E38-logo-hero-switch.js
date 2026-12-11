/* E38 · Логотип в шапке переключает фон хиро: видео ↔ частицы (E27). Владелец 11.12.2026: «на лого в шапке будет не
   переходить в начало, а переключением между версией просто фона или партиклов». Клик по логотипу не уводит наверх:
   страница остаётся на месте, меняется только фон хиро. Частицы включаются своим стартом (разлетаются из центра),
   выключаются — гаснут за 0.5 с по кривой выхода, затем снимаются, под ними уже видео. Выбор пишется в адрес
   (?hero=particles), поэтому перезагрузка показывает ту же версию. */
(function () {
  var logo = null, label = null, busy = false;
  var EXIT = 'cubic-bezier(1, 0, 0.28, 1)';
  function setParam(onP) {
    var u = new URL(location.href);
    if (onP) u.searchParams.set('hero', 'particles'); else u.searchParams.delete('hero');
    history.replaceState(history.state, '', u);
  }
  function click(e) {
    var e27 = (window.WWEdit || {}).E27; if (!e27) return;
    e.preventDefault();
    if (busy) return;
    var cv = document.querySelector('.home-hero canvas.ww-particles');
    if (cv) {
      busy = true;
      setParam(false);
      var a = cv.animate([{ opacity: getComputedStyle(cv).opacity }, { opacity: 0 }], { duration: 500, easing: EXIT, fill: 'forwards' });
      a.finished.then(function () { e27.off(); busy = false; }, function () { e27.off(); busy = false; });
      document.documentElement.classList.remove('ww-particles-on');   // видео проявляется под гаснущими частицами
    } else {
      setParam(true);
      e27.on();
    }
  }
  function on() {
    if (logo) return;
    logo = document.querySelector('.site-header .wordmark'); if (!logo) return;
    label = logo.getAttribute('aria-label');
    logo.setAttribute('aria-label', 'Switch hero background');
    logo.addEventListener('click', click);
  }
  function off() {
    if (!logo) return;
    logo.removeEventListener('click', click);
    if (label != null) logo.setAttribute('aria-label', label);
    logo = null;
  }
  (window.WWEdit = window.WWEdit || {}).E38 = { title: 'Логотип в шапке переключает фон хиро: видео ↔ частицы', on: on, off: off };
})();
