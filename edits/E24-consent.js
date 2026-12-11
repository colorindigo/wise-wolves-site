/* E24 · Плашка куки — перенос: «You can change your choice at any time in Cookie settings. Privacy Notice» с новой строки
   (владелец 11.12.2026). Копия не меняется: перед фразой ставится <br>, видимый только на десктопе (стили — E24-consent.css).
   «Reject» — контурная явно, а не по догадке E03: E03 решает «залитая или контурная» по вычисленному фону, и если читает его
   раньше, чем подгрузился E24-consent.css, записывает кнопку в залитые с надписью цвета заливки — кнопка становится пустой
   тёмной пилюлей (поймано владельцем 11.12.2026). Здесь кнопке ставятся класс контурной и цвет надписи при наведении. */
(function () {
  var br = null;
  function reject() {
    var b = document.querySelector('.consent__btn[data-consent="denied"]'); if (!b || !b.classList.contains('wbBtn')) return;
    b.classList.add('wbBtn--out');
    b.style.setProperty('--wb-fill', 'var(--ink-900)'); b.style.setProperty('--wb-lab', 'var(--ink-900)');
    b.style.setProperty('--wb-hv', '#fff');
  }
  function on() {
    reject(); setTimeout(reject, 400); addEventListener("load", reject, { once: true });
    if (br) return;
    var p = document.querySelector('.consent__text'); if (!p) return;
    var t = [].find.call(p.childNodes, function (n) { return n.nodeType === 3 && n.data.indexOf('You can change') >= 0; });
    if (!t) return;
    var i = t.data.indexOf('You can change');
    var rest = t.splitText(i);
    br = document.createElement('br'); br.className = 'wwConsentBr';
    p.insertBefore(br, rest);
  }
  function off() {
    if (!br) return;
    var p = br.parentNode; br.remove(); br = null;
    if (p) p.normalize();
  }
  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E24 = { title: 'Плашка куки: перенос «You can change…» на вторую строку', on: on, off: off };
})();
