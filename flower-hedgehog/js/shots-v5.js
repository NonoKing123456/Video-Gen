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
    else { g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(d * 10, -101, 4.4, 4.2, 0, 0, 6.3); g.fill(); g.lineWidth = 1.3; g.beginPath(); g.arc(d * 10, -101, 4.6, 3.3, 6.1); g.stroke(); g.fillStyle = 'rgb(46,30,26)'; g.beginPath(); g.arc(d * 10 + (st.gx || 0) * 1.6, -100.4, 2.9, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 10 + 1.4, -103.4, 1.3, 0, 6.3); g.fill(); }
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
  for (let i = 0; i < 4; i++) { const fx = -15 + i * 10; taper(g, fx, -58, fx, -74, 4, 3, [104, 154, 78]); bloom(g, fx, -79, 7, st.season, rng(950 + i * 7), c => c, 0); }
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
    const old = { t: env.t, season: 2, walk: 0, dist: 0, cart: false, hand: [lerp(lerp(34, 68, a), 30, back), lerp(lerp(-44, -44, a), -42, back)], hand2: [lerp(lerp(8, 62, ease((T - 0.5) / 0.5)), 20, ease((T - 1.9) / 0.4)), lerp(lerp(-36, -22, ease((T - 0.5) / 0.5)), -34, ease((T - 1.9) / 0.4))], gaze: [0.9, 0.5], smile: 0.4 + joy * 0.6, lid: 0.15 + 0.8 * ease((T - 1.9) / 0.2), head: 0.1 + joy * 0.04, lean: 0.05 + a * 0.15 - back * 0.1 };
    const pal = { box: [520, 480, 300], tex: [ox, oy, os] }, L = Object.assign({}, LIGHT.maple, pal), tmp = mkCanvas(1, 1).getContext('2d');
    drawHero(tmp, ox, oy, os, old); // 先算出老刺猬两只手的位置
    const W2 = p => [ox + p[0] * os, oy + p[1] * os], A = W2(old.palm), A2 = W2(old.palm2), loc = (p, dy) => [(mx - p[0]) / ms, (p[1] + dy - my) / ms], gA = loc(A, 30), gA2 = loc(A2, -14), r = ease((T - 0.45) / 0.45), r2 = ease((T - 0.7) / 0.5), bk = ease((T - 1.45) / 0.5), bk2 = ease((T - 1.7) / 0.4);
    const mouse = { t: env.t, walk: 0, dist: 0, cart: false, look: 'mouse', hand: [lerp(lerp(26, gA[0], r), 24, bk), lerp(lerp(-40, gA[1], r), -46, bk)], hand2: [lerp(lerp(22, gA2[0], r2), 10, bk2), lerp(lerp(-30, gA2[1], r2), -34, bk2)], smile: 0.3 + joy * 0.7, lid: 0.95 * ease((T - 1.8) / 0.2), gaze: [0.7, -0.6], lean: 0.3 * Math.max(r, r2) * (1 - bk), head: -0.2 + bk * 0.2 };
    drawHero(tmp, 0, 0, 1, mouse);
    const M2 = p => [mx - p[0] * ms, my + p[1] * ms], B = M2(mouse.palm), B2 = M2(mouse.palm2);
    const acorn = (g, p) => { g.save(); g.translate(p[0], p[1] - 14); g.scale(2.4, 2.4); g.fillStyle = 'rgb(176,112,54)'; g.strokeStyle = 'rgb(62,42,34)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 3, 6, 7.5, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = 'rgb(120,80,50)'; g.beginPath(); g.ellipse(0, -3, 7, 4, 0, 0, 6.3); g.fill(); g.stroke(); g.restore(); };
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(-600, 806); g.scale(3.2, 3.2); drawCart(g, { t: env.t, season: 2, flowers: 4, dist: 0, rest: true }, q => q, rng(2024)); }, L); // 花车停在身后
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(mx, my); g.scale(-1, 1); drawHero(g, 0, 0, ms, mouse); }, L);
    litSprite(c, g => { applyCam(g, env.cam, 1); drawHero(g, ox, oy, os, old); }, L);
    const k = ease((T - 1.25) / 0.2), fp = [lerp(A[0], B[0], k), lerp(A[1], B[1] - 30 * (1 - bk), k)], ak = ease((T - 1.35) / 0.15), ap = [lerp(B2[0], A2[0], ak), lerp(B2[1], A2[1], ak)];
    litSprite(c, g => {
      applyCam(g, env.cam, 1);
      const fist = (p, r0, col) => { g.fillStyle = col; g.strokeStyle = 'rgb(62,42,34)'; g.lineWidth = 3; g.beginPath(); g.ellipse(p[0], p[1], r0, r0 * 0.85, 0, 0, 6.3); g.fill(); g.stroke(); };
      acorn(g, ap); fist([A2[0], A2[1] + 6], ak > 0.5 ? 17 : 0.1, 'rgb(206,176,140)');
      g.save(); g.translate(fp[0], fp[1]); g.rotate(lerp(-0.3, lerp(-0.45, 0, bk), k)); g.scale(3.2, 3.2); taper(g, 0, 18, 0, -20, 4.2, 3.2, [38, 64, 40]); taper(g, 0, 18, 0, -20, 2.8, 2, [104, 154, 78]); bloom(g, 0, -24, 12, 2, rng(928), q => q, 0); g.restore();
      if (T < 1.32) fist(A, 20, 'rgb(228,198,158)'); if (T > 0.88) fist(B, 16, 'rgb(204,190,178)');
    }, Object.assign({}, LIGHT.maple, { rim: 1, rimK: 0.3, shade: 0 }));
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
    for (let k = 0; k < 170; k++) { const an = R() * 6.28; taper(g, 640 + Math.cos(an) * 56, 330 + Math.sin(an) * 56, 640 + Math.cos(an + 0.35) * (50 + R() * 22), 330 + Math.sin(an + 0.35) * (50 + R() * 22), 6, 0.8, jitter([88, 120, 68], R, 46)); }
    [0, 1, 2].forEach((sn, k) => { const an = -1.57 + k * 1.5708; bloom(g, 640 + Math.cos(an) * 56, 330 + Math.sin(an) * 56, sn === 0 ? 21 : 23, sn, rng(sn === 0 ? 998 : 935), c => c, an + 1.57); });
    // 壁炉、桌子和空花瓶（与门口镜头同一套）、地毯、小凳
    g.fillStyle = 'rgb(134,92,76)'; g.fillRect(960, 300, 260, 300); for (let i = 0; i < 260; i++) dab(g, 966 + R() * 248, 306 + R() * 288, 16 + R() * 10, 8 + R() * 3, 0, jitter([154, 108, 88], R, 40), 0.7); resetT(g);
    g.fillStyle = 'rgb(88,54,42)'; g.fillRect(940, 290, 300, 18); g.fillStyle = 'rgb(34,20,22)'; g.beginPath(); g.moveTo(1010, 600); g.lineTo(1010, 450); g.quadraticCurveTo(1090, 390, 1170, 450); g.lineTo(1170, 600); g.fill(); glow(g, 1090, 560, 110, [255, 150, 60], 0.8);
    g.fillStyle = 'rgba(90,40,40,0.8)'; g.beginPath(); g.ellipse(740, 660, 210, 30, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(226,170,110,0.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(740, 660, 188, 25, 0, 0, 6.3); g.stroke();
    g.fillStyle = 'rgb(112,66,44)'; g.fillRect(420, 470, 110, 11); g.fillRect(430, 480, 9, 128); g.fillRect(510, 480, 9, 128); g.fillStyle = 'rgb(96,120,130)'; g.beginPath(); g.moveTo(462, 470); g.lineTo(458, 438); g.lineTo(492, 438); g.lineTo(488, 470); g.fill();
    g.fillStyle = 'rgba(50,24,24,0.45)'; g.beginPath(); g.ellipse(828, 640, 84, 10, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgb(92,54,38)'; g.fillRect(760, 566, 130, 13); g.fillRect(770, 578, 11, 62); g.fillRect(869, 578, 11, 62); g.strokeStyle = 'rgb(56,34,28)'; g.lineWidth = 2; g.strokeRect(760, 566, 130, 13);
    return [bg];
  },
  cam: u => ({ x: lerp(-30, 30, u), y: 24, z: lerp(1.5, 1.75, easeIO(u)) }),
  after: { 0(c, env) {
    const T = env.t - 48.75, fly = ease((T - 0.05) / 1.1), put = T > 1.35, pop = put ? 1 + Math.sin(clamp((T - 1.35) / 0.4) * 3.14) * 0.08 : 0, away = ease((T - 1.6) / 0.6), joy = ease((T - 1.35) / 0.3), look = ease((T - 2.2) / 0.35);
    const kx = 826, gx = 584, gy = 330, hop = Math.sin(clamp((T - 1.4) / 0.35) * 3.14) * 16;
    withCam(c, env.cam, 0.6, () => { if (put) bloom(c, gx, gy, 23 * pop, 3, rng(5), q => q, 0); });
    litSprite(c, g => { applyCam(g, env.cam, 0.6); g.translate(kx, 566 - hop); g.scale(-1, 1); drawHero(g, 0, 0, 1.75, { t: env.t, walk: 0, dist: 0, cart: false, look: 'kid', hand: [lerp(26, 44, joy), lerp(-40, -84, joy)], smile: 0.4 + joy * 0.6, lid: joy * 0.95 * (1 - look), gaze: [0.8, -0.9 + look * 0.9], head: -0.22 + look * 0.2 }); }, { dir: [-0.4, -0.8], amb: [255, 200, 130], ambK: 0.08, key: [255, 230, 170], rim: 2, rimK: 0.7, shade: 0.3, dark: [90, 40, 50], box: [kx, 470, 110], tex: [kx, 566, 1.75] });
    const bx = lerp(lerp(250, gx + 39, fly), 662, away), by = lerp(lerp(220, gy - 4, fly) - Math.sin(fly * 3.14) * 50, 258, away) - Math.sin(away * 3.14) * 30;
    litSprite(c, g => { applyCam(g, env.cam, 0.6); drawBird(g, bx - (fly > 0.98 && !put ? Math.sin(T * 30) * 3 : 0), by, 1.15, { t: env.t, fly: away < 0.98, fx: (q => Math.sign(q || 1) * Math.max(0.4, Math.abs(q)))(lerp(1, -1, ease((T - 0.55) / 0.2))), carry: !put, season: 3, csz: 20, cseed: 5 }); }, { dir: [-0.4, -0.8], amb: [255, 200, 130], ambK: 0.06, key: [255, 230, 170], rim: 1.5, rimK: 0.5 });
    withCam(c, env.cam, 0.6, () => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1090, 560, 380, [255, 150, 70], 0.3 + 0.05 * Math.sin(env.t * 9) + 0.03 * Math.sin(env.t * 17)); c.restore(); });
  } },
  top(c, env) { c.save(); withCam(c, env.cam, 0.6, () => { c.beginPath(); c.rect(152, 132, 226, 284); c.clip(); drift(c, env.t, 'snow', 160, { vx: -6, vy: 34 }); }); c.restore(); },
  post: { vig: 0.4 },
});
