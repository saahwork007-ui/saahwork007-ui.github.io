/* Waad — the sound of «lahn»: the tune of the music box made with Web Audio (no files), and the one clock the cylinder
   and the notes share. A waltz in D major, 84 beats a minute, 24 beats to a turn of the cylinder. Nothing sounds before
   the guest has touched the page; without sound the clock runs on, so the cylinder still turns. */
(function () {
  'use strict';
  const BPS = 84 / 60, LEN = 24;
  let ctx = null, master = null, echo = null, noise = null, timer = 0, playing = false, muted = false, guest = false, owner = null, sched = null;
  let at = null; // { b: beat, t: seconds, k: which clock }
  const log = []; // the last notes sent to the speaker: [beat, note, seconds]
  const audio = () => ctx && ctx.state === 'running';
  const clock = () => audio() ? { t: ctx.currentTime, k: 'a' } : { t: performance.now() / 1000, k: 'p' };
  // the beat where the tune stands. When the clock changes (sound allowed, page hidden) it carries on from the same place
  function raw() {
    if (!at) return 0; const c = clock();
    if (c.k !== at.k) { const old = at.k === 'a' ? (ctx ? ctx.currentTime : at.t) : performance.now() / 1000; at = { b: at.b + (old - at.t) * BPS, t: c.t, k: c.k }; sched = null; }
    return at.b + (c.t - at.t) * BPS;
  }
  const beat = () => Math.max(0, raw());
  const roll = () => { if (!at) at = Object.assign({ b: 0 }, clock()); };

  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return; }
      master = ctx.createGain(); master.gain.value = muted ? 0 : .22; master.connect(ctx.destination);
      // a very short echo, as inside a wooden case
      const d = ctx.createDelay(.5), back = ctx.createGain(), dull = ctx.createBiquadFilter(), wet = ctx.createGain(); d.delayTime.value = .13; back.gain.value = .22; dull.type = 'lowpass'; dull.frequency.value = 2600; wet.gain.value = .28; d.connect(dull); dull.connect(back); back.connect(d); dull.connect(wet); wet.connect(master); echo = d;
      const n = Math.round(ctx.sampleRate * .008), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); noise = b;
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
  }
  function voice(f, peak, dur, when, dest) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(peak, when + .004); g.gain.exponentialRampToValueAtTime(.0001, when + dur); o.connect(g); dest.forEach(d => g.connect(d)); o.start(when); o.stop(when + dur + .05); }
  // one tooth of the comb: the note, and a bright partial about six times higher that is gone at once
  function pluck(name, when, q) {
    if (!audio() || muted) return; const m = window.WaadLahn3D.pitch(name) + 12, f = 440 * Math.pow(2, (m - 69) / 12), v = m < 60 ? .55 : .8, t = when || ctx.currentTime;
    voice(f, v, 1.8, t, [master, echo]); voice(f * 6.1, v * .12, .15, t, [master]); log.push([q == null ? +raw().toFixed(2) : q, name, +t.toFixed(3)]); if (log.length > 80) log.shift();
  }
  // the ratchet of the key, and the lid coming to rest
  function click() { if (!audio() || muted) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = noise; g.gain.value = .7; s.connect(g); g.connect(master); s.start(); voice(2350, .18, .06, ctx.currentTime, [master]); }
  function ring() { if (!audio() || muted) return; voice(1318.5, .22, .7, ctx.currentTime, [master, echo]); voice(2637, .07, .4, ctx.currentTime, [master]); }

  function step() {
    if (owner && !owner.isConnected) return stop();
    if (!playing || muted || !audio()) { sched = null; return; }
    // a full second ahead, so a slow frame on an old phone does not drop notes
    const b = raw(), h = b + 1 * BPS; if (sched == null || sched < b - .5) sched = b;
    const score = guest ? window.WaadLahn3D.SCORE.concat([[22, 'A5']]) : window.WaadLahn3D.SCORE;
    for (let k = Math.floor(sched / LEN); k <= Math.floor(h / LEN); k++) score.forEach(([n, name]) => { const q = k * LEN + n; if (q >= 0 && q >= sched && q < h) pluck(name, ctx.currentTime + Math.max(0, (q - b) / BPS), q); });
    sched = h;
  }
  function run() { if (!timer) timer = setInterval(step, 60); }
  // cue(el, delay): the tune starts from its first note in `delay` seconds; play(el): join in wherever the cylinder stands
  function cue(el, delay) { owner = el; const c = clock(); at = { b: -(delay || 0) * BPS, t: c.t, k: c.k }; sched = null; playing = true; level(muted ? 0 : .22, .02); run(); }
  function play(el) { owner = el; roll(); sched = null; playing = true; level(muted ? 0 : .22, .05); run(); }
  function level(v, sec) { if (!master) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + sec); }
  let fading = 0;
  function fade(sec) { if (!playing || fading) return; level(0, sec); fading = setTimeout(() => { fading = 0; playing = false; }, sec * 1000); }
  function stop() { playing = false; level(0, .05); clearInterval(timer); timer = 0; owner = null; }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (playing) ctx.resume().catch(() => {}); });
  addEventListener('pagehide', () => { if (ctx) ctx.suspend().catch(() => {}); });

  window.WaadLahnSound = { unlock, pluck, click, ring, cue, play, fade, stop, beat, roll, log,
    get playing() { return playing; }, get muted() { return muted; }, set muted(v) { muted = !!v; sched = null; level(muted ? 0 : .22, .08); }, set guest(v) { guest = !!v; }, get guest() { return guest; } };
})();
