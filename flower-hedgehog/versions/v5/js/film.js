// 片子主控：预绘各镜头图层 → 视差相机 → 转场 → 播放
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
cv.width = W * Q; cv.height = H * Q; ctx.__q = Q; ctx.scale(Q, Q);
const buf = hiCanvas(W, H), bctx = buf.getContext('2d');

// 视差相机：par 越大移动越多、推镜头时放大越多
function applyCam(c, cam, par) {
  const z = 1 + (cam.z - 1) * Math.min(par, 1.6);
  c.translate(W / 2, H / 2); c.scale(z, z);
  c.translate(-W / 2 - cam.x * par, -H / 2 - cam.y * par);
}
function withCam(c, cam, par, fn) { c.save(); applyCam(c, cam, par); fn(); c.restore(); }
// 带相机的实时草丛（横向位移交给草丛自己算，便于裁剪）
function liveGrass(c, f, env, par, o) {
  c.save(); applyCam(c, { x: 0, y: env.cam.y, z: env.cam.z }, par);
  drawGrass(c, f, env.t, env.cam.x * par, o); c.restore();
}
// 角色统一打光：离屏画角色 → 环境色 → 暗面 → 朝光侧亮边 → 合成；脚下两层影子
const HL = hiCanvas(W, H), hg = HL.getContext('2d'), RM = hiCanvas(W, H), rg2 = RM.getContext('2d');
// 角色笔触：和背景同一种椭圆笔触做成的明暗纹理，固定在角色身上
const BRUSH = (() => { const c = mkCanvas(700, 700), g = c.getContext('2d'), R = rng(77); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 700, 700); for (let i = 0; i < 5200; i++) { const v = R() < 0.5 ? 60 + R() * 40 : 170 + R() * 60; dab(g, R() * 700, R() * 700, 6 + R() * 12, 1.4 + R() * 2.2, -0.6 + (R() - 0.5) * 0.9, [v, v, v], 0.35); } resetT(g); return c; })();
// o: { dir:[x,y] 指向光, amb:[r,g,b], ambK, key:[r,g,b], rim 像素, rimK, shade 0-1, sh 影子浓度, cast 影长 }
function litSprite(c, draw, o) {
  resetT(hg); resetT(rg2); hg.globalAlpha = 1; hg.globalCompositeOperation = 'source-over'; hg.clearRect(0, 0, W, H);
  hg.save(); draw(hg); hg.restore();
  const [lx, ly] = o.dir;
  rg2.globalCompositeOperation = 'copy'; rg2.drawImage(HL, 0, 0, W, H);
  rg2.globalCompositeOperation = 'source-in'; rg2.fillStyle = rgb(o.key); rg2.fillRect(0, 0, W, H);
  rg2.globalCompositeOperation = 'destination-out'; rg2.drawImage(HL, -lx * (o.rim || 3), -ly * (o.rim || 3), W, H);
  rg2.globalCompositeOperation = 'source-over'; const ed = (o.rim || 3) + 2; // 角色被画框切断处不是轮廓，去掉假亮边
  rg2.clearRect(0, 0, ed, H); rg2.clearRect(W - ed, 0, ed, H); rg2.clearRect(0, 0, W, ed); rg2.clearRect(0, H - ed, W, ed);
  hg.globalCompositeOperation = 'source-atop';
  if (o.ambK) { hg.globalAlpha = o.ambK; hg.globalCompositeOperation = 'source-atop'; hg.fillStyle = rgb(o.amb); hg.fillRect(0, 0, W, H); hg.globalAlpha = 1; }
  if (o.shade && o.box) { // 沿光向的明暗过渡
    const [bx, by, br] = o.box, gr = hg.createLinearGradient(bx + lx * br, by + ly * br, bx - lx * br, by - ly * br);
    gr.addColorStop(0, rgb(o.key, o.shade * 0.45)); gr.addColorStop(0.45, rgb(o.key, 0)); gr.addColorStop(0.55, rgb(o.dark || [40, 30, 70], 0)); gr.addColorStop(1, rgb(o.dark || [40, 30, 70], o.shade));
    hg.fillStyle = gr; hg.fillRect(0, 0, W, H);
  }
  hg.globalAlpha = o.rimK ?? 0.6; hg.drawImage(RM, 0, 0, W, H);
  if (o.tex) { // 笔触叠加：只落在角色范围内
    rg2.globalCompositeOperation = 'copy'; rg2.drawImage(HL, 0, 0, W, H); rg2.globalCompositeOperation = 'source-in'; const ts = 700 * Math.max(0.5, o.tex[2] * 0.75);
    rg2.drawImage(BRUSH, o.tex[0] - ts * 0.35, o.tex[1] - ts * 0.75, ts, ts);
    hg.globalAlpha = 0.48; hg.globalCompositeOperation = 'soft-light'; hg.drawImage(RM, 0, 0, W, H);
  } hg.globalAlpha = 1; hg.globalCompositeOperation = 'source-over';
  c.drawImage(HL, 0, 0, W, H);
}
const DAY = { dir: [-0.6, -0.8], amb: [255, 240, 220], ambK: 0.04, key: [255, 246, 220], rim: 2, rimK: 0.45, shade: 0.28, dark: [60, 60, 120], sh: 0.3 };
function hero(c, env, x, y, s, st, light = DAY) {
  const full = Object.assign({ t: env.t, walk: 1, dist: x / s, cart: true }, st), ang = full.ang || 0;
  const z = 1 + (env.cam.z - 1), px = (x - env.cam.x - W / 2) * z + W / 2, py = (y - env.cam.y - H / 2) * z + H / 2;
  withCam(c, env.cam, 1, () => {
    c.translate(x, y); c.rotate(ang); c.scale(s, s);
    const sh = (cx, r, ry, a) => { c.fillStyle = `rgba(28,20,44,${a})`; c.beginPath(); c.ellipse(cx, 0, r, ry, 0, 0, 6.3); c.fill(); };
    const k = light.sh ?? 0.3, sk = -light.dir[0] * 26;
    sh(sk, 48, 7, k * 0.5); sh(2, 26, 3.6, k);
    if (full.cart) { sh(170 + sk, 92, 8, k * 0.5); sh(130, 13, 3, k); sh(212, 13, 3, k); }
  });
  litSprite(c, g => { applyCam(g, env.cam, 1); g.translate(x, y); g.rotate(ang); drawHero(g, 0, 0, s, full); },
    Object.assign({ box: [px + (full.cart ? 70 : 10) * s * z, py - 60 * s * z, (full.cart ? 150 : 80) * s * z], tex: [px, py, s * z] }, light));
  return full;
}

function renderShot(c, sh, t) {
  const u = (t - sh.t0) / (sh.t1 - sh.t0);
  const cam = sh.cam(clamp(u, 0, 1.2));
  const env = { t, u: clamp(u), cam };
  c.fillStyle = '#16100e'; c.fillRect(0, 0, W, H);
  sh.layers.forEach((L, i) => {
    withCam(c, cam, L.par, () => c.drawImage(L.c, L.x || 0, L.y || 0, L.w, L.h));
    if (sh.after && sh.after[i]) sh.after[i].call(sh, c, env);
  });
  if (sh.top) sh.top(c, env);
  post(c, t, sh.post || {});
}

const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++; return i; };

function render(t) {
  t = clamp(t, 0, DUR - 0.001);
  const i = shotAt(t), sh = SHOTS[i];
  renderShot(ctx, sh, t);
  // 溶接转场：上一个镜头叠在上面逐渐淡出
  if (i > 0 && sh.xf && t - sh.t0 < sh.xf && SHOTS[i - 1].layers) {
    renderShot(bctx, SHOTS[i - 1], t);
    ctx.save(); ctx.globalAlpha = 1 - ease((t - sh.t0) / sh.xf); ctx.drawImage(buf, 0, 0, W, H); ctx.restore();
  }
  titles(ctx, t);
  // 开头淡入、结尾淡出
  const fade = Math.max(1 - ease(t / 1.5), ease((t - (DUR - 0.9)) / 0.9));
  if (fade > 0) { ctx.fillStyle = `rgba(12,8,10,${fade})`; ctx.fillRect(0, 0, W, H); }
}
window.renderAt = render;

const FONT = '"KaiTi","STKaiti","楷体",serif';
function text(c, s, x, y, size, col, a, shadow = true) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (shadow) { c.shadowColor = 'rgba(40,20,30,0.55)'; c.shadowBlur = 12; }
  c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
const win = (t, a, b, f = 1) => ease((t - a) / f) * (1 - ease((t - (b - f)) / f));

// 预绘：逐个镜头生成图层，期间显示进度
async function buildAll() {
  SHOTS.splice(0, SHOTS.length, ...SHOTS.filter(s => !s.off));
  SHOTS.sort((a, b) => a.t0 - b.t0);
  const only = new URLSearchParams(location.search).get('shots'); // 调试：?shots=4,5 只画指定镜头
  const want = only ? only.split(',').map(Number) : null;
  for (let i = 0; i < SHOTS.length; i++) {
    if (want && !want.includes(i + 1)) continue;
    ctx.fillStyle = '#16100e'; ctx.fillRect(0, 0, W, H);
    text(ctx, `正在作画 ${i + 1} / ${SHOTS.length}`, W / 2, H / 2, 30, '#e8d8c0', 1, false);
    await new Promise(r => setTimeout(r, 30));
    const sh = SHOTS[i];
    sh.layers = sh.build(rng(1000 + (sh.sid ?? i + 20) * 77)); // 固定种子，调整镜头顺序不会改变构图
    if (sh.init) sh.init();
  }
}

// 播放控制
const ov = document.getElementById('ov');
let audio = null, startPerf = 0, playing = false;
const now = () => audio ? audio.ac.currentTime - audio.t0 : (performance.now() - startPerf) / 1000;
function loop() {
  if (!playing) return;
  const t = now(); render(t);
  if (t >= DUR) { playing = false; ov.textContent = '↻ 再看一次'; ov.style.display = 'flex'; return; }
  requestAnimationFrame(loop);
}
ov.addEventListener('click', () => {
  if (!SHOTS[0].layers) return;
  ov.style.display = 'none';
  if (audio) audio.ac.close();
  try { audio = startMusic(); } catch (e) { audio = null; startPerf = performance.now(); }
  playing = true; loop();
});
buildAll().then(() => {
  const params = new URLSearchParams(location.search), q = params.get('t');
  if (params.has('export')) exportWithOverlay();
  else if (q !== null) { ov.style.display = 'none'; render(parseFloat(q)); }
  else if (SHOTS[0].layers) { render(2); ov.style.display = 'flex'; }
  window.READY = true;
});
