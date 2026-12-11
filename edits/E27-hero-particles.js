/* E27 · Фон хиро частицами по видео — вариант для сравнения с видео E01
   Просьба владельца 11.12.2026: фон хиро как в нашем риге круговой диаграммы из частиц (experiments/particles): видео
   рисуется частицами, под курсором — турбулентность.
   Включается адресом ?hero=particles (без него хиро как было — видео E01). С ?edits в адресе галочка E27 на панели
   выключает вариант, но только когда он запрошен адресом.
   Механика перенесена из рига без изменений по сути:
   - состояние частиц — текстура RGBA16F, xy = смещение от своей клетки, zw = скорость; два прохода пинг-понгом;
   - курсор: отталкивание по кругу с волной и вихрем, «комета» — ближние частицы обегают курсор; пружина возврата
     с жёсткостью и затуханием своими у каждой клетки, дрожь;
   - старт — все частицы собраны в центре и разлетаются по своим клеткам с разбросом задержки;
   - второй, «призрачный» проход на половине смещения и 0.38 прозрачности.
   Не перенесено: гравитация по тапу, искры, бегущий поток по лучам — они для отдельной картинки, а не для фона.
   Видео в риге разрезалось на клетки 2D-холстом; здесь кадр сразу уходит текстурой (texImage2D из video) и читается в
   вершинном шейдере с той же обрезкой, что у видео в хиро (cover, 70% 50%) — без чтения пикселей на процессоре.
   Цвет — не цвет видео, а его яркость в тонах сайта: --ink-600 #47596A → --steel #91A5B9 → --paper #F7F9FB;
   крупность точки тоже по яркости, поэтому волны видео читаются полутоном: в тёмной версии крупнее светлое, в светлой
   (белый фон E08) — тёмное, иначе светлые точки пропадают на белом.
   Производительность: кадр видео заливается только когда он новый (requestVideoFrameCallback); всё стоит, когда хиро
   ушёл из окна или вкладка скрыта; плотность ограничена (клетка 6 px, на телефоне 5 px, не больше 60 000 частиц). */
(function () {
  // Адрес читается при каждом включении, а не один раз: логотип в шапке переключает вариант на лету (E38).
  function Q() { return /[?&]hero=particles\b/.test(location.search); }
  var CELL_DESK = 4, CELL_PHONE = 4, MAX = 140000;
  var RADIUS_PX = 160, POWER = 1.6, DOT_MIN = 0.4, DOT_MAX = 0.95;

  var VS_FULL = '#version 300 es\nprecision highp float;\n' +
    'const vec2 P[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n' +
    'void main(){ gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }';
  var HASH = 'float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }\n';
  // Старт: всё собрано в центре, пружина разносит частицы по клеткам.
  var FS_INIT = '#version 300 es\nprecision highp float;\nuniform vec2 u_grid;\nout vec4 o;\n' + HASH +
    'void main(){ vec2 cell = vec2(ivec2(gl_FragCoord.xy)); float a = hash(cell) * 6.2831853;\n' +
    '  float r = hash(cell.yx + 7.3) * u_grid.x * 0.02; vec2 start = u_grid * 0.5 + vec2(cos(a), sin(a)) * r;\n' +
    '  o = vec4(start - (cell + 0.5), 0.0, 0.0); }';
  // Физика — порт рига (FS_SIM) без гравитации, искр и потока по лучам.
  var FS_SIM = '#version 300 es\nprecision highp float;\n' +
    'uniform sampler2D u_prev; uniform vec2 u_grid; uniform vec2 u_mouse; uniform float u_active;\n' +
    'uniform float u_return_age; uniform float u_time; uniform float u_dt; uniform float u_scale;\n' +
    'uniform float u_radius; uniform float u_power;\nout vec4 o;\n' + HASH +
    'void main(){\n' +
    '  ivec2 texel = ivec2(gl_FragCoord.xy); vec2 cell = vec2(texel); vec2 center = cell + 0.5;\n' +
    '  vec4 prev = texelFetch(u_prev, texel, 0); vec2 offset = prev.xy; vec2 velocity = prev.zw;\n' +
    '  vec2 delta = (center + offset) - u_mouse; float dist = length(delta);\n' +
    '  float falloff = 1.0 - smoothstep(0.0, u_radius, dist); float force = falloff * u_active;\n' +
    '  vec2 dir = dist > 0.001 ? delta / dist : vec2(1.0, 0.0); vec2 tangent = vec2(-dir.y, dir.x);\n' +
    '  float seed = hash(cell);\n' +
    '  float wave = sin(u_time * (7.0 + seed * 4.0) + seed * 30.0);\n' +
    '  float swirl = sin(u_time * 11.0 + dist * 0.45 / u_scale + seed * 18.0);\n' +
    '  float jitter = hash(cell + floor(u_time * 18.0)) - 0.5;\n' +
    '  vec2 jitterAcc = vec2(jitter * 10.0, (hash(cell.yx + floor(u_time * 15.0)) - 0.5) * 7.0) * u_scale;\n' +
    '  vec2 target = dir * max(u_radius - dist, 0.0) * (1.15 + wave * 0.22);\n' +
    '  target += tangent * swirl * falloff * 2.8 * u_scale;\n' +
    '  target = target * force * u_power;\n' +
    '  float capture = (1.0 - smoothstep(0.0, 18.0 * u_scale, dist)) * u_active;\n' +
    '  float orbitAngle = atan(delta.y, delta.x) + u_time * 4.5 + seed * 0.8;\n' +
    '  vec2 orbitTarget = (u_mouse + vec2(cos(orbitAngle), sin(orbitAngle)) * 11.0 * u_scale) - center;\n' +
    '  target = mix(target, orbitTarget, capture);\n' +
    '  float returnDelay = seed * 0.72;\n' +
    '  float returnWake = u_return_age < 0.0 ? 1.0 : smoothstep(returnDelay, returnDelay + 0.45, u_return_age);\n' +
    '  float stiffness = mix(14.0, 44.0, hash(cell + 13.7));\n' +
    '  float dampingStrength = mix(7.0, 15.0, hash(cell.yx + 41.2));\n' +
    '  vec2 homeJitter = jitterAcc * (1.1 - returnWake) * 1.4;\n' +
    '  float returnBoost = mix(2.0, 1.0, force);\n' +
    '  vec2 spring = (target - offset) * stiffness * returnBoost * returnWake;\n' +
    '  vec2 damping = velocity * -dampingStrength * (0.45 + returnWake * 0.55) * mix(1.41, 1.0, force);\n' +
    '  vec2 acc = spring + damping + jitterAcc * (0.35 + force) + homeJitter;\n' +
    '  vec2 nv = velocity + acc * u_dt; o = vec4(offset + nv * u_dt, nv);\n' +
    '}';
  // Рисование: позиция = клетка + смещение; яркость кадра видео под клеткой → тон сайта и крупность точки.
  var VS_DRAW = '#version 300 es\nprecision highp float;\n' +
    'uniform sampler2D u_motion; uniform sampler2D u_video; uniform vec2 u_grid; uniform vec2 u_fb;\n' +
    'uniform vec4 u_uv; uniform float u_motion_scale; uniform float u_cell; uniform vec2 u_dot; uniform float u_light;\n' +
    'in vec2 a_cell; out float v_t;\n' +
    'void main(){\n' +
    '  vec4 m = texelFetch(u_motion, ivec2(a_cell), 0);\n' +
    '  vec2 home = a_cell + 0.5; vec2 p = home + m.xy * u_motion_scale;\n' +
    '  vec2 uv = u_uv.xy + (home * u_cell / u_fb) * u_uv.zw;\n' +
    '  vec3 c = textureLod(u_video, uv, 0.0).rgb;\n' +
    '  float t = smoothstep(0.18, 0.9, dot(c, vec3(0.2126, 0.7152, 0.0722)));\n' +
    '  v_t = t;\n' +
    '  vec2 px = p * u_cell; gl_Position = vec4(px.x / u_fb.x * 2.0 - 1.0, 1.0 - px.y / u_fb.y * 2.0, 0.0, 1.0);\n' +
    '  gl_PointSize = max(1.0, u_cell * mix(u_dot.x, u_dot.y, mix(t, 1.0 - t, u_light)));\n' +
    '}';
  var FS_DRAW = '#version 300 es\nprecision highp float;\n' +
    'uniform float u_alpha; uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_c2;\n' +
    'in float v_t; out vec4 o;\n' +
    'void main(){\n' +
    '  vec2 d = gl_PointCoord - 0.5; float r = length(d); if (r > 0.5) discard;\n' +
    '  vec3 c = v_t < 0.5 ? mix(u_c0, u_c1, v_t * 2.0) : mix(u_c1, u_c2, v_t * 2.0 - 1.0);\n' +
    '  float edge = 1.0 - smoothstep(0.38, 0.5, r);\n' +
    '  o = vec4(c * u_alpha * edge, u_alpha * edge);\n' + // премультиплицированный — холст с альфой
    '}';

  var st = null; // всё состояние варианта; null — выключен

  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }

  function on() {
    if (!Q() || st) return;
    var hero = document.querySelector('.home-hero--cover');
    if (!hero) return;
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return; // без WebGL2 — остаётся видео

    // Источник кадров: видео E01, а если E01 выключена — своё, не в документе.
    var video = hero.querySelector('video.home-hero__cover'), ownVideo = false;
    if (!video) {
      ownVideo = true;
      video = document.createElement('video');
      video.src = 'media/video/mandala-bg.mp4';
      video.muted = true; video.loop = true; video.playsInline = true; video.autoplay = true;
      video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
      video.play().catch(function () {});
    }
    var anchor = hero.querySelector('.home-hero__cover');
    canvas.className = 'home-hero__cover ww-particles';
    for (var a of anchor.getAttributeNames()) if (a.startsWith('data-astro')) canvas.setAttribute(a, '');
    canvas.setAttribute('aria-hidden', 'true');
    (hero.querySelector('video.home-hero__cover') || anchor).after(canvas);
    document.documentElement.classList.add('ww-particles-on');

    function compile(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    function program(vs, fs, names) {
      var p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}; names.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
      return { p: p, u: u };
    }
    var pInit = program(VS_FULL, FS_INIT, ['u_grid']);
    var pSim = program(VS_FULL, FS_SIM, ['u_prev', 'u_grid', 'u_mouse', 'u_active', 'u_return_age', 'u_time', 'u_dt', 'u_scale', 'u_radius', 'u_power']);
    var pDraw = program(VS_DRAW, FS_DRAW, ['u_motion', 'u_video', 'u_grid', 'u_fb', 'u_uv', 'u_motion_scale', 'u_cell', 'u_dot', 'u_light', 'u_alpha', 'u_c0', 'u_c1', 'u_c2']);
    var aCell = gl.getAttribLocation(pDraw.p, 'a_cell');
    var vaoFull = gl.createVertexArray(), vaoDraw = gl.createVertexArray(), buf = gl.createBuffer(), fbo = gl.createFramebuffer();

    var videoTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([140, 140, 140, 255]));

    var s = st = {
      hero: hero, canvas: canvas, gl: gl, video: video, ownVideo: ownVideo,
      cols: 0, rows: 0, cellCss: CELL_DESK, dpr: 1, A: null, B: null,
      mouse: { x: -1e4, y: -1e4, cx: -1e4, cy: -1e4, in: false },
      lastT: 0, raf: 0, visible: true, startAt: 0, frameFresh: true, hasFrame: false, vfc: 0,
      listeners: [], ro: null, io: null, tm: 0,
    };
    var C0 = hex('#47596A'), C1 = hex('#91A5B9'), C2 = hex('#F7F9FB');

    function motionTex(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); });
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      return t;
    }
    // Сетка — по размеру хиро. Пересобирается, только если поменялось число клеток.
    function build() {
      var r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      s.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      var cell = innerWidth < 768 ? CELL_PHONE : CELL_DESK;
      while (Math.ceil(r.width / cell) * Math.ceil(r.height / cell) > MAX) cell += 1;
      var cols = Math.ceil(r.width / cell), rows = Math.ceil(r.height / cell);
      // Холст ровно по хиро; сетка на целое число клеток, последний неполный ряд и столбец срезает край холста.
      canvas.width = Math.round(r.width * s.dpr); canvas.height = Math.round(r.height * s.dpr);
      s.W = r.width; s.H = r.height;
      if (cols === s.cols && rows === s.rows && cell === s.cellCss) return true;
      s.cols = cols; s.rows = rows; s.cellCss = cell;
      if (s.A) { gl.deleteTexture(s.A); gl.deleteTexture(s.B); }
      s.A = motionTex(cols, rows); s.B = motionTex(cols, rows);
      var cells = new Uint16Array(cols * rows * 2), k = 0;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) { cells[k++] = x; cells[k++] = y; }
      gl.bindVertexArray(vaoDraw); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, cells, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aCell); gl.vertexAttribPointer(aCell, 2, gl.UNSIGNED_SHORT, false, 0, 0);
      // Старт с центра: пружина разносит частицы по клеткам.
      gl.disable(gl.BLEND); gl.useProgram(pInit.p); gl.bindVertexArray(vaoFull);
      gl.uniform2f(pInit.u.u_grid, cols, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, cols, rows);
      [s.A, s.B].forEach(function (t) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      s.startAt = performance.now() * 0.001;
      return true;
    }
    // Обрезка кадра как у видео в хиро: object-fit cover, object-position 70% 50%.
    function uvRect() {
      var vw = video.videoWidth || 16, vh = video.videoHeight || 9;
      var ca = s.W / s.H, va = vw / vh, sx = 1, sy = 1;
      if (ca > va) sy = va / ca; else sx = ca / va;
      return [(1 - sx) * 0.7, (1 - sy) * 0.5, sx, sy];
    }
    function onFrame() { s.frameFresh = true; s.vfc = video.requestVideoFrameCallback(onFrame); wake(); }
    if (video.requestVideoFrameCallback) s.vfc = video.requestVideoFrameCallback(onFrame);

    function wake() { if (!s.raf && s.visible && !document.hidden) s.raf = requestAnimationFrame(frame); }
    s.wake = wake;
    function frame(now) {
      s.raf = 0;
      if (st !== s || !s.cols) return;
      var t = now * 0.001, dt = s.lastT ? Math.min(0.05, t - s.lastT) : 1 / 60;
      s.lastT = t;
      // Курсор: клиентские координаты пересчитываются каждый кадр — хиро уезжает при прокрутке, курсор нет.
      var r = canvas.getBoundingClientRect(), m = s.mouse;
      var inside = m.in && m.cx >= r.left && m.cx <= r.right && m.cy >= r.top && m.cy <= r.bottom;
      m.x = (m.cx - r.left) / s.cellCss; m.y = (m.cy - r.top) / s.cellCss;
      var scale = s.cols / 720;

      gl.disable(gl.BLEND); // проход состояния перезаписывает, а не смешивает (иначе буфер «взрывается» — урок рига)
      gl.useProgram(pSim.p); gl.bindVertexArray(vaoFull);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.B, 0);
      gl.viewport(0, 0, s.cols, s.rows);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.A); gl.uniform1i(pSim.u.u_prev, 0);
      gl.uniform2f(pSim.u.u_grid, s.cols, s.rows);
      gl.uniform2f(pSim.u.u_mouse, m.x, m.y);
      gl.uniform1f(pSim.u.u_active, inside ? 1 : 0);
      gl.uniform1f(pSim.u.u_return_age, t - s.startAt);
      gl.uniform1f(pSim.u.u_time, t); gl.uniform1f(pSim.u.u_dt, dt);
      gl.uniform1f(pSim.u.u_scale, scale);
      gl.uniform1f(pSim.u.u_radius, RADIUS_PX / s.cellCss);
      gl.uniform1f(pSim.u.u_power, POWER);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      var tmp = s.A; s.A = s.B; s.B = tmp;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      // Новый кадр видео — в текстуру (без requestVideoFrameCallback — каждый кадр страницы).
      if (video.readyState >= 2 && (s.frameFresh || !video.requestVideoFrameCallback)) {
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, videoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        s.frameFresh = false;
        if (!s.hasFrame) { s.hasFrame = true; s.uv = null; }
      }
      if (!s.uv && s.hasFrame) s.uv = uvRect();

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pDraw.p); gl.bindVertexArray(vaoDraw);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.A); gl.uniform1i(pDraw.u.u_motion, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, videoTex); gl.uniform1i(pDraw.u.u_video, 1);
      gl.uniform2f(pDraw.u.u_grid, s.cols, s.rows);
      gl.uniform2f(pDraw.u.u_fb, canvas.width, canvas.height);
      var uv = s.uv || [0, 0, 1, 1]; gl.uniform4f(pDraw.u.u_uv, uv[0], uv[1], uv[2], uv[3]);
      gl.uniform1f(pDraw.u.u_cell, s.cellCss * s.dpr);
      gl.uniform2f(pDraw.u.u_dot, DOT_MIN, DOT_MAX);
      gl.uniform1f(pDraw.u.u_light, document.documentElement.classList.contains('ww-light') ? 1 : 0);
      gl.uniform3fv(pDraw.u.u_c0, C0); gl.uniform3fv(pDraw.u.u_c1, C1); gl.uniform3fv(pDraw.u.u_c2, C2);
      var n = s.cols * s.rows;
      // Призрак: половина смещения, 0.38 — под курсором слои расходятся (перекрёстное растворение Superwall).
      gl.uniform1f(pDraw.u.u_motion_scale, 0.5); gl.uniform1f(pDraw.u.u_alpha, 0.38); gl.drawArrays(gl.POINTS, 0, n);
      gl.uniform1f(pDraw.u.u_motion_scale, 1); gl.uniform1f(pDraw.u.u_alpha, 1); gl.drawArrays(gl.POINTS, 0, n);
      if (s.hasFrame && !canvas.classList.contains('is-on')) canvas.classList.add('is-on');
      wake(); // фон живой всегда, пока виден: дрожь частиц и видео идут и без курсора
    }

    function listen(target, type, fn, opts) { target.addEventListener(type, fn, opts); s.listeners.push([target, type, fn, opts]); }
    function point(x, y) { s.mouse.cx = x; s.mouse.cy = y; s.mouse.in = true; }
    listen(window, 'pointermove', function (e) { if (e.pointerType !== 'touch') point(e.clientX, e.clientY); }, { passive: true });
    listen(document, 'pointerleave', function () { s.mouse.in = false; });
    listen(window, 'blur', function () { s.mouse.in = false; });
    // Телефон: палец возмущает частицы, прокрутка не блокируется (только пассивные слушатели).
    listen(window, 'touchstart', function (e) { var p = e.touches[0]; if (p) point(p.clientX, p.clientY); }, { passive: true });
    listen(window, 'touchmove', function (e) { var p = e.touches[0]; if (p) point(p.clientX, p.clientY); }, { passive: true });
    listen(window, 'touchend', function (e) { if (!e.touches.length) s.mouse.in = false; }, { passive: true });
    listen(document, 'visibilitychange', function () { s.lastT = 0; wake(); });
    // Видео в фоне вкладки или после жеста могло встать — запустить снова.
    listen(window, 'pointerdown', function () { if (video.paused) video.play().catch(function () {}); }, { passive: true });

    s.ro = new ResizeObserver(function () {
      clearTimeout(s.tm);
      s.tm = setTimeout(function () { if (st === s && build()) { s.uv = null; wake(); } }, 120);
    });
    s.ro.observe(hero);
    // Хиро ушёл из окна — ни симуляции, ни заливки кадров.
    s.io = new IntersectionObserver(function (es) {
      s.visible = es[es.length - 1].isIntersecting;
      if (s.visible) { s.lastT = 0; wake(); }
    });
    s.io.observe(hero);
    if (build()) wake();
  }

  function off() {
    var s = st; if (!s) return;
    st = null;
    if (s.raf) cancelAnimationFrame(s.raf);
    if (s.vfc && s.video.cancelVideoFrameCallback) s.video.cancelVideoFrameCallback(s.vfc);
    s.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
    s.ro.disconnect(); s.io.disconnect(); clearTimeout(s.tm);
    if (s.ownVideo) { s.video.pause(); s.video.removeAttribute('src'); s.video.load(); }
    var ext = s.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
    s.canvas.remove();
    document.documentElement.classList.remove('ww-particles-on');
  }

  window.WWEdit = window.WWEdit || {};
  window.WWEdit.E27 = { title: 'Фон хиро частицами (?hero=particles)', on: on, off: off };
})();
