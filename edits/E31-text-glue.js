/* E31 · Красивый текст по всему сайту: склейки неразрывным пробелом (скилл beautiful-text, правило 29).
   Владелец 11.12.2026: «почему подписи под заголовками на второй строке по одному слову, а первая строка длинная, где проверка
   на красивый текст» («Advice on building and adjusting the family's / portfolio.», «… under a written / mandate.»).
   Переносы на сайте зависят от ширины окна, поэтому лечение — склейкой, она держится на любой ширине:
   1. последнее слово абзаца склеено с предыдущим — последняя строка не бывает из одного слова;
   2. служебное слово (предлог, союз, артикль) склеено со следующим — строка не кончается на «and», «the», «of».
   Склейка не ставится, если склеенный кусок шире 0.9 колонки или 280 px: такой кусок браузер не перенесёт и выпустит за край.
   Неразрывный пробел — только кодом символа. Копия не меняется: видимый текст тот же, меняются только места переноса.
   Под склейку не идут: крупные заголовки, разобранные E06 на буквы, кнопки, скрытые копии подписей кнопок. */
(function () {
  var NB = String.fromCharCode(160);
  var SERVICE = 'a an the to of in on at by for from with and or but nor as into onto per via &'.split(' ');
  var SEL = 'main p, main li, main h2, main h3, main h4, main dd, main dt, main .article__title, .wwFoot p';
  var saved = null;
  var cv = document.createElement('canvas').getContext('2d');

  function textNodes(el) {
    var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentElement.closest('[aria-hidden="true"], .wbBtn, .wwW') ? 2 : 1; }
    }), n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function fits(el, chunk) {
    var cs = getComputedStyle(el);
    cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var ls = parseFloat(cs.letterSpacing) || 0;
    var w = cv.measureText(chunk).width + ls * chunk.length;
    return w <= Math.min(el.clientWidth * 0.9, 280);
  }
  // Склеенный кусок вокруг позиции i строки s: от прошлого обычного пробела до следующего.
  function chunkAt(s, i) {
    var a = i, b = i;
    while (a > 0 && !/\s/.test(s[a - 1].replace(NB, 'x'))) a--;
    while (b < s.length && !/\s/.test(s[b].replace(NB, 'x'))) b++;
    return s.slice(a, b);
  }

  function on() {
    if (saved) return;
    saved = [];
    var reSvc = new RegExp('(?<=^|[\\s' + NB + '])(' + SERVICE.map(function (w) { return w.replace('&', '\\&'); }).join('|') + ') +(?=\\S)', 'gi');
    document.querySelectorAll(SEL).forEach(function (el) {
      if (el.querySelector('p, li') || el.closest('[aria-hidden="true"]')) return;
      var nodes = textNodes(el);
      if (!nodes.length) return;
      nodes.forEach(function (n) {
        var t = n.textContent, out = t.replace(reSvc, function (m, word, off) {
          var cand = t.slice(0, off) + word + NB + t.slice(off + m.length);
          return fits(el, chunkAt(cand, off)) ? word + NB : m;
        });
        if (out !== t) { saved.push([n, t]); n.textContent = out; }
      });
      // Последний обычный пробел абзаца → неразрывный.
      for (var k = nodes.length - 1; k >= 0; k--) {
        var n = nodes[k], t = n.textContent.replace(/\s+$/, ''), i = t.search(/ (?=\S*$)/);
        if (i < 0) { if (/\S/.test(t)) break; continue; }
        var cand = n.textContent.slice(0, i) + NB + n.textContent.slice(i + 1);
        // Хвост склеивается только парой слов. Цепочка с уже склеенными предлогами («to the relevant registers.») давала
        // неразрывный кусок в 4 слова: он уезжал целиком и оставлял посреди абзаца строку из одного слова («reported»).
        var ch = chunkAt(cand, i);
        if (ch.split(NB).length <= 2 && fits(el, ch)) {
          if (!saved.some(function (s) { return s[0] === n; })) saved.push([n, n.textContent]);
          n.textContent = cand;
        }
        break;
      }
    });
  }
  function off() {
    if (!saved) return;
    for (var i = saved.length - 1; i >= 0; i--) saved[i][0].textContent = saved[i][1];
    saved = null;
  }
  (window.WWEdit = window.WWEdit || {}).E31 = { title: 'Склейки текста: без однословных хвостов и висячих предлогов', on: on, off: off };
})();
