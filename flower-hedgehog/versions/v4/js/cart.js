// 花车：木板车厢 + 辐条轮 + 当季花束
function bloom(ctx, x, y, r, season, R, C, sway) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  ctx.strokeStyle = rgb(C([80, 34, 30]), 0.5); ctx.lineWidth = 0.9;
  if (season === 0) { // 郁金香：三片杯状花瓣
    const pal = [[[236, 120, 150], [250, 190, 206]], [[250, 236, 240], [255, 255, 255]], [[245, 196, 90], [255, 228, 150]]][Math.floor(R() * 3)];
    [-0.45, 0.45, 0].forEach((a, i) => {
      ctx.fillStyle = rgb(C(i === 2 ? pal[1] : pal[0]));
      ctx.beginPath(); ctx.ellipse(Math.sin(a) * r * 0.45, 0, r * 0.55, r, a * 0.5, 0, 6.3); ctx.fill(); ctx.stroke();
    });
  } else if (season === 1) { // 向日葵
    for (let p = 0; p < 14; p++) {
      const a = p / 14 * 6.28;
      ctx.fillStyle = rgb(C(p % 2 ? [246, 196, 50] : [252, 214, 80]));
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.55, r * 0.2, a, 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = rgb(C([96, 58, 30])); ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgb(C([130, 84, 40])); ctx.beginPath(); ctx.arc(-r * 0.12, -r * 0.12, r * 0.25, 0, 6.3); ctx.fill(); ctx.stroke();
  } else if (season === 2) { // 菊：细长花瓣两圈
    const base = R() < 0.5 ? [232, 120, 50] : [240, 176, 60];
    for (let ring = 0; ring < 2; ring++) for (let p = 0; p < 18; p++) {
      const a = p / 18 * 6.28 + ring * 0.17, rr = r * (1 - ring * 0.35);
      ctx.fillStyle = rgb(C(mixc(base, [255, 230, 160], ring * 0.5)));
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr * 0.55, Math.sin(a) * rr * 0.55, rr * 0.5, rr * 0.11, a, 0, 6.3); ctx.fill(); ctx.stroke();
    }
  } else { // 山茶：圆瓣 + 金黄花蕊
    for (let p = 0; p < 6; p++) {
      const a = p / 6 * 6.28;
      ctx.fillStyle = rgb(C(p % 2 ? [196, 40, 54] : [220, 60, 70]));
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.55, 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = rgb(C([250, 214, 100])); ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, 6.3); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function flowerAt(i) { const R = rng(500 + i * 13); R(); return { x: 110 + ((i * 0.618 + 0.35) % 1) * 122, h: 30 + R() * 44, bend: (R() - 0.5) * 8, sz: 10 + R() * 4 }; }

function drawCart(ctx, st, C, R) {
  const wood = C([166, 112, 66]), woodDk = C([102, 64, 38]), woodLt = C([206, 156, 102]);
  // 花束（在车厢后面先画茎叶）
  const blooms = [], total = st.flowers ?? 15;
  for (let i = 0; i < Math.min(15, total); i++) {
    const F = flowerAt(i), sway = Math.sin(st.t * 1.8 + i * 1.3) * 0.08, tx = F.x + Math.sin(sway) * F.h, ty = -74 - F.h;
    taper(ctx, F.x, -70, tx, ty, 6, 4.6, C([38, 64, 40]), 1, F.bend);
    taper(ctx, F.x, -70, tx, ty, 4, 3, C([104, 154, 78]), 1, F.bend);
    ctx.fillStyle = rgb(C([92, 140, 70])); ctx.strokeStyle = rgb(C([38, 64, 40])); ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(lerp(F.x, tx, 0.5) + 6, lerp(-70, ty, 0.5), 9, 3.5, -0.6, 0, 6.3); ctx.fill(); ctx.stroke();
    blooms.push([tx, ty, F.sz, sway, i]);
  }
  blooms.sort((a, b) => a[1] - b[1]).forEach(b => bloom(ctx, b[0], b[1], b[2], st.season, rng(900 + b[4] * 7), C, b[3]));
  // 车厢
  ctx.fillStyle = rgb(wood); ctx.fillRect(100, -80, 142, 50);
  for (let k = 0; k < 4; k++) { // 木板
    ctx.fillStyle = rgb(k % 2 ? woodLt : wood, 0.5); ctx.fillRect(100, -80 + k * 12.5, 142, 11);
    ctx.fillStyle = rgb(woodDk); ctx.fillRect(100, -80 + k * 12.5 + 11, 142, 1.5);
  }
  for (let k = 0; k < 18; k++) { // 木纹
    const yy = -78 + R() * 46, xx = 104 + R() * 110;
    taper(ctx, xx, yy, xx + 16 + R() * 20, yy + (R() - 0.5) * 2, 1, 0.4, woodDk, 0.4);
  }
  ctx.fillStyle = rgb(woodDk);
  ctx.fillRect(98, -82, 6, 54); ctx.fillRect(238, -82, 6, 54); ctx.fillRect(98, -84, 146, 5);
  ctx.fillStyle = rgb(woodDk); ctx.fillRect(98, -31, 146, 3.5);
  ctx.strokeStyle = rgb(C([62, 42, 34])); ctx.lineWidth = 2; ctx.strokeRect(98, -84, 146, 56); // 描边
  ctx.fillStyle = 'rgba(30,20,20,0.25)'; ctx.fillRect(100, -36, 142, 6); // 车厢底部阴影
  if (st.season === 3) { ctx.fillStyle = 'rgba(244,247,255,0.95)'; ctx.beginPath(); ctx.ellipse(170, -84, 74, 5, 0, 0, 6.3); ctx.fill(); }
  // 车把
  const gEnd = st.rest ? [66, -4] : st.gl || [GRIP[0] - 4, GRIP[1]]; limb(ctx, [[104, -42], [(104 + gEnd[0]) / 2, (-42 + gEnd[1]) / 2], gEnd], 5, 5, woodLt, C([62, 42, 34])); // 直木车把
  // 轮子
  [130, 212].forEach(wx => {
    const r = 17, a0 = (st.dist || 0) / r;
    ctx.strokeStyle = rgb(C([60, 44, 34])); ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(wx, -17, r, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = rgb(woodLt, 0.6); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(wx, -17, r - 2.5, 3.6, 5.2); ctx.stroke();
    ctx.strokeStyle = rgb(C([80, 58, 40])); ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const a = a0 + k * Math.PI / 6;
      ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * r, -17 - Math.sin(a) * r); ctx.lineTo(wx + Math.cos(a) * r, -17 + Math.sin(a) * r); ctx.stroke();
    }
    ctx.fillStyle = rgb(C([60, 44, 34])); ctx.beginPath(); ctx.arc(wx, -17, 3.5, 0, 6.3); ctx.fill();
  });
}
