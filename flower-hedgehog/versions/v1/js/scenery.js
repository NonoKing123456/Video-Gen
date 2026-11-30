// 场景：天空、日月、山、树、房子、道路（四季配色 春/夏/秋/冬）
const PAL = {
  skyTop: ['#f6cfc6', '#8ec9e6', '#ef9e62', '#6b7aa0'],
  skyBot: ['#fdf0dc', '#e6f3ec', '#fbe0b6', '#cfd3df'],
  far:    ['#cfdcbc', '#9cc5a0', '#d4a06c', '#e3e8f0'],
  near:   ['#a8c68e', '#679f6a', '#b5743f', '#cdd6e2'],
  ground: ['#e3cfa2', '#d2bc86', '#c4955f', '#f2f4f8'],
  road:   ['#cdb487', '#bfa46e', '#a97b4b', '#dde2ea'],
};
const nightK = t => ease((t - 47) / 9);

// 镜头位置：匀速前进，52秒后减速，56秒停下
const SPEED = 62;
function camPos(t) {
  if (t <= 52) return SPEED * t;
  const u = Math.min(t, 56) - 52;
  return SPEED * 52 + SPEED * (u - u * u / 8);
}
const speedAt = t => t <= 52 ? SPEED : SPEED * Math.max(0, 1 - (t - 52) / 4);
const HOUSE_X = SPEED * 54 + 930;

function drawSky(ctx, t, w, pos) {
  const n = nightK(t);
  const top = lerpC(mixA(PAL.skyTop, w), hex('#1c2442'), n);
  const bot = lerpC(mixA(PAL.skyBot, w), hex('#5a6483'), n);
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.8);
  g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // 星星
  if (n > 0.02) {
    const R = rng(7);
    for (let i = 0; i < 90; i++) {
      const x = R() * W, y = R() * H * 0.5, tw = 0.6 + 0.4 * Math.sin(t * 3 + i);
      ctx.fillStyle = `rgba(255,250,230,${n * tw * 0.9})`;
      ctx.beginPath(); ctx.arc(x, y, 0.8 + R() * 1.4, 0, 7); ctx.fill();
    }
  }
  // 太阳 / 月亮
  const sx = w[0] * 260 + w[1] * 640 + w[2] * 990 + w[3] * 1040;
  const sy = w[0] * 170 + w[1] * 105 + w[2] * 250 + w[3] * 150;
  const sr = w[0] * 48 + w[1] * 42 + w[2] * 72 + w[3] * 34;
  const sc = mixA(['#fff1d0', '#fffbe6', '#f7874a', '#f6f1df'], w);
  const glow = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 4);
  glow.addColorStop(0, rgb(sc, 0.55)); glow.addColorStop(1, rgb(sc, 0));
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  wash(ctx, sx, sy, sr, sr, rgb(sc), 11, 0.95);

  // 云
  for (let i = 0; i < 6; i++) {
    const R = rng(300 + i);
    const span = W + 500;
    const x = ((R() * span + t * 8 - pos * 0.05) % span + span) % span - 250;
    const y = 70 + R() * 170, s = 0.7 + R() * 0.6;
    const ca = (0.55 - n * 0.35);
    for (let k = 0; k < 4; k++) wash(ctx, x + k * 45 * s, y + Math.sin(k * 2) * 8, 55 * s, 22 * s, '#ffffff', 310 + i * 10 + k, ca);
  }
}

// 起伏山脊
function ridge(ctx, pos, par, base, amp, seed, col, a) {
  const off = pos * par;
  const yAt = x => {
    const wx = x + off;
    return base - amp * (0.5 * Math.sin(wx * 0.004 + seed) + 0.3 * Math.sin(wx * 0.011 + seed * 2) + 0.2 * Math.sin(wx * 0.027 + seed * 3))
      + Math.sin(wx * 0.3 + BOIL * 2) * 0.8;
  };
  ctx.save(); ctx.fillStyle = rgb(col);
  for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = pass ? a * 0.35 : a;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, yAt(x) - pass * 5);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawHills(ctx, t, w, pos) {
  const n = nightK(t);
  const dark = hex('#2a3352');
  ridge(ctx, pos, 0.12, 400, 70, 1.3, lerpC(mixA(PAL.far, w), dark, n * 0.6), 0.9);
  ridge(ctx, pos, 0.35, 480, 55, 4.1, lerpC(mixA(PAL.near, w), dark, n * 0.55), 0.95);
}

// 树：树干 + 四季树冠
const CANOPY = [
  ['#f4b6c4', '#f9d3dc', '#e99ab0'],   // 春：樱花
  ['#6fa35a', '#8dbb6a', '#4f8a4a'],   // 夏：浓绿
  ['#d9622b', '#eba23e', '#b8412a'],   // 秋：枫红
];
function drawTree(ctx, x, y, s, w, seed, n) {
  const trunk = rgb(lerpC(hex('#6b4a35'), hex('#2b2a3a'), n * 0.5));
  brush(ctx, [[x, y], [x - 3 * s, y - 60 * s], [x + 2 * s, y - 115 * s]], 11 * s, trunk, seed);
  brush(ctx, [[x, y - 70 * s], [x - 35 * s, y - 115 * s]], 5 * s, trunk, seed + 1);
  brush(ctx, [[x + 1, y - 85 * s], [x + 38 * s, y - 128 * s]], 5 * s, trunk, seed + 2);
  const R = rng(seed);
  const spots = [];
  for (let k = 0; k < 7; k++) spots.push([x + (R() - 0.5) * 95 * s, y - 120 * s - R() * 60 * s, (28 + R() * 18) * s]);
  for (let i = 0; i < 3; i++) {
    if (w[i] < 0.01) continue;
    spots.forEach((p, k) => wash(ctx, p[0], p[1], p[2], p[2] * 0.85, CANOPY[i][k % 3], seed * 10 + k, w[i] * (1 - n * 0.3)));
  }
  if (w[3] > 0.01) { // 冬：枝头积雪
    brush(ctx, [[x - 35 * s, y - 115 * s], [x - 55 * s, y - 140 * s]], 3 * s, trunk, seed + 3, w[3]);
    brush(ctx, [[x + 38 * s, y - 128 * s], [x + 50 * s, y - 155 * s]], 3 * s, trunk, seed + 4, w[3]);
    [[-35, -118], [38, -131], [2, -118], [-52, -140], [48, -155]].forEach((o, k) =>
      wash(ctx, x + o[0] * s, y + o[1] * s, 14 * s, 6 * s, '#ffffff', seed + 50 + k, w[3]));
  }
}

function drawTrees(ctx, t, w, pos) {
  const par = 0.75, gap = 230, n = nightK(t);
  const first = Math.floor((pos * par - 200) / gap);
  for (let i = first; i < first + 9; i++) {
    const R = rng(900 + i);
    const wx = i * gap + R() * 120;
    if (wx > 3150 && wx < 3650) continue; // 给房子留出空地
    const x = wx - pos * par;
    if (x < -150 || x > W + 150) continue;
    drawTree(ctx, x, 552 + R() * 12, 0.8 + R() * 0.45, w, 1000 + i, n);
  }
}

// 终点：雪中小屋
function drawHouse(ctx, t, w, pos) {
  const x = HOUSE_X - pos;
  if (x < -300 || x > W + 300) return;
  const y = 575, n = nightK(t);
  wash(ctx, x, y - 55, 95, 60, '#b98d68', 700, 1);
  ctx.save(); ctx.fillStyle = '#c79b74'; ctx.fillRect(x - 85, y - 105, 170, 100); ctx.restore();
  brush(ctx, [[x - 115, y - 100], [x, y - 175], [x + 115, y - 100]], 14, '#7a3b2e', 701);
  ctx.save(); ctx.fillStyle = '#7a3b2e'; ctx.beginPath();
  ctx.moveTo(x - 112, y - 100); ctx.lineTo(x, y - 172); ctx.lineTo(x + 112, y - 100); ctx.closePath(); ctx.fill(); ctx.restore();
  wash(ctx, x - 30, y - 150, 60, 12, '#ffffff', 702, 0.95 * w[3]);
  wash(ctx, x + 45, y - 125, 50, 10, '#ffffff', 703, 0.95 * w[3]);
  // 烟囱和炊烟
  ctx.save(); ctx.fillStyle = '#6a3a2c'; ctx.fillRect(x + 50, y - 175, 20, 45); ctx.restore();
  for (let k = 0; k < 5; k++) {
    const p = ((t * 0.35 + k / 5) % 1);
    wash(ctx, x + 60 + p * 40 + Math.sin(p * 6 + k) * 8, y - 185 - p * 120, 10 + p * 22, 8 + p * 14, '#e8e8f0', 720 + k, 0.5 * (1 - p));
  }
  // 门与暖窗
  ctx.save(); ctx.fillStyle = '#5a3a28'; ctx.fillRect(x - 60, y - 70, 34, 65); ctx.restore();
  const lit = 0.5 + 0.5 * ease((t - 53) / 3);
  const g = ctx.createRadialGradient(x + 35, y - 55, 5, x + 35, y - 55, 110);
  g.addColorStop(0, `rgba(255,205,110,${0.55 * lit * (0.4 + n)})`); g.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 100, y - 170, 270, 230);
  ctx.save(); ctx.fillStyle = `rgba(255,214,120,${0.7 + 0.3 * lit})`; ctx.fillRect(x + 15, y - 75, 40, 36); ctx.restore();
  brush(ctx, [[x + 35, y - 75], [x + 35, y - 39]], 3, '#5a3a28', 730);
  brush(ctx, [[x + 15, y - 57], [x + 55, y - 57]], 3, '#5a3a28', 731);
}

function drawGround(ctx, t, w, pos) {
  const n = nightK(t), dark = hex('#3a4260');
  const gc = lerpC(mixA(PAL.ground, w), dark, n * 0.45);
  const rc = lerpC(mixA(PAL.road, w), dark, n * 0.45);
  ctx.save();
  ctx.fillStyle = rgb(gc); ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 562 + Math.sin((x + pos) * 0.01) * 6);
  ctx.lineTo(W, H); ctx.fill();
  ctx.fillStyle = rgb(rc); ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 618 + Math.sin((x + pos) * 0.006) * 4);
  ctx.lineTo(W, H); ctx.fill();
  ctx.restore();
  // 车辙
  const rut = rgb(lerpC(rc, hex('#5a4630'), 0.35));
  for (let i = 0; i < 12; i++) {
    const x = ((i * 140 - pos) % (W + 140) + W + 140) % (W + 140) - 70;
    brush(ctx, [[x, 662 + (i % 3) * 14], [x + 60, 664 + (i % 3) * 14]], 2.5, rut, 800 + i, 0.5);
  }
  // 路边小花 / 雪堆
  const fl = [['#f6a9bd', '#ffffff'], ['#f4c542', '#7aa7d8'], ['#e07a35', '#c9a04a']];
  for (let i = 0; i < 22; i++) {
    const R = rng(1200 + i);
    const x = ((i * 64 + R() * 30 - pos) % (W + 100) + W + 100) % (W + 100) - 50;
    const y = 585 + R() * 22;
    for (let s = 0; s < 3; s++) wash(ctx, x, y, 6, 5, fl[s][i % 2], 1300 + i, w[s] * (1 - n * 0.4));
    wash(ctx, x, y + 4, 24, 8, '#ffffff', 1400 + i, w[3] * 0.9);
  }
}

// 前景草丛（比主角更快的视差）
function drawForeground(ctx, t, w, pos) {
  const n = nightK(t);
  const col = rgb(lerpC(mixA(['#6f8f4e', '#3f7a45', '#8a5a2e', '#b8c2d2'], w), hex('#262c44'), n * 0.5));
  for (let i = 0; i < 10; i++) {
    const R = rng(1500 + i);
    const span = W + 300;
    const x = ((i * 170 + R() * 80 - pos * 1.35) % span + span) % span - 150;
    for (let k = 0; k < 5; k++) {
      const bx = x + k * 7, h = 30 + R() * 40;
      brush(ctx, [[bx, H + 5], [bx + 4 + Math.sin(t * 2 + k) * 3, H - h * 0.6], [bx + 10 + Math.sin(t * 2 + k) * 5, H - h]], 3, col, 1600 + i * 5 + k, 0.85);
    }
    wash(ctx, x + 15, H - 4, 40, 14, '#ffffff', 1700 + i, w[3] * 0.95);
  }
}
