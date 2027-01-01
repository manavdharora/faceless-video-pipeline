// Tech ki Tapri kit: brand drawings (ported from tapri-brand/brand.html) + animated UI pieces. Functions take the canvas ctx as `g`.
export const P = {
  roast: '#17110D', roast2: '#241A14', wood: '#5A3A26', wood2: '#3E2819',
  kulhad: '#C8673A', kulhadD: '#9C4A26', chai: '#E8B07A', cream: '#F6E7CF',
  green: '#8DBF6A', blue: '#5FA8D3', chilli: '#E2533B',
  skin: '#B97A52', skinD: '#965E3C', skinL: '#D29468', hair: '#21160F',
  hood: '#2F5D62', hoodD: '#234749', hoodL: '#3B7177',               // teal hoodie (not the reference's blue tee)
};
export const TAU = Math.PI * 2, mix = (a, b, k) => { const A = a.match(/\w\w/g).map(h => parseInt(h, 16)), B = b.match(/\w\w/g).map(h => parseInt(h, 16)); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k))})`; };
export function sm(g, pts) { const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const m0 = mid(pts[n - 1], pts[0]); g.beginPath(); g.moveTo(...m0);
  for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], q[0], q[1]); } g.closePath(); }
export const fs = (g, pts, c) => { sm(g, pts); g.fillStyle = c; g.fill(); };
export function limb(g, ax, ay, bx, by, w1, w2, c) { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ux = dx / l, uy = dy / l;
  fs(g, [[ax - ux * w1 * .4, ay - uy * w1 * .4], [ax + nx * w1 * .6, ay + ny * w1 * .6], [bx + nx * w2 * .6, by + ny * w2 * .6], [bx + ux * w2 * .5, by + uy * w2 * .5], [bx - nx * w2 * .6, by - ny * w2 * .6], [ax - nx * w1 * .6, ay - ny * w1 * .6]], c); }
export const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const q = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(pts[i][0], pts[i][1], ...q); } g.lineTo(...pts[pts.length - 1]); g.stroke(); };

// ── props ──
export function chaiGlass(g, x, y, s, t = 0, steam = true) {          // cutting-chai glass, ribbed, half full
  g.save(); g.translate(x, y); g.scale(s, s);
  fs(g, [[-30, -70], [30, -70], [24, 0], [-24, 0]], 'rgba(246,231,207,0.35)');
  fs(g, [[-27, -44], [27, -44], [23, -2], [-23, -2]], P.chai); fs(g, [[-27, -44], [27, -44], [26, -36], [-26, -36]], mix(P.chai, '#FFFFFF', .35));
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2.5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 10, -66); g.lineTo(k * 8.5, -4); g.stroke(); }
  if (steam) for (let k = 0; k < 3; k++) { const ph = t * 1.4 + k * 2.1; line(g, [[-12 + k * 12, -78], [-20 + k * 12 + Math.sin(ph) * 6, -100], [-8 + k * 12 + Math.sin(ph + 1) * 6, -124], [-14 + k * 12, -146]], `rgba(246,231,207,${0.35 - k * 0.06})`, 4); }
  g.restore();
}
export function kulhad(g, x, y, s) {                                     // clay cup
  g.save(); g.translate(x, y); g.scale(s, s);
  fs(g, [[-62, -96], [62, -96], [48, -6], [30, 4], [-30, 4], [-48, -6]], P.kulhad);
  fs(g, [[18, -96], [62, -96], [48, -6], [30, 4], [14, 2]], P.kulhadD);
  g.fillStyle = mix(P.kulhad, '#000000', .35); g.beginPath(); g.ellipse(0, -96, 62, 14, 0, 0, TAU); g.fill();
  g.fillStyle = P.chai; g.beginPath(); g.ellipse(0, -94, 54, 10, 0, 0, TAU); g.fill();
  g.strokeStyle = mix(P.kulhad, '#FFFFFF', .25); g.lineWidth = 4; g.beginPath(); g.ellipse(0, -96, 62, 14, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  g.restore();
}

// ── the avatar: "Tapri bhaiya", waist-up presenter ──
// pose: wave | point | chai | thumbs | shrug | explain ; mouth: 0 closed smile, 1 open, 2 'o', 3 grin ; eyes: open | happy | wide ; t = time
export function avatar(g, x, y, s, { pose = 'explain', mouth = 0, eyes = 'open', t = 0, look = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const bob = Math.sin(t * 2) * 3; g.translate(0, bob);
  // body: hoodie
  const shY = -330;
  fs(g, [[-230, 40], [-222, shY + 70], [-170, shY + 6], [-70, shY - 14], [70, shY - 14], [170, shY + 6], [222, shY + 70], [230, 40]], P.hood);
  fs(g, [[40, shY - 10], [170, shY + 6], [222, shY + 70], [230, 40], [60, 40]], P.hoodD);
  fs(g, [[-100, -70], [100, -70], [120, 40], [-120, 40]], P.hoodD);                           // pouch pocket
  line(g, [[-100, -70], [100, -70]], P.hoodL, 5);
  // hood folded behind the neck
  fs(g, [[-120, shY - 4], [-80, shY - 50], [80, shY - 50], [120, shY - 4], [60, shY + 20], [-60, shY + 20]], P.hoodL);
  // gamchha (red-white check towel) over the left shoulder: the chaiwala touch
  g.save(); sm(g, [[-200, shY + 30], [-150, shY - 6], [-96, shY + 10], [-110, shY + 140], [-150, shY + 260], [-196, shY + 250]]); g.clip();
  g.fillStyle = '#F2E9DA'; g.fillRect(-260, shY - 40, 200, 340); g.fillStyle = 'rgba(214,64,52,0.85)';
  for (let k = 0; k < 12; k++) { g.fillRect(-260 + k * 22, shY - 40, 9, 340); g.fillRect(-260, shY - 40 + k * 26, 200, 9); }
  g.restore();
  // neck + headphones around it
  limb(g, 0, shY - 70, 0, shY + 6, 70, 80, P.skinD);
  g.strokeStyle = '#1B1B1E'; g.lineWidth = 14; g.beginPath(); g.ellipse(0, shY - 6, 92, 34, 0, 0.05 * Math.PI, 0.95 * Math.PI); g.stroke();
  for (const sd of [-1, 1]) { fs(g, [[sd * 76, shY - 40], [sd * 112, shY - 32], [sd * 116, shY + 18], [sd * 80, shY + 22], [sd * 70, shY - 8]], '#26262B'); fs(g, [[sd * 84, shY - 26], [sd * 104, shY - 22], [sd * 106, shY + 8], [sd * 86, shY + 10]], P.kulhad); }
  // tiny kulhad logo on the hoodie
  kulhad(g, 120, shY + 150, 0.36);

  // arms (sleeves + hands) per pose; returns where a held prop goes
  const arm = (sd, a1, a2, hand) => {
    const sx = sd * 178, sy = shY + 50, ex = sx + Math.sin(a1) * sd * 150, ey = sy + Math.cos(a1) * 150, hx = ex + Math.sin(a1 + a2) * sd * 135, hy = ey + Math.cos(a1 + a2) * 135;
    limb(g, sx, sy, ex, ey, 86, 70, sd < 0 ? P.hood : P.hoodD); limb(g, ex, ey, hx, hy, 70, 60, sd < 0 ? P.hood : P.hoodD);
    const cx = hx + Math.sin(a1 + a2) * sd * 10, cy = hy + Math.cos(a1 + a2) * 10;
    g.fillStyle = P.hoodL; g.beginPath(); g.ellipse(cx, cy, 34, 30, 0, 0, TAU); g.fill();                      // cuff
    const ang = Math.atan2(cy - ey, cx - ex); g.save(); g.translate(cx, cy); g.rotate(ang - Math.PI / 2); if (sd < 0) g.scale(-1, 1);
    if (hand === 'point') { fs(g, [[-26, 6], [24, 6], [26, 46], [-24, 46]], P.skin); limb(g, 8, 10, 10, -48, 18, 16, P.skin); limb(g, -22, 18, -34, 0, 15, 13, P.skinD); }  // index finger up
    else if (hand === 'thumb') { fs(g, [[-26, 6], [24, 6], [26, 50], [-24, 50]], P.skin); limb(g, 18, 22, 22, -30, 20, 17, P.skin); line(g, [[-20, 20], [12, 20]], P.skinD, 3); line(g, [[-20, 34], [12, 34]], P.skinD, 3); }
    else if (hand === 'open') { fs(g, [[-28, 4], [28, 4], [32, 44], [-30, 44]], P.skin); [-21, -7, 7, 21].forEach((fx, i) => limb(g, fx, 36, fx * 1.15, 70 - Math.abs(i - 1.5) * 5, 14, 12, P.skin)); limb(g, 24, 16, 48, -2, 16, 13, P.skin); }
    else fs(g, [[-28, 6], [28, 6], [30, 50], [-28, 50]], P.skin);                                                // fist / holding
    g.restore();
    return [cx + Math.sin(a1 + a2) * sd * 38, cy + Math.cos(a1 + a2) * 38];
  };
  const w = Math.sin(t * 9) * 0.25, g2 = Math.sin(t * 3) * 0.12;
  if (pose === 'wave')    { arm(-1, 0.25, 0.2, 'fist'); arm(1, 2.3 + w, 0.55, 'open'); }
  if (pose === 'point')   { arm(-1, 0.6, 1.5, 'fist'); arm(1, 2.6, 0.25, 'point'); }
  if (pose === 'thumbs')  { arm(-1, 0.25, 0.2, 'fist'); arm(1, 0.9, 1.9, 'thumb'); }
  if (pose === 'shrug')   { arm(-1, 1.2, 1.2, 'open'); arm(1, 1.2, 1.2, 'open'); }
  if (pose === 'explain') { arm(-1, 0.75 + g2, 1.3, 'open'); arm(1, 0.85 - g2, 1.5, 'open'); }
  if (pose === 'chai')    { arm(-1, 0.25, 0.2, 'fist'); const h = arm(1, 0.7, 2.0, 'fist'); chaiGlass(g, h[0] - 4, h[1] + 34, 1.15, t); }

  // head
  const hy = shY - 150;
  g.save(); g.translate(0, hy); g.rotate(Math.sin(t * 1.3) * 0.03);
  for (const sd of [-1, 1]) { fs(g, [[sd * 92, -20], [sd * 124, -24], [sd * 128, 22], [sd * 98, 34]], P.skinD); }                  // ears
  fs(g, [[-104, -40], [-96, -110], [0, -142], [96, -110], [104, -40], [96, 40], [60, 100], [0, 118], [-60, 100], [-96, 40]], P.skin);   // face
  g.save(); sm(g, [[-104, -40], [-96, -110], [0, -142], [96, -110], [104, -40], [96, 40], [60, 100], [0, 118], [-60, 100], [-96, 40]]); g.clip();
  g.fillStyle = 'rgba(120,70,40,0.22)'; g.beginPath(); g.ellipse(120, 20, 70, 140, 0, 0, TAU); g.fill(); g.restore();
  // hair: big wavy quiff, short sides
  fs(g, [[-110, -26], [-118, -96], [-90, -146], [-40, -170], [30, -176], [92, -160], [124, -110], [114, -30], [104, -78], [80, -116], [30, -126], [-10, -112], [-50, -120], [-90, -92]], P.hair);
  fs(g, [[-70, -140], [-40, -184], [10, -206], [70, -204], [118, -178], [132, -140], [96, -142], [50, -150], [0, -146], [-36, -128]], P.hair);   // quiff swept up and right
  line(g, [[-20, -170], [30, -188], [86, -178]], '#3A281C', 6); line(g, [[-40, -150], [10, -164], [60, -160]], '#3A281C', 5);                 // strands
  // eyebrows
  const br = eyes === 'wide' ? -10 : 0;
  for (const sd of [-1, 1]) fs(g, [[sd * 22, -56 + br], [sd * 50, -70 + br], [sd * 82, -62 + br], [sd * 80, -52 + br], [sd * 50, -58 + br], [sd * 24, -46 + br]], P.hair);
  // eyes
  for (const sd of [-1, 1]) {
    const ex = sd * 48, ey = -20;
    if (eyes === 'happy') { line(g, [[ex - 20, ey + 4], [ex, ey - 12], [ex + 20, ey + 4]], '#1A100B', 7); continue; }
    const ry = eyes === 'wide' ? 24 : 20;
    g.fillStyle = '#FFFDF7'; g.beginPath(); g.ellipse(ex, ey, 22, ry, 0, 0, TAU); g.fill();
    g.fillStyle = '#4A2A16'; g.beginPath(); g.arc(ex + 4 + look * 6, ey + 2, 13, 0, TAU); g.fill();
    g.fillStyle = '#120A06'; g.beginPath(); g.arc(ex + 4 + look * 6, ey + 2, 7, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + 9 + look * 6, ey - 4, 4.5, 0, TAU); g.fill();
    line(g, [[ex - 24, ey - 6], [ex, ey - ry - 2], [ex + 24, ey - 8]], '#1A100B', 5);
  }
  // nose
  line(g, [[6, -4], [14, 30], [0, 36]], P.skinD, 6);
  // mouth shapes (for talking)
  const my = 66;
  if (mouth === 0) line(g, [[-30, my - 4], [0, my + 10], [30, my - 4]], '#5A2015', 7);
  else if (mouth === 1) { fs(g, [[-32, my - 8], [32, my - 8], [24, my + 22], [0, my + 30], [-24, my + 22]], '#5A1A14'); fs(g, [[-14, my + 16], [14, my + 16], [10, my + 26], [-10, my + 26]], '#D8605A'); fs(g, [[-28, my - 8], [28, my - 8], [26, my - 1], [-26, my - 1]], '#FFFDF7'); }
  else if (mouth === 2) { g.fillStyle = '#5A1A14'; g.beginPath(); g.ellipse(0, my + 6, 15, 20, 0, 0, TAU); g.fill(); }
  else { fs(g, [[-42, my - 10], [42, my - 10], [30, my + 22], [0, my + 30], [-30, my + 22]], '#5A1A14'); fs(g, [[-38, my - 10], [38, my - 10], [34, my + 2], [-34, my + 2]], '#FFFDF7'); }
  g.restore();
  g.restore();
}

// ── logo mark: kulhad with steam that turns into </> ──
export function logo(g, cx, cy, r, { bg = true } = {}) {
  g.save(); g.translate(cx, cy);
  if (bg) { const rg = g.createRadialGradient(0, -r * .2, r * .1, 0, 0, r); rg.addColorStop(0, '#2C2018'); rg.addColorStop(1, P.roast); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = P.chai; g.lineWidth = r * 0.035; g.beginPath(); g.arc(0, 0, r * 0.93, 0, TAU); g.stroke(); }
  kulhad(g, 0, r * 0.52, r / 200);
  g.font = `700 ${r * 0.5}px JBM`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = P.cream;
  g.fillText('</>', 0, -r * 0.34);
  for (let k = -1; k <= 1; k++) line(g, [[k * r * .16, r * .02], [k * r * .16 - r * .05, -r * .06], [k * r * .16 + r * .03, -r * .12]], 'rgba(246,231,207,0.55)', r * .03);
  g.restore();
}
export function wordmark(g, x, y, size, align = 'left') {
  g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `800 ${size}px Baloo`;
  const parts = [['Tech ', P.cream], ['ki ', P.chai], ['Tapri', P.kulhad]];
  const total = parts.reduce((n, [s]) => n + g.measureText(s).width, 0); let cx = align === 'center' ? x - total / 2 : x;
  for (const [s, c] of parts) { g.fillStyle = c; g.fillText(s, cx, y); cx += g.measureText(s).width; }
  g.font = `600 ${size * 0.42}px Baloo`; g.fillStyle = 'rgba(246,231,207,0.7)'; g.textAlign = align === 'center' ? 'center' : 'left';
  g.fillText('टेक की टपरी · chai pe tech ki baat', align === 'center' ? x : x + 4, y + size * 0.62);
  g.restore();
}

// ── the tapri set: night, string lights, counter with kettle ──
export function tapriSet(g, W, H, t = 0) {
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#120D0A'); bg.addColorStop(0.6, P.roast); bg.addColorStop(1, '#0E0A08'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // string lights across the top
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 3; g.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const yy = 150 + 40 * Math.sin((x / W) * Math.PI); x === -20 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
  for (let k = 0; k < 11; k++) { const x = 40 + k * (W - 80) / 10, yy = 150 + 40 * Math.sin((x / W) * Math.PI) + 14, fl = 0.75 + 0.25 * Math.sin(t * 3 + k * 1.7), col = [P.chai, P.kulhad, P.green, P.blue][k % 4];
    const rg = g.createRadialGradient(x, yy, 0, x, yy, 60); rg.addColorStop(0, col.replace(')', '').length ? hexA(col, 0.45 * fl) : col); rg.addColorStop(1, hexA(col, 0)); g.fillStyle = rg; g.fillRect(x - 60, yy - 60, 120, 120);
    g.fillStyle = hexA(col, 0.95); g.beginPath(); g.ellipse(x, yy, 9, 13, 0, 0, TAU); g.fill(); }
}
export function counter(g, W, H, t = 0) {
  const top = H - 330;
  g.fillStyle = P.wood; g.fillRect(0, top, W, 26); g.fillStyle = P.wood2; g.fillRect(0, top + 26, W, H - top);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, top + 26 + k * 50); g.lineTo(W, top + 26 + k * 50); g.stroke(); }
  // kettle on the counter, glasses lined up
  g.save(); g.translate(W - 120, top); g.scale(0.72, 0.72); fs(g, [[-70, 0], [-60, -110], [60, -110], [70, 0]], '#A7A9AC'); fs(g, [[20, 0], [30, -110], [60, -110], [70, 0]], '#86888C');
  g.strokeStyle = '#86888C'; g.lineWidth = 12; g.beginPath(); g.arc(0, -120, 40, Math.PI, 0); g.stroke(); fs(g, [[-62, -70], [-110, -110], [-118, -100], [-70, -50]], '#A7A9AC');
  for (let k = 0; k < 3; k++) { const ph = t * 1.2 + k * 2; line(g, [[-112 + k * 6, -118], [-120 + Math.sin(ph) * 8, -150], [-108 + Math.sin(ph + 1) * 8, -182], [-116, -214]], `rgba(246,231,207,${0.3 - k * 0.07})`, 5); }
  g.restore();
  for (let k = 0; k < 4; k++) chaiGlass(g, 90 + k * 64, top, 0.9, t + k, false);
}
export function hexA(h, a) { const A = h.match(/\w\w/g).map(x => parseInt(x, 16)); return `rgba(${A},${a})`; }

// ── a UI card in brand style (chalkboard-meets-terminal) ──
export function card(g, x, y, w, h, title, lines, accent = P.chai) {
  g.save(); g.fillStyle = 'rgba(28,36,30,0.96)'; g.beginPath(); g.roundRect(x, y, w, h, 26); g.fill();
  g.strokeStyle = P.wood; g.lineWidth = 12; g.stroke();                                                       // wooden frame like a tapri menu board
  g.fillStyle = accent; g.beginPath(); g.roundRect(x + 30, y + 26, 220, 46, 23); g.fill();
  g.fillStyle = P.roast; g.font = '800 26px Baloo'; g.textBaseline = 'middle'; g.fillText(title, x + 52, y + 51);
  g.font = '500 34px JBM'; g.textBaseline = 'alphabetic';
  lines.forEach(([txt, col], i) => { g.fillStyle = col || P.cream; g.fillText(txt, x + 40, y + 132 + i * 54); });
  g.restore();
}


// ═════════ animated UI pieces for episodes ═════════
export const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const pop = (k) => { k = Math.max(0, Math.min(1, k)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
/** the menu board (empty): wooden frame, chalk-green surface */
export function board(g, x, y, w, h) {
  g.save(); g.fillStyle = 'rgba(28,36,30,0.97)'; g.beginPath(); g.roundRect(x, y, w, h, 26); g.fill();
  g.strokeStyle = P.wood; g.lineWidth = 12; g.stroke(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 10, y + 10, w - 20, h - 20, 20); g.stroke(); g.restore();
}
export function txt(g, s, x, y, { size = 44, color = P.cream, font = 'Baloo', weight = 800, align = 'center', alpha = 1, base = 'middle' } = {}) {
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y); g.restore();
}
/** phone: screen = pay | pin | done | blank; press 0..1 animates the button */
export function phone(g, x, y, s, { screen = 'pay', amt = '₹10', press = 0, pin = 0, label = '' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#0E0E10'; g.beginPath(); g.roundRect(-110, -200, 220, 400, 34); g.fill(); g.strokeStyle = '#3A3A40'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#1C2A24'; g.beginPath(); g.roundRect(-96, -182, 192, 364, 24); g.fill();
  if (screen === 'pay') {
    txt(g, amt, 0, -90, { size: 64, color: P.cream });
    txt(g, label || 'to rahul@bank', 0, -36, { size: 22, color: 'rgba(246,231,207,.7)', font: 'JBM', weight: 500 });
    const sc = press > 0 && press < 0.5 ? 1 - 0.12 * Math.sin(Math.PI * press * 2) : 1;
    g.save(); g.translate(0, 90); g.scale(sc, sc); g.fillStyle = press >= 0.5 ? P.green : P.chai; g.beginPath(); g.roundRect(-74, -32, 148, 64, 32); g.fill(); txt(g, 'PAY', 0, 2, { size: 34, color: P.roast }); g.restore();
  } else if (screen === 'pin') {
    txt(g, 'UPI PIN', 0, -90, { size: 30, color: 'rgba(246,231,207,.8)', font: 'JBM', weight: 600 });
    for (let k = 0; k < 4; k++) { g.fillStyle = k < pin ? P.cream : 'rgba(246,231,207,.25)'; g.beginPath(); g.arc(-54 + k * 36, -20, 11, 0, TAU); g.fill(); }
  } else if (screen === 'done') {
    const p = pop(press); g.fillStyle = P.green; g.beginPath(); g.arc(0, -40, Math.max(0, 54 * p), 0, TAU); g.fill(); tick(g, 0, -40, 1.1 * p, 1, P.roast);
    txt(g, amt + ' sent', 0, 60, { size: 34, color: P.cream });
  }
  g.restore();
}
/** a server or system box with a label */
export function box(g, x, y, w, h, label, { sub = '', color = P.blue, glow = 0, alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  if (glow > 0) { const rg = g.createRadialGradient(x, y, 10, x, y, Math.max(w, h)); rg.addColorStop(0, hexA(color, 0.35 * glow)); rg.addColorStop(1, hexA(color, 0)); g.fillStyle = rg; g.fillRect(x - w * 1.2, y - h * 1.6, w * 2.4, h * 3.2); }
  g.fillStyle = '#141B17'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 18); g.fill(); g.strokeStyle = color; g.lineWidth = 5; g.stroke();
  for (let k = 0; k < 3; k++) { g.fillStyle = k === 0 ? color : 'rgba(246,231,207,.25)'; g.beginPath(); g.arc(x - w / 2 + 26 + k * 20, y - h / 2 + 24, 6, 0, TAU); g.fill(); }
  txt(g, label, x, y + (sub ? -6 : 8), { size: Math.min(44, (w - 30) / Math.max(4, label.length) * 1.8), color: P.cream });
  if (sub) txt(g, sub, x, y + 36, { size: 24, color, font: 'JBM', weight: 600 });
  g.restore();
}
/** dashed path a to b with a travelling packet at progress k (0..1) */
export function packet(g, ax, ay, bx, by, k, { color = P.chai, label = '', dash = true, icon = null } = {}) {
  g.save();
  if (dash) { g.setLineDash([14, 12]); g.strokeStyle = 'rgba(246,231,207,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.setLineDash([]); }
  if (k > 0 && k < 1) {
    const e = ease(k), x = ax + (bx - ax) * e, y = ay + (by - ay) * e;
    for (let j = 1; j <= 6; j++) { const ej = ease(Math.max(0, k - j * 0.025)); g.fillStyle = hexA(color, 0.5 - j * 0.07); g.beginPath(); g.arc(ax + (bx - ax) * ej, ay + (by - ay) * ej, 16 - j * 1.5, 0, TAU); g.fill(); }
    g.fillStyle = color; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill();
    if (icon === 'lock') lock(g, x, y + 4, 0.38, 1, P.roast);
    if (icon === 'coin') coin(g, x, y, 0.75);
    if (label) txt(g, label, x, y - 46, { size: 26, color, font: 'JBM', weight: 700 });
  }
  g.restore();
}
export function tick(g, x, y, s = 1, k = 1, color = P.green) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = color; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  const L1 = Math.hypot(18, 18), L2 = Math.hypot(32, 36), d = (L1 + L2) * Math.max(0, Math.min(1, k));
  g.beginPath(); g.moveTo(-24, 0);
  if (d <= L1) g.lineTo(-24 + 18 * d / L1, 18 * d / L1); else { g.lineTo(-6, 18); const f = (d - L1) / L2; g.lineTo(-6 + 32 * f, 18 - 36 * f); }
  g.stroke(); g.restore();
}
export function cross(g, x, y, s = 1, color = P.chilli) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = color; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -20); g.lineTo(20, 20); g.moveTo(20, -20); g.lineTo(-20, 20); g.stroke(); g.restore(); }
export function lock(g, x, y, s = 1, closed = 1, color = P.chai) {
  g.save(); g.translate(x, y); g.scale(s, s); const lift = 14 * (1 - closed);
  g.strokeStyle = color; g.lineWidth = 12; g.beginPath(); g.moveTo(-24, -10 - lift); g.arc(0, -24 - lift, 24, Math.PI, 0); g.lineTo(24, -10 - lift); g.stroke();
  g.fillStyle = color; g.beginPath(); g.roundRect(-36, -14, 72, 58, 10); g.fill(); g.fillStyle = P.roast; g.beginPath(); g.arc(0, 10, 8, 0, TAU); g.fill(); g.fillRect(-3, 10, 6, 16); g.restore();
}
/** an eye with a slash: cannot see */
export function eyeOff(g, x, y, s = 1, color = P.cream) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = color; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 44, 24, 0, 0, TAU); g.stroke();
  g.fillStyle = color; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.strokeStyle = P.chilli; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, -32); g.lineTo(40, 32); g.stroke(); g.restore();
}
/** a coin with the rupee sign */
export function coin(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#D8A93E'; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); g.strokeStyle = '#B98A26'; g.lineWidth = 5; g.stroke(); txt(g, '₹', 0, 3, { size: 34, color: '#7A5512' }); g.restore(); }
/** chrome: handle, progress segments, section tag */
export function chrome(g, W, { handle = '@techkitapri.exe', seg = 0, segs = 5, segK = 0, tag = '' } = {}) {
  txt(g, handle, 48, 66, { size: 30, color: 'rgba(246,231,207,.85)', font: 'JBM', weight: 600, align: 'left' });
  const sw = (W - 96 - (segs - 1) * 12) / segs;
  for (let k = 0; k < segs; k++) {
    g.fillStyle = 'rgba(246,231,207,.18)'; g.beginPath(); g.roundRect(48 + k * (sw + 12), 92, sw, 8, 4); g.fill();
    const f = k < seg ? 1 : k === seg ? segK : 0;
    if (f > 0) { g.fillStyle = P.chai; g.beginPath(); g.roundRect(48 + k * (sw + 12), 92, Math.max(8, sw * f), 8, 4); g.fill(); }
  }
  if (tag) { g.font = '800 28px Baloo'; const tw = g.measureText('● ' + tag).width + 40; g.fillStyle = P.kulhad; g.beginPath(); g.roundRect(48, 236, tw, 50, 25); g.fill(); txt(g, '● ' + tag, 68, 262, { size: 28, align: 'left' }); }
}
