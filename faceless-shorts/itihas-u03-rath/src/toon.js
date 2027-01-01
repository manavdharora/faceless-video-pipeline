// Toon 3D kit: stepped light (MeshToonMaterial + shadow map), ink edges from a normal + depth pass, thick back-face hulls on characters.
import * as THREE from 'three';
export const W = 1080, H = 1920, INK = new THREE.Color('#1a0f24');
const grad = new THREE.DataTexture(new Uint8Array([70, 70, 175, 255]), 4, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = new Map(), hulls = new Map();
export function toon(color, o = {}) { const k = color + JSON.stringify({ ...o, map: o.map?.uuid }); if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o })); return mats.get(k); }
export function hullMat(w) { if (!hulls.has(w)) { const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`); }; m.customProgramCacheKey = () => 'hull' + w; hulls.set(w, m); } return hulls.get(w); }
export const NOINK = 3;                                            // lit things (light figure, orbs, moon): own depth, no ink edge on or through them
export const FX = 2;                                               // layer for things that must not get ink edges (hulls, puffs, glows)
export function add(parent, geo, color, pos = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, o.mat || toon(color, o.m || {})); m.position.set(...pos); if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...(Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]));
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; parent.add(m);
  if (o.ink) { const h = new THREE.Mesh(geo, hullMat(o.ink)); h.layers.set(FX); m.add(h); } return m; }
export const S = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b);
export const V = (...a) => new THREE.Vector3(...a);
export function taper(pts, r, seg = 24, rad = 12) {                 // tube through points whose radius is r(u): limbs, horns, moustache, locks
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), g = new THREE.TubeGeometry(c, seg, 1, rad), p = g.attributes.position, q = V(), v = V();
  for (let i = 0; i <= seg; i++) { const u = i / seg; c.getPointAt(u, q); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(q).multiplyScalar(r(u)).add(q); p.setXYZ(k, v.x, v.y, v.z); } } return g; }
export function merge(list) {                                       // [{geo, color, m}] -> one geometry with vertex colours (for instancing)
  const P = [], N = [], C = [];
  for (const { geo, color, m } of list) { const g = (geo.index ? geo.toNonIndexed() : geo.clone()); if (m) g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); const c = new THREE.Color(color); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; }
export const mt = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
export function canvasTex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }

export function makeRenderer(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const col = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), nor = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  const nm = new THREE.MeshNormalMaterial(), bm = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const post = new THREE.ShaderMaterial({ uniforms: { c: { value: col.texture }, n: { value: nor.texture }, d: { value: nor.depthTexture }, near: { value: 0.1 }, far: { value: 120 }, fog: { value: new THREE.Color('#3a2560') }, fr: { value: new THREE.Vector2(18, 60) }, ink: { value: INK }, t: { value: 0 }, vig: { value: 0.5 }, tint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D c,n,d; uniform float near,far,t,vig; uniform vec3 fog,ink,tint; uniform vec2 fr;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      float dep(vec2 p){ float z=texture2D(d,p).x*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
      vec3 nn(vec2 p){ return texture2D(n,p).xyz*2.-1.; }
      void main(){ vec2 px=vec2(1./${W}.,1./${H}.); vec2 w=(vec2(vn(u*vec2(90.,160.)),vn(u*vec2(90.,160.)+40.))-.5)*px*2.2; vec2 p=u+w; float z=dep(p);
        float e=0.; float mk=0.; for(int i=0;i<4;i++){ vec2 a=px*2.6*vec2(i<2?1.:-1.,(i==0||i==2)?1.:-1.); vec3 q=texture2D(n,p+a).rgb; if(q.r+q.g+q.b<.06) mk=1.; } vec3 q0=texture2D(n,p).rgb; if(q0.r+q0.g+q0.b<.06) mk=1.; for(int i=0;i<2;i++){ float r=i==0?1.:1.9; vec2 a=px*r; float d1=dep(p+a),d2=dep(p-a),d3=dep(p+vec2(a.x,-a.y)),d4=dep(p-vec2(a.x,-a.y));
          float dd=abs(d1+d2-2.*z)+abs(d3+d4-2.*z); vec3 n0=nn(p); float ne=length(nn(p+a)-nn(p-a))+length(nn(p+vec2(a.x,-a.y))-nn(p-vec2(a.x,-a.y)));
          float g=1.-max(0.,-dot(n0,vec3(0,0,-1))); float k=max(smoothstep(.02,.06,dd/z/(1.+3.*g)),smoothstep(.55,1.1,ne)); e=max(e,k*(i==0?1.:.6)); }
        float f=smoothstep(fr.x,fr.y,z); f=mix(f,floor(f*5.+.5)/5.,.45); if(z>106.) f=0.; e*=(1.-.75*f)*(1.-mk);
        vec3 q=texture2D(c,u).rgb; q=mix(q,fog,f*.85); q=mix(q,ink*ink,e*.92); q*=tint;
        float g=vn(u*vec2(26.,46.))*.6+vn(u*vec2(90.,160.))*.4; q*=.95+.1*g;                              // a little paint mottle
        vec2 v=u-.5; q*=1.-vig*dot(v,v)*1.5; q=q/(1.+max(q-.85,0.)*.55);
        q=mix(q*12.92,1.055*pow(max(q,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,q)); q+=(hash(u*777.+t)-.5)*.018; gl_FragColor=vec4(q,1.); }` });
  const fs = new THREE.Scene(); const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); fq.frustumCulled = false; fs.add(fq); const fc = new THREE.Camera();
  return { R, post: post.uniforms, render(scene, cam, t) { post.uniforms.t.value = t; post.uniforms.near.value = cam.near; post.uniforms.far.value = cam.far; const bg = scene.background;
    cam.layers.set(0); scene.overrideMaterial = nm; scene.background = null; R.setRenderTarget(nor); R.setClearColor(0x8080ff, 1); const sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.clear(); R.render(scene, cam); R.autoClear = false; cam.layers.set(NOINK); scene.overrideMaterial = bm; R.render(scene, cam); R.autoClear = true; cam.layers.set(0); R.shadowMap.autoUpdate = sh; scene.overrideMaterial = null; scene.background = bg;
    cam.layers.enable(FX); R.setRenderTarget(col); R.clear(); R.render(scene, cam); R.setRenderTarget(null); R.render(fs, fc); } }; }
