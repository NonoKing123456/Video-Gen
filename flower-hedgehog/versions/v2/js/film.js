// 片子主控：预绘各镜头图层 → 视差相机 → 转场 → 播放
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
cv.width = W; cv.height = H;
const buf = mkCanvas(W, H), bctx = buf.getContext('2d');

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
function hero(c, env, x, y, s, st) {
  withCam(c, env.cam, 1, () => drawHero(c, x, y, s, Object.assign({ t: env.t, walk: 1, phase: x * 0.09 / s, dist: x / s, cart: true }, st)));
}

function renderShot(c, sh, t) {
  const u = (t - sh.t0) / (sh.t1 - sh.t0);
  const cam = sh.cam(clamp(u, 0, 1.2));
  const env = { t, u: clamp(u), cam };
  sh.layers.forEach((L, i) => {
    withCam(c, cam, L.par, () => c.drawImage(L.c, L.x || 0, L.y || 0));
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
  if (i > 0 && sh.xf && t - sh.t0 < sh.xf) {
    renderShot(bctx, SHOTS[i - 1], t);
    ctx.save(); ctx.globalAlpha = 1 - ease((t - sh.t0) / sh.xf); ctx.drawImage(buf, 0, 0); ctx.restore();
  }
  titles(ctx, t);
  // 开头淡入、结尾淡出
  const fade = Math.max(1 - ease(t / 1.5), ease((t - (DUR - 1.2)) / 1.2));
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
  for (let i = 0; i < SHOTS.length; i++) {
    ctx.fillStyle = '#16100e'; ctx.fillRect(0, 0, W, H);
    text(ctx, `正在作画 ${i + 1} / ${SHOTS.length}`, W / 2, H / 2, 30, '#e8d8c0', 1, false);
    await new Promise(r => setTimeout(r, 30));
    const sh = SHOTS[i];
    sh.layers = sh.build(rng(1000 + i * 77));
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
  else { render(2); ov.style.display = 'flex'; }
  window.READY = true;
});
