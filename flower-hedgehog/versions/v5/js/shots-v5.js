// 正面：老刺猬在车后，花束分开两边露出脸
function drawFront(g, x, y, s, st) {
  const ph = st.dist / 46, INK = [62, 42, 34], bob = -Math.abs(Math.sin(ph * 6.283)) * 3, sw = Math.sin(ph * 6.283) * 0.05, skin = [228, 198, 158], skinD = [186, 148, 112];
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.translate(0, bob - 12); g.rotate(sw);
  const fan = (cx, cy, r, n, l, seed) => { const R = rng(seed); for (let pass = 0; pass < 2; pass++) { const Q2 = rng(seed); for (let i = 0; i < n; i++) { const a = -3.5 + (i / (n - 1)) * 3.86, k = l * (0.8 + Q2() * 0.4), bx = cx + Math.cos(a) * r * 0.8, by = cy + Math.sin(a) * r * 0.8, ex = cx + Math.cos(a) * (r + k), ey = cy + Math.sin(a) * (r + k); if (!pass) taper(g, bx, by, ex, ey, 6.4, 1.2, INK); else { taper(g, bx, by, ex, ey, 4.6, 0.3, [98, 72, 54]); taper(g, lerp(bx, ex, 0.5), lerp(by, ey, 0.5), ex, ey, 2.6, 0.2, [240, 222, 190]); } } } };
  fan(0, -52, 34, 34, 15, 41); fan(0, -100, 25, 30, 19, 42); fan(0, -100, 21, 24, 17, 43);
  g.fillStyle = 'rgb(84,106,98)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -50, 30, 36, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = rgb(skin); g.beginPath(); g.ellipse(0, -50, 12, 33, 0, 0, 6.3); g.fill();
  [-1, 1].forEach(d => limb(g, [[d * 24, -68], [d * 38, -60], [d * 34, -50]], 11, 10, [96, 116, 106], INK));
  g.strokeStyle = rgb(INK); g.lineWidth = 1.6; // limb 会留下粗的绿色描边，这里复位
  g.fillStyle = rgb(skinD); [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 23, -114, 8, 9, d * 0.4, 0, 6.3); g.fill(); g.stroke(); });
  const hg2 = g.createRadialGradient(-6, -108, 4, 0, -98, 34); hg2.addColorStop(0, 'rgb(246,226,194)'); hg2.addColorStop(1, rgb(skinD));
  g.fillStyle = hg2; g.beginPath(); g.ellipse(0, -97, 25, 24, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = 'rgba(222,110,92,0.32)'; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 16, -89, 5.5, 4, 0, 0, 6.3); g.fill(); });
  const bl = (st.t % 2.9) < 0.12 ? 1 : 0, sm = st.smile || 0;
  [-1, 1].forEach(d => {
    if (bl) { g.lineWidth = 2; g.beginPath(); g.arc(d * 10, -102, 5, 3.5, 5.9); g.stroke(); }
    else { g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(d * 10, -102, 5.2, 5.8, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgb(46,30,26)'; g.beginPath(); g.arc(d * 10 + (st.gx || 0) * 1.6, -101.4, 3.6, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 10 + 1.4, -103.4, 1.3, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgb(150,108,52)'; g.lineWidth = 1.6; g.beginPath(); g.arc(d * 10, -102, 8.6, 0, 6.3); g.stroke(); g.strokeStyle = rgb(INK);
    taper(g, d * 6, -113, d * 17, -112, 2.6, 1, [250, 240, 224]);
  });
  g.strokeStyle = 'rgb(150,108,52)'; g.beginPath(); g.moveTo(-1.5, -103); g.lineTo(1.5, -103); g.stroke(); g.strokeStyle = rgb(INK);
  g.fillStyle = 'rgb(238,212,174)'; g.beginPath(); g.ellipse(0, -90, 9, 7.5, 0, 0, 6.3); g.fill();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(-7, -86); g.quadraticCurveTo(0, -81 + sm * 3, 7, -86); g.stroke();
  g.fillStyle = 'rgb(44,30,28)'; g.beginPath(); g.ellipse(0, -93, 5.2, 4.2, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-1.4, -94.6, 1.6, 1, 0, 0, 6.3); g.fill();
  g.restore();
  // 车头
  [-56, 56].forEach(a => { g.fillStyle = 'rgb(58,44,38)'; g.beginPath(); g.ellipse(a, -18, 6, 18, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgb(128,92,64)'; g.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { const yy = -18 + (((k * 7 + st.dist * 0.8) % 35 + 52.5) % 35 - 17.5); g.beginPath(); g.moveTo(a - 4, yy); g.lineTo(a + 4, yy); g.stroke(); } });
  for (let i = 0; i < 12; i++) { const R = rng(300 + i * 11); R(); const d = i % 2 ? 1 : -1, fx = d * (25 + (i >> 1) * 5), h = 14 + R() * 26 + (i >> 1) * 3, sway = Math.sin(st.t * 2 + i) * 0.06; taper(g, fx, -58, fx + sway * h + d * 4, -70 - h, 5, 4, [38, 64, 40]); taper(g, fx, -58, fx + sway * h + d * 4, -70 - h, 3.4, 2.6, [104, 154, 78]); bloom(g, fx + sway * h + d * 4, -74 - h, 11, st.season, rng(900 + i * 7), c => c, sway); }
  for (let i = 0; i < 4; i++) { const fx = -15 + i * 10; taper(g, fx, -58, fx, -68, 4, 3, [104, 154, 78]); bloom(g, fx, -71, 8.5, st.season, rng(950 + i * 7), c => c, 0); }
  g.fillStyle = 'rgb(176,122,74)'; g.strokeStyle = rgb(INK); g.lineWidth = 2; g.fillRect(-52, -66, 104, 46); for (let k = 1; k < 4; k++) { g.strokeStyle = 'rgba(80,48,30,.7)'; g.beginPath(); g.moveTo(-52, -66 + k * 11.5); g.lineTo(52, -66 + k * 11.5); g.stroke(); }
  g.strokeStyle = rgb(INK); g.strokeRect(-52, -66, 104, 46); g.fillStyle = 'rgb(112,72,46)'; g.fillRect(-55, -69, 110, 6); g.fillRect(-55, -69, 6, 50); g.fillRect(49, -69, 6, 50);
  g.restore();
}
const ROADY = d => 420 + d * d * 300, ROADS = d => 0.16 + d * 1.5;
// 春 · 正面迎镜：樱花隧道
SHOTS.push({
  t0: 7.5, t1: 11.25, xf: 0, sid: 16, season: 0,
  build(R) {
    const sky = layer(0.05, W + 60); paintSky(sky.g, sky.w, H, [96, 156, 212], [190, 214, 232], [250, 238, 224], R);
    paintTower(sky.g, 660, 440, 420, 180, { lit: [255, 250, 238], mid: [234, 228, 234], shade: [150, 154, 200], light: [-0.6, -0.75] }, R);
    paintHill(sky.g, sky.w, -100, 1500, 440, 60, 9, { pal: [[120, 150, 168], [152, 178, 190], [194, 208, 216]], haze: [206, 218, 228], col: [154, 178, 190], fog: 0.5 }, R);
    const gr = layer(1, W + 60), g = gr.g;
    paintGround(g, gr.w, 424, H, [[70, 116, 62], [112, 160, 80], [176, 208, 120]], R, { wave: 3 });
    for (let i = 0; i < 9000; i++) { const d = Math.sqrt(R()), y = ROADY(d), hw = 10 + d * d * 250; dab(g, 640 + (R() + R() - 1) * hw, y, 3 + d * 12, 1 + d * 3, 0, jitter(tri([[176, 152, 126], [216, 198, 168], [244, 232, 210]], R()), R, 10), 0.55); }
    for (let i = 0; i < 2600; i++) { const d = Math.sqrt(R()), y = ROADY(d); dab(g, 640 + (R() - 0.5) * (200 + d * 1300), y, 1.4 + d * 4, 0.8 + d * 2, R() * 3, jitter([248, 196, 212], R, 18), 0.8); } resetT(g);
    for (let k = 0; k < 8; k++) { const d = 0.12 + k * 0.115, off = 46 + d * 560, s = 0.28 + d * 1.75; [-1, 1].forEach(sd => paintTree(g, 640 + sd * off + (R() - 0.5) * 20, ROADY(d) - 4, s, { bark: [74, 50, 48], barkLit: [150, 112, 98], leaf: [[196, 106, 146], [238, 168, 194], [255, 230, 238]], light: [-0.6, -0.8], dots: [[255, 252, 252], 50] }, R, { crown: 96, trunk: 80 })); }
    return [sky, gr];
  },
  cam: u => ({ x: 0, y: lerp(6, -4, u), z: lerp(1, 1.05, u) }),
  after: { 1(c, env) {
    const d = lerp(0.5, 0.82, env.u), y = ROADY(d), s = ROADS(d) * 1.12, x = 640;
    const md = 0.46 + env.u * 0.03; customer(c, env, 500 - env.u * 110, ROADY(md) + 34, 0.8, -1, 0);
    withCam(c, env.cam, 1, () => { c.fillStyle = 'rgba(40,24,50,0.3)'; c.beginPath(); c.ellipse(x, y, 74 * s, 10 * s, 0, 0, 6.3); c.fill(); });
    litSprite(c, g => { applyCam(g, env.cam, 1); drawFront(g, x, y, s, { t: env.t, dist: (env.t - 7.5) * 62, season: 0, smile: 0.7 }); }, Object.assign({}, DAY, { box: [x, y - 60 * s, 90 * s], tex: [x, y, s] }));
  } },
  top(c, env) { drift(c, env.t, 'petal', 70, { vx: -24, vy: 44 }); sunGlow(c, 120, 40, 520, [255, 226, 190], 0.16); },
});

// 秋 · 买花特写：一颗橡果换一朵菊花
SHOTS.push({
  t0: 38.4375, t1: 41.25, xf: 0, sid: 17, season: 2,
  build(R) {
    const bg = layer(0.2, W + 120), g = bg.g; paintSky(g, bg.w, H, [238, 200, 146], [250, 222, 166], [255, 236, 190], R);
    for (let i = 0; i < 6; i++) paintTree(g, 60 + i * 250 + R() * 60, 640, 1.9 + R() * 0.6, MAPLE, R);
    vgrad(g, 0, 560, bg.w, H - 560, [[0, [216, 130, 64], 0], [0.3, [206, 120, 58], 1], [1, [150, 76, 44], 1]]); blurLayer(bg.c, 8);
    for (let i = 0; i < 20; i++) glow(g, R() * bg.w, R() * 460, 12 + R() * 26, [255, 226, 160], 0.3);
    return [bg];
  },
  cam: u => ({ x: lerp(0, 14, u), y: 0, z: lerp(1, 1.05, easeIO(u)) }),
  after: { 0(c, env) {
    const T = env.t - 38.4375, a = ease((T - 0.15) / 0.5), m = ease((T - 0.75) / 0.5), back = ease((T - 1.4) / 0.5), joy = ease((T - 1.0) / 0.35);
    const ox = 376, oy = 800, os = 4, mx = 872, my = 800, ms = 3.1;
    const mouse = { t: env.t, walk: 0, dist: 0, cart: false, look: 'mouse', hand: [lerp(lerp(26, 64, a), 24, back), lerp(lerp(-40, -50, a), -46, back)], smile: 0.3 + joy * 0.7, lid: joy * 0.9 * ease((T - 1.7) / 0.2), gaze: [0.7, -0.6], lean: a * 0.12 * (1 - back), head: -0.14 + back * 0.12 };
    const old = { t: env.t, season: 2, walk: 0, dist: 0, cart: false, hand: [lerp(lerp(34, 68, a), 30, back), lerp(lerp(-44, -40, a), -42, back)], gaze: [0.9, 0.5], smile: 0.4 + joy * 0.6, lid: 0.15 + joy * 0.8 * ease((T - 1.8) / 0.3), head: 0.1 + joy * 0.04, lean: 0.05 + a * 0.15 - back * 0.13 };
    const pal = { box: [520, 480, 300], tex: [ox, oy, os] }, L = Object.assign({}, LIGHT.maple, pal);
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(mx, my); g.scale(-1, 1); drawHero(g, 0, 0, ms, mouse); }, L);
    litSprite(c, g => { applyCam(g, env.cam, 1); drawHero(g, ox, oy, os, old); }, L);
    const A = [ox + old.palm[0] * os, oy + old.palm[1] * os], B = [mx - mouse.palm[0] * ms, my + mouse.palm[1] * ms];
    litSprite(c, g => {
      applyCam(g, env.cam, 1);
      g.save(); g.translate(lerp(A[0], B[0], m), lerp(A[1], B[1], m)); g.rotate(lerp(0.2, -0.15, m)); g.scale(3.4, 3.4); taper(g, 0, 16, 0, -20, 4.2, 3.2, [38, 64, 40]); taper(g, 0, 16, 0, -20, 2.8, 2, [104, 154, 78]); bloom(g, 0, -24, 12, 2, rng(5), q => q, 0); g.fillStyle = m < 0.5 ? 'rgb(228,198,158)' : 'rgb(204,190,178)'; g.strokeStyle = 'rgb(62,42,34)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 1, 5.2, 4.2, 0, 0, 6.3); g.fill(); g.stroke(); g.restore();
      const k = ease((T - 0.85) / 0.5); g.save(); g.translate(lerp(B[0] - 6, A[0] + 4, k), lerp(B[1], A[1], k) - 4 - Math.sin(k * 3.14) * 46); g.scale(2.6, 2.6); // 橡果
      g.fillStyle = 'rgb(176,112,54)'; g.strokeStyle = 'rgb(62,42,34)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 3, 6, 7.5, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = 'rgb(120,80,50)'; g.beginPath(); g.ellipse(0, -3, 7, 4, 0, 0, 6.3); g.fill(); g.stroke(); g.restore();
    }, Object.assign({}, LIGHT.maple, { rim: 1, rimK: 0.4, shade: 0 }));
  } },
  top(c, env) { drift(c, env.t, 'leaf', 18, { vx: -40, vy: 50 }); },
});

// 冬 · 屋里：小鸟把红花插进花环最后一个空位
SHOTS.push({
  t0: 48.75, t1: 51.5625, xf: 0, sid: 18, season: 3,
  build(R) {
    const bg = layer(0.6, W + 60), g = bg.g;
    vgrad(g, 0, 0, bg.w, H, [[0, [232, 178, 112]], [1, [204, 132, 80]]]);
    for (let i = 0; i < 9000; i++) { const x = R() * bg.w, y = R() * 600; dab(g, x, y, 8 + R() * 12, 2 + R() * 4, (R() - 0.5) * 0.6, jitter(tri([[176, 112, 74], [226, 168, 104], [255, 216, 148]], clamp(0.9 - Math.hypot(x - 700, y - 280) / 640 + (R() - 0.5) * 0.3)), R, 10), 0.45); }
    resetT(g); vgrad(g, 0, 596, bg.w, 124, [[0, [130, 82, 56]], [1, [92, 56, 42]]]); for (let k = 0; k < 9; k++) taper(g, 80 + k * 160, 600, (80 + k * 160 - 640) * 1.4 + 640, 720, 2, 4, [78, 46, 36], 0.7);
    g.fillStyle = 'rgb(104,66,46)'; g.fillRect(0, 588, bg.w, 12);
    const wx = 150, wy = 130, ww = 230, wh = 290; // 窗：开着一扇
    vgrad(g, wx, wy, ww, wh, [[0, [22, 32, 78]], [1, [78, 92, 150]]]); for (let i = 0; i < 3; i++) paintPine(g, wx + 50 + i * 70, wy + wh - 4, 0.8, R, { dark: [20, 32, 54], mid: [36, 54, 82] });
    g.fillStyle = 'rgb(98,62,44)'; g.fillRect(wx - 14, wy - 14, ww + 28, 16); g.fillRect(wx - 14, wy + wh - 2, ww + 28, 20); g.fillRect(wx - 14, wy, 16, wh); g.fillRect(wx + ww - 2, wy, 16, wh);
    g.beginPath(); g.moveTo(wx - 14, wy); g.lineTo(wx - 74, wy - 26); g.lineTo(wx - 74, wy + wh + 30); g.lineTo(wx - 14, wy + wh); g.fill(); vgrad(g, wx - 66, wy + 6, 44, wh - 10, [[0, [196, 170, 140], 0.6], [1, [226, 190, 140], 0.6]]);
    for (let i = 0; i < 120; i++) dab(g, wx - 8 + R() * (ww + 16), wy + wh + 1 - R() * 6, 7 + R() * 5, 2.6 + R() * 2, 0, jitter([236, 238, 250], R, 8), 0.95); resetT(g);
    for (let k = 0; k < 260; k++) { const an = R() * 6.28; taper(g, 700 + Math.cos(an) * 120, 270 + Math.sin(an) * 120, 700 + Math.cos(an + 0.3) * (108 + R() * 44), 270 + Math.sin(an + 0.3) * (108 + R() * 44), 11, 1.2, jitter([88, 120, 68], R, 46)); }
    [0, 1, 2].forEach((sn, k) => { const an = -1.57 + k * 1.5708; bloom(g, 700 + Math.cos(an) * 122, 270 + Math.sin(an) * 122, sn === 0 ? 42 : 46, sn, rng(sn === 0 ? 998 : 5), c => c, an + 1.57); });
    g.fillStyle = 'rgb(128,84,58)'; g.fillRect(860, 566, 150, 14); g.fillRect(872, 580, 12, 50); g.fillRect(986, 580, 12, 50); // 小凳
    return [bg];
  },
  cam: u => ({ x: lerp(2, 24, u), y: 0, z: lerp(1, 1.06, easeIO(u)) }),
  after: { 0(c, env) {
    const T = env.t - 48.75, fly = ease((T - 0.05) / 1.1), put = T > 1.35, pop = put ? 1 + Math.sin(clamp((T - 1.35) / 0.4) * 3.14) * 0.25 : 0, away = ease((T - 1.6) / 0.6), joy = ease((T - 1.35) / 0.3), look = ease((T - 2.2) / 0.35);
    const kx = 935, gx = 578, gy = 270, hop = Math.sin(clamp((T - 1.4) / 0.35) * 3.14) * 16;
    withCam(c, env.cam, 0.6, () => { if (put) bloom(c, gx, gy, 46 * pop, 3, rng(5), q => q, 0); });
    litSprite(c, g => { applyCam(g, env.cam, 0.6); g.translate(kx, 566 - hop); g.scale(-1, 1); drawHero(g, 0, 0, 1.75, { t: env.t, walk: 0, dist: 0, cart: false, look: 'kid', hand: [lerp(26, 44, joy), lerp(-40, -84, joy)], smile: 0.4 + joy * 0.6, lid: joy * 0.95 * (1 - look), gaze: [0.8, -0.9 + look * 0.9], head: -0.22 + look * 0.2 }); }, { dir: [-0.4, -0.8], amb: [255, 200, 130], ambK: 0.08, key: [255, 230, 170], rim: 2, rimK: 0.7, shade: 0.3, dark: [90, 40, 50], box: [kx, 470, 110], tex: [kx, 566, 1.75] });
    const bx = lerp(lerp(230, gx + 64, fly), 742, away), by = lerp(lerp(210, gy + 4, fly) - Math.sin(fly * 3.14) * 70, 128, away) - Math.sin(away * 3.14) * 40;
    litSprite(c, g => { applyCam(g, env.cam, 0.6); drawBird(g, bx - (fly > 0.98 && !put ? Math.sin(T * 30) * 3 : 0), by, 2, { t: env.t, fly: away < 0.98, fx: lerp(1, -1, ease((T - 0.75) / 0.2)) || 0.05, carry: !put, season: 3, csz: 18, cseed: 5 }); }, { dir: [-0.4, -0.8], amb: [255, 200, 130], ambK: 0.06, key: [255, 230, 170], rim: 1.5, rimK: 0.5 });
    withCam(c, env.cam, 0.6, () => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1180, 620, 420, [255, 150, 70], 0.3 + 0.05 * Math.sin(env.t * 9) + 0.03 * Math.sin(env.t * 17)); c.restore(); });
  } },
  top(c, env) { c.save(); withCam(c, env.cam, 0.6, () => { c.beginPath(); c.rect(152, 132, 226, 284); c.clip(); drift(c, env.t, 'snow', 160, { vx: -6, vy: 34 }); }); c.restore(); },
  post: { vig: 0.4 },
});
