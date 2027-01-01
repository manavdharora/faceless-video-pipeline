// LAB (2026-11-30, #8): three.quarks particle beats, deterministic per seek (lab D-media/quarks_harness.html recipe: every seek rebuilds
// the active systems with a seeded Math.random and fixed-steps them from the effect's start to t at 1/120 s; nothing survives between
// frames, so any seek order gives the same frame). Budget: at most 2 short beats in the segment, chalk dust with normal blending
// (matte, no additive glow), each caused by something in the picture (chalk writing finishing, the stamp hitting the board).
import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem, ConstantValue, IntervalValue, SphereEmitter, ConeEmitter, RenderMode, ColorRange,
  ColorOverLife, SizeOverLife, Gradient, PiecewiseBezier, Bezier, ApplyForce, Vector4, Vector3 as QV3 } from 'three.quarks';

const STEP = 1 / 120;
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function dotTex() {                                                  // a hard-ish matte speck (chalk dust is not a light source)
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,0.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let TEX = null, scene = null, batch = null; const FX = [];
const chalkMat = () => new THREE.MeshBasicMaterial({ map: TEX, blending: THREE.NormalBlending, transparent: true, depthWrite: false, toneMapped: false, color: 0xe6e1d4 });

// chalk dust falling off the board: a short burst along a stroke (w wide), drifting down, fading
export function chalkDust(at, pos, { count = 70, w = 1.6, seed = 1, up = 0.6 } = {}) {
  FX.push({ at, life: 1.4, seed, pos, build: () => new ParticleSystem({
    duration: 0.25, looping: false, worldSpace: true, maxParticle: count + 10,
    startLife: new IntervalValue(0.6, 1.2), startSpeed: new IntervalValue(0.2, 0.9), startSize: new IntervalValue(0.018, 0.05),
    startColor: new ColorRange(new Vector4(0.92, 0.9, 0.85, 0.9), new Vector4(0.8, 0.78, 0.72, 0.7)), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(count), cycle: 1, interval: 0.01, probability: 1 }],
    shape: new SphereEmitter({ radius: w / 2, thickness: 1 }), renderMode: RenderMode.BillBoard, material: chalkMat() }),
    behaviors: () => [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(1.6)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(up)),
      new ColorOverLife(new Gradient([[new QV3(1, 1, 1), 0], [new QV3(0.95, 0.93, 0.88), 1]], [[0.9, 0], [0.7, 0.4], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 1, 0.8, 0.5), 0]]))], squash: [1, 0.25, 0.2] });
}
// a puff knocked out of the board by an impact (the stamp): cone outward toward the camera, then falls
export function impactPuff(at, pos, { count = 90, seed = 2 } = {}) {
  FX.push({ at, life: 1.3, seed, pos, rot: [0, 0, 0], build: () => new ParticleSystem({
    duration: 0.2, looping: false, worldSpace: true, maxParticle: count + 10,
    startLife: new IntervalValue(0.5, 1.1), startSpeed: new IntervalValue(0.8, 2.4), startSize: new IntervalValue(0.02, 0.06),
    startColor: new ColorRange(new Vector4(0.93, 0.91, 0.86, 0.85), new Vector4(0.78, 0.76, 0.7, 0.6)), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(count), cycle: 1, interval: 0.01, probability: 1 }],
    shape: new ConeEmitter({ radius: 0.9, angle: 1.0, thickness: 1 }), renderMode: RenderMode.BillBoard, material: chalkMat() }),
    behaviors: () => [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(2.4)),
      new ColorOverLife(new Gradient([[new QV3(1, 1, 1), 0], [new QV3(0.95, 0.93, 0.88), 1]], [[0.85, 0], [0.6, 0.35], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 1, 0.7, 0.3), 0]]))] });
}
export function init(sc) { scene = sc; TEX = dotTex(); }
export const list = () => FX.map((f) => ({ at: f.at, life: f.life, seed: f.seed }));
// rebuild + replay every active system for film time t (called from the world's render hook every frame)
export function update(t) {
  if (batch) { scene.remove(batch); batch.traverse((o) => o.geometry?.dispose?.()); batch = null; }
  const act = FX.map((f, i) => ({ f, i })).filter(({ f }) => t >= f.at && t < f.at + f.life);
  if (!act.length) return;
  const realRandom = Math.random;
  try {
    Math.random = mulberry32(20261130);
    batch = new BatchedRenderer(); scene.add(batch);
    const live = [];
    for (const { f, i } of act) {
      const ps = f.build(); for (const b of f.behaviors()) ps.addBehavior(b);
      ps.emitter.position.set(...f.pos); if (f.rot) ps.emitter.rotation.set(...f.rot); if (f.squash) ps.emitter.scale.set(...f.squash);
      batch.add(ps.emitter); batch.addSystem(ps); live.push({ ps, local: t - f.at, seed: 1000 + f.seed * 31 + i });
    }
    batch.updateMatrixWorld(true);
    for (const L of live) {                                          // each system its own seeded stream
      Math.random = mulberry32(L.seed);
      const n = Math.floor(L.local / STEP + 1e-6), rem = L.local - n * STEP;
      for (let k = 0; k < n; k++) L.ps.update(STEP);
      if (rem > 1e-9) L.ps.update(rem);
    }
    for (const b of batch.batches) b.update();
  } finally { Math.random = realRandom; }
}
