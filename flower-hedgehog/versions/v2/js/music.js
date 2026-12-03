// 配乐：Web Audio 实时合成。64 拍/分，每小节 3.75 秒，每季 4 小节，共 16 小节 = 60 秒
const BEAT = 60 / 64, BAR = BEAT * 4;
const CH = { // MIDI 和弦
  C: [48, 55, 60, 64], Am: [45, 52, 57, 60], F: [41, 48, 53, 57], G: [43, 50, 55, 59],
  Em: [40, 47, 52, 55], Dm: [38, 45, 50, 53],
};
const PROG = ['C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'Am', 'F', 'C', 'G', 'Dm', 'G', 'C', 'C'];
const RHY = [[0, 1, 1.5, 2, 3], [0, 0.5, 1, 2, 2.5, 3], [0, 1.5, 2, 3], [0, 1, 2, 2.5, 3, 3.5]];
const PENTA = [0, 2, 4, 7, 9];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function impulse(ac, sec) {
  const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return b;
}

// 钢琴/八音盒般的音色
function pluck(ac, out, m, at, vel = 0.25, dec = 1.8) {
  [[1, 'sine', 1], [2, 'triangle', 0.18], [3, 'sine', 0.06]].forEach(([mul, type, g0]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = mtof(m) * mul;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vel * g0, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dec);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + dec + 0.1);
  });
}

// 柔和铺底
function pad(ac, out, notes, at, len) {
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(out);
  notes.forEach(m => [-6, 6].forEach(det => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = det;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.028, at + 1.2);
    g.gain.linearRampToValueAtTime(0, at + len + 0.8);
    o.connect(g); g.connect(f); o.start(at); o.stop(at + len + 1);
  }));
}

// 在任意 AudioContext（实时或离线）上搭建整首配乐，t0 为开始时刻
function buildMusic(ac, t0) {
  const master = ac.createGain(), rev = ac.createConvolver(), wet = ac.createGain();
  rev.buffer = impulse(ac, 3.5); wet.gain.value = 0.4;
  master.connect(ac.destination); master.connect(rev); rev.connect(wet); wet.connect(ac.destination);
  master.gain.setValueAtTime(0, t0);
  master.gain.linearRampToValueAtTime(0.9, t0 + 2.5);
  master.gain.setValueAtTime(0.9, t0 + 55);
  master.gain.linearRampToValueAtTime(0, t0 + 61);

  const R = rng(64);
  let last = 76;
  PROG.forEach((name, bar) => {
    const at = t0 + bar * BAR, ch = CH[name];
    pad(ac, master, ch, at, BAR);
    pluck(ac, master, ch[0] - 12, at, 0.22, 3); // 低音
    if (bar === 15) { pluck(ac, master, 84, at + BEAT, 0.16, 4); pluck(ac, master, 79, at + BEAT * 2, 0.12, 4); return; }
    const rhy = RHY[Math.floor(R() * RHY.length)];
    rhy.forEach(b => {
      // 在五声音阶里小步游走，偏向和弦音
      const cand = [];
      for (let m = 67; m <= 86; m++) if (PENTA.includes(((m % 12) + 12) % 12)) cand.push(m);
      const near = cand.filter(m => Math.abs(m - last) <= 4 && m !== last);
      const pool = near.filter(m => ch.some(c => (c - m) % 12 === 0));
      const src = pool.length && R() < 0.6 ? pool : near;
      const pick = src.length ? src[Math.floor(R() * src.length)] : last;
      last = pick;
      pluck(ac, master, pick, at + b * BEAT, 0.14 + R() * 0.06);
    });
  });
}

function startMusic() {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const t0 = ac.currentTime + 0.15;
  buildMusic(ac, t0);
  return { ac, t0 };
}

// 导出用：离线渲染整首配乐，返回 16 位立体声 WAV
async function renderMusicWav(sec = 61, rate = 48000) {
  const ac = new OfflineAudioContext(2, Math.ceil(sec * rate), rate);
  buildMusic(ac, 0);
  const buf = await ac.startRendering();
  const n = buf.length, L = buf.getChannelData(0), Rr = buf.getChannelData(1);
  const dv = new DataView(new ArrayBuffer(44 + n * 4));
  const str = (o, t) => [...t].forEach((ch, i) => dv.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
  str(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) {
    dv.setInt16(44 + i * 4, clamp(L[i], -1, 1) * 32767, true);
    dv.setInt16(46 + i * 4, clamp(Rr[i], -1, 1) * 32767, true);
  }
  return new Blob([dv.buffer], { type: 'audio/wav' });
}
