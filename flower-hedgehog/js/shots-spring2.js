// 春 · 镜头 2：樱花大树下，中景跟拍
const CHERRY = { bark: [70, 48, 46], barkLit: [156, 118, 104], leaf: [[192, 100, 142], [236, 164, 192], [255, 228, 238]], light: [-0.6, -0.8], dots: [[255, 252, 252], 50] };
SHOTS.push({
  off: true, t0: 7.5, t1: 11.25, xf: 0, sid: 1, season: 0,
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
    this.front = makeGrass(41, { w: W + 700, y0: 722, y1: 840, count: 3800, len: [40, 130], wid: [3, 9], lean: 0.18, bands: 5,
      pal: [[30, 70, 44], [84, 138, 66], [184, 212, 116]], flowers: [[250, 182, 202], [255, 255, 255]], flowerRate: 0.012 });
  },
  cam: u => ({ x: lerp(0, 190, u), y: 0, z: lerp(1.0, 1.03, u) }),
  after: {
    3(c, env) {
      customer(c, env, lerp(230, 90, env.u), 684, 0.62, -1, 0);
      hero(c, env, lerp(300, 545, env.u), 690, 1.0, { season: 0, flowers: 15, smile: 0.5 });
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
  t0: 11.25, t1: 15, xf: 0, sid: 2, season: 0,
  build(R) {
    const bg = layer(0.3, W + 200), g = bg.g;
    paintSky(g, bg.w, H, [120, 170, 214], [206, 220, 236], [240, 236, 230], R);
    paintSea(g, bg.w, 470, 600, [132, 178, 206], [160, 202, 212], R, null, 0);
    for (const tx of [640, 860, 1120, 1330]) paintTree(g, tx + R() * 60, 720, 2.2 + R() * 0.8, CHERRY, R, { rad: 44, depth: 5 });
    vgrad(g, 0, 560, bg.w, H - 560, [[0, [110, 150, 90], 0], [0.4, [110, 150, 90], 1], [1, [80, 120, 70], 1]]);
    blurLayer(bg.c, 9);
    // 光斑
    for (let i = 0; i < 26; i++) glow(g, R() * bg.w, R() * 420, 14 + R() * 30, [255, 236, 240], 0.35);
    return [bg];
  },
  init() {
    this.front = makeGrass(51, { w: W + 600, y0: 740, y1: 840, count: 1500, len: [50, 120], wid: [8, 16], lean: 0.2, bands: 2,
      pal: [[40, 80, 50], [90, 140, 70], [170, 206, 110]] });
  },
  cam: u => ({ x: lerp(0, 30, u), y: 0, z: lerp(1.0, 1.07, easeIO(u)) }),
  after: {
    0(c, env) { // 小鸟飞来，衔走一朵郁金香
      const T = env.t - 11.25, x = 300, y = 690, S = 2.5, look = ease((T - 0.7) / 0.4), go = clamp((T - 2.1) / 1.4);
      const left = T >= 2.1 ? 14 : 15;
      hero(c, env, x, y, S, { season: 0, walk: 0, dist: 0, flowers: left, gaze: [look, -0.2 * look - go * 0.6], lid: lerp(0.2, 0.05, look) + (T > 1.2 && T < 1.42 ? 0.9 : 0), smile: ease((T - 1.6) / 0.5), head: lerp(0.06, -0.06, look) - ease(go * 2) * 0.16, brow: look });
      birdTake(c, env, x, y, S, 15, 12.55, 1.85, 0);
      const k = ease(T / 1.6), gx = x + 30 * S, gy = y - 113 * S, fall = ease((T - 2.6) / 1); // 花瓣落在镜框上，抬头时滑落
      const qx = lerp(760, gx, k) + Math.sin(env.t * 3) * 40 * (1 - k) - fall * 60, qy = lerp(-30, gy, k) + fall * 320;
      withCam(c, env.cam, 1, () => { c.save(); c.translate(qx, qy); c.rotate(env.t * 2 * (1 - k) + 0.3 + fall * 3); c.fillStyle = 'rgb(250,190,208)'; c.beginPath(); c.ellipse(0, 0, 12, 6.5, 0, 0, 6.3); c.fill(); c.restore(); });
      c.save(); c.filter = 'blur(3px)'; liveGrass(c, this.front, env, 1.5); c.restore();
    },
  },
  top(c, env) { drift(c, env.t, 'petal', 30, { camX: env.cam.x, vx: -30, vy: 50 }); },
});
