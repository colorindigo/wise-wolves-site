/* E17 · Пункт «3 · Details · Group companies authorised in Cyprus (CySEC, Central Bank of Cyprus)» убран, а то, что он
   говорил про лицензии, переехало абзацем в карточку «A family company». Владелец 11.12.2026: «3 details убираем совсем, а
   описываем про лицензии в family company».
   Текст — подпись пункта дословно, с его цифрой впереди: «3 group companies authorised in Cyprus (CySEC, Central Bank
   of Cyprus).» Регистр «group» и точка в конце — потому что это теперь предложение внутри абзаца. Стили — E17 css. */
(() => {
  let hidden = [], added = [], glued = [];
  function on() {
    const btn = document.querySelector('.facts__details');
    const item = btn && btn.closest('.facts__top-item');
    const body = document.querySelector('.facts__mission-body');
    if (!item || !body || document.querySelector('.wwLic')) return;
    // в ячейке цифры лежит и кнопка «Details» — берётся только текст самой ячейки, без кнопки
    const dt = item.querySelector('.facts__figure');
    const fig = dt ? [...dt.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('') : '';
    const label = ((item.querySelector('.facts__label') || {}).textContent || '').trim();
    if (fig.trim() && label) {
      const p = document.createElement('p');
      p.className = 'facts__mission-body wwLic';
      p.textContent = fig.trim() + ' ' + label.charAt(0).toLowerCase() + label.slice(1) + '.';
      body.after(p);
      added.push(p);
    }
    // «…supported by Wise / Wolves.» — одно слово на последней строке: два последних слова склеены неразрывным пробелом
    const pb = document.querySelector('.facts__phil-body');
    if (pb && pb.childNodes.length === 1 && pb.firstChild.nodeType === 3) {
      const t = pb.textContent, i = t.trimEnd().lastIndexOf(' ');
      if (i > 0) { glued.push([pb, t]); pb.textContent = t.slice(0, i) + String.fromCharCode(160) + t.slice(i + 1); }
    }
    item.style.display = 'none';
    hidden.push(item);
    const dl = item.parentElement;
    if (dl && ![...dl.children].some((c) => getComputedStyle(c).display !== 'none')) { dl.style.display = 'none'; hidden.push(dl); }
  }
  function off() {
    hidden.splice(0).forEach((n) => n.style.removeProperty('display'));
    added.splice(0).forEach((n) => n.remove());
    glued.splice(0).forEach(([n, t]) => { n.textContent = t; });
  }
  (window.WWEdit = window.WWEdit || {}).E17 = { title: 'Facts на белом, лицензии в карточке', on, off };
})();
