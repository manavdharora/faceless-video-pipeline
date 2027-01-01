// Shared stage for the Upanishad shorts: scene, light presets, camera moves, lip movement, captions, labels. An episode gives sets, lights and shots.
import * as THREE from 'three';
import { makeRenderer, add, S, V, W, H, FX } from './toon.js';
import { sky, glow, rnd, PI } from './sets.js';
export const EN = new URLSearchParams(location.search).get('lang') === 'en', SX = EN ? '_en' : '';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, eo = (u) => 1 - (1 - clamp(u)) ** 3, back = (u) => { u = clamp(u); return 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; }, m3 = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
export const blink = (t, s = 0) => ((t * 0.37 + s * 0.31) % 1) < 0.045 ? 0.04 : 1;
export async function start(build) {
  const OP = window.OP = { ready: false }; await document.fonts.load('700 40px MK', 'क A'); const D = await (await fetch(`data/lines${SX}.json`)).json(), Ln = D.lines, DUR = D.duration, HOOK = (await (await fetch(EN ? 'en/script.json' : 'hi/script.json')).json()).hook;
  const at = (i, o = 0) => Ln[i].start + o, wd = (i, hi, en, n = 0) => { const s = EN ? en : hi, q = Ln[i].words.filter((w) => w.w.includes(s)); if (!q[n]) throw new Error('no word ' + s + ' in line ' + i); return q[n].s; };
  const quotes = []; Ln.forEach((l) => { let a = null; for (const w of l.words) { if (w.w.includes('«')) a = w.s; if (w.w.includes('»')) { quotes.push([a, w.e]); a = null; } } });
  const env = (t) => { const f = t * 30, k = Math.floor(f), q = f - k; return mix(D.env[k] || 0, D.env[k + 1] || 0, q); }, talk = (t) => quotes.some(([a, b]) => t > a - 0.04 && t < b + 0.04) ? clamp(env(t) * 1.15 - 0.08, 0, 1) : 0;
  const R = makeRenderer(document.getElementById('gl')), scene = new THREE.Scene(), SK = sky(scene); scene.background = new THREE.Color('#000');
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1.5), key = new THREE.DirectionalLight('#fff', 2.5), pt = new THREE.PointLight('#ffb060', 0, 16, 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { near: 1, far: 90 }); key.shadow.bias = -0.0012; key.shadow.normalBias = 0.035; key.shadow.intensity = 0.8; scene.add(hemi, key, key.target, pt); [hemi, key, pt].forEach((l) => l.layers.enable(FX));
  const cam = new THREE.PerspectiveCamera(45, W / H, 0.08, 130), glows = [0, 1, 2, 3].map(() => glow(scene, [0, 0, 0], 3)); let gi = 0;
  const glowAt = (p, s, c = '#fff', o = 1) => { const g = glows[gi++ % 4]; g.visible = true; g.position.set(...p); g.scale.setScalar(s); g.material.color.set(c); g.material.opacity = o; }, light = (p, i, c = '#ffb060') => { pt.position.set(...p); pt.intensity = i; pt.color.set(c); };
  const motes = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(S(0.018, 6, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffe9a8' : '#ffc46a' })); m.layers.set(FX); scene.add(m); return m; });
  const E = build({ scene, cam, at, wd, env, talk, glowAt, light, DUR, Ln }), SH = E.shots, LT = E.lights, sets = E.sets;
  SH.forEach((s, i) => { s.end = i + 1 < SH.length ? SH[i + 1].at : DUR; if (s.end - s.at < 0.3) throw new Error('shot too short or out of order: ' + s.id + ' ' + s.at + ' ' + s.end); });
  const words = Ln.flatMap((l, i) => l.words.map((w) => ({ ...w, w: w.w.replace(/[«»]/g, ''), i }))), caps = [];
  for (const w of words) { const c = caps[caps.length - 1]; if (c && c.i === w.i && c.ws.length < 3 && !/[।,?!:.]$/.test(c.ws[c.ws.length - 1].w) && (c.ws.map((q) => q.w).join(' ') + w.w).length < (EN ? 17 : 15)) c.ws.push(w); else caps.push({ i: w.i, ws: [w] }); }
  caps.forEach((c, i) => { c.s = c.ws[0].s; c.e = Math.min(caps[i + 1]?.ws[0].s ?? 1e9, c.ws[c.ws.length - 1].e + 0.35); });
  const cel = document.getElementById('cap'), hel = document.getElementById('hook');
  function draw(t) {
    let k = SH.findIndex((s) => t < s.end); if (k < 0) k = SH.length - 1; const s = SH[k], l = t - s.at, u = clamp(l / (s.end - s.at));
    for (const [n, q] of Object.entries(sets)) q.G.visible = n === s.set; glows.forEach((g) => (g.visible = false)); gi = 0; E.reset(t);
    const L = LT[s.L]; hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi; key.color.set(L.k); key.intensity = L.ki; pt.intensity = 0; if (L.pt) light(L.pt.slice(0, 3), L.pt[3] * (1 + 0.1 * Math.sin(t * 17) + 0.06 * Math.sin(t * 29)), L.ptc); R.post.fog.value.set(L.fog); R.post.fr.value.set(...L.fr); R.post.vig.value = 0.35; SK.set(s.L, L.sky);
    s.f(t, l, u); E.tick?.(t, s);
    let a = 0; while (a < s.cam.length - 2 && u > s.cam[a + 1][0]) a++; const [ua, pa, ta, fa] = s.cam[a], [ub, pb, tb, fb] = s.cam[a + 1]; let v = clamp((u - ua) / (ub - ua)); v = s.cam.length === 2 ? mix(v, eo(v), 0.45) : eio(v) * 0.6 + v * 0.4; const P = m3(pa, pb, v), T = m3(ta, tb, v), dist = V(...P).distanceTo(V(...T)); let sh = s.shake || 0; for (const q of [].concat(s.shakeAt ?? [])) if (t > q) sh += 0.022 * dist * Math.exp(-(t - q) * 9) / 2;
    cam.position.set(P[0] + sh * Math.sin(t * 61), P[1] + sh * Math.sin(t * 53 + 1), P[2]); cam.fov = mix(fa, fb, v); cam.up.set(0.008 * Math.sin(t * 1.3), 1, 0); cam.lookAt(...T); cam.updateProjectionMatrix(); SK.dome.position.copy(cam.position);
    key.target.position.set(...T); key.position.set(T[0] + L.kp[0] * 1.6, T[1] + L.kp[1] * 1.6, T[2] + L.kp[2] * 1.6); const sb = Math.min(L.sb, Math.max(2.2, dist * 1.5)); Object.assign(key.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb }); key.shadow.camera.updateProjectionMatrix();
    motes.forEach((m, i) => { const q = (t * 0.06 * (1 + rnd(i)) + rnd(i + 11)) % 1, r = dist * 0.75; m.position.set(T[0] + (rnd(i + 2) - 0.5) * r * 1.3 + 0.1 * Math.sin(t + i), T[1] + (q - 0.5) * r * 1.8, T[2] + -rnd(i + 5) * r * 0.8); m.scale.setScalar(clamp(dist * 0.16, 0.1, 2)); });
    R.render(scene, cam, t);
    const c = caps.find((q) => t >= q.s - 0.04 && t < q.e); cel.innerHTML = c ? c.ws.map((w) => (t >= w.s - 0.04 && (w === c.ws[c.ws.length - 1] || t < c.ws[c.ws.indexOf(w) + 1].s - 0.04) ? `<b>${w.w}</b>` : w.w)).join(' ') : '';
    const lb = t < E.hookEnd ? HOOK : s.label?.(t, l, u) || ''; if (hel.dataset.h !== lb) { hel.dataset.h = lb; hel.innerHTML = lb; } hel.style.display = lb ? 'block' : 'none'; }
  Object.assign(OP, { ready: true, duration: () => DUR, seek: draw, draw, shots: () => SH.map((s) => ({ id: s.id, at: s.at, end: s.end, note: '' })), captions: () => caps.map((c) => ({ s: c.s, e: c.e, text: c.ws.map((w) => w.w).join(' ') })), cues: () => [...SH.map((s) => ({ type: s.id, t: s.at })), ...Object.entries(E.marks || {}).map(([type, t]) => ({ type, t }))] }); }
export const boot = (b) => start(b).catch((e) => { window.OP.bootError = String(e.stack || e); });
