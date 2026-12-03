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
    if (bar !== 14) pad(ac, master, ch, at, BAR); // 开门前一小节抽掉铺底，留一口气
    pluck(ac, master, ch[0] - 12, at, 0.22, 3); // 低音
    if (bar === 14) { [[72, 0], [76, 1.5]].forEach(([m, b]) => pluck(ac, master, m, at + b * BEAT, 0.12, 3)); return; }
    if (bar === 15) { [[79, 0], [76, 1], [84, 1.6], [88, 2.4], [84, 3]].forEach(([m, b]) => pluck(ac, master, m, at + b * BEAT, 0.2, 4)); return; }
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

// 环境音：全部用滤波噪声合成。kind: wind / sea / brook / night / hearth
function noiseBuf(ac, sec = 4) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0), R = rng(321); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; return b; }
function buildFoley(ac, t0) {
  const out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
  const buf = noiseBuf(ac), at = t => Math.max(ac.currentTime, t0 + t);
  const bed = (a, b, type, f, q, vol, lfo, depth) => {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain();
    s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; o.frequency.value = lfo; og.gain.value = vol * depth;
    g.gain.setValueAtTime(0, at(a)); g.gain.linearRampToValueAtTime(vol, at(a + 1.3)); g.gain.setValueAtTime(vol, at(b - 1.3)); g.gain.linearRampToValueAtTime(0, at(b));
    const m = ac.createGain(); m.gain.value = 1; o.connect(og); og.connect(m.gain); s.connect(fl); fl.connect(m); m.connect(g); g.connect(out);
    s.start(at(a)); s.stop(at(b)); o.start(at(a)); o.stop(at(b));
  };
  const hit = (t, f, q, vol, dec, type = 'bandpass') => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, at(t)); g.gain.exponentialRampToValueAtTime(0.0001, at(t + dec)); s.connect(fl); fl.connect(g); g.connect(out); s.start(at(t), (t * 0.37) % 3); s.stop(at(t + dec + 0.02)); };
  const chirp = (t, f0, f1, d, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, at(t)); o.frequency.exponentialRampToValueAtTime(f1, at(t + d)); g.gain.setValueAtTime(0, at(t)); g.gain.linearRampToValueAtTime(v, at(t + 0.015)); g.gain.exponentialRampToValueAtTime(0.0001, at(t + d)); o.connect(g); g.connect(out); o.start(at(t)); o.stop(at(t + d + 0.02)); };
  bed(0, 8.6, 'lowpass', 520, 0.4, 0.07, 0.17, 0.5); bed(6.6, 16, 'bandpass', 900, 0.6, 0.035, 0.3, 0.5);
  bed(14.2, 23.4, 'lowpass', 620, 0.4, 0.075, 0.2, 0.55); bed(14.2, 23.4, 'bandpass', 3200, 0.5, 0.016, 0.23, 0.9); bed(21.6, 27.2, 'bandpass', 1700, 0.8, 0.035, 1.6, 0.35); bed(25.4, 31, 'highpass', 5200, 1, 0.006, 11, 0.9);
  bed(29, 38.4, 'lowpass', 480, 0.5, 0.085, 0.15, 0.55); bed(36.6, 46, 'bandpass', 2600, 0.5, 0.028, 0.5, 0.7); bed(44, 55.6, 'bandpass', 420, 1.1, 0.11, 0.21, 0.6); bed(52.6, 60, 'lowpass', 260, 0.5, 0.1, 0.6, 0.2);
  const R = rng(55);
  const steps = (a, b, rate, f, vol, squeak) => { for (let t = a + 0.15; t < b - 0.1; t += rate) { hit(t, f, 1.2, vol * (0.8 + R() * 0.4), 0.11); if (squeak && Math.round((t - a) / rate) % 2 === 0) chirp(t + 0.1, 620 + R() * 40, 760, 0.13, 0.006); } };
  steps(0, 7.5, 0.37, 800, 0.02, true); steps(7.5, 11.25, 0.35, 800, 0.05, true); steps(15, 18.75, 0.37, 800, 0.03, true); steps(18.75, 22.5, 0.37, 620, 0.09, true); steps(22.5, 26.25, 0.35, 1500, 0.07, true);
  steps(30, 33.75, 0.37, 800, 0.03, true); steps(37.5, 41.25, 0.35, 3200, 0.07, true); steps(41.25, 45, 0.37, 3200, 0.05, true); steps(45, 48.75, 0.37, 1100, 0.07, false); steps(48.75, 50.6, 0.38, 1100, 0.11, false); steps(50.65, 52.6, 0.4, 1100, 0.08, false);
  for (const t of [2.2, 2.45, 5.1, 8.3, 8.5, 12.0, 12.2, 13.1, 13.9, 16.4, 16.7, 18, 31.3, 32.6, 45.5, 46.6, 47.9, 58.2, 58.45]) chirp(t, 2500 + R() * 700, 3400 + R() * 500, 0.09, 0.018);
  for (let k = 0; k < 7; k++) hit(13.45 + k * 0.07, 900, 1.5, 0.05, 0.06); // 小鸟振翅
  hit(20.15, 180, 1, 0.3, 0.2, 'lowpass'); chirp(52.75, 240, 420, 0.4, 0.02); hit(53.1, 220, 1, 0.16, 0.2, 'lowpass'); // 车轮颠一下、门轴、门
  for (let t = 53.4; t < 59.3; t += 0.12 + R() * 0.35) hit(t, 2200 + R() * 2600, 3, 0.025 + R() * 0.03, 0.04); // 炉火噼啪
}

function startMusic() {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const t0 = ac.currentTime + 0.15;
  buildMusic(ac, t0); buildFoley(ac, t0);
  return { ac, t0 };
}

// 导出用：离线渲染整首配乐，返回 16 位立体声 WAV
async function renderMusicWav(sec = 61, rate = 48000) {
  const ac = new OfflineAudioContext(2, Math.ceil(sec * rate), rate);
  buildMusic(ac, 0); buildFoley(ac, 0);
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
