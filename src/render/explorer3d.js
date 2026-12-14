// 3D Explorer: raymarched cutaway of a cell type with orbit camera; cinematic or EM-style shading.
import { makeRng } from '../sim/models.js';
import { FAM } from '../data/shapes.js';

const VS = `#version 300 es
layout(location=0) in vec2 a; out vec2 uv; void main(){ uv=a; gl_Position=vec4(a,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 u_res; uniform float u_time; uniform vec3 u_eye; uniform mat3 u_cam; uniform int u_shape; uniform vec3 u_body;
uniform vec4 u_nuc; uniform int u_nMito; uniform vec4 u_mito[24]; uniform vec4 u_mdir[24]; uniform int u_nChl; uniform vec4 u_chl[16];
uniform int u_nVes; uniform vec4 u_ves[24]; uniform float u_wall; uniform float u_vac; uniform float u_cut; uniform int u_em; uniform vec3 u_cyto; uniform float u_er; uniform int u_hl;
uniform float u_quality;
float hash(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y), f.z); }
float fbm(vec3 p){ float v=0., a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
float sdEll(vec3 p, vec3 r){ float k0=length(p/r); float k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdTorus(vec3 p, vec2 t){ vec2 q=vec2(length(p.xz)-t.x,p.y); return length(q)-t.y; }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float body(vec3 p){
  if (u_shape==1) { float t = sdTorus(p.xzy*vec3(1.,1.,1.), vec2(0.62,0.3)); float d = max(sdEll(p, vec3(1.,1.,0.36)), -sdEll(p, vec3(0.55,0.55,0.2))); return smin(t, d, 0.15); }
  if (u_shape==2) return sdCap(p, vec3(-u_body.x+u_body.y,0.,0.), vec3(u_body.x-u_body.y,0.,0.), u_body.y);
  if (u_shape==3) { vec3 q = abs(p) - u_body + 0.08; return length(max(q,0.)) + min(max(q.x,max(q.y,q.z)),0.) - 0.08; }
  return sdEll(p, u_body) + 0.012*sin(p.x*9.+u_time)*sin(p.y*7.);
}
// material ids: 1 membrane, 2 nucleus, 3 nucleolus, 4 mito, 5 ER, 6 golgi, 7 vesicle, 8 chloroplast, 9 wall, 10 vacuole, 11 microtubule
vec2 inner(vec3 p){
  vec2 r = vec2(1e3, 0.);
  if (u_nuc.w > 0.) {
    float n = length(p - u_nuc.xyz) - u_nuc.w + 0.012*fbm(p*14.);
    if (n < r.x) r = vec2(n, 2.);
    float nl = length(p - u_nuc.xyz - vec3(0.1,0.05,0.)*u_nuc.w*2.) - u_nuc.w*0.32;
    if (nl < r.x) r = vec2(nl, 3.);
    if (u_er > 0.) { float rn = length(p - u_nuc.xyz);
      for (int k=1;k<=3;k++){ float e = abs(rn - u_nuc.w - 0.06*float(k)) - 0.006; e = max(e, 0.35 - noise(p*6.+float(k))); if (e < r.x) r = vec2(e, 5.); } }
    vec3 gp = p - (u_nuc.xyz + vec3(-u_nuc.w - 0.18, 0.08, 0.));
    for (int k=0;k<4;k++){ float s = abs(length(gp + vec3(-0.25,0.,0.)) - 0.25 - 0.035*float(k)) - 0.008; s = max(s, length(gp) - 0.16); if (s < r.x) r = vec2(s, 6.); }
  }
  for (int i=0;i<24;i++){ if (i>=u_nMito) break; vec4 m=u_mito[i]; vec3 d=u_mdir[i].xyz*m.w; float w = 0.035 + 0.005*sin(u_time+float(i));
    float s = sdCap(p, m.xyz-d, m.xyz+d, w); if (s < r.x) r = vec2(s, 4.); }
  for (int i=0;i<16;i++){ if (i>=u_nChl) break; vec4 c=u_chl[i]; float s = sdEll(p - c.xyz, vec3(0.12,0.07,0.05)*c.w); if (s < r.x) r = vec2(s, 8.); }
  for (int i=0;i<24;i++){ if (i>=u_nVes) break; vec4 v=u_ves[i]; vec3 vp = v.xyz*(0.7+0.3*sin(u_time*0.3+float(i))); float s = length(p - vp) - v.w; if (s < r.x) r = vec2(s, 7.); }
  if (u_vac > 0.) { float s = length(p - vec3(0.05,0.,0.)) - u_vac; if (s < r.x) r = vec2(s, 10.); }
  if (u_nuc.w > 0.) { for (int k=0;k<10;k++){ float a = float(k)*0.628; vec3 dir = normalize(vec3(cos(a), sin(a*1.7), sin(a))); vec3 c0 = u_nuc.xyz + dir*u_nuc.w;
    float s = sdCap(p, c0, c0 + dir*0.6, 0.006); if (s < r.x) r = vec2(s, 11.); } }
  return r;
}
vec2 scene(vec3 p, bool cut){
  float b = body(p);
  float shell = abs(b) - 0.012;
  vec2 r = vec2(shell, 1.);
  if (u_wall > 0.) { float w = abs(b - u_wall*0.5) - u_wall*0.5; if (w < r.x) r = vec2(w, 9.); }
  vec2 i = inner(p); i.x = max(i.x, b);
  if (i.x < r.x) r = i;
  if (cut && p.z > u_cut) r.x = max(r.x, u_cut - p.z + 0.0005);
  return r;
}
vec3 nrm(vec3 p){ vec2 e=vec2(0.0015,0.); return normalize(vec3(scene(p+e.xyy,true).x-scene(p-e.xyy,true).x, scene(p+e.yxy,true).x-scene(p-e.yxy,true).x, scene(p+e.yyx,true).x-scene(p-e.yyx,true).x)); }
// soft shadow via sphere-tracing toward a light
float softShadow(vec3 p, vec3 L){
  float res=1.0, t=0.035;
  for(int i=0;i<18;i++){
    float d = scene(p + L*t, true).x;
    if(d < 0.0012) return 0.12;
    res = min(res, 10.0*d/t);
    t += clamp(d, 0.03, 0.22);
    if(t > 3.2) break;
  }
  return clamp(res, 0.12, 1.0);
}
// ambient occlusion
float calcAO(vec3 p, vec3 n){
  float occ=0.0, sca=1.0;
  for(int i=0;i<5;i++){
    float hv = 0.012 + 0.11*float(i)/4.0;
    float d = scene(p + n*hv, true).x;
    occ += (hv - d)*sca;
    sca *= 0.82;
  }
  return clamp(1.0 - 1.6*occ, 0.0, 1.0);
}
vec3 matCol(float m){
  if (m<1.5) return u_cyto*1.15; if (m<2.5) return vec3(0.42,0.32,0.9); if (m<3.5) return vec3(0.66,0.28,0.8); if (m<4.5) return vec3(1.,0.46,0.24);
  if (m<5.5) return vec3(0.35,0.72,1.); if (m<6.5) return vec3(1.,0.84,0.32); if (m<7.5) return vec3(0.92,0.96,1.); if (m<8.5) return vec3(0.22,0.86,0.32);
  if (m<9.5) return vec3(0.92,0.86,0.6); if (m<10.5) return vec3(0.72,0.84,1.); return vec3(0.6,1.,0.82);
}
// per-material specular sharpness/strength: wet organelles glossy, membrane soft
vec2 matSpec(float m){
  if (m<1.5) return vec2(18.,0.25);  // cytoplasm
  if (m<2.5) return vec2(30.,0.35);  // nucleus
  if (m<4.5) return vec2(42.,0.6);   // nucleolus/mito
  if (m<7.5) return vec2(50.,0.7);   // ER/golgi/vesicle shiny
  if (m<8.5) return vec2(26.,0.4);   // chloroplast
  if (m<9.5) return vec2(14.,0.2);   // wall matte
  return vec2(40.,0.5);
}
vec3 aces(vec3 x){ const float a=2.51,b=0.03,c=2.43,d=0.59,e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.0,1.0); }
// which solid region contains p (for clean cut cross-sections); 0 = outside the cell
float solidAt(vec3 p){
  float b = body(p);
  if (b > 0.0) return 0.0;
  float best = 1.0;
  if (u_wall > 0.0 && b > -u_wall) best = 9.0;
  if (u_vac > 0.0 && length(p - vec3(0.05,0.,0.)) < u_vac) best = 10.0;
  for (int i=0;i<16;i++){ if (i>=u_nChl) break; vec4 c=u_chl[i]; if (sdEll(p-c.xyz, vec3(0.12,0.07,0.05)*c.w) < 0.0) best = 8.0; }
  for (int i=0;i<24;i++){ if (i>=u_nMito) break; vec4 m=u_mito[i]; vec3 d=u_mdir[i].xyz*m.w; if (sdCap(p, m.xyz-d, m.xyz+d, 0.04) < 0.0) best = 4.0; }
  for (int i=0;i<24;i++){ if (i>=u_nVes) break; vec4 v=u_ves[i]; vec3 vp=v.xyz*(0.7+0.3*sin(u_time*0.3+float(i))); if (length(p-vp)-v.w < 0.0) best = 7.0; }
  if (u_nuc.w > 0.0){
    if (length(p - u_nuc.xyz) < u_nuc.w) best = 2.0;
    if (length(p - u_nuc.xyz - vec3(0.1,0.05,0.)*u_nuc.w*2.) < u_nuc.w*0.32) best = 3.0;
  }
  return best;
}
void main(){
  vec2 q = uv * vec2(u_res.x/u_res.y, 1.);
  vec3 rd = normalize(u_cam * vec3(q, 1.8));
  vec3 ro = u_eye;
  float t = 0.; vec2 h = vec2(0.); bool hit = false;
  vec3 col = vec3(0.); float trans = 1.;
  // background: soft radial studio gradient (or EM grey)
  float vig = 1.0 - 0.35*dot(uv,uv);
  vec3 bg;
  if (u_em==1){ bg = vec3(0.80 - 0.06*length(uv)); }
  else {
    vec3 top = vec3(0.05,0.09,0.16), bot = vec3(0.01,0.02,0.04);
    bg = mix(bot, top, smoothstep(-1.,1.,uv.y));
    float glow = pow(max(0., 1.-length(uv*vec2(0.9,1.1)-vec2(0.0,-0.1))), 2.5);
    bg += vec3(0.06,0.10,0.16)*glow;
    bg *= vig;
  }
  vec3 L1 = normalize(vec3(0.55,0.82,0.42));   // key
  vec3 L2 = normalize(vec3(-0.62,0.18,-0.5));  // cool fill / back
  int STEPS = u_quality > 1.5 ? 200 : (u_quality > 0.5 ? 160 : 120);
  for (int i=0;i<200;i++){
    if (i>=STEPS) break;
    vec3 p = ro + rd*t;
    h = scene(p, true);
    if (h.x < 0.0014) {
      // clean cut cross-section face
      bool onPlane = (u_cut < 1.0) && abs(p.z - u_cut) < 0.0045;
      if (onPlane) {
        float bodyd = body(p);
        if (bodyd > 0.006) { t += 0.008; continue; } // empty part of the slice plane: keep marching
        float sm = solidAt(p);
        vec3 cc = matCol(sm);
        if (sm==2.) cc *= 0.55 + 0.55*fbm(p*20.);          // chromatin
        if (sm==4.) cc *= 0.78 + 0.22*sin(p.y*120.);       // cristae
        if (sm==8.) cc *= 0.72 + 0.28*step(0.5, fract(p.y*60.));
        if (sm==1.) cc = mix(cc, u_cyto, 0.4) * (0.92 + 0.08*fbm(p*18.));
        // thin outlines where regions meet
        float e = 0.013; float edge = 0.;
        edge += abs(solidAt(p+vec3(e,0,0)) - sm) + abs(solidAt(p+vec3(0,e,0)) - sm);
        edge = clamp(edge, 0., 1.);
        float rimd = smoothstep(0., -0.22, bodyd);          // darker toward the rim for depth
        float org = sm > 1.5 ? 0.28 : 0.0;                  // make organelles pop against cytoplasm
        vec3 shaded = cc * (0.6 + 0.26*rimd + org) * (1. - 0.55*edge);
        if (u_em==1) { float g = 0.88 - 0.5*dot(cc,vec3(0.33)); shaded = vec3(mix(g, g*0.35, edge)); }
        if (u_hl > 0 && abs(sm - float(u_hl)) < 0.5) shaded += vec3(0.3,0.95,0.85)*0.5;
        col += trans * shaded; trans = 0.; hit = true; break;
      }
      vec3 n = nrm(p);
      vec3 V = -rd;
      vec3 H = normalize(L1 + V);
      float dif  = max(dot(n,L1),0.);
      float dif2 = max(dot(n,L2),0.);
      float fres = pow(1.-max(dot(n,V),0.), 4.);
      vec2 sp = matSpec(h.y);
      float spec = pow(max(dot(n,H),0.), sp.x) * sp.y;
      float ao = calcAO(p, n);
      vec3 mc = matCol(h.y);
      // material detailing
      if (h.y == 4.) mc *= 0.78 + 0.22*sin(dot(p, u_mdir[0].xyz)*120.);          // mito cristae stripes
      if (h.y == 2.) mc *= 0.55 + 0.6*fbm(p*20.);                                 // chromatin mottling
      if (h.y == 8.) mc *= 0.72 + 0.28*step(0.5, fract(p.y*60.));                 // thylakoid bands
      if (h.y == 1.) mc = mix(mc, u_cyto*1.3, 0.3) * (0.9 + 0.1*fbm(p*26.));      // membrane subtle texture
      float a;
      if (h.y==1.)       a = u_em==1 ? 0.55 : clamp(0.07 + 0.45*fres, 0.0, 0.7);   // membrane: fresnel glass
      else if (h.y==10.) a = 0.24;                                               // vacuole
      else if (h.y==9.)  a = 0.55;                                               // wall
      else if (h.y==7.)  a = 0.85;                                               // vesicle
      else               a = 1.0;
      // soft shadow only for opaque interior organelles (cheap gate)
      float sh = 1.0;
      if (u_em==0 && a > 0.75 && h.y > 1.5) sh = softShadow(p + n*0.01, L1);
      vec3 c;
      if (u_em==1){
        float g = 0.85 - 0.5*dot(mc, vec3(0.33)) - 0.4*fres;
        if (h.y==2.) g -= 0.2*fbm(p*30.);
        c = vec3(clamp(g,0.,1.));
      } else {
        vec3 keyC = vec3(1.0,0.95,0.85), fillC = vec3(0.45,0.6,0.85);
        vec3 amb = mix(vec3(0.10,0.12,0.18), u_cyto*0.35, 0.5);
        c  = mc * (amb + dif*sh*keyC + dif2*0.35*fillC) * (0.45 + 0.55*ao);
        c += spec * sh * keyC;                 // glossy highlight
        c += mc * fres * 0.55;                 // fresnel rim
      }
      if (u_hl > 0 && abs(h.y - float(u_hl)) < 0.5) c += vec3(0.3,0.95,0.85)*0.55;
      col += trans * a * c; trans *= 1. - a;
      if (trans < 0.03) { hit = true; break; }
      t += 0.009;
      continue;
    }
    t += max(h.x*0.8, 0.0018);
    if (t > 12.) break;
  }
  col += trans * bg;
  // tonemap + dither (reduces banding on gradients)
  col = (u_em==1) ? col : aces(col*1.08);
  float dq = (hash2(gl_FragCoord.xy) - 0.5) / 255.0;
  col = pow(max(col,0.), vec3(0.4545)) + dq;
  o = vec4(col, 1.);
}`;

export class Explorer3D {
  constructor(container) {
    this.wrap = container;
    this.canvas = container.querySelector('canvas');
    const gl = this.canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    this.p = p; this.u = (n) => gl.getUniformLocation(p, n);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.yaw = 0.6; this.pitch = 0.35; this.dist = 3.2; this.cut = 0.0; this.em = 0; this.hl = 0; this.active = false;
    this.quality = 1;            // 0 draft, 1 high, 2 ultra
    this.spin = 0;               // auto-rotate
    this._last = 0;
    let drag = null;
    this.canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; this._grab = true; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener('pointermove', (e) => { if (!drag) return; this.yaw -= (e.clientX - drag.x) * 0.008; this.pitch = Math.max(-1.4, Math.min(1.4, this.pitch + (e.clientY - drag.y) * 0.008)); drag = { x: e.clientX, y: e.clientY }; });
    this.canvas.addEventListener('pointerup', () => { drag = null; this._grab = false; });
    this.canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.dist = Math.max(1.4, Math.min(8, this.dist * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  }
  // render pixel scale: DPR-aware and quality-aware, capped so huge canvases don't melt
  pixelScale() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mult = this.quality >= 2 ? 1.0 : this.quality >= 1 ? 0.85 : 0.6;
    return dpr * mult;
  }
  setType(t) {
    const s = t.style || {}, rng = makeRng(7);
    this.type = t;
    const fam = s.fam ?? 0;
    this.shape = fam === FAM.DISC ? 1 : fam === FAM.ROD || fam === FAM.CURVED || t.kingdomName === 'bacteria' ? 2 : fam === FAM.PLANT || fam === FAM.POLY || fam === FAM.COLUMN ? 3 : 0;
    const ar = s.ar || 1;
    this.bodyR = this.shape === 2 ? [1, 1 / Math.max(ar, 2), 0] : this.shape === 3 ? [0.95, 0.95 / Math.max(1, Math.min(ar, 2)), 0.6] : [1, 1 / Math.min(ar, 2.5), 0.8 / Math.min(ar, 2)];
    const hasNuc = s.nuc > 0 && s.nucShape !== 0 && s.nucShape !== 7;
    this.nuc = hasNuc ? [Math.min(0.3, (s.nucOff || 0) * 0.5), 0, 0, Math.min(0.55, s.nuc * 0.75)] : [0, 0, 0, 0];
    const nm = t.phys.mito ? Math.round(4 + (s.mito ?? 0.5) * 20) : 0;
    this.mito = []; this.mdir = [];
    for (let i = 0; i < Math.min(24, nm); i++) {
      let pt; do { pt = [(rng() * 2 - 1) * this.bodyR[0] * 0.8, (rng() * 2 - 1) * this.bodyR[1] * 0.8, (rng() * 2 - 1) * (this.bodyR[2] || this.bodyR[1]) * 0.7]; } while (hasNuc && Math.hypot(pt[0] - this.nuc[0], pt[1], pt[2]) < this.nuc[3] + 0.08);
      this.mito.push([...pt, 0.06 + rng() * 0.08]); const d = [rng() - 0.5, rng() - 0.5, rng() - 0.5]; const l = Math.hypot(...d); this.mdir.push([d[0] / l, d[1] / l, d[2] / l, 0]);
    }
    const nc = s.chl > 0 ? Math.round(6 + s.chl * 10) : 0;
    this.chl = []; for (let i = 0; i < Math.min(16, nc); i++) { const a = rng() * 6.28, b = rng() * 6.28; this.chl.push([Math.cos(a) * this.bodyR[0] * 0.75, Math.sin(a) * this.bodyR[1] * 0.75, Math.sin(b) * 0.3, 1]); }
    this.ves = []; if (t.kingdomName !== 'bacteria' && t.kingdomName !== 'virus') for (let i = 0; i < 20; i++) this.ves.push([(rng() * 2 - 1) * 0.7 * this.bodyR[0], (rng() * 2 - 1) * 0.7 * this.bodyR[1], (rng() * 2 - 1) * 0.5, 0.015 + rng() * 0.03]);
    this.wall = s.wall ? 0.05 : t.kingdomName === 'bacteria' && t.gram === '+' ? 0.04 : 0;
    this.vac = fam === FAM.ADIPO ? 0.85 : s.vac > 0.3 ? s.vac * 0.6 : 0;
    this.cyto = s.cyto || [0.6, 0.7, 0.9];
    this.er = s.er ?? 0.5;
  }
  legend() {
    const t = this.type, s = t.style || {};
    const items = ['Plasma membrane (translucent)'];
    if (this.nuc[3] > 0) items.push('Nucleus (purple) + nucleolus', 'Rough ER (blue shells)', 'Golgi stack (gold)', 'Microtubules (mint)');
    if (this.mito.length) items.push(`Mitochondria (orange, ×${this.mito.length} shown)`);
    if (this.chl.length) items.push('Chloroplasts (green)');
    if (this.vac) items.push(s.fam === FAM.ADIPO ? 'Lipid droplet' : 'Central vacuole');
    if (this.wall) items.push('Cell wall');
    if (!this.nuc[3]) items.push(t.kingdomName === 'bacteria' ? 'No nucleus: DNA in nucleoid' : 'No nucleus');
    return items;
  }
  render(time) {
    if (!this.active) return;
    const gl = this.gl, c = this.canvas;
    // auto-rotate when enabled and not being dragged
    const dt = this._last ? Math.min(0.05, time - this._last) : 0; this._last = time;
    if (this.spin && !this._grab) this.yaw += dt * 0.5;
    const ps = this.pixelScale();
    let w = Math.round(c.clientWidth * ps), hgt = Math.round(c.clientHeight * ps);
    const CAP = 1600 * 1000; // pixel budget
    if (w * hgt > CAP) { const k = Math.sqrt(CAP / (w * hgt)); w = Math.round(w * k); hgt = Math.round(hgt * k); }
    if (c.width !== w || c.height !== hgt) { c.width = w; c.height = hgt; }
    gl.viewport(0, 0, w, hgt); gl.useProgram(this.p); gl.bindVertexArray(this.vao);
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const eye = [this.dist * cp * sy, this.dist * sp, this.dist * cp * cy];
    const f = eye.map((v) => -v / this.dist); const up = [0, 1, 0];
    const r = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const rl = Math.hypot(...r); r.forEach((v, i) => (r[i] = v / rl));
    const u2 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    gl.uniformMatrix3fv(this.u('u_cam'), false, [...r, ...u2, ...f]);
    gl.uniform3fv(this.u('u_eye'), eye); gl.uniform2f(this.u('u_res'), w, hgt); gl.uniform1f(this.u('u_time'), time);
    gl.uniform1f(this.u('u_quality'), this.quality);
    gl.uniform1i(this.u('u_shape'), this.shape); gl.uniform3fv(this.u('u_body'), this.bodyR.map((v) => v || 0.6));
    gl.uniform4fv(this.u('u_nuc'), this.nuc);
    gl.uniform1i(this.u('u_nMito'), this.mito.length); if (this.mito.length) { gl.uniform4fv(this.u('u_mito'), this.mito.flat()); gl.uniform4fv(this.u('u_mdir'), this.mdir.flat()); }
    gl.uniform1i(this.u('u_nChl'), this.chl.length); if (this.chl.length) gl.uniform4fv(this.u('u_chl'), this.chl.flat());
    gl.uniform1i(this.u('u_nVes'), this.ves.length); if (this.ves.length) gl.uniform4fv(this.u('u_ves'), this.ves.flat());
    gl.uniform1f(this.u('u_wall'), this.wall); gl.uniform1f(this.u('u_vac'), this.vac); gl.uniform1f(this.u('u_cut'), this.cut);
    gl.uniform1i(this.u('u_em'), this.em); gl.uniform3fv(this.u('u_cyto'), this.cyto); gl.uniform1f(this.u('u_er'), this.er); gl.uniform1i(this.u('u_hl'), this.hl);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
