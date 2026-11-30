// 实时草丛：每帧重新计算弯曲，风会一阵阵从画面上扫过
// 按"深度带 × 颜色桶"合并路径，每个桶只调用一次 fill，几千根草也能流畅
function makeGrass(seed, o) {
  const R = rng(seed), bands = [];
  const NB = o.bands || 4, NC = 8;
  for (let b = 0; b < NB; b++) {
    const buckets = Array.from({ length: NC }, () => []);
    const n = Math.floor(o.count / NB);
    for (let i = 0; i < n; i++) {
      const d = (b + R()) / NB; // 0 远 → 1 近
      const y = lerp(o.y0, o.y1, d) + (R() - 0.5) * 6;
      const len = lerp(o.len[0], o.len[1], d) * (0.55 + R() * 0.75);
      const k = clamp(R() * 0.75 + (1 - d) * 0.35);
      buckets[Math.min(NC - 1, Math.floor(k * NC))].push({
        x: R() * o.w, y, len, w: lerp(o.wid[0], o.wid[1], d) * (0.7 + R() * 0.6),
        lean: (R() - 0.5) * 0.5 + (o.lean || 0), ph: R() * 6.28, soft: 0.6 + R() * 0.8,
        fl: o.flowers && R() < o.flowerRate ? o.flowers[Math.floor(R() * o.flowers.length)] : null,
        hi: R() < 0.4, // 草尖受光
        dry: R() < (o.dry ?? 0.08), // 混进少量枯黄的草
      });
    }
    bands.push(buckets);
  }
  const dryC = o.dryCol || [214, 196, 130];
  return { o, bands, cols: Array.from({ length: NC }, (_, i) => tri(o.pal, (i + 0.5) / NC)), dryC,
    hiC: mixc(o.pal[2], [255, 250, 220], 0.35) };
}

function drawGrass(ctx, f, t, offX, o2 = {}) {
  const amp = o2.wind ?? 1, tint = o2.tint, tk = o2.tintK || 0;
  const C = c => tk ? mixc(c, tint, tk) : c;
  const flowers = [], his = [], drys = [];
  // 草丛深处的暗部，填满草叶之间的空隙
  const o = f.o, y0 = lerp(o.y0, o.y1, 0.15);
  const gr = ctx.createLinearGradient(0, y0 - 20, 0, H);
  gr.addColorStop(0, rgb(C(o.pal[0]), 0)); gr.addColorStop(0.35, rgb(C(o.pal[0]), 0.85)); gr.addColorStop(1, rgb(C(mixc(o.pal[0], [10, 20, 20], 0.4)), 1));
  ctx.fillStyle = gr; ctx.fillRect(-200, y0 - 20, W + 400, H - y0 + 220);
  // 枯草（细长）和受光草尖，各合并成一条路径
  const strip = (list, col) => {
    ctx.fillStyle = rgb(C(col)); ctx.beginPath();
    for (const [x, y, cx, cy, tx, ty, w] of list) {
      ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(cx - w * 0.3, cy, tx, ty); ctx.quadraticCurveTo(cx + w * 0.3, cy, x + w / 2, y);
    }
    ctx.fill();
  };
  for (const buckets of f.bands) {
    buckets.forEach((list, ci) => {
      ctx.fillStyle = rgb(C(f.cols[ci]));
      ctx.beginPath();
      for (const b of list) {
        const x = b.x - offX;
        if (x < -60 || x > W + 60) continue;
        // 风：持续的轻摆 + 一阵阵扫过的强风
        const gust = Math.pow(Math.max(0, Math.sin(b.x * 0.0035 - t * 1.3)), 3);
        const sway = (Math.sin(t * 1.9 + b.ph) * 0.18 + Math.sin(t * 0.8 + b.x * 0.006) * 0.25 + gust * 0.9) * amp * b.soft;
        const a = -Math.PI / 2 + b.lean + sway;
        const tx = x + Math.cos(a) * b.len, ty = b.y + Math.sin(a) * b.len * (1 - gust * 0.15 * amp);
        const cx = x + Math.cos(a) * b.len * 0.15, cy = b.y - b.len * 0.55;
        if (b.dry) { drys.push([x, b.y, cx, cy, tx, ty, b.w * 0.6]); continue; }
        ctx.moveTo(x - b.w / 2, b.y);
        ctx.quadraticCurveTo(cx - b.w * 0.3, cy, tx, ty);
        ctx.quadraticCurveTo(cx + b.w * 0.3, cy, x + b.w / 2, b.y);
        if (b.hi) his.push([lerp(x, cx, 0.5), lerp(b.y, cy, 0.9), cx, cy, tx, ty, b.w * 0.35]);
        if (b.fl) flowers.push([tx, ty, b.fl, b.w]);
      }
      ctx.fill();
    });
    strip(drys, f.dryC); strip(his, f.hiC); drys.length = 0; his.length = 0; // 每个深度带画完就画它的枯草和高光
  }
  // 草尖上的小花
  for (const [x, y, c, w] of flowers) {
    const r = 1.2 + w * 0.9;
    ctx.fillStyle = rgb(C(c));
    for (let p = 0; p < 5; p++) { const a = p * 1.257; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, 0, 6.3); ctx.fill(); }
    ctx.fillStyle = rgb(C([250, 222, 120])); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 6.3); ctx.fill();
  }
}
