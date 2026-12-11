/* E10 · Мягкий вязкий скролл, как на titan.com
   Просьба владельца 11.12.2026: «сделай ещё мягкий вязкий скролл, как на Титане».
   Titan крутит страницу библиотекой Lenis (класс lenis на html): колесо задаёт цель, страница догоняет её затуханием.
   Библиотека не скачивается — здесь то же короткой своей версией. Затухание экспоненциальное, а не кривая анимации:
   за кадр (60 fps) страница проходит 8% оставшегося пути (у Lenis по умолчанию 10%; 8% — чуть вязче).
   Только колесо и тачпад; касание на телефоне — родная прокрутка (у Titan так же). Колесо внутри прокручиваемого блока
   (меню, список) не перехватывается; ctrl + колесо — масштаб браузера, не трогается. При reduced motion выключено. */
(function () {
  var LERP = 0.08, K = -Math.log(1 - LERP) * 60;
  var cur = 0, tgt = 0, raf = 0, last = 0, live = false;
  var root = document.documentElement;
  function max() { return root.scrollHeight - innerHeight; }
  function locked() {
    return getComputedStyle(root).overflowY === 'hidden' || getComputedStyle(document.body).overflowY === 'hidden';
  }
  function inner(el, d) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      var o = getComputedStyle(el).overflowY;
      if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (d < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      }
    }
    return false;
  }
  function step(t) {
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    cur += (tgt - cur) * (1 - Math.exp(-K * dt));
    if (Math.abs(tgt - cur) < 0.5) cur = tgt;
    window.scrollTo({ top: cur, behavior: 'instant' });
    raf = cur !== tgt ? requestAnimationFrame(step) : 0;
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } cur = tgt = scrollY; }
  function wheel(e) {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (!d || locked() || inner(e.target, d)) return;
    e.preventDefault();
    if (!raf) { cur = tgt = scrollY; }
    tgt = Math.max(0, Math.min(max(), tgt + d));
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function native() { if (!raf) cur = tgt = scrollY; }
  function on() {
    if (live || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    live = true; cur = tgt = scrollY;
    root.classList.add('ww-smooth');
    addEventListener('wheel', wheel, { passive: false });
    addEventListener('scroll', native, { passive: true });
    addEventListener('keydown', stop); addEventListener('pointerdown', stop); addEventListener('touchstart', stop, { passive: true });
  }
  function off() {
    if (!live) return;
    live = false; stop();
    root.classList.remove('ww-smooth');
    removeEventListener('wheel', wheel); removeEventListener('scroll', native);
    removeEventListener('keydown', stop); removeEventListener('pointerdown', stop); removeEventListener('touchstart', stop);
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E10 = { title: 'Мягкий вязкий скролл колесом, как на Titan (Lenis)', on: on, off: off };
})();
