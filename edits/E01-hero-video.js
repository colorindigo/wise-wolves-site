/* E01 · Хиро главной: фон — видео вместо фото дюны
   Просьба владельца 10.12.2026: «на главную на фон поставь вот это видео фона с этого сайта
   https://mandala.framer.website/». Видео — фон хиро шаблона Mandala (Framer), 1920×1080, 10 с, по кругу, без звука:
   framerusercontent.com/assets/yRnijo7PDqWkI1jNm8VMsqdm4.mp4 → media/video/mandala-bg.mp4.
   Было: фото hero-dune.webp (img.home-hero__cover). Стало: видео с тем же классом — та же раскладка (cover, 70% 50%),
   затемнение .home-hero__grade поверх осталось как было. Фото больше не постер: до первого кадра фон пустой, видео проявляется. */
(function () {
  var v = null;
  function on() {
    var img = document.querySelector('img.home-hero__cover');
    if (!img || v) return;
    v = document.createElement('video');
    v.className = img.className;
    for (var a of img.getAttributeNames()) if (a.startsWith('data-astro')) v.setAttribute(a, '');
    v.src = 'media/video/mandala-bg.mp4';
    // Постера больше нет: фото дюны проступало до первого кадра видео (владелец 11.12.2026: «на хиро фоне старый фон —
    // убери»). Видео проявляется само, когда пошло (класс is-on, стиль — E01-hero-video.css).
    v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    img.after(v); img.hidden = true;
    v.play().catch(function () {});
  }
  function off() {
    var img = document.querySelector('img.home-hero__cover');
    if (v) { v.remove(); v = null; }
    if (img) img.hidden = false;
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E01 = { title: 'Видео фона в хиро (Mandala)', on: on, off: off };
})();
