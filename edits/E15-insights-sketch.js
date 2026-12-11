/* E15 · Скетч-превью в Insights: поверх каждого фото кладётся его карандашный скетч из media/sketch/<имя>.webp.
   Скетча нет (не сгенерирован) — карточка остаётся с фото, без подмены. Стили — E15-insights-sketch.css. */
(() => {
  const added = [];
  function on() {
    // Скетчи отклонены владельцем 11.12.2026 («фигня, верни обратно»): слой не вставляется. Без этого браузер, успевший
    // закэшировать файлы скетчей, рисовал их криво при наведении («по ховеру глюк скетча»).
    return;
    document.querySelectorAll('.newsroom .article__cover img:not(.wwSketch)').forEach((img) => {
      const cover = img.parentElement;
      if (cover.querySelector('.wwSketch')) return;
      const name = (img.getAttribute('src') || '').split('/').pop().replace(/\.[a-z]+$/i, '');
      if (!name) return;
      const sk = new Image();
      sk.className = 'wwSketch';
      sk.alt = '';
      sk.decoding = 'async';
      sk.onerror = () => sk.remove();
      sk.src = '/wise-wolves-site/media/sketch/' + name + '.webp';
      cover.appendChild(sk);
      added.push(sk);
    });
  }
  function off() { added.splice(0).forEach((n) => n.remove()); }
  (window.WWEdit = window.WWEdit || {}).E15 = { title: 'Insights: белый фон, скетч-превью', on, off };
})();
