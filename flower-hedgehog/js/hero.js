// 主角：直立的老刺猬。双骨骼 IK 的腿和手臂，落脚锁地，头和背刺有跟随延迟，眼皮/瞳孔/嘴可表演
// st: { t, dist(已走距离/缩放), walk 0-1, season, lean, head, lid 0-1, gaze:[x,y], smile, sit, cart, flowers,
//       hand:[x,y] 近侧手目标（默认握车把）, hold 手里的花季节, look 'old'|'kid', breath }
const GRIP = [64, -60]; // 车把握点（角色坐标）
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.5);
  const base = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const e = [a[0] + Math.cos(base + dir * k) * l1, a[1] + Math.sin(base + dir * k) * l1];
  return [e, [a[0] + Math.cos(base) * d, a[1] + Math.sin(base) * d]];
}
function limb(g, pts, w0, w1, col, ink) { // 圆头粗线肢体 + 描边
  g.lineCap = 'round'; g.lineJoin = 'round';
  [[ink, 2], [col, 0]].forEach(([c, ex]) => {
    g.strokeStyle = rgb(c); g.lineWidth = (w0 + w1) / 2 + ex;
    g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); g.stroke();
  });
}
// 一圈背刺：沿椭圆从 a0 到 a1，三排错开，全部收成尖
function spines(g, cx, cy, rx, ry, a0, a1, n, len, seed, lag, ink) {
  const R = rng(seed), list = [];
  for (let row = 0; row < 4; row++) for (let i = 0; i < n; i++) {
    const u = (i + row * 0.5 % 1 + (R() - 0.5) * 0.5) / n, a = lerp(a0, a1, u), k = 1 - row * 0.2;
    const ends = 0.6 + 0.4 * Math.sin(clamp(u) * Math.PI);
    const l = len * ends * (0.8 + R() * 0.35) * (1 - row * 0.1), dir = a - 0.5 + lag * ends + (R() - 0.5) * 0.18;
    const bx = cx + Math.cos(a) * rx * k * 0.9, by = cy + Math.sin(a) * ry * k * 0.9;
    list.push([bx, by, bx + Math.cos(dir) * l, by + Math.sin(dir) * l, R()]);
  }
  list.forEach(q => taper(g, q[0], q[1], q[2], q[3], 5.8, 1.2, ink));
  list.forEach(q => {
    taper(g, q[0], q[1], q[2], q[3], 4.6, 0.3, mixc([78, 56, 42], [112, 82, 58], q[4]));
    taper(g, lerp(q[0], q[2], 0.5), lerp(q[1], q[3], 0.5), q[2], q[3], 2.6, 0.2, mixc([214, 190, 152], [246, 230, 198], q[4]));
  });
}
function drawHero(g, x, y, s, st) {
  const mouse = st.look === 'mouse', kid = st.look === 'kid' || mouse, INK = [62, 42, 34], skin = mouse ? [204, 190, 178] : kid ? [240, 212, 176] : [228, 198, 158], skinD = mouse ? [156, 140, 130] : [186, 148, 112];
  const ph = (st.dist || 0) / 46, w = st.walk ?? 1, sit = st.sit || 0, t = st.t;
  const breath = Math.sin(t * 2) * (1 - w) * 0.9 * (st.breath || 1);
  const bob = -2.6 * Math.cos(ph * Math.PI * 4 + 0.5) * w + breath;
  const lean = (st.lean ?? (0.17 * w)) + Math.sin(ph * Math.PI * 4) * 0.015 * w;
  const hip = [0, -27 + bob + sit * 13];
  const T = p => { const q = rot(p, lean); return [hip[0] + q[0], hip[1] + q[1]]; }; // 躯干坐标 → 角色坐标
  g.save(); g.translate(x, y); g.scale(s, s);
  // 腿：支撑相脚钉在地面，摆动相走弧线
  const foot = off => {
    if (sit) return [20 + off * 10, -2];
    const p = ((ph + off) % 1 + 1) % 1, S = 46;
    if (p < 0.6) return [lerp(4 + (off ? -5 : 5), 4 + 0.3 * S - p * S, w), -3];
    const u = (p - 0.6) / 0.4;
    return [lerp(4 + (off ? -5 : 5), 4 + lerp(-0.3, 0.3, ease(u)) * S, w), -3 - Math.sin(u * Math.PI) * 9 * w];
  };
  const leg = (off, far) => {
    const f = foot(off); f[1] += (st.slope || 0) * f[0]; const h = [hip[0] + (far ? 5 : -3), hip[1] + 3], col = far ? mixc(skinD, INK, 0.35) : skinD;
    const [k, e] = ik(h, [f[0], f[1] - 3], 16, 16, -1);
    limb(g, [h, k, e], 11, 9, col, INK);
    g.fillStyle = rgb(col); g.strokeStyle = rgb(INK); g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(f[0] + 5, f[1], 11, 5, sit ? -0.5 : clamp((-3 - f[1]) * 0.04, 0, 0.5), 0, 6.3); g.fill(); g.stroke();
  };
  // 花车可以单独倾斜（上下坡），手跟着车把走
  const cA = st.cartA || 0, cY = st.cartY || 0, G = [GRIP[0], GRIP[1] + clamp(cY * 0.3, -6, 6)], gi = rot([G[0] - 4 - 171, G[1] - cY], -cA); // 车把绕车厢转，手始终在胸前高度
  if (cA || cY) st.gl = [171 + gi[0], gi[1]];
  const grip = st.hand || (st.cart && !sit ? G : [26, -34 + sit * 10]);
  const arm = far => {
    const sh = T(far ? [16, -50] : [8, -48]), col = far ? mixc(skinD, INK, 0.3) : skin;
    const tgt = far ? (st.cart && !sit ? [G[0] + 3, G[1] - 3] : st.hand2 || [4, -36 + sit * 10]) : grip;
    const [e, h] = ik(sh, tgt, 27, 27, 1);
    limb(g, [sh, e, h], 10, 8, mouse ? (far ? [160, 126, 66] : [214, 176, 96]) : kid ? (far ? [150, 86, 66] : [198, 120, 92]) : far ? [70, 84, 80] : [96, 116, 106], INK);
    if (!far && st.hold != null) { taper(g, h[0], h[1] + 8, h[0] + 4, h[1] - 24, 2.4, 1.8, [84, 124, 66]); bloom(g, h[0] + 4, h[1] - 28, 11, st.hold, rng(5), c => c, 0.1); }
    if (far) st.palm2 = h; else st.palm = h;
    g.fillStyle = rgb(col); g.strokeStyle = rgb(INK); g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(h[0], h[1], 6, 5.4, 0, 0, 6.3); g.fill(); g.stroke();
  };
  leg(0.5, true); arm(true);
  if (st.cart) { g.save(); g.translate(171, cY); g.rotate(cA); g.translate(-171, 0); drawCart(g, st, c => c, rng(2024)); g.restore(); }
  // 躯干
  g.save(); g.translate(...hip); g.rotate(lean);
  const lag = Math.sin(ph * Math.PI * 4 - 1.1) * 0.09 * w + Math.sin(t * 1.3) * 0.02;
  if (mouse) limb(g, [[-14, 2], [-40, 6], [-52, -14 + Math.sin(t * 3) * 4]], 4, 3, skinD, INK); else spines(g, 0, -28, 29, 37, -1.75, -4.0, 24, kid ? 16 : 24, 61, lag, INK);
  const tg = g.createLinearGradient(-24, 0, 28, 0); tg.addColorStop(0, rgb(skinD)); tg.addColorStop(1, rgb(skin));
  g.fillStyle = tg; g.strokeStyle = rgb(INK); g.lineWidth = 1.4;
  g.beginPath(); g.ellipse(3, -27, 25, 35, 0, 0, 6.3); g.fill(); g.stroke();
  // 旧马甲
  g.save(); g.beginPath(); g.ellipse(3, -27, 25, 35, 0, 0, 6.3); g.clip();
  g.fillStyle = rgb(mouse ? [214, 176, 96] : kid ? [198, 120, 92] : [84, 106, 98]);
  g.beginPath(); g.moveTo(-40, -70); g.lineTo(12, -64); g.quadraticCurveTo(22, -30, 12, 4); g.lineTo(-40, 8); g.fill();
  const VR = rng(88); for (let i = 0; i < 46; i++) taper(g, -24 + VR() * 38, -60 + VR() * 62, -22 + VR() * 38, -56 + VR() * 62, 1, 0.3, VR() < 0.5 ? [60, 80, 76] : [116, 138, 124], kid ? 0 : 0.16);
  g.restore();
  g.strokeStyle = rgb(INK, 0.7); g.lineWidth = 1.2; g.beginPath(); g.moveTo(13, -60); g.quadraticCurveTo(22, -30, 12, 3); g.stroke();
  for (const by of [-40, -24, -8]) { g.fillStyle = 'rgb(226,190,110)'; g.beginPath(); g.arc(13.5 + (by === -24 ? 2 : 0), by, 2, 0, 6.3); g.fill(); }
  // 头：比身体晚约 2 帧。turn 0 = 正侧面，1 = 转向观众约 40 度
  const tn = st.turn || 0, X = v => v > 8 ? 8 + (v - 8) * (1 - 0.42 * tn) : v;
  g.translate(6, -60); g.rotate(-lean * 0.75 + (st.head || 0) + Math.sin(ph * Math.PI * 4 - 0.8) * 0.035 * w);
  if (!mouse) spines(g, 4, -14, 25, 24, -0.95, -3.75, 20, kid ? 14 : 22, 62, lag * 1.2, INK);
  g.fillStyle = rgb(skinD); g.strokeStyle = rgb(INK); g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(-7, mouse ? -34 : -22, mouse ? 15 : 7.5, mouse ? 16 : 8.5, -0.3, 0, 6.3); g.fill(); g.stroke();
  if (mouse) { g.fillStyle = 'rgb(232,176,168)'; g.beginPath(); g.ellipse(-6, -33, 9, 10, -0.3, 0, 6.3); g.fill(); }
  const hg = g.createRadialGradient(18, -22, 3, 10, -10, 40); hg.addColorStop(0, rgb(mixc(skin, [255, 248, 232], 0.5))); hg.addColorStop(1, rgb(skinD));
  g.fillStyle = hg; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-10, 4); g.bezierCurveTo(-20, -12, -10, -36, 10, -35); g.bezierCurveTo(24, -34, 26 + tn * 6, -22 - tn * 6, X(34) + tn * 8, -18 - tn * 3);
  g.quadraticCurveTo(X(46) + tn * 2, -14, X(45), -6); g.quadraticCurveTo(X(40), 1, X(28), 3); g.bezierCurveTo(16, 10, 0, 10, -10, 4); g.fill(); g.stroke();
  if (tn > 0.1) { g.strokeStyle = rgb(skinD, tn); g.beginPath(); g.moveTo(X(40), -17); g.quadraticCurveTo(X(26), -14, X(27), -4); g.stroke(); g.strokeStyle = rgb(INK); }
  const FR = rng(93); for (let i = 0; i < 60; i++) { const fx = -8 + FR() * 34, fy = -30 + FR() * 34; taper(g, fx, fy, fx - 5, fy + 2.4, 1.2, 0.2, FR() < 0.5 ? [160, 120, 86] : [250, 232, 204], 0.4); }
  g.fillStyle = 'rgba(222,110,92,0.32)'; g.beginPath(); g.ellipse(14, -3, 7, 4.5, 0, 0, 6.3); g.fill();
  g.fillStyle = rgb([44, 30, 28]); g.beginPath(); g.ellipse(X(46), -10, 5.4, 4.6, 0.2, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(X(45), -12, 1.8, 1.1, 0, 0, 6.3); g.fill();
  const sm = st.smile || 0; g.strokeStyle = rgb(INK); g.lineWidth = 1.5; // 嘴
  g.beginPath(); g.moveTo(X(40), -2); g.quadraticCurveTo(X(31), 3 + sm * 3, X(23), -1 - sm * 5); g.stroke();
  // 眼
  const [gx, gy] = st.gaze || [0, 0], bl = ((t + (kid ? 1.7 : 0.4)) % 3.7) < 0.1 && (st.smile || 0) < 0.45 && (st.lid ?? 0) < 0.4 ? 1 : 0, lid = Math.max(st.lid ?? (kid ? 0 : 0.18), bl), er = kid ? 6.2 : 5.4;
  const eye = (ex, ey, kx) => {
    g.save(); g.translate(ex, ey); g.scale(kx, 1);
    if (lid < 0.5) {
      g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, 0, er, er * 1.1, 0, 0, 6.3); g.fill();
      g.save(); g.clip();
      g.fillStyle = rgb([46, 30, 26]); g.beginPath(); g.arc(1 + gx * 2, gy * 2.2, er * 0.68, 0, 6.3); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(2.4 + gx * 2, -1.8 + gy * 2, 1.5, 0, 6.3); g.fill();
      const ly = -er * 1.1 + lid * er * 2.2; g.fillStyle = rgb(mixc(skin, skinD, 0.45)); g.beginPath(); g.moveTo(-9, -12); g.lineTo(9, -12); g.lineTo(9, ly - 1); g.quadraticCurveTo(0, ly + 2.4, -9, ly - 1); g.fill(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-9, ly - 1); g.quadraticCurveTo(0, ly + 2.4, 9, ly - 1); g.stroke();
      g.restore(); g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 0, er, er * 1.1, 0, 0, 6.3); g.stroke();
    } else { g.lineWidth = 2; g.beginPath(); g.arc(0, -1 + sm * 4, er, sm > 0.4 ? 3.5 : 0.3, sm > 0.4 ? 5.9 : 2.8); g.stroke(); }
    g.restore();
  };
  const ex1 = 19 - tn * 5, ex2 = 19 + tn * 14;
  if (tn > 0.25) eye(ex2, -20, 0.45 + tn * 0.35);
  eye(ex1, -19, 1);
  if (!kid) {
    taper(g, 9, -29 - (st.brow || 0) * 1.5, 20, -29.5, 2.4, 1, [250, 240, 224], 1, 2.5); // 白眉
    g.strokeStyle = 'rgb(150,108,52)'; g.lineWidth = 1.5; if (tn > 0.25) { g.beginPath(); g.ellipse(ex2 + 0.5, -19, 8 * (0.45 + tn * 0.35), 9, 0, 0, 6.3); g.stroke(); }
    g.beginPath(); g.arc(ex1 + 1, -18, 9.5, 0, 6.3); g.stroke();
    g.beginPath(); g.moveTo(ex1 - 8.5, -19); g.lineTo(-3, -23); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.1; g.beginPath(); g.arc(ex1 + 1, -18, 7.4, -2.5, -1.8); g.stroke();
  }
  if (st.season === 1 && !kid) { // 草帽戴在头顶
    g.save(); g.translate(5, -33); g.rotate(-0.16); g.strokeStyle = rgb(INK); g.lineWidth = 1.5;
    g.fillStyle = 'rgb(216,180,108)'; g.beginPath(); g.ellipse(0, 0, 34, 7, 0, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = 'rgb(230,198,128)'; g.beginPath(); g.moveTo(-18, -1); g.bezierCurveTo(-18, -24, 18, -24, 18, -1); g.quadraticCurveTo(0, 4, -18, -1); g.fill(); g.stroke();
    g.strokeStyle = 'rgb(176,62,48)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-17, -4); g.quadraticCurveTo(0, 1, 17, -4); g.stroke();
    g.strokeStyle = 'rgba(150,112,56,0.5)'; g.lineWidth = 0.8; for (let i = -28; i < 30; i += 5) { g.beginPath(); g.moveTo(i, -3); g.lineTo(i + 3, 4); g.stroke(); }
    g.restore();
  }
  g.restore();
  // 围巾绕在脖子上（头和身之间），尾端随走动摆
  if (st.season === 3) {
    const n = T([6, -60]); g.save(); g.translate(...n); g.rotate(lean * 0.6);
    const fl = Math.sin(t * 4) * 4 + w * 6, red = [184, 46, 44];
    limb(g, [[-12, 3], [-30, 10 - fl * 0.4], [-40, 24 - fl]], 11, 9, mixc(red, INK, 0.25), INK);
    g.fillStyle = rgb(red); g.strokeStyle = rgb(INK); g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(5, 4, 23, 8.5, 0.12, 0, 6.3); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(5, 4, 22, 7.8, 0.12, 0, 6.3); g.clip();
    g.strokeStyle = 'rgba(120,20,24,0.6)'; for (let i = -14; i < 26; i += 6) { g.beginPath(); g.moveTo(i, -2); g.lineTo(i + 2, 11); g.stroke(); } g.restore();
    g.restore();
  }
  leg(0, false); arm(false);
  g.restore();
}
