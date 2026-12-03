// 新机位用的角色画法：小鸟、俯视、背影，以及各场景的光
const LIGHT = {
  dusk: { dir: [0.9, -0.4], amb: [120, 70, 90], ambK: 0.2, key: [255, 206, 130], rim: 2, rimK: 0.9, shade: 0.5, dark: [40, 30, 70], sh: 0.4 },
  sunset: { dir: [0.75, -0.5], amb: [96, 48, 92], ambK: 0.4, key: [255, 200, 120], rim: 2.2, rimK: 1, shade: 0.45, dark: [50, 24, 76], sh: 0.45 },
  maple: { dir: [0.55, -0.8], amb: [214, 130, 60], ambK: 0.12, key: [255, 226, 160], rim: 2.6, rimK: 0.8, shade: 0.38, dark: [90, 36, 40], sh: 0.36 },
  snow: { dir: [0.8, -0.4], amb: [80, 84, 150], ambK: 0.3, key: [255, 196, 186], rim: 2, rimK: 0.75, shade: 0.4, dark: [40, 44, 104], sh: 0.35 },
  night: { dir: [0.9, -0.2], amb: [30, 40, 100], ambK: 0.42, key: [255, 190, 110], rim: 2.6, rimK: 0.9, shade: 0.4, dark: [16, 22, 66], sh: 0.4 },
  door: { dir: [1, -0.15], amb: [60, 40, 70], ambK: 0.22, key: [255, 206, 136], rim: 2.2, rimK: 0.9, shade: 0.6, dark: [26, 22, 60], sh: 0.45 },
};
function drawBird(g, x, y, s, o) {
  g.save(); g.translate(x, y); g.scale(s * (o.fx ?? (o.flip ? -1 : 1)), s); g.rotate(o.ang || 0);
  g.lineWidth = 1.2; g.strokeStyle = 'rgb(58,44,44)';
  if (!o.fly) { g.beginPath(); g.moveTo(-2, 8); g.lineTo(-3, 15); g.moveTo(3, 8); g.lineTo(3, 15); g.stroke(); }
  taper(g, -8, 2, -24, 6, 8, 3, [84, 104, 130]);
  g.fillStyle = 'rgb(104,128,156)'; g.beginPath(); g.ellipse(0, 0, 13, 10, -0.25, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = 'rgb(236,140,84)'; g.beginPath(); g.ellipse(5, 3, 8, 7, -0.2, 0, 6.3); g.fill();
  g.fillStyle = 'rgb(104,128,156)'; g.beginPath(); g.arc(10, -8, 7.4, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = 'rgb(244,186,72)'; g.beginPath(); g.moveTo(16, -10); g.lineTo(23, -7); g.lineTo(16, -5); g.fill();
  g.fillStyle = '#22181a'; g.beginPath(); g.arc(12, -9.5, 1.7, 0, 6.3); g.fill();
  g.save(); g.translate(-2, -3); g.rotate(o.fly ? Math.sin(o.t * 26) * 1.1 - 0.4 : 0.35);
  g.fillStyle = 'rgb(76,96,124)'; g.beginPath(); g.ellipse(-7, 0, o.fly ? 17 : 10, 5.4, 0, 0, 6.3); g.fill(); g.stroke(); g.restore();
  if (o.carry) { taper(g, 14, -2, 30, 4, 2, 1.6, [84, 124, 66]); g.save(); g.translate(34, 4); g.rotate(o.crot ?? 1.3); bloom(g, 0, 0, o.csz || 9, o.season || 0, rng(o.cseed || 998), c => c, 0); g.restore(); }
  g.restore();
}
// 小鸟取花：t0 飞到，t0+0.8 衔住，随后飞走。返回此刻车上应剩的花数
// 他看小鸟：先动眼，再转头，最后笑
function react(t, t0) { const T = t - t0, e = ease((T + 0.5) / 0.15), h = ease((T + 0.35) / 0.3), out = 1 - ease((T - 2.1) / 0.5), up = ease((T - 0.8) / 0.7); return { gaze: [e * out, (-0.2 - up * 0.8) * e * out], head: (-0.05 - up * 0.2) * h * out, smile: 0.15 + 0.85 * ease((T - 0.4) / 0.3) * (0.4 + 0.6 * out), lid: 0.18 - 0.12 * h * out }; }
function birdTake(c, env, hx, hy, s, n, t0, bs, season, dirOut = 1, light, tgt) {
  const T = env.t - t0, F = flowerAt(n - 1);
  if (T < -1 || T > 2.6) return T >= 0.8 ? n - 1 : n;
  const fx = hx + F.x * s, fy = hy + (-74 - F.h) * s, inn = ease((T + 1) / 1), go = clamp((T - 0.8) / 1.8), peck = T > 0.25 && T < 0.8 ? Math.sin((T - 0.25) / 0.55 * 3.14) : 0;
  const sx = fx + 18 * bs, sy = fy - 2 * bs;
  const bx = go ? sx + dirOut * go * go * 720 : lerp(sx + 480 * dirOut, sx, inn), by = go ? sy - Math.sin(go * 1.57) * 330 - go * go * 160 : lerp(sy - 300, sy, inn) - Math.sin(inn * 3.14) * 26 + peck * 5;
  let X = bx, Y = by, Z = bs; if (tgt && go) { const k = ease(go); X = lerp(sx, tgt[0], k); Y = lerp(sy, tgt[1], k) - Math.sin(go * 3.14) * 150; Z = bs * (1 - 0.8 * k); }
  const fx0 = dirOut > 0 ? -1 : 1, trn = ease((go - 0.02) / 0.1), face = (q => Math.sign(q || 1) * Math.max(0.4, Math.abs(q)))(lerp(fx0, -fx0, trn)), pull = T > 0.5 && T < 0.8 ? Math.sin((T - 0.5) / 0.3 * 9) * 3 : 0; // 先拽两下，再转身（约 5 帧）
  litSprite(c, g => { applyCam(g, env.cam, 1); drawBird(g, X - peck * 5 * bs, Y, Z, { t: env.t, fly: inn < 0.98 || go > 0, fx: face, ang: peck * 0.3 + pull * 0.05, carry: T >= 0.8, season, csz: F.sz * s / bs * 0.9, cseed: 900 + (n - 1) * 7, crot: lerp(0, 1.3, ease((T - 0.8) / 0.2)) }); }, Object.assign({ sh: 0 }, light || DAY));
  return T >= 0.8 ? n - 1 : n;
}
// 买到花的小田鼠：抱着一朵花走开
function customer(c, env, x, y, s, dir, season, light) {
  withCam(c, env.cam, 1, () => { c.fillStyle = 'rgba(28,20,44,0.28)'; c.beginPath(); c.ellipse(x, y, 34 * s, 4.5 * s, 0, 0, 6.3); c.fill(); });
  litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(x, y); g.scale(dir, 1); drawHero(g, 0, 0, s, { t: env.t, walk: 1, dist: x * dir / s, cart: false, look: 'mouse', hold: season, hand: [30, -50], smile: 1, lean: 0.06 }); }, light || DAY);
}
// 俯视：朝上走，花车在前
function drawTop(g, x, y, s, ang, st) {
  const ph = st.dist / 46, INK = [62, 42, 34];
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = 'rgba(40,16,30,0.3)'; g.beginPath(); g.ellipse(12, 10, 34, 34, 0, 0, 6.3); g.fill(); g.fillRect(-26, -178, 78, 110);
  g.fillStyle = 'rgb(60,44,34)'; [[-41, -152], [35, -152], [-41, -100], [35, -100]].forEach(([a, b]) => { g.beginPath(); g.roundRect(a, b, 6, 30, 3); g.fill(); });
  g.fillStyle = 'rgb(112,74,44)'; g.fillRect(-34, -184, 68, 114); g.strokeStyle = rgb(INK); g.lineWidth = 2; g.strokeRect(-34, -184, 68, 114);
  g.fillStyle = 'rgb(64,42,30)'; g.fillRect(-28, -178, 56, 102);
  limb(g, [[-22, -70], [-24, -50], [-22, -34]], 5, 5, [206, 156, 102], INK); limb(g, [[22, -70], [24, -50], [22, -34]], 5, 5, [206, 156, 102], INK);
  const R = rng(3); for (let i = 0; i < st.flowers; i++) { const fx = -14 + (i % 2) * 28 + (R() - 0.5) * 8, fy = -166 + i * 17; for (let k = 0; k < 4; k++) { const a = k * 1.6 + i; g.fillStyle = 'rgb(84,124,66)'; g.beginPath(); g.ellipse(fx + Math.cos(a) * 12, fy + Math.sin(a) * 12, 9, 4, a, 0, 6.3); g.fill(); } bloom(g, fx, fy, 14, st.season, rng(900 + i * 7), c => c, i); }
  g.fillStyle = 'rgb(176,112,54)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.4; g.beginPath(); g.ellipse(14, -84, 5, 6, 0.5, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = 'rgb(120,80,50)'; g.beginPath(); g.ellipse(11.5, -88, 5.4, 3.4, 0.5, 0, 6.3); g.fill(); // 田鼠给的橡果
  [[-1, 0], [1, 0.5]].forEach(([sd, o]) => { const f = Math.sin((ph + o) * 6.283) * 16; g.fillStyle = 'rgb(150,112,80)'; g.beginPath(); g.ellipse(sd * 15, f - 6, 8, 13, 0, 0, 6.3); g.fill(); g.strokeStyle = rgb(INK); g.lineWidth = 1.4; g.stroke(); });
  limb(g, [[-18, -6], [-26, -20], [-22, -36]], 9, 9, [84, 106, 98], INK); limb(g, [[18, -6], [26, -20], [22, -36]], 9, 9, [84, 106, 98], INK); [-1, 1].forEach(d => { g.fillStyle = 'rgb(228,198,158)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.4; g.beginPath(); g.arc(d * 22, -38, 5.6, 0, 6.3); g.fill(); g.stroke(); });
  g.rotate(Math.sin(ph * 6.283) * 0.06);
  g.fillStyle = 'rgb(96,120,110)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, 2, 27, 23, 0, 0, 6.3); g.fill(); g.stroke();
  const quill = (cy, r0, l, n, a0, a1, sd) => { const R2 = rng(sd); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + R2() * 0.5) / n), k = l * (0.85 + R2() * 0.3), q = [Math.cos(a) * r0, cy + Math.sin(a) * r0, Math.cos(a) * (r0 + k), cy + Math.sin(a) * (r0 + k)]; taper(g, ...q, 5.6, 1, INK); taper(g, ...q, 3.8, 0.3, [120, 90, 64]); taper(g, lerp(q[0], q[2], 0.45), lerp(q[1], q[3], 0.45), q[2], q[3], 2.4, 0.2, [248, 232, 202]); } };
  quill(6, 18, 18, 24, -0.1, 3.24, 71); quill(6, 9, 18, 18, 0, 3.14, 72); quill(4, 2, 16, 13, 0.1, 3.04, 73);
  quill(-18, 13, 12, 20, -0.5, 3.64, 74);
  g.fillStyle = 'rgb(196,158,122)'; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 16, -24, 6, 7, 0, 0, 6.3); g.fill(); g.stroke(); });
  g.fillStyle = 'rgb(240,214,176)'; g.beginPath(); g.moveTo(-16, -22); g.bezierCurveTo(-16, -36, -8, -44, 0, -50); g.bezierCurveTo(8, -44, 16, -36, 16, -22); g.bezierCurveTo(12, -10, -12, -10, -16, -22); g.fill(); g.stroke();
  quill(-16, 5, 9, 11, 0.2, 2.94, 75);
  g.strokeStyle = 'rgb(150,108,52)'; g.lineWidth = 2; [-1, 1].forEach(d => { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(d * 7.5, -33, 5.6, 4.6, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = 'rgb(46,30,26)'; g.beginPath(); g.arc(d * 7, -35, 2.2, 0, 6.3); g.fill(); });
  g.fillStyle = 'rgb(44,30,28)'; g.beginPath(); g.arc(0, -50, 4.2, 0, 6.3); g.fill();
  g.restore();
}
// 背影
function drawBack(g, x, y, s, st) {
  const ph = st.dist / 46, INK = [62, 42, 34], bob = -Math.abs(Math.sin(ph * 6.283)) * 3;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.translate(0, -24 - Math.abs(Math.sin(ph * 12.566)) * 1.2); g.scale(0.9, 0.9); // 车离得更远：抬高、缩小，随走动轻颠
  [-56, 56].forEach(a => { g.fillStyle = 'rgb(52,38,34)'; g.beginPath(); g.ellipse(a, -17, 5.5, 17, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgb(116,84,60)'; g.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { const yy = -17 + (((k * 7 + st.dist * 0.8) % 34 + 51) % 34 - 17); g.beginPath(); g.moveTo(a - 3.5, yy); g.lineTo(a + 3.5, yy); g.stroke(); } });
  g.fillStyle = 'rgb(140,94,58)'; g.strokeStyle = rgb(INK); g.lineWidth = 2; g.fillRect(-50, -74, 100, 48); g.strokeRect(-50, -74, 100, 48);
  for (let k = 1; k < 4; k++) { g.strokeStyle = 'rgba(70,42,28,0.7)'; g.beginPath(); g.moveTo(-50, -74 + k * 12); g.lineTo(50, -74 + k * 12); g.stroke(); }
  if ((st.season ?? 3) === 3) { g.fillStyle = 'rgb(246,248,255)'; g.beginPath(); g.ellipse(0, -75, 50, 5, 0, 0, 6.3); g.fill(); }
  if (st.season === 2) [[-44, 40], [-34, 62], [36, 58], [46, 36], [-48, 18], [30, 76]].slice(0, st.flowers).forEach(([fx, hh], i) => { taper(g, fx, -74, fx + 2, -74 - hh, 5, 4, [38, 64, 40]); taper(g, fx, -74, fx + 2, -74 - hh, 3.4, 2.6, [104, 154, 78]); bloom(g, fx + 2, -78 - hh, 12, 2, rng(900 + i * 7), c => c, Math.sin(st.t * 2 + i) * 0.1); });
  else { taper(g, 44, -74, 47, -110, 5, 4, [38, 64, 40]); taper(g, 44, -74, 47, -110, 3.4, 2.6, [104, 154, 78]); bloom(g, 47, -114, 12, 3, rng(2), c => c, Math.sin(st.t * 2) * 0.1); }
  g.restore();
  [-1, 1].forEach(d => limb(g, [[d * 40, -52], [d * 41, -48], [d * 42, -42]], 6, 6, [206, 156, 102], INK)); // 车把
  [[-1, 0], [1, 0.5]].forEach(([sd, o]) => { const u = Math.sin((ph + o) * 6.283); limb(g, [[sd * 9, -20], [sd * 10, -12], [sd * 9, -3 - Math.max(0, u) * 7]], 12, 11, [160, 122, 90], INK); });
  g.translate(0, bob); g.rotate(Math.sin(ph * 6.283) * 0.05);
  [-1, 1].forEach(d => { limb(g, [[d * 22, -66], [d * 46, -64], [d * 42, -47]], 11, 10, [84, 106, 98], INK); g.fillStyle = 'rgb(228,198,158)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.4; g.beginPath(); g.ellipse(d * 42, -44, 6.4, 5.6, 0, 0, 6.3); g.fill(); g.stroke(); });
  // 背刺：从上到下一排压一排，都朝下外侧
  const rows = (cy0, cy1, rx, n, len, seed) => {
    const R = rng(seed), q = [], N = 12;
    for (let r = 0; r < N; r++) { const v = r / (N - 1), cy = lerp(cy0, cy1, v), hw = rx * Math.sqrt(Math.max(0.06, 1 - Math.pow(v * 1.9 - 0.95, 2))); for (let i = 0; i < n; i++) { const u = ((i + (r % 2) * 0.5 + R() * 0.4) / n - 0.5) * 2, px = u * hw, a = Math.PI / 2 - u * 0.95 + (v < 0.18 ? -u * 1.1 : 0); q.push([px, cy, px + Math.cos(a) * len, cy + Math.sin(a) * len * (0.8 + R() * 0.3), R()]); } }
    q.forEach(k => { taper(g, k[0], k[1], k[2], k[3], 6, 1.4, INK); taper(g, k[0], k[1], k[2], k[3], 4.2, 0.3, mixc([84, 62, 46], [118, 88, 62], k[4])); taper(g, lerp(k[0], k[2], 0.5), lerp(k[1], k[3], 0.5), k[2], k[3], 2.4, 0.2, mixc([206, 182, 146], [244, 228, 198], k[4])); });
  };
  g.fillStyle = 'rgb(84,62,46)'; g.beginPath(); g.ellipse(0, -50, 30, 37, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgb(84,106,98)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-29, -56); g.quadraticCurveTo(-32, -24, -22, -14); g.quadraticCurveTo(0, -8, 22, -14); g.quadraticCurveTo(32, -24, 29, -56); g.fill(); g.stroke(); rows(-82, -46, 26, 12, 16, 71);
  g.fillStyle = 'rgb(196,158,122)'; g.strokeStyle = rgb(INK); g.lineWidth = 1.6; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 22, -112, 7, 8.5, d * 0.3, 0, 6.3); g.fill(); g.stroke(); });
  g.fillStyle = 'rgb(84,62,46)'; g.beginPath(); g.ellipse(0, -100, 24, 24, 0, 0, 6.3); g.fill(); rows(-122, -86, 23, 11, 15, 81);
  for (let i = 0; i < 13; i++) { const a = -2.75 + i * 0.196; taper(g, Math.cos(a) * 20, -102 + Math.sin(a) * 19, Math.cos(a) * 36, -102 + Math.sin(a) * 35, 5.4, 0.6, INK); taper(g, Math.cos(a) * 21, -102 + Math.sin(a) * 20, Math.cos(a) * 35, -102 + Math.sin(a) * 34, 3.4, 0.2, [206, 182, 146]); }
  if ((st.season ?? 3) === 3) limb(g, [[-22, -78], [0, -70], [22, -78]], 13, 13, [184, 46, 44], INK); if ((st.season ?? 3) === 3) limb(g, [[8, -74], [16, -58], [12 + Math.sin(st.t * 4) * 3, -42]], 11, 9, [160, 36, 38], INK);
  g.restore();
}
