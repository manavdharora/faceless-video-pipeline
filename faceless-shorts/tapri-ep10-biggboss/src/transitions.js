// Scene transitions for the v2 topic world: GLSL ported from HyperFrames' shader-transitions package
// (heygen-com/hyperframes, packages/shader-transitions/src/shaders/registry.ts, Apache-2.0).
// Each shader mixes u_from (the world frozen at the transition's start) into u_to (the live world) by u_progress.
// world.js renders the "from" frame into a target at the start time, then runs this pass between RenderPass and bloom,
// so both frames share the same bloom/grade. Deterministic: progress is a pure function of film time.
import * as THREE from 'three';

const H = `precision highp float; varying vec2 v_uv; uniform sampler2D u_from, u_to; uniform float u_progress; uniform vec2 u_resolution;
  uniform vec3 u_accent, u_accent_bright;\n`;
const FR = {
  'whip-pan': `void main(){ float fromOff=u_progress*1.5; vec3 fromC=vec3(0.);
    for(int i=0;i<10;i++){ float f=float(i)/10.; vec2 fuv=vec2(v_uv.x+fromOff+u_progress*.08*f,v_uv.y); fromC+=texture2D(u_from,clamp(fuv,0.,1.)).rgb; } fromC/=10.;
    float toOff=(1.-u_progress)*1.5; vec3 toC=vec3(0.);
    for(int i=0;i<10;i++){ float f=float(i)/10.; vec2 tuv=vec2(v_uv.x-toOff-(1.-u_progress)*.08*f,v_uv.y); toC+=texture2D(u_to,clamp(tuv,0.,1.)).rgb; } toC/=10.;
    gl_FragColor=vec4(mix(fromC,toC,u_progress),1.); }`,
  'cinematic-zoom': `void main(){ vec2 d=v_uv-vec2(.5); float fromS=u_progress*.08; float toS=(1.-u_progress)*.06; float fr=0.,fg=0.,fb=0.;
    for(int i=0;i<12;i++){ float f=float(i)/12.; fr+=texture2D(u_from,v_uv-d*(fromS*1.06)*f).r; fg+=texture2D(u_from,v_uv-d*fromS*f).g; fb+=texture2D(u_from,v_uv-d*(fromS*.94)*f).b; }
    vec3 fromBl=vec3(fr,fg,fb)/12.; float tr=0.,tg=0.,tb=0.;
    for(int i=0;i<12;i++){ float f=float(i)/12.; tr+=texture2D(u_to,v_uv+d*(toS*1.06)*f).r; tg+=texture2D(u_to,v_uv+d*toS*f).g; tb+=texture2D(u_to,v_uv+d*(toS*.94)*f).b; }
    gl_FragColor=vec4(mix(fromBl,vec3(tr,tg,tb)/12.,u_progress),1.); }`,
  'chromatic-split': `void main(){ vec2 c=v_uv-.5; float fs=u_progress*.06;
    vec3 a=vec3(texture2D(u_from,clamp(v_uv+c*fs,0.,1.)).r, texture2D(u_from,v_uv).g, texture2D(u_from,clamp(v_uv-c*fs,0.,1.)).b);
    float ts=(1.-u_progress)*.06; vec3 b=vec3(texture2D(u_to,clamp(v_uv-c*ts,0.,1.)).r, texture2D(u_to,v_uv).g, texture2D(u_to,clamp(v_uv+c*ts,0.,1.)).b);
    gl_FragColor=vec4(mix(a,b,u_progress),1.); }`,
  'gravitational-lens': `void main(){ vec4 B=texture2D(u_to,v_uv); vec2 uv=v_uv-.5; float dist=length(uv*vec2(1.,u_resolution.y/u_resolution.x)); float pull=u_progress*2.;
    float warpStr=pull*.3/(dist+.1); vec4 A=texture2D(u_from,clamp(v_uv-uv*warpStr,0.,1.)); float horizon=smoothstep(0.,.3,dist/(1.-u_progress*.85+.001));
    float shift=pull*.02/(dist+.2); float r=texture2D(u_from,clamp(v_uv-uv*(warpStr+shift),0.,1.)).r; float b=texture2D(u_from,clamp(v_uv-uv*(warpStr-shift),0.,1.)).b;
    vec3 lensed=vec3(r,A.g,b)*mix(1.,horizon,smoothstep(0.,.3,u_progress)); gl_FragColor=vec4(mix(lensed,B.rgb,smoothstep(.3,.9,u_progress)),1.); }`,
  glitch: `float rand(vec2 co){return fract(sin(dot(co,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ float inten=u_progress*(1.-u_progress)*4.; float lineY=floor(v_uv.y*90.)/90.; float lineDisp=(rand(vec2(lineY,floor(u_progress*17.)))-.5)*.18*inten;
    vec2 block=floor(v_uv*vec2(8.,14.)); float br=rand(block+vec2(floor(u_progress*11.))); float ba=step(.83,br)*inten; vec2 bd=(vec2(rand(block*2.1),rand(block*3.7))-.5)*.35*ba;
    vec2 uv=clamp(v_uv+vec2(lineDisp,0.)+bd,0.,1.); float shift=inten*.035;
    vec3 col=vec3(texture2D(u_from,uv+vec2(shift,0.)).r, texture2D(u_from,uv).g, texture2D(u_from,uv-vec2(shift,0.)).b);
    col-=step(.5,fract(v_uv.y*u_resolution.y*.5))*.05*inten; col*=1.+(rand(vec2(floor(u_progress*23.)))-.5)*.3*inten; float levels=mix(256.,8.,inten*.5); col=floor(col*levels)/levels;
    gl_FragColor=mix(vec4(col,1.),texture2D(u_to,v_uv),u_progress); }`,
  'light-leak': `vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){ vec4 A=texture2D(u_from,v_uv),B=texture2D(u_to,v_uv); vec2 lp=vec2(1.3,-.2); float dist=length(v_uv-lp); float leak=clamp(exp(-dist*1.8)*u_progress*4.,0.,1.);
    vec3 warm=mix(u_accent,u_accent_bright,dist*.7); float flare=exp(-abs(v_uv.y-(-.2+v_uv.x*.3))*15.)*leak*.3;
    vec3 over=aces(A.rgb+warm*leak*3.+u_accent_bright*flare); gl_FragColor=vec4(mix(over,B.rgb,smoothstep(.15,.85,u_progress)),1.); }`,
};
export const NAMES = Object.keys(FR);

export function makePass(W, H_) {
  const mats = {};
  for (const [k, src] of Object.entries(FR)) mats[k] = new THREE.ShaderMaterial({
    uniforms: { u_from: { value: null }, u_to: { value: null }, u_progress: { value: 0 }, u_resolution: { value: new THREE.Vector2(W, H_) },
      u_accent: { value: new THREE.Color(0xff7a3a) }, u_accent_bright: { value: new THREE.Color(0xffd9a0) } },
    vertexShader: 'varying vec2 v_uv; void main(){ v_uv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: H + src, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mats.glitch), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad);
  // A minimal Pass for EffectComposer: reads the live frame (readBuffer) as u_to, mixes in u_from.
  const pass = { enabled: false, needsSwap: true, clear: false, renderToScreen: false, kind: 'glitch', progress: 0, from: null,
    setSize() {}, dispose() {},
    render(renderer, writeBuffer, readBuffer) {
      const m = mats[this.kind]; quad.material = m; m.uniforms.u_from.value = this.from; m.uniforms.u_to.value = readBuffer.texture; m.uniforms.u_progress.value = this.progress;
      renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); renderer.render(qs, qc);
    } };
  return pass;
}
