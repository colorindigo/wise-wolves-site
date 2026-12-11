/* E06 · Буквы крупных заголовков толстеют под курсором и возвращаются тонкими, когда курсор уходит
   Просьба владельца 10.12.2026: «а можешь сделать такое, чтоб на заголовке, когда наводишь, то буквы под курсором
   становились толще, а когда уводишь — обратно тонкие? как тест». 11.12.2026: «Capital has to — этот заголовок тоже
   ховером болдом делаем, и все такие крупные заголовки в разделах этим эффектом», «он клевый».
   Какие заголовки: в каждой секции main — её единственный самый крупный h1/h2 (на главной: хиро, «Capital has to
   be…», «A broad range…», «One private app…», «Insights», «Ready to talk?»). Порогом по кеглю не выходило: на телефоне
   «Capital has to be…» (6.1vw, на 320 ≈ 19.5 px) мельче заголовков карточек «A family company» (20.8). Секция facts
   с двумя равными заголовками карточек не входит.
   Как: оси толщины у шрифта на сайте не было, переключение начертаний прыгало бы. Поэтому толщина — обводка буквы в её
   же цвет (-webkit-text-stroke): растёт плавно и не сдвигает строку. Каждая буква — отдельный span; сила зависит от
   расстояния до курсора: полная в центре, ноль на 150 px, спад по косинусу. Буквы догоняют цель за несколько кадров
   (сглаживание 0.16 на кадр), поэтому и утолщение, и возврат плавные. Прокрутка под неподвижным курсором тоже двигает
   эффект: буквы, уехавшие из-под курсора, тоньшают.
   Шрифт — E07, Figtree Light, штрих 6.3 px на кегле 96; пик под курсором — полужирный Figtree: штрих 600 = 11.3 px,
   обводка 5 px = 11.3 − 6.3. Все величины — для кегля 96, у каждого заголовка пропорционально его кеглю.
   Утончение фильтром (feMorphology erode, THIN) выключено: THIN = 0; вернуть — THIN = 1.
   Мышь и палец на телефоне. Слова делятся только по обычному пробелу: неразрывный (склейка от висячих слов, E09)
   остаётся внутри слова. При «уменьшить движение» правка не включается. Выключение возвращает разметку. */
(function () {
  var R = 150, MAX = 5, K = 0.16, THIN = 0, BASE = 96, SPREAD = 1;
  var titles = [], mx = -1e4, my = -1e4, raf = 0, live = false;
  function scale() {
    titles.forEach(function (t) { t.k = parseFloat(getComputedStyle(t.el).fontSize) / BASE; });
    var m = document.querySelector('#wwThin feMorphology');
    if (m && titles[0]) m.setAttribute('radius', (THIN * titles[0].k).toFixed(2));
  }
  function split(node, letters, words) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.nodeValue.split(/([ \t\n\r]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) { frag.append(part); return; }
          var word = document.createElement('span'); word.className = 'wwW__word'; var ws = [];
          Array.from(part).forEach(function (ch) {
            var s = document.createElement('span'); s.className = 'wwW'; s.textContent = ch; s.dataset.w = '0';
            word.append(s); letters.push(s); ws.push(s);
          });
          frag.append(word); words.push(ws);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') split(n, letters, words);
    });
  }
  function tick() {
    raf = 0; var moving = false;
    titles.forEach(function (t) {
      var rr = R * t.k, b = t.el.getBoundingClientRect();
      var far = mx < b.left - rr || mx > b.right + rr || my < b.top - rr || my > b.bottom + rr;
      if (far && !t.hot) return;
      var hot = false;
      t.letters.forEach(function (s) {
        var w = +s.dataset.w, target = 0;
        if (!far) {
          var r = s.getBoundingClientRect(), dx = +(s.dataset.dx || 0);
          var d = Math.hypot(r.left - dx + r.width / 2 - mx, r.top + r.height / 2 - my);
          target = d >= rr ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d / rr);
        }
        var nw = w + (target - w) * K;
        if (Math.abs(target - nw) < 0.002) nw = target; else moving = true;
        if (nw > 0) hot = true;
        if (nw !== w) { s.dataset.w = nw; s.style.webkitTextStrokeWidth = (nw * MAX * t.k).toFixed(2) + 'px'; }
      });
      t.hot = hot;
      spread(t);
    });
    if (moving) raf = requestAnimationFrame(tick);
  }
  /* Раздвигание в рамках слова. Владелец 11.12.2026: «а может можно, чтоб там, где курсор и шрифт толстеет, он немного
     раздвигался в рамках слова, не двигая соседние, и обратно». Каждой букве нужно столько места, сколько добавляет её
     обводка (вес × 5 px на кегле 96, × SPREAD). Буквы сдвигаются относительным смещением (position: relative; left) —
     строка не перекладывается, соседние слова стоят, кернинг не теряется. Края слова держатся на месте: сдвиг буквы —
     накопленное место слева минус прямая между первой и последней буквой по её положению в слове («рыбий глаз»): у курсора буквы
     расходятся, к краям слова — сходятся обратно. Обратно — тем же сглаживанием, что и толщина. */
  function spread(t) {
    t.words.forEach(function (ws) {
      var e = ws.map(function (s) { return +s.dataset.w * MAX * t.k * SPREAD; });
      var total = e.reduce(function (a, b) { return a + b; }, 0);
      if (!total && !ws.some(function (s) { return +(s.dataset.dx || 0); })) return;
      var xs = ws.map(function (s) { var r = s.getBoundingClientRect(); return r.left - +(s.dataset.dx || 0) + r.width / 2; });
      var a = xs[0], b = xs[xs.length - 1], cum = 0;
      var S = e.map(function (v) { var r = cum + v / 2; cum += v; return r; }), S0 = S[0], Sn = S[S.length - 1];
      ws.forEach(function (s, i) {
        var f = b > a ? (xs[i] - a) / (b - a) : 0.5;
        var dx = total ? S[i] - (S0 + (Sn - S0) * f) : 0;
        dx = Math.round(dx * 100) / 100;
        if (Math.abs(dx) < 0.01) dx = 0;
        if (dx !== +(s.dataset.dx || 0)) { s.dataset.dx = dx; s.style.left = dx ? dx + 'px' : ''; }
      });
    });
  }
  function adopt(el) {
    if (el.dataset.wwOrig) return;
    var t = { el: el, letters: [], words: [], k: parseFloat(getComputedStyle(el).fontSize) / BASE, hot: false };
    el.dataset.wwOrig = el.innerHTML;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    split(el, t.letters, t.words);
    titles.push(t);
  }
  /* «Get in touch» в подвале (E12). Владелец 11.12.2026: «этот тоже реагирует на мышку». Подвал не секция main, и его
     собирает E12, который включается после E06, — поэтому заголовок подхватывается при первом движении курсора, а если
     E12 перестроил подвал, старый заголовок выбывает и подхватывается новый. */
  function late() {
    titles = titles.filter(function (t) { return t.el.isConnected; });
    var f = document.querySelector('.wwFoot__title');
    if (f) adopt(f);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function move(e) { if (e.pointerType && e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; late(); kick(); }
  function leave() { mx = my = -1e4; kick(); }
  // телефон: палец, который водят по экрану, работает как курсор (владелец: «на телефоне можно по экрану возить, и будет
  // работать так же»). Слушатели пассивные — прокрутку страницы не блокируют; палец убран — буквы возвращаются тонкими.
  function touch(e) { var t = e.touches[0]; if (!t) return; mx = t.clientX; my = t.clientY; late(); kick(); }
  function on() {
    if (live || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    live = true;
    titles = [];
    var pick = [];
    document.querySelectorAll('main > section').forEach(function (sec) {
      var hs = [...sec.querySelectorAll('h1, h2, h3')].filter(function (h) { return h.getClientRects().length; });
      var fs = hs.map(function (h) { return parseFloat(getComputedStyle(h).fontSize); }), top = Math.max.apply(null, fs);
      var big = hs.filter(function (h, i) { return fs[i] === top; });
      if (big.length === 1 && /^H[12]$/.test(big[0].tagName)) pick.push(big[0]);
    });
    pick.forEach(adopt);
    late();
    if (THIN && !document.getElementById('wwThin')) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      svg.innerHTML = '<filter id="wwThin" x="-5%" y="-5%" width="110%" height="110%"><feMorphology operator="erode" radius="' + THIN + '"/></filter>';
      document.body.append(svg);
    }
    if (THIN && titles[0]) titles[0].el.classList.add('wwThin');
    scale();
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', leave);
    addEventListener('touchstart', touch, { passive: true }); addEventListener('touchmove', touch, { passive: true });
    addEventListener('touchend', leave); addEventListener('touchcancel', leave);
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', scale);
  }
  function off() {
    if (!live) return;
    live = false;
    removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave);
    removeEventListener('touchstart', touch); removeEventListener('touchmove', touch);
    removeEventListener('touchend', leave); removeEventListener('touchcancel', leave);
    removeEventListener('scroll', kick); removeEventListener('resize', scale);
    if (raf) cancelAnimationFrame(raf); raf = 0;
    titles.forEach(function (t) {
      t.el.classList.remove('wwThin'); t.el.innerHTML = t.el.dataset.wwOrig; delete t.el.dataset.wwOrig; t.el.removeAttribute('aria-label');
    });
    titles = [];
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E06 = { title: 'Буквы крупных заголовков толстеют под курсором', on: on, off: off };
})();
