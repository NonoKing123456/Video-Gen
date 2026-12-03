// 春 · 镜头 1：海湾晨光，大远景
SHOTS.push({
  t0: 0, t1: 7.5, xf: 0, sid: 0, season: 0,
  build(R) {
    const L = [];
    const sky = layer(0.05, W + 60), g0 = sky.g;
    paintSky(g0, sky.w, H, [70, 132, 196], [170, 200, 226], [250, 228, 206], R);
    paintStreaks(g0, sky.w, 60, 160, 8, [[226, 236, 246], [206, 220, 238]], R, 0.3);
    const cl = { lit: [255, 250, 238], mid: [234, 228, 232], shade: [136, 140, 188], light: [-0.6, -0.75] };
    paintTower(g0, 960, 400, 640, 330, cl, R);
    paintTower(g0, 230, 380, 360, 180, cl, R);
    L.push(sky);

    const far = layer(0.15, W + 120), g1 = far.g;
    paintHill(g1, far.w, -100, 520, 430, 70, 3, { pal: [[128, 150, 170], [158, 178, 192], [196, 208, 216]], haze: [200, 214, 226], col: [160, 178, 192], fog: 0.6 }, R);
    const ridge = paintHill(g1, far.w, 700, 1700, 470, 220, 7, { pal: [[70, 112, 88], [116, 160, 106], [184, 208, 146]], haze: [190, 210, 214], col: [112, 152, 104], fog: 0.15 }, R);
    paintTreeDots(g1, (x, y) => y > ridge(x) + 4, 700, 250, 700, 180, 260, [[50, 90, 70], [86, 130, 84], [150, 188, 120]], R, 0.9);
    const homes = [];
    for (let i = 0; i < 34; i++) { const x = 840 + R() * 340; homes.push([x, ridge(x) + 14 + R() * 60]); }
    homes.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => paintHouse(g1, x, y, 0.13 + R() * 0.06, R,
      { roof: [[200, 86, 60], [214, 120, 72], [176, 72, 58]][Math.floor(R() * 3)], wall: [[244, 236, 222], [236, 222, 196]][Math.floor(R() * 2)] }));
    // 海面盖在山脚前面，山丘就"坐"在水上
    paintSea(g1, far.w, 432, H, [120, 172, 198], [160, 202, 212], R, { x: 260, w: 150, c: [255, 240, 220] });
    L.push(far);

    const mid = layer(0.45, W + 260), g2 = mid.g;
    const r2 = paintHill(g2, mid.w, -500, 620, 590, 150, 11, { pal: [[58, 104, 62], [100, 150, 80], [170, 202, 116]], haze: [180, 204, 190], col: [96, 142, 80], fog: 0.2 }, R);
    paintTreeDots(g2, (x, y) => y > r2(x) + 6, 0, 440, 600, 150, 120, [[40, 80, 56], [76, 124, 76], [140, 182, 108]], R, 1.3);
    const cherry = { bark: [74, 50, 48], barkLit: [150, 112, 98], leaf: [[196, 106, 146], [236, 166, 192], [255, 226, 236]], light: [-0.6, -0.8], dots: [[255, 252, 252], 60] };
    [[60, 0.95], [300, 0.75], [470, 0.55]].forEach(([x, s]) => paintTree(g2, x, r2(x) + 14, s, cherry, R, { rad: 38, depth: 5 }));
    L.push(mid);

    const gr = layer(1, W + 420), g3 = gr.g;
    paintGround(g3, gr.w, 572, H, [[72, 116, 62], [112, 160, 80], [170, 204, 116]], R, { wave: 4, bump: 4 });
    paintGrass(g3, gr.w, 568, 600, [[70, 116, 62], [116, 164, 82], [190, 214, 128]], R, { scale: 0.6, sparse: 3 });
    paintRoad(g3, gr.w, 600, 632, [[176, 156, 128], [214, 198, 168], [240, 230, 208]], R);
    paintFence(g3, -10, gr.w, 598, 30, [238, 234, 226], R);
    L.push(gr);
    return L;
  },
  init() {
    this.front = makeGrass(31, { w: W + 600, y0: 668, y1: 800, count: 4200, len: [40, 180], wid: [2, 8], lean: 0.15, bands: 5,
      pal: [[30, 70, 44], [84, 138, 66], [184, 212, 116]], flowers: [[250, 182, 202], [255, 255, 255], [250, 214, 90]], flowerRate: 0.012 });
  },
  cam: u => ({ x: lerp(0, 150, easeIO(u)), y: 0, z: lerp(1, 1.035, u) }),
  after: {
    3(c, env) {
      hero(c, env, lerp(230, 510, env.u), 626, 0.66, { season: 0, flowers: 15 });
      liveGrass(c, this.front, env, 1.3);
    },
  },
  top(c, env) {
    birds(c, env.t, 840, 330, 5, 12);
    drift(c, env.t, 'petal', 26, { camX: env.cam.x });
    sunGlow(c, 60, 40, 520, [255, 226, 190], 0.22);
  },
});
