/* E09 · Светлая версия: ряд цифр facts и год основания переезжают под фразу секции .philosophy (как на titan.com).
   Включается вместе с html.ww-light (переключатель E08), на тёмной всё возвращается на прежние места. Стили — E09-*.css. */
(function () {
  var mo = null, dl = null, year = null, home = null;
  function remember() {
    if (home) return true;
    dl = document.querySelector('.facts__top--lower');
    var up = document.querySelector('.facts__top:not(.facts__top--lower)');
    year = up && [...up.children].find(function (c) {
      var f = c.querySelector('.facts__figure'); return f && f.textContent.trim() === '2016';
    });
    if (!dl || !year || !document.querySelector('.philosophy .phil__stage')) return false;
    home = { dlParent: dl.parentNode, dlNext: dl.nextSibling, yearParent: year.parentNode, yearNext: year.nextSibling };
    return true;
  }
  /* Фраза идёт сплошным абзацем, и первая строка кончалась союзом «and» (висячее слово). Пробел «and one» —
     неразрывный, только в светлой версии; в тёмной фраза стоит строками исходника, и пробел возвращается. */
  var NB = String.fromCharCode(160);
  function glue(light) {
    document.querySelectorAll('.phil__set .phil__line').forEach(function (l) {
      var w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (light && /\band one\b/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\band one\b/, 'and' + NB + 'one');
        if (!light && n.nodeValue.indexOf('and' + NB + 'one') >= 0) n.nodeValue = n.nodeValue.replace('and' + NB + 'one', 'and one');
        // заголовок, разбитый E06 на слова: пробел — отдельный текстовый узел между словами «and» и «one»
        var a = n.previousSibling, b = n.nextSibling;
        if (/^[ \u00a0]$/.test(n.nodeValue) && a && b && a.textContent === 'and' && /^one/.test(b.textContent)) n.nodeValue = light ? NB : ' ';
      }
    });
  }
  function sync() {
    if (!remember()) return;
    var light = document.documentElement.classList.contains('ww-light');
    glue(light);
    var stage = document.querySelector('.philosophy .phil__stage');
    if (light && dl.parentNode !== stage) {
      stage.append(dl);
      dl.append(year);
      dl.classList.add('wwFig');
    } else if (!light && dl.parentNode === stage) {
      home.yearParent.insertBefore(year, home.yearNext);
      home.dlParent.insertBefore(dl, home.dlNext);
      dl.classList.remove('wwFig');
    }
  }
  function on() {
    sync();
    if (!mo) { mo = new MutationObserver(sync); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); }
  }
  function off() {
    if (mo) { mo.disconnect(); mo = null; }
    glue(false);
    if (home && dl.parentNode !== home.dlParent) {
      home.yearParent.insertBefore(year, home.yearNext);
      home.dlParent.insertBefore(dl, home.dlNext);
      dl.classList.remove('wwFig');
    }
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E09 = { title: 'Светлая версия: под хиро фраза и 4 цифры одной секцией, как у Titan', on: on, off: off };
})();
