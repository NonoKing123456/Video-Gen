// 夏 · 低角度车轮特写
SHOTS.push({
  t0: 18.75, t1: 22.5, xf: 0, sid: 11, season: 1,
  build(R) {
    const sky = layer(0.1, W + 60); paintSky(sky.g, sky.w, H, [44, 110, 192], [150, 198, 230], [232, 240, 232], R);
    paintTower(sky.g, 860, 520, 700, 340, { lit: [255, 252, 244], mid: [226, 230, 238], shade: [124, 140, 194], light: [0.5, -0.85] }, R);
    paintRange(sky.g, sky.w, H, { base: 560, amp: 70, freq: 0.004, seed: 12, pal: [[70, 120, 80], [112, 162, 88], [180, 208, 120]], haze: [200, 220, 210], col: [104, 152, 88], lightDir: 1, fog: 0.3 }, R);
    blurLayer(sky.c, 5);
    const gr = layer(1, W + 60); paintGround(gr.g, gr.w, 560, H, [[84, 128, 60], [126, 172, 80], [188, 212, 114]], R, { wave: 3 });
    paintGrass(gr.g, gr.w, 556, 612, [[60, 108, 52], [112, 160, 72], [190, 214, 116]], R, { sparse: 2, flowers: [[[255, 255, 255], 26], [[250, 200, 80], 20]] });
    paintRoad(gr.g, gr.w, 604, 690, [[160, 136, 104], [212, 194, 158], [244, 234, 208]], R);
    for (let i = 0; i < 70; i++) { const x = R() * gr.w, y = 614 + R() * 70, r = 3 + R() * 8; dab(gr.g, x + 2, y + r * 0.4, r, r * 0.45, 0, [110, 92, 76], 0.6); dab(gr.g, x, y, r, r * 0.5, 0, jitter([206, 194, 172], R, 24), 1); } resetT(gr.g);
    return [sky, gr];
  },
  init() { this.front = makeGrass(91, { w: W + 300, y0: 712, y1: 800, count: 1500, len: [70, 190], wid: [6, 15], lean: 0.18, bands: 3, pal: [[36, 84, 40], [100, 150, 60], [214, 222, 120]] }); },
  cam: u => ({ x: 0, y: 0, z: lerp(1, 1.02, u) }),
  after: { 1(c, env) {
    const x = lerp(-560, 340, env.u), jolt = env.u > 0.38 && env.u < 0.5 ? Math.sin((env.u - 0.38) / 0.12 * 3.14) * 12 : 0; // 压过一颗石子，颠一下
    hero(c, env, x, 652 - jolt, 4.0, { season: 1, flowers: 11, cartA: -jolt * 0.0016 }, Object.assign({}, DAY, { dir: [0.5, -0.85], rim: 4 }));
    if (jolt > 0) withCam(c, env.cam, 1, () => { for (let k = 0; k < 9; k++) { const p = jolt / 12; glow(c, x + 130 * 4 - 30 - k * 14 * p, 650 - Math.sin(k) * 14 * p, 22, [226, 208, 170], 0.35 * (1 - k / 10)); } });
    c.save(); c.filter = 'blur(4px)'; liveGrass(c, this.front, env, 1.3); c.restore();
  } },
  top(c, env) { drift(c, env.t, 'seed', 24, { vx: 16, vy: -8 }); sunGlow(c, 1180, 30, 560, [255, 244, 210], 0.22); },
});

// 秋 · 握把特写：花只剩几朵
SHOTS.push({
  t0: 33.75, t1: 36.5625, xf: 0, sid: 12, season: 2,
  build(R) {
    const bg = layer(0.1, W + 60), g = bg.g; paintSky(g, bg.w, H, [86, 62, 124], [232, 128, 116], [255, 200, 124], R);
    paintStreaks(g, bg.w, 60, 380, 40, [[255, 176, 124], [236, 120, 120], [160, 100, 150]], R, 0.7);
    glow(g, 1010, 400, 360, [255, 226, 160], 0.9); g.fillStyle = 'rgb(255,244,206)'; g.beginPath(); g.arc(1010, 400, 70, 0, 6.3); g.fill();
    paintSea(g, bg.w, 470, H, [222, 132, 124], [150, 88, 124], R, { x: 1010, w: 130, c: [255, 220, 150] }, 0);
    blurLayer(bg.c, 8); return [bg];
  },
  init() { this.front = makeGrass(92, { w: W + 300, y0: 720, y1: 800, count: 900, len: [60, 170], wid: [6, 14], lean: 0.25, bands: 2, pal: [[60, 34, 50], [150, 92, 60], [255, 204, 120]] }); },
  cam: u => ({ x: lerp(0, 24, u), y: lerp(8, -8, u), z: lerp(1, 1.05, easeIO(u)) }),
  after: { 0(c, env) {
    glitter(c, 1010, 480, 700, 190, env.t, [255, 226, 160], 70);
    const T = env.t - 33.75, tnn = ease((T - 2.7) / 0.5) * 0.75, look = ease((T - 0.4) / 0.5), sigh = ease((T - 1.3) / 0.4) * (1 - ease((T - 2.2) / 0.4));
    hero(c, env, 285, 770, 4.4, { season: 2, flowers: 5, walk: 0, dist: 0, head: 0.12 * look + sigh * 0.06, gaze: [0.9 * look, 0.7 * look], lid: 0.2 + sigh * 0.7, smile: 0.2 + look * 0.4, brow: look, lean: 0.06 + sigh * 0.03 }, Object.assign({}, LIGHT.sunset, { rim: 2.6, ambK: 0.34 }));
    c.save(); c.filter = 'blur(3px)'; liveGrass(c, this.front, env, 1.3); c.restore();
  } },
  top(c, env) { sunGlow(c, 1010, 400, 520, [255, 170, 110], 0.3); drift(c, env.t, 'leaf', 16, { vx: -60, vy: 40 }); },
});

// 秋 · 俯拍：S 形小路穿过一地落叶
const PATHX = y => 640 + Math.sin(y * 0.0062) * 190;
SHOTS.push({
  t0: 41.25, t1: 43.125, xf: 0, sid: 13, season: 2,
  build(R) {
    const P = H + 360, gr = layer(1, W, P), g = gr.g;
    g.fillStyle = 'rgb(150,82,44)'; g.fillRect(0, 0, W, P);
    const leafC = [[196, 66, 38], [232, 140, 48], [160, 46, 36], [246, 192, 84], [120, 70, 40]];
    for (let i = 0; i < 15000; i++) dab(g, R() * W, R() * P, 4 + R() * 6, 2 + R() * 3, R() * 6.3, jitter(leafC[(R() * 5) | 0], R, 26), 0.8);
    for (let i = 0; i < 13000; i++) { const y = R() * P, k = (R() + R() - 1) * 150; dab(g, PATHX(y - 360) + k, y, 5 + R() * 7, 3 + R() * 2, 1.4 + R() * 0.4, jitter(tri([[150, 108, 74], [206, 164, 116], [240, 206, 154]], clamp(0.75 - Math.abs(k) / 180 + R() * 0.2)), R, 14), 0.75); }
    for (let i = 0; i < 900; i++) { const y = R() * P; dab(g, PATHX(y - 360) + (R() - 0.5) * 190, y, 4 + R() * 5, 2 + R() * 2, R() * 6.3, jitter(leafC[(R() * 4) | 0], R, 26), 0.95); }
    resetT(g);
    const tp = layer(1.35, W, H + 620), q = tp.g;
    const CR = [[120, 120, 150], [330, 420, 120], [60, 700, 170], [300, 1010, 130], [1130, 60, 170], [1010, 380, 120], [1230, 620, 160], [1020, 940, 140], [90, 1240, 160], [1180, 1220, 150]];
    g.save(); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(60,16,40,0.42)'; CR.forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x - 60, y * 0.82 + 70, r * 0.95, r * 0.9, 0, 0, 6.3); g.fill(); }); g.restore();
    CR.forEach(([x, y, r]) => { // 树冠俯视：团块 + 落在地上的影
      for (let k = 0; k < 60; k++) { const a = R() * 6.3, d = Math.sqrt(R()) * r * 0.9, cr = r * (0.1 + R() * 0.13), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
        for (let i = 0; i < cr * cr * 0.3; i++) { const b = R() * 6.3, e = Math.sqrt(R()) * cr; dab(q, cx + Math.cos(b) * e, cy + Math.sin(b) * e, 5 + R() * 3, 2.6 + R() * 1.6, R() * 6.3, jitter(tri([[112, 30, 30], [214, 84, 40], [255, 190, 90]], clamp(0.4 + ((cx - x) * 0.6 - (cy - y) * 0.7) / r * 0.3 + (Math.cos(b) * 0.6 - Math.sin(b) * 0.6) * e / cr * 0.65 + (R() - 0.5) * 0.25)), R, 16), 0.92); } }
    }); resetT(q); blurLayer(tp.c, 1.5);
    return [gr, tp];
  },
  cam: u => ({ x: 0, y: lerp(330, 220, u), z: 1 }),
  after: { 0(c, env) {
    const y = lerp(800, 650, env.u), yy = y - 360, x = PATHX(yy), ang = Math.atan2(PATHX(yy - 60) - PATHX(yy + 10), 70);
    litSprite(c, g => { applyCam(g, env.cam, 1); drawTop(g, x, y, 1.6, ang, { dist: (800 - y) / 1.6, flowers: 4, season: 2 }); }, Object.assign({}, LIGHT.maple, { dir: [0.6, -0.8], ambK: 0.02, rimK: 0.4 }));
  } },
  top(c, env) { drift(c, env.t, 'leaf', 30, { vx: -16, vy: 22 }); },
});

const BX = d => 560 + 250 * Math.pow(1 - d, 1.6); // 弯向小屋的雪路
// 冬 · 背影：走向远处唯一亮着的窗
SHOTS.push({
  t0: 46.875, t1: 48.75, xf: 0, sid: 14, season: 3,
  build(R) {
    const sky = layer(0.05, W + 60), g = sky.g; paintSky(g, sky.w, H, [18, 26, 64], [48, 62, 112], [118, 122, 170], R);
    for (let i = 0; i < 160; i++) dab(g, R() * sky.w, R() * 330, 0.9, 0.9, 0, [255, 250, 236], 0.25 + R() * 0.6); resetT(g);
    paintPeaks(g, sky.w, 440, { peaks: [[200, 110, 0.5], [620, 150, 0.55], [1080, 120, 0.5]], seed: 33, maxH: 220, dir: -1, lit: [128, 138, 196], shade: [54, 64, 120], haze: [104, 112, 166] }, R);
    const gr = layer(1, W + 60), q = gr.g;
    const snow = [[58, 68, 124], [108, 120, 178], [186, 194, 230]];
    paintSnowField(q, gr.w, 420, snow, R, { bands: 9 });
    for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, d = Math.pow(R(), 1.6); paintPine(q, (sd > 0 ? 1010 : 560) + sd * (40 + R() * 480), 446 + d * 40, 0.4 + d * 0.5, R, { dark: [18, 28, 50], mid: [34, 50, 78] }); }
    this.house = paintHouse(q, 850, 470, 0.95, R, { snow: true, lit: true, wall: [150, 124, 120], roof: [76, 44, 52] });
    for (let i = 0; i < 2600; i++) { const d = R(), y = 466 + d * d * 260, hw = 8 + d * d * 150; dab(q, BX(d) + (R() + R() - 1) * hw, y, 3 + d * 9, 1 + d * 2.4, 0, jitter(tri([[84, 94, 150], [140, 148, 198], [206, 206, 232]], R()), R, 8), 0.4); } resetT(q);
    return [sky, gr];
  },
  cam: u => ({ x: 0, y: 0, z: lerp(1, 1.07, easeIO(u)) }),
  after: { 1(c, env) {
    const d = lerp(0.9, 0.76, env.u), y = 466 + d * d * 260, s = 0.35 + d * 1.75, x = BX(d);
    withCam(c, env.cam, 1, () => {
      this.house.windows.forEach(([a, b]) => glow(c, a, b, 70, [255, 196, 110], 0.5));
      c.save(); c.translate(820, 500); c.scale(1.2, 0.5); glow(c, 0, 0, 120, [255, 190, 110], 0.22); c.restore();
      const [hx, hy] = this.house.chimney; for (let k = 0; k < 6; k++) { const p = (env.t * 0.2 + k / 6) % 1; glow(c, hx + p * 18, hy - p * 70, 5 + p * 14, [200, 206, 230], 0.4 * (1 - p)); }
      c.fillStyle = 'rgba(48,58,116,0.55)'; // 身后的脚印和车辙
      for (let k = 0; k < 10; k++) { const e = d + 0.03 + k * 0.035, z = 0.35 + e * 1.75; c.beginPath(); c.ellipse(BX(e) + (k % 2 ? 9 : -9) * z, 466 + e * e * 260, 5 * z, 2.4 * z, 0, 0, 6.3); c.fill(); }
      c.save(); c.filter = 'blur(1.5px)'; c.strokeStyle = 'rgba(52,62,122,0.5)'; [-56, 56].forEach(q => { for (let k = 0; k < 14; k++) { const e0 = d + k * 0.03, e1 = e0 + 0.032, z = 0.35 + e0 * 1.75; c.lineWidth = 5 * z; c.beginPath(); c.moveTo(BX(e0) + q * z, 466 + e0 * e0 * 260); c.lineTo(BX(e1) + q * (0.35 + e1 * 1.75), 466 + e1 * e1 * 260); c.stroke(); } }); c.restore();
      c.fillStyle = 'rgba(20,26,70,0.45)'; c.beginPath(); c.ellipse(x, y - 1, 58 * s, 8 * s, 0, 0, 6.3); c.fill();
    });
    litSprite(c, g => { applyCam(g, env.cam, 1); drawBack(g, x, y, s, { t: env.t, dist: (env.t - 46.875) * 60, flowers: 1 }); }, Object.assign({}, LIGHT.night, { dir: [0, -1], rim: 2.4, rimK: 0.65 }));
  } },
  top(c, env) { drift(c, env.t, 'snow', 110, { vx: -12, vy: 40 }); },
  post: { vig: 0.42 },
});

// 冬 · 门口：把最后一朵花递出去
SHOTS.push({
  t0: 54.375, t1: 60, xf: 0, sid: 15, season: 3,
  build(R) {
    const bg = layer(0.6, W + 60), g = bg.g; paintSky(g, bg.w, H, [18, 26, 64], [44, 56, 104], [96, 104, 156], R);
    for (let i = 0; i < 7; i++) paintPine(g, 30 + i * 70 + R() * 30, 590, 1.2 + R() * 0.8, R, { dark: [16, 26, 46], mid: [30, 46, 72] });
    blurLayer(bg.c, 3);
    const gr = layer(1, W + 60), q = gr.g; // 同一座小屋：灰泥墙、木门
    paintSnowField(q, gr.w, 600, [[64, 72, 128], [118, 128, 184], [196, 200, 232]], R, { bands: 5 });
    q.fillStyle = 'rgb(166,140,132)'; q.fillRect(560, 0, 800, 622);
    for (let i = 0; i < 9000; i++) { const x = 560 + R() * 780, y = R() * 622; dab(q, x, y, 6 + R() * 10, 2 + R() * 4, (R() - 0.5), jitter(tri([[112, 92, 104], [166, 140, 132], [216, 186, 160]], clamp(0.62 - Math.abs(x - 800) / 700 + (R() - 0.5) * 0.5)), R, 12), 0.5); } resetT(q);
    q.fillStyle = 'rgb(84,56,46)'; q.fillRect(540, 0, 34, 630); for (let k = 0; k < 40; k++) taper(q, 543 + R() * 28, R() * 600, 543 + R() * 28, R() * 600, 1.6, 0.5, [60, 38, 34], 0.5); vgrad(q, 574, 0, 16, 622, [[0, [60, 46, 66], 0.35], [1, [60, 46, 66], 0.35]]);
    q.fillStyle = 'rgb(84,54,42)'; q.fillRect(650, 196, 300, 426);
    vgrad(q, 672, 218, 256, 404, [[0, [255, 224, 152]], [1, [255, 178, 100]]]);
    vgrad(q, 672, 500, 256, 122, [[0, [214, 136, 80], 0], [1, [170, 96, 60], 0.9]]);
for (let k = 0; k < 150; k++) { const an = R() * 6.28; taper(q, 772 + Math.cos(an) * 44, 318 + Math.sin(an) * 44, 772 + Math.cos(an + 0.35) * (40 + R() * 18), 318 + Math.sin(an + 0.35) * (40 + R() * 18), 5, 0.6, jitter([88, 118, 66], R, 40)); }
    [0, 1, 2, 3].forEach((sn, k) => { const an = -1.57 + k * 1.5708; bloom(q, 772 + Math.cos(an) * 45, 318 + Math.sin(an) * 45, sn === 0 ? 17 : 19, sn, rng(sn === 0 ? 998 : 935), c => c, an + 1.57); }); // 小鸟一年里衔来的花，编成了花环
    q.fillStyle = 'rgb(150,88,56)'; q.fillRect(846, 430, 82, 10); q.fillRect(854, 440, 8, 176); q.fillRect(914, 440, 8, 176);
    q.fillStyle = 'rgb(96,120,130)'; q.beginPath(); q.moveTo(874, 430); q.lineTo(870, 400); q.lineTo(900, 400); q.lineTo(896, 430); q.fill(); // 桌上的空花瓶
    q.fillStyle = 'rgb(84,54,42)'; q.fillRect(1084, 316, 152, 172); vgrad(q, 1092, 324, 136, 156, [[0, [255, 222, 150]], [1, [255, 190, 112]]]); q.fillStyle = 'rgb(84,54,42)'; q.fillRect(1156, 324, 8, 156); q.fillRect(1092, 398, 136, 8); for (let i = 0; i < 130; i++) dab(q, 1080 + R() * 160, 490 - R() * 8, 8 + R() * 5, 3 + R() * 2, 0, jitter([232, 232, 246], R, 8), 0.9); resetT(q); glow(q, 1160, 400, 150, [255, 196, 116], 0.25);
    q.fillStyle = 'rgb(104,68,48)'; q.beginPath(); q.moveTo(950, 196); q.lineTo(1056, 170); q.lineTo(1056, 664); q.lineTo(950, 622); q.fill(); // 打开的门
    for (let k = 1; k < 5; k++) taper(q, 950 + k * 21, 192 - k * 5, 950 + k * 21, 626 + k * 8, 3, 3, [70, 44, 34], 0.8);
    q.fillStyle = 'rgb(236,196,110)'; q.beginPath(); q.arc(1040, 420, 7, 0, 6.3); q.fill();
    q.save(); q.beginPath(); q.moveTo(660, 622); q.lineTo(940, 622); q.lineTo(820, 720); q.lineTo(180, 720); q.fillStyle = 'rgba(255,196,120,0.45)'; q.filter = 'blur(10px)'; q.fill(); q.restore();
    for (let i = 0; i < 160; i++) dab(q, 536 + R() * 46, 628 + R() * 8, 9 + R() * 8, 3 + R() * 3, 0, jitter([176, 180, 222], R, 8), 0.95); for (let i = 0; i < 500; i++) dab(q, 640 + R() * 330, 190 + (R() - 0.5) * 8, 8 + R() * 6, 3 + R() * 2, 0, jitter([226, 224, 240], R, 10), 0.9); resetT(q);
    return [bg, gr];
  },
  cam: u => ({ x: lerp(0, 16, u), y: lerp(6, 0, u), z: lerp(1.02, 1.12, easeIO(u)) }),
  after: { 1(c, env) {
    // 递花：伸手 → 孩子握住 → 两手同握 → 老手松开 → 孩子抱到胸前闻一闻
    const T = env.t - 54.375, reach = ease((T - 0.5) / 0.7), kReach = ease((T - 0.8) / 0.6), release = ease((T - 1.85) / 0.5), hug = ease((T - 2.0) / 0.8), joy = ease((T - 1.6) / 0.5), look = ease((T - 3.3) / 0.5);
    withCam(c, env.cam, 1, () => glow(c, 800, 420, 380, [255, 196, 116], 0.26 + 0.03 * Math.sin(env.t * 5)));
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(-262, 660); g.scale(2.15, 2.15); drawCart(g, { t: env.t, season: 3, flowers: 0, dist: 0, rest: true }, q => q, rng(2024)); }, Object.assign({ box: [120, 570, 240] }, LIGHT.door, { rimK: 0.5 }));
    const near = ease((T - 2.9) / 0.9), touch = ease((T - 3.4) / 0.5), ox = 468, oy = 664, os = 2.15, kx = 716 - near * 16, ky = 654, ks = 1.45, kl = Object.assign({}, LIGHT.door, { ambK: 0.06, rim: 3, dir: [0.4, -0.9] });
    const kid = { lean: kReach * 0.14 * (1 - hug) + touch * 0.06, t: env.t, walk: near > 0.02 && near < 0.98 ? 1 : 0, dist: near * 16 / 1.45, cart: false, look: 'kid', hand: [lerp(lerp(26, 62, kReach), 26, hug), lerp(lerp(-36, -70, kReach), -44, hug)], smile: 0.3 + joy * 0.7, lid: Math.max(ease((T - 2.5) / 0.3) * (1 - ease((T - 2.9) / 0.2)), touch) * 0.95, head: -0.14 + hug * 0.2 - touch * 0.24, gaze: [0.7, -0.5] };
    const old = { t: env.t, dist: 0, walk: 0, cart: false, season: 3, hand: [lerp(lerp(50, 66, reach), 30, release), lerp(lerp(-44, -56, reach), -36, release)], gaze: [0.8, 0.4], lid: 0.2 + ease((T - 3.5) / 0.4) * 0.75, smile: 0.2 + joy * 0.8, head: 0.06 - reach * 0.08 + release * 0.08 + joy * 0.05 + touch * 0.2, lean: 0.04 + reach * 0.2 - release * 0.17 + touch * 0.2 };
    withCam(c, env.cam, 1, () => { c.fillStyle = 'rgba(40,20,50,0.4)'; c.beginPath(); c.ellipse(kx - 6, ky + 1, 52, 7, 0, 0, 6.3); c.fill(); });
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(kx, ky); g.scale(-1, 1); drawHero(g, 0, 0, ks, kid); }, kl);
    old.palm = hero(c, env, ox, oy, os, old, LIGHT.door).palm;
    // 只有这一朵花：位置在两只手之间连续移动，大小和颜色不变
    const A = [ox + old.palm[0] * os, oy + old.palm[1] * os], B = [kx - kid.palm[0] * ks, ky + kid.palm[1] * ks], m = ease((T - 1.2) / 0.6), fx = lerp(A[0], B[0], m), fy = lerp(A[1], B[1], m), tilt = lerp(0.25, -0.12, m);
    litSprite(c, g => {
      applyCam(g, env.cam, 1); g.translate(fx, fy); g.rotate(tilt); g.scale(2, 2);
      taper(g, 0, 15, 0, -20, 4.4, 3.4, [38, 64, 40]); taper(g, 0, 15, 0, -20, 2.8, 2, [104, 154, 78]); bloom(g, 0, -23, 10, 3, rng(5), q => q, 0);
      const fist = (a, col) => { if (a < 0.02) return; g.globalAlpha = a; g.fillStyle = rgb(col); g.strokeStyle = 'rgb(62,42,34)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 1, 5.6, 4.6, 0, 0, 6.3); g.fill(); g.stroke(); g.globalAlpha = 1; }; // 握花的手指压在花茎前
      fist(1 - ease((T - 1.75) / 0.15), [228, 198, 158]); fist(ease((T - 1.7) / 0.1), [240, 212, 176]);
    }, Object.assign({}, LIGHT.door, { ambK: 0.05, shade: 0, rim: 1, rimK: 0.5 }));
    withCam(c, env.cam, 1, () => drawBird(c, 905, 158 - Math.abs(Math.sin(clamp((env.t - 56.2) / 0.5) * 6.28)) * 12, 1.6, { t: env.t, flip: true, ang: Math.sin(env.t * 2) * 0.05 + ease((env.t - 57.3) / 0.4) * 0.22 })); // 小鸟站在门檐上
    const p = (env.t * 0.45) % 1; withCam(c, env.cam, 1, () => glow(c, 622 + p * 40, 450 - p * 34, 14 + p * 26, [240, 240, 250], 0.3 * (1 - p)));
  } },
  top(c, env) { c.save(); c.beginPath(); c.rect(0, 0, 400, H); c.clip(); drift(c, env.t, 'snow', 90, { vx: -6, vy: 30 }); c.restore(); },
  post: { vig: 0.4 },
});
