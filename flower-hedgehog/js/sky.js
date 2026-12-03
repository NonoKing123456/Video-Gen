// 天空资产：高耸的积云（体积感）、晚霞层云、山坡小树
// 积云画法：先排出一堆"云团球"，再在它们的并集里铺几万笔小笔触，
// 每一笔按它所在云团的法线方向和光源算明暗 —— 云团之间自然融合，不会像气泡
// o: { lit, mid, shade, light:[lx,ly] 指向光源, rim }
function paintTower(g, cx, base, wd, ht, o, R) {
  const puffs = [];
  const levels = 10;
  for (let lv = 0; lv < levels; lv++) {
    const t = lv / (levels - 1);
    const rowW = wd * (0.5 + 0.5 * Math.sin((1 - t) * Math.PI * 0.7)) * (1 - t * 0.5);
    const n = 2 + Math.floor(rowW / 85);
    for (let i = 0; i < n; i++) {
      const r = (ht / levels) * (1.0 + Math.pow(R(), 2) * 2.4) * (1 - t * 0.25);
      puffs.push([cx + (R() - 0.5) * rowW * 0.8 + Math.sin(t * 2.5) * wd * 0.06, base - t * ht + (R() - 0.5) * 18, r]);
    }
  }
  // 只保留最大的一块连通云团（去掉飘在外面的小球）
  const seen = new Set(); let bestC = [];
  puffs.forEach((_, i0) => {
    if (seen.has(i0)) return;
    const q = [i0], comp = []; seen.add(i0);
    while (q.length) {
      const a = q.pop(); comp.push(puffs[a]);
      puffs.forEach((p, b) => { if (!seen.has(b) && Math.hypot(p[0] - puffs[a][0], p[1] - puffs[a][1]) < (p[2] + puffs[a][2]) * 0.8) { seen.add(b); q.push(b); } });
    }
    if (comp.length > bestC.length) bestC = comp;
  });
  puffs.length = 0; puffs.push(...bestC);
  // 每个云团的上沿再长出几个小卷云，让轮廓更碎
  puffs.slice().forEach(([x, y, r]) => {
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (R() - 0.5) * 2.6;
      puffs.push([x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, r * (0.28 + R() * 0.24)]);
    }
  });
  const L = o.light, top = base - ht * 1.3;
  const bx = Math.floor(cx - wd * 0.9), bw = Math.ceil(wd * 1.8), by = Math.floor(top - 40), bh = Math.ceil(base + 60 - by);
  // 剪影遮罩：所有云团的并集，底部切平
  const m = mkCanvas(bw, bh), mg = m.getContext('2d');
  mg.fillStyle = '#fff'; mg.beginPath();
  puffs.forEach(([x, y, r]) => { mg.moveTo(x - bx + r, y - by); mg.arc(x - bx, y - by, r, 0, 6.3); });
  mg.fill(); mg.clearRect(0, base + 14 - by, bw, bh);
  // 两个尺度的模糊"密度场"：大尺度决定整体体积，小尺度只在边缘带出卷曲
  const blurOf = px => { const c = mkCanvas(bw, bh), cg = c.getContext('2d'); cg.filter = `blur(${px}px)`; cg.drawImage(m, 0, 0); return cg.getImageData(0, 0, bw, bh).data; };
  const M = mg.getImageData(0, 0, bw, bh).data, D1 = blurOf(Math.max(6, ht * 0.16)), D2 = blurOf(Math.max(2, ht * 0.035));
  const at = (D, x, y) => D[((clamp(y | 0, 0, bh - 1)) * bw + clamp(x | 0, 0, bw - 1)) * 4 + 3] / 255;
  // 底色
  const tc = mkCanvas(bw, bh), tg = tc.getContext('2d');
  tg.drawImage(m, 0, 0); tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = rgb(mixc(o.shade, o.mid, 0.55)); tg.fillRect(0, 0, bw, bh);
  g.save(); g.filter = 'blur(1.5px)'; g.drawImage(tc, bx, by); g.restore();
  const N = (bw * bh) / 5;
  for (let i = 0; i < N; i++) {
    const lx = R() * bw, ly = R() * bh;
    if (at(M, lx, ly) < 0.5) continue;
    const gx = (at(D1, lx + 6, ly) - at(D1, lx - 6, ly)) + (at(D2, lx + 3, ly) - at(D2, lx - 3, ly)) * 0.7;
    const gy = (at(D1, lx, ly + 6) - at(D1, lx, ly - 6)) + (at(D2, lx, ly + 3) - at(D2, lx, ly - 3)) * 0.7;
    const nl = Math.hypot(gx, gy) || 1e-6, str = clamp(nl * 5);
    const nx = -gx / nl, ny = -gy / nl; // 指向云外
    const y = ly + by, hgt = 1 - clamp((y - top) / (base - top));
    // 所在小云团自己的朝光面（减弱后叠加，形成内部的卷曲层次）
    let bv = 0, lnx = 0, lny = 0;
    for (const p of puffs) {
      const dx = lx + bx - p[0], dy = y - p[1], v = 1 - Math.hypot(dx, dy) / p[2];
      if (v > bv) { bv = v; lnx = dx / p[2]; lny = dy / p[2]; }
    }
    const loc = (lnx * L[0] + lny * L[1]) * Math.min(1, bv * 2.5);
    let k = 0.4 + (nx * L[0] + ny * L[1]) * str * 0.5 + loc * 0.38 + hgt * 0.3;
    if (y > base - 20) k -= 0.22 * clamp((y - base + 20) / 34); // 平底更暗
    k = clamp(k + (R() - 0.5) * 0.1);
    dab(g, lx + bx, y, 3 + R() * 4, 1.2 + R() * 1.4, Math.atan2(ny, nx) + Math.PI / 2, jitter(tri([o.shade, o.mid, o.lit], k), R, 7), 0.55);
  }
  resetT(g);
}

// 层云 / 晚霞的长条笔触
function paintStreaks(g, w, y0, y1, n, cols, R, a = 0.4) {
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, R()), x = R() * w, len = 60 + R() * 220;
    const c = cols[Math.floor(R() * cols.length)];
    for (let k = 0; k < 8; k++)
      dab(g, x + k * len * 0.14, y + (R() - 0.5) * 4, len * 0.18, 1 + R() * 2.5, (R() - 0.5) * 0.03, jitter(c, R, 12), a * (0.5 + R() * 0.5));
  }
  resetT(g);
}

// 山坡上散落的圆形小树
function paintTreeDots(g, inside, bx, by, bw, bh, n, pal, R, size = 1) {
  for (let i = 0; i < n; i++) {
    const x = bx + R() * bw, y = by + R() * bh;
    if (!inside(x, y)) continue;
    const r = (3 + R() * 5) * size * (0.6 + (y - by) / bh * 0.8);
    g.fillStyle = 'rgba(20,30,30,0.25)'; g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.7, r, r * 0.35, 0, 0, 6.3); g.fill();
    for (let k = 0; k < 7; k++) {
      const a = R() * 6.28, rr = R() * r * 0.6;
      const lit = clamp(0.5 - Math.sin(a) * 0.4 - Math.cos(a) * 0.2 + (R() - 0.5) * 0.3);
      dab(g, x + Math.cos(a) * rr, y - r * 0.4 + Math.sin(a) * rr, r * 0.55, r * 0.45, 0, jitter(tri(pal, lit), R, 12), 0.95);
    }
    resetT(g);
  }
}
