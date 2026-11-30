// 春 · 镜头 2：樱花大树下，中景跟拍
const CHERRY = { bark: [70, 48, 46], barkLit: [156, 118, 104], leaf: [[192, 100, 142], [236, 164, 192], [255, 228, 238]], light: [-0.6, -0.8], dots: [[255, 252, 252], 50] };
SHOTS.push({
  t0: 7, t1: 12, xf: 0.7, season: 0,
  build(R) {
    const L = [];
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [84, 144, 204], [186, 208, 230], [246, 232, 220], R);
    paintTower(sky.g, 300, 430, 520, 260, { lit: [255, 250, 238], mid: [234, 228, 234], shade: [140, 144, 190], light: [-0.6, -0.75] }, R);
    L.push(sky);
    const far = layer(0.2, W + 120);
    paintHill(far.g, far.w, -200, 900, 520, 90, 5, { pal: [[110, 140, 160], [146, 172, 186], [190, 206, 214]], haze: [200, 214, 226], col: [150, 172, 186], fog: 0.5 }, R);
    paintSea(far.g, far.w, 512, H, [126, 176, 200], [160, 202, 212], R);
    L.push(far);
    const mid = layer(0.5, W + 260);
    const r = paintHill(mid.g, mid.w, -400, 1900, 640, 120, 13, { pal: [[64, 110, 66], [106, 156, 84], [178, 206, 120]], haze: [186, 208, 196], col: [100, 148, 84], fog: 0.15 }, R);
    paintTreeDots(mid.g, (x, y) => y > r(x) + 4, 0, 520, mid.w, 140, 160, [[40, 80, 56], [76, 124, 76], [140, 182, 108]], R, 1.2);
    [[180, 0.5], [420, 0.42], [1250, 0.45]].forEach(([x, s]) => paintTree(mid.g, x, r(x) + 12, s, CHERRY, R));
    L.push(mid);
    const gr = layer(1, W + 360), g = gr.g;
    paintGround(g, gr.w, 640, H, [[70, 114, 60], [110, 158, 78], [170, 204, 116]], R, { wave: 5 });
    paintRoad(g, gr.w, 664, 700, [[176, 156, 128], [214, 198, 168], [240, 230, 208]], R);
    // 树下落了一地花瓣
    for (let i = 0; i < 900; i++) { const x = 650 + (R() - 0.5) * 700, y = 650 + R() * 60; dab(g, x, y, 2.5, 1.4, R() * 3, jitter([246, 190, 208], R, 20), 0.8); }
    resetT(g);
    paintTree(g, 860, 662, 2.3, CHERRY, R, { rad: 36, depth: 5, trunk: 85, spread: 0.7 });
    L.push(gr);
    return L;
  },
  init() {
    this.front = makeGrass(41, { w: W + 700, y0: 718, y1: 830, count: 3800, len: [50, 190], wid: [3, 9], lean: 0.18, bands: 5,
      pal: [[30, 70, 44], [84, 138, 66], [184, 212, 116]], flowers: [[250, 182, 202], [255, 255, 255]], flowerRate: 0.012 });
  },
  cam: u => ({ x: lerp(0, 220, easeIO(u)), y: 0, z: lerp(1.0, 1.03, u) }),
  after: {
    3(c, env) {
      hero(c, env, lerp(260, 600, env.u), 686, 1.0, { season: 0, lean: 0.08 });
      liveGrass(c, this.front, env, 1.35);
    },
  },
  top(c, env) {
    drift(c, env.t, 'petal', 70, { camX: env.cam.x, vx: -40, vy: 45 });
    sunGlow(c, 80, 30, 600, [255, 226, 190], 0.18);
  },
});

// 春 · 镜头 3：特写 —— 一片花瓣落在老花镜上
SHOTS.push({
  t0: 12, t1: 15.5, xf: 0, season: 0,
  build(R) {
    const bg = layer(0.3, W + 200), g = bg.g;
    paintSky(g, bg.w, H, [120, 170, 214], [206, 220, 236], [240, 236, 230], R);
    for (let i = 0; i < 6; i++) paintTree(g, R() * bg.w, 760, 2.4 + R(), CHERRY, R, { rad: 44, depth: 5 });
    vgrad(g, 0, 560, bg.w, H - 560, [[0, [110, 150, 90], 0], [0.4, [110, 150, 90], 1], [1, [80, 120, 70], 1]]);
    blurLayer(bg.c, 9);
    // 光斑
    for (let i = 0; i < 26; i++) glow(g, R() * bg.w, R() * 420, 14 + R() * 30, [255, 236, 240], 0.35);
    return [bg];
  },
  init() {
    this.front = makeGrass(51, { w: W + 600, y0: 770, y1: 880, count: 900, len: [120, 300], wid: [8, 18], lean: 0.2, bands: 2,
      pal: [[40, 80, 50], [90, 140, 70], [170, 206, 110]] });
  },
  cam: u => ({ x: lerp(0, 30, u), y: 0, z: lerp(1.0, 1.07, easeIO(u)) }),
  after: {
    0(c, env) {
      hero(c, env, 250 + env.u * 40, 720, 2.6, { season: 0, walk: 0.35, lean: 0.05 });
      // 花瓣飘落，停在镜片上
      const k = ease(env.u / 0.72), gx = 250 + env.u * 40 + 49 * 2.6, gy = 720 - 50 * 2.6;
      const px = lerp(760, gx + 6, k) + Math.sin(env.t * 3) * 30 * (1 - k), py = lerp(-30, gy - 10, k);
      withCam(c, env.cam, 1, () => {
        c.fillStyle = 'rgba(250,196,212,0.95)';
        c.beginPath(); c.ellipse(px, py, 11, 6, env.t * 2 * (1 - k) + 0.4, 0, 6.3); c.fill();
        c.fillStyle = 'rgba(255,232,238,0.9)'; c.beginPath(); c.ellipse(px - 2, py - 1, 5, 2.5, 0.4, 0, 6.3); c.fill();
      });
      c.save(); c.filter = 'blur(4px)'; liveGrass(c, this.front, env, 1.5); c.restore();
    },
  },
  top(c, env) { drift(c, env.t, 'petal', 30, { camX: env.cam.x, vx: -30, vy: 50 }); },
});
