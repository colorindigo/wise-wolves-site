/* Парный скрипт E03: кнопкам — слой заливки и две копии надписи, пунктам меню — две копии надписи.
   Цвета снимаются с самой кнопки: --wb-fill (заливка; у контурной — цвет надписи), --wb-lab (надпись),
   --wb-hv (надпись при наведении: у залитой — цвет заливки, у контурной — контрастная). Выключение возвращает разметку. */
(function () {
  var BTN = '.wbHeroBtn, .site-header__login, .site-header__mlogin, .facts__mission-cta, .facts__phil-cta, a.btn, button.btn, .newsroom__ctrl';
  var NAV = '.site-header__nav > .site-header__link, .site-header__group > .site-header__link';
  function rgba(c) { var m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; }
  function light(c) { var x = rgba(c); return (0.299 * x.r + 0.587 * x.g + 0.114 * x.b) > 150; }
  function wrapText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
      var t = n.nodeValue.trim();
      var w = document.createElement('span'); w.className = 'wbBtn__text';
      var o = document.createElement('span'); o.className = 'wbBtn__o'; o.textContent = t;
      var c = document.createElement('span'); c.className = 'wbBtn__c'; c.textContent = t; c.setAttribute('aria-hidden', 'true');
      w.append(o, c);
      var pre = n.nodeValue.match(/^\s*/)[0], post = n.nodeValue.match(/\s*$/)[0];
      var frag = document.createDocumentFragment();
      if (pre) frag.append(pre); frag.append(w); if (post) frag.append(post);
      el.replaceChild(frag, n);
      return;
    }
  }
  function on() {
    // ссылки в хиро «Explore our solutions →» и «Talk to us →» — тоже кнопки (владелец 10.12.2026): первая залитая белая
    // с тёмной надписью, вторая — белый контур с белой надписью. Стрелка из ::after становится такой же, как у «About us».
    document.querySelectorAll('.home-hero__actions .home-hero__link').forEach(function (a, i) {
      if (a.classList.contains('wbHeroBtn')) return;
      a.dataset.wbOrig = a.innerHTML;
      a.classList.add('wbHeroBtn', i === 0 ? 'wbHeroBtn--fill' : 'wbHeroBtn--out');
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
      a.append(s);
    });
    // «Start your transfer →» в блоке трансфера — круглая белая кнопка, как на Mandala (владелец 10.12.2026:
    // «как в мандале: заголовок, подпись и скруглённая кнопка с ховером», «без плашки»). Текстовая «→» уступает стрелке.
    document.querySelectorAll('.hero-corner__go').forEach(function (g) {
      if (g.classList.contains('wbHeroBtn')) return;
      g.dataset.wbOrig = g.innerHTML;
      g.querySelectorAll('[aria-hidden]').forEach(function (x) { x.remove(); });
      g.classList.add('wbHeroBtn', 'wbHeroBtn--fill');
      // подпись над кнопкой: последняя строка не из одного слова — «eligible securities.» склеены неразрывным пробелом
      var l = g.parentNode.querySelector('.hero-corner__lede');
      if (l && !l.dataset.wbOrig) { l.dataset.wbOrig = l.textContent; l.textContent = l.textContent.replace(/ (\S+)$/, String.fromCharCode(160) + '$1'); }
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
      g.append(s);
    });
    // Ссылки капсом с линией сверху и стрелкой «→» («Explore our solutions» над карточками, «Explore the membership»,
    // «Details» у карточки миссии) — такие же круглые залитые кнопки, как в хиро. Владелец 11.12.2026: «тоже как кнопка»,
    // «и везде, где такое». Узнаются по виду, а не по классу: ссылка в main, капс, стрелка в ::after. Заливка — цвет
    // прежней надписи (тёмная на белом, белая на тёмном), надпись — контрастная.
    document.querySelectorAll('main a').forEach(function (a) {
      if (a.classList.contains('wbHeroBtn') || a.closest('.wbBtn')) return;
      var cs = getComputedStyle(a);
      if (cs.textTransform !== 'uppercase' || !/→/.test(getComputedStyle(a, '::after').content)) return;
      var c = cs.color;
      a.dataset.wbOrig = a.innerHTML;
      a.classList.add('wbHeroBtn', 'wbHeroBtn--fill', 'wbLinkBtn');
      a.style.setProperty('background-color', c, 'important');
      a.style.setProperty('color', light(c) ? 'var(--ink-900)' : '#fff', 'important');
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
      a.append(s);
    });
    // «Transfer your portfolio to us» в карточках услуг — круглая тёмная кнопка, видна всегда (владелец 11.12.2026: «тут
    // тоже ховеры сломали и просто состояния», «сделай кнопками тоже как везде с анимацией»). Было: прозрачная ссылка на всю
    // карточку, в покое одна стрелка, надпись капсом — только при наведении. Стало: ссылка — сама кнопка, как у блока
    // трансфера в хиро («только кнопка»); подпись — та же, без капса; стрелка — как у остальных кнопок.
    // Подписи короче (владелец 11.12.2026: «стрёмно длинные названия — просто делаем Transfer и стрелка, а в других тоже
    // относительно того, о чём блок, а не трансфер»). Все три ведут на /solutions/investments/. «Get advice» и
    // «Start trading» — новые подписи по смыслу карточек, источника у них нет.
    var CARD_CTA = { 'Portfolio management': 'Transfer', 'Investment advice': 'Get advice', 'Brokerage': 'Start trading' };
    document.querySelectorAll('.puzzle__go').forEach(function (g) {
      if (g.classList.contains('wbHeroBtn')) return;
      var t = g.querySelector('.puzzle__go-text');
      var card = g.closest('.puzzle__piece'), lab = card && card.querySelector('.puzzle__label');
      var cta = lab && CARD_CTA[lab.textContent.replace(/\s+/g, ' ').trim()];
      g.dataset.wbOrig = g.innerHTML;
      g.textContent = cta || (t ? t.textContent : '');
      g.classList.add('wbHeroBtn', 'wbHeroBtn--fill', 'wbLinkBtn', 'wbCardBtn');
      g.style.setProperty('background-color', 'rgb(11, 31, 46)', 'important');   // --ink-900
      g.style.setProperty('color', '#fff', 'important');
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
      g.append(s);
    });
    // «Risk notice →» в блоке Risk warning — контурная круглая кнопка с анимацией, как «Client login» (владелец 11.12.2026:
    // «как-то компактнее и без полочки, и кнопка с анимацией, как везде»). Было: мелкая ссылка 11.8 px с линией снизу.
    document.querySelectorAll('.risknote__more').forEach(function (a) {
      if (a.classList.contains('wbHeroBtn')) return;
      a.dataset.wbOrig = a.innerHTML;
      a.textContent = a.textContent.replace(/\s*→\s*$/, '');
      a.classList.add('wbHeroBtn', 'wbLinkBtn', 'wbRiskBtn');
      a.style.setProperty('color', 'rgb(11, 31, 46)', 'important');   // --ink-900, контур и надпись
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
      a.append(s);
    });
    document.querySelectorAll(BTN).forEach(function (b) {
      if (b.classList.contains('wbBtn')) return;
      var s = getComputedStyle(b), bg = rgba(s.backgroundColor), lab = s.color;
      var filled = bg.a > 0.5;
      if (!b.dataset.wbOrig) b.dataset.wbOrig = b.innerHTML;
      var fill = filled ? s.backgroundColor : lab;
      var hv = filled ? s.backgroundColor : (light(lab) ? 'var(--navy)' : '#fff');
      b.style.setProperty('--wb-fill', fill); b.style.setProperty('--wb-lab', lab); b.style.setProperty('--wb-hv', hv);
      // Ссылка-кнопка (wbLinkBtn) несла свой цвет прямо в style с !important: он перебивал прозрачный фон наведения, и
      // надпись цвета заливки пропадала на заливке (владелец 11.12.2026: «тут ховер сломался»). Заливку несёт .wbBtn__fill.
      if (b.classList.contains('wbLinkBtn')) { b.style.removeProperty('background-color'); b.style.removeProperty('color'); }
      var f = document.createElement('span'); f.className = 'wbBtn__fill'; f.setAttribute('aria-hidden', 'true');
      b.prepend(f);
      wrapText(b);
      b.classList.add('wbBtn'); if (!filled) b.classList.add('wbBtn--out');
      // стрелка: прежняя уезжает в сторону стрелки, новая цвета наведения въезжает с обратной стороны
      b.querySelectorAll('svg').forEach(function (svg) {
        var w = document.createElement('span'); w.className = 'wbArrow';
        if (b.hasAttribute('data-rail-prev')) w.style.setProperty('--wb-dir', '-1');
        var o = document.createElement('span'); o.className = 'wbArrow__o';
        var c = document.createElement('span'); c.className = 'wbArrow__c'; c.setAttribute('aria-hidden', 'true');
        svg.replaceWith(w); o.append(svg); c.append(svg.cloneNode(true)); w.append(o, c);
      });
    });
    document.querySelectorAll(NAV).forEach(function (a) {
      if (a.classList.contains('wbNav')) return;
      a.dataset.wbOrig = a.innerHTML; wrapText(a); a.classList.add('wbNav');
    });
  }
  function off() {
    document.querySelectorAll('.hero-corner__lede[data-wb-orig]').forEach(function (l) { l.textContent = l.dataset.wbOrig; delete l.dataset.wbOrig; });
    document.querySelectorAll('.wbBtn, .wbNav').forEach(function (b) {
      b.innerHTML = b.dataset.wbOrig; delete b.dataset.wbOrig;
      if (b.classList.contains('wbLinkBtn')) { b.style.removeProperty('background-color'); b.style.removeProperty('color'); }
      b.classList.remove('wbBtn', 'wbBtn--out', 'wbNav', 'wbHeroBtn', 'wbHeroBtn--fill', 'wbHeroBtn--out', 'wbLinkBtn', 'wbCardBtn', 'wbRiskBtn');
      ['--wb-fill', '--wb-lab', '--wb-hv'].forEach(function (p) { b.style.removeProperty(p); });
    });
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E03 = { title: 'Кнопки круглые, ховеры как на LM', on: on, off: off };
})();
