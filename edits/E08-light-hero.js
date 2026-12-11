/* E08 · Переключатель версий хиро «Тёмная · Светлая» — правый нижний угол. Светлая ставит класс html.ww-light
   (стили — E08-light-hero.css). Выбор помнится в браузере (localStorage ww-hero-theme). */
(function () {
  var KEY = 'ww-hero-theme', box = null;
  function apply(light) {
    document.documentElement.classList.toggle('ww-light', light);
    localStorage.setItem(KEY, light ? 'light' : 'dark');
    if (box) box.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.dataset.v === 'light') === light));
    });
  }
  function on() {
    // Владелец 11.12.2026: «тёмную тему тоже не нужно» — пока скрыта: всегда светлая, переключатель только с ?edits.
    if (!/[?&]edits\b/.test(location.search)) { document.documentElement.classList.add('ww-light'); return; }
    if (box) return;
    box = document.createElement('div');
    box.id = 'ww-theme';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Версия хиро');
    [['dark', 'Тёмная'], ['light', 'Светлая']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.v = o[0]; b.textContent = o[1];
      b.onclick = function () { apply(o[0] === 'light'); };
      box.append(b);
    });
    document.body.append(box);
    apply(localStorage.getItem(KEY) === 'light');
  }
  function off() {
    document.documentElement.classList.remove('ww-light');
    if (box) { box.remove(); box = null; }
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E08 = { title: 'Вторая версия хиро — светлая, как у Mandala (переключатель справа внизу)', on: on, off: off };
})();
