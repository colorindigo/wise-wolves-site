/* E18 · Фон блока «Ready to talk?» — тёмная анимация хиро главной. Владелец 11.12.2026: «поле оставляем, но фон меняем
   на анимацию из главной, которая тёмная».
   Было: градиент сайта (--grad-hero / field-dark). Стало: то же видео, что в тёмном хиро (E01, media/video/mandala-bg.mp4,
   постер — фото дюны), и тот же слой затемнения .home-hero__grade поверх. Узлы берут классы и атрибут стилей хиро, поэтому
   раскладка (cover, 70% 50%) и затемнение — ровно как в хиро, включая его телефонный вариант. Текст и кнопки не тронуты. */
(() => {
  let made = [];
  function on() {
    const band = document.querySelector('.cta-band');
    if (!band || band.querySelector('.wwCtaBg')) return;
    const cid = 'data-astro-cid-7vnv4hjx';
    const v = document.createElement('video');
    v.className = 'home-hero__cover wwCtaBg';
    v.setAttribute(cid, '');
    v.src = 'media/video/mandala-bg.mp4';
    v.poster = 'media/photos/hero-dune.webp';
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    const g = document.createElement('div');
    g.className = 'home-hero__grade wwCtaBg';
    g.setAttribute(cid, '');
    g.setAttribute('aria-hidden', 'true');
    band.prepend(v, g);
    band.classList.add('wwCta');
    made.push(v, g);
    v.play().catch(() => {});
  }
  function off() {
    made.splice(0).forEach((n) => n.remove());
    const band = document.querySelector('.cta-band');
    if (band) band.classList.remove('wwCta');
  }
  (window.WWEdit = window.WWEdit || {}).E18 = { title: 'Ready to talk: фон — тёмная анимация хиро', on, off };
})();
