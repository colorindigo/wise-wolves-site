// E16 · Два 3D-телефона в блоке «One private app…». Модуль грузится обёрткой edits/E16-app-phones.js, когда блок
// подходит к экрану. Телефон — модель владельца из Spline (phone.glb) с маткапом тёмно-серого матового металла v6 —
// тот же, что во вставках ролика WW Oleg (experiments/promo, Phone.tsx · PresetStage.tsx).
// Правый телефон кликается: идёт флоу онбординга из Figma WW Labs («WWLabs onboarding flow» 19190:4711, экспорт 3×
// из вставки «Онбординг», здесь тоже 3×) и вход на главную (`Main · kit v1` / `Main` 19566:39204, экспорт 11.12.2026).
// Ввод на экранах — перенос wwonbMotion.ts / WWOnboarding.tsx: те же координаты, шрифты и времена событий, только
// время идёт по клику: клик — экран проигрывает своё действие и пуш к следующему.
// Левый телефон показывает заставку: знак и надпись собираются, по диагонали плывут кольца частиц — всё рисуется
// кодом в каждом кадре, без видео.
// Кривые — пара владельца: вперёд (0.72, 0, 0, 1), назад (1, 0, 0.28, 1).
import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const BASE = new URL('./', import.meta.url).href;

// ── кривые ──
function bez(x1, y1, x2, y2) {
  const bx = (s) => 3 * x1 * s * (1 - s) * (1 - s) + 3 * x2 * s * s * (1 - s) + s * s * s;
  const by = (s) => 3 * y1 * s * (1 - s) * (1 - s) + 3 * y2 * s * s * (1 - s) + s * s * s;
  return (t) => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bx(m) < t) lo = m; else hi = m; }
    return by((lo + hi) / 2);
  };
}
const ENTER = bez(0.72, 0, 0, 1);
const EXIT = bez(1, 0, 0.28, 1);
const ph = (t, t0, d, f = ENTER) => f(Math.min(1, Math.max(0, (t - t0) / d)));
const mix = (a, b, k) => a + (b - a) * k;

// ── тайминг флоу: перенос wwonbMotion.ts (секунды от начала вставки) ──
const FILM0 = 146.56;
const b = (f) => f - FILM0;
const SCREENS = ['splash', 'country', 'phone', 'sms', 'details', 'passcode', 'passcode2', 'faceid', 'interests', 'assets', 'manager', 'main'];
const BG = SCREENS.map((n) => (n === 'splash' ? 'splash_bg' : n === 'faceid' ? 'faceid_bg' : 'bg'));
const E = {
  splashTap: b(149.154),
  country: { tap: b(150.071), open: b(150.071) + 0.04, openD: 0.45, pick: b(150.965), close: b(150.965) + 0.2, closeD: 0.4, go: b(152.057) },
  phone: { type0: b(152.521) + 0.33, dt: 0.1, text: '40 554 33 23', go: b(154.506) },
  sms: { keys: [155.447, 155.669, 155.911, 156.131, 156.352, 156.572].map(b), code: '470192' },
  details: { type0: b(157.156), dt: 0.085, first: 'Florian', tap2: b(157.896), type1: b(157.896) + 0.11, last: 'Ivanova',
    tap3: b(158.814), date: b(158.814) + 0.12, dateD: 0.25, go: b(159.324) },
  pass: { keys: [160.06, 160.311, 160.46, 160.61, 160.776, 160.92].map(b), digits: [1, 9, 8, 4, 2, 7] },
  pass2: { keys: [161.51, 161.763, 161.91, 162.06, 162.239, 162.38].map(b), digits: [1, 9, 8, 4, 2, 7] },
  faceTap: b(163.701),
  interests: { chips: [b(164.619), b(165.083)], go: b(165.559) },
  assets: { drag: b(166.569), dragD: 0.8, k0: 2, k1: 4, go: b(167.800) },
  managerTap: b(170.099),
};
// пуши: рывок (середина пути кривой) на долях ролика; последний — «Enter Wise Wolves» → главная (новый, 0.5 с после нажатия)
const PUSH = [149.607, 152.521, 154.971, 156.956, 159.812, 161.252, 162.703, 164.143, 166.151, 168.194].map(b).concat([E.managerTap + 0.5]);
const PUSH_D = 0.5;
const MID = (() => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ENTER(m) < 0.5) lo = m; else hi = m; } return lo; })();
const pushT0 = (i) => PUSH[i] - MID * PUSH_D;
const pushAt = (t, i) => ph(t, pushT0(i), PUSH_D);
const flowAt = (t) => {
  let a = 0;
  for (let i = 0; i < PUSH.length; i++) {
    const p = pushAt(t, i);
    if (p >= 1) { a = i + 1; continue; }
    if (p > 0) return { a: i, b: i + 1, p };
    break;
  }
  return { a, b: -1, p: 0 };
};
const press = (t, tp, down = 0.16, up = 0.16) => (t < tp ? ph(t, tp - down, down) : 1 - ph(t, tp + 0.04, up, EXIT));
const tapKey = (t, tp) => press(t, tp, 0.06, 0.14);
const typed = (t, t0, dt, n) => (t < t0 ? 0 : Math.min(n, Math.floor((t - t0) / dt) + 1));
const count = (t, times) => times.filter((x) => t >= x).length;
const caretOn = (t, last) => (t < last + 0.5 ? 1 : Math.floor((t - last - 0.5) / 0.5) % 2 === 0 ? 0 : 1);
const knobK = (t) => mix(E.assets.k0, E.assets.k1, ph(t, E.assets.drag, E.assets.dragD));
const AMOUNT = ['<1M', '<1M', '1–5M', '5–10M', '10–25M', '25–50M'];
const DIM = 0.35, DIM_TAIL = [0.6, 0.95, 0.92], SHADOW = { w: 28, a: 0.55 };

// Первое событие экрана: ждём чуть раньше него, чтобы экран встречал клик пустым.
const FIRST = [E.splashTap - 0.16, E.country.tap - 0.06, E.phone.type0, E.sms.keys[0] - 0.06, E.details.type0,
  E.pass.keys[0] - 0.06, E.pass2.keys[0] - 0.06, E.faceTap - 0.16, E.interests.chips[0] - 0.04, E.assets.drag, E.managerTap - 0.16];
const landing = (i) => (i === 0 ? -Infinity : pushT0(i - 1) + PUSH_D);
const waitAt = (i) => (i === 0 ? FIRST[0] - 0.3 : FIRST[i] === undefined ? landing(i) : Math.min(landing(i), FIRST[i] - 0.02));
const segEnd = (i) => pushT0(i) + PUSH_D;   // экран i проиграл действие и пуш к i + 1 закончился

// ── рисование в pt кадра Figma 390 × 844 ──
const MAN = '"E16 Manrope", system-ui, sans-serif', GEI = '"E16 Geist", system-ui, sans-serif';
const VALUE = `500 16px ${MAN}`;
const rr = (c, r, rad) => { c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, rad); };
const crop = (c, img, r) => { const k = img.width / 390; c.drawImage(img, r.x * k, r.y * k, r.w * k, r.h * k, r.x, r.y, r.w, r.h); };
const fill = (c, r, color, rad = 0) => { c.fillStyle = color; if (rad) { rr(c, r, rad); c.fill(); } else c.fillRect(r.x, r.y, r.w, r.h); };
const text = (c, s, x, y, font, color, align = 'left', ls = 0) => {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.letterSpacing = `${ls}px`; c.fillText(s, x, y); c.letterSpacing = '0px';
};
const width = (c, s, font) => { c.font = font; c.letterSpacing = '0px'; return c.measureText(s).width; };
const caret = (c, x, fy, a = 1) => { if (a <= 0) return; c.globalAlpha = a; fill(c, { x, y: fy + 17, w: 2, h: 22 }, '#FFFFFF', 1); c.globalAlpha = 1; };
const focus = (c, r, a) => {
  if (a <= 0) return;
  c.globalAlpha = a; c.strokeStyle = '#FFFFFF'; c.lineWidth = 1;
  rr(c, { x: r.x + 0.5, y: r.y + 0.5, w: r.w - 1, h: r.h - 1 }, 11.5); c.stroke(); c.globalAlpha = 1;
};
const button = (c, scr, bg, r, p) => {
  if (p <= 0) return;
  const pad = 2, k = scr.width / 390;
  crop(c, bg, { x: r.x - pad, y: r.y - pad, w: r.w + 2 * pad, h: r.h + 2 * pad });
  const s = 1 - 0.03 * p;
  const w = r.w * s, h = r.h * s, x = r.x + (r.w - w) / 2, y = r.y + (r.h - h) / 2;
  c.drawImage(scr, r.x * k, r.y * k, r.w * k, r.h * k, x, y, w, h);
  c.globalCompositeOperation = 'darken'; c.globalAlpha = p;
  fill(c, { x, y, w, h }, '#A3A3A3', 12 * s);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
};
const BTN_MAIN = { x: 16, y: 754, w: 358, h: 56 };
const BTN_HIGH = { x: 16, y: 690, w: 358, h: 56 };
const FIELD = (y) => ({ x: 16, y, w: 358, h: 56 });
const COUNTRY = FIELD(259);
const NUMBER = { x: 161, y: 259, w: 213, h: 56 };
const DETAILS = [FIELD(229), FIELD(305), FIELD(381)];
const SLOTS = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 16 + 61 * i, y: 229, w: 53, h: 56 }));
const PASS_X = [109, 144, 178.5, 212.5, 246.5, 280.5];
const KEY = (d) => {
  const r = d === 0 ? 3 : Math.floor((d - 1) / 3), col = d === 0 ? 1 : (d - 1) % 3, w = (358 - 8) / 3;
  return { x: 16 + col * (w + 4), y: 510 + r * 76, w, h: 72 };
};
const CHIPS = [
  { r: { x: 16, y: 211, w: 201, h: 56 }, label: 'Payments & Multi-currency' },
  { r: { x: 178, y: 339, w: 155, h: 56 }, label: 'Asset Management' },
];
const SCALE = { stop0: 40, step: 62, cy: 404 };
const ctr = (r) => [r.x + r.w / 2, r.y + r.h / 2];
// Куда нажимать на каждом экране — там пульсирует подсказка, пока экран ждёт клика.
const HINT = [ctr(BTN_HIGH), ctr(COUNTRY), ctr(NUMBER), ctr(SLOTS[0]), ctr(DETAILS[0]), ctr(KEY(1)), ctr(KEY(1)),
  ctr(BTN_HIGH), ctr(CHIPS[0].r), [SCALE.stop0 + SCALE.step * 2, SCALE.cy], ctr(BTN_MAIN), [195, 560]];

const MAIN_H = 1312, STRIP = 132, MAIN_SCROLL = 440;   // главная: кадр 390 × 1312; таб-бар — нижние 132 pt

function overlay(c, im, i, t) {
  const name = SCREENS[i];
  const scr = im[`ns_${name}`], bg = im[BG[i]];
  let scrim = 0;
  if (name === 'splash') button(c, scr, bg, BTN_HIGH, press(t, E.splashTap));
  if (name === 'country') {
    const q = E.country;
    if (t >= q.pick) { fill(c, { x: 26, y: 266, w: 312, h: 42 }, '#1B1B1B'); text(c, 'Cyprus', 32, COUNTRY.y + 34, VALUE, '#FFFFFF'); }
    focus(c, COUNTRY, ph(t, q.tap - 0.06, 0.12) - ph(t, q.close, 0.2, EXIT));
    button(c, scr, bg, BTN_MAIN, press(t, q.go));
    const o = ph(t, q.open, q.openD) - ph(t, q.close, q.closeD, EXIT);
    if (o > 0) {
      scrim = 0.8 * o;
      c.fillStyle = `rgba(0,0,0,${scrim})`; c.fillRect(-4, 0, 398, 844);
      const y = 300 + 544 * (1 - o), sel = ph(t, q.pick - 0.04, 0.12);
      c.drawImage(im.sheet_unsel, 0, y, 390, 544);
      if (sel > 0) { c.globalAlpha = sel; c.drawImage(im.sheet_sel, 0, y, 390, 544); c.globalAlpha = 1; }
    }
  }
  if (name === 'phone') {
    const q = E.phone, n = typed(t, q.type0, q.dt, q.text.length);
    fill(c, { x: NUMBER.x + 8, y: 266, w: NUMBER.w - 16, h: 42 }, '#1B1B1B');
    const s = q.text.slice(0, n);
    text(c, s, NUMBER.x + 16, NUMBER.y + 34, VALUE, '#FFFFFF');
    const last = n ? q.type0 + (n - 1) * q.dt : q.type0 - 0.6;
    focus(c, NUMBER, 1);
    caret(c, NUMBER.x + 16 + width(c, s, VALUE) + 1, NUMBER.y, caretOn(t, last));
    button(c, scr, bg, BTN_MAIN, press(t, q.go));
  }
  if (name === 'sms') {
    const q = E.sms, n = count(t, q.keys);
    crop(c, bg, { x: 12, y: 225, w: 366, h: 64 });
    SLOTS.forEach((r, j) => {
      fill(c, r, '#141414', 12);
      const cx = r.x + r.w / 2;
      if (j < n) text(c, q.code[j], cx, r.y + 37, `400 24px ${GEI}`, '#A3A3A3', 'center');
      else if (j === n) { focus(c, r, 1); fill(c, { x: cx - 1, y: r.y + 17, w: 2, h: 22 }, '#FFFFFF', 1); }
      else text(c, '-', cx, r.y + 37, `400 24px ${GEI}`, '#7E7E7E', 'center');
    });
  }
  if (name === 'details') {
    const q = E.details, f = DETAILS;
    const n1 = typed(t, q.type0, q.dt, q.first.length), n2 = typed(t, q.type1, q.dt, q.last.length);
    fill(c, { x: 24, y: f[0].y + 7, w: 330, h: 42 }, '#1B1B1B');
    text(c, q.first.slice(0, n1), 32, f[0].y + 34, VALUE, '#FFFFFF');
    if (n2 > 0) { fill(c, { x: 24, y: f[1].y + 7, w: 330, h: 42 }, '#1B1B1B'); text(c, q.last.slice(0, n2), 32, f[1].y + 34, VALUE, '#FFFFFF'); }
    const dv = ph(t, q.date, q.dateD);
    if (dv > 0) { c.globalAlpha = dv; crop(c, im.ns_details_filled, f[2]); c.globalAlpha = 1; }
    const in2 = ph(t, q.tap2 - 0.06, 0.12), in3 = ph(t, q.tap3 - 0.06, 0.12);
    const fa = [1 - in2, in2 - in3, in3 - ph(t, q.go - 0.3, 0.2, EXIT)];
    f.forEach((r, j) => focus(c, r, fa[j]));
    if (t < q.tap2) caret(c, 32 + width(c, q.first.slice(0, n1), VALUE) + 1, f[0].y, caretOn(t, n1 ? q.type0 + (n1 - 1) * q.dt : q.type0 - 0.6));
    else if (t < q.tap3) caret(c, 32 + width(c, q.last.slice(0, n2), VALUE) + 1, f[1].y, caretOn(t, n2 ? q.type1 + (n2 - 1) * q.dt : q.tap2));
    button(c, scr, bg, BTN_MAIN, press(t, q.go));
  }
  if (name === 'passcode' || name === 'passcode2') {
    const q = name === 'passcode' ? E.pass : E.pass2, n = count(t, q.keys);
    crop(c, bg, { x: 96, y: 212, w: 198, h: 36 });
    PASS_X.forEach((x, j) => {
      if (j < n) fill(c, { x: x - 1.5, y: 219, w: 3, h: 22 }, '#FFFFFF', 1.5);
      else fill(c, { x: x - 1, y: 223, w: 2, h: 14 }, '#4B4B4B', 1);
    });
    q.keys.forEach((tk, j) => {
      const p = tapKey(t, tk);
      if (p <= 0) return;
      c.globalCompositeOperation = 'lighten'; c.globalAlpha = p;
      fill(c, KEY(q.digits[j]), '#303030', 12);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    });
  }
  if (name === 'faceid') button(c, scr, bg, BTN_HIGH, press(t, E.faceTap));
  if (name === 'interests') {
    const q = E.interests;
    CHIPS.forEach((ch, j) => {
      const a = 1 - ph(t, q.chips[j] - 0.04, 0.14);
      if (a <= 0) return;
      c.globalAlpha = a;
      fill(c, ch.r, '#1B1B1B', 12);
      text(c, ch.label, ch.r.x + ch.r.w / 2, ch.r.y + 33.3, `500 13px ${MAN}`, '#FFFFFF', 'center');
      c.globalAlpha = 1;
    });
    button(c, scr, bg, BTN_MAIN, press(t, q.go));
  }
  if (name === 'assets') {
    const sc = SCALE, k = knobK(t), xk = sc.stop0 + sc.step * k;
    crop(c, bg, { x: 18, y: 377, w: 356, h: 54 });
    const line = (x0, x1, col) => { if (x1 > x0) fill(c, { x: x0, y: sc.cy - 2, w: x1 - x0, h: 4 }, col); };
    line(sc.stop0, xk - 35, '#FFFFFF');
    line(xk + 20, sc.stop0 + sc.step * 5, '#4B4B4B');
    for (let s = 0; s < 6; s++) {
      const cx = sc.stop0 + sc.step * s;
      if (cx < xk - 30) fill(c, { x: cx - 6, y: sc.cy - 6, w: 12, h: 12 }, '#FFFFFF', 4);
      else if (cx > xk + 22) fill(c, { x: cx - 6, y: sc.cy - 6, w: 12, h: 12 }, '#4B4B4B', 4);
    }
    c.drawImage(im.knob, xk - 37, sc.cy - 21, 59, 42);
    crop(c, bg, { x: 16, y: 249, w: 358, h: 76 });
    text(c, AMOUNT[Math.round(k)], 195 + 0.8, 316.1, `200 80px ${MAN}`, '#FFFFFF', 'center', 1.6);
    button(c, scr, bg, BTN_MAIN, press(t, E.assets.go));
  }
  if (name === 'manager') button(c, scr, bg, BTN_MAIN, press(t, E.managerTap));
  return scrim;
}

// Главная: содержимое прокручивается под стоящими строкой статуса и таб-баром.
function drawMain(c, im, scroll) {
  const m = im.main, k = m.width / 390;
  c.drawImage(m, 0, scroll * k, 390 * k, 844 * k, 0, 0, 390, 844);
  if (scroll > 0.5) {   // под строкой статуса — затемнение, как у плашки шапки; сама строка — поверх, из composeAt
    const g = c.createLinearGradient(0, 0, 0, 72);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 390, 72);
  }
  c.drawImage(im.mainStrip, 0, 844 - STRIP - 40, 390, STRIP + 40);
}

function makeFlow(im, S, VH) {
  const W = 390 * S, H = VH * S;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const k = VH / 844, dw = 390 * S * k, dx = (W - dw) / 2;
  const st = { t: waitAt(0), target: waitAt(0), wait: 0, queued: false, idle: 0, scroll: 0, scroll0: 0, scroll1: 0, scrollT: -1,
    fade: 0, fadeDir: 0, ripples: [] };
  // текущий ожидающий экран
  const waiting = () => { for (let i = SCREENS.length - 1; i >= 0; i--) if (st.t >= waitAt(i) - 1e-6) return i; return 0; };
  st.wait = 0;

  function screen(i, ox, t) {
    c.setTransform(S * k, 0, 0, S * k, ox + dx, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    let scrim = 0;
    if (SCREENS[i] === 'main') drawMain(c, im, st.scroll);
    else {
      if (SCREENS[i] === 'splash') c.drawImage(im.splash_bg, 0, 0, 390, 844);   // видео под слоями заставки
      c.drawImage(im[`ns_${SCREENS[i]}`], 0, 0, 390, 844); scrim = overlay(c, im, i, t);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    return scrim;
  }
  function draw(now) {
    const t = st.t;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const f = flowAt(t);
    let scrim = 0;
    if (f.b < 0) scrim = screen(f.a, 0, t);
    else {
      const xa = -0.3 * W * f.p, xb = W * (1 - f.p);
      scrim = screen(f.a, xa, t);
      const sm = Math.min(1, Math.max(0, (f.p - DIM_TAIL[0]) / (DIM_TAIL[1] - DIM_TAIL[0])));
      c.fillStyle = `rgba(0,0,0,${DIM * f.p + (DIM_TAIL[2] - DIM) * sm * sm * (3 - 2 * sm)})`;
      c.fillRect(xa, 0, W, H);
      const sw = SHADOW.w * S, g = c.createLinearGradient(xb - sw, 0, xb, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${SHADOW.a})`);
      c.fillStyle = g; c.fillRect(xb - sw, 0, sw, H);
      screen(f.b, xb, t);
    }
    c.globalAlpha = 1 - scrim;
    c.drawImage(im.status, dx, 0, dw, 59 * S * k);
    c.globalAlpha = 1;
    // касания и подсказка — в pt кадра
    c.setTransform(S * k, 0, 0, S * k, dx, 0);
    st.ripples = st.ripples.filter((r) => now - r.t0 < 0.6);
    st.ripples.forEach((r) => {
      const q = ENTER(Math.min(1, (now - r.t0) / 0.6));
      c.globalAlpha = 0.28 * (1 - q); c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(r.x, r.y, 10 + 26 * q, 0, Math.PI * 2); c.fill();
    });
    const resting = st.t >= st.target - 1e-6 && st.scrollT < 0 && st.fadeDir === 0;
    if (resting && st.idle > 0.9) {   // пульс у места нажатия: кольцо расходится и гаснет, раз в 1.6 с
      const [hx, hy] = HINT[st.wait];
      const ph1 = ((st.idle - 0.9) % 1.6) / 1.6, q = ENTER(Math.min(1, ph1 / 0.9));
      c.globalAlpha = 0.55 * (1 - q); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(hx, hy, 8 + 22 * q, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 0.5 * Math.min(1, (st.idle - 0.9) / 0.4); c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(hx, hy, 5, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
    if (st.fade > 0) { c.fillStyle = `rgba(0,0,0,${st.fade})`; c.fillRect(0, 0, W, H); }
  }
  // dt — с прошлого кадра; now — часы сцены. Возвращает true, если холст надо перерисовать.
  function step(dt, now) {
    let dirty = st.ripples.length > 0;
    { const f = flowAt(st.t); if ((f.a === 0 || f.b === 0) && im.splashLive && im.splashLive()) dirty = true; }   // заставка — живое видео
    if (st.t < st.target) {
      st.t = Math.min(st.target, st.t + dt); st.idle = 0; dirty = true;
      if (st.t >= st.target) {
        st.wait = waiting();
        if (st.queued && st.wait < SCREENS.length - 1) { st.queued = false; st.target = segEnd(st.wait); }
        else st.queued = false;
      }
    } else st.idle += dt;
    if (st.scrollT >= 0) {
      st.scrollT += dt; dirty = true;
      const q = (st.scroll1 > st.scroll0 ? ENTER : EXIT)(Math.min(1, st.scrollT / 1.1));
      st.scroll = mix(st.scroll0, st.scroll1, q);
      if (st.scrollT >= 1.1) st.scrollT = -1;
    }
    if (st.fadeDir !== 0) {
      dirty = true;
      st.fade += st.fadeDir * dt / 0.4;
      if (st.fade >= 1) {   // в темноте — назад к заставке
        st.fade = 1; st.fadeDir = -1;
        st.t = st.target = waitAt(0); st.wait = 0; st.scroll = 0; st.idle = 0;
      } else if (st.fade <= 0) { st.fade = 0; st.fadeDir = 0; }
    }
    if (st.idle > 0.9) dirty = true;
    if (dirty) draw(now);
    return dirty;
  }
  // клик по экрану в pt кадра (x, y) — или null
  function tap(pt, now) {
    if (pt) st.ripples.push({ x: pt[0], y: pt[1], t0: now });
    if (st.fadeDir !== 0) return;
    if (st.t < st.target) { st.queued = true; return; }
    const i = st.wait;
    if (SCREENS[i] === 'main') {
      if (st.scrollT >= 0) return;
      if (st.scroll < MAIN_SCROLL / 2) { st.scroll0 = st.scroll; st.scroll1 = MAIN_SCROLL; st.scrollT = 0; }
      else st.fadeDir = 1;   // прокрутили главную — следующий клик начинает флоу заново
      st.idle = 0;
      return;
    }
    st.target = segEnd(i); st.idle = 0;
  }
  // экран → pt кадра Figma (для кругов касания)
  const toPt = (u, v) => [(u * W - dx) / (S * k), ((1 - v) * H) / (S * k)];
  draw(0);
  return { canvas: cv, step, tap, toPt, state: st };
}

// ── заставка онбординга: экран `onboarding · splash` из Figma (WW Labs 19267:6236) — зацикленное видео частиц
// `start_2x_loop` под двумя слоями затемнения, как в рамке `bg anim` (bg/canvas 40 % Soft light и 40 % обычным), поверх —
// слои экрана: заголовок с текстом, кнопки, логотип, статус-бар. Владелец 11.12.2026: «заставку… есть зацикленная в фигме,
// возьми там с видео», «в первом блоке будет онбординг телефона, а во втором чат», «не нужно просто заставку».
// Было: отдельный телефон с заставкой, нарисованной кодом, и статичный кадр видео под первым экраном флоу.
// Отдаёт два холста 1170 × 2532 (pt × 3): bg — видео с затемнением, обновляется вызовом update(); top — слои экрана.
function makeSplashLayer(im, video, poster) {
  // Выгрузка Figma кладёт слои на непрозрачный чёрный. Текст и логотип белые (знак — белый с прозрачностью), поэтому
  // прозрачность восстанавливается по яркости: белый, альфа = яркость. Кнопки непрозрачны — берутся по своим
  // прямоугольникам (16, 2 и 16, 66; 358 × 56; радиус 12).
  const lumaKey = (img) => {
    const k2 = document.createElement('canvas'); k2.width = img.width; k2.height = img.height;
    const x = k2.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, k2.width, k2.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { a[i + 3] = Math.max(a[i], a[i + 1], a[i + 2]); a[i] = a[i + 1] = a[i + 2] = 255; }
    x.putImageData(d, 0, 0); return k2;
  };
  // слои — 3× (выгрузка Figma 11.12.2026; владелец: «статику тоже в 3 икс сделай»), координаты в pt кадра 390 × 844
  const top = document.createElement('canvas'); top.width = 390 * 3; top.height = 844 * 3;
  {
    const t = top.getContext('2d');
    t.setTransform(3, 0, 0, 3, 0, 0);
    t.drawImage(lumaKey(im.sp_body), 0, 0, 390, 688);
    t.drawImage(lumaKey(im.sp_logo), 96, 114, 197, 214);
    t.save(); t.beginPath();
    [2, 66].forEach((y) => t.roundRect(16, 688 + y, 358, 56, 12));
    t.clip(); t.drawImage(im.sp_footer, 0, 688, 390, 156); t.restore();
  }
  // Фон — 3× (1170 × 2532): видео 1080 × 1920 (было 720 × 1280 в холсте 2×, владелец: «видео… мутное»). Пока видео не
  // готово, рисуется его первый кадр (poster, video/splash.jpg) — видео стартует с того же кадра, подмена не видна.
  const Q = 3;
  const bg = document.createElement('canvas'); bg.width = 390 * Q; bg.height = 844 * Q;
  const c = bg.getContext('2d');
  let shown = -1;
  // true — если кадр видео сменился и холст перерисован
  function update() {
    const live = video.videoWidth && video.readyState >= 2;
    const src = live ? video : poster;
    if (!live) { if (shown !== -1 || !poster) return false; }
    else if (video.currentTime === shown) return false;
    shown = live ? video.currentTime : -2;
    const vw = live ? video.videoWidth : poster.width, vh = live ? video.videoHeight : poster.height;
    c.setTransform(Q, 0, 0, Q, 0, 0);
    const sc = Math.max(390 / vw, 844 / vh), w = vw * sc, h = vh * sc;   // по заполнению кадра 390 × 844, по центру
    c.drawImage(src, (390 - w) / 2, (844 - h) / 2, w, h);
    c.globalAlpha = 0.4; c.fillStyle = '#000';
    c.globalCompositeOperation = 'soft-light'; c.fillRect(0, 0, 390, 844);
    c.globalCompositeOperation = 'source-over'; c.fillRect(0, 0, 390, 844);
    c.globalAlpha = 1;
    return true;
  }
  update();
  return { bg, top, update };
}

// ── главная: запись рига обновления (experiments/refresh, режим «По цифре · v1» — Figma «Main · refreshing · motion v1»
// 20509:16952, скелетон «$ .00» и кольца графика — `loading / preloader` 20645:20907). Владелец 11.12.2026: «на втором не чат
// показывать, а главную, и что там делаем рефреш — анимация скелетонов и графика, когда он белый, и потом обновление данных,
// и так по кругу через 10 сек». Видео 20 с: два обновления по 10 с, 2,234,920 → 2,236,480 → обратно — петля без шва.
// Записано headless Chrome (screencast в реальном времени), 1170 × 2532 (3×), 30 к/с; владелец 11.12.2026: «видео… в лучшем
// разрешении… а то мутное» — было 390 × 844. Кадр 844 pt вписан в экран телефона по высоте.
function makeHome(video, S, VH, poster) {
  const W = 390 * S, H = VH * S;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const k = VH / 844, dw = 390 * S * k, dx = (W - dw) / 2;
  let shown = -1;
  // пока видео не готово — его первый кадр (poster, video/home-refresh.jpg); видео начинается с того же кадра
  function update() {
    const live = video.videoWidth && video.readyState >= 2;
    if (!live) { if (shown !== -1 || !poster) return false; }
    else if (video.currentTime === shown) return false;
    shown = live ? video.currentTime : -2;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.drawImage(live ? video : poster, dx, 0, dw, H);
    return true;
  }
  update();
  return { canvas: cv, update };
}

// ── корпус: модель владельца из Spline; перенос useGlbBody (Phone.tsx) ──
const H_UNITS = 15, GLB_INSET = 6, GLB_RADIUS = 34;
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function flatGeometry(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 48), pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) { uv[i * 2] = (pos.getX(i) + w / 2) / w; uv[i * 2 + 1] = (pos.getY(i) + h / 2) / h; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
function parseBody(gltf) {
  let src;
  gltf.scene.getObjectByName('pixel').traverse((o) => { if (!src && /^Container_Rotation(_\d+)?$/.test(o.name)) src = o; });
  const c = src.clone(true);
  c.matrix.identity(); c.matrix.decompose(c.position, c.quaternion, c.scale);
  const inner = new THREE.Group(); inner.add(c); inner.updateMatrixWorld(true);
  const byName = (re) => { let f; c.traverse((o) => { if (!f && re.test(o.name)) f = o; }); return f; };
  const body = new THREE.Box3().setFromObject(byName(/^Metal_Border(_\d+)?$/));
  const glass = new THREE.Box3().setFromObject(byName(/^Screen_Border(_\d+)?$/));
  const center = body.getCenter(new THREE.Vector3());
  const k = H_UNITS / body.getSize(new THREE.Vector3()).y;
  inner.position.copy(center).multiplyScalar(-1);
  const root = new THREE.Group(); root.add(inner); root.scale.setScalar(k);
  const gs = glass.getSize(new THREE.Vector3());
  const SW = (gs.x - 2 * GLB_INSET) * k, SH = (gs.y - 2 * GLB_INSET) * k;
  return { root, dims: { SW, SH, SR: GLB_RADIUS * k, PT: SW / 390, FRONT: (glass.max.z - center.z) * k } };
}

const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

export async function mount(stage, opt = {}) {
  const NAMES = ['ns_country', 'ns_phone', 'ns_sms', 'ns_details', 'ns_details_filled', 'ns_passcode', 'ns_passcode2',
    'ns_faceid', 'ns_interests', 'ns_assets', 'ns_manager', 'bg', 'faceid_bg', 'main'];
  const PNG = ['status', 'sheet_sel', 'sheet_unsel', 'knob'];
  const fonts = [
    new FontFace('E16 Manrope', `url(${BASE}fonts/Manrope_200ExtraLight.ttf)`, { weight: '200' }),
    new FontFace('E16 Manrope', `url(${BASE}fonts/Manrope_500Medium.ttf)`, { weight: '500' }),
    new FontFace('E16 Geist', `url(${BASE}fonts/Geist-latin.woff2)`, { weight: '100 900' }),
  ];
  const SPL = ['body', 'footer', 'logo'];
  const mkVideo = (src) => {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = BASE + src;
    v.ready = new Promise((res) => { if (v.readyState >= 2) res(); else { v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', res, { once: true }); } });
    return v;
  };
  const video = mkVideo('video/splash.mp4?v=3x'), homeVideo = mkVideo('video/home-refresh.mp4?v=3x');   // ?v — новые файлы мимо кэша
  const videos = [video, homeVideo];
  const [gltf, matcap, imgs, splashPoster, homePoster] = await Promise.all([
    new GLTFLoader().loadAsync(BASE + 'phone.glb'),
    new THREE.TextureLoader().loadAsync(BASE + 'matcap.png'),
    Promise.all([...NAMES.map((n) => loadImg(`${BASE}screens/${n}.jpg?v=3x`)), ...PNG.map((n) => loadImg(`${BASE}screens/${n}.png?v=3x`)),
      ...SPL.map((n) => loadImg(`${BASE}screens/splash_${n}.png?v=3x`))]),
    loadImg(BASE + 'video/splash.jpg?v=3x'), loadImg(BASE + 'video/home-refresh.jpg?v=3x2'),
    Promise.all(fonts.map((f) => f.load().then(() => document.fonts.add(f)))),
  ]);
  if (opt.cancelled && opt.cancelled()) return null;
  const im = {};
  [...NAMES, ...PNG, ...SPL.map((n) => `sp_${n}`)].forEach((n, i) => (im[n] = imgs[i]));
  const sl = makeSplashLayer(im, video, splashPoster);
  im.ns_splash = sl.top; im.splash_bg = sl.bg; im.splashLive = sl.update;
  // таб-бар главной с затуханием сверху: под ним прокручивается содержимое
  {
    const m = im.main, kk = m.width / 390, cv = document.createElement('canvas');
    cv.width = 390 * kk; cv.height = (STRIP + 40) * kk;
    const c = cv.getContext('2d');
    c.drawImage(m, 0, (MAIN_H - STRIP - 40) * kk, 390 * kk, (STRIP + 40) * kk, 0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'destination-in';
    const g = c.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(40 / (STRIP + 40), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    im.mainStrip = cv;
  }

  // ── сцена ──
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const el = renderer.domElement;
  el.className = 'e16-canvas';
  stage.append(el);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 10, 200);
  // матовый свет вставок (Phone.tsx): для стекла; металл — на маткапе, свет на него не действует
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  [[6, 10, 12], [-14, 2, -2], [14, 2, -2]].forEach((p) => { const d = new THREE.DirectionalLight(0xffffff, 0.9); d.position.set(...p); scene.add(d); });

  matcap.colorSpace = THREE.SRGBColorSpace;
  const metal = new THREE.MeshMatcapMaterial({ matcap, toneMapped: false });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#050505', metalness: 0, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
  const { root: body0, dims } = parseBody(gltf);
  body0.traverse((o) => { if (o.isMesh) o.material = /^Screen_Border(_\d+)?$/.test(o.name) ? glassMat : metal; });
  const { SW, SH, SR, PT, FRONT } = dims;
  const VH = Math.round(SH / PT);
  const screenGeo = flatGeometry(SW, SH, SR);
  const islandGeo = flatGeometry(126 * PT, 37 * PT, 18.5 * PT);
  const islandMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1, depthWrite: false });

  // Экраны — холсты 3× (было 2×) с анизотропной фильтрацией на максимум: экран наклонён, и без неё мип-уровни размывали
  // текст (владелец 11.12.2026: «видео… мутное»).
  const flow = makeFlow(im, 3, VH);
  const home = makeHome(homeVideo, 3, VH, homePoster);
  const ANISO = renderer.capabilities.getMaxAnisotropy();
  const makeTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; };
  const flowTex = makeTex(flow.canvas), homeTex = makeTex(home.canvas);

  // Свечение за телефоном (владелец 11.12.2026: «за телефоном небольшое свечение, чтоб не сливалось с фоном, но сильно
  // размытое, больше и бледное»): белое пятно с гауссовым спадом позади корпуса; корпус его закрывает, видно только ореол.
  // Владелец 11.12.2026: «сзади свечение больше в 2 раза, но чуть приглушённее» — пятно 30 × 48 ед. (было 15 × 24), пик 6 %
  // (было 9 %). Такое пятно больше холста и обрывалось бы на его краях ровной границей, поэтому оно рисуется не в three.js,
  // а слоем .e16-glow на всю секцию позади холста: два эллиптических radial-gradient, центр и размер в каждом кадре — проекция
  // точки за телефоном (z −2.5 от корпуса) на экран.
  const GLOW = { w: 30, h: 48, z: -2.5, peak: 0.06 };
  const GLOW_STOPS = Array.from({ length: 11 }, (_, i) => { const x = i / 10;
    return `rgba(255,255,255,${(GLOW.peak * (Math.exp(-4.2 * x * x) - Math.exp(-4.2)) / (1 - Math.exp(-4.2))).toFixed(4)}) ${i * 10}%`; }).join(', ');
  const host = stage.closest('section') || stage.parentElement;
  const glowEl = document.createElement('div'); glowEl.className = 'e16-glow'; glowEl.setAttribute('aria-hidden', 'true');
  host.prepend(glowEl);
  const gv = new THREE.Vector3();
  function paintGlow() {
    const hr = host.getBoundingClientRect(), cr = el.getBoundingClientRect();
    if (!cr.height) return;
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const layers = [A, B].map((who) => {
      gv.set(0, 0, GLOW.z); who.localToWorld(gv);
      const dist = camera.position.z - gv.z, ppu = cr.height / (2 * dist * tanH);
      gv.project(camera);
      const x = cr.left - hr.left + (gv.x + 1) / 2 * cr.width, y = cr.top - hr.top + (1 - gv.y) / 2 * cr.height;
      return `radial-gradient(${(GLOW.w / 2 * ppu).toFixed(1)}px ${(GLOW.h / 2 * ppu).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${GLOW_STOPS}, transparent)`;
    });
    glowEl.style.backgroundImage = layers.join(', ');
  }
  function makePhone(tex) {
    const g = new THREE.Group();
    const bodyM = body0.clone(true);
    g.add(bodyM);
    const scr = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, depthWrite: false }));
    scr.position.z = FRONT + 0.03; scr.renderOrder = 10; g.add(scr);
    const isl = new THREE.Mesh(islandGeo, islandMat);
    isl.position.set(0, SH / 2 - (11 + 18.5) * PT, FRONT + 0.09); isl.renderOrder = 100; g.add(isl);
    const pivot = new THREE.Group(); pivot.add(g);
    pivot.userData = { screen: scr };
    scene.add(pivot);
    return pivot;
  }
  const A = makePhone(flowTex);     // кликается: заставка → онбординг → главная
  const B = makePhone(homeTex);     // главная: обновление по кругу, само
  // позы — по образцу владельца 11.12.2026 («ракурсы телефонов… вот такой делай и крупнее телефоны»; «в первом блоке
  // онбординг, во втором чат»): оба наклонены по часовой; онбординг слева, выше и ближе, развёрнут правым торцом к зрителю;
  // чат справа, ниже и дальше, развёрнут левым торцом. Было: заставка далеко позади (z −4.5), наклоны в разные стороны.
  // Владелец 11.12.2026: «телефоны чуть разъединить друг от друга» — по 0.6 ед. наружу (было ±3.05); справа теперь главная.
  // Владелец 11.12.2026: «телефоны параллельно друг другу всегда, сейчас как-то кривовато». Поворот у пары один (ROT), телефоны
  // отличаются только положением. Было: A rx −0.07 ry −0.32 rz −0.17, B rx −0.05 ry +0.36 rz −0.2 — развёрнуты друг к другу.
  // Покачивание и наклон на появлении тоже общие, поэтому параллельность держится на любом кадре.
  const ROT = { rx: -0.06, ry: -0.26, rz: -0.18 };
  const POSE = {
    A: { x: -3.65, y: 0.95, z: 0.5, ph: 0 },
    B: { x: 3.65, y: -1.05, z: -0.4, ph: 1.7 },
  };

  // ── размер, камера ──
  let aspect = 1, spread = 1;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    // узкая сцена — телефоны ближе друг к другу; видимая высота не меньше 19 ед. (телефон 15 — четыре пятых высоты сцены),
    // а если пара всё равно не влезает по ширине — камера отъезжает
    spread = Math.min(1, Math.max(0.6, aspect / 0.95));
    const span = Math.abs(POSE.A.x - POSE.B.x) * spread + 9.8;
    const need = Math.max(19, span / aspect);
    camera.position.set(0, 0, need / 2 / Math.tan(THREE.MathUtils.degToRad(10)));
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();

  // ── ввод: наклон за курсором, клик по левому — следующий шаг онбординга ──
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const point = { x: 0, y: 0, tx: 0, ty: 0 };
  let clock = 0;
  const hit = (ev) => {
    const r = el.getBoundingClientRect();
    v2.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    const hits = ray.intersectObjects([A, B], true).filter((h) => !h.object.isSprite);   // свечение не кликается
    if (!hits.length) return null;
    let o = hits[0].object, who = null;
    while (o) { if (o === A) who = A; if (o === B) who = B; o = o.parent; }
    const s = hits.find((h) => h.object === A.userData.screen);
    return { who, uv: s ? s.uv : null };
  };
  // Владелец 11.12.2026: «убери возможность вертеть телефоны мышкой, просто от курсора чуть двигаются, но без нажатия и
  // вращения». Перетаскивание снято: пара только наклоняется за курсором (scene.rotation в frame). Клик по левому телефону
  // по-прежнему ведёт онбординг дальше — над ним курсор-указатель, над правым обычный.
  function onMove(ev) {
    const r = el.getBoundingClientRect();
    point.tx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
    point.ty = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
    if (ev.pointerType === 'mouse') { const h = hit(ev); el.style.cursor = h && h.who === A ? 'pointer' : ''; }
  }
  function onClick(ev) {
    const h = hit(ev);
    if (h && h.who === A) { flow.tap(h.uv ? flow.toPt(h.uv.x, h.uv.y) : null, clock); wake(); }
  }
  el.addEventListener('pointermove', onMove);
  el.addEventListener('click', onClick);
  el.addEventListener('pointerleave', () => { point.tx = 0; point.ty = 0; el.style.cursor = ''; });

  // ── цикл: рисует, только пока блок на экране и вкладка видна ──
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, raf = 0, last = 0, start = -1;
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; wake(); }, { rootMargin: '120px' });
  io.observe(stage);
  const onVis = () => wake();
  document.addEventListener('visibilitychange', onVis);
  // видео идёт, только пока блок виден; при «меньше движения» стоит на первом кадре
  function syncVideo() {
    const on = visible && !document.hidden && !reduce;
    videos.forEach((v) => { if (on && v.paused) v.play().catch(() => {}); if (!on && !v.paused) v.pause(); });
  }
  function wake() { syncVideo(); if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function place(P, who, t, enter, rotEnter) {
    const fl = reduce ? 0 : 1;
    who.position.set(P.x * spread, P.y + 0.16 * Math.sin(t * 0.55 + P.ph) * fl - 14 * (1 - enter), P.z);
    who.rotation.set(ROT.rx + 0.5 * (1 - rotEnter), ROT.ry + 0.05 * Math.sin(t * 0.4) * fl, ROT.rz);
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) { syncVideo(); return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    clock += dt;
    if (start < 0) start = clock;
    const tt = clock - start;
    // поворот всей пары за курсором — плавно
    const sm = 1 - Math.exp(-dt * 4);
    point.x += (point.tx - point.x) * sm; point.y += (point.ty - point.y) * sm;
    scene.rotation.set(0.07 * point.y, 0.12 * point.x, 0);
    // появление: снизу с наклоном, по кривой «вперёд», заставка на 0.15 с раньше
    // наклон на появлении — общий (по первому телефону), подъём — каждому свой
    const eB = reduce ? 1 : ph(tt, 0, 1.6), eA = reduce ? 1 : ph(tt, 0.15, 1.6);
    place(POSE.B, B, tt, eB, eB);
    place(POSE.A, A, tt, eA, eB);
    if (flow.step(dt, clock)) flowTex.needsUpdate = true;
    if (home.update()) homeTex.needsUpdate = true;   // новый кадр видео главной
    renderer.render(scene, camera);
    paintGlow();
    raf = requestAnimationFrame(frame);
  }
  wake();

  return {
    flow, home, video, homeVideo,
    snap() { renderer.render(scene, camera); return el.toDataURL('image/png'); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0; io.disconnect(); ro.disconnect();
      videos.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
      document.removeEventListener('visibilitychange', onVis);
      renderer.dispose(); glowEl.remove(); flowTex.dispose(); homeTex.dispose(); screenGeo.dispose(); islandGeo.dispose();
      el.remove();
    },
  };
}
