// 冬 · 镜头 9：暮色雪原，远景，身后留下一道车辙
const NIGHT = { tint: [60, 70, 130], tintK: 0.28 };
SHOTS.push({
  t0: 43.125, t1: 46.875, xf: 0, sid: 8, season: 3,
  build(R) {
    const sky = layer(0.05, W + 60), g = sky.g;
    paintSky(g, sky.w, H, [40, 52, 100], [120, 120, 170], [236, 180, 180], R);
    glow(g, 900, 480, 520, [255, 190, 170], 0.45);
    paintStreaks(g, sky.w, 260, 430, 34, [[250, 196, 190], [190, 160, 200], [255, 220, 210]], R, 0.55);
    for (let i = 0; i < 120; i++) dab(g, R() * sky.w, R() * 300, 1, 1, 0, [255, 250, 236], 0.4 + R() * 0.5);
    resetT(g);
    const far = layer(0.15, W + 120);
paintPeaks(far.g, far.w, 520, { peaks: [[150, 150, 0.55], [420, 110, 0.6], [760, 235, 0.62], [1010, 170, 0.58], [1300, 130, 0.55]], seed: 61, maxH: 300, dir: 1, lit: [255, 214, 208], shade: [112, 116, 178], haze: [176, 164, 200] }, R);
    const mid = layer(0.45, W + 260);
    const rr = x => 566 + Math.sin(x * 0.004) * 10;
    vgrad(mid.g, 0, 545, mid.w, H - 545, [[0, [190, 188, 222], 0], [0.12, [190, 190, 226], 1], [1, [176, 180, 222], 1]]);
    for (let i = 0; i < 60; i++) { const x = R() * mid.w; paintPine(mid.g, x, rr(x) + R() * 20, 0.35 + R() * 0.35, R, { dark: [30, 44, 64], mid: [50, 70, 90] }); }
    paintHouse(mid.g, 1080, 578, 0.34, R, { snow: true, lit: true, wall: [150, 124, 130], roof: [84, 56, 72] }); glow(mid.g, 1080, 562, 90, [255, 200, 120], 0.4); // 远处亮灯的家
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
      const hx = lerp(330, 480, env.u);
      withCam(c, env.cam, 1, () => { // 车辙与脚印
        c.strokeStyle = 'rgba(110,116,170,0.6)'; c.lineWidth = 3;
        [636, 648].forEach(y => { c.beginPath(); c.moveTo(-200, y); c.lineTo(hx + 0.74 * 130, y); c.stroke(); });
        c.fillStyle = 'rgba(110,116,170,0.5)';
        for (let x = hx - 10; x > -200; x -= 16) { c.beginPath(); c.ellipse(x, 644 + ((x / 16) % 2 ? 3 : -3), 4, 2, 0, 0, 6.3); c.fill(); }
      });
      const n = env.t > 45.325 ? 1 : 2; hero(c, env, hx, 648, 0.74, Object.assign({ season: 3, flowers: n }, react(env.t, 44.525)), LIGHT.snow); birdTake(c, env, hx, 648, 0.74, 2, 44.525, 0.6, 3, 1, LIGHT.snow, [1098, 548]);
    },
  },
  top(c, env) { drift(c, env.t, 'snow', 120, { camX: env.cam.x, vx: -14, vy: 46 }); },
  post: { vig: 0.45 },
});

// 冬 · 镜头 10：雪夜小屋，窗里亮着灯
SHOTS.push({
  t0: 51.5625, t1: 54.375, xf: 0, sid: 9, season: 3,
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
      const T = env.t - 51.5625, st = clamp(T / 2.2), open = ease((T - 1.55) / 0.4), dx = 848, dy = 500, dw = 76, dh = 142; // 门高与人物的比例和下一镜一致
      withCam(c, env.cam, 1, () => {
        c.fillStyle = 'rgb(78,52,46)'; c.fillRect(816, 474, 9, 166);
        c.fillStyle = 'rgb(70,46,40)'; c.fillRect(dx - 7, dy - 8, dw + 14, dh + 8); // 门框
        c.fillStyle = 'rgb(112,74,54)'; c.fillRect(dx, dy, dw, dh); c.fillStyle = 'rgba(60,38,32,0.8)'; for (let k = 1; k < 4; k++) c.fillRect(dx + k * 19, dy, 1.6, dh);
        if (open > 0) {
          const gr = c.createLinearGradient(dx + 40, dy + dh, dx - 260, 720); gr.addColorStop(0, `rgba(255,204,124,${0.7 * open})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
          c.fillStyle = gr; c.beginPath(); c.moveTo(dx, dy + dh); c.lineTo(dx + dw * open, dy + dh); c.lineTo(dx + 30 * open, 720); c.lineTo(dx - 330 * open, 720); c.fill();
          c.save(); c.beginPath(); c.rect(dx, dy, dw * open, dh); c.clip();
          vgrad(c, dx, dy, dw, dh, [[0, [255, 224, 152]], [1, [255, 178, 100]]]);
          for (let k = 0; k < 16; k++) { const an = k * 0.39; taper(c, dx + 36 + Math.cos(an) * 12, dy + 38 + Math.sin(an) * 12, dx + 36 + Math.cos(an + 0.5) * 13, dy + 38 + Math.sin(an + 0.5) * 13, 2.4, 0.6, [88, 118, 66]); }
          [0, 1, 2, 3].forEach((sn, k) => { const an = -1.57 + k * 1.5708; bloom(c, dx + 36 + Math.cos(an) * 12, dy + 38 + Math.sin(an) * 12, 5, sn, rng(sn === 0 ? 998 : 935), q => q, an + 1.57); });
          c.fillStyle = 'rgb(150,88,56)'; c.fillRect(dx + 48, dy + 72, 26, 3); c.fillRect(dx + 51, dy + 74, 3, 62); c.fillRect(dx + 69, dy + 74, 3, 62); c.fillStyle = 'rgb(96,120,130)'; c.fillRect(dx + 57, dy + 63, 8, 9);
          c.restore();
          c.fillStyle = 'rgb(96,62,46)'; c.beginPath(); c.moveTo(dx + dw, dy); c.lineTo(dx + dw + 32 * open, dy - 7 * open); c.lineTo(dx + dw + 32 * open, dy + dh + 12 * open); c.lineTo(dx + dw, dy + dh); c.fill(); // 门板，门轴在右
          if (open > 0.3) { const step = ease((T - 1.95) / 0.7); c.save(); c.translate(dx + lerp(34, 14, step), dy + dh + 4); c.scale(-1, 1); c.globalAlpha = 1; drawHero(c, 0, 0, 0.5, { t: env.t, walk: step > 0.02 && step < 0.98 ? 1 : 0, dist: step * 40, cart: false, look: 'kid', smile: 1, gaze: [0.7, -0.5], head: -0.12 }); c.restore(); }
          glow(c, dx + dw / 2, dy + dh / 2, 190, [255, 200, 120], 0.4 * open);
        }
        c.fillStyle = 'rgb(246,248,255)'; c.beginPath(); c.roundRect(dx - 13, dy - 13, dw + 26, 7, 3.5); c.fill();
        const fpx = lerp(672, 786, st); c.fillStyle = 'rgba(48,58,116,0.5)'; for (let k = 0, q = 560; q < fpx - 6; q += 17, k++) { c.beginPath(); c.ellipse(q, 688 + (k % 2 ? 3 : -2), 4.5, 1.8, 0, 0, 6.3); c.fill(); } c.strokeStyle = 'rgba(48,58,116,0.4)'; c.lineWidth = 2.5; [672, 680].forEach(y => { c.beginPath(); c.moveTo(-200, y); c.lineTo(660, y); c.stroke(); }); // 脚印和车辙
        c.fillStyle = 'rgba(20,26,70,0.35)'; c.beginPath(); c.ellipse(650, 677, 70, 6, 0, 0, 6.3); c.fill();
        drawBird(c, dx + 66, dy - 20, 0.5, { t: env.t, flip: true });
      });
      const L = Object.assign({}, LIGHT.night, { rim: 1.3, rimK: 0.4 + 0.6 * open });
      litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(518, 677); g.scale(0.74, 0.74); drawCart(g, { t: env.t, season: 3, flowers: 0, dist: 0, rest: true }, q => q, rng(2024)); }, L); // 车停在屋前
      hero(c, env, lerp(672, 786, st), 688, 0.74, { season: 3, cart: false, hold: 3, hand: [50, -44], walk: T < 2.2 ? 1 : 0, head: -0.06 * open, smile: 0.3 + open * 0.7, gaze: [open, -0.2] }, L);
    },
  },
  top(c, env) { drift(c, env.t, 'snow', 100, { camX: env.cam.x, vx: -10, vy: 36 }); },
  post: { vig: 0.42 },
});
