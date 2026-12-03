// 风景资产（二）：树、松、草、水面倒影
// 阔叶树：递归分枝 + 枝梢周围按光照堆叠树叶笔触
// pal: { bark, barkLit, leaf:[暗,中,亮], light:[lx,ly], snow, dots:[c,count] }
function paintTree(g, x, y, s, pal, R, o = {}) {
  const tips = [], light = pal.light || [-0.6, -0.8];
  const branch = (x0, y0, ang, len, wd, d) => {
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    const bend = (R() - 0.5) * len * 0.18;
    taper(g, x0, y0, x1, y1, wd, wd * 0.62, pal.bark, 1, bend);
    taper(g, x0 + light[0] * wd * 0.22, y0, x1 + light[0] * wd * 0.16, y1, wd * 0.28, wd * 0.12, pal.barkLit, 0.55, bend);
    if (pal.snow && Math.abs(Math.cos(ang)) > 0.25) taper(g, x0, y0 - wd * 0.5, x1, y1 - wd * 0.4, wd * 0.4, wd * 0.15, [246, 248, 255], 0.95, bend);
    if (d === 0) { tips.push([x1, y1]); return; }
    if (d <= 2) tips.push([x1, y1]); // 外层枝节上也长叶子，树冠才饱满
    const k = 2 + (R() < 0.45 ? 1 : 0);
    for (let i = 0; i < k; i++) {
      const spread = (o.spread || 0.55) + R() * 0.3;
      let na = ang + (i - (k - 1) / 2) * spread + (R() - 0.5) * 0.25;
      na = clamp(na * 0.8 - Math.PI / 2 * 0.2, -Math.PI + 0.55, -0.55); // 始终朝上长
      branch(x1, y1, na, len * (0.7 + R() * 0.12), wd * 0.66, d - 1);
    }
  };
  // 根部
  taper(g, x - 14 * s, y + 2, x, y - 10 * s, 6 * s, 3 * s, pal.bark, 1);
  taper(g, x + 14 * s, y + 2, x, y - 10 * s, 6 * s, 3 * s, pal.bark, 1);
  if (pal.leaf) return paintCanopyTree(g, x, y, s, pal, R, o, branch);
  branch(x, y, -Math.PI / 2 + (R() - 0.5) * 0.12, (o.trunk || 70) * s, 17 * s, o.depth || 5);
  return tips;
}

// 有叶的树：穹顶里排叶簇，每簇独立明暗；枝干从缝隙里露出来
function paintCanopyTree(g, x, y, s, pal, R, o, branch) {
  const light = pal.light || [-0.6, -0.8];
  const th = (o.trunk || 70) * s * 1.3, Rc = (o.crown || 95) * s;
  const cx = x, cy = y - th - Rc * 0.55;
  const clumps = [];
  const n = Math.round((o.clumps || 18) * 1.7);
  for (let i = 0; i < n; i++) {
    const a = R() * 6.28, r = Math.sqrt(R());
    const px = cx + Math.cos(a) * r * Rc * 1.25, py = cy + Math.sin(a) * r * Rc * 0.7 - (1 - r) * Rc * 0.15;
    clumps.push([px, py, Rc * (0.16 + R() * R() * 0.26)]); // 大小悬殊，留出天空洞
  }
  // 主干 + 伸向叶簇的主枝
  taper(g, x, y, x + (R() - 0.5) * 10 * s, y - th, 22 * s, 13 * s, pal.bark, 1, (R() - 0.5) * 10 * s);
  const ls = Math.sign(light[0]) * 5 * s; taper(g, x + ls, y, x + ls * 0.7, y - th, 6 * s, 3 * s, pal.barkLit, 0.6);
  taper(g, x - ls, y, x - ls * 0.7, y - th, 7 * s, 4 * s, mixc(pal.bark, [20, 14, 30], 0.5), 0.5);
  g.fillStyle = 'rgba(24,20,40,0.28)'; g.beginPath(); g.ellipse(x - light[0] * 16 * s, y + 3 * s, 46 * s, 6 * s, 0, 0, 6.3); g.fill();
  for (let k = 0; k < 9; k++) { const u = (k / 8 - 0.5) * 2; taper(g, x + u * 8 * s, y - 12 * s, x + u * 21 * s, y + (3 - Math.abs(u) * 2) * s, 7 * s, 1.5 * s, mixc(pal.bark, u * ls > 0 ? pal.barkLit : [20, 14, 30], Math.abs(u) * 0.4), 1, u * 3 * s); }
  clumps.slice(0, 11).forEach(([px, py]) => {
    const sx = x + (R() - 0.5) * 8 * s, sy = y - th * (0.75 + R() * 0.25);
    taper(g, sx, sy, px, py, 11 * s, 4 * s, pal.bark, 1, (R() - 0.5) * 30 * s);
  });
  clumps.sort((a, b) => a[1] - b[1]);
  // 暗部底层
  clumps.forEach(([px, py, r]) => {
    for (let i = 0; i < r * r * 0.06; i++) {
      const a = R() * 6.28, rr = Math.sqrt(R()) * r * 1.05;
      dab(g, px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.85 + r * 0.12, (3.5 + R() * 3) * s, (1.8 + R()) * s, R() * 3, jitter(pal.leaf[0], R, 12), 0.9);
    }
  });
  // 每簇：朝光的上半边亮，下半边沉进阴影
  clumps.forEach(([px, py, r]) => {
    for (let i = 0; i < r * r * 0.09; i++) {
      const a = R() * 6.28, rr = Math.pow(R(), 0.45) * r * (R() < 0.15 ? 1.18 : 1); // 少量叶片伸出轮廓
      const qx = px + Math.cos(a) * rr, qy = py + Math.sin(a) * rr * 0.85;
      const loc = (Math.cos(a) * light[0] + Math.sin(a) * light[1]) * (rr / r);
      const glob = ((qx - cx) * light[0] + (qy - cy) * light[1]) / (Rc * 1.4);
      const k = clamp(0.38 + loc * 0.55 + glob * 0.4 + (R() - 0.5) * 0.2);
      if (k < 0.2 && R() < 0.6) continue; // 让底层暗部透出来
      dab(g, qx, qy, (3 + R() * 2.6) * s, (1.6 + R() * 1.1) * s, a + 1.2, jitter(tri(pal.leaf, k), R, 14), 0.85);
    }
  });
  if (pal.dots) for (let i = 0; i < pal.dots[1] * s * s; i++) {
    const [px, py, r] = clumps[Math.floor(R() * clumps.length)];
    dab(g, px + (R() - 0.5) * r * 1.6, py - R() * r * 0.8, 1.2 * s + 0.6, 1.2 * s + 0.6, 0, jitter(pal.dots[0], R, 10), 0.9);
  }
  resetT(g);
  return clumps;
}
// 松树（冬景）：层层下垂的针叶 + 积雪
function paintPine(g, x, y, s, R, o = {}) {
  const hgt = 150 * s, dark = o.dark || [34, 58, 60], mid = o.mid || [52, 84, 82];
  taper(g, x, y, x, y - hgt, 7 * s, 2 * s, [60, 44, 38], 1);
  const tiers = 9;
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), ty = y - hgt * 0.15 - t * hgt * 0.85, wd = (1 - t * 0.85) * 46 * s;
    for (let i = 0; i < 40 * s + 8; i++) {
      const side = R() < 0.5 ? -1 : 1, u = R();
      const ex = x + side * wd * u, ey = ty + u * 16 * s;
      taper(g, x, ty, ex, ey, 3 * s, 0.6 * s, jitter(mixc(dark, mid, R()), R, 10), 0.9);
    }
    if (o.snow !== false) for (let i = 0; i < 9 * s + 3; i++) {
      const u = (R() - 0.5) * 2 * wd * 0.9;
      dab(g, x + u, ty + Math.abs(u / wd) * 12 * s - 3 * s, (4 + R() * 4) * s, (1.6 + R()) * s, Math.sign(u) * 0.25, jitter([238, 242, 250], R, 8), 0.9);
    }
    resetT(g); // dab 会改坐标系，画下一层针叶前必须复位
  }
  resetT(g);
}

// 草地：带透视的草叶 + 野花
function paintGrass(g, w, y0, y1, pal, R, o = {}) {
  const n = (w * (y1 - y0)) / (o.sparse || 5);
  for (let i = 0; i < n; i++) {
    const d = Math.pow(R(), 0.8), y = y0 + d * (y1 - y0), x = R() * w;
    const len = (4 + d * 30) * (o.scale || 1) * (0.6 + R() * 0.8);
    const ang = -Math.PI / 2 + (R() - 0.5) * 0.7 + (o.wind || 0);
    const c = jitter(tri(pal, clamp(R() * 0.8 + (1 - d) * 0.3)), R, 14);
    taper(g, x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, 0.8 + d * 3 * (o.scale || 1), 0.2, c, 0.85, (R() - 0.5) * len * 0.3);
  }
  if (o.flowers) o.flowers.forEach(([c, cnt]) => {
    for (let i = 0; i < cnt; i++) {
      const d = R(), y = y0 + d * (y1 - y0), x = R() * w, r = (1 + d * 4) * (o.scale || 1);
      for (let p = 0; p < 5; p++) { const a = p * 1.256 + R(); dab(g, x + Math.cos(a) * r * 0.8, y - r + Math.sin(a) * r * 0.8, r * 0.7, r * 0.4, a, jitter(c, R, 18), 0.9); }
      dab(g, x, y - r, r * 0.35, r * 0.35, 0, [250, 220, 120], 0.9);
    }
  });
  resetT(g);
}

// 水面：把水线以上的画面翻转作倒影，再叠水色和涟漪
function paintWater(g, w, wy, h, tint, R) {
  const tmp = grab(g, w, wy);
  g.save(); g.translate(0, wy * 2); g.scale(1, -1); g.globalAlpha = 0.7; g.filter = 'blur(1.5px)'; g.drawImage(tmp, 0, 0); g.restore();
  vgrad(g, 0, wy, w, h - wy, [[0, tint, 0.2], [1, tint, 0.6]]);
  for (let i = 0; i < (w * (h - wy)) / 90; i++) {
    const x = R() * w, y = wy + R() * (h - wy), d = (y - wy) / (h - wy);
    const lightRip = R() < 0.5;
    dab(g, x, y, 5 + d * 28, 0.6 + d * 1.4, 0, lightRip ? [235, 240, 245] : mixc(tint, [20, 30, 40], 0.4), lightRip ? 0.25 : 0.3);
  }
  resetT(g);
  vgrad(g, 0, wy - 2, w, 6, [[0, [40, 40, 40], 0], [0.5, [40, 40, 40], 0.25], [1, [40, 40, 40], 0]]);
}
