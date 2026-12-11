/* E25 · Предупреждение о рисках — кнопкой рядом с «Explore our solutions», текст по наведению
   Владелец 11.12.2026: «тут делаем кнопку в бордере про риск, а текст внизу убираем и добавляем его, когда навели на этот
   блок». На десктопе (≥ 901) в шапку раздела услуг (.puzzle-head__side), справа от «Explore our solutions», переезжает
   контурная кнопка «Risk notice» из блока Risk warning (её делает E03, ведёт на страницу risk-notice). Заголовок «Risk
   warning» и оба абзаца переезжают в плашку под кнопкой, видимую при наведении или фокусе. Сам блок под карточками
   скрывается. Копия дословная, полностью (раскрытые части абзацев видны). На узких экранах наведения нет — блок остаётся
   на своём месте, как был. off() и сужение окна возвращают всё на место. */
(function () {
  var mq = matchMedia('(min-width: 901px)'), box = null, ico = null, moved = [], live = false;
  function mount() {
    if (box) return;
    var side = document.querySelector('.puzzle-head__side'), rn = document.querySelector('.risknote');
    var btn = rn && rn.querySelector('.risknote__head .risknote__more');
    if (!side || !rn || !btn) return;
    box = document.createElement('div'); box.className = 'wwRisk';
    var pop = document.createElement('div'); pop.className = 'wwRisk__pop'; pop.setAttribute('role', 'note');
    var items = [btn, rn.querySelector('.risknote__label')].concat([].slice.call(rn.querySelectorAll('.risknote__text')));
    moved = items.filter(Boolean).map(function (el) { return { el: el, parent: el.parentNode, next: el.nextSibling }; });
    box.append(btn);
    // Владелец 11.12.2026: «у кнопки риска сделай вопросительный знак в кружке, иконку слева от текста». Значок собран тем же
    // перекатом, что надпись (.wbBtn__text с __o и __c), поэтому при наведении он меняет цвет вместе с ней.
    var svg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/>' +
      '<path d="M9.6 9.3a2.5 2.5 0 0 1 4.85.85c0 1.7-2.45 2.2-2.45 3.6"/><path d="M12 17.1v.01"/></svg>';
    ico = document.createElement('span'); ico.className = 'wbBtn__text wwRiskIco'; ico.setAttribute('aria-hidden', 'true');
    ico.innerHTML = '<span class="wbBtn__o">' + svg + '</span><span class="wbBtn__c">' + svg + '</span>';
    var txt = btn.querySelector('.wbBtn__text'); txt && btn.insertBefore(ico, txt);
    moved.slice(1).forEach(function (m) { pop.append(m.el); });
    box.append(pop);
    side.append(box);
    pop.id = 'wwRiskPop'; btn.setAttribute('aria-describedby', 'wwRiskPop');
    document.documentElement.classList.add('ww-risk-moved');
  }
  function unmount() {
    if (!box) return;
    ico && ico.remove(); ico = null;
    moved.slice().reverse().forEach(function (m) { m.parent.insertBefore(m.el, m.next); });
    moved[0] && moved[0].el.removeAttribute('aria-describedby');
    box.remove(); box = null; moved = [];
    document.documentElement.classList.remove('ww-risk-moved');
  }
  function sync() { mq.matches ? mount() : unmount(); }
  function on() { if (live) return; live = true; sync(); mq.addEventListener('change', sync); }
  function off() { if (!live) return; live = false; mq.removeEventListener('change', sync); unmount(); }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E25 = { title: 'Риски: кнопка «Risk notice» рядом с «Explore our solutions», текст по наведению', on: on, off: off };
})();
