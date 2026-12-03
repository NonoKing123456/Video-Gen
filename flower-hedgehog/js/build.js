// 风景资产（三）：房屋、村落、石拱桥、荷叶
// 房子用 3/4 视角：正面山墙受光，侧墙背光，侧面屋顶斜面 —— 小尺寸也能读出体积
function paintHouse(g, x, y, s, R, o = {}) {
  const wd = 90 * s, ht = 62 * s, dep = (o.depth || 70) * s, dy = dep * 0.32, near = s > 0.5, dB = near ? dep * 0.1 : dy, dT = near ? -dep * 0.13 : dy;
  const wall = o.wall || [214, 190, 160], roof = o.roof || [122, 60, 48];
  const shadeW = mixc(wall, [70, 60, 90], 0.42), litW = mixc(wall, [255, 248, 230], 0.25);
  const roofLit = mixc(roof, [255, 220, 180], 0.18), roofDk = mixc(roof, [30, 20, 30], 0.35);
  const x0 = x - wd / 2, x1 = x + wd / 2, peak = y - ht - wd * 0.55;
  const poly = (pts, c, a = 1) => { g.globalAlpha = a; g.fillStyle = rgb(c); g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.globalAlpha = 1; };
  // 地面阴影
  poly([[x0, y], [x1 + dep, y - dB], [x1 + dep + 14 * s, y - dB + 6 * s], [x0 + 10 * s, y + 6 * s]], [20, 20, 30], 0.25);
  // 侧墙（背光）
  poly([[x1, y], [x1, y - ht], [x1 + dep, y - ht - dT], [x1 + dep, y - dB]], shadeW);
  // 正面山墙（受光）
  poly([[x0, y], [x0, y - ht], [x, peak], [x1, y - ht], [x1, y]], litW);
  // 墙面笔触
  if (s > 0.4) for (let i = 0; i < 120 * s * s; i++) {
    const px = x0 + 4 * s + R() * (wd - 8 * s), py = y - R() * ht;
    dab(g, px, py, 3.5 * s, 1.4 * s, 0, jitter(mixc(litW, shadeW, R() * 0.35), R, 10), 0.45);
  }
  resetT(g);
  // 侧面屋顶斜面 + 正面屋檐
  const ov = 7 * s;
  poly([[x - ov * 0.2, peak - ov * 0.6], [x + dep, peak - dT - ov * 0.6], [x1 + dep + ov, y - ht - dT + ov * 0.4], [x1 + ov, y - ht + ov * 0.4]], roof);
  poly([[x - ov * 0.2, peak - ov * 0.6], [x1 + ov, y - ht + ov * 0.4], [x1 + ov, y - ht + ov * 1.4], [x, peak + ov * 0.5]], roofDk, 0.6);
  poly([[x - ov * 0.2, peak - ov * 0.6], [x0 - ov, y - ht + ov * 0.4], [x0 - ov, y - ht + ov * 1.4], [x, peak + ov * 0.5]], roofLit);
  if (s > 0.3) for (let r = 1; r < 6; r++) { // 瓦片行
    const t = r / 6;
    g.strokeStyle = rgb(roofDk, 0.5); g.lineWidth = 0.8 + s * 0.6;
    g.beginPath(); g.moveTo(lerp(x, x1 + ov, t), lerp(peak, y - ht, t)); g.lineTo(lerp(x + dep, x1 + dep + ov, t), lerp(peak - dT, y - ht - dT, t)); g.stroke();
  }
  if (o.snow) {
    poly([[x - ov * 0.2, peak - ov * 1.4], [x + dep, peak - dT - ov * 1.4], [x1 + dep + ov, y - ht - dT - ov * 0.2], [x1 + ov, y - ht - ov * 0.2]], [236, 240, 250], 0.95);
    for (let i = 0; i < 120 * s; i++) { const t = 0.1 + R() * 0.82, u = 0.06 + R() * 0.88; dab(g, lerp(lerp(x, x1 + ov, t), lerp(x + dep, x1 + dep + ov, t), u), lerp(lerp(peak, y - ht, t), lerp(peak - dT, y - ht - dT, t), u) - ov, 4 * s, 1.6 * s, 0.3, jitter([246, 248, 255], R, 8), 0.9); }
    resetT(g);
    poly([[x - ov * 0.2, peak - ov * 1.4], [x0 - ov, y - ht - ov * 0.2], [x0 - ov, y - ht + ov * 0.6], [x, peak - ov * 0.3]], [250, 252, 255], 0.95);
  }
  // 烟囱
  const chx = x + dep * 0.55 + wd * 0.18, chy = lerp(peak - dT * 0.55, y - ht - dT * 0.55, 0.35);
const cw = 9 * s, cb = chy + 6 * s, ct = chy - 30 * s, cd = cw * 0.8;
  poly([[chx - cw, cb], [chx - cw, ct], [chx + cw, ct], [chx + cw, cb + 8 * s]], mixc(roof, [120, 90, 84], 0.45));
  poly([[chx + cw, cb + 8 * s], [chx + cw, ct], [chx + cw + cd, ct - cd * 0.35], [chx + cw + cd, cb + 4 * s]], mixc(roof, [30, 20, 34], 0.5));
  poly([[chx - cw, ct], [chx - cw + cd, ct - cd * 0.35], [chx + cw + cd, ct - cd * 0.35], [chx + cw, ct]], o.snow ? [248, 250, 255] : [40, 28, 30]);
  if (o.snow) poly([[chx - cw - 2 * s, ct + 3 * s], [chx - cw, ct - 4 * s], [chx + cw, ct - 4 * s], [chx + cw + 2 * s, ct + 3 * s]], [250, 252, 255]);
  // 门、窗
  g.fillStyle = rgb([84, 56, 44]); g.fillRect(x0 + wd * 0.1, y - ht * 0.82, wd * 0.3, ht * 0.82);
  const win = o.lit ? [255, 206, 120] : [72, 84, 104], wins = [];
  [[x + wd * 0.22, y - ht * 0.66], [x + wd * 0.02, y - ht - wd * 0.22]].forEach(([wx, wy], i) => {
    const ww = i ? 11 * s : 16 * s, wh = i ? 11 * s : 18 * s;
    g.fillStyle = rgb(win); g.fillRect(wx - ww / 2, wy, ww, wh);
    if (s > 0.3) { g.fillStyle = rgb([70, 48, 36]); g.fillRect(wx - 0.7 * s, wy, 1.4 * s, wh); g.fillRect(wx - ww / 2, wy + wh / 2, ww, 1.4 * s); }
    if (o.lit) glow(g, wx, wy + wh / 2, 40 * s, [255, 196, 110], 0.35);
    wins.push([wx, wy + wh / 2]);
  });
  // 侧墙上的窗
  if (s > 0.25) { const sx = x1 + dep * 0.5, sy = y - ht * 0.66 - dT * 0.5; g.fillStyle = rgb(o.lit ? win : mixc(win, [30, 30, 50], 0.3)); g.beginPath(); g.moveTo(sx - 8 * s, sy + 2 * s); g.lineTo(sx + 8 * s, sy - (near ? -1.5 : 3) * s); g.lineTo(sx + 8 * s, sy + (near ? 18 : 14) * s); g.lineTo(sx - 8 * s, sy + 19 * s); g.fill(); }
  return { chimney: [chx + cd * 0.5, ct - 3 * s], windows: wins, door: [x0 + wd * 0.1, y - ht * 0.82, wd * 0.3, ht * 0.82] };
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
  const x0 = x - span / 2, rh = span * 0.26, rv = rise + thick - 24; // 拱洞必须低于桥面，留出 24px 厚的石拱
  const deck = u => y - Math.sin(u * Math.PI) * rise - thick; // 桥面
  const body = new Path2D();
  body.moveTo(x0 - 30, y + 30);
  body.lineTo(x0 - 30, y - 6);
  for (let i = 0; i <= 48; i++) { const u = i / 48; body.lineTo(x0 + u * span, deck(u)); }
  body.lineTo(x0 + span + 30, y - 6); body.lineTo(x0 + span + 30, y + 30);
  body.lineTo(x + rh, y + 30); body.lineTo(x + rh, y + 4);
  body.ellipse(x, y + 4, rh, rv, 0, 0, Math.PI, true);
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
    g.beginPath(); g.moveTo(x + Math.cos(a) * rh, y + 4 + Math.sin(a) * rv); g.lineTo(x + Math.cos(a) * (rh + 16), y + 4 + Math.sin(a) * (rv + 14)); g.stroke();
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

// 荷叶与荷花：圆叶带缺口和叶脉，花茎从叶旁的水里长出
function paintLotus(g, x, y, s, R, flower) {
  const leaf = [[34, 84, 62], [66, 130, 80], [140, 190, 112]];
  g.fillStyle = 'rgba(16,40,46,0.35)'; g.beginPath(); g.ellipse(x + 3 * s, y + 5 * s, 36 * s, 13 * s, 0, 0, 6.3); g.fill();
  const cut = R() * 6.28;
  g.fillStyle = rgb(leaf[1]); g.beginPath(); g.moveTo(x, y); g.ellipse(x, y, 36 * s, 13 * s, 0, cut + 0.18, cut + 6.1); g.fill();
  for (let i = 0; i < 90 * s; i++) {
    const a = cut + 0.25 + R() * 5.75, r = Math.sqrt(R()) * 34 * s;
    dab(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.36, 5 * s, 1.5 * s, Math.atan2(Math.sin(a) * 0.36, Math.cos(a)), jitter(tri(leaf, clamp(0.5 - Math.sin(a) * 0.35 + (R() - 0.5) * 0.4)), R, 12), 0.6);
  }
  resetT(g);
  if (flower) {
    const fx = x + 16 * s, fy = y - 34 * s;
    taper(g, fx - 3 * s, y + 4 * s, fx, fy + 6 * s, 3 * s, 2.4 * s, [66, 112, 66], 1, 3 * s);
    for (const [n, l, c] of [[5, 17, [222, 122, 156]], [4, 15, [246, 178, 200]], [3, 12, [255, 222, 230]]]) for (let p = 0; p < n; p++) {
      const a = -Math.PI / 2 + (p - (n - 1) / 2) * (1.9 / n);
      dab(g, fx + Math.cos(a) * l * 0.5 * s, fy + 4 * s + Math.sin(a) * l * 0.5 * s, l * 0.62 * s, l * 0.28 * s, a, c, 1);
    }
    resetT(g);
  }
}
