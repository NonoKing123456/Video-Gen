// 夏 · 镜头 4：积雨云下的海岸，大远景
const GREEN = { bark: [70, 52, 40], barkLit: [150, 120, 90], leaf: [[30, 70, 50], [68, 122, 66], [168, 204, 110]], light: [-0.6, -0.8] };
SHOTS.push({
  t0: 15, t1: 18.75, xf: 0, sid: 3, season: 1,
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
    this.front = makeGrass(61, { w: W + 600, y0: 704, y1: 820, count: 4200, len: [40, 180], wid: [2, 8], lean: 0.2, bands: 5,
      pal: [[40, 84, 40], [104, 150, 60], [214, 220, 120]], flowers: [[246, 196, 50], [255, 255, 255], [250, 150, 60]], flowerRate: 0.02 });
  },
  cam: u => ({ x: lerp(0, 160, easeIO(u)), y: 0, z: lerp(1.0, 1.04, u) }),
  after: { 3(c, env) { const x = lerp(300, 470, env.u), n = env.t > 17.4 ? 11 : 12; hero(c, env, x, 654, 0.78, Object.assign({ season: 1, flowers: n }, react(env.t, 16.6))); birdTake(c, env, x, 654, 0.78, 12, 16.6, 0.62, 1); liveGrass(c, this.front, env, 1.3); } },
  top(c, env) {
    birds(c, env.t, 300, 200, 6, 18);
    glitter(c, 760 - env.cam.x * 0.15, 470, 600, 220, env.t, [255, 252, 230], 120);
    sunGlow(c, 1150, 40, 640, [255, 244, 210], 0.22);
  },
});

// 夏 · 镜头 5：荷塘石拱桥，倒影成圆
SHOTS.push({
  t0: 22.5, t1: 26.25, xf: 0, sid: 4, season: 1,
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
    { // 溪水从远处穿过桥洞流进荷塘
      g.fillStyle = 'rgb(104,160,172)'; g.beginPath(); g.moveTo(520, 566); g.bezierCurveTo(600, 540, 618, 520, 640, 484); g.lineTo(676, 484); g.bezierCurveTo(704, 520, 726, 540, 806, 566); g.fill();
      for (let i = 0; i < 900; i++) { const d = Math.sqrt(R()), y = 486 + d * d * 78, hw = 16 + d * d * 124; dab(g, 660 + (R() - 0.5) * 2 * hw, y, 4 + d * 12, 0.7 + d * 1.4, 0, jitter(R() < 0.5 ? [190, 220, 224] : [70, 130, 146], R, 12), 0.5); }
      for (let i = 0; i < 260; i++) { const d = Math.sqrt(R()), y = 486 + d * d * 78, hw = 18 + d * d * 130, sd = R() < 0.5 ? -1 : 1, x = 660 + sd * (hw + R() * 8); taper(g, x, y + 4, x + sd * (R() * 8 - 2), y - 6 - d * 18, 2 + d * 2, 0.3, jitter([70, 118, 60], R, 40)); } resetT(g);
    }
    const deck = paintBridge(g, 660, 560, 560, 78, R, { thick: 20, liveRail: true });
    paintWater(g, p.w, 562, H, [70, 130, 140], R);
    const lo = layer(1, W + 200);
    for (let i = 0; i < 34; i++) {
      const y = 600 + Math.pow(R(), 0.8) * 130, x = R() * p.w;
      if (Math.abs(x - 660) < 200 && y < 640) continue;
      paintLotus(lo.g, x, y, 0.5 + (y - 600) / 130 * 0.9, R, R() < 0.3);
    }
    this.deck = deck;
    return [sky, far, p, lo];
  },
  cam: u => ({ x: lerp(-30, 30, u), y: 78, z: lerp(1.3, 1.36, u) }),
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
      const s = 0.92, hx = lerp(455, 675, env.u), hy = this.pathY(hx), Y = u => (this.pathY(hx + u * s) - hy) / s;
      const yr = Y(130), yf = Y(212), sl = (this.pathY(hx + 12) - this.pathY(hx - 12)) / 24; // 两个车轮各自贴住桥面，刺猬保持直立
      const st = { t: env.t, walk: 1, dist: hx / s, cart: true, season: 1, flowers: 11, slope: sl, cartA: Math.atan2(yf - yr, 82), cartY: (yr + yf) / 2, lean: 0.17 - sl * 0.35, smile: 0.3 };
      if (!this.refl) this.refl = hiCanvas(W, H);
      const rg = this.refl.getContext('2d'); rg.clearRect(0, 0, W, H);
      withCam(rg, env.cam, 1, () => { rg.translate(0, 562 * 2); rg.scale(1, -1); rg.save(); drawHero(rg, hx, hy, s, st); rg.restore(); this.deck.rail(rg); });
      c.save(); c.globalAlpha = 0.34;
      for (let y = 0; y < H; y += 4) c.drawImage(this.refl, 0, y * Q, W * Q, 4 * Q, Math.sin(y * 0.16 + env.t * 2.4) * (y - 500) * 0.02, y, W, 4); // 水波把倒影切碎
      c.restore();
      litSprite(c, g => { applyCam(g, env.cam, 1); drawHero(g, hx, hy, s, st); }, Object.assign({}, DAY, { dir: [0.5, -0.85] }));
      withCam(c, env.cam, 1, () => this.deck.rail(c));
    },
  },
  top(c, env) {
    glitter(c, 640 - env.cam.x, 600, 720, 900, env.t, [255, 255, 236], 90);
    drift(c, env.t, 'seed', 9, { camX: env.cam.x, vx: 12, vy: -10 });
  },
});

// 夏 · 镜头 6：黄昏，大树下歇脚，萤火虫出来了
SHOTS.push({
  t0: 26.25, t1: 30, xf: 0, sid: 5, season: 1,
  build(R) {
    const sky = layer(0.05, W + 60);
    paintSky(sky.g, sky.w, H, [92, 104, 168], [236, 160, 132], [255, 214, 150], R);
    paintStreaks(sky.g, sky.w, 160, 330, 30, [[255, 196, 150], [246, 150, 140], [190, 130, 160]], R, 0.6);
    glow(sky.g, 1130, 500, 320, [255, 150, 84], 0.75); sky.g.fillStyle = 'rgb(255,206,134)'; sky.g.beginPath(); sky.g.arc(1130, 486, 44, 0, 6.3); sky.g.fill();
    const far = layer(0.2, W + 120);
    paintHill(far.g, far.w, -300, 1700, 560, 120, 41, { pal: [[110, 90, 120], [160, 120, 130], [220, 170, 150]], haze: [240, 190, 160], col: [150, 116, 130], fog: 0.5, lightDir: 1 }, R);
    const p = layer(1, W + 160), g = p.g;
    paintGround(g, p.w, 600, H, [[70, 86, 50], [130, 140, 70], [220, 190, 110]], R, { wave: 14 });
    paintTree(g, 430, 640, 2.6, { bark: [44, 32, 30], barkLit: [200, 130, 80], leaf: [[22, 30, 36], [50, 64, 52], [226, 160, 90]], light: [0.85, -0.45] }, R, { crown: 100, clumps: 22 });
    return [sky, far, p];
  },
  init() {
    this.front = makeGrass(71, { w: W + 400, y0: 690, y1: 820, count: 3600, len: [30, 120], wid: [2, 8], lean: -0.1, bands: 5,
      pal: [[40, 50, 36], [110, 110, 56], [250, 210, 120]] });
  },
  cam: u => ({ x: lerp(30, 20, u), y: lerp(36, 34, u), z: lerp(1.1, 1.17, easeIO(u)) }),
  after: { 2(c, env) { // 坐下，叹一口气，抬头看萤火虫
    const T = env.t - 26.25, sigh = ease((T - 0.3) / 0.6) * (1 - ease((T - 1.3) / 0.5)), up = ease((T - 1.7) / 0.6);
    const cst = { t: env.t, season: 1, flowers: 10, dist: 0, cart: true };
    withCam(c, env.cam, 1, () => { c.fillStyle = 'rgba(30,20,50,0.35)'; c.beginPath(); c.ellipse(860, 663, 120, 9, 0, 0, 6.3); c.fill(); });
    litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(660, 662); g.scale(1.2, 1.2); g.translate(104, 0); g.rotate(-0.0); g.translate(-104, 0); drawCart(g, Object.assign({ rest: true }, cst), q => q, rng(2024)); }, Object.assign({ box: [860, 590, 150] }, LIGHT.dusk));
    customer(c, env, 905 + T * 46, 664, 0.8, 1, 1, LIGHT.dusk);
    hero(c, env, 566, 668, 1.35, { season: 1, walk: 0, dist: 0, sit: 1, cart: false, breath: 1 + sigh * 3, head: sigh * 0.28 - up * 0.3, lid: 0.2 + sigh * 0.7 - up * 0.15, gaze: [0.6 * up, -up], smile: up, lean: -0.06 + sigh * 0.12 }, LIGHT.dusk);
    liveGrass(c, this.front, env, 1.2, { wind: 0.6 }); } },
  top(c, env) {
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1160, 470, 520, [255, 150, 90], 0.22); c.restore();
    drift(c, env.t, 'firefly', 26, { camX: env.cam.x, vx: 8, vy: -6 });
  },
  post: { vig: 0.5 },
});
