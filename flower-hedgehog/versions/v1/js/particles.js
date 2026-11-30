// 四季飘落物：春花瓣、夏光点、秋落叶、冬雪（按时间直接算位置，可任意跳帧）
function field(i, seed, t, vx, vy, pos, par) {
  const R = rng(seed + i * 17);
  const sw = W + 200, sh = H + 200;
  const x = ((R() * sw + vx * t - pos * par) % sw + sw) % sw - 100;
  const y = ((R() * sh + vy * t) % sh + sh) % sh - 100;
  return [x, y, R(), R()];
}

function drawParticles(ctx, t, w, pos) {
  const n = nightK(t);
  ctx.save();
  // 春：樱花瓣
  if (w[0] > 0.01) for (let i = 0; i < 45; i++) {
    const [x, y, r, q] = field(i, 3000, t, -20 - r0(i) * 30, 35 + r0(i) * 25, pos, 0.9);
    ctx.globalAlpha = w[0] * 0.85;
    ctx.fillStyle = q > 0.5 ? '#f7b8c8' : '#fbd9e2';
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 1.5 + i) * 20, y, 5 + r * 3, 2.5 + r * 1.5, t * (1 + r) + i, 0, 7);
    ctx.fill();
  }
  // 夏：漂浮的光点（蒲公英绒毛）
  if (w[1] > 0.01) for (let i = 0; i < 35; i++) {
    const [x, y, r] = field(i, 3100, t, 10, -12 - r0(i) * 10, pos, 0.6);
    ctx.globalAlpha = w[1] * (0.45 + 0.4 * Math.sin(t * 2 + i));
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 15, y, 2 + r * 2.5, 0, 7); ctx.fill();
  }
  // 秋：落叶
  if (w[2] > 0.01) for (let i = 0; i < 40; i++) {
    const [x, y, r, q] = field(i, 3200, t, -40 - r0(i) * 40, 50 + r0(i) * 30, pos, 0.9);
    ctx.globalAlpha = w[2] * 0.9;
    ctx.fillStyle = q < 0.33 ? '#d9542a' : q < 0.66 ? '#e9a23b' : '#b8412a';
    ctx.save(); ctx.translate(x + Math.sin(t * 1.2 + i) * 30, y); ctx.rotate(t * 2 * (r - 0.5) + i);
    ctx.scale(1, Math.abs(Math.sin(t * 2 + i)) * 0.7 + 0.3);
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -7, 8, 0); ctx.quadraticCurveTo(0, 7, -8, 0); ctx.fill();
    ctx.restore();
  }
  // 冬：雪，越到结尾越密
  if (w[3] > 0.01) {
    const cnt = 60 + Math.floor(60 * n);
    for (let i = 0; i < cnt; i++) {
      const [x, y, r] = field(i, 3300, t, -8, 30 + r0(i) * 40, pos, 0.7 + r0(i) * 0.4);
      ctx.globalAlpha = w[3] * (0.6 + r * 0.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.8 + i) * 18, y, 1.5 + r * 3, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
const r0 = i => rng(4000 + i)();
