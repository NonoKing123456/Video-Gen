// 主循环：按时间 t 渲染一帧（确定性，可跳帧、可逐帧导出）
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
cv.width = W; cv.height = H;
const paper = makePaper();
const FONT = '"KaiTi","STKaiti","楷体",serif';
const SEASON = ['春', '夏', '秋', '冬'];

function text(str, x, y, size, col, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y); ctx.restore();
}
const fade = (t, a, b, f = 0.8) => ease((t - a) / f) * (1 - ease((t - (b - f)) / f));

function drawTitles(t) {
  // 片头
  const ta = fade(t, 0.8, 5.8, 1);
  text('卖花的老刺猬', W / 2, 250, 68, '#5a3e2b', ta);
  text('一车花，走过一年', W / 2, 320, 28, '#7a5a40', ta * 0.9);
  // 季节印章
  SEASON.forEach((s, i) => {
    const st = i === 0 ? 6.2 : i * 15 + 1;
    const a = fade(t, st, st + 3.5);
    if (a <= 0.01) return;
    wash(ctx, 1170, 90, 34, 34, '#b8342e', 5000 + i, a * 0.95);
    text(s, 1170, 92, 40, '#fff6ea', a);
  });
  // 片尾
  const ea = ease((t - 56.8) / 1.5);
  text('又是一年', W / 2, 230, 64, '#fff3dc', ea);
  text('灯亮着，到家了', W / 2, 296, 26, '#f0e2c8', ea * 0.85);
}

function render(t) {
  t = clamp(t, 0, DUR);
  BOIL = Math.floor(t * 8) % 3;
  const w = seasonWeights(t), pos = camPos(t);
  drawSky(ctx, t, w, pos);
  drawHills(ctx, t, w, pos);
  drawTrees(ctx, t, w, pos);
  drawHouse(ctx, t, w, pos);
  drawGround(ctx, t, w, pos);
  drawHedgehog(ctx, t, w, pos);
  drawParticles(ctx, t, w, pos);
  drawForeground(ctx, t, w, pos);
  // 纸张肌理 + 暗角
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.45; ctx.drawImage(paper, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(40,25,15,0)'); v.addColorStop(1, 'rgba(40,25,15,0.35)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  drawTitles(t);
  // 开头从纸色淡入
  const fi = 1 - ease(t / 1.2);
  if (fi > 0) { ctx.save(); ctx.globalAlpha = fi; ctx.drawImage(paper, 0, 0); ctx.restore(); }
}
window.renderAt = render;

// 播放控制
const ov = document.getElementById('ov');
let audio = null, startPerf = 0, playing = false;
function now() { return audio ? audio.ac.currentTime - audio.t0 : (performance.now() - startPerf) / 1000; }
function loop() {
  if (!playing) return;
  const t = now();
  render(t);
  if (t >= DUR) { playing = false; ov.textContent = '↻ 再看一次'; ov.style.display = 'flex'; return; }
  requestAnimationFrame(loop);
}
ov.addEventListener('click', () => {
  ov.style.display = 'none';
  if (audio) audio.ac.close();
  try { audio = startMusic(); } catch (e) { audio = null; startPerf = performance.now(); }
  playing = true; loop();
});

// ?t=秒 直接显示某一帧（检查画面用）
const q = new URLSearchParams(location.search).get('t');
if (q !== null) { ov.style.display = 'none'; render(parseFloat(q)); }
else render(0.9);
