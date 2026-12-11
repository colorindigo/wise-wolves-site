/* E36 · 3D-иконки в карточках услуг — из макета владельца (AI experements, «wise-wolves.com · Services · v1», 1626:35674),
   владелец 11.12.2026: «доработал иконки… перенеси в сайт». Каждая иконка — экспорт группы макета целиком (стекло, тень под
   ним и размытое свечение), 2×, WebP (было 2.3 МБ PNG, стало 33 КБ). Координаты — из макета в кадре 1920, на сайте
   умножаются на --wwU (1 px макета = 100vw / 1920, не меньше 0.5 px): Portfolio management и Payment accounts — иконка в
   левом верхнем углу большой карточки; Investment advice и Brokerage — над заголовком. Слой иконки обрезается по карточке
   (в макете свечение срезано краем), карточка при этом не обрезается — тень наведения остаётся снаружи. Стили — E36-*.css. */
(function () {
  var MAP = {
    'Portfolio management': { f: 'pm', x: 0, y: 0, w: 549, h: 602.5 },
    // IA и BR: иконка поднята на 14 (было y 11; при 24 верх стекла упирался в край карточки) — владелец 11.12.2026: «может иконку двинуть выше». Текст на месте.
    'Investment advice':    { f: 'ia', x: 0, y: -3, w: 167, h: 179 },
    'Brokerage':            { f: 'br', x: 0, y: -3, w: 167, h: 179 },
    'Payment accounts':     { f: 'pay', x: -111, y: 0, w: 650.5, h: 602.5 }
  };
  var made = [];
  function on() {
    if (made.length) return;
    document.querySelectorAll('.puzzle__piece').forEach(function (card) {
      var l = card.querySelector('.puzzle__label'); if (!l) return;
      var m = MAP[l.textContent.replace(/\s+/g, ' ').trim()]; if (!m) return;
      var box = document.createElement('div'); box.className = 'wwSvc3d'; box.setAttribute('aria-hidden', 'true');
      var img = document.createElement('img');
      img.src = 'media/assets/services/' + m.f + '.webp'; img.alt = ''; img.decoding = 'async';
      img.style.cssText = '--x:' + m.x + ';--y:' + m.y + ';--w:' + m.w + ';--h:' + m.h;
      box.append(img); card.prepend(box);
      card.classList.add('wwSvc3dCard', 'wwSvc3dCard--' + m.f);
      made.push([card, box, m.f]);
    });
  }
  function off() { made.forEach(function (x) { x[1].remove(); x[0].classList.remove('wwSvc3dCard', 'wwSvc3dCard--' + x[2]); }); made = []; }
  (window.WWEdit = window.WWEdit || {}).E36 = { title: '3D-иконки в карточках услуг (из макета)', on: on, off: off };
})();
