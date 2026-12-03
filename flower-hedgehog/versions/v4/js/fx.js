// 后期与动态特效：飘落物、水面闪光、光束、颗粒、暗角
function makeGrain() {
  const c = mkCanvas(512, 512), g = c.getContext('2d'), img = g.createImageData(512, 512), R = rng(99);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (R() - 0.5) * 90;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const GRAIN = makeGrain();

// 画纸肌理：斑驳的底色 + 纤维，固定不动（像颜料画在纸上）
function makePaperTex() {
  const c = mkCanvas(W, H), g = c.getContext('2d'), R = rng(314);
  g.fillStyle = '#f4ede0'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) glow(g, R() * W, R() * H, 40 + R() * 120, R() < 0.5 ? [226, 214, 196] : [255, 252, 244], 0.35);
  g.strokeStyle = 'rgba(150,130,100,0.10)';
  for (let i = 0; i < 2600; i++) {
    const x = R() * W, y = R() * H, a = R() * 6.28, l = 3 + R() * 10;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.5, y + Math.sin(a + 1) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return c;
}
const PAPER = makePaperTex();

function post(ctx, t, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.paper ?? 0.5; ctx.drawImage(PAPER, 0, 0); ctx.restore();
  // 胶片颗粒（每帧换位置）
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.grain ?? 0.22;
  const ox = Math.floor(rng(Math.floor(t * 24))() * 512), oy = Math.floor(rng(Math.floor(t * 24) + 5)() * 512);
  ctx.translate(-ox, -oy);
  for (let x = 0; x < W + 512; x += 512) for (let y = 0; y < H + 512; y += 512) ctx.drawImage(GRAIN, x, y);
  ctx.restore();
  // 暗角
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(30,20,30,0)'); v.addColorStop(1, `rgba(30,20,30,${o.vig ?? 0.38})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// 太阳辉光（叠加模式）
function sunGlow(ctx, x, y, r, c, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r, c, a); glow(ctx, x, y, r * 0.3, [255, 255, 240], a * 0.8);
  ctx.restore();
}

// 光束
function rays(ctx, x, y, t, c, a, n = 7, spread = 1.1, dir = 1.57) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = dir + (i / (n - 1) - 0.5) * spread + Math.sin(t * 0.3 + i) * 0.02;
    const w = 0.025 + 0.02 * Math.sin(i * 7.3), L = 1600;
    const gr = ctx.createLinearGradient(x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L);
    const al = a * (0.5 + 0.5 * Math.sin(t * 0.5 + i * 2.1));
    gr.addColorStop(0, rgb(c, al)); gr.addColorStop(1, rgb(c, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - w) * L, y + Math.sin(ang - w) * L);
    ctx.lineTo(x + Math.cos(ang + w) * L, y + Math.sin(ang + w) * L); ctx.fill();
  }
  ctx.restore();
}

// 水面闪光：沿太阳倒影带闪烁的小亮点
function glitter(ctx, cx, y0, y1, wd, t, c, n = 140) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const R = rng(500 + i), d = R(), y = lerp(y0, y1, d);
    const x = cx + (R() - 0.5) * wd * (0.3 + d);
    const a = Math.max(0, Math.sin(t * (2 + R() * 3) + R() * 6.28));
    ctx.fillStyle = rgb(c, a * 0.8);
    ctx.fillRect(x, y, 2 + d * 10 * R(), 1 + d * 1.5);
  }
  ctx.restore();
}

// 飘落物：kind = petal / leaf / snow / firefly / seed
function drift(ctx, t, kind, n, o = {}) {
  ctx.save();
  if (kind === 'firefly') ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const R = rng(7000 + i * 13 + kind.length * 1000);
    const z = 0.4 + R() * 0.9; // 远近
    const sw = W + 200, sh = H + 200;
    const vx = (o.vx ?? -30) * z, vy = (o.vy ?? 40) * z;
    const x = ((R() * sw + vx * t - (o.camX || 0) * z) % sw + sw) % sw - 100 + Math.sin(t * (0.8 + R()) + i) * 25 * z;
    const y = ((R() * sh + vy * t) % sh + sh) % sh - 100;
    if (kind === 'petal') {
      ctx.fillStyle = rgb(R() < 0.5 ? [250, 196, 210] : [255, 228, 234], 0.9);
      ctx.beginPath(); ctx.ellipse(x, y, 5 * z, 2.6 * z * Math.abs(Math.sin(t * 2 + i)) + 0.8, t * (1 + R()) + i, 0, 6.3); ctx.fill();
    } else if (kind === 'leaf') {
      ctx.fillStyle = rgb([[214, 84, 42], [234, 160, 60], [184, 60, 40]][i % 3], 0.95);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5 * (R() - 0.5) + i); ctx.scale(z, z * (0.3 + Math.abs(Math.sin(t * 2 + i)) * 0.7));
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, -7, 9, 0); ctx.quadraticCurveTo(0, 7, -9, 0); ctx.fill(); ctx.restore();
    } else if (kind === 'snow') {
      ctx.fillStyle = `rgba(255,255,255,${0.5 + z * 0.4})`;
      ctx.beginPath(); ctx.arc(x, y, 1 + z * 2.6, 0, 6.3); ctx.fill();
    } else if (kind === 'firefly') {
      const a = Math.max(0, Math.sin(t * (1.5 + R() * 2) + i * 3));
      glow(ctx, x, y * 0.5 + H * 0.45, 14 * z, [255, 236, 140], a * 0.8);
    } else {
      ctx.fillStyle = 'rgba(255,252,236,0.8)';
      ctx.beginPath(); ctx.arc(x, y, 1.5 * z, 0, 6.3); ctx.fill();
    }
  }
  ctx.restore();
}

// 远处飞鸟（V 字形小笔画）
function birds(ctx, t, x0, y0, n, vx) {
  ctx.save(); ctx.strokeStyle = 'rgba(60,50,70,0.7)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const R = rng(900 + i), x = x0 + R() * 120 + vx * t, y = y0 + R() * 50 + Math.sin(t + i) * 4;
    const f = Math.sin(t * 8 + i * 2) * 3, s = 3 + R() * 2;
    ctx.beginPath(); ctx.moveTo(x - s, y - f * 0.6); ctx.quadraticCurveTo(x - s * 0.4, y - 1, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - 1, x + s, y - f * 0.6); ctx.stroke();
  }
  ctx.restore();
}
