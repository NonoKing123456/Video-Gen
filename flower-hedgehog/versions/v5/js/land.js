// 风景资产（一）：天空、积云、山脉、雾、道路
function paintSky(g, w, h, top, mid, bot, R) {
  vgrad(g, 0, 0, w, h, [[0, top], [0.55, mid], [1, bot]]);
  // 细密的横向笔触，让天空有颜料质感
  fillDabs(g, (w * h) / 220, 0, 0, w, h, () => true, (x, y) => {
    const t = y / h;
    const c = t < 0.55 ? mixc(top, mid, t / 0.55) : mixc(mid, bot, (t - 0.55) / 0.45);
    return jitter(c, R, 12);
  }, () => 12 + R() * 14, () => 0, R, [0.25, 0.3]);
}

// 积云：顶部受光、底部阴影，边缘带碎笔
function paintCloud(g, cx, cy, cw, ch, lit, shade, R, light = [0.4, -1]) {
  const puffs = [];
  const n = Math.max(6, cw / 16);
  for (let i = 0; i < n; i++) {
    const u = R(), top = Math.pow(Math.sin(u * Math.PI), 0.8);
    const r = (0.3 + 0.7 * top) * ch * (0.3 + R() * 0.28);
    puffs.push([cx + (u - 0.5) * cw, cy - top * ch * 0.55 + R() * ch * 0.12, r]);
  }
  puffs.sort((a, b) => b[1] - a[1]);
  puffs.forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x + light[0] * r * 0.4, y + light[1] * r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, rgb(lit, 0.95)); gr.addColorStop(0.75, rgb(mixc(lit, shade, 0.5), 0.85)); gr.addColorStop(1, rgb(shade, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
  });
  // 平底阴影
  vgrad(g, cx - cw * 0.45, cy - ch * 0.08, cw * 0.9, ch * 0.18, [[0, shade, 0], [0.6, shade, 0.35], [1, shade, 0]]);
  // 笔触肌理
  for (let i = 0; i < cw * ch / 30; i++) {
    const p = puffs[Math.floor(R() * puffs.length)];
    const a = R() * 6.28, rr = Math.sqrt(R()) * p[2] * 0.95;
    const x = p[0] + Math.cos(a) * rr, y = p[1] + Math.sin(a) * rr;
    const k = clamp(0.5 - (Math.sin(a) * light[1] * -1) * 0.0 - ((y - p[1]) / p[2]) * 0.45 + ((x - p[0]) / p[2]) * light[0] * 0.3 + (R() - 0.5) * 0.25);
    dab(g, x, y, p[2] * 0.12 + 2, p[2] * 0.06 + 1, R() * 3, jitter(mixc(shade, lit, k), R, 10), 0.35);
  }
  resetT(g);
}

// 山脉：实心山体 + 顺坡笔触（迎光面亮、背光面暗）+ 山脚雾
function paintRange(g, w, h, o, R) {
  const ridge = o.ridge || (x => o.base - o.amp * fbm(x * o.freq + o.seed * 10, o.seed, o.oct || 6));
  g.fillStyle = rgb(o.col); g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 3) g.lineTo(x, ridge(x));
  g.lineTo(w, h); g.closePath(); g.fill();
  const top = o.base - o.amp;
  fillDabs(g, (w * (h - top)) / (o.density || 30), 0, top, w, h - top,
    (x, y) => y > ridge(x) + 1.5,
    (x, y) => {
      const sl = (ridge(x + 30) - ridge(x - 30)) / 60 * 0.6; // 取大跨度坡度，避免竖条纹
      const depth = clamp((y - ridge(x)) / (o.amp * 0.9));
      let k = clamp(0.5 + sl * o.lightDir * 1.6 - depth * 0.25 + (R() - 0.5) * 0.3);
      let c = tri(o.pal, k);
      return jitter(mixc(c, o.haze, depth * (o.fog || 0.5)), R, 9);
    },
    () => (2.5 + R() * 3.5) * (o.stroke || 1),
    x => clamp(Math.atan2(ridge(x + 4) - ridge(x - 4), 8) * 0.45, -0.5, 0.5), R);
  // 积雪山顶
  if (o.snow) fillDabs(g, w * 6, 0, top, w, o.amp * 0.7, (x, y) => y > ridge(x) + 1 && y < ridge(x) + o.snow * (0.4 + noise1(x * 0.05, 3)),
    x => { // 积雪也分受光面和背光面
      const sl = (ridge(x + 12) - ridge(x - 12)) / 24;
      return jitter(tri(o.snowPal || [[150, 160, 204], [214, 220, 240], [255, 246, 246]], clamp(0.55 + sl * o.lightDir * 2.2 + (R() - 0.5) * 0.2)), R, 6);
    }, () => 2 + R() * 2.5, x => clamp(Math.atan2(ridge(x + 4) - ridge(x - 4), 8), -1, 1), R);
  if (o.mist) vgrad(g, 0, o.base - o.amp * 0.35, w, h - o.base + o.amp * 0.35, [[0, o.haze, 0], [0.45, o.haze, o.mist], [1, o.haze, o.mist * 0.9]]);
  return ridge;
}

// 雾带
function paintMist(g, w, y, hgt, c, a, R) {
  for (let i = 0; i < w / 30; i++) {
    const x = R() * w, yy = y + (R() - 0.5) * hgt * 0.5, r = hgt * (0.6 + R() * 0.8);
    const gr = g.createRadialGradient(x, yy, 0, x, yy, r);
    gr.addColorStop(0, rgb(c, a * (0.5 + R() * 0.5))); gr.addColorStop(1, rgb(c, 0));
    { const q = g.__q || 1; g.setTransform(2.6 * q, 0, 0, 0.55 * q, x * (1 - 2.6) * q, yy * (1 - 0.55) * q); }
    g.fillStyle = gr; g.fillRect(x - r, yy - r, r * 2, r * 2);
  }
  resetT(g);
}

// 地面：起伏的土地，笔触带透视（越近越大）
function paintGround(g, w, y0, h, pal, R, o = {}) {
  const top = x => y0 + (o.wave || 10) * Math.sin(x * 0.004 + (o.seed || 0)) + (o.bump || 6) * fbm(x * 0.01, 9);
  g.fillStyle = rgb(pal[1]); g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 6) g.lineTo(x, top(x));
  g.lineTo(w, h); g.fill();
  fillDabs(g, w * (h - y0) / (o.density || 9), 0, y0 - 20, w, h - y0 + 20, (x, y) => y > top(x),
    (x, y) => jitter(tri(pal, clamp(0.55 + (R() - 0.5) * 0.7 - (y - y0) / (h - y0) * 0.25)), R, 12),
    (x, y) => 2 + ((y - y0) / (h - y0)) * 9 * (o.scale || 1), () => (R() - 0.5) * 0.3, R);
  return top;
}

// 弯曲小路：沿折线铺土色笔触
function paintPath(g, pts, w0, w1, pal, R) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const L = Math.hypot(x1 - x0, y1 - y0);
    for (let k = 0; k < L * 3; k++) {
      const u = R(), t = (i + u) / (pts.length - 1), wd = lerp(w0, w1, t);
      const x = lerp(x0, x1, u) + (R() - 0.5) * wd, y = lerp(y0, y1, u) + (R() - 0.5) * wd * 0.35;
      dab(g, x, y, 2 + wd * 0.06, 1 + wd * 0.025, Math.atan2(y1 - y0, x1 - x0), jitter(tri(pal, R()), R, 10), 0.6);
    }
  }
  resetT(g);
}
