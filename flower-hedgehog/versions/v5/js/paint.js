// 绘画引擎：随机数、噪声、颜色、笔触
const W = 1280, H = 720, DUR = 60;
const Q = typeof location !== 'undefined' && new URLSearchParams(location.search).has('lo') ? 1 : 1.5; // 1.5 倍 = 1920x1080；?lo 用 720p 快速预览

function rng(seed) {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeIO = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const jitter = (c, R, k) => { const d = (R() - 0.5) * k; return [c[0] + d + (R() - 0.5) * k * 0.4, c[1] + d, c[2] + d + (R() - 0.5) * k * 0.4]; };
// 三段色：0 暗部 → 0.5 中间调 → 1 亮部
const tri = (p, k) => k < 0.5 ? mixc(p[0], p[1], k * 2) : mixc(p[1], p[2], (k - 0.5) * 2);

// 一维值噪声 + 分形叠加（山脊、地形用）
function hash1(i, seed) {
  let h = (i * 374761393 + seed * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise1(x, seed) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash1(i, seed), hash1(i + 1, seed), u);
}
function fbm(x, seed, oct = 5) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let o = 0; o < oct; o++) { s += a * noise1(x * f, seed + o * 17); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// 高清画布：坐标按逻辑尺寸写，像素自动乘 Q
function hiCanvas(w, h) { const c = mkCanvas(Math.round(w * Q), Math.round(h * Q)), g = c.getContext('2d'); g.__q = Q; g.scale(Q, Q); return c; }

// 椭圆笔触（大量调用，用 setTransform 提速）
function dab(g, x, y, len, wid, ang, c, a) {
  const co = Math.cos(ang), si = Math.sin(ang);
  const q = g.__q || 1; g.setTransform(co * q, si * q, -si * q, co * q, x * q, y * q);
  g.globalAlpha = a; g.fillStyle = rgb(c);
  g.beginPath(); g.ellipse(0, 0, len, wid, 0, 0, 6.3); g.fill();
}
function resetT(g) { const q = g.__q || 1; g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; }

// 锥形笔画：树枝、草叶、刺
function taper(g, x0, y0, x1, y1, w0, w1, c, a = 1, bend = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend, wm = (w0 + w1) / 4;
  g.globalAlpha = a; g.fillStyle = rgb(c);
  g.beginPath();
  g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
  g.quadraticCurveTo(mx + nx * wm, my + ny * wm, x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  g.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  g.quadraticCurveTo(mx - nx * wm, my - ny * wm, x0 - nx * w0 / 2, y0 - ny * w0 / 2);
  g.closePath(); g.fill();
  g.globalAlpha = 1;
}

// 在区域里铺满笔触
function fillDabs(g, n, bx, by, bw, bh, inside, colorAt, sizeAt, angAt, R, alpha = [0.55, 0.4]) {
  for (let i = 0; i < n; i++) {
    const x = bx + R() * bw, y = by + R() * bh;
    if (!inside(x, y)) continue;
    const s = sizeAt(x, y);
    dab(g, x, y, s * (1 + R() * 0.6), s * 0.38 * (1 + R() * 0.4), angAt(x, y) + (R() - 0.5) * 0.5,
      colorAt(x, y), alpha[0] + R() * alpha[1]);
  }
  resetT(g);
}

function vgrad(g, x, y, w, h, stops) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([p, c, a = 1]) => gr.addColorStop(p, rgb(c, a)));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgb(c, a)); gr.addColorStop(1, rgb(c, 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
// 把一层整体虚化（景深）
function blurLayer(c, px) {
  const t = mkCanvas(c.width, c.height), g = t.getContext('2d');
  g.filter = `blur(${px * Q}px)`; g.drawImage(c, 0, 0);
  const g2 = c.getContext('2d'); g2.save(); g2.setTransform(1, 0, 0, 1, 0, 0);
  if (g2.getImageData(1, 1, 1, 1).data[3] < 250) g2.clearRect(0, 0, c.width, c.height); // 不透明底板保留原图垫边
  g2.drawImage(t, 0, 0); g2.restore();
}
