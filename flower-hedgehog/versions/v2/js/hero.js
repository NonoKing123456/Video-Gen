// 主角：戴老花镜的老刺猬 + 花车（实时绘制，可放大到特写）
// st: { t, walk(0-1), phase, season(0-3), lean, light:[lx,ly], tint:[r,g,b], tintK, cart(bool), sit(bool) }
function drawHero(ctx, x, y, s, st) {
  const R = rng(2024), J = rng(7 + Math.floor(st.t * 8) % 3);
  const C = c => st.tintK ? mixc(c, st.tint, st.tintK) : c;
  const L = st.light || [-0.6, -0.8];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // 影子
  ctx.fillStyle = 'rgba(30,20,30,0.22)';
  ctx.beginPath(); ctx.ellipse(st.cart ? 80 : 0, 2, st.cart ? 170 : 60, 7, 0, 0, 6.3); ctx.fill();
  if (st.cart) drawCart(ctx, st, C, R);
  const bob = Math.abs(Math.sin(st.phase)) * 3 * st.walk + (st.sit ? Math.sin(st.t * 1.6) * 1.2 : 0);
  // 腿
  const sw = Math.sin(st.phase) * 10 * st.walk;
  const leg = C([58, 40, 30]);
  if (!st.sit) {
    taper(ctx, -22, -18 - bob, -22 + sw, 0, 9, 7, leg);
    taper(ctx, 24, -18 - bob, 24 - sw, 0, 9, 7, leg);
  }
  ctx.save(); ctx.translate(0, -44 - bob + (st.sit ? 12 : 0)); ctx.rotate(st.lean || 0);
  // 背刺：三层，根部深褐、尖端奶白，朝光一侧加亮
  const spines = [];
  for (let layer = 0; layer < 4; layer++) {
    const rr = 1 - layer * 0.15, n = [110, 96, 80, 60][layer];
    for (let k = 0; k < n; k++) {
      const a = Math.PI * 0.86 + (k / n) * Math.PI * 1.12 + (R() - 0.5) * 0.06;
      const bx = Math.cos(a) * 50 * rr * 0.82, by = Math.sin(a) * 36 * rr * 0.82;
      const dir = a - 0.5 - (J() - 0.5) * 0.05, len = (26 + R() * 12) * rr;
      spines.push([layer, a, bx, by, bx + Math.cos(dir) * len, by + Math.sin(dir) * len]);
    }
  }
  // 描边：最外层的刺先画一遍加粗的深色剪影
  const INK = C([38, 24, 20]);
  ctx.fillStyle = rgb(C([92, 66, 46])); ctx.beginPath(); ctx.ellipse(0, 0, 44, 32, 0, 0, 6.3); ctx.fill();
  for (const [layer, a, bx, by, ex, ey] of spines) if (layer === 0) taper(ctx, bx, by, ex + Math.cos(a) * 1.5, ey + Math.sin(a) * 1.5, 8.5, 3, INK);
  for (const [layer, a, bx, by, ex, ey] of spines) {
    const lit = clamp(0.5 + (Math.cos(a) * L[0] + Math.sin(a) * L[1]) * 0.6);
    taper(ctx, bx, by, ex, ey, 5.5, 1, C(mixc([52, 36, 26], [96, 70, 48], lit * 0.6 + layer * 0.1)));
    const tx = lerp(bx, ex, 0.62), ty = lerp(by, ey, 0.62);
    taper(ctx, tx, ty, ex, ey, 2.6, 0.6, C(mixc([226, 206, 172], [255, 244, 220], lit)), 0.95);
  }
  // 脸部描边
  ctx.strokeStyle = rgb(INK); ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(34, 6, 30, 24, -0.15, -1.9, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(62, 12, 16, 11, 0.1, -1.6, 1.9); ctx.stroke();
  // 身体与脸
  const fur = ctx.createRadialGradient(30 + L[0] * 10, -6 + L[1] * 10, 4, 30, 0, 44);
  fur.addColorStop(0, rgb(C([238, 214, 178]))); fur.addColorStop(1, rgb(C([176, 140, 104])));
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(34, 6, 30, 24, -0.15, 0, 6.3); ctx.fill();
  ctx.beginPath(); ctx.ellipse(62, 12, 16, 11, 0.1, 0, 6.3); ctx.fill();
  for (let k = 0; k < 40; k++) { // 脸上的绒毛
    const a = R() * 6.28, r = Math.sqrt(R()) * 26;
    taper(ctx, 34 + Math.cos(a) * r, 6 + Math.sin(a) * r * 0.8, 34 + Math.cos(a) * r - 4, 6 + Math.sin(a) * r * 0.8 + 2, 1.4, 0.3, C([150, 116, 84]), 0.5);
  }
  // 鼻子
  ctx.fillStyle = rgb(C([34, 24, 22])); ctx.beginPath(); ctx.ellipse(77, 12, 6, 5, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(75, 10, 1.6, 0, 6.3); ctx.fill();
  // 眼睛 + 老花镜
  const blink = (st.t % 4.1) < 0.14 ? 0.15 : 1;
  ctx.fillStyle = rgb(C([30, 22, 20])); ctx.beginPath(); ctx.ellipse(48, -2, 4, 4.4 * blink, 0, 0, 6.3); ctx.fill();
  if (blink > 0.5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(46.6, -3.6, 1.4, 0, 6.3); ctx.fill(); }
  ctx.strokeStyle = rgb(C([120, 86, 40])); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(49, -2, 9, 0, 6.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -4); ctx.lineTo(22, -12); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(49, -2, 6.5, -2.4, -1.6); ctx.stroke();
  // 耳朵、腮红
  ctx.fillStyle = rgb(C([206, 164, 124])); ctx.beginPath(); ctx.ellipse(26, -18, 7, 6, -0.3, 0, 6.3); ctx.fill();
  ctx.fillStyle = 'rgba(230,120,110,0.35)'; ctx.beginPath(); ctx.ellipse(46, 14, 6, 3.5, 0, 0, 6.3); ctx.fill();
  // 手臂（推车 / 坐着时垂下）
  const hand = st.cart && !st.sit ? [86, 4] : [52, 30];
  taper(ctx, 38, 22, hand[0], hand[1], 8, 6, C([150, 112, 80]));
  ctx.fillStyle = rgb(C([120, 86, 60])); ctx.beginPath(); ctx.arc(hand[0], hand[1], 4.5, 0, 6.3); ctx.fill();
  // 季节配饰：夏天草帽，冬天红围巾
  if (st.season === 1) {
    ctx.fillStyle = rgb(C([222, 190, 120])); ctx.beginPath(); ctx.ellipse(22, -30, 38, 8, -0.12, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22, -38, 20, 13, -0.12, 3.14, 6.3); ctx.fill();
    ctx.fillStyle = rgb(C([180, 60, 50])); ctx.fillRect(4, -36, 36, 4);
    for (let k = 0; k < 14; k++) taper(ctx, -10 + k * 5, -32, -8 + k * 5, -28, 1, 1, C([180, 146, 84]), 0.6);
  }
  if (st.season === 3) {
    ctx.fillStyle = rgb(C([186, 46, 46])); ctx.beginPath(); ctx.ellipse(30, 24, 22, 9, -0.1, 0, 6.3); ctx.fill();
    for (let k = 0; k < 5; k++) taper(ctx, 14 + k * 8, 18, 14 + k * 8, 30, 2, 2, C([150, 30, 34]), 0.7);
    const fl = Math.sin(st.t * 6) * 6;
    taper(ctx, 12, 26, -24, 34 + fl, 12, 7, C([186, 46, 46]), 1, fl * 0.6);
  }
  ctx.restore();
  ctx.restore();
}
