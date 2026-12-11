/* E11 · Появление порциями (стили и смысл — E11-reveal-portions.css).
   Порции ищутся в секциях main, кроме первой (хиро): самые внешние из заголовков, абзацев, пунктов, dt/dd, ссылок,
   кнопок, картинок, видео, svg, figure, blockquote, table. Те, что вошли в экран одним вызовом наблюдателя, получают
   задержку по порядку: ряды (верх в пределах 24 px — один ряд) сверху вниз, в ряду слева направо, шаг 80 мс, не дольше
   10 шагов. Порции выше экрана при загрузке (восстановленная прокрутка) показываются сразу, без выезда. */
(function () {
  var SEL = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,a,button,img,picture,video,svg,canvas,figure,blockquote,table';
  var STEP = 120, CAP = 10, DUR = 2000, io = null, parts = [];
  /* Цифры в рядах (dt: 250+, €350M+, 10+, 2016) на выезде отсчитывают от нуля до своего значения — та же длительность,
     задержка и кривая, что у выезда, и число встаёт ровно тогда, когда цифра доехала. Владелец 11.12.2026: «цифры как
     счётчик крутятся до нужного, но не долго, а прям как доехала из фейда каждая». У сайта свой счётчик на [data-count]
     (1.1 с, свой спад, по 60% видимости); он столкнулся бы с этим и мог запомнить промежуточное число, поэтому эти
     элементы подменяются копиями — сайт следит за старыми и их больше не трогает. */
  function bez(x1, y1, x2, y2) {
    function c(a1, a2, t) { return ((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t * t + 3 * a1 * t; }
    return function (x) {
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 30; i++) { var v = c(x1, x2, t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return c(y1, y2, t);
    };
  }
  var ENTER = bez(0.22, 0.8, 0.3, 1); // кривая пути выезда (--wwP-move в E11-reveal-portions.css)
  function count(el, d) {
    if (el.tagName !== 'DT' || el.childElementCount) return;
    var orig = el.textContent, m = orig.match(/^(\D*?)(\d[\d,]*)([\s\S]*)$/);
    if (!m) return;
    var n = Number(m[2].replace(/,/g, '')), comma = m[2].indexOf(',') >= 0;
    if (!n) return;
    el.textContent = m[1] + '0' + m[3];
    setTimeout(function () {
      var t0 = performance.now();
      (function f(t) {
        var a = Math.min(1, (t - t0) / DUR), v = Math.round(n * ENTER(a));
        el.textContent = a < 1 ? m[1] + (comma ? v.toLocaleString('en-GB') : v) + m[3] : orig;
        if (a < 1) requestAnimationFrame(f);
      })(t0);
      // если кадры придержаны (вкладка в фоне, панель скрыта), число всё равно встаёт точно в конце выезда
      setTimeout(function () { el.textContent = orig; }, DUR + 50);
    }, d);
  }
  function done(el) {
    el.classList.remove('wwP', 'wwP--in'); el.style.removeProperty('--wwP-d');
  }
  function show(list) {
    list.sort(function (a, b) { return a.r.top - b.r.top; });
    var rows = [];
    list.forEach(function (o) {
      var row = rows[rows.length - 1];
      if (row && Math.abs(o.r.top - row[0].r.top) <= 24) row.push(o); else rows.push([o]);
    });
    var i = 0;
    rows.forEach(function (row) {
      row.sort(function (a, b) { return a.r.left - b.r.left; });
      row.forEach(function (o) {
        var el = o.el, d = Math.min(i++, CAP) * STEP;
        el.style.setProperty('--wwP-d', d + 'ms');
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('wwP--in'); }); });
        count(el, d);
        setTimeout(function () { done(el); }, d + DUR + 100);
      });
    });
  }
  function seen(entries) {
    var list = [];
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
      io.unobserve(e.target);
      if (e.boundingClientRect.bottom <= 0) { done(e.target); return; }
      list.push({ el: e.target, r: e.boundingClientRect });
    });
    if (list.length) show(list);
  }
  function scroller(el, s) {
    for (var p = el.parentElement; p && p !== s; p = p.parentElement) {
      var o = getComputedStyle(p).overflowX;
      if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth + 1) return p;
    }
    return null;
  }
  function on() {
    if (io || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('main [data-count]').forEach(function (el) { el.replaceWith(el.cloneNode(true)); });
    var secs = [...document.querySelectorAll('main > section')].slice(1);
    var all = [];
    secs.forEach(function (s) {
      s.querySelectorAll(SEL).forEach(function (el) {
        var up = el.parentElement.closest(SEL);
        if (up && s.contains(up)) return;
        if (!el.getClientRects().length) return;
        // Лента с прокруткой вбок (Insights) появляется целиком одной порцией: её карточки за правым краем не пересекают
        // экран, остались бы сдвинутыми и невидимыми и растягивали бы ленту по высоте — колесо тогда крутило ленту, а не
        // страницу (владелец 11.12.2026: «при скролле блок куда-то ездит»).
        var sc = scroller(el, s);
        if (sc) { if (all.indexOf(sc) < 0) all.push(sc); return; }
        all.push(el);
      });
    });
    document.documentElement.classList.add('ww-portions');
    io = new IntersectionObserver(seen, { rootMargin: '0px 0px -18% 0px' });
    all.forEach(function (el) { el.classList.add('wwP'); io.observe(el); });
    parts = all;
  }
  function off() {
    if (io) { io.disconnect(); io = null; }
    parts.forEach(done); parts = [];
    document.documentElement.classList.remove('ww-portions');
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E11 = { title: 'Появление порциями: снизу вверх, задержка слева направо', on: on, off: off };
})();
