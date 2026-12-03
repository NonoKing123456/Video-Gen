// 场景小部件：带包络的山丘、海面、栅栏、小路，以及字幕
const SHOTS = [];
const env01 = (x, x0, x1, p = 0.7) => { const u = (x - x0) / (x1 - x0); return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(u * Math.PI), p); };
const layer = (par, w, h = H) => { const c = mkCanvas(w, h); return { c, g: c.getContext('2d'), par, w }; };

// 只在 [x0,x1] 隆起的山丘
function paintHill(g, w, x0, x1, base, amp, seed, o, R) {
  const ridge = x => base - amp * env01(x, x0, x1, o.p || 0.7) * (0.55 + 0.45 * fbm(x * 0.006, seed, 5)) + 1;
  return paintRange(g, w, H, Object.assign({ base, amp, ridge, lightDir: -1, fog: 0.4, density: 22 }, o), R);
}

// 海面：渐变 + 横向波纹笔触 + 太阳倒影带
function paintSea(g, w, y0, y1, top, bot, R, sun, refl = 0.4) {
  // 先抓下水线以上的画面，用来做倒影
  const above = mkCanvas(w, y0); above.getContext('2d').drawImage(g.canvas, 0, 0);
  vgrad(g, 0, y0, w, y1 - y0, [[0, top], [1, bot]]);
  if (refl) {
    g.save(); g.beginPath(); g.rect(0, y0, w, y1 - y0); g.clip();
    g.translate(0, y0 * 2); g.scale(1, -1); g.filter = 'blur(2px)';
    g.globalAlpha = refl; g.drawImage(above, 0, 0);
    g.restore();
    vgrad(g, 0, y0, w, 60, [[0, top, 0], [1, top, 0.5]]); // 倒影往下渐淡
  }
  for (let i = 0; i < (w * (y1 - y0)) / 40; i++) {
    const y = y0 + Math.pow(R(), 1.3) * (y1 - y0), d = (y - y0) / (y1 - y0), x = R() * w;
    let c = mixc(top, bot, d);
    let lit = R() < 0.45;
    if (sun) { const near = Math.exp(-Math.pow((x - sun.x) / (sun.w * (0.4 + d)), 2)); if (R() < near) { c = sun.c; lit = true; } }
    dab(g, x, y, 4 + d * 22, 0.6 + d * 1.6, 0, lit ? mixc(c, [255, 250, 240], 0.35) : mixc(c, [40, 60, 90], 0.15), lit ? 0.5 : 0.35);
  }
  resetT(g);
  g.fillStyle = rgb(mixc(top, [255, 255, 255], 0.4), 0.6); g.fillRect(0, y0, w, 1.5);
}

// 白色木栅栏
function paintFence(g, x0, x1, y, h, col, R, gap = 44) {
  const dark = mixc(col, [60, 60, 70], 0.4);
  for (let x = x0; x < x1; x += gap) {
    taper(g, x + 2, y + 2, x + 2, y - h + 2, 4.5, 4, dark, 0.35);
    taper(g, x, y, x, y - h, 4.5, 4, jitter(col, R, 8));
  }
  [0.35, 0.75].forEach(k => {
    taper(g, x0, y - h * k + 2, x1, y - h * k + 2, 3, 3, dark, 0.3);
    taper(g, x0, y - h * k, x1, y - h * k, 3, 3, col);
  });
}

// 沙土小路（水平带）
function paintRoad(g, w, y0, y1, pal, R) {
  g.fillStyle = rgb(pal[1]); g.fillRect(0, y0, w, y1 - y0);
  fillDabs(g, (w * (y1 - y0)) / 7, 0, y0, w, y1 - y0, () => true,
    () => jitter(tri(pal, R()), R, 12), (x, y) => 2 + (y - y0) / (y1 - y0) * 4, () => 0, R);
  vgrad(g, 0, y1 - 4, w, 8, [[0, pal[0], 0], [0.5, pal[0], 0.5], [1, pal[0], 0]]);
}

// 雪原：一层层起伏的雪堆，顶面受光、背面蓝影，再撒上闪光
function paintSnowField(g, w, y0, pal, R, o = {}) {
  vgrad(g, 0, y0, w, H - y0, [[0, pal[1]], [1, pal[0]]]);
  const bands = o.bands || 6;
  for (let b = 0; b < bands; b++) {
    const t = b / bands, yb = lerp(y0, H + 20, t), amp = 6 + t * 22, seed = 70 + b;
    const top = x => yb - amp * fbm(x * (0.004 - t * 0.002) + b * 7, seed, 4);
    g.fillStyle = rgb(mixc(pal[1], pal[0], 0.3 + t * 0.3)); g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, top(x));
    g.lineTo(w, H); g.fill();
    for (let i = 0; i < w * (1 + t * 2) / 2; i++) {
      const x = R() * w, d = R(), y = top(x) + d * (14 + t * 40);
      const sl = (top(x + 10) - top(x - 10)) / 20;
      const k = clamp(0.85 - d * 0.7 - sl * (o.lightDir || -1) * 2 + (R() - 0.5) * 0.15);
      dab(g, x, y, 4 + t * 12, 1.2 + t * 2.5, clamp(Math.atan(sl), -0.4, 0.4), jitter(tri(pal, k), R, 6), 0.6);
    }
  }
  resetT(g);
  for (let i = 0; i < w * 0.6; i++) dab(g, R() * w, y0 + Math.pow(R(), 0.7) * (H - y0), 0.9, 0.9, 0, [255, 255, 255], 0.5 + R() * 0.5);
  resetT(g);
}

function titles(c, t) {
  const a = win(t, 1.2, 6.2, 1.2);
  text(c, '卖花的老刺猬', W / 2, 200, 76, '#fff8ec', a);
  text(c, '一车花，走过一年', W / 2, 272, 28, '#fff2dc', a * 0.9);
  const e = ease((t - 56.6) / 1.4);
  text(c, '又是一年', 330, 200, 70, '#fff3dc', e);
}
