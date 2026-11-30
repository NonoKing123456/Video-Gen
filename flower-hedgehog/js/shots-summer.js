// 夏 · 镜头 4：积雨云下的海岸，大远景
const GREEN = { bark: [70, 52, 40], barkLit: [150, 120, 90], leaf: [[30, 70, 50], [68, 122, 66], [168, 204, 110]], light: [-0.6, -0.8] };
SHOTS.push({
  t0: 15.5, t1: 22, xf: 1.2, season: 1,
  build(R) {
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [44, 110, 192], [140, 190, 228], [226, 238, 238], R);
    const cl = { lit: [255, 252, 244], mid: [226, 230, 238], shade: [116, 134, 190], light: [0.5, -0.85] };
    paintTower(sky.g, 640, 450, 860, 400, cl, R);
    paintTower(sky.g, 1180, 430, 300, 150, cl, R);
    paintTower(sky.g, 90, 440, 240, 110, cl, R);
    const far = layer(0.15, W + 120);
    paintHill(far.g, far.w, -200, 420, 470, 80, 21, { pal: [[100, 136, 150], [136, 168, 178], [186, 206, 210]], haze: [196, 214, 222], col: [140, 170, 180], fog: 0.5 }, R);
    paintHill(far.g, far.w, 980, 1500, 470, 60, 22, { pal: [[100, 136, 150], [136, 168, 178], [186, 206, 210]], haze: [196, 214, 222], col: [140, 170, 180], fog: 0.5 }, R);
    paintSea(far.g, far.w, 466, H, [60, 150, 176], [100, 188, 196], R, { x: 760, w: 120, c: [255, 250, 230] });
    const mid = layer(0.45, W + 260);
    const r = paintHill(mid.g, mid.w, 760, 1900, 640, 210, 23, { pal: [[48, 100, 56], [96, 152, 74], [178, 210, 112]], haze: [190, 210, 200], col: [90, 144, 72], fog: 0.15 }, R);
    paintTreeDots(mid.g, (x, y) => y > r(x) + 6, 760, 420, 900, 220, 220, [[30, 74, 50], [66, 120, 66], [140, 186, 100]], R, 1.4);
    const homes = [];
    for (let i = 0; i < 26; i++) { const x = 900 + R() * 320; homes.push([x, r(x) + 20 + R() * 70]); }
    homes.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => paintHouse(mid.g, x, y, 0.2 + R() * 0.08, R,
      { roof: [[204, 90, 60], [220, 130, 70]][Math.floor(R() * 2)], wall: [246, 240, 226] }));
    const rl = paintHill(mid.g, mid.w, -300, 420, 640, 110, 24, { pal: [[48, 100, 56], [96, 152, 74], [178, 210, 112]], haze: [190, 210, 200], col: [90, 144, 72], fog: 0.15 }, R);
    paintTree(mid.g, 150, rl(150) + 12, 0.8, GREEN, R);
    const gr = layer(1, W + 420);
    paintGround(gr.g, gr.w, 600, H, [[74, 120, 56], [118, 166, 76], [184, 210, 112]], R, { wave: 4 });
    paintGrass(gr.g, gr.w, 598, 628, [[70, 116, 56], [120, 168, 78], [196, 218, 120]], R, { scale: 0.6, sparse: 3 });
    paintRoad(gr.g, gr.w, 628, 660, [[184, 164, 130], [222, 206, 174], [244, 236, 214]], R);
    paintFence(gr.g, -10, gr.w, 626, 30, [240, 236, 228], R);
    return [sky, far, mid, gr];
  },
  init() {
    this.front = makeGrass(61, { w: W + 600, y0: 690, y1: 810, count: 4200, len: [40, 180], wid: [2, 8], lean: 0.2, bands: 5,
      pal: [[40, 84, 40], [104, 150, 60], [214, 220, 120]], flowers: [[246, 196, 50], [255, 255, 255], [250, 150, 60]], flowerRate: 0.02 });
  },
  cam: u => ({ x: lerp(0, 160, easeIO(u)), y: 0, z: lerp(1.0, 1.04, u) }),
  after: { 3(c, env) { hero(c, env, lerp(260, 680, env.u), 652, 0.7, { season: 1, light: [0.5, -0.85] }); liveGrass(c, this.front, env, 1.3); } },
  top(c, env) {
    birds(c, env.t, 300, 200, 6, 18);
    glitter(c, 760 - env.cam.x * 0.15, 470, 600, 220, env.t, [255, 252, 230], 120);
    sunGlow(c, 1150, 40, 640, [255, 244, 210], 0.22);
  },
});

// 夏 · 镜头 5：荷塘石拱桥，倒影成圆
SHOTS.push({
  t0: 22, t1: 27, xf: 0.6, season: 1,
  build(R) {
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [70, 136, 200], [168, 206, 226], [236, 238, 226], R);
    paintTower(sky.g, 1000, 360, 500, 220, { lit: [255, 252, 244], mid: [228, 232, 238], shade: [126, 140, 190], light: [0.5, -0.85] }, R);
    const far = layer(0.25, W + 140);
    paintHill(far.g, far.w, -200, 1600, 520, 110, 31, { pal: [[80, 120, 110], [120, 158, 130], [182, 206, 170]], haze: [200, 216, 214], col: [120, 156, 130], fog: 0.45 }, R);
    const p = layer(1, W + 200), g = p.g;
    vgrad(g, 0, 470, p.w, 100, [[0, [90, 136, 70], 0], [0.5, [90, 136, 70], 1], [1, [80, 126, 64], 1]]);
    paintGrass(g, p.w, 520, 562, [[50, 96, 52], [100, 150, 72], [180, 208, 116]], R, { scale: 0.7, sparse: 3 });
    [[120, 1.0], [300, 0.7], [1080, 1.15], [1250, 0.8]].forEach(([x, s]) => paintTree(g, x, 560, s, GREEN, R, { crown: 85 }));
    const deck = paintBridge(g, 660, 560, 560, 78, R, { thick: 20, liveRail: true });
    paintWater(g, p.w, 562, H, [70, 130, 140], R);
    for (let i = 0; i < 34; i++) {
      const y = 600 + Math.pow(R(), 0.8) * 130, x = R() * p.w;
      if (Math.abs(x - 660) < 200 && y < 640) continue;
      paintLotus(g, x, y, 0.5 + (y - 600) / 130 * 0.9, R, R() < 0.3);
    }
    this.deck = deck;
    return [sky, far, p];
  },
  cam: u => ({ x: lerp(-20, 160, u), y: 70, z: lerp(1.32, 1.38, u) }),
  // 整条路线的地面高度：左岸 → 引坡 → 拱桥面 → 引坡 → 右岸（桥 x0=380, 跨度 560）
  pathY(x) {
    const x0 = 380, x1 = 940, bank = 555;
    if (x <= x0 - 30 || x >= x1 + 30) return bank;
    if (x < x0) return lerp(bank, this.deck(0), (x - (x0 - 30)) / 30);
    if (x > x1) return lerp(this.deck(1), bank, (x - x1) / 30);
    return this.deck((x - x0) / 560);
  },
  after: {
    2(c, env) {
      const s = 0.62, hx = lerp(120, 1000, env.u);
      // 刺猬脚下和前车轮各取一个触地点，整组人车沿两点连线倾斜
      const hy = this.pathY(hx), fx = hx + 212 * s, ang = Math.atan2(this.pathY(fx) - hy, fx - hx);
      const st = { t: env.t, walk: 1, phase: hx * 0.09 / s, dist: hx / s, cart: true, season: 1, lean: -ang * 0.5 };
      // 人车 + 挡在前面的桥栏杆
      const pose = g => { g.save(); g.translate(hx, hy); g.rotate(ang); drawHero(g, 0, 0, s, st); g.restore(); this.deck.rail(g); };
      // 水中倒影：先画到缓冲层，再半透明叠上（drawHero 内部会重置透明度）
      if (!this.refl) this.refl = mkCanvas(W, H);
      const rg = this.refl.getContext('2d'); rg.clearRect(0, 0, W, H);
      withCam(rg, env.cam, 1, () => { rg.translate(0, 562 * 2); rg.scale(1, -1); pose(rg); });
      c.save(); c.globalAlpha = 0.32; c.filter = 'blur(1px)'; c.drawImage(this.refl, 0, 0); c.restore();
      withCam(c, env.cam, 1, () => pose(c));
    },
  },
  top(c, env) {
    glitter(c, 640 - env.cam.x, 600, 720, 900, env.t, [255, 255, 236], 90);
    drift(c, env.t, 'seed', 30, { camX: env.cam.x, vx: 12, vy: -10 });
  },
});

// 夏 · 镜头 6：黄昏，大树下歇脚，萤火虫出来了
SHOTS.push({
  t0: 27, t1: 31, xf: 0.8, season: 1,
  build(R) {
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [92, 104, 168], [236, 160, 132], [255, 214, 150], R);
    paintStreaks(sky.g, sky.w, 160, 330, 30, [[255, 196, 150], [246, 150, 140], [190, 130, 160]], R, 0.6);
    const far = layer(0.2, W + 120);
    paintHill(far.g, far.w, -300, 1700, 560, 120, 41, { pal: [[110, 90, 120], [160, 120, 130], [220, 170, 150]], haze: [240, 190, 160], col: [150, 116, 130], fog: 0.5, lightDir: 1 }, R);
    const p = layer(1, W + 160), g = p.g;
    paintGround(g, p.w, 600, H, [[70, 86, 50], [130, 140, 70], [220, 190, 110]], R, { wave: 14 });
    paintTree(g, 430, 640, 2.6, { bark: [44, 32, 30], barkLit: [200, 130, 80], leaf: [[22, 30, 36], [50, 64, 52], [226, 160, 90]], light: [0.85, -0.45] }, R, { crown: 100, clumps: 22 });
    return [sky, far, p];
  },
  init() {
    this.front = makeGrass(71, { w: W + 400, y0: 672, y1: 810, count: 3600, len: [40, 170], wid: [2, 8], lean: -0.1, bands: 5,
      pal: [[40, 50, 36], [110, 110, 56], [250, 210, 120]] });
  },
  cam: u => ({ x: lerp(30, 0, u), y: 0, z: lerp(1.02, 1.08, easeIO(u)) }),
  after: { 2(c, env) { hero(c, env, 700, 650, 1.2, { season: 1, walk: 0, sit: true, light: [0.8, -0.5] }); liveGrass(c, this.front, env, 1.2, { wind: 0.6 }); } },
  top(c, env) {
    sunGlow(c, 1180, 470, 700, [255, 190, 120], 0.35);
    drift(c, env.t, 'firefly', 26, { camX: env.cam.x, vx: 8, vy: -6 });
  },
  post: { vig: 0.5 },
});
