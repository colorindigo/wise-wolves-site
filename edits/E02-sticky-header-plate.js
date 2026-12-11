/* Парный скрипт E02: класс is-scrolled у шапки, пока страница прокручена больше 8 px. */
(function () {
  var h, tick = false;
  function upd() { tick = false; if (h) h.classList.toggle('is-scrolled', scrollY > 8); }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(upd); } }
  function on() { h = document.querySelector('.site-header'); addEventListener('scroll', onScroll, { passive: true }); upd(); }
  function off() { removeEventListener('scroll', onScroll); if (h) h.classList.remove('is-scrolled'); }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E02 = { title: 'Шапка: белая колбаска при прокрутке', on: on, off: off };
})();
