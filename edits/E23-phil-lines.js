/* E23 · Крупные линии из интро первого ролика — справа от «Capital has to be…», идут прокруткой, векторами
   Владелец 11.12.2026: «вот сюда бы вставить при скролле загрузку от вступления первого ролика, когда лого крупно
   собирается из линий и пропадает, но только на белом фоне», «он только там, где крупные линии, и все они пропадают, и лого
   не нужно самого проявлять»; затем «тут тоже уводить в фейд и переделай в свг и код, сейчас плохого качества», «и когда
   скроллим далее, он схлопывается в центре».
   Источник — проект After Effects ~/AE Motion /Multi Shapes Particles/«Multi Shapes Particles - Wise wolves full.aep»,
   композиция «WW Lines intro» (1920×1080, 60 к/с), слой Ignite: пять кусков-линий (1197, 775, 1092, 1279, 611 px), полилинии
   без касательных, упрощены здесь до точности 0.5 px. Обводка в ролике 10.4, скругленные концы.
   Движение по исходнику: подрезка End 0 → 100 % с 0.067 по 4.662 с, кривая из ключей AE — выход speed 0 / influence 25,
   вход speed 49.7 %/с / influence 33 → cubic-bezier(0.25, 0, 0.67, 0.25): разгон, линия дорисовывается на ходу. В 4.66 с
   «вспышка»: толщина ×2 за 0.08 с и обратно к 6.34 с. Дальше в ролике линии гаснут прозрачностью — здесь толщина уходит в
   ноль по кривой ухода владельца (1, 0, 0.28, 1). Логотипа нет.
   Толщина исходная, 10.4; тон --slate на 50 % (стили — E23-phil-lines.css). Владелец 11.12.2026: сначала «тоньше и бледнее,
   чтоб не перекрывал текст и цифры», «когда пролистываем, то блок просто становится тоньше в 0»; затем «строковый лого делаем
   в центре блока и бледнее в 2 раза, а изначальную толщину оставляем, а в 0 также уводим при скролле». Схлопывание в центр
   (подрезка Start), которое стояло до этого, снято.
   Прокрутка: секция входит снизу — 0; дорисовано, когда середина секции в середине окна (0.5); истончилось в ноль, когда низ
   секции поднялся к четверти окна (1). Ход догоняет цель сглаживанием 0.15 за кадр. «Уменьшить движение» — линии стоят
   дорисованными, без прокрутки. */
(function () {
  var D = [
    'M1959.5 929.1 L1763.7 652.5 L1743.5 628.3 L1726.3 610.0 L1708.2 592.8 L1689.3 576.5 L1669.7 561.3 L1649.3 547.2 L1628.3 534.1 L1606.6 522.2 L1584.3 511.4 L1544.1 495.3 L1520.5 487.7 L1496.5 481.4 L1453.6 473.2 L1409.7 469.0 L1228.5 462.4 L1036.3 462.6 L1013.2 463.6 L991.8 466.4 L977.9 470.7 L972.4 473.6 L966.5 478.6',
    'M1385.6 1117.1 L982.6 551.3 L968.1 527.4 L961.6 512.5 L959.8 505.9 L959.0 499.7 L959.6 492.0 L962.2 484.8 L966.5 478.6',
    'M-39.7 850.8 L594.0 -38.4',
    'M-38.8 1106.9 L89.6 1106.8 L272.3 1100.0 L316.1 1095.5 L340.7 1091.2 L364.9 1085.6 L388.8 1078.8 L412.3 1070.8 L435.2 1061.5 L457.7 1051.2 L485.0 1036.6 L506.1 1023.7 L536.5 1002.3 L569.9 974.3 L596.5 947.9 L621.2 919.3 L947.1 459.6',
    'M1300.4 -38.6 L947.1 459.6'
  ];
  var W = 10.4, K = 0.15, NS = 'http://www.w3.org/2000/svg';
  var svg = null, paths = [], cur = -1, raf = 0, live = false;
  // кубическая Безье по x → y (как CSS cubic-bezier)
  function bez(x1, y1, x2, y2) {
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 8; i++) {
        var cx = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x;
        var dx = 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
        if (Math.abs(dx) < 1e-6) break;
        t -= cx / dx; t = Math.max(0, Math.min(1, t));
      }
      return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
    };
  }
  var drawE = bez(0.25, 0, 0.67, 0.25), outE = bez(1, 0, 0.28, 1);
  function seg(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function render(p) {
    var end = drawE(seg(p, 0, 0.5)) * 100;
    // вспышка: 4.662 → 4.742 с толщина ×2, к 6.342 с обратно; на шкале прокрутки — 0.5 → 0.509 → 0.6
    var w = p < 0.5 ? W : p < 0.509 ? W * (1 + seg(p, 0.5, 0.509)) : W * (2 - seg(p, 0.509, 0.6));
    // уход: толщина в ноль по кривой ухода владельца (владелец 11.12.2026: «бордер от скролла уходит в 0»)
    w *= 1 - outE(seg(p, 0.6, 1));
    paths.forEach(function (el) {
      el.style.strokeDasharray = end.toFixed(3) + ' 200';
      el.style.strokeWidth = w.toFixed(2);
      el.style.opacity = end > 0.05 && w > 0.02 ? '' : '0';
    });
  }
  function target() {
    var sec = svg && svg.parentElement; if (!sec) return 0;
    var r = sec.getBoundingClientRect(), vh = innerHeight;
    return Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.75 + r.height)));
  }
  function tick() {
    raf = 0; if (!svg) return;
    var t = target(), n = cur < 0 ? t : cur + (t - cur) * K;
    if (Math.abs(t - n) < 0.0005) n = t;
    if (n !== cur) render(n);
    cur = n;
    if (n !== t) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function on() {
    if (live) return;
    var sec = document.querySelector('.philosophy'); if (!sec) return;
    live = true;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'wwPhilLines'); svg.setAttribute('viewBox', '0 0 1920 1080');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    paths = D.map(function (d) {
      var el = document.createElementNS(NS, 'path');
      el.setAttribute('d', d); el.setAttribute('pathLength', '100');
      svg.append(el); return el;
    });
    sec.prepend(svg);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { render(0.5); return; }
    cur = -1; tick();
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  }
  function off() {
    if (!live) return;
    live = false;
    removeEventListener('scroll', kick); removeEventListener('resize', kick);
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (svg) svg.remove(); svg = null; paths = [];
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E23 = { title: 'Крупные линии интро первого ролика справа от «Capital has to be…», прокруткой (SVG)', on: on, off: off };
})();
