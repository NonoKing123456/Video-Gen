// 主角：戴眼镜的老刺猬，推着一车当季的花
const BLOOMS = [ // [外瓣, 花心, 大小]
  ['#f4a7bb', '#fbd5df', 13],  // 春：郁金香 / 樱枝
  ['#f5c542', '#7a4b22', 15],  // 夏：向日葵
  ['#e8762f', '#f6b04a', 14],  // 秋：菊
  ['#c8323f', '#f7d36b', 13],  // 冬：山茶 / 红梅
];

function drawCart(ctx, cx, cy, t, w, pos, n) {
  const wood = rgb(lerpC(hex('#a8774a'), hex('#4a4058'), n * 0.4));
  const dark = '#4b3324';
  // 花束
  const R = rng(77);
  for (let i = 0; i < 11; i++) {
    const bx = cx - 62 + R() * 124, h = 28 + R() * 34;
    const sway = Math.sin(t * 2.2 + i * 1.7) * 3;
    const top = [bx + sway, cy - 40 - h];
    brush(ctx, [[bx, cy - 38], [bx + sway * 0.5, cy - 40 - h * 0.5], top], 2.2, '#5d8a45', 2000 + i);
    for (let s = 0; s < 4; s++) {
      if (w[s] < 0.01) continue;
      const [outer, inner, size] = BLOOMS[s];
      const sz = size * (0.8 + R() * 0.0 + (i % 3) * 0.15);
      wash(ctx, top[0], top[1], sz, sz * (s === 0 ? 1.2 : 0.95), outer, 2100 + i * 4 + s, w[s]);
      wash(ctx, top[0], top[1], sz * 0.42, sz * 0.42, inner, 2200 + i * 4 + s, w[s]);
    }
  }
  // 车厢
  wash(ctx, cx, cy - 22, 78, 24, wood, 2300, 1);
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = wood; ctx.fillRect(cx - 72, cy - 42, 144, 38); ctx.restore();
  for (let k = 0; k < 3; k++) brush(ctx, [[cx - 70, cy - 32 + k * 12], [cx + 70, cy - 32 + k * 12]], 1.6, dark, 2310 + k, 0.5);
  wash(ctx, cx, cy - 4, 70, 10, '#ffffff', 2320, w[3] * 0.8);
  // 车把
  brush(ctx, [[cx - 70, cy - 36], [cx - 98, cy - 46]], 4, dark, 2330);
  // 轮子
  [cx - 40, cx + 40].forEach((wx, j) => {
    const r = 15, a0 = pos / r;
    ctx.save(); ctx.strokeStyle = dark; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(wx, cy + 4, r, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * r, cy + 4 - Math.sin(a) * r); ctx.lineTo(wx + Math.cos(a) * r, cy + 4 + Math.sin(a) * r); ctx.stroke();
    }
    ctx.restore();
  });
}

function drawHedgehog(ctx, t, w, pos) {
  const n = nightK(t);
  const walk = speedAt(t) / SPEED;
  const ph = pos * 0.085;
  const bob = Math.abs(Math.sin(ph)) * 3 * walk;
  const hx = 455, hy = 642 - bob;

  // 整体放大 1.4 倍（以脚下为基准）
  ctx.save(); ctx.translate(540, 662); ctx.scale(1.4, 1.4); ctx.translate(-540, -662);
  // 影子
  ctx.save(); ctx.fillStyle = 'rgba(60,40,30,0.18)';
  ctx.beginPath(); ctx.ellipse(540, 662, 170, 9, 0, 0, 7); ctx.fill(); ctx.restore();

  drawCart(ctx, 640, 646, t, w, pos, n);

  const fur = rgb(lerpC(hex('#7a5a3c'), hex('#3d3348'), n * 0.35));
  const spike = rgb(lerpC(hex('#4a3424'), hex('#262033'), n * 0.35));
  const skin = rgb(lerpC(hex('#ead0a6'), hex('#a89aa8'), n * 0.3));

  // 腿
  const step = Math.sin(ph) * 9 * walk;
  brush(ctx, [[hx - 16, hy - 10], [hx - 16 + step, hy + 14]], 6, spike, 2400);
  brush(ctx, [[hx + 16, hy - 10], [hx + 16 - step, hy + 14]], 6, spike, 2401);

  ctx.save();
  ctx.translate(hx, hy - 30); ctx.rotate(0.12 * walk + 0.04); // 微微前倾，像在使劲推车
  // 背刺
  const R = rng(2500);
  for (let k = 0; k < 46; k++) {
    const a = Math.PI * 0.92 + (k / 46) * Math.PI * 0.95;
    const len = 18 + R() * 10;
    const bx = Math.cos(a) * 40, by = Math.sin(a) * 28;
    brush(ctx, [[bx * 0.7, by * 0.7], [bx + Math.cos(a - 0.35) * len, by + Math.sin(a - 0.35) * len]], 3.2, spike, 2510 + k);
  }
  wash(ctx, 0, 0, 44, 30, fur, 2600, 1);
  for (let k = 0; k < 18; k++) { // 身上的短刺纹理
    const a = Math.PI * 1.05 + (k / 18) * Math.PI * 0.8;
    const bx = Math.cos(a) * 26, by = Math.sin(a) * 16;
    brush(ctx, [[bx, by], [bx + Math.cos(a - 0.4) * 12, by + Math.sin(a - 0.4) * 12]], 2, spike, 2610 + k, 0.7);
  }
  // 脸
  wash(ctx, 36, 6, 22, 16, skin, 2700, 1);
  wash(ctx, 54, 10, 10, 7, skin, 2701, 1);
  ctx.fillStyle = '#2a1d16'; ctx.beginPath(); ctx.arc(63, 9, 4, 0, 7); ctx.fill();
  const blink = (t % 4.3) < 0.15 ? 0.3 : 1;
  ctx.beginPath(); ctx.ellipse(38, -1, 2.6, 2.6 * blink, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 1.4; // 老花镜
  ctx.beginPath(); ctx.arc(39, -1, 7, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32, -2); ctx.lineTo(22, -6); ctx.stroke();
  wash(ctx, 34, 10, 5, 3, '#e89a8a', 2702, 0.6); // 腮红
  wash(ctx, 22, -18, 7, 6, skin, 2703, 1); // 耳朵
  // 手臂伸向车把
  brush(ctx, [[30, 14], [50, 12], [74, 4]], 5, spike, 2710);
  // 冬天的红围巾
  if (w[3] > 0.01) {
    wash(ctx, 24, 14, 14, 9, '#c63b3b', 2720, w[3]);
    const flap = Math.sin(t * 5) * 5;
    brush(ctx, [[16, 16], [0, 24 + flap * 0.4], [-14, 22 + flap]], 6, '#c63b3b', 2721, w[3]);
  }
  ctx.restore();
  ctx.restore();
}
