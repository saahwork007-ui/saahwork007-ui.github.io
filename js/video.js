/* Waad — a small MP4 writer: one H.264 track and one AAC track that are already encoded, the index before the pictures (faststart), nothing else.
   write({ w, h, avcC, color, video: [{ data, key, pts, dur }] in the order of the encoder, times in 1/90000 s,
           audio: { frames: [Uint8Array of 1024 samples], rate, channels, asc } | null }) → [Uint8Array, …] to put in a Blob.
   adts(bytes) → audio, from an .aac file. Runs in the browser and in Node. */
(function (root) {
  'use strict';
  const TS = 90000;
  const u8 = (...a) => Uint8Array.from(a), u16 = n => u8(n >> 8 & 255, n & 255), u32 = n => u8(n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255), str = s => Uint8Array.from(s, c => c.charCodeAt(0));
  const join = L => { const o = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let p = 0; L.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const box = (t, ...L) => { const b = join(L); return join([u32(b.length + 8), str(t), b]); }, full = (t, v, f, ...L) => box(t, u32((v << 24 | f) >>> 0), ...L), zero = n => new Uint8Array(n);
  const list = (L, f) => { const o = new Uint8Array(4 + L.length * f.n), v = new DataView(o.buffer); v.setUint32(0, L.length); L.forEach((x, i) => f.w(v, 4 + i * f.n, x)); return o; };
  const ONE = { n: 4, w: (v, p, x) => v.setUint32(p, x) }, TWO = { n: 8, w: (v, p, x) => { v.setUint32(p, x[0]); v.setInt32(p + 4, x[1]); } }, THREE = { n: 12, w: (v, p, x) => x.forEach((y, i) => v.setUint32(p + i * 4, y)) };
  const runs = L => { const R = []; L.forEach(x => { const r = R[R.length - 1]; if (r && r[1] === x) r[0]++; else R.push([1, x]); }); return R; };
  const MATRIX = join([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));

  function adts(b) {
    const RATE = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000], frames = []; let p = 0, h = null;
    while (p + 7 <= b.length && b[p] === 255 && (b[p + 1] & 0xF6) === 0xF0) { const n = (b[p + 3] & 3) << 11 | b[p + 4] << 3 | b[p + 5] >> 5, k = b[p + 1] & 1 ? 7 : 9; if (n < k || p + n > b.length) break; h = h || [(b[p + 2] >> 6) + 1, b[p + 2] >> 2 & 15, (b[p + 2] & 1) << 2 | b[p + 3] >> 6]; frames.push(b.subarray(p + k, p + n)); p += n; }
    if (!h) throw new Error('adts'); return { frames, rate: RATE[h[1]], channels: h[2], asc: u8(h[0] << 3 | h[1] >> 1, (h[1] & 1) << 7 | h[2] << 3) };
  }

  // the samples lie in short runs, half a second of pictures and then the sound that belongs to them
  function write(o) {
    const V = o.video, total = V.reduce((n, s) => n + s.dur, 0), A = o.audio && Object.assign({}, o.audio, { frames: o.audio.frames.slice(0, Math.floor(total / TS * o.audio.rate / 1024)) }), sound = A && A.frames.length;
    const body = [], vc = [], ac = []; let at = 0, t = 0, a = 0;
    for (let i = 0; i < V.length;) { let n = 0, d = 0; vc.push([at, 0]); while (i < V.length && (d < TS / 2 || !n)) { body.push(V[i].data); at += V[i].data.length; d += V[i].dur; i++; n++; } vc[vc.length - 1][1] = n; t += d;
      if (sound) { const to = i >= V.length ? A.frames.length : Math.min(A.frames.length, Math.round(t / TS * A.rate / 1024)); if (to > a) { ac.push([at, to - a]); for (; a < to; a++) { body.push(A.frames[a]); at += A.frames[a].length; } } } }
    let dts = 0; const ctts = V.map(s => { const c = s.pts - V[0].pts - dts; dts += s.dur; return c; }), key = V.map((s, i) => s.key ? i + 1 : 0).filter(Boolean);
    const stsc = C => { const R = []; C.forEach((c, i) => { if (!R.length || R[R.length - 1][1] !== c[1]) R.push([i + 1, c[1], 1]); }); return full('stsc', 0, 0, list(R, THREE)); };
    const c = o.color, colr = c ? box('colr', str('nclx'), u16(c[0]), u16(c[1]), u16(c[2]), u8(c[3] ? 128 : 0)) : zero(0);
    const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(o.w), u16(o.h), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(65535), box('avcC', o.avcC), colr);
    const esds = () => { const tag = (k, ...L) => { const b = join(L); return join([u8(k, b.length), b]); }, rate = Math.round(A.frames.reduce((n, f) => n + f.length, 0) * 8 / (A.frames.length * 1024 / A.rate)); return full('esds', 0, 0, tag(3, u16(2), u8(0), tag(4, u8(0x40, 0x15, 0, 0, 0), u32(rate), u32(rate), tag(5, A.asc)), tag(6, u8(2)))); };
    const moov = off => {
      const ms = Math.round(total / 90), track = (id, media, dur, wh, hdlr, name, head, scale, mdur, stbl) => box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(dur), zero(8), u16(0), u16(0), u16(wh ? 0 : 0x100), u16(0), MATRIX, u32(wh ? wh[0] * 65536 : 0), u32(wh ? wh[1] * 65536 : 0)),
        box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(scale), u32(mdur), u16(0x55C4), u16(0)), full('hdlr', 0, 0, u32(0), str(hdlr), zero(12), str(name + '\0')), box('minf', head, box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), box('stbl', ...stbl))));
      const L = [full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(ms), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(sound ? 3 : 2)),
        track(1, 0, ms, [o.w, o.h], 'vide', 'Video', full('vmhd', 0, 1, zero(8)), TS, total, [full('stsd', 0, 0, u32(1), avc1), full('stts', 0, 0, list(runs(V.map(s => s.dur)), TWO)), ...(ctts.some(Boolean) ? [full('ctts', 1, 0, list(runs(ctts), TWO))] : []), full('stss', 0, 0, list(key, ONE)), stsc(vc), full('stsz', 0, 0, u32(0), list(V.map(s => s.data.length), ONE)), full('stco', 0, 0, list(vc.map(x => x[0] + off), ONE))])];
      if (sound) L.push(track(2, 0, Math.round(A.frames.length * 1024 / A.rate * 1000), null, 'soun', 'Sound', full('smhd', 0, 0, zero(4)), A.rate, A.frames.length * 1024, [full('stsd', 0, 0, u32(1), box('mp4a', zero(6), u16(1), zero(8), u16(A.channels), u16(16), u32(0), u32(A.rate * 65536), esds())), full('stts', 0, 0, list([[A.frames.length, 1024]], TWO)), stsc(ac), full('stsz', 0, 0, u32(0), list(A.frames.map(f => f.length), ONE)), full('stco', 0, 0, list(ac.map(x => x[0] + off), ONE))]));
      return box('moov', ...L);
    };
    const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41')), head = ftyp.length + moov(0).length + 8;
    return [ftyp, moov(head), u32(at + 8), str('mdat'), ...body];
  }
  const api = { write, adts, TS }; if (typeof module === 'object' && module.exports) module.exports = api; else root.WaadMp4 = api;
})(typeof window === 'object' ? window : globalThis);

;
/* Waad — «فيديو لواتساب»: the invitation as an MP4 that is made in this browser, with no server. Loaded when the button is pressed (group «video»).
   Designs with a film (itr): every picture is drawn on a canvas and encoded, so it does not depend on how fast the device is.
   The others: the real invitation plays in a phone-sized frame, the browser records this tab (Chrome and Edge on a computer), and the pictures go
   through the same encoder and the same writer (mp4.js). So every file is H.264 + AAC, 720×1280, with its index in front.
   The music is ready AAC (tools/film-music.py), because many browsers cannot encode AAC; the invitation's own music is used where they can. */
(function () {
  'use strict';
  const W = 720, H = 1280, FPS = 30, MAX = 16e6, CTA = 'الموقع وتأكيد الحضور من الرابط';
  const MP = window.WaadMp4, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });   // setTimeout is slowed down in a hidden tab
  const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms) => { const t = performance.now(); for (;;) { const v = f(); if (v) return v; if (performance.now() - t > ms) return null; await wait(60); } };
  class Stop extends Error {} const check = job => { if (job.stop) throw new Stop('stop'); };
  const isFilm = t => t.st === 'itr';

  // ---------- pictures → H.264
  async function config(rate) {
    if (!window.VideoEncoder || !window.VideoFrame) return null;
    for (const codec of ['avc1.64001f', 'avc1.4d001f', 'avc1.42001f', 'avc1.42e01f']) { const c = { codec, width: W, height: H, bitrate: rate, framerate: FPS, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {} } return null;
  }
  // some encoders turn a canvas into full-range colours, which not every phone shows right: those are given the usual limited range (BT.709), worked out here
  const fullRange = c => new Promise(ok => { let e; const end = x => { try { e.close(); } catch (q) {} ok(x); }; try { e = new VideoEncoder({ error: () => end(false), output(k, m) { const s = m && m.decoderConfig && m.decoderConfig.colorSpace; end(!!(s && s.fullRange)); } }); e.configure(c); const v = document.createElement('canvas'); v.width = W; v.height = H; v.getContext('2d').fillRect(0, 0, W, H); const f = new VideoFrame(v, { timestamp: 0 }); e.encode(f, { keyFrame: true }); f.close(); e.flush().catch(() => end(false)); } catch (x) { ok(false); } });
  const yuv = (() => { let b = null, c = null, g = null; return cv => {
    if (!b) { b = new Uint8Array(W * H * 1.5); c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d', { alpha: false, willReadFrequently: true }); } g.drawImage(cv, 0, 0); const p = g.getImageData(0, 0, W, H).data, n = W * H, u0 = n, v0 = n + n / 4;
    for (let i = 0, j = 0; i < n; i++, j += 4) b[i] = (11966 * p[j] + 40254 * p[j + 1] + 4064 * p[j + 2] + 1081344) >> 16;
    for (let y = 0, k = 0; y < H; y += 2) for (let x = 0, j = y * W * 4; x < W; x += 2, j += 8, k++) { const q = j + W * 4, R = p[j] + p[j + 4] + p[q] + p[q + 4], G = p[j + 1] + p[j + 5] + p[q + 1] + p[q + 5], B = p[j + 2] + p[j + 6] + p[q + 2] + p[q + 6]; b[u0 + k] = (-6596 * R - 22189 * G + 28784 * B + 33685504) >> 18; b[v0 + k] = (28784 * R - 26145 * G - 2639 * B + 33685504) >> 18; }
    return b; }; })();
  async function encoder(rate) {
    const c = await config(rate); if (!c) throw new Error('هذا المتصفح لا يستطيع صنع فيديو MP4');
    const plain = await fullRange(c), out = []; let avcC = null, color = null, bad = null, n = 0;
    const P = { bt709: 1, smpte170m: 6, bt470bg: 5 }, X = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, M = { bt709: 1, smpte170m: 6, bt470bg: 5, rgb: 0 };
    const e = new VideoEncoder({ error: x => { bad = x; }, output(k, meta) { const b = new Uint8Array(k.byteLength); k.copyTo(b); out.push({ data: b, key: k.type === 'key', pts: Math.round(k.timestamp * .09) }); const d = meta && meta.decoderConfig; if (d && d.description) { avcC = new Uint8Array(ArrayBuffer.isView(d.description) ? d.description.buffer.slice(d.description.byteOffset, d.description.byteOffset + d.description.byteLength) : d.description.slice(0)); const s = d.colorSpace; if (s && P[s.primaries] && X[s.transfer] && M[s.matrix]) color = [P[s.primaries], X[s.transfer], M[s.matrix], s.fullRange]; } } });
    e.configure(c);
    return {
      // at: in pictures (1/30 s)
      async add(cv, at) { while (e.encodeQueueSize > 4 && !bad) await breath(); if (bad) throw bad; const q = { timestamp: Math.round(at * 1e6 / FPS), duration: Math.round(1e6 / FPS) }, f = plain ? new VideoFrame(yuv(cv), Object.assign(q, { format: 'I420', codedWidth: W, codedHeight: H, colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } })) : new VideoFrame(cv, q); e.encode(f, { keyFrame: n++ % 60 === 0 }); f.close(); },
      async end(pictures) { await e.flush(); e.close(); if (bad || !avcC || !out.length) throw bad || new Error('لم يكتمل الترميز'); const T = out.map(x => x.pts).sort((a, b) => a - b); T.push(Math.round(pictures * 90000 / FPS)); return { w: W, h: H, avcC, color, video: out.map((x, i) => Object.assign(x, { dur: Math.max(1, T[i + 1] - T[i]) })) }; },
      close() { try { e.close(); } catch (x) {} }
    };
  }

  // ---------- the sound: the invitation's own music where this browser can encode AAC, or the piece that is ready
  const ready = sec => fetch(`img/film/music-${sec <= 30 ? 30 : 44}.aac`).then(r => { if (!r.ok) throw new Error('music'); return r.arrayBuffer(); }).then(b => MP.adts(new Uint8Array(b)));
  async function own(url, sec) {
    const c = { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 128000 }; if (!window.AudioEncoder || !(await AudioEncoder.isConfigSupported(c)).supported) return null;
    const raw = await fetch(url).then(r => { if (!r.ok) throw new Error('music'); return r.arrayBuffer(); }), O = new OfflineAudioContext(2, Math.ceil(sec * 44100), 44100), s = O.createBufferSource(), g = O.createGain(); s.buffer = await O.decodeAudioData(raw); s.loop = true; s.connect(g); g.connect(O.destination);
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .6); g.gain.setValueAtTime(1, sec - 1.8); g.gain.linearRampToValueAtTime(0, sec); s.start(); const b = await O.startRendering();
    const frames = []; let asc = null, bad = null; const e = new AudioEncoder({ error: x => { bad = x; }, output(k, m) { const d = new Uint8Array(k.byteLength); k.copyTo(d); frames.push(d); const q = m && m.decoderConfig && m.decoderConfig.description; if (q) asc = new Uint8Array(ArrayBuffer.isView(q) ? q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength) : q.slice(0)); } }); e.configure(c);
    for (let i = 0; i < b.length; i += 8192) { const n = Math.min(8192, b.length - i), d = new Float32Array(n * 2); d.set(b.getChannelData(0).subarray(i, i + n), 0); d.set(b.getChannelData(1).subarray(i, i + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 44100 * 1e6), data: d }); e.encode(a); a.close(); }
    await e.flush(); e.close(); if (bad || !asc || !frames.length) return null; return { frames, rate: 44100, channels: 2, asc };
  }
  async function sound(job, sec) { if (!job.music) return null; if (job.data.music) { try { const a = await own(job.data.music, sec); if (a) return a; } catch (e) {} job.say.push('موسيقى الدعوة نفسها لم تدخل في الملف على هذا المتصفح، فاستُعملت موسيقى وعد.'); } try { return await ready(sec); } catch (e) { job.say.push('لم تصل الموسيقى، فالفيديو بلا صوت.'); return null; } }
  async function finish(job, enc, pictures) { const [v, a] = [await enc.end(pictures), await sound(job, pictures / FPS)]; const b = new Blob(MP.write(Object.assign(v, { audio: a })), { type: 'video/mp4' }); if (b.size > MAX) job.say.push('الملف أكبر من 16 ميغا، وقد يضغطه واتساب.'); job.on(1); return b; }

  // ---------- drawing over a picture
  const lum = h => { const n = parseInt(String(h).slice(1), 16) || 0, f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
  const wrap = (g, t, w) => { const L = []; String(t).split('\n').forEach(p => { let l = ''; p.split(/\s+/).filter(Boolean).forEach(x => { const q = l ? l + ' ' + x : x; if (l && g.measureText(q).width > w) { L.push(l); l = x; } else l = q; }); if (l) L.push(l); }); return L; };
  // lines: { t, z size, f font, w weight, c colour, gap above } or { rule }. Too much text for the picture is made smaller, never cut
  function lay(g, lines) {
    for (let k = 1; ; k -= .04) { let y = 0; const O = []; lines.forEach((l, i) => { const gap = (i ? l.gap == null ? 18 : l.gap : 0) * k; y += gap; if (l.rule) { O.push({ rule: 1, y: y + 10 * k, c: l.c, i }); y += 20 * k; return; } const z = l.z * k, font = `${l.w || 500} ${z}px "${l.f}", Tajawal, sans-serif`; g.font = font; wrap(g, l.t, l.f2 || 590).forEach(t => { O.push({ t, font, c: l.c, y: y + z * 1.12, i, w: g.measureText(t).width }); y += z * 1.55; }); }); if ((y <= 1000 && O.every(x => !x.w || x.w <= 640)) || k < .36) return { O, h: y, n: lines.length }; }
  }
  function words(g, L, t, a) { // t: seconds since they began, a: how much of them is left at the end
    const top = (H - L.h) / 2; g.save(); g.textAlign = 'center'; g.direction = 'rtl'; L.O.forEach(l => { const k = sm(0, .7, t - l.i * .16) * a; if (k <= .004) return; g.globalAlpha = k; const y = top + l.y + (1 - sm(0, .8, t - l.i * .16)) * 20; if (l.rule) { g.fillStyle = g.strokeStyle = l.c; g.lineWidth = 2; g.save(); g.translate(W / 2, y); g.rotate(Math.PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(W / 2 + s * 18, y); g.lineTo(W / 2 + s * (18 + 82 * k), y); g.stroke(); }); } else { g.font = l.font; g.fillStyle = l.c; g.fillText(l.t, W / 2, y); } }); g.restore();
  }
  function pill(g, text, bg, k) { if (k <= .004) return; g.save(); g.globalAlpha = k; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 34; do g.font = `500 ${z}px Tajawal, sans-serif`; while (g.measureText(text).width > 540 && --z > 20); const w = g.measureText(text).width + 88, y = H - 96 + (1 - k) * 26; g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect((W - w) / 2, y - 36, w, 72, 36) : g.rect((W - w) / 2, y - 36, w, 72); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = lum(bg) > .36 ? '#1E1C1A' : '#FFFFFF'; g.fillText(text, W / 2, y + 3); g.restore(); }
  function stamp(g, text, t) { if (!text) return; g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.font = '700 34px Tajawal, sans-serif'; g.lineWidth = 3; g.lineJoin = 'round'; g.fillStyle = 'rgba(255,255,255,.36)'; g.strokeStyle = 'rgba(30,28,26,.24)'; const w = Math.max(380, g.measureText(text).width + 120), d = t * 8 % 600; for (let j = -2, y = d - 600; y < H + 300; y += 300, j++) for (let x = (j & 1 ? w / 2 : 0) - w / 2; x < W + w; x += w) { g.save(); g.translate(x, y); g.rotate(-.42); g.strokeText(text, 0, 0); g.fillText(text, 0, 0); g.restore(); } g.restore(); }

  // ---------- a design with a film: 30 seconds, the same words as the page itself
  async function film(job) {
    const { data, tpl } = job; await new Promise((ok, no) => window.WaadLoad.design(tpl).then(ok, no)); const IT = window.WaadItr, INV = window.WaadInvite, TP = window.WaadTemplates, p = tpl.p; check(job);
    const page = document.createElement('div'); page.innerHTML = window.WaadLuxe.build({ data, guest: null, wishes: [], stats: {} }, tpl, { esc: INV.esc, nl: INV.nl, fmt: INV.fmt, gcal: () => '' }); if (tpl.say) window.WaadI18n.say(page, tpl.say);
    const V = IT.vars(tpl), fs = tpl.f.s || tpl.f.d, fb = tpl.f.b || 'Tajawal', txt = e => { const c = e.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith('\n')); return c.textContent.replace(/[ \t]+/g, ' ').trim(); };
    await IT.ready(fs, page.textContent.slice(0, 400)); await Promise.all([`500 40px "${fb}"`, `700 40px "${fb}"`, '500 40px Tajawal', `600 40px "${fs}"`].map(f => document.fonts.load(f, page.textContent.slice(0, 200) || 'وعد').catch(() => 0)));
    const ink = p.ink, head = p.accent, gold = V['--gd'], Q = s => [...page.querySelectorAll(s)], line = (t, z, c, f, w, gap) => ({ t, z, c, f, w, gap }), rule = { rule: 1, c: gold, gap: 20 };
    // the letter is the section that holds the greeting; the events come with their day, hour and place
    const first = Q('section').find(s => !s.matches('.it-free') && s.querySelector('h2.sc+.lead')), A = []; if (first) { A.push(line(txt(first.querySelector('h2')), 62, head, fs, 600), rule); first.querySelectorAll('.lead').forEach((e, i) => { const t = txt(e); if (t) A.push(line(t, i ? 38 : 42, ink, fb, 500, 26)); }); }
    const B = [], evs = Q('.it-ev').slice(0, 3); evs.forEach((e, i) => { if (i) B.push(rule); B.push(line(txt(e.querySelector('h3')), evs.length > 1 ? 52 : 64, head, fs, 600, i ? 24 : 0)); if (!i && evs.length < 2) B.push(rule); [...e.children].filter(x => x.matches('p:not(.it-note)')).forEach(x => { const t = txt(x), m = x.matches('.m'); if (t) B.push(line(t, m ? 32 : 42, ink, fb, x.querySelector('b') ? 700 : 500, m ? 2 : 14)); }); });
    const g0 = document.createElement('canvas').getContext('2d'); g0.direction = 'rtl'; const LA = A.length ? lay(g0, A) : null, LB = B.length ? lay(g0, B) : null;
    const fl = window.WaadFilm.create(document.createElement('div'), { id: 'itr', va: tpl.va || '', poster: IT.poster(tpl), from: 0, size: [W, H], petals: true, bg: p.bg, art: IT.artOf(page, tpl, 1, { s: fs, b: fb }) }); if (!fl) throw new Error('canvas');
    const enc = await encoder(3.1e6), N = 30 * FPS, most = tpl.dark ? .80 : .78;
    try {
      let noVideo = false;
      for (let n = 0; n < N; n++) {
        check(job); const t = n / FPS, M = fl.meta(), K = M || { open: 120, end: 280, fps: 24 }, at = s => K.open + (K.end - K.open) * s / 4;
        // the way: names, rings with the letter, the two colours with the day, and back to the flask with its farewell
        const s = sm(9.2, 11.6, t) + sm(16, 18.6, t) + 2 * sm(22.8, 26, t), veil = Math.max(LA ? sm(11, 12, t) * (1 - sm(16, 16.8, t)) : 0, LB ? sm(18, 19, t) * (1 - sm(22.8, 23.6, t)) : 0), open = t < 6;
        const S = { f: open ? Math.min(K.open - 1, Math.max(0, t - 1) * K.fps) : at(s), video: open && t >= 1 && !noVideo, hold: 0, soft: veil, art: s > 2 ? 1 : 0, words: open ? 1 : s < 2 ? 1 - sm(.02, .2, s) : sm(3.8, 3.97, s), petals: (1 - veil) * sm(6, 7.5, t) * (1 - sm(.1, .5, s) * (1 - sm(3.5, 3.9, s))), gust: 0 };
        if (open && noVideo) S.hold = sm(2, 4, t);
        let cv; try { cv = await fl.frame(S, 1 / FPS); } catch (e) { if (e.message !== 'film') throw e; if (!S.video || noVideo) throw new Error('لم تصل صور القالب كاملة. تأكدوا من الاتصال ثم أعيدوا المحاولة.'); noVideo = true; S.video = false; S.hold = sm(2, 4, t); cv = await fl.frame(S, 1 / FPS); }
        const g = cv.getContext('2d'); if (veil > .004) { g.globalAlpha = veil * most; g.fillStyle = V['--vl'] || p.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
        if (LA && t > 11 && t < 17) words(g, LA, t - 11.5, 1 - sm(15.8, 16.5, t)); if (LB && t > 18 && t < 24) words(g, LB, t - 18.5, 1 - sm(22.6, 23.3, t));
        pill(g, CTA, p.accent, sm(26.4, 27.1, t)); stamp(g, job.mark, t);
        await enc.add(cv, n); if (n % 6 === 0) { job.on(n / N * .97); await breath(); }
      }
      return await finish(job, enc, N);
    } catch (e) { enc.close(); throw e; } finally { fl.stop(); }
  }

  // ---------- any other design: the page itself, recorded from this tab
  const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.CropTarget && window.VideoEncoder && window.BrowserCaptureMediaStreamTrack && !matchMedia('(pointer:coarse)').matches);
  async function record(job) {
    const box = document.createElement('div'), k = Math.min((innerHeight - 20) / 640, (innerWidth - 20) / 360); let stream = null, enc = null, live = null;
    box.className = 'wv-rec'; box.innerHTML = '<div class="wv-crop"><iframe title="الدعوة" tabindex="-1"></iframe></div>'; const crop = box.firstChild, fr = crop.firstChild; crop.style.cssText = `width:${Math.floor(360 * k)}px;height:${Math.floor(640 * k)}px`; fr.style.transform = `scale(${Math.floor(360 * k) / 360},${Math.floor(640 * k) / 640})`;
    try {
      // the permission has to be asked for right after the press
      stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser', frameRate: FPS }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }).catch(() => { throw new Stop('لم يُسمح بالتسجيل. اختاروا «هذه العلامة» ثم «مشاركة».'); });
      const track = stream.getVideoTracks()[0]; if (!track.cropTo) throw new Error('اختاروا «هذه العلامة» (تبويب وعد نفسه) لا نافذة أو شاشة.'); track.addEventListener('ended', () => { job.stop = true; }); check(job);
      document.body.append(box); try { await track.cropTo(await CropTarget.fromElement(crop)); } catch (e) { throw new Error('اختاروا «هذه العلامة» (تبويب وعد نفسه) لا تبويباً آخر.'); }
      const d = JSON.parse(JSON.stringify(job.data)), keep = ['hero', 'letter', 'project', 'events', 'closing']; d.music = ''; d.en = null; d.sections = window.WaadTemplates.sectionOrder(d, job.tpl).map(s => Object.assign({}, s, { on: !s.custom && keep.includes(s.id) && s.on !== false }));
      fr.src = location.href.split('#')[0] + '#/demo/' + encodeURIComponent(job.tpl.id) + '?still=1'; const w = await until(() => { const q = fr.contentWindow; return q && q.WaadInvite && q.Waad && q.document.querySelector('.inv-root .wi:not(.wl-w)') ? q : null; }, 40000); if (!w) throw new Error('لم تُفتح الدعوة. تأكدوا من الاتصال.');
      const D = w.document, st = D.createElement('style'); st.textContent = 'html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}.op .hint,.op [class*=skip],.mus,.wlang,.by,.pbar,#wl,.wi :is(button,a.b,.btns,[class$=-tap],[class*="-tap "]){display:none!important}'; D.head.append(st);
      w.WaadInvite.render(D.querySelector('.inv-root'), { data: d, guest: null, wishes: [], stats: {} }, job.tpl, { preview: true, mark: job.mark }); check(job);
      if (!await until(() => { const o = D.querySelector('.op:not(.gone)'), c = o && o.querySelector('canvas'); return o && (!c || c.dataset.ready !== undefined || o.classList.contains('gl3')); }, 15000) && !D.querySelector('.op')) throw new Error('لم تُفتح الدعوة.'); await wait(900); check(job);
      const v = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = stream; await v.play(); await wait(400);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false }); g.imageSmoothingQuality = 'high'; enc = await encoder(2.5e6);
      let t0 = 0, last = -1, tap = 0 /* seconds; 99: the key was sent too */, keys = null, over = false, fail = null, cta = 1e9, end = 44; const T = () => (performance.now() - t0) / 1000;
      const draw = async () => { if (over || fail) return; const n = Math.floor(T() * FPS); if (n <= last) return; last = n; const t = n / FPS; if (!v.videoWidth) return; g.drawImage(v, 0, 0, W, H); pill(g, CTA, job.tpl.p.accent, sm(cta, cta + .7, t)); try { await enc.add(cv, n); } catch (e) { fail = e; } job.on(Math.min(.96, t / end)); };
      live = setInterval(draw, 1000 / FPS / 1.5); t0 = performance.now();
      const top = y => w.scrollTo(0, y), ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      while (!over) {
        check(job); if (fail) throw fail; const t = T(), op = D.querySelector('.op:not(.gone)');
        if (!tap && t > 1) { tap = t; if (op) (op.querySelector('button:not([class*=skip])') || op).click(); }
        if (tap && tap < 99 && op && t > tap + 2.5) { if (!op.classList.contains('go')) op.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); tap = 99; } // an opening that is wound or pulled takes the key
        if (tap && !keys && (!op || t > 20)) { // the way down: quick over the open stretches, and a stop wherever there are words to read
          const vh = w.innerHeight, h = D.documentElement.scrollHeight - vh, at = [...D.querySelectorAll('.wi section:not([class*=hero]),.wi .lx-ev,.wi .it-ev')].filter(e => e.textContent.trim().length > 12 && !e.querySelector('section,article')).map(e => { const r = e.getBoundingClientRect(); return [r.top + w.scrollY, r.height]; }).filter(r => r[0] > vh * .6).sort((a, b) => a[0] - b[0]), stops = [];
          at.forEach(([y, x]) => { const q = clamp(x > vh ? y - vh * .1 : y + x / 2 - vh / 2, 0, h); if (!stops.length || q - stops[stops.length - 1] > vh * .5) stops.push(q); }); const few = stops.slice(0, 4).filter(y => y < h - vh * .4); few.push(h);
          end = Math.min(43.5, t + 20 + few.length * 1.5); const stay = 2.6, go = end - t - 2.2 - stay * (few.length - 1) - 4, all = h || 1; let c = t + 2.2, y = 0; keys = [[t, 0], [c, 0]]; few.forEach((q, i) => { c += go * (.35 / few.length + .65 * (q - y) / all); keys.push([c, q]); y = q; if (i < few.length - 1) { c += stay; keys.push([c, q]); } }); cta = c + .3;
        }
        if (keys) { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, y] = keys[i - 1], [b, z] = keys[i]; top(t >= b ? z : y + (z - y) * ease(clamp((t - a) / (b - a), 0, 1))); if (t >= end) over = true; }
        await new Promise(r => { let k = 0; const f = () => { if (!k) { k = 1; r(); } }; requestAnimationFrame(f); setTimeout(f, 50); });
      }
      clearInterval(live); return await finish(job, enc, last + 1);
    } catch (e) { if (enc) enc.close(); throw e; } finally { clearInterval(live); if (stream) stream.getTracks().forEach(t => t.stop()); box.remove(); }
  }

  // ---------- the window
  const CSS = `.wv .box{max-width:420px}.wv video{display:block;width:min(100%,38vh);aspect-ratio:9/16;margin:10px auto;border-radius:14px;background:#000}.wv progress{width:100%;height:10px;accent-color:#8A6A2B}.wv label.wv-m{display:flex;gap:10px;align-items:center;min-height:44px}.wv label.wv-m input{width:22px;height:22px}.wv .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.wv .btn{min-height:44px}
  .wv-rec{position:fixed;inset:0;z-index:2147483100;background:#15130F;display:grid;place-items:center}.wv-crop{direction:ltr;overflow:hidden;isolation:isolate;transform-style:flat;background:#000}.wv-crop iframe{width:360px;height:640px;border:0;display:block;transform-origin:0 0;pointer-events:none}`;
  let job = null;
  // o: { data, slug, live }. The video of an invitation that is not published carries the words of a preview
  async function open(o) {
    const A = window.Waad, { esc } = A; if (!document.getElementById('wv-css')) { const s = document.createElement('style'); s.id = 'wv-css'; s.textContent = CSS; document.head.append(s); }
    const data = JSON.parse(JSON.stringify(o.data)), tpl = A.tplOf(data.template, data.overrides), is = isFilm(tpl), able = is ? !!await config(3e6) : canRecord() && !!await config(3e6), link = A.shareLink(o.slug), name = 'waad-' + String(o.slug || 'invite').replace(/[^\w-]/g, '') + '.mp4'; let url = '', file = null;
    const why = is ? 'هذا المتصفح لا يستطيع صنع ملف MP4. افتحوا الصفحة في نسخة حديثة من Chrome أو Edge أو Safari.' : 'فيديو هذا القالب يُسجَّل من الشاشة، وهذا يعمل في Chrome أو Edge على الكمبيوتر فقط.';
    A.modal(`<h2 style="margin-top:0">فيديو لواتساب</h2><div data-wv>${able ? '<p class="muted">' : '<p class="muted" hidden>'}${is ? 'فيديو من 30 ثانية: الأسماء، نص الدعوة، الموعد والمكان. يُصنع على جهازكم ولا يُرفع إلى أي مكان.' : 'تُسجَّل الدعوة وهي تفتح وتنزل وحدها، نحو 40 ثانية. سيسألكم المتصفح: اختاروا «هذه العلامة» ثم «مشاركة»، واتركوا الصفحة أمامكم حتى تنتهي.'}</p>
      ${o.live ? '' : '<p class="note">الدعوة غير منشورة، لذلك تظهر كلمات المعاينة فوق الفيديو.</p>'}${able ? `<label class="wv-m"><input type="checkbox" data-music checked> مع موسيقى</label><div class="acts"><button type="button" class="btn pri" data-make>${is ? 'اصنعوا الفيديو' : 'ابدؤوا التسجيل'}</button></div>` : `<p class="note" role="alert" data-no>${why}</p>`}</div>`);
    const m = [...document.querySelectorAll('.modal')].pop(), box = m.querySelector('[data-wv]'); m.classList.add('wv'); let gone = false; const eye = new MutationObserver(() => { if (!m.isConnected && !gone) { gone = true; eye.disconnect(); if (job) job.stop = true; if (url) setTimeout(() => URL.revokeObjectURL(url), 60000); } }); eye.observe(document.body, { childList: true });
    const first = box.innerHTML, show = h => { box.innerHTML = h; }, start = async () => {
      const J = job = { data, tpl, stop: false, music: box.querySelector('[data-music]').checked, mark: o.live ? '' : A.markText() || 'معاينة', say: [], on(x) { const b = box.querySelector('progress'); if (b) { b.value = x; box.querySelector('[data-pc]').textContent = Math.round(x * 100) + '%'; } } };
      show(`<p role="status">نصنع الفيديو… <span data-pc>0%</span></p><progress max="1" value="0" aria-label="تقدّم صنع الفيديو"></progress><div class="acts"><button type="button" class="btn sm ghost" data-stop>إلغاء</button></div>`); const t0 = performance.now();
      try {
        const b = await (is ? film(J) : record(J)); if (gone) return; file = new File([b], name, { type: 'video/mp4' }); url = URL.createObjectURL(b); api.last = { blob: b, ms: Math.round(performance.now() - t0) };
        const can = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        show(`<video controls playsinline src="${url}"></video><p class="muted" style="text-align:center;margin:0">${(b.size / 1e6).toFixed(1)} ميغا</p>${J.say.map(x => `<p class="note">${esc(x)}</p>`).join('')}<div class="acts"><button type="button" class="btn pri" data-get>تنزيل</button>${can ? '<button type="button" class="btn" data-send>إرسال</button>' : ''}${o.live ? '<button type="button" class="btn sm" data-link>نسخ رابط الدعوة</button>' : ''}<button type="button" class="btn sm ghost" data-again>من جديد</button></div>${o.live ? '<p class="note">أرسلوا الرابط بعد الفيديو، لأن الضيف يفتح منه الموقع ويؤكد حضوره.</p>' : ''}`); const f = box.querySelector('[data-get]'); f.focus({ preventScroll: true });
      } catch (e) { if (gone) return; if (!(e instanceof Stop)) console.warn(e); show(first); if (!(e instanceof Stop) || e.message !== 'stop') box.insertAdjacentHTML('beforeend', `<p class="note" role="alert">${esc(e.message || 'لم يكتمل الفيديو')}</p>`); } finally { if (job === J) job = null; }
    };
    box.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if ('make' in d) start(); else if ('stop' in d) { if (job) job.stop = true; } else if ('get' in d) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); } else if ('link' in d) A.copy(link); else if ('again' in d) { URL.revokeObjectURL(url); url = ''; show(first); }
      else if ('send' in d) { try { await navigator.share({ files: [file] }); } catch (x) { if (x.name !== 'AbortError') A.toast('تعذّر الإرسال من هنا. نزّلوا الفيديو وأرسلوه.'); } } });
  }
  const api = window.WaadVideo = { open, canRecord };
})();

;