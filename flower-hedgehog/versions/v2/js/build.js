// 风景资产（三）：房屋、村落、石拱桥、荷叶
// 房子用 3/4 视角：正面山墙受光，侧墙背光，侧面屋顶斜面 —— 小尺寸也能读出体积
function paintHouse(g, x, y, s, R, o = {}) {
  const wd = 90 * s, ht = 62 * s, dep = (o.depth || 70) * s, dy = dep * 0.32;
  const wall = o.wall || [214, 190, 160], roof = o.roof || [122, 60, 48];
  const shadeW = mixc(wall, [70, 60, 90], 0.42), litW = mixc(wall, [255, 248, 230], 0.25);
  const roofLit = mixc(roof, [255, 220, 180], 0.18), roofDk = mixc(roof, [30, 20, 30], 0.35);
  const x0 = x - wd / 2, x1 = x + wd / 2, peak = y - ht - wd * 0.55;
  const poly = (pts, c, a = 1) => { g.globalAlpha = a; g.fillStyle = rgb(c); g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.globalAlpha = 1; };
  // 地面阴影
  poly([[x0, y], [x1 + dep, y - dy], [x1 + dep + 14 * s, y - dy + 6 * s], [x0 + 10 * s, y + 6 * s]], [20, 20, 30], 0.25);
  // 侧墙（背光）
  poly([[x1, y], [x1, y - ht], [x1 + dep, y - ht - dy], [x1 + dep, y - dy]], shadeW);
  // 正面山墙（受光）
  poly([[x0, y], [x0, y - ht], [x, peak], [x1, y - ht], [x1, y]], litW);
  // 墙面笔触
  if (s > 0.4) for (let i = 0; i < 120 * s * s; i++) {
    const px = x0 + R() * wd, py = y - R() * ht;
    dab(g, px, py, 3.5 * s, 1.4 * s, 0, jitter(mixc(litW, shadeW, R() * 0.35), R, 10), 0.45);
  }
  resetT(g);
  // 侧面屋顶斜面 + 正面屋檐
  const ov = 7 * s;
  poly([[x - ov * 0.2, peak - ov * 0.6], [x + dep, peak - dy - ov * 0.6], [x1 + dep + ov, y - ht - dy + ov * 0.4], [x1 + ov, y - ht + ov * 0.4]], roof);
  poly([[x - ov * 0.2, peak - ov * 0.6], [x1 + ov, y - ht + ov * 0.4], [x1 + ov, y - ht + ov * 1.4], [x, peak + ov * 0.5]], roofDk, 0.6);
  poly([[x - ov * 0.2, peak - ov * 0.6], [x0 - ov, y - ht + ov * 0.4], [x0 - ov, y - ht + ov * 1.4], [x, peak + ov * 0.5]], roofLit);
  if (s > 0.3) for (let r = 1; r < 6; r++) { // 瓦片行
    const t = r / 6;
    g.strokeStyle = rgb(roofDk, 0.5); g.lineWidth = 0.8 + s * 0.6;
    g.beginPath(); g.moveTo(lerp(x, x1 + ov, t), lerp(peak, y - ht, t)); g.lineTo(lerp(x + dep, x1 + dep + ov, t), lerp(peak - dy, y - ht - dy, t)); g.stroke();
  }
  if (o.snow) {
    poly([[x - ov * 0.2, peak - ov * 1.4], [x + dep, peak - dy - ov * 1.4], [x1 + dep + ov, y - ht - dy - ov * 0.2], [x1 + ov, y - ht - ov * 0.2]], [236, 240, 250], 0.95);
    for (let i = 0; i < 120 * s; i++) { const t = R(), u = R(); dab(g, lerp(lerp(x, x1 + ov, t), lerp(x + dep, x1 + dep + ov, t), u), lerp(lerp(peak, y - ht, t), lerp(peak - dy, y - ht - dy, t), u) - ov, 4 * s, 1.6 * s, 0.3, jitter([246, 248, 255], R, 8), 0.9); }
    resetT(g);
    poly([[x - ov * 0.2, peak - ov * 1.4], [x0 - ov, y - ht - ov * 0.2], [x0 - ov, y - ht + ov * 0.6], [x, peak - ov * 0.3]], [250, 252, 255], 0.95);
  }
  // 烟囱
  const chx = x + dep * 0.55 + wd * 0.18, chy = lerp(peak - dy * 0.55, y - ht - dy * 0.55, 0.35);
  g.fillStyle = rgb(mixc(roof, [60, 40, 40], 0.4)); g.fillRect(chx - 6 * s, chy - 24 * s, 12 * s, 26 * s);
  // 门、窗
  g.fillStyle = rgb([84, 56, 44]); g.fillRect(x0 + wd * 0.14, y - ht * 0.62, wd * 0.22, ht * 0.62);
  const win = o.lit ? [255, 206, 120] : [72, 84, 104], wins = [];
  [[x + wd * 0.22, y - ht * 0.66], [x + wd * 0.02, y - ht - wd * 0.22]].forEach(([wx, wy], i) => {
    const ww = i ? 11 * s : 16 * s, wh = i ? 11 * s : 18 * s;
    g.fillStyle = rgb(win); g.fillRect(wx - ww / 2, wy, ww, wh);
    if (s > 0.3) { g.fillStyle = rgb([70, 48, 36]); g.fillRect(wx - 0.7 * s, wy, 1.4 * s, wh); g.fillRect(wx - ww / 2, wy + wh / 2, ww, 1.4 * s); }
    if (o.lit) glow(g, wx, wy + wh / 2, 40 * s, [255, 196, 110], 0.35);
    wins.push([wx, wy + wh / 2]);
  });
  // 侧墙上的窗
  if (s > 0.25) { const sx = x1 + dep * 0.5, sy = y - ht * 0.66 - dy * 0.5; g.fillStyle = rgb(o.lit ? win : mixc(win, [30, 30, 50], 0.3)); g.beginPath(); g.moveTo(sx - 8 * s, sy + 2 * s); g.lineTo(sx + 8 * s, sy - 3 * s); g.lineTo(sx + 8 * s, sy + 14 * s); g.lineTo(sx - 8 * s, sy + 19 * s); g.fill(); }
  return { chimney: [chx, chy - 24 * s], windows: wins };
}

// 远处村落：小房子簇
function paintVillage(g, cx, cy, spread, s, R, o = {}) {
  const list = [];
  for (let i = 0; i < (o.count || 9); i++) list.push([cx + (R() - 0.5) * spread, cy + (R() - 0.5) * spread * 0.12, s * (0.7 + R() * 0.5)]);
  list.sort((a, b) => a[1] - b[1]).forEach(([x, y, ss]) => paintHouse(g, x, y, ss, R, o));
}

// 石拱桥：拱形桥身 + 半圆拱洞（倒影里会合成一个整圆）+ 石块 + 栏杆
function paintBridge(g, x, y, span, rise, R, o = {}) {
  const stone = o.stone || [168, 160, 146], thick = o.thick || 22;
  const x0 = x - span / 2, rh = span * 0.28;
  const deck = u => y - Math.sin(u * Math.PI) * rise - thick; // 桥面
  const body = new Path2D();
  body.moveTo(x0 - 30, y + 30);
  body.lineTo(x0 - 30, y - 6);
  for (let i = 0; i <= 48; i++) { const u = i / 48; body.lineTo(x0 + u * span, deck(u)); }
  body.lineTo(x0 + span + 30, y - 6); body.lineTo(x0 + span + 30, y + 30);
  body.lineTo(x + rh, y + 30); body.lineTo(x + rh, y + 4);
  body.ellipse(x, y + 4, rh, rh * 0.95, 0, 0, Math.PI, true);
  body.lineTo(x - rh, y + 30); body.closePath();
  g.fillStyle = rgb(stone); g.fill(body);
  g.save(); g.clip(body);
  for (let i = 0; i < span * 6; i++) { // 石块：上亮下暗
    const px = x0 - 30 + R() * (span + 60), py = y - rise - thick + R() * (rise + thick + 40);
    const k = clamp(0.65 - (py - (y - rise)) / (rise + 40) * 0.5 + (R() - 0.5) * 0.4);
    dab(g, px, py, 6 + R() * 5, 3.5 + R() * 1.5, 0, jitter(tri([[96, 90, 84], stone, [228, 222, 206]], k), R, 10), 0.75);
  }
  resetT(g);
  g.strokeStyle = 'rgba(70,64,58,0.5)'; g.lineWidth = 2; // 拱券石
  for (let k = 0; k <= 16; k++) {
    const a = Math.PI + (k / 16) * Math.PI;
    g.beginPath(); g.moveTo(x + Math.cos(a) * rh, y + 4 + Math.sin(a) * rh * 0.95); g.lineTo(x + Math.cos(a) * (rh + 16), y + 4 + Math.sin(a) * (rh + 16) * 0.95); g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(60,56,50,0.55)'; g.lineWidth = 2.5; g.stroke(body);
  // 栏杆（靠镜头一侧）：可以留到实时层，画在人物前面
  const railC = mixc(stone, [70, 66, 60], 0.25);
  deck.rail = rg => {
    for (let i = 0; i <= 16; i++) { const u = i / 16, px = x0 + u * span; taper(rg, px, deck(u) + 4, px, deck(u) - 18, 5, 4, railC, 1); }
    for (let i = 0; i < 48; i++) { const u0 = i / 48, u1 = (i + 1) / 48; taper(rg, x0 + u0 * span, deck(u0) - 16, x0 + u1 * span, deck(u1) - 16, 3.5, 3.5, railC, 1); }
  };
  if (!o.liveRail) deck.rail(g);
  return deck;
}

// 荷叶与荷花
function paintLotus(g, x, y, s, R, flower) {
  const leaf = [[46, 94, 64], [74, 134, 82], [128, 178, 104]];
  g.save(); g.translate(x, y); g.scale(1, 0.38);
  for (let i = 0; i < 70 * s; i++) {
    const a = R() * 6.28, r = Math.sqrt(R()) * 34 * s;
    dab(g, Math.cos(a) * r, Math.sin(a) * r, 6 * s, 3 * s, a, jitter(tri(leaf, clamp(0.5 - Math.sin(a) * 0.4 + (R() - 0.5) * 0.3)), R, 12), 0.7);
  }
  g.restore(); resetT(g);
  if (flower) {
    taper(g, x + 8 * s, y, x + 10 * s, y - 50 * s, 2.5 * s, 2 * s, [70, 110, 60], 1);
    for (let p = 0; p < 9; p++) {
      const a = -Math.PI / 2 + (p - 4) * 0.32;
      dab(g, x + 10 * s + Math.cos(a) * 9 * s, y - 56 * s + Math.sin(a) * 6 * s, 9 * s, 4 * s, a, p % 2 ? [246, 190, 206] : [236, 150, 176], 0.92);
    }
    resetT(g);
  }
}
