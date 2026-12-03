// 冬 · 镜头 9：暮色雪原，远景，身后留下一道车辙
const NIGHT = { tint: [60, 70, 130], tintK: 0.28 };
SHOTS.push({
  t0: 44, t1: 50.5, xf: 1.2, season: 3,
  build(R) {
    const sky = layer(0.05, W + 60), g = sky.g;
    paintSky(g, sky.w, H, [40, 52, 100], [120, 120, 170], [236, 180, 180], R);
    glow(g, 900, 480, 520, [255, 190, 170], 0.45);
    paintStreaks(g, sky.w, 260, 430, 34, [[250, 196, 190], [190, 160, 200], [255, 220, 210]], R, 0.55);
    for (let i = 0; i < 120; i++) dab(g, R() * sky.w, R() * 300, 1, 1, 0, [255, 250, 236], 0.4 + R() * 0.5);
    resetT(g);
    const far = layer(0.15, W + 120);
    paintRange(far.g, far.w, H, { base: 500, amp: 190, freq: 0.004, seed: 61, pal: [[90, 96, 140], [150, 150, 190], [236, 220, 230]], haze: [200, 180, 200], col: [130, 130, 170], fog: 0.5, lightDir: 1, snow: 110, mist: 0.45, snowPal: [[130, 136, 196], [210, 206, 236], [255, 226, 226]] }, R);
    const mid = layer(0.45, W + 260);
    const rr = x => 560 + Math.sin(x * 0.004) * 10;
    for (let i = 0; i < 60; i++) { const x = R() * mid.w; paintPine(mid.g, x, rr(x) + R() * 20, 0.35 + R() * 0.35, R, { dark: [30, 44, 64], mid: [50, 70, 90] }); }
    const gr = layer(1, W + 420);
    paintSnowField(gr.g, gr.w, 588, [[118, 128, 188], [196, 202, 234], [255, 240, 240]], R, { lightDir: 1 });
    for (let x = -10; x < gr.w; x += 52) { // 半埋在雪里的旧栅栏
      const h = 18 + R() * 8;
      taper(gr.g, x, 612, x + (R() - 0.5) * 4, 612 - h, 5, 4, [86, 70, 70], 0.9);
      dab(gr.g, x, 612 - h - 1, 5, 2.5, 0, [250, 246, 250], 0.95); resetT(gr.g);
    }
    taper(gr.g, -10, 600, gr.w, 600, 3, 3, [86, 70, 70], 0.7);
    [[120, 0.9], [1340, 1.1]].forEach(([x, s2]) => paintTree(gr.g, x, 600, s2, { bark: [70, 56, 66], barkLit: [200, 160, 170], snow: true }, R, { depth: 5 }));
    return [sky, far, mid, gr];
  },
  cam: u => ({ x: lerp(0, 150, easeIO(u)), y: 0, z: lerp(1.0, 1.04, u) }),
  after: {
    3(c, env) {
      const hx = lerp(200, 640, env.u);
      withCam(c, env.cam, 1, () => { // 车辙与脚印
        c.strokeStyle = 'rgba(110,116,170,0.6)'; c.lineWidth = 3;
        [636, 648].forEach(y => { c.beginPath(); c.moveTo(-200, y); c.lineTo(hx + 0.55 * 130, y); c.stroke(); });
        c.fillStyle = 'rgba(110,116,170,0.5)';
        for (let x = hx - 10; x > -200; x -= 16) { c.beginPath(); c.ellipse(x, 644 + ((x / 16) % 2 ? 3 : -3), 4, 2, 0, 0, 6.3); c.fill(); }
      });
      hero(c, env, hx, 646, 0.55, Object.assign({ season: 3, light: [-0.6, -0.4] }, NIGHT));
    },
  },
  top(c, env) { drift(c, env.t, 'snow', 120, { camX: env.cam.x, vx: -14, vy: 46 }); },
  post: { vig: 0.45 },
});

// 冬 · 镜头 10：雪夜小屋，窗里亮着灯
SHOTS.push({
  t0: 50.5, t1: 56, xf: 0.8, season: 3,
  build(R) {
    const sky = layer(0.05, W + 60), g = sky.g;
    paintSky(g, sky.w, H, [20, 28, 64], [44, 58, 104], [100, 110, 160], R);
    for (let i = 0; i < 200; i++) dab(g, R() * sky.w, R() * 420, 1, 1, 0, [255, 250, 236], 0.3 + R() * 0.6);
    resetT(g);
    glow(g, 260, 140, 160, [220, 230, 255], 0.35);
    g.fillStyle = 'rgb(246,244,230)'; g.beginPath(); g.arc(260, 140, 34, 0, 6.3); g.fill();
    const mid = layer(0.4, W + 200);
    for (let i = 0; i < 40; i++) { const x = R() * mid.w; paintPine(mid.g, x, 560 + R() * 30, 0.6 + R() * 0.5, R, { dark: [18, 28, 44], mid: [34, 50, 70] }); }
    const gr = layer(1, W + 260), g3 = gr.g;
    paintSnowField(g3, gr.w, 582, [[46, 56, 104], [96, 108, 164], [176, 184, 222]], R, { lightDir: -1 });
    [[1180, 1.2], [700, 0.9]].forEach(([x, s]) => paintPine(g3, x, 600, s, R, { dark: [20, 32, 46], mid: [36, 54, 72] }));
    this.house = paintHouse(g3, 940, 640, 2.7, R, { snow: true, lit: true, wall: [120, 100, 110], roof: [70, 40, 50] });
    return [sky, mid, gr];
  },
  cam: u => ({ x: lerp(0, 90, u), y: 0, z: lerp(1.0, 1.08, easeIO(u)) }),
  after: {
    2(c, env) {
      withCam(c, env.cam, 1, () => {
        const pulse = 0.85 + 0.15 * Math.sin(env.t * 3);
        this.house.windows.forEach(([x, y]) => glow(c, x, y, 160, [255, 190, 110], 0.28 * pulse));
        c.save(); c.translate(860, 676); c.scale(2.6, 0.5); glow(c, 0, 0, 90, [255, 186, 110], 0.4 * pulse); c.restore(); // 窗光落在雪地上
        const [cx, cy] = this.house.chimney; // 炊烟
        for (let k = 0; k < 6; k++) {
          const p = (env.t * 0.25 + k / 6) % 1;
          glow(c, cx + p * 50 + Math.sin(p * 5 + k) * 10, cy - p * 160, 20 + p * 40, [200, 206, 230], 0.35 * (1 - p));
        }
      });
      const k = ease(env.u / 0.85);
      hero(c, env, lerp(140, 520, k), 672, 0.8, Object.assign({ season: 3, walk: 1 - ease((env.u - 0.7) / 0.3), light: [0.9, -0.3] }, NIGHT));
    },
  },
  top(c, env) { drift(c, env.t, 'snow', 100, { camX: env.cam.x, vx: -10, vy: 36 }); },
  post: { vig: 0.55 },
});

// 冬 · 镜头 11：窗前特写，暖光落在老刺猬脸上
SHOTS.push({
  t0: 56, t1: 60, xf: 0.6, season: 3,
  build(R) {
    const bg = layer(0.4, W + 120), g = bg.g;
    g.fillStyle = 'rgb(60,46,52)'; g.fillRect(0, 0, bg.w, H);
    for (let i = 0; i < 16; i++) { // 木墙
      const x = i * 90;
      vgrad(g, x, 0, 88, H, [[0, [92, 70, 70]], [1, [60, 46, 56]]]);
      for (let k = 0; k < 40; k++) taper(g, x + R() * 88, R() * H, x + R() * 88, R() * H + 60, 1, 0.5, [50, 36, 40], 0.4);
    }
    // 窗户：暖光、窗格、窗台积雪
    const wx = 640, wy = 120, ww = 480, wh = 360;
    vgrad(g, wx, wy, ww, wh, [[0, [255, 210, 140]], [1, [255, 170, 100]]]);
    glow(g, wx + ww / 2, wy + wh / 2, 420, [255, 190, 110], 0.5);
    g.fillStyle = 'rgb(70,46,40)';
    g.fillRect(wx - 14, wy - 14, ww + 28, 18); g.fillRect(wx - 14, wy + wh - 4, ww + 28, 22);
    g.fillRect(wx - 14, wy, 16, wh); g.fillRect(wx + ww - 2, wy, 16, wh);
    g.fillRect(wx + ww / 2 - 6, wy, 12, wh); g.fillRect(wx, wy + wh / 2 - 6, ww, 12);
    for (let i = 0; i < 300; i++) dab(g, wx - 10 + R() * (ww + 20), wy + wh + 2 - R() * 10, 8 + R() * 8, 3 + R() * 2, 0, jitter([240, 240, 250], R, 8), 0.95);
    resetT(g);
    const fl = layer(1, W + 200);
    vgrad(fl.g, 0, 600, fl.w, H - 600, [[0, [150, 150, 190]], [1, [100, 100, 150]]]);
    return [bg, fl];
  },
  cam: u => ({ x: lerp(0, 30, u), y: 0, z: lerp(1.0, 1.06, easeIO(u)) }),
  after: {
    1(c, env) {
      hero(c, env, 380, 690, 2.4, { season: 3, walk: 0, cart: false, light: [1, -0.2], tint: [255, 180, 120], tintK: 0.12 });
      withCam(c, env.cam, 1, () => { // 呼出的白气
        const p = (env.t * 0.5) % 1;
        glow(c, 380 + 80 * 2.4 + p * 60, 690 - 32 * 2.4 - p * 30, 20 + p * 30, [240, 240, 250], 0.4 * (1 - p));
      });
    },
  },
  top(c, env) { drift(c, env.t, 'snow', 60, { camX: env.cam.x, vx: -6, vy: 30 }); },
  post: { vig: 0.55 },
});
