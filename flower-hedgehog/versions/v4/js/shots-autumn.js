// 秋 · 镜头 7：夕阳海岸，大远景
const MAPLE = { bark: [56, 38, 34], barkLit: [190, 120, 80], leaf: [[120, 36, 30], [210, 86, 40], [250, 180, 80]], light: [0.6, -0.6] };
SHOTS.push({
  t0: 30, t1: 33.75, xf: 0, sid: 6, season: 2,
  build(R) {
    const sky = layer(0.05, W + 60), g = sky.g;
    paintSky(g, sky.w, H, [70, 60, 120], [220, 120, 120], [255, 196, 120], R);
    paintStreaks(g, sky.w, 60, 330, 46, [[255, 170, 120], [236, 120, 120], [160, 100, 150], [255, 210, 150]], R, 0.7);
    const cl = { lit: [255, 200, 140], mid: [214, 120, 130], shade: [96, 70, 130], light: [0.5, 0.2] };
    paintTower(g, 420, 400, 520, 260, cl, R);
    paintTower(g, 1160, 380, 360, 200, cl, R);
    glow(g, 880, 405, 90, [255, 236, 190], 0.9);
    const far = layer(0.15, W + 120);
    paintHill(far.g, far.w, -200, 520, 430, 90, 51, { pal: [[90, 64, 110], [130, 90, 130], [200, 130, 140]], haze: [220, 150, 150], col: [126, 86, 126], fog: 0.5, lightDir: 1 }, R);
    const r = paintHill(far.g, far.w, 1050, 1700, 470, 200, 52, { pal: [[70, 50, 90], [120, 76, 100], [210, 130, 110]], haze: [220, 150, 150], col: [110, 72, 100], fog: 0.2, lightDir: -1 }, R);
    const homes = [];
    for (let i = 0; i < 30; i++) { const x = 1110 + R() * 260; homes.push([x, r(x) + 16 + R() * 80]); }
    homes.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => paintHouse(far.g, x, y, 0.15 + R() * 0.06, R, { roof: [150, 60, 60], wall: [150, 98, 118], lit: R() < 0.5 }));
    paintSea(far.g, far.w, 434, H, [214, 130, 130], [180, 110, 140], R, { x: 880, w: 110, c: [255, 220, 150] });
    const mid = layer(0.45, W + 260);
    const rm = paintHill(mid.g, mid.w, -400, 700, 620, 170, 53, { pal: [[90, 60, 50], [170, 100, 60], [240, 170, 90]], haze: [230, 160, 130], col: [150, 90, 60], fog: 0.15, lightDir: 1 }, R);
    [[70, 0.9], [300, 0.7], [470, 0.5]].forEach(([x, s]) => paintTree(mid.g, x, rm(x) + 14, s, MAPLE, R));
    const gr = layer(1, W + 420);
    paintGround(gr.g, gr.w, 600, H, [[110, 80, 50], [176, 130, 70], [236, 190, 110]], R, { wave: 4 });
    paintGrass(gr.g, gr.w, 598, 628, [[120, 86, 50], [190, 140, 74], [250, 206, 120]], R, { scale: 0.6, sparse: 3 });
    paintRoad(gr.g, gr.w, 628, 660, [[150, 110, 100], [210, 160, 130], [246, 200, 160]], R);
    paintFence(gr.g, -10, gr.w, 626, 30, [176, 116, 128], R);
    return [sky, far, mid, gr];
  },
  init() {
    this.front = makeGrass(81, { w: W + 600, y0: 712, y1: 820, count: 3600, len: [30, 120], wid: [2, 8], lean: 0.2, bands: 5,
      pal: [[70, 46, 50], [170, 120, 70], [255, 214, 130]], flowers: [[255, 236, 200]], flowerRate: 0.01 });
  },
  cam: u => ({ x: lerp(0, 160, easeIO(u)), y: 0, z: lerp(1.0, 1.04, u) }),
  after: { 3(c, env) { const x = lerp(330, 505, env.u); hero(c, env, x, 656, 0.9, Object.assign({ season: 2, flowers: env.t > 32.3 ? 5 : 6 }, react(env.t, 31.5)), LIGHT.sunset); birdTake(c, env, x, 656, 0.9, 6, 31.5, 0.7, 2, 1, LIGHT.sunset); liveGrass(c, this.front, env, 1.3); } },
  top(c, env) {
    glitter(c, 880 - env.cam.x * 0.15, 440, 600, 160, env.t, [255, 230, 170], 160);
    sunGlow(c, 880 - env.cam.x * 0.05, 405, 520, [255, 170, 110], 0.4);
    birds(c, env.t, 600, 230, 7, 16);
    drift(c, env.t, 'leaf', 14, { camX: env.cam.x, vx: -50, vy: 40 });
  },
  post: { vig: 0.45 },
});

// 秋 · 镜头 8：枫林小路跟拍，前景树干掠过
SHOTS.push({
  t0: 37.5, t1: 41.25, xf: 0, sid: 7, season: 2,
  build(R) {
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [236, 196, 140], [250, 220, 160], [255, 236, 190], R);
    const far = layer(0.2, W + 160);
    for (let i = 0; i < 16; i++) paintTree(far.g, R() * far.w, 596, 1 + R() * 0.6, { bark: [180, 130, 110], barkLit: [220, 180, 150], leaf: [[210, 150, 120], [236, 180, 130], [252, 214, 160]], light: [0.6, -0.6] }, R);
    vgrad(far.g, 0, 0, far.w, H, [[0, [250, 220, 170], 0.25], [1, [250, 220, 170], 0.45]]);
    const hz = [250, 214, 156];
    vgrad(far.g, 0, 575, far.w, H - 575, [[0, hz, 0], [0.2, [236, 178, 112], 1], [1, [220, 150, 84], 1]]);
    const mid = layer(0.6, W + 300);
    paintGround(mid.g, mid.w, 596, H, [[150, 76, 44], [216, 130, 64], [248, 190, 104]], R, { wave: 3 });
    for (let i = 0; i < 9; i++) paintTree(mid.g, 60 + i * 180 + R() * 60, 618, 1.4 + R() * 0.5, MAPLE, R);
    const gr = layer(1, W + 420), g = gr.g;
    paintGround(g, gr.w, 610, H, [[120, 60, 40], [200, 110, 50], [246, 180, 90]], R, { wave: 3 });
    paintRoad(g, gr.w, 640, 690, [[150, 100, 70], [200, 150, 100], [236, 196, 140]], R);
    for (let i = 0; i < 2600; i++) { // 满地落叶
      const x = R() * gr.w, y = 612 + R() * 108;
      dab(g, x, y, 3 + R() * 3, 1.6 + R(), R() * 3, jitter([[200, 70, 40], [236, 150, 50], [170, 50, 36], [250, 200, 90]][i % 4], R, 20), 0.85);
    }
    resetT(g);
    const fg = layer(1.7, W + 520);
    [[260, 90], [1150, 60], [1700, 110]].forEach(([x, w]) => { // 三棵粗细不一、微微倾斜的前景树
      const lean = (R() - 0.5) * 80;
      taper(fg.g, x, H + 20, x + lean, -40, w, w * 0.7, [44, 28, 26], 1, (R() - 0.5) * 40);
      taper(fg.g, x - w * 0.25, H + 20, x + lean - w * 0.2, -40, w * 0.18, w * 0.1, [130, 76, 50], 0.5);
      for (let k = 0; k < 3; k++) { const by = 60 + k * 130 + R() * 60, sd = R() < 0.5 ? -1 : 1, L = 70 + R() * 130, bx = x + lean * (1 - by / 740); taper(fg.g, bx, by, bx + sd * L, by - 40 - R() * 90, w * 0.2, w * 0.05, [44, 28, 26], 1, (R() - 0.5) * 50); }
    });
    blurLayer(fg.c, 6);
    return [sky, far, mid, gr, fg];
  },
  cam: u => ({ x: lerp(0, 210, u), y: 0, z: 1.02 }),
  after: { 3(c, env) { customer(c, env, lerp(800, 1030, env.u), 678, 0.64, 1, 2, LIGHT.maple); hero(c, env, lerp(360, 605, env.u), 686, 1.05, { season: 2, flowers: 4 }, LIGHT.maple); } },
  top(c, env) {
    rays(c, 1100, -60, env.t, [255, 220, 150], 0.12, 7, 0.9, 2.1);
    drift(c, env.t, 'leaf', 46, { camX: env.cam.x, vx: -40, vy: 55 });
  },
});
