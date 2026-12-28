// Âm thanh tạo trực tiếp bằng Web Audio: hiệu ứng, nhạc thưởng khi đúng / sai, nhạc nền
const SOUND = (() => {
  let ctx, fx, mus, on = false, duck = false, timer, bar = 0, at = 0, last = -1;
  const hz = n => 440 * 2 ** ((n - 69) / 12); // số nốt MIDI -> tần số
  function init(c) {
    if (ctx) return; ctx = c;
    fx = c.createGain(); fx.gain.value = .95; mus = c.createGain(); mus.gain.value = 0;
    const lim = c.createDynamicsCompressor(); fx.connect(lim); mus.connect(lim); lim.connect(c.destination);
  }
  function tone(f, t, d, v = .3, type = 'sine', bus = fx, to) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(v * .04, t + d); g.gain.linearRampToValueAtTime(0, t + d + .05);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .06);
  }
  const bell = (n, t, d = .5, v = .28, bus = fx) => { tone(hz(n), t, d, v, 'triangle', bus); tone(hz(n) * 4, t, d * .35, v * .22, 'sine', bus) };
  const tune = (notes, beat = .11, v) => { const t = ctx.currentTime + .02; for (const [n, b, len = 1] of notes) for (const x of [n].flat()) bell(x, t + b * beat, .3 + len * beat, v) };
  // mỗi dòng: [nốt, phách, độ dài]; trả về thời lượng (ms) để giọng đọc chờ nhạc xong
  const RIGHT = [
    [[72, 0], [76, 1], [79, 2], [[84, 76], 3, 4]],
    [[79, 0], [84, 1], [79, 2], [[88, 79], 3, 4]],
    [[72, 0], [74, 1], [76, 2], [79, 3], [[84, 79], 4, 4]],
    [[76, 0], [76, 1], [81, 2], [[84, 76], 3.500, 4]]
  ];
  const S = {
    tap() { tone(520, ctx.currentTime, .09, .22, 'sine', fx, 820); return 0 },
    pop() { const t = ctx.currentTime; tone(900, t, .1, .5, 'sine', fx, 180); tone(1900, t, .04, .2, 'square', fx, 500); return 90 },
    flip() { const t = ctx.currentTime; tone(330, t, .1, .25, 'triangle', fx, 620); return 0 },
    note(i) { bell([72, 74, 76, 77, 79, 81, 83, 84, 86, 88][i % 10], ctx.currentTime, .5, .3); return 200 },
    right() { let k; do k = Math.random() * RIGHT.length | 0; while (k === last); last = k; tune(RIGHT[k]); return 760 },
    streak() { tune([[72, 0], [76, 1], [79, 2], [84, 3], [79, 4], [84, 5], [88, 6], [[91, 84, 79], 7, 6]], .1); return 1150 },
    wrong() { // "ớ ồ" nhẹ nhàng, không làm bé sợ
      const t = ctx.currentTime + .02;
      if (Math.random() < .5) { tone(hz(67), t, .22, .3, 'triangle', fx, hz(64)); tone(hz(62), t + .24, .4, .3, 'triangle', fx, hz(57)) }
      else [67, 64, 60].forEach((n, i) => tone(hz(n), t + i * .17, .26, .28, 'triangle', fx, hz(n - 1)));
      return 640 },
    // tiếng xe: còi, còi hụ, chuông, nổ máy
    xe(kind) {
      const t = ctx.currentTime + .02;
      if (/cuuhoa|cuuthuong|canhsat/.test(kind)) { const [a, b] = kind === 'cuuhoa' ? [440, 587] : kind === 'canhsat' ? [620, 930] : [784, 622]; for (let i = 0; i < 4; i++) tone(i % 2 ? b : a, t + i * .24, .22, .2, 'triangle', fx, kind === 'canhsat' ? (i % 2 ? a : b) : undefined); return 1050 }
      if (kind === 'xedap') { for (let i = 0; i < 8; i++) tone(i % 2 ? 2350 : 2090, t + (i > 3 ? .16 : 0) + i * .055, .12, .16, 'sine'); return 700 }
      if (/xedua|xemay/.test(kind)) { const b = kind === 'xedua' ? 90 : 70; tone(b, t, .35, .3, 'sawtooth', fx, b * 2); tone(b * 1.3, t + .33, .7, .32, 'sawtooth', fx, b * 3.6); return 1000 }
      if (/mayxuc|xetron/.test(kind)) { for (let i = 0; i < 6; i++) tone(75 + (i % 2) * 18, t + i * .13, .12, .3, 'sawtooth', fx, 60); return 850 }
      const f = { buyt: 262, xetai: 208 }[kind] || 392; for (const x of [0, .24]) { tone(f, t + x, .17 + x * .7, .2, 'square'); tone(f * 1.26, t + x, .17 + x * .7, .14, 'square') } return 700
    },
    vroom() { const t = ctx.currentTime; tone(80, t, .9, .3, 'sawtooth', fx, 260); return 0 },
    magic() { const t = ctx.currentTime + .02;[84, 88, 91, 96, 100].forEach((n, i) => bell(n, t + i * .06, .4, .13)); return 480 },
    win() { tune([[67, 0], [72, 1], [76, 2], [[79, 72], 3, 2], [76, 5], [[79, 72], 6, 3], [77, 9], [77, 10], [81, 11], [[84, 77], 12, 2], [81, 14], [[83, 79, 74], 15, 2], [[84, 79, 76, 72], 18, 8]], .13); return 2900 }
  };
  // Nhạc nền: 16 ô nhịp, giai điệu tự soạn trên hợp âm C - Am - F - G
  const CH = [[48, 55, 64], [45, 52, 60], [41, 57, 60], [43, 55, 59]];
  const MEL = [[[76, 0], [79, 1], [76, 2], [72, 3]], [[74, 0], [76, 1.500], [72, 2]], [[72, 0], [69, 1], [72, 2], [77, 3]], [[74, 0], [79, 2]], [[79, 0], [76, 1], [79, 2], [84, 3]], [[81, 0], [79, 1.500], [76, 2]], [[77, 0], [76, 1], [74, 2], [72, 3]], [[74, 0], [71, 1], [74, 2]], [[72, 0], [72, 1], [79, 2], [76, 3]], [[76, 0], [72, 2]], [[69, 0], [72, 1], [77, 2], [76, 3]], [[74, 0], [76, 1], [74, 2], [71, 3]], [[76, 0], [79, 1], [84, 2]], [[81, 0], [84, 1], [81, 2], [79, 3]], [[77, 0], [81, 1], [79, 2], [77, 3]], [[74, 0], [71, 1], [72, 2]]];
  function tick() {
    if (at < ctx.currentTime) at = ctx.currentTime + .08;
    while (at < ctx.currentTime + 1.2) {
      const q = .54, c = CH[bar % 4];
      tone(hz(c[0]), at, .9, .3, 'triangle', mus); for (const b of [1, 2, 3]) for (const n of c.slice(1)) tone(hz(n), at + b * q, .22, .09, 'triangle', mus);
      for (const [n, b] of MEL[bar % 16]) bell(n, at + b * q, .55, .2, mus);
      at += 4 * q; bar++;
    }
  }
  const level = () => { if (ctx) mus.gain.setTargetAtTime(!on ? 0 : duck ? .07 : .34, ctx.currentTime, duck ? .06 : .25) };
  return {
    init,
    play: (k, x) => ctx && ctx.state !== 'closed' ? S[k](x) : 0,
    music(v) { on = v; if (!ctx) return; level(); if (v && !timer) { at = 0; tick(); timer = setInterval(tick, 300) } if (!v && timer) { clearInterval(timer); timer = null } },
    duck(v) { duck = v; level() }
  };
})();
