/* Панель правок копии: левый нижний угол, галочка включает правку, клавиша E — все сразу. Выбор помнится в браузере.
   Правка — пара файлов edits/E??-*.css и/или .js; js регистрирует window.WWEdit.E?? = { title, on, off }. */
(function () {
  var KEY = 'ww-edits-off';
  var off = JSON.parse(localStorage.getItem(KEY) || '[]');
  function css(id) { return document.querySelector('link[data-edit="' + id + '"]'); }
  function set(id, en) {
    var l = css(id); if (l) l.disabled = !en;
    var e = (window.WWEdit || {})[id];
    if (e) en ? e.on() : e.off();
    off = off.filter(function (x) { return x !== id; }); if (!en) off.push(id);
    localStorage.setItem(KEY, JSON.stringify(off));
  }
  function ids() {
    var s = new Set(Object.keys(window.WWEdit || {}));
    document.querySelectorAll('link[data-edit]').forEach(function (l) { s.add(l.dataset.edit); });
    return [...s].sort();
  }
  function build() {
    var p = document.createElement('div');
    p.id = 'ww-edits';
    p.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;font:12px/1.5 system-ui;background:#fff;color:#111;' +
      'border-radius:12px;padding:8px 12px;box-shadow:0 8px 32px rgba(0,0,0,.18);max-width:320px';
    var h = document.createElement('div'); h.textContent = 'Правки  ·  E — все'; h.style.cssText = 'font-weight:600;margin-bottom:4px;cursor:pointer';
    var list = document.createElement('div');
    h.onclick = function () { list.hidden = !list.hidden; };
    p.append(h, list);
    ids().forEach(function (id) {
      var e = (window.WWEdit || {})[id], l = css(id);
      var row = document.createElement('label'); row.style.cssText = 'display:flex;gap:6px;align-items:center;cursor:pointer';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = off.indexOf(id) < 0; cb.dataset.id = id;
      cb.onchange = function () { set(id, cb.checked); };
      row.append(cb, document.createTextNode(id + ' · ' + ((e && e.title) || (l && l.dataset.title) || '')));
      list.append(row);
    });
    document.body.append(p);
    addEventListener('keydown', function (ev) {
      if (ev.key !== 'e' && ev.key !== 'E' || /input|textarea/i.test(ev.target.tagName)) return;
      var boxes = [...p.querySelectorAll('input')], any = boxes.some(function (b) { return b.checked; });
      boxes.forEach(function (b) { b.checked = !any; set(b.dataset.id, !any); });
    });
  }
  /* Панель и выбор правок — только с ?edits в адресе. Без него все правки включены, выбор из браузера не читается
     (владелец 11.12.2026: «убери галочки… пока только скрой»). */
  var DEV = /[?&]edits\b/.test(location.search);
  function run(id) { var l = css(id); if (l) l.disabled = false; var e = (window.WWEdit || {})[id]; if (e) e.on(); }
  /* Страница показывается только после того, как правки применены (класс ww-ready; скрытие — в <head>, см. tools/edits.py).
     Владелец 11.12.2026: «когда обновляешь страницу, на хиро фоне старый фон и мусор — убери всё». */
  function ready() { requestAnimationFrame(function () { document.documentElement.classList.add('ww-ready'); }); }
  function start() {
    if (!DEV) { ids().forEach(run); ready(); return; }
    ids().forEach(function (id) { set(id, off.indexOf(id) < 0); }); build(); ready();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
