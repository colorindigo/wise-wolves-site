/* E29 · Крупный заголовок «About us» над карточками «A family company» и «Philanthropy».
   Владелец 11.12.2026: «у About us крупный заголовок над двумя плашками» — «как тут» (показал «A broad range of financial
   services, in one place»). Разметка и классы — те же, что у заголовка услуг (.puzzle-head / .puzzle-head__title с атрибутом
   Astro), поэтому кегль, вес, интерлиньяж и разрядка приходят из стилей сайта, а не задаются здесь. Текст — слово владельца.
   Буквы толстеют под курсором, как у остальных крупных заголовков (E06): E06 выбирает заголовки при включении, а эта правка
   включается позже, поэтому, если E06 уже работает, она перезапускается. */
(() => {
  let head = null;
  function restartE06() {
    const e6 = (window.WWEdit || {}).E06;
    if (e6 && document.querySelector('.wwW')) { e6.off(); e6.on(); }
  }
  function on() {
    const inner = document.querySelector('.facts .facts__inner');
    const cards = inner && inner.querySelector('.facts__cards');
    if (!cards || head) return;
    const cid = 'data-astro-cid-25p2mmot';
    head = document.createElement('div'); head.className = 'puzzle-head wwFactsHead'; head.setAttribute(cid, '');
    const h = document.createElement('h2'); h.className = 'puzzle-head__title'; h.setAttribute(cid, ''); h.textContent = 'About us';
    head.append(h);
    cards.before(head);
    restartE06();
  }
  function off() { if (!head) return; head.remove(); head = null; restartE06(); }
  (window.WWEdit = window.WWEdit || {}).E29 = { title: 'Заголовок «About us» над карточками', on, off };
})();
