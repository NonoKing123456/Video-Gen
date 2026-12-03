// 场景小部件：带包络的山丘、海面、栅栏、小路，以及字幕
const SHOTS = [];
const env01 = (x, x0, x1, p = 0.7) => { const u = (x - x0) / (x1 - x0); return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(u * Math.PI), p); };
const layer = (par, w, h = H) => { const c = hiCanvas(w, h); return { c, g: c.getContext('2d'), par, w, h }; };
const grab = (g, w, h) => { const c = mkCanvas(w, h), q = g.__q || 1; c.getContext('2d').drawImage(g.canvas, 0, 0, w * q, h * q, 0, 0, w, h); return c; };

// 只在 [x0,x1] 隆起的山丘
function paintHill(g, w, x0, x1, base, amp, seed, o, R) {
  const ridge = x => base - amp * env01(x, x0, x1, o.p || 0.7) * (0.55 + 0.45 * fbm(x * 0.006, seed, 5)) + 1;
  return paintRange(g, w, H, Object.assign({ base, amp, ridge, lightDir: -1, fog: 0.4, density: 22 }, o), R);
}

// 海面：渐变 + 横向波纹笔触 + 太阳倒影带
function paintSea(g, w, y0, y1, top, bot, R, sun, refl = 0.4) {
  // 先抓下水线以上的画面，用来做倒影
  const above = grab(g, w, y0);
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

// 雪原：几道长短不一的大雪坡，坡顶受光、坡背蓝影，边缘柔和
function paintSnowField(g, w, y0, pal, R, o = {}) {
  vgrad(g, 0, y0, w, H - y0, [[0, mixc(pal[1], pal[2], 0.35)], [1, pal[1]]]);
  const dir = o.lightDir || -1, n = o.bands || 6;
  for (let b = 0; b < n; b++) {
    const t = (b + 0.5) / n, yb = lerp(y0, H, Math.pow(t, 1.4)), cx = R() * w, wd = w * (0.25 + R() * 0.35), hg = (10 + t * 46) * (0.6 + R() * 0.6);
    const top = x => yb - hg * Math.exp(-Math.pow((x - cx) / wd, 2)) * (0.8 + 0.4 * fbm(x * 0.006, 70 + b, 3));
    for (let i = 0; i < wd * 5; i++) {
      const x = cx + (R() + R() + R() - 1.5) * wd * 1.1; if (x < -20 || x > w + 20) continue;
      const d = Math.pow(R(), 1.2), y = top(x) + d * hg * 1.5, edge = Math.exp(-Math.pow((x - cx) / wd, 2));
      const sl = (top(x + 24) - top(x - 24)) / 48, k = clamp(0.95 - d * 1.05 - sl * dir * 1.6 + (R() - 0.5) * 0.14);
      dab(g, x, y, 5 + t * 14, 1.6 + t * 3, Math.atan(sl) * 0.8, jitter(tri(pal, k), R, 5), 0.5 * edge);
    }
  }
  for (let i = 0; i < w * 0.5; i++) dab(g, R() * w, y0 + Math.pow(R(), 0.7) * (H - y0), 0.9, 0.9, 0, [255, 255, 255], 0.4 + R() * 0.5);
  resetT(g);
}

// 雪山：每座峰有一条弯曲的主脊，脊的朝光侧亮、背光侧暗，山脚融进雾里
function paintPeaks(g, w, base, o, R) {
  const pk = o.peaks, N = (x, k) => fbm(x * 0.02, o.seed + k, 4) - 0.5;
  const ridge = x => Math.min(...pk.map(([px, h, sl]) => base - h + Math.abs(x - px) * sl)) + N(x, 0) * 46;
  g.fillStyle = rgb(o.shade); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 3) g.lineTo(x, Math.min(base + 40, ridge(x))); g.lineTo(w, H); g.fill();
  for (let i = 0; i < w * 34; i++) {
    const x = R() * w, y = base + 40 - R() * o.maxH, top = ridge(x); if (y < top + 1) continue;
    let own = pk[0], bv = 1e9; for (const p of pk) { const v = base - p[1] + Math.abs(x - p[0]) * p[2]; if (v < bv) { bv = v; own = p; } }
    const spine = own[0] + (fbm(y * 0.025, o.seed + own[0], 4) - 0.5) * 120, sub = fbm(x * 0.03 + y * 0.012, o.seed + 40, 4);
    const lit = clamp(0.5 + ((x - spine) * o.dir) / 46 + (sub - 0.5) * 1.5), depth = clamp((y - top) / 210);
    const c = mixc(mixc(o.shade, o.lit, lit), o.haze, Math.pow(depth, 1.3) * 0.95);
    dab(g, x, y, 3 + R() * 6, 1.4 + R() * 1.2, (x > own[0] ? 1 : -1) * 0.62 + (R() - 0.5) * 0.5, jitter(c, R, 8), 0.55);
  }
  resetT(g);
  vgrad(g, 0, base - 130, w, 180, [[0, o.haze, 0], [1, o.haze, 1]]); g.fillStyle = rgb(o.haze); g.fillRect(0, base + 49, w, H);
}

function titles(c, t) {
  const a = win(t, 1.4, 6.6, 1.2);
  if (a > 0.01) { // 片名竖排在干净的蓝天里
    '卖花的老刺猬'.split('').forEach((ch, i) => text(c, ch, 556 + (i % 3) * 58, i < 3 ? 118 : 184, 56, '#fff8ec', a));
    text(c, '一车花，走过一年', 614, 240, 21, '#fff6e4', a * 0.95);
  }
  text(c, '又是一年', 250, 170, 58, '#fff0d8', ease((t - 57.9) / 0.8));
}
