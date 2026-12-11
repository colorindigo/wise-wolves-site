/* E12 · Подвал сеткой, как в шаблоне Arpeggio (реф владельца 11.12.2026: «футер какой-то такой попробуем»).
   Из рефа взята структура: таблица ячеек на волосяных линиях, крупные ссылки в две колонки с короткой чертой, серая ячейка
   с крупным заголовком и рядами со стрелкой, столбец соцсетей рядами, внизу крупный телефон, юридический абзац, копирайт
   и знак. Копия, ссылки и цвета — сайта (правило: из рефа структура, не палитра). Ссылки — копии исходных: «Cookie
   settings» открывает окно согласия через делегированный клик по [data-consent-open], поэтому копия работает так же.
   Раскладка ячеек:
     меню (Home … Regulated entities) и документы (Legal notice … Cookie settings) | Get in touch: почта, сайт, приложение | LinkedIn, Instagram, Facebook
     слоган и телефон, первый юридический абзац                                     | копирайт                               | знак
     второй юридический абзац во всю ширину
   Выключение убирает сетку и показывает исходный подвал. Стили — E12-footer-grid.css. */
(function () {
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function el(tag, cls, kids) {
    var e = document.createElement(tag); if (cls) e.className = cls;
    (kids || []).forEach(function (k) { if (k) e.append(k); });
    return e;
  }
  function copy(a, cls, arrow, text) {
    var c = a.cloneNode(true); c.className = cls;
    if (text) c.textContent = text;
    if (arrow) { var t = el('span', 'wwFoot__t'); t.append.apply(t, [...c.childNodes]); c.append(t); c.insertAdjacentHTML('beforeend', ARROW); }
    return c;
  }
  /* Абзацы подвала: служебное слово (предлог, союз, артикль) не висит в конце строки — склеивается со следующим
     неразрывным пробелом; номер регистрации «HE 366896» не рвётся. Видимый текст не меняется (правило набора 29). */
  var NB = String.fromCharCode(160);
  var FN = /(^|[ \u00a0])(a|an|the|of|to|in|by|or|and|for|on|at|as|with|nor|but|from|into|under|via) (?=\S)/gi;
  function glue(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (!n.parentElement.closest('p')) continue;
      var t = n.nodeValue, prev;
      do { prev = t; t = t.replace(FN, function (m, s1, word) { return s1 + word + NB; }); } while (t !== prev);
      t = t.replace(/no\. HE (\d)/, 'no.' + NB + 'HE' + NB + '$1');
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }
  function on() {
    var f = document.querySelector('.site-footer');
    if (!f || f.querySelector('.wwFoot')) return;
    var q = function (s) { return f.querySelector(s); }, qa = function (s) { return [...f.querySelectorAll(s)]; };
    var byHref = function (h) { return qa('.site-footer__contact a').find(function (a) { return a.getAttribute('href').indexOf(h) === 0; }); };

    var menu = el('div', 'wwFoot__list', qa('.site-footer__nav a').map(function (a) { return copy(a, 'wwFoot__link'); }));
    var docs = el('div', 'wwFoot__list', qa('.site-footer__docs a').map(function (a) { return copy(a, 'wwFoot__link'); }));
    var nav = el('nav', 'wwFoot__cell wwFoot__nav', [menu, docs]);
    nav.setAttribute('aria-label', 'Footer');

    var label = q('.site-footer__contact .site-footer__label');
    var touch = el('div', 'wwFoot__cell wwFoot__touch', [
      el('h2', 'wwFoot__title', [label ? label.textContent : '']),
      el('p', 'wwFoot__note', [(q('.site-footer__locations') || {}).textContent || '']),
      el('div', 'wwFoot__rows', ['mailto:', 'https://wise-wolves.com', 'https://wise-wolves.com/app/'].map(function (h, i) {
        var a = i === 1 ? qa('.site-footer__contact a').find(function (x) { return x.getAttribute('href') === h; }) : byHref(h);
        return a && copy(a, 'wwFoot__row', true);
      }))
    ]);

    var social = el('div', 'wwFoot__cell wwFoot__social', qa('.site-footer__social a').map(function (a) {
      var c = copy(a, 'wwFoot__soc', true, a.getAttribute('aria-label')); c.removeAttribute('aria-label'); return c;
    }));

    var tel = byHref('tel:');
    var legal = qa('.site-footer__legal');
    var brand = el('div', 'wwFoot__cell wwFoot__brand', [
      el('div', 'wwFoot__call', [
        tel && copy(tel, 'wwFoot__tel'),
        // Слоган — под телефоном, а не над ним. Владелец 11.12.2026: «подпись под телефон, а не над».
        el('p', 'wwFoot__tag', [(q('.site-footer__tagline') || {}).textContent || ''])
      ]),
      legal[0] && legal[0].cloneNode(true)
    ]);
    var copyr = el('div', 'wwFoot__cell wwFoot__copy', [q('.site-footer__copy') && q('.site-footer__copy').cloneNode(true)]);
    // Копирайт в две строки: «© 2026 Wise Wolves Group Ltd,» / «reg. no. HE 366896.» Владелец 11.12.2026: «копирайты в 2 строки».
    var cp = copyr.querySelector('.site-footer__copy');
    if (cp) {
      var tn = [].slice.call(cp.childNodes).find(function (n) { return n.nodeType === 3 && /,\s+reg\./.test(n.textContent); });
      if (tn) { var i = tn.textContent.search(/,\s+reg\./) + 1, rest = tn.splitText(i); rest.textContent = rest.textContent.replace(/^\s+/, ''); cp.insertBefore(document.createElement('br'), rest); }
    }
    var mark = el('div', 'wwFoot__cell wwFoot__mark', [q('.site-footer__mark') && q('.site-footer__mark').cloneNode(true)]);
    var fine = el('div', 'wwFoot__cell wwFoot__fine', [legal[1] && legal[1].cloneNode(true)]);

    var grid = el('div', 'wwFoot', [nav, touch, social, brand, copyr, mark, fine]);
    glue(grid);
    f.prepend(grid);
    f.classList.add('wwFoot-on');
  }
  function off() {
    document.querySelectorAll('.wwFoot').forEach(function (g) { g.remove(); });
    document.querySelectorAll('.wwFoot-on').forEach(function (f) { f.classList.remove('wwFoot-on'); });
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E12 = { title: 'Подвал сеткой, как Arpeggio', on: on, off: off };
})();
