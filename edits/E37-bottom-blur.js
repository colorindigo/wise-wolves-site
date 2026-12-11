/* E37 · Прогрессивный блюр с белым градиентом у нижнего края экрана. Владелец 11.12.2026: «вот тут есть сверху в шапке
   градиентный блюр (arpeggio.framer.website) — давай попробуем поставить такой же, но снизу контента»; «он там ещё с белым
   переходом, чтоб лучше выглядело, т.е. блюр и градиент белый». Устройство — как у шапки arpeggio, измерено в браузере:
   8 слоёв на всю полосу, backdrop-filter blur 0.4 → 51.2 px (каждый вдвое сильнее), у каждого слоя своя полоса маски
   шагом 12.5 %, самый сильный — у края. Поверх — белый градиент от прозрачного к белому у края. Стили — E37-*.css. */
(function () {
  var el = null;
  function on() {
    if (el) return;
    el = document.createElement('div'); el.className = 'wwBottomBlur'; el.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 8; i++) { var l = document.createElement('i'); l.style.setProperty('--n', i); el.append(l); }
    document.body.append(el);
  }
  function off() { if (el) el.remove(); el = null; }
  (window.WWEdit = window.WWEdit || {}).E37 = { title: 'Прогрессивный блюр с белым градиентом снизу экрана', on: on, off: off };
})();
