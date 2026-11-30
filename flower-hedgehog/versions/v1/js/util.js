// 基础工具：随机数、颜色、季节权重、手绘笔触
const W = 1280, H = 720, DUR = 60;
let BOIL = 0; // 手绘"抖线"帧序号（每秒8次，3帧循环）

function rng(seed) {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

const hexCache = {};
function hex(c) { return hexCache[c] || (hexCache[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))); }
// 按权重混合多个 hex 颜色，返回 [r,g,b]
function mixA(cols, w) {
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < cols.length; i++) { const c = hex(cols[i]); r += c[0] * w[i]; g += c[1] * w[i]; b += c[2] * w[i]; }
  return [r, g, b];
}
const lerpC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// 四季权重：每季15秒，交界处4秒渐变
function seasonWeights(t) {
  const w = [];
  for (let i = 0; i < 4; i++) {
    const s = i * 15;
    const rise = i === 0 ? 1 : ease((t - (s - 2)) / 4);
    const fall = i === 3 ? 1 : 1 - ease((t - (s + 13)) / 4);
    w.push(rise * fall);
  }
  return w;
}

// 不规则圆形路径（水彩色块的轮廓）
function blobPath(ctx, x, y, rx, ry, seed, n = 14) {
  const R = rng(seed), J = rng(seed * 31 + BOIL * 977 + 7);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = (0.82 + R() * 0.3) * (1 + (J() - 0.5) * 0.06);
    pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my);
  }
  const p0 = pts[0], q0 = pts[1];
  ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + q0[0]) / 2, (p0[1] + q0[1]) / 2);
  ctx.closePath();
}

// 水彩晕染：三层半透明叠色 + 加深的边缘
function wash(ctx, x, y, rx, ry, col, seed, a = 1) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.fillStyle = col;
  for (let k = 0; k < 3; k++) {
    ctx.globalAlpha = a * (k === 0 ? 0.55 : 0.3);
    const s = 1 - k * 0.1;
    blobPath(ctx, x + k * rx * 0.04, y - k * ry * 0.05, rx * s, ry * s, seed + k * 101);
    ctx.fill();
  }
  ctx.globalAlpha = a * 0.45; ctx.strokeStyle = col; ctx.lineWidth = 1.3;
  blobPath(ctx, x, y, rx, ry, seed); ctx.stroke();
  ctx.restore();
}

// 毛笔线：两遍略有偏移的描边
function brush(ctx, pts, w, col, seed, a = 1) {
  if (a <= 0.01) return;
  const J = rng(seed * 13 + BOIL * 389 + 3);
  ctx.save();
  ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = w * (pass ? 0.55 : 1);
    ctx.beginPath();
    pts.forEach((p, i) => {
      const jx = (J() - 0.5) * w * 0.5, jy = (J() - 0.5) * w * 0.5;
      if (i) ctx.lineTo(p[0] + jx, p[1] + jy); else ctx.moveTo(p[0] + jx, p[1] + jy);
    });
    ctx.stroke();
  }
  ctx.restore();
}

// 纸张肌理（只生成一次）
function makePaper() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), R = rng(42);
  g.fillStyle = '#f3ead8'; g.fillRect(0, 0, W, H);
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  g.globalAlpha = 0.08; g.strokeStyle = '#8a7a60';
  for (let i = 0; i < 700; i++) {
    const x = R() * W, y = R() * H, a = R() * Math.PI;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke();
  }
  return c;
}
