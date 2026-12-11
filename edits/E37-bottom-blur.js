/* E37 · Прогрессивный блюр с белым градиентом у нижнего края экрана. Владелец 11.12.2026: «вот тут есть сверху в шапке
   градиентный блюр (arpeggio.framer.website) — давай попробуем поставить такой же, но снизу контента»; «он там ещё с белым
   переходом, чтоб лучше выглядело, т.е. блюр и градиент белый». Устройство — как у шапки arpeggio, измерено в браузере:
   8 слоёв на всю полосу, backdrop-filter blur 0.4 → 51.2 px (каждый вдвое сильнее), у каждого слоя своя полоса маски
   шагом 12.5 %, самый сильный — у края. Поверх — белый градиент от прозрачного к белому у края. Стили — E37-*.css. */
(function () {
  // Цвет градиента — по тому, что под нижним краем окна (владелец 11.12.2026: «на чёрном нужно чёрный градиент», «нужно
  // менять автоматом»). Берётся первый слой под точкой у края: непрозрачный фон решает яркостью, видео или картинка вне
  // первого экрана — тёмные (видео под CTA затемнено). Класс wwBottomBlur--dark плавно меняет белый градиент на чёрный.
  var el = null, raf = 0;
  function lum(c) { var m = c.match(/[\d.]+/g); if (!m) return null; if (m[3] !== undefined && +m[3] < 0.5) return null;
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }
  function dark() {
    var hits = document.elementsFromPoint(innerWidth / 2, innerHeight - 2);
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i]; if (h === el || el.contains(h)) continue;
      if (/^(VIDEO|IMG|CANVAS)$/.test(h.tagName)) { var sec = h.closest('main > section'); return !(sec && !sec.previousElementSibling); }
      var l = lum(getComputedStyle(h).backgroundColor); if (l !== null) return l < 0.4;
    }
    return false;
  }
  function tick() { raf = 0; if (el) el.classList.toggle('wwBottomBlur--dark', dark()); }
  function ask() { if (!raf) raf = requestAnimationFrame(tick); }
  function on() {
    if (el) return;
    el = document.createElement('div'); el.className = 'wwBottomBlur'; el.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 8; i++) { var l = document.createElement('i'); l.style.setProperty('--n', i); el.append(l); }
    document.body.append(el);
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();
  }
  function off() { removeEventListener('scroll', ask); removeEventListener('resize', ask); if (el) el.remove(); el = null; }
  (window.WWEdit = window.WWEdit || {}).E37 = { title: 'Прогрессивный блюр с белым градиентом снизу экрана', on: on, off: off };
})();
