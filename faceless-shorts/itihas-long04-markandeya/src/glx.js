// Painted-light backdrops for long-form #4: a half-resolution WebGL2 canvas, one fragment shader per look, drawn onto the 2D stage.
// Everything is a pure function of the arguments (film time t is passed in). Colours are [r,g,b] 0..1. y runs down, 0..1.
const GW = 960, GH = 540;
const CV = document.createElement('canvas'); CV.width = GW; CV.height = GH;
const gl = CV.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const LIB = `#version 300 es
precision highp float; in vec2 uv; out vec4 O; uniform float T; uniform sampler2D N;
float n2(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return texture(N,(i+f+.5)/256.).r; }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float fbm3(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s*1.14; }
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float stars(vec2 p,float dens){ float s=0.; for(int k=0;k<2;k++){ float g=k==0?90.:170.; vec2 q=p*g, c=floor(q); float r=h1(c+float(k)*17.); if(r>1.-dens){ vec2 o=vec2(h1(c+3.),h1(c+9.))*.6+.2; float d=length(fract(q)-o); s+=smoothstep(.16,.0,d)*(.35+.65*h1(c+5.))*(.7+.3*sin(T*(1.+3.*h1(c+1.))+r*90.)); } } return s; }
`;
const SH = {
  // sea + sky. top,hor = sky colours; sea = deep water colour; L = light (x,y,radius,strength), Lc colour; W = (horizon, wave, stars, cloud); X = (lightning, rain, mist, reflect)
  ocean: `uniform vec3 top,hor,sea,Lc; uniform vec4 L,W,X; const float A=1.7778;
  vec3 sky(vec2 q){ float k=clamp(q.y/W.x,0.,1.); vec3 c=mix(top,hor,pow(k,2.2)); 
    if(W.w>0.){ vec2 cp=vec2(q.x*A*1.5,(1.-k)*2.2+.2)/( .35+.9*(1.-k)); float f=fbm(cp*1.6+vec2(T*.03,0.)); float m=smoothstep(.38,.75,f)*W.w; c=mix(c,hor*.55+top*.4+f*f*hor*.7,m); c+=X.x*vec3(.55,.62,.9)*smoothstep(.35,.8,f)*(.4+.6*fbm3(cp*3.)); }
    c+=stars(vec2(q.x*A,q.y),W.z)*(1.-W.w*.8)*smoothstep(1.,.55,k);
    float d=length((q-L.xy)*vec2(A,1.)); c+=Lc*L.w*(exp(-d*d/(L.z*L.z))*.8+.05*L.z/(d+.04)); return c; }
  void main(){ vec3 c; if(uv.y<W.x){ c=sky(uv); } else {
      float v=uv.y-W.x, d=.16/(v+.012); vec2 p=vec2((uv.x-.5)*A*d*3.,d*4.); float w=W.y, lod=clamp(1.2-d*.09,.0,1.);
      vec2 q1=p*vec2(1.3,2.2)+vec2(T*.10,T*.42), q2=p*vec2(3.1,5.)-vec2(T*.21,T*-.55); 
      float a=fbm(q1), a2=fbm(q1+vec2(.13,0.)), b=n2(q2), b2=n2(q2+vec2(.3,0.)), cy=fbm(q1+vec2(0.,.16));
      vec2 nr=vec2((a2-a)*2.6+(b2-b)*.55*lod,(cy-a)*2.4+(b-.5)*.35*lod)*w;
      vec2 r=vec2(uv.x+nr.x*.10,max(0.,W.x-v*.8+nr.y*.14)); float fr=mix(.18,.9,pow(clamp(1.-v*1.5,0.,1.),2.5))*X.w;
      c=sea*(0.55+.9*a)+sky(r)*fr*(.55+.45*a);
      float gx=(uv.x-L.x)*A+nr.x*.55; float col=exp(-gx*gx/(.0025+L.z*L.z*.35+v*v*.09)); float gl1=smoothstep(.30,.95,.5+nr.x*2.2+nr.y*2.4+(b-.5)*.9*lod);
      c+=Lc*L.w*col*(gl1*1.1+.10)*smoothstep(1.4,.0,v)*(.55+.45*(1.-v)); c+=vec3(.6,.7,.8)*smoothstep(.74,.95,a+b*.22*lod)*.18*w; c+=X.x*vec3(.35,.4,.6)*max(0.,nr.y+.25); }
    if(X.z>0.){ float m=exp(-abs(uv.y-W.x)*7.)*(.55+.6*fbm3(vec2(uv.x*3.+T*.05,uv.y*7.))); c=mix(c,hor*1.05+Lc*L.w*.12,m*X.z); }
    if(X.y>0.){ for(int k=0;k<2;k++){ float s=k==0?90.:150.; vec2 q=vec2(uv.x*s+uv.y*s*.12,uv.y*(k==0?5.:8.)-T*(k==0?9.:13.)); q.y+=h1(vec2(floor(q.x),2.))*9.; vec2 f=fract(q); float r=h1(floor(q)); c+=vec3(.5,.58,.7)*X.y*step(.55,r)*smoothstep(.12,.0,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.6,f.y)*.34; } }
    O=vec4(c,1.); }`,
  // nebula / cosmos: A,B,C colours; P=(swirl, scale, density, stars); Q=(cx,cy,core,rot)
  nebula: `uniform vec3 A,B,C; uniform vec4 P,Q; void main(){ vec2 p=(uv-Q.xy)*vec2(1.7778,1.); float r=length(p); float a=P.x*1.6/(r+.35)+Q.w; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*P.y;
    float w=fbm(q*1.3+T*.012), f=fbm(q*2.+w*2.2+vec2(T*.02,0.)), g=fbm(q*3.4-w*1.6+4.); float d=smoothstep(.32,.9,f)*P.z; vec3 c=A*(.35+.6*w)+B*d*1.1+C*pow(max(0.,g*f*2.2-.45),2.)*1.6*P.z;
    c*=mix(1.,.25,smoothstep(.55,.35,g)*.7); c+=stars(q*.55+3.,P.w)*vec3(1.,.95,.88); c+=C*Q.z*(exp(-r*r*22.)*1.2+.04/(r+.05)); O=vec4(c,1.); }`,
  // fire wall rising from the bottom; F=(height 0..1.4, heat, seed, sky mix); base = backdrop colour
  fire: `uniform vec3 base; uniform vec4 F; void main(){ vec2 p=vec2(uv.x*1.7778,1.-uv.y); float n=fbm(vec2(p.x*2.6+F.z,p.y*1.7-T*1.15)), m=fbm(vec2(p.x*6.+n*2.,p.y*3.4-T*2.3)); float h=p.y/max(.02,F.x); float k=clamp(1.25-h+ (n-.5)*1.5+(m-.5)*.55,0.,1.6);
    vec3 c=base*(1.-.5*k); c+=vec3(.75,.10,.02)*smoothstep(.12,.5,k)*F.y; c+=vec3(.75,.40,.05)*smoothstep(.45,.95,k)*F.y; c+=vec3(.55,.52,.35)*smoothstep(.95,1.45,k)*F.y; float sm=fbm(vec2(p.x*1.8,p.y*1.6-T*.3)); c+=vec3(.25,.10,.05)*sm*F.w; O=vec4(c,1.); }`,
  // hot sky: H=(heat, haze, horizon, dust)
  heat: `uniform vec3 top,hor; uniform vec4 H; void main(){ float k=clamp(uv.y/H.z,0.,1.); vec2 q=uv+vec2(0.,.006*H.x*sin(uv.x*60.+T*4.+uv.y*90.)*smoothstep(.6,1.,k)); vec3 c=mix(top,hor,pow(k,1.6)); float f=fbm(vec2(q.x*3.4+T*.04,q.y*6.)); float g=fbm(vec2(q.x*7.-T*.12,q.y*11.+f*2.)); c+=(f-.5)*H.w*hor*.7+(g-.5)*H.w*hor*.35; c*=1.+H.x*.18*sin(T*1.7)*k; O=vec4(c,1.); }`,
  // light tunnel; V=(speed phase, open 0..1, twist, dark); A inner, B outer
  tunnel: `uniform vec3 A,B; uniform vec4 V; void main(){ vec2 p=(uv-.5)*vec2(1.7778,1.); float r=length(p)+1e-3, a=atan(p.y,p.x); float z=.35/r; vec2 dr=p/r; float ca=cos(V.z*z), sa=sin(V.z*z); dr=mat2(ca,-sa,sa,ca)*dr; float n=fbm(dr*2.4+vec2(z*.9+V.x,z*.5)), m=n2(vec2((a+3.14159265)*40.7436654,z*.7+V.x*2.2)); float s=pow(m,5.)*1.8+pow(n,2.)*1.1; float o=V.y; vec3 c=mix(B,A,clamp(o*1.4-r*.9,0.,1.))*s*smoothstep(0.,.35,r+.05); c+=A*(o*o*.30/(r*r*6.+.06)); c*=1.-V.w*smoothstep(.2,1.,r); O=vec4(c,1.); }`,
  // billowing cloud sky: top,hor,lit; C=(cover, scale, speed, flash); D=(light x, light y, strength, horizon)
  clouds: `uniform vec3 top,hor,lit; uniform vec4 C,D; void main(){ float k=uv.y; vec3 s=mix(top,hor,pow(clamp(k/D.w,0.,1.),1.4)); vec2 q=vec2(uv.x*1.7778,uv.y*1.25)*C.y; float w=fbm(q*.8+T*C.z*.3), f=fbm(q+w*1.5+vec2(T*C.z,0.)); vec2 ld=normalize(D.xy-uv+1e-3)*.05; float f2=fbm(q+w*1.5+vec2(T*C.z,0.)+ld*C.y*1.4); float cov=smoothstep(1.-C.x,1.-C.x+.34,f+.12); float li=clamp((f-f2)*4.5+.45,0.,1.); float d=length((uv-D.xy)*vec2(1.7778,1.)); vec3 cl=mix(hor*.35+top*.35,lit,li*(.35+.65*exp(-d*1.3))); s+=lit*D.z*(exp(-d*d*9.)*.6+.03/(d+.05)); s=mix(s,cl,cov*.93); s+=C.w*vec3(.6,.66,.95)*(.25+li*.9)*cov; O=vec4(s,1.); }`,
};
const PR = {}; let NT = null;
function prog(name) { if (PR[name]) return PR[name];
  const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`${name}: ${gl.getShaderInfoLog(s)}`); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, LIB + SH[name])); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  if (!NT) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const d = new Uint8Array(65536); let s = 1234567; for (let i = 0; i < 65536; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s >> 12) & 255; }
    NT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, NT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  return (PR[name] = { p, u: {} }); }
function run(g, name, t, U, o = {}) {
  const P = prog(name); gl.viewport(0, 0, GW, GH); gl.useProgram(P.p); const loc = (k) => (k in P.u ? P.u[k] : (P.u[k] = gl.getUniformLocation(P.p, k)));
  gl.uniform1f(loc('T'), t); gl.uniform1i(loc('N'), 0); for (const [k, v] of Object.entries(U)) v.length === 3 ? gl.uniform3fv(loc(k), v) : gl.uniform4fv(loc(k), v);
  gl.drawArrays(gl.TRIANGLES, 0, 3); const [x, y, w, h] = o.box || [-60, -34, 2040, 1148]; g.save(); if (o.a != null) g.globalAlpha *= o.a; if (o.op) g.globalCompositeOperation = o.op; g.imageSmoothingQuality = 'medium'; g.drawImage(CV, x, y, w, h); g.restore();
}
export const C = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
export const ocean = (g, t, { top = '#02030a', hor = '#0b1220', sea = '#02060c', light = [0.5, 0.4, 0.1, 0], lc = '#ffd9a0', hz = 0.5, wave = 1, stars = 0.02, cloud = 0, flash = 0, rain = 0, mist = 0.3, refl = 1 } = {}, o) => run(g, 'ocean', t, { top: C(top), hor: C(hor), sea: C(sea), Lc: C(lc), L: light, W: [hz, wave, stars, cloud], X: [flash, rain, mist, refl] }, o);
export const nebula = (g, t, { a = '#070614', b = '#3a2468', c = '#f0b06a', swirl = 0.3, scale = 1.4, dens = 1, stars = 0.05, cx = 0.5, cy = 0.5, core = 0, rot = 0 } = {}, o) => run(g, 'nebula', t, { A: C(a), B: C(b), C: C(c), P: [swirl, scale, dens, stars], Q: [cx, cy, core, rot] }, o);
export const fire = (g, t, { base = '#120404', h = 0.8, heat = 1, seed = 0, smoke = 0.6 } = {}, o) => run(g, 'fire', t, { base: C(base), F: [h, heat, seed, smoke] }, o);
export const heat = (g, t, { top = '#5a1c0c', hor = '#f0a040', k = 1, hz = 0.72, dust = 0.8 } = {}, o) => run(g, 'heat', t, { top: C(top), hor: C(hor), H: [k, 0, hz, dust] }, o);
export const tunnel = (g, t, { a = '#fff0c8', b = '#a05a20', phase = 0, open = 0.5, twist = 0.6, dark = 0.6 } = {}, o) => run(g, 'tunnel', t, { A: C(a), B: C(b), V: [phase, open, twist, dark] }, o);
export const clouds = (g, t, { top = '#0a0e1c', hor = '#2a3450', lit = '#8ea0c8', cover = 0.6, scale = 2, speed = 0.05, flash = 0, light = [0.5, 0.3, 0], hz = 1 } = {}, o) => run(g, 'clouds', t, { top: C(top), hor: C(hor), lit: C(lit), C: [cover, scale, speed, flash], D: [light[0], light[1], light[2], hz] }, o);
