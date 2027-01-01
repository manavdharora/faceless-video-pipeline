// Real video inside the canvas (Tech ki Tapri ep03+). Frame-exact for capture: before film time t is drawn,
// prepare(t) seeks every clip that is on screen around t and waits for 'seeked', so the frame matches t exactly.
//   clip(id, src, { at, len, from = 0, rate = 1 })  -> plays src from `from` (s) starting at film time `at`, for `len` s
//   draw(g, id, x, y, w, h, { fit: 'cover'|'contain', radius, alpha })
// Clips should be 30 fps, short GOP (tools: ffmpeg -g 15) so seeks are fast.
const V = {};
export function clip(id, src, o) {
  if (V[id]) return V[id];
  const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = src;
  const ready = new Promise((res, rej) => { v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', () => rej(new Error('video failed: ' + src)), { once: true }); });
  return (V[id] = { v, at: 0, len: 1, from: 0, rate: 1, ...o, ready });
}
const want = (c, t) => Math.min(Math.max(0, (c.v.duration || 1) - 0.04), Math.max(0, c.from + Math.min(c.len, Math.max(0, t - c.at)) * c.rate));   // Day 6: holds the clip's last frame after at+len (freeze)
export async function prepare(t) {
  const jobs = [];
  for (const c of Object.values(V)) {
    if (t < c.at - 0.4 || t > c.at + c.len + 0.4) continue;
    await c.ready;
    const w = want(c, t);
    if (Math.abs(c.v.currentTime - w) < 0.002) continue;
    // wait for BOTH 'seeked' and the next presented frame: after 'seeked' alone, headless Chrome can still hand drawImage
    // the previous frame (seen on a clip's first frame). requestVideoFrameCallback fires once the new frame is ready.
    jobs.push(new Promise((r) => {
      let seeked = false, framed = !c.v.requestVideoFrameCallback, done = false;
      const fin = () => { if (!done && seeked && framed) { done = true; r(); } };
      if (c.v.requestVideoFrameCallback) c.v.requestVideoFrameCallback(() => { framed = true; fin(); });
      c.v.addEventListener('seeked', () => { seeked = true; fin(); }, { once: true });
      setTimeout(() => { if (!done) { done = true; r(); } }, 400);
      c.v.currentTime = w;
    }));
  }
  await Promise.all(jobs);
}
const IM = {};
/** still image (album art etc.): image(id, src) registers it; allReady() waits for it to decode */
export function image(id, src) { if (IM[id]) return IM[id].img; const img = new Image(); img.src = src; IM[id] = { img, ready: img.decode() }; return img; }
export const img = (id) => IM[id]?.img;
export async function allReady() { await Promise.all([...Object.values(V).map((c) => c.ready), ...Object.values(IM).map((c) => c.ready)]); }
export function draw(g, id, x, y, w, h, { fit = 'cover', radius = 0, alpha = 1, src = null } = {}) {
  const c = V[id]; if (!c || c.v.readyState < 2 || alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha;
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.clip();
  if (src) g.drawImage(c.v, src[0], src[1], src[2], src[3], x, y, w, h);          // zoom into a region of the video (video pixels)
  else {
    const vw = c.v.videoWidth, vh = c.v.videoHeight, s = fit === 'cover' ? Math.max(w / vw, h / vh) : Math.min(w / vw, h / vh), dw = vw * s, dh = vh * s;
    g.drawImage(c.v, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  g.restore();
}

export function state() { return Object.fromEntries(Object.entries(V).map(([k, c]) => [k, { t: +c.v.currentTime.toFixed(3), rs: c.v.readyState, dur: c.v.duration, seekable: c.v.seekable.length ? [c.v.seekable.start(0), c.v.seekable.end(0)] : [], buffered: c.v.buffered.length ? [c.v.buffered.start(0), c.v.buffered.end(c.v.buffered.length - 1)] : [] }])); }
