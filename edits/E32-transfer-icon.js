/* E32 · Иконка над заголовком «Transfer your portfolio to us» в блоке трансфера хиро.
   Владелец 11.12.2026: «вот эту иконку возьми и поставь в блок с трансфером в хиро над заголовком» — компонент
   keyframes-multiple-add из The Vault (файл J2pNsPQHpkTjpkhvwoinhN, узел 1538:49948), 48×48, обводка 3 со скруглёнными
   концами. Геометрия — экспорт SVG узла как есть; цвет обводки — currentColor (цвет заголовка, --ink-900), вместо #27232A
   файла The Vault. Иконка — ребёнок сетки блока, поэтому стоит по его выравниванию: справа на десктопе, слева на телефоне. */
(function () {
  var icon = null;
  var SVG = '<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
    '<g stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    '<path class="p2" pathLength="1" d="M13 12.3128C14.3306 10.7709 15.1701 10 16.2003 10C17.4666 10 18.4446 11.1646 20.4007 13.4939L24.9355 18.894C26.9785 21.3268 28 22.5433 28 24C28 25.4567 26.9785 26.6732 24.9355 29.106L20.4007 34.5061C18.4446 36.8354 17.4666 38 16.2003 38C15.1701 38 14.3306 37.2291 13 35.6872"/>' +
    '<path class="p1" pathLength="1" d="M10 30L10 18M4 24H16"/>' +
    '<path class="p3" pathLength="1" d="M26 38L33.0235 29.2063C35.0078 26.7219 36 25.4797 36 24C36 22.5203 35.0078 21.2781 33.0235 18.7937L26 10"/>' +
    '<path class="p4" pathLength="1" d="M34 38L41.0235 29.2063C43.0078 26.7219 44 25.4797 44 24C44 22.5203 43.0078 21.2781 41.0235 18.7937L34 10"/>' +
    '</g></svg>';
  function on() {
    var title = document.querySelector('.home-hero .hero-corner .hero-corner__title');
    if (!title || icon) return;
    icon = document.createElement('span');
    icon.className = 'wwCornerIcon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = SVG;
    title.before(icon);
  }
  function off() { if (icon) { icon.remove(); icon = null; } }
  (window.WWEdit = window.WWEdit || {}).E32 = { title: 'Иконка над «Transfer your portfolio to us» в хиро', on: on, off: off };
})();
