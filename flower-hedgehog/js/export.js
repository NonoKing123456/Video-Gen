// 导出 MP4：逐帧渲染 → JPEG → 发给本机导出服务（tools/export_server.py）管道送进 ffmpeg，
// 最后离线渲染配乐 WAV 一起合成。用法：先启动导出服务，再打开 index.html?export
const EXPORT_SERVER = 'http://127.0.0.1:8766', EXPORT_FPS = 30;

async function exportMP4(onProgress = () => {}) {
  const post = async (p, body) => {
    for (let k = 0; ; k++) {
      try {
        const r = await fetch(EXPORT_SERVER + p, { method: 'POST', body: body || '' });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        return j;
      } catch (e) {
        if (k >= 4 || p !== '/frame') throw e; // 只有发帧会重试
        await new Promise(r => setTimeout(r, 500));
      }
    }
  };
  const total = Math.round(DUR * EXPORT_FPS);
  await post('/start');
  for (let i = 0; i < total; i++) {
    // 以服务端已收到的帧数为准，断线重试时不会重复写入
    const st = await (await fetch(EXPORT_SERVER + '/status')).json();
    if (st.frames > i) { i = st.frames - 1; continue; }
    render(i / EXPORT_FPS);
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.95));
    await post('/frame', blob);
    onProgress(i + 1, total);
  }
  onProgress(total, total, '合成配乐…');
  await post('/audio', await renderMusicWav(DUR + 1));
  return post('/finish');
}

function exportWithOverlay() {
  ov.style.display = 'flex'; ov.style.cursor = 'default';
  ov.textContent = '准备导出…';
  exportMP4((n, total, msg) => { ov.textContent = msg || `导出中 ${n} / ${total}`; })
    .then(r => { ov.textContent = `导出完成：${r.out}`; })
    .catch(e => { ov.textContent = `导出失败：${e.message}（导出服务启动了吗？）`; });
}
