// GLSL sources for the instanced SDF cell renderer.
export const CELL_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_quad;
layout(location=1) in vec4 i_pos;   // x, y (µm), r (µm), angle
layout(location=2) in vec4 i_a;     // type, seed, health, z
layout(location=3) in vec4 i_b;     // glow, mitosis, sickle, infection(kind+progress)
layout(location=4) in vec4 i_stain; // rgb, comp+amount
layout(location=5) in vec4 i_fl;    // dapi, mito, gfp, pi
layout(location=6) in vec4 i_c;     // volume, lysed, special phase, selected
layout(location=7) in vec4 i_d;     // deformAspect, deformAngle(world), furrow, membraneActivity
uniform vec2 u_cam; uniform float u_zoom; uniform vec2 u_res; uniform float u_minPx;
uniform highp sampler2D u_types;
out vec2 v_p; out float v_rpx;
flat out vec4 v_a; flat out vec4 v_b; flat out vec4 v_stain; flat out vec4 v_fl; flat out vec4 v_c; flat out float v_r; flat out vec4 v_d;
void main(){
  float ty = i_a.x;
  vec4 t0 = texelFetch(u_types, ivec2(0, int(ty)), 0);
  float ext = t0.z;
  float r = i_pos.z;
  float rpx = r * u_zoom;
  float grow = rpx < u_minPx ? u_minPx / max(rpx, 1e-3) : 1.0;
  vec2 lp = a_quad * ext;
  float ca = cos(i_pos.w), sa = sin(i_pos.w);
  // rotate the quad into world by the cell's own orientation
  vec2 base = vec2(ca*lp.x - sa*lp.y, sa*lp.x + ca*lp.y);
  // soft-body deformation: an area-preserving stretch in WORLD space along i_d.y, so a cell
  // squeezed between neighbours flattens. v_p is left unchanged, so the SDF shape and all its
  // organelles stay intact — only the final placement is stretched into an ellipse.
  float A = clamp(i_d.x < 0.2 ? 1.0 : i_d.x, 0.6, 1.7);
  if (A > 1.001) {
    float cd = cos(-i_d.y), sd = sin(-i_d.y);
    vec2 bd = vec2(cd*base.x - sd*base.y, sd*base.x + cd*base.y); // into deform frame
    bd.x *= A; bd.y /= A;                                          // stretch long axis, thin the other
    base = vec2(cd*bd.x + sd*bd.y, -sd*bd.x + cd*bd.y);            // back to world
  }
  vec2 wp = base * r * grow + i_pos.xy;
  vec2 ndc = (wp - u_cam) * u_zoom / (u_res * 0.5);
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  v_p = lp; v_rpx = rpx * grow; v_r = r;
  v_a = i_a; v_b = i_b; v_stain = i_stain; v_fl = i_fl; v_c = i_c; v_d = i_d;
}`;

export const CELL_FS = `#version 300 es
precision highp float;
in vec2 v_p; in float v_rpx;
flat in vec4 v_a; flat in vec4 v_b; flat in vec4 v_stain; flat in vec4 v_fl; flat in vec4 v_c; flat in float v_r;
uniform highp sampler2D u_types;
uniform float u_time; uniform int u_mode; uniform float u_focus; uniform float u_dof; uniform float u_detail; uniform float u_cb;
out vec4 o;
#define PI 3.14159265
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float hash1(float n){ return fract(sin(n)*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p*=2.03; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float sdSeg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdTaper(vec2 p, vec2 a, vec2 b, float ra, float rb){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(ra,rb,h); }
float sdEll(vec2 p, vec2 ab){ float k0=length(p/ab); float k1=length(p/(ab*ab)); return k0*(k0-1.)/max(k1,1e-4); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec4 T(int i){ return texelFetch(u_types, ivec2(i, int(v_a.x)), 0); }

// globals filled by shape functions
float gFx = 1e3;      // extra thin structures (cilia, flagella, processes) sdf
float gWall = 1e3;    // cell wall sdf (outer boundary of wall)
vec2  gNucC = vec2(0);
float gStri = 0.;     // striation intensity
float gThickMul = 1.;
float gProto = -1e3;  // plant protoplast sdf (plasmolysis); -1e3 = none
float gSpecial = 0.;  // special pigment mask
vec3  gSpecialCol = vec3(0);

float sperm(vec2 p, float seed, float headR){
  float t = u_time*6.0 + seed*6.28;
  float head = sdEll(p - vec2(-0.86, 0.), vec2(0.09, headR));
  float mid = sdSeg(p, vec2(-0.78,0.), vec2(-0.62,0.), 0.022);
  float x = clamp(p.x, -0.62, 1.0);
  float u = (x + 0.62);
  float amp = 0.02 + 0.09*u;
  float y = amp*sin(u*9.0 - t);
  float dy = amp*9.0*cos(u*9.0 - t) + 0.09*sin(u*9.0 - t);
  float tail = abs(p.y - y)/sqrt(1.+dy*dy) - mix(0.016, 0.004, u/1.62);
  if (p.x < -0.62 || p.x > 1.0) tail = 1e3;
  gFx = min(mid, tail);
  return head;
}
float flagellum(vec2 p, vec2 base, float dir, float len, float amp, float k, float th, float speed){
  float u = (p.x - base.x)*dir;
  if (u < 0. || u > len) return 1e3;
  float ph = u_time*speed + v_a.y*6.28;
  float y = base.y + amp*(u/len)*sin(u*k - ph);
  return abs(p.y - y) - th;
}
float processes(vec2 p, float n, float L, float type, float seed){
  float d = 1e3;
  for (int i=0;i<16;i++){
    if (float(i) >= n) break;
    float fi = float(i);
    float ang = fi/n*2.*PI + (hash1(seed*7.1+fi)-.5)*0.9;
    float l = L*(0.6+0.5*hash1(seed*3.3+fi));
    vec2 dir = vec2(cos(ang), sin(ang));
    float wig = type==2. ? 0.25*sin(u_time*0.6+fi*1.7+seed) : 0.;
    vec2 mid = dir*l*0.55 + vec2(-dir.y, dir.x)*(hash1(fi+seed)-.5)*0.4*l + wig*vec2(-dir.y,dir.x);
    vec2 tip = dir*l + vec2(-dir.y,dir.x)*(hash1(fi*2.+seed)-.5)*0.6*l;
    float w0 = type==1. ? 0.22 : 0.14;
    d = smin(d, sdTaper(p, vec2(0), mid, w0, w0*0.5), 0.15);
    d = smin(d, sdTaper(p, mid, tip, w0*0.5, 0.02), 0.08);
    vec2 bt = mid + (tip-mid)*0.3 + vec2(-dir.y,dir.x)*0.35*l*(hash1(fi*5.+seed)-.3);
    d = smin(d, sdTaper(p, mid, bt, w0*0.4, 0.015), 0.06);
    if (type==3.) d = min(d, sdSeg(p, tip - dir*0.15, tip + dir*0.35, 0.09)); // myelin sheath segment
    if (type==4.) { for (int j=0;j<5;j++){ float fj=float(j)/5.; vec2 q = mix(mid, tip, fj); vec2 nn=vec2(-dir.y,dir.x);
        d = min(d, sdSeg(p, q, q+nn*0.12, 0.022)); d = min(d, sdSeg(p, q, q-nn*0.12, 0.022)); } }
  }
  return d;
}

float bodySDF(vec2 p, float fam, float ar, float variant, float seed){
  float ang = atan(p.y, p.x);
  float rip = 0.018*sin(ang*5.+u_time*0.7+seed*9.) + 0.012*sin(ang*9.-u_time*1.1+seed*3.);
  vec4 t7 = T(7);
  if (fam==0.){ // round
    float lob = variant==1. ? 0.09*sin(ang*5.+seed*6.) : 0.;
    return length(p) - 1. + rip + lob;
  }
  if (fam==1.){ // RBC disc / sickle / crenation
    float sk = v_b.z; float vol = v_c.x;
    float disc = length(p) - 1.;
    vec2 q = p; q.x /= (1.+0.7*sk);
    float sick = max(length(q)-1., -(length(q-vec2(0.,0.78))-0.9));
    float d = mix(disc, sick*0.9, sk);
    if (vol < 0.9) d += (0.9-vol)*0.9*sin(ang*13.+seed*5.);
    return d + rip*0.5;
  }
  if (fam==2.) return sdEll(p, vec2(1., 1./ar)) + rip*0.6;
  if (fam==3.){ // rod
    float w = 1./ar;
    vec2 q = p; if (variant==1.) q.y -= 0.12*(q.x*q.x-0.4);
    float d = sdSeg(q, vec2(-1.+w,0.), vec2(1.-w,0.), w);
    if (t7.x > 0.) { for (int i=0;i<6;i++){ if (float(i)>=t7.x) break; float fi=float(i);
      float sgn = mod(fi,2.)<1. ? 1. : -1.; float bx = -0.6+fi*0.25;
      vec2 r = (p - vec2(bx, sgn*w)) * rot(sgn*1.2);
      gFx = min(gFx, flagellum(vec2(r.x, r.y), vec2(0.), 1., 1.4, 0.12, 9., 0.012, 25.)); } }
    if (variant==2.) gSpecial = smoothstep(0.05,-0.05, sdEll(q - vec2(0.45*(hash1(seed)-.5),0.), vec2(0.35, w*0.75))); // endospore
    return d;
  }
  if (fam==4.){ // coccus (+ septum)
    float d = length(p) - 1. + rip*0.3;
    gStri = (1.-smoothstep(0.,0.06,abs(p.x)))*0.6*step(0.5, fract(seed*7.));
    return d;
  }
  if (fam==5.){ // comma (Vibrio)
    vec2 q = p; q.y -= 0.35*(q.x*q.x - 0.25);
    float w = 1./ar;
    float d = sdSeg(q, vec2(-1.+w,0.), vec2(1.-w,0.), w);
    gFx = flagellum(p, vec2(0.95, 0.2), 1., 1.6, 0.15, 7., 0.015, 30.);
    return d;
  }
  if (fam==6.){ // neuron
    float n = t7.x, L = t7.y, type = t7.z;
    float soma = length(p) - 1. + rip*0.6;
    float d = soma;
    if (type==1.){ // pseudo-unipolar
      d = smin(d, sdTaper(p, vec2(0.), vec2(0.,-1.6), 0.18, 0.1), 0.3);
      d = smin(d, sdSeg(p, vec2(-3.6,-1.7), vec2(3.6,-1.7), 0.09), 0.25);
      return d;
    }
    for (int i=0;i<10;i++){
      if (float(i)>=n) break;
      float fi=float(i);
      float a = PI*0.25 + fi/n*PI*1.5 + (hash1(seed+fi)-.5)*0.5;
      vec2 dir = vec2(-cos(a), sin(a));
      float l = L*(0.65+0.4*hash1(seed*2.+fi));
      vec2 m = dir*l*0.5 + vec2(-dir.y,dir.x)*(hash1(fi*3.+seed)-.5)*0.5;
      vec2 tp = dir*l + vec2(-dir.y,dir.x)*(hash1(fi*9.+seed)-.5)*0.8;
      d = smin(d, sdTaper(p, vec2(0.), m, 0.32, 0.12), 0.35);
      d = smin(d, sdTaper(p, m, tp, 0.12, 0.02), 0.1);
      vec2 b2 = m + (tp-m)*0.5 + vec2(dir.y,-dir.x)*0.6*(hash1(fi+seed*5.)-.2);
      d = smin(d, sdTaper(p, m, b2, 0.08, 0.015), 0.08);
      vec2 b3 = tp + dir*0.35 + vec2(-dir.y,dir.x)*0.4*(hash1(fi*11.+seed)-.5);
      d = smin(d, sdTaper(p, tp, b3, 0.03, 0.01), 0.04);
    }
    float ax = sdTaper(p, vec2(0.6,0.), vec2(3.9, 0.15*sin(p.x*1.3+seed)), 0.26, 0.11);
    d = smin(d, ax, 0.4);
    if (type==0.) { float seg = step(0.5, fract((p.x-1.4)*1.1)); if (p.x > 1.5 && p.x < 3.8) gStri = seg*0.7; } // myelinated internodes
    return d;
  }
  if (fam==7.){ // stellate cells
    float soma = length(p) - 1. + rip;
    return smin(soma, processes(p, t7.x, t7.y, t7.z, seed), 0.3);
  }
  if (fam==8.){ // polygonal epithelium
    float d = -1e3;
    for (int i=0;i<6;i++){ float a = float(i)*PI/3. + seed*0.7 + (hash1(seed+float(i))-.5)*0.25; d = max(d, dot(p, vec2(cos(a),sin(a))) - 0.9 - 0.06*hash1(seed*3.+float(i))); }
    d = smin(d, length(p)-1.05, -0.12);
    if (variant==2.) d = d + 0.08*fbm(p*2.+seed) - 0.03;
    return d + rip*0.3;
  }
  if (fam==9.){ // columnar epithelium (apical = +x)
    float w = 1./ar;
    float d = sdBox(p, vec2(1., w), 0.12*w + 0.05);
    if (variant==1.) { // goblet: theca
      float theca = sdEll(p - vec2(0.35,0.), vec2(0.6, w*1.25));
      d = smin(d, theca, 0.15);
      gSpecial = smoothstep(0.02,-0.05, theca);
      gSpecialCol = vec3(0.8,0.88,1.);
    }
    if (variant==0.) { // brush border microvilli
      float mv = max(abs(p.x - 1.06) - 0.07, abs(fract(p.y*28.)-0.5)/28. - 0.007);
      if (abs(p.y) < w) gFx = mv;
    }
    if (variant==2.) { // motile cilia
      float u = p.x - 1.0;
      if (u > 0. && u < 0.55 && abs(p.y) < w) {
        float k = floor(p.y*24.); float ph = u_time*14. - k*0.6;
        float yy = (k+0.5)/24. + 0.08*u*sin(ph) ;
        gFx = abs(p.y - yy) - 0.006;
      }
    }
    return d;
  }
  if (fam==10.){ // spindle
    float w = 1./ar;
    float x = clamp(p.x, -1., 1.);
    float wid = w*pow(max(0., 1.-x*x), 0.7);
    if (variant==2.) wid = w*pow(max(0., 1.-x*x), 0.4);
    float d = max(abs(p.x)-1., abs(p.y) - wid);
    if (variant==1.) gStri = 0.4*step(0.5, fract(p.y*40./max(wid,0.01)));
    return d*0.8 + rip*0.2;
  }
  if (fam==11.){ // muscle fibre
    float w = 1./ar;
    float beat = v_c.z;
    vec2 q = p; q.x *= 1. + 0.08*beat;
    float d = sdBox(q, vec2(1., w), w*0.6);
    if (variant==1.) { // cardiac branching + intercalated discs
      d = smin(d, sdSeg(q, vec2(0.6, 0.), vec2(1.05, w*2.2), w*0.7), 0.1);
      d = max(d, -(abs(q.x)-0.98));
      if (abs(abs(q.x)-0.9) < 0.015) gStri = 1.5;
    }
    float sarc = variant==3. ? 26. : 55.;
    gStri = max(gStri, 0.6*smoothstep(0.6, 0.95, sin(q.x*sarc*ar*0.5)*0.5+0.5));
    return d;
  }
  if (fam==12.) return sperm(p, seed, variant==1. ? 0.075 : 0.055);
  if (fam==13.){ // virus
    float d = length(p) - 0.82;
    if (variant==3.) { d = sdBox(p, vec2(1., 0.06), 0.03); return d; } // TMV rod
    float n = variant==1. ? 22. : variant==2. ? 14. : 40.;
    float sec = 2.*PI/n;
    float a = mod(ang + sec*0.5, sec) - sec*0.5;
    vec2 q = length(p)*vec2(cos(a), sin(a));
    float sp = sdSeg(q, vec2(0.8,0.), vec2(1.0,0.), variant==2. ? 0.05 : 0.035);
    if (variant==1.) sp = min(sp, length(q - vec2(1.0,0.)) - 0.08);
    d = min(d, sp);
    if (variant==2.) gSpecial = smoothstep(0.03, -0.03, sdTaper(p, vec2(-0.4,0.), vec2(0.4,0.), 0.12, 0.3));
    return d;
  }
  if (fam==14.){ // T4 phage (head at -x)
    vec2 q = p - vec2(-0.55, 0.);
    float hx = max(abs(q.y)*0.866 + abs(q.x)*0.5, abs(q.y)) - 0.32;
    float hex = max(abs(q.x)*0.866 + abs(q.y)*0.5, abs(q.y)) ;
    float head = max(abs(q.x)*0.5 + abs(q.y)*0.866, abs(q.x)) - 0.33;
    float tail = sdBox(p - vec2(0.12,0.), vec2(0.4, 0.06), 0.02);
    float base = sdBox(p - vec2(0.55,0.), vec2(0.04, 0.16), 0.02);
    float fib = 1e3;
    for (int i=0;i<3;i++){ float s = float(i)-1.; vec2 k = vec2(0.85, 0.32*s+0.3*sign(s+0.01));
      fib = min(fib, sdSeg(p, vec2(0.57, 0.12*s), k, 0.015)); fib = min(fib, sdSeg(p, k, k+vec2(0.15, 0.25*s), 0.015)); }
    gFx = fib; gSpecial = smoothstep(0.02,-0.02, head+0.06);
    return min(min(head, tail), base);
  }
  if (fam==15.){ // keratocyte (moves toward +x)
    float lam = max(sdEll(p - vec2(0.15,0.), vec2(0.55, 1.0)), -sdEll(p - vec2(-0.55,0.), vec2(0.5, 0.9)));
    float body = length((p - vec2(-0.2, 0.))*vec2(1.,1.25)) - 0.38;
    gThickMul = smoothstep(0.1, -0.2, body)*0.8 + 0.2;
    return smin(lam + rip*0.5, body, 0.15);
  }
  if (fam==16.){ // guard cell pair
    float open = v_c.z;
    float outer = sdEll(p, vec2(1., 0.78));
    float pore = sdEll(p, vec2(0.62, 0.04 + 0.22*open));
    float d = max(outer, -pore);
    d = max(d, -(abs(p.y) - 0.015)*step(0.62, abs(p.x)) + 0.0);
    return d;
  }
  if (fam==17.){ // plant cell with wall
    float w = 1./ar;
    float vol = v_c.x;
    float wallTh = T(6).w;
    float outer = sdBox(p, vec2(1., w), 0.06);
    if (variant==2.) outer = outer + 0.12*(fbm(p*2.5+seed)-.5) - 0.05;
    if (variant==3.) outer = sdBox(p + 0.06*vec2(sin(p.y*9.+seed), sin(p.x*7.+seed)), vec2(1., w), 0.05);
    if (variant==11.) outer = sdEll(p, vec2(1., w));
    gWall = outer;
    float pl = clamp(vol, 0.45, 1.);
    float proto = sdBox(p/pl, vec2(1., w) - wallTh, 0.15) * pl;
    if (variant==11.) proto = sdEll(p/pl, vec2(1.-wallTh, w-wallTh))*pl;
    if (variant==5.) proto = 1e3; // sclerenchyma: dead, empty lumen
    gProto = proto;
    return outer;
  }
  if (fam==18.){ // xylem / phloem
    float w = 1./ar;
    float d = sdBox(p, vec2(1., w), 0.03);
    if (variant==0.) { gStri = smoothstep(0.75, 0.95, abs(sin((p.x*ar*3. + p.y*ar*1.5)*PI))) ; }
    else { if (abs(abs(p.x)-0.97) < 0.03) gStri = step(0.5, fract(p.y*ar*4.)) ; // sieve plates
      float cc = sdBox(p - vec2(0., -w-0.09), vec2(0.8, 0.07), 0.05); gSpecial = smoothstep(0.02,-0.02,cc); d = min(d, cc); }
    gWall = d;
    return d;
  }
  if (fam==19.){ // root hair cell
    float bodyc = sdBox(p - vec2(-0.55, 0.), vec2(0.4, 0.22), 0.05);
    float hair = sdSeg(p, vec2(-0.5, 0.15), vec2(1.0, 0.25 + 0.08*sin(p.x*3.)), 0.07);
    float d = smin(bodyc, hair, 0.1);
    gWall = d;
    return d;
  }
  if (fam==20.){ // pollen
    float d = length(p) - 0.85;
    if (variant==0.) { float n=26.; float sec=2.*PI/n; float a=mod(ang+sec*.5,sec)-sec*.5; vec2 q=length(p)*vec2(cos(a),sin(a));
      d = min(d, sdTaper(q, vec2(0.8,0.), vec2(1.0,0.), 0.06, 0.005)); }
    else { d += 0.08*smoothstep(0.92, 1.0, cos(ang*3.)); }
    gStri = 0.5*smoothstep(0.35, 0.5, abs(fract(p.x*7.+0.5*sin(p.y*7.))-.5) + abs(fract(p.y*7.)-.5)*0.3) * smoothstep(-0.2, 0., d);
    return d;
  }
  if (fam==21.){ // amoeboid
    float amp = variant==0. ? 0.35 : variant==2. ? 0.12 : 0.2;
    float r = 1. - amp*0.5 + amp*fbm(vec2(ang*1.4 + seed*10., u_time*0.15 + seed));
    r += amp*0.6*smoothstep(0.6, 1., cos(ang - seed*6.28 - 0.3*sin(u_time*0.2)));
    float d = length(p) - r;
    if (variant==1.) d += 0.03*sin(ang*22. + u_time*2.);
    return d;
  }
  if (fam==22.){ // Paramecium
    vec2 q = p; q.y += 0.12*sin(q.x*2.);
    float d = sdEll(q, vec2(1., 0.36));
    d = max(d, -sdEll(p - vec2(0.05, -0.34), vec2(0.3, 0.07)));
    float per = atan(q.y/0.36, q.x);
    float cil = (d > 0. && d < 0.07) ? abs(fract(per*30. + u_time*3.)-0.5) - 0.12 : 1e3;
    gFx = cil*0.05;
    return d;
  }
  if (fam==23.){ // Euglena (anterior +x)
    float w = 1./ar;
    float x = clamp(p.x, -1., 1.);
    float wid = w*pow(max(0., 1.-x*x), 0.6)*(1.+0.25*sin(u_time*0.8 + p.x*2.));
    float d = max(abs(p.x)-1., abs(p.y)-wid)*0.8;
    gFx = flagellum(p, vec2(0.95, 0.), 1., 1.4, 0.2, 6., 0.012, 18.);
    gSpecial = smoothstep(0.06, 0.0, length(p - vec2(0.78, 0.05)));
    gSpecialCol = vec3(1.,0.15,0.05);
    return d;
  }
  if (fam==24.){ // fungi
    if (variant==3.) { // budding yeast
      float d = sdEll(p, vec2(0.85, 0.7));
      float bud = v_b.y;
      if (bud > 0.) d = smin(d, length(p - vec2(0.75 + 0.25*bud, 0.)) - 0.6*bud, 0.08);
      return d;
    }
    float d = 1e3;
    float th = 0.07;
    d = sdSeg(p, vec2(-1., -0.1), vec2(0.6, 0.05), th);
    d = min(d, sdSeg(p, vec2(-0.3, -0.05), vec2(0.1, 0.7), th*0.8));
    d = min(d, sdSeg(p, vec2(0.2, 0.0), vec2(0.7, -0.6), th*0.8));
    if (variant==0.) { d = min(d, sdSeg(p, vec2(0.1, 0.7), vec2(0.15, 0.95), th)); d = min(d, length(p - vec2(0.15, 0.98)) - 0.13);
      for (int i=0;i<10;i++){ float a = float(i)/10.*PI + 0.15; d = min(d, length(p - vec2(0.15,0.98) - 0.2*vec2(cos(a),sin(a))) - 0.04); } }
    if (variant==1.) { d = min(d, sdEll(p - vec2(-0.75, 0.4), vec2(0.18,0.14))); d = min(d, sdEll(p - vec2(-0.45, 0.55), vec2(0.15,0.12))); }
    if (variant==2.) { d = min(d, sdEll(p - vec2(0.8, -0.72), vec2(0.18, 0.12))); }
    gStri = (variant != 2.) ? (1.-smoothstep(0., 0.02, abs(fract(p.x*4.)-.5)-0.47)) : 0.;
    return d;
  }
  if (fam==25.) return length(p) - 1. + rip*0.3; // adipocyte
  if (fam==26.){ // hair cell: body + stereocilia at top (+x)
    float d = sdBox(p - vec2(-0.2, 0.), vec2(0.55, 0.42), 0.3);
    float defl = 0.15*sin(u_time*3. + v_a.y*6.);
    for (int i=0;i<3;i++){ for (int j=0;j<5;j++){ float fi=float(i), fj=float(j);
      float h = 0.18 + 0.14*fi; vec2 b = vec2(0.33, -0.25 + fj*0.12 + fi*0.03);
      gFx = min(gFx, sdSeg(p, b, b + vec2(h, defl*h), 0.018)); } }
    gFx = min(gFx, sdSeg(p, vec2(0.33,0.3), vec2(0.85, 0.3+defl*0.5), 0.012));
    return d;
  }
  if (fam==27.){ // photoreceptor: synapse(-x) .. outer segment(+x)
    float w = 1./ar;
    float os = variant==0. ? sdBox(p - vec2(0.62,0.), vec2(0.36, w*0.9), w*0.4) : sdTaper(p, vec2(0.28,0.), vec2(0.95,0.), w*0.95, w*0.25);
    float is = sdEll(p - vec2(0.05, 0.), vec2(0.22, w));
    float cil = sdSeg(p, vec2(0.2,0.), vec2(0.3,0.), w*0.25);
    float nuc = sdEll(p - vec2(-0.45, 0.), vec2(0.2, w*0.95));
    float ax = sdSeg(p, vec2(-0.6,0.), vec2(-0.85,0.), w*0.3);
    float syn = length(p - vec2(-0.9, 0.)) - w*0.9;
    float d = min(min(min(os, is), min(cil, nuc)), min(ax, syn));
    d = smin(d, sdSeg(p, vec2(-0.3,0.), vec2(-0.1,0.), w*0.45), 0.05);
    if (os < 0.) gStri = 0.8*step(0.55, fract(p.x*90.));
    gNucC = vec2(-0.45, 0.);
    gSpecial = smoothstep(0.01,-0.01,is);
    gSpecialCol = vec3(1.,0.8,0.5);
    return d;
  }
  if (fam==28.){ // cnidocyte
    float dis = v_c.z;
    float d = sdEll(p - vec2(-0.2,0.), vec2(0.6, 0.45));
    gFx = sdSeg(p, vec2(0.35, 0.3), vec2(0.6, 0.45), 0.015);
    vec2 q = p - vec2(-0.2,0.);
    float rr = length(q), a = atan(q.y,q.x);
    float spiral = abs(fract((rr*14. - a/(2.*PI)))-.5)/14.;
    if (dis < 0.5 && rr < 0.38) gStri = smoothstep(0.012, 0.0, spiral);
    if (dis > 0.) gFx = min(gFx, sdSeg(p, vec2(0.35,0.), vec2(0.35 + 2.2*dis, 0.1*sin(p.x*5.)), 0.02));
    return d;
  }
  if (fam==29.){ // cyanobacterial filament
    float cw = 0.18;
    float k = clamp(floor((p.x+1.)/(2.*cw)), 0., 1./cw - 1.);
    float cx = -1. + cw + 2.*cw*k;
    bool het = mod(k + floor(seed*3.), 6.) == 0.;
    float d = length(p - vec2(cx, 0.)) - (het ? cw*1.05 : cw*0.93);
    float d2 = length(p - vec2(cx + 2.*cw, 0.)) - cw*0.93;
    d = min(d, d2);
    if (het) { gSpecial = 1.; gSpecialCol = vec3(0.9,0.9,0.6); }
    gStri = 0.6*smoothstep(0.02, 0.0, abs(fract(length(p - vec2(cx,0.))*30.)-.5)/30.) * step(length(p-vec2(cx,0.)), cw*0.8);
    return d;
  }
  if (fam==30.){ // eggs and embryos
    float d = length(p) - 1.;
    if (variant==0.) { float a = atan(p.y,p.x); float k=floor(a/(2.*PI)*28.); vec2 c = 1.1*vec2(cos((k+.5)/28.*2.*PI), sin((k+.5)/28.*2.*PI)); gFx = length(p-c)-0.075; }
    if (variant==1.) { gSpecial = smoothstep(-0.25, 0.25, p.y + 0.08*sin(p.x*3.)); gSpecialCol = vec3(0.12,0.08,0.06); }
    if (variant==2.) { float bl = sdEll(p - vec2(0., 0.42 - 0.3*v_c.z), vec2(0.55 + 0.2*v_c.z, 0.28)); gSpecial = smoothstep(0.02,-0.02,bl); gSpecialCol=vec3(0.85,0.9,0.95); }
    return d;
  }
  if (fam==31.){ // platelet
    float act = v_c.z;
    float d = sdEll(p, vec2(1., 1./ar));
    if (act > 0.) { float n = 7.; float sec=2.*PI/n; float a=mod(ang+sec*.5+v_a.y*3.,sec)-sec*.5; vec2 q=length(p)*vec2(cos(a),sin(a));
      d = smin(d - 0.1*act, sdTaper(q, vec2(0.5,0.), vec2(0.9+0.9*act, 0.), 0.12, 0.02), 0.15); }
    return d;
  }
  return length(p) - 1.;
}

float nucleusSDF(vec2 p, float size, float shape, float lobes, float seed, float fam){
  if (shape==1.) return length(p) - size + 0.02*sin(atan(p.y,p.x)*4.+seed*7.);
  if (shape==2.) { float d = 1e3; for (int i=0;i<5;i++){ if (float(i)>=lobes) break; float a = float(i)/lobes*PI*1.6 - 1.2 + seed;
      vec2 c = vec2(cos(a), sin(a))*size*0.85; d = smin(d, length(p - c) - size*0.42, 0.06);
      if (i>0) { float a0 = float(i-1)/lobes*PI*1.6 - 1.2 + seed; d = min(d, sdSeg(p, vec2(cos(a0),sin(a0))*size*0.85, c, size*0.08)); } } return d; }
  if (shape==3.) return min(length(p - vec2(-size*0.55, 0.)) - size*0.55, length(p - vec2(size*0.55,0.)) - size*0.55);
  if (shape==4.) return max(length(p) - size, -(length(p - vec2(size*0.9, 0.)) - size*0.55));
  if (shape==5.) return sdEll(p, vec2(size*1.6, size*0.65));
  if (shape==6.) { float d = 1e3; for (int i=0;i<12;i++){ if (float(i)>=lobes) break; vec2 c = vec2(hash1(seed+float(i)*3.1)-.5, hash1(seed*2.+float(i)*5.7)-.5)*1.1;
      d = min(d, length(p - c) - size); } return d; }
  if (shape==7.) return length(p*vec2(0.7,1.4)) - size + 0.12*(fbm(p*8.+seed)-.5);
  if (shape==9.) { float d = 1e3; for (int i=0;i<12;i++){ if (float(i)>=lobes) break; float x = -0.85 + float(i)/max(lobes-1.,1.)*1.7;
      float y = (mod(float(i),2.)<1. ? 1. : -1.)*0.13; d = min(d, sdEll(p - vec2(x, y), vec2(size, size*0.35))); } return d; }
  return length(p) - size;
}

vec3 cbSafe(vec3 c){ if (u_cb < 0.5) return c; float l = dot(c, vec3(0.3,0.59,0.11)); return mix(vec3(l), vec3(c.b*0.3+l*0.7, l, c.r*0.6+c.b*0.4), 0.85); }

void main(){
  vec4 t0=T(0), t1=T(1), t2=T(2), t3=T(3), t4=T(4), t5=T(5), t6=T(6), t7=T(7), t8=T(8);
  float fam=t0.x, ar=t0.y, variant=t0.w;
  float seed = v_a.y;
  float health = v_a.z;
  bool dead = health < 0.;
  float lysed = v_c.y;
  vec2 p = v_p;
  // mitosis / binary fission folding (two daughters)
  float mit = v_b.y;
  float cyto = fam==24. ? 0. : smoothstep(0.7, 1.0, mit);
  if (cyto > 0. && fam != 24.) { p.x = abs(p.x) - cyto*0.62; p /= (1. - 0.21*cyto); }
  // defocus
  float defocus = u_dof * abs(v_a.w - u_focus);
  float px = 1.0/max(v_rpx, 0.5);
  float aa = px*1.2 + defocus*0.08;
  float d = bodySDF(p, fam, ar, variant, seed);
  if (dead && fam != 1.) d += 0.05*sin(atan(p.y,p.x)*9. + seed*20.)*min(1., -health*4.);
  float fx = gFx;
  float body = smoothstep(aa, -aa, d);
  float fxm = smoothstep(px*1.5 + defocus*0.05, -px*0.2, fx);
  float shadow = smoothstep(0.35, 0.0, d - 0.05) * (1. - body);
  if (body + fxm + shadow < 0.002) discard;
  // thickness profile (pseudo-3D height)
  float th = clamp(-d*2.2, 0., 1.);
  th = sqrt(th) * gThickMul;
  if (fam==1.) { float r = length(p); float sph = clamp((v_c.x - 1.)*2.5, 0., 1.); th = mix(th*(0.45 + 0.55*smoothstep(0.2, 0.75, r)), th, max(sph, v_b.z)); }
  // nucleus
  float nsz = t3.x; float nsh = t3.y;
  vec2 nc = vec2(t3.z, 0.) + gNucC;
  if (fam==6. || fam==7.) nc = vec2(0.);
  float nm = 0., nl = 0., chrom = 0.;
  float mitPhase = mit;
  if (nsz > 0. && nsh > 0.) {
    vec2 np = p - nc;
    if (nsh == 9.) np = p;
    if (mitPhase > 0. && mitPhase < 0.7 && fam != 24. && fam != 3.) {
      // condensed chromosomes: metaphase plate then anaphase separation
      float sep = smoothstep(0.35, 0.7, mitPhase) * 0.5;
      float band = abs(abs(p.x) - sep) - 0.05;
      float fil = abs(fract(p.y*9. + seed) - .5) - 0.25;
      nm = smoothstep(0.02, -0.02, max(band, fil)) * step(abs(p.y), nsz*1.1);
    } else {
      float nd = nucleusSDF(np, nsz, nsh, t3.w, seed, fam);
      nm = smoothstep(aa, -aa, nd);
      chrom = fbm(np*14./max(nsz,0.1) + seed*13.);
      if (t4.w > 0.) nl = smoothstep(0.02, -0.02, length(np - vec2(nsz*0.2, -nsz*0.15)) - nsz*0.25);
      if (t4.w > 1.5) nl = max(nl, smoothstep(0.02, -0.02, length(np + vec2(nsz*0.3, -nsz*0.2)) - nsz*0.18));
      if (nsh == 7.) { nl = 0.; }
    }
  }
  // detail level by on-screen size
  float lod = u_detail * smoothstep(12., 40., v_rpx);
  float lod2 = u_detail * smoothstep(40., 140., v_rpx);
  // granules
  float gm = 0.;
  if (t5.x > 0. && lod > 0.) {
    float gs = 7. / max(t5.y, 0.1);
    vec2 gp = p*gs; vec2 gi = floor(gp); vec2 gf = fract(gp);
    float h = hash(gi + seed);
    vec2 off = vec2(hash(gi*1.7+seed), hash(gi*2.3+seed))*0.6 + 0.2 + 0.08*vec2(sin(u_time*0.5+h*20.), cos(u_time*0.4+h*13.));
    float g = smoothstep(0.32, 0.18, length(gf - off)) * step(1. - t5.x, h);
    gm = g * lod * (1. - nm);
  }
  // mitochondria
  float mm = 0.;
  if (t8.x > 0. && lod2 > 0. && !dead) {
    vec2 mp = p*rot(seed*3.)*5.;
    vec2 mi = floor(mp); vec2 mf = fract(mp) - 0.5;
    float h = hash(mi + seed*7.);
    if (h < t8.x) {
      float a = h*12. + 0.3*sin(u_time*0.8 + h*30.);
      vec2 q = mf*rot(a);
      float cap = sdSeg(q, vec2(-0.25,0.), vec2(0.25,0.), 0.1);
      mm = smoothstep(0.03, -0.03, cap) * lod2;
      mm *= 0.75 + 0.25*sin(q.x*60.); // cristae
    }
    mm *= (1. - nm) * smoothstep(0., -0.08, d);
  }
  // ER
  float em = 0.;
  if (t8.y > 0. && lod2 > 0. && nsz > 0.) {
    float rn = length(p - nc) - nsz;
    if (rn > 0.) em = smoothstep(0.08, 0.0, abs(sin(rn*30. + fbm(p*3.+seed)*4.))) * smoothstep(0.45, 0., rn) * t8.y * lod2 * 0.6;
  }
  // vesicles moving along microtubules
  float ve = 0.;
  if (lod2 > 0. && nsz > 0. && !dead) {
    float a = atan(p.y - nc.y, p.x - nc.x); float k = floor(a/(2.*PI)*14.);
    float u = fract(u_time*0.07 + hash1(k + seed*9.));
    vec2 vp = nc + (nsz + u*0.6)*vec2(cos((k+0.5)/14.*2.*PI), sin((k+0.5)/14.*2.*PI));
    ve = smoothstep(0.035, 0.01, length(p - vp)) * lod2 * smoothstep(0., -0.05, d);
  }
  // plant: wall, vacuole, chloroplasts
  float wm = 0., cm = 0., vm = 0.;
  float wallTh = t6.w;
  if (wallTh > 0.) {
    float inner = d + wallTh;
    wm = smoothstep(aa, -aa, d) * smoothstep(-aa, aa, inner);
    if (fam==17. && v_c.x < 0.98) {
      float pl = clamp(v_c.x, 0.45, 1.);
      wm = smoothstep(aa,-aa,d) * smoothstep(-aa, aa, d + wallTh*(variant==4.?2.5:1.));
    }
    if (variant==5. && fam==17.) wm = smoothstep(aa,-aa,d) * smoothstep(-aa,aa, d + 0.25);
  }
  if (t5.w > 0.) {
    float vr = fam==25. ? 0.9 : t5.w;
    float vd = (fam==25.) ? length(p - vec2(-0.04, 0.)) - vr : d + (1. - vr)*0.5 + wallTh;
    vm = smoothstep(0.02, -0.02, vd);
  }
  if (t5.z > 0.) {
    float plasm = 1.;
    if (fam==17. && v_c.x < 0.98) plasm = clamp(v_c.x, 0.45, 1.);
    float band = (fam==23. || fam==16.) ? 1. : smoothstep(-0.45, -0.1, d/plasm) * smoothstep(0., -0.05, d + wallTh);
    float stream = (variant==7. && fam==17.) ? u_time*0.15 : 0.;
    vec2 cp = p;
    float ang = atan(cp.y, cp.x) + stream;
    vec2 q = vec2(ang*3.5, length(cp)*6.) ;
    vec2 ci = floor(q*vec2(1.6, 1.)); vec2 cf = fract(q*vec2(1.6,1.)) - .5;
    float h = hash(ci + seed);
    float c = smoothstep(0.3, 0.2, length(cf*vec2(1., 1.5))) * step(1. - t5.z, h);
    if (fam==16. || fam==23.) { vec2 g = fract(p*6.) - .5; vec2 gi = floor(p*6.); c = smoothstep(0.3,0.18,length(g*vec2(1.,1.6))) * step(0.45, hash(gi+seed)); }
    cm = c * band * lod * (1. - nm);
  }
  // plant protoplast (plasmolysis: protoplast pulls away from the wall)
  float inside = body;
  if (gProto > -500.) {
    float protoM = smoothstep(aa, -aa, gProto);
    th *= protoM; nm *= protoM; gm *= protoM; mm *= protoM; em *= protoM; cm *= protoM; vm *= protoM; ve *= protoM;
    inside = max(wm, body*protoM);
  }
  // fish melanophore: pigment granules aggregate (special phase → 1) or disperse (→ 0)
  if (fam==7. && t7.z==5.) { float agg = v_c.z; gm = mix(gm, 0., agg*smoothstep(0.35, 0.9, length(p))); gm = max(gm, agg*smoothstep(0.5, 0.2, length(p))*inside); }
  // ---------------- compose ----------------
  float sp = v_c.z;
  vec3 cytoC = t1.rgb, memC = t2.rgb, nucC = t4.rgb, granC = t6.rgb;
  float transl = t1.w;
  float rim = smoothstep(0.12, 0.0, abs(d)) ;
  vec3 col = vec3(0.); float alpha = 0.;
  float glow = v_b.x;
  float inf = fract(v_b.w); float infK = floor(v_b.w);
  float infm = 0.;
  if (infK > 0.) {
    if (infK == 3.) { // Plasmodium stages inside RBC
      vec2 q = p - vec2(0.2, -0.1);
      if (inf < 0.4) infm = smoothstep(0.03, 0., abs(length(q) - 0.22)) + smoothstep(0.08, 0.04, length(q - vec2(0.2, 0.08)));
      else if (inf < 0.75) infm = smoothstep(0.04, 0., length(q) - 0.38 - 0.05*sin(atan(q.y,q.x)*5.)) * (0.5 + 0.5*noise(q*20.));
      else { vec2 g = fract(q*6.)-.5; infm = smoothstep(0.2,0.1,length(g)) * step(length(q), 0.6); }
    } else if (infK == 5.) { infm = smoothstep(0.4, 0.7, fbm(p*3. + seed)) * inf; }
    else {
      vec2 g = fract(p*7. + seed) - .5; infm = smoothstep(0.25, 0.1, length(g)) * smoothstep(0.6, 0., length(p - vec2(0.2)) ) * inf;
      if ((infK == 1. ) && inf > 0.5) { float a = atan(p.y,p.x); float k = floor(a/(2.*PI)*16.); vec2 bp = 1.03*vec2(cos((k+.5)/16.*2.*PI), sin((k+.5)/16.*2.*PI));
        infm = max(infm, smoothstep(0.09, 0.05, length(p - bp)) * step(0.5, hash1(k+seed+floor(u_time*0.3)))); }
    }
    infm *= inside;
  }
  float stainAmt = fract(v_stain.a); float stainComp = floor(v_stain.a);
  float stainMask = stainComp==1. ? nm : stainComp==2. ? max(mm, 0.5*th) : stainComp==3. ? max(gm, max(vm, cm)) : stainComp==4. ? max(rim, wm) : inside;
  if (stainComp==3. && fam==25.) stainMask = vm;
  if (lysed > 0.5) { inside *= 0.15; th *= 0.1; nm *= 0.3; gm = 0.; }
  float dim = dead ? 0.55 : 1.;
  if (u_mode == 0) { // cinematic pseudo-colour
    vec3 base = cytoC * (0.18 + 0.6*th) * dim;
    if (dead) base = mix(base, vec3(0.35,0.33,0.32)*(0.3+th), 0.6);
    vec3 c = base;
    c = mix(c, granC*1.1, gm*0.85);
    c = mix(c, vec3(1.,0.45,0.25), mm*0.75);
    c = mix(c, cytoC*1.5+0.1, em*0.5);
    c += vec3(0.8,0.9,1.)*ve*0.6;
    c = mix(c, vec3(0.2,0.85,0.3), cm*0.9);
    c = mix(c, vec3(0.85,0.95,1.)*0.6, vm*(fam==25.? 0.5 : 0.35));
    vec3 ncol = nucC * (0.5 + 0.9*chrom);
    c = mix(c, ncol, nm*0.92);
    c = mix(c, nucC*0.45 + vec3(0.25,0.1,0.35), nl*nm*0.8);
    c = mix(c, vec3(0.92,0.86,0.7), wm*0.9);
    c = mix(c, gSpecialCol == vec3(0) ? cytoC*1.4 : gSpecialCol, gSpecial*0.7);
    c += vec3(0.4,0.15,0.1)*gStri*inside*0.6;
    c = mix(c, vec3(0.95,0.75,0.3), infm*0.85);
    c = mix(c, v_stain.rgb, stainMask*stainAmt*0.85);
    // rim light + subsurface glow
    float fres = pow(1. - th, 3.);
    c += memC * (rim*0.4 + fres*0.18*inside);
    c += cytoC * 0.12 * smoothstep(0.6, 0., -d) * inside;
    c *= 0.82;
    c += vec3(0.35, 0.8, 1.) * glow * (inside*0.8 + rim*1.2);
    // fluorescence-like GFP in cinematic view
    c += vec3(0.1, 1., 0.3) * v_fl.z * inside * 0.35;
    vec3 fxc = memC*0.9 + vec3(0.1);
    col = c * inside + fxc * fxm * (1. - inside);
    alpha = max(inside * mix(transl, 1., th*0.5), fxm*0.9);
    // soft drop shadow / ambient occlusion
    col = col; alpha = max(alpha, shadow*0.35*(1.-inside));
  } else if (u_mode == 1 || u_mode == 2 || u_mode == 3 || u_mode == 4 || u_mode == 7) {
    // optical modes: compute absorption + optical path (phase)
    vec3 absorb = vec3(0.04)*th;
    if (fam==1.) absorb += vec3(0.05, 0.28, 0.3)*th*(lysed>0.5?0.1:1.); // haemoglobin
    absorb += vec3(0.25, 0.08, 0.3)*cm; // chlorophyll
    if (gSpecialCol != vec3(0.)) absorb += (vec3(1.) - gSpecialCol)*gSpecial*0.7;
    if (t6.r < 0.35 && t6.g < 0.2) absorb += (vec3(1.) - t6.rgb)*gm*0.7; // melanin / dark granules
    if (fam==17. && variant==9.) absorb += vec3(0.0,0.25,0.5)*vm*0.6; // fruit chromoplast pigment
    absorb += vec3(0.15)*infm;
    absorb += vec3(0.06)*gStri*inside;
    // stain (brightfield-visible dyes)
    absorb += (vec3(1.) - v_stain.rgb) * stainMask * stainAmt * 1.2;
    if (u_mode == 7) { // Gram stain view: crystal violet retained by Gram+, safranin otherwise
      float gram = t8.z;
      vec3 stainC = gram == 1. ? vec3(0.55, 0.85, 0.35) : vec3(0.05, 0.6, 0.45);
      absorb = stainC * (0.4 + 0.8*th) * inside + vec3(0.1)*nm;
    }
    float opd = th * (0.6 + 0.4*nm) + gm*0.2 + mm*0.2; // optical path difference
    if (u_mode == 1) {
      vec3 bg = vec3(0.93, 0.92, 0.88);
      col = bg * exp(-absorb*2.2) - vec3(0.06)*rim*inside - vec3(0.05)*nm*0.4;
      col = mix(bg, col, max(inside, 0.));
      alpha = max(inside, fxm*0.6);
      col = mix(col, bg*0.85, fxm*(1.-inside));
    } else if (u_mode == 2) {
      vec3 bg = vec3(0.52, 0.53, 0.55);
      float halo = smoothstep(0.25, 0.0, d) * (1. - inside);
      col = bg * (1. - 0.55*opd) * exp(-absorb);
      col = mix(bg + 0.45*halo, col, inside);
      col += 0.3*rim*inside;
      alpha = max(max(inside, halo), fxm);
      col = mix(col, bg*0.6, fxm*(1.-inside));
    } else if (u_mode == 3) {
      float sc = rim*0.9 + gm*0.8 + mm*0.5 + abs(dFdx(opd)+dFdy(opd))*v_rpx*0.06 + wm*0.6 + fxm*0.9;
      col = vec3(0.85, 0.9, 1.) * sc + (vec3(1.)-exp(-absorb))*0.15;
      alpha = clamp(max(sc, inside*0.2), 0., 1.);
    } else if (u_mode == 4) {
      float relief = (dFdx(opd) - dFdy(opd)) * v_rpx * 0.35;
      vec3 bg = vec3(0.58, 0.56, 0.52);
      col = bg * exp(-absorb*0.8) + relief;
      alpha = max(inside, fxm);
      col = mix(col, bg + 0.15, fxm*(1.-inside));
    } else {
      vec3 bg = vec3(0.95, 0.94, 0.92);
      col = bg * exp(-absorb*2.); col = mix(bg, col, inside);
      alpha = max(inside, fxm*0.8);
    }
  } else if (u_mode == 5) { // fluorescence
    vec3 c = vec3(0.);
    c += vec3(0.25, 0.45, 1.) * v_fl.x * nm * (0.6 + 0.6*chrom);       // DAPI
    c += vec3(1., 0.35, 0.15) * v_fl.y * max(mm*1.5, 0.15*th) * (dead ? 0.05 : 1.);  // MitoTracker (needs Δψm)
    c += vec3(0.2, 1., 0.35) * v_fl.z * inside * (0.3 + 0.7*th);       // GFP
    c += vec3(1., 0.12, 0.2) * v_fl.w * nm * (dead ? 1. : 0.);         // propidium iodide
    c += vec3(0.9, 0.05, 0.1) * cm * 0.9;                                // chlorophyll autofluorescence
    c += vec3(0.4, 0.9, 1.) * glow * inside * 1.2;                        // voltage/Ca indicator
    c += vec3(0.04, 0.05, 0.06) * inside;                                 // autofluorescence
    col = cbSafe(c);
    alpha = clamp(max(max(col.r, col.g), col.b), 0., 1.) * max(inside, fxm*0.2);
    col = col * max(inside, fxm*0.2);
  } else if (u_mode == 6) { // H&E
    vec3 eosin = vec3(0.95, 0.55, 0.72);
    vec3 hema = vec3(0.32, 0.22, 0.58);
    vec3 c = mix(vec3(0.98, 0.92, 0.95), eosin, 0.35 + 0.5*th);
    if (fam==1.) c = mix(c, vec3(0.92, 0.25, 0.35), 0.8*th);
    c = mix(c, vec3(0.95, 0.4, 0.5), gm*(t6.r > 0.9 && t6.g < 0.6 ? 0.9 : 0.25));
    if (t6.b > 0.4 && t6.r < 0.7 && t6.g < 0.3) c = mix(c, hema*0.8, gm*0.9);
    c = mix(c, vec3(0.99,0.97,0.98), vm * (fam==25. ? 1. : 0.6));       // lipid dissolved by processing
    c = mix(c, hema * (0.6 + 0.6*chrom), nm);
    c = mix(c, hema*0.6, nl*nm);
    c = mix(c, vec3(0.75, 0.35, 0.65), wm*0.8);
    c = mix(c, vec3(0.6,0.3,0.6), gStri*inside*0.35);
    c = mix(c, hema*0.9, infm*0.8);
    c = mix(c, vec3(0.6, 0.25, 0.45), cm*0.6);
    col = c; alpha = max(inside, fxm*0.7);
  } else if (u_mode == 8) { // EM (TEM-like)
    float memb = smoothstep(0.05, 0.0, abs(d)) ;
    float v = 0.82 - 0.12*th - 0.45*memb;
    v -= nm*(0.25 + 0.35*smoothstep(0.5, 0.75, chrom)); v -= nl*nm*0.25;
    v -= mm*0.45; v -= em*0.5; v -= gm*0.5; v -= wm*0.3; v -= cm*0.45; v -= gStri*inside*0.25;
    v += vm*0.12; v -= infm*0.5;
    float rib = step(0.93, hash(floor(p*90.)+seed)) * lod2 * (1.-nm) * inside;
    v -= rib*0.35;
    col = vec3(v); alpha = max(inside, fxm);
    col = mix(col, vec3(0.3), fxm*(1.-inside));
  }
  if (v_c.w > 0.5) { // selection outline
    float sel = smoothstep(0.06, 0.0, abs(d - 0.12 - 0.03*sin(u_time*4.)));
    col = mix(col, vec3(0.3, 1., 0.9), sel); alpha = max(alpha, sel);
  }
  o = vec4(col * alpha, alpha);
}`;

export const QUAD_VS = `#version 300 es
layout(location=0) in vec2 a_quad; out vec2 v_uv;
void main(){ v_uv = a_quad*0.5+0.5; gl_Position = vec4(a_quad, 0., 1.); }`;

export const BG_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o;
uniform vec2 u_cam; uniform float u_zoom; uniform vec2 u_res; uniform float u_time; uniform int u_mode;
uniform sampler2D u_heat; uniform float u_heatOn; uniform float u_dish; uniform float u_cb; uniform vec4 u_flow;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
vec3 viridis(float t){ // colour-blind safe sequential map
  t = clamp(t,0.,1.);
  vec3 c0=vec3(0.267,0.005,0.329), c1=vec3(0.229,0.322,0.546), c2=vec3(0.128,0.567,0.551), c3=vec3(0.369,0.789,0.383), c4=vec3(0.993,0.906,0.144);
  if (t<0.25) return mix(c0,c1,t*4.); if (t<0.5) return mix(c1,c2,(t-.25)*4.); if (t<0.75) return mix(c2,c3,(t-.5)*4.); return mix(c3,c4,(t-.75)*4.);
}
void main(){
  vec2 sp = (v_uv - 0.5) * u_res; sp.y = -sp.y;
  vec2 w = u_cam + sp / u_zoom; // world µm
  vec2 dn = w / u_dish; // 0..1 inside dish
  float inDish = step(0., dn.x)*step(dn.x, 1.)*step(0., dn.y)*step(dn.y, 1.);
  float edge = min(min(dn.x, 1.-dn.x), min(dn.y, 1.-dn.y));
  vec3 c;
  if (u_mode == 0) {
    float n = noise(w*0.004 + u_time*0.02) * 0.6 + noise(w*0.02 - u_time*0.03)*0.4;
    c = mix(vec3(0.015,0.03,0.06), vec3(0.03,0.08,0.13), n);
    float caust = pow(noise(w*0.03 + vec2(u_time*0.05, 0.)), 6.)*0.25;
    c += vec3(0.1, 0.25, 0.35)*caust;
    float vig = smoothstep(1.2, 0.2, length(v_uv-0.5)*1.6);
    c *= 0.6 + 0.4*vig;
  } else if (u_mode == 1 || u_mode == 7) { c = u_mode==7 ? vec3(0.95,0.94,0.92) : vec3(0.93, 0.92, 0.88) * (0.85 + 0.15*smoothstep(1.,0.,length(v_uv-0.5)*1.4)); }
  else if (u_mode == 2) c = vec3(0.52, 0.53, 0.55);
  else if (u_mode == 3) c = vec3(0.01);
  else if (u_mode == 4) c = vec3(0.58, 0.56, 0.52);
  else if (u_mode == 5) c = vec3(0.005, 0.005, 0.01);
  else if (u_mode == 6) c = vec3(0.98, 0.95, 0.96);
  else c = vec3(0.82);
  if (u_heatOn > 0.5) {
    float h = texture(u_heat, clamp(dn, 0., 1.)).r;
    vec3 hc = viridis(h);
    float a = smoothstep(0.02, 0.15, h) * 0.55 * inDish;
    c = mix(c, hc, a);
    c += hc * a * 0.25 * (0.5 + 0.5*sin(u_time*2. + h*10.));
  }
  if (u_flow.w > 0.) { // vessel lumen band
    float dy = abs(w.y - u_flow.y);
    float lum = smoothstep(u_flow.z + 2., u_flow.z - 2., dy);
    c = mix(c, c*vec3(1.1,0.85,0.85) + vec3(0.03,0.,0.), lum*0.6);
  }
  float rimL = smoothstep(8./u_zoom, 0., abs(edge*u_dish)) ;
  c = mix(c, u_mode==0 ? vec3(0.2,0.5,0.7) : vec3(0.3), rimL*0.5);
  if (inDish < 0.5) c *= 0.35;
  o = vec4(c, 1.);
}`;

export const BRIGHT_FS = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o; uniform sampler2D u_src; uniform float u_th;
void main(){ vec3 c = texture(u_src, v_uv).rgb; float l = max(max(c.r,c.g),c.b); o = vec4(c * smoothstep(u_th, u_th+0.35, l), 1.); }`;
export const BLUR_FS = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o; uniform sampler2D u_src; uniform vec2 u_dir;
void main(){ vec3 s = texture(u_src, v_uv).rgb*0.227;
  s += (texture(u_src, v_uv+u_dir*1.385).rgb + texture(u_src, v_uv-u_dir*1.385).rgb)*0.316;
  s += (texture(u_src, v_uv+u_dir*3.231).rgb + texture(u_src, v_uv-u_dir*3.231).rgb)*0.070;
  o = vec4(s, 1.); }`;
export const COMP_FS = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o; uniform sampler2D u_src; uniform sampler2D u_bloom; uniform sampler2D u_bloom2; uniform float u_bloomAmt; uniform float u_exposure;
uniform float u_vign; uniform float u_grain; uniform float u_time; uniform vec3 u_tint;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
void main(){ vec3 c = texture(u_src, v_uv).rgb;
  vec3 b = texture(u_bloom, v_uv).rgb + texture(u_bloom2, v_uv).rgb*0.8;
  c += b * u_bloomAmt;
  c *= u_exposure * u_tint;
  c = c / (1.0 + max(c - 1.0, 0.0)*0.6);
  c *= mix(1., smoothstep(1.1, 0.25, length(v_uv-0.5)*1.5), u_vign);
  c += (hash(v_uv*999. + u_time) - 0.5) * u_grain;
  o = vec4(pow(max(c, 0.), vec3(1.0/1.0)), 1.); }`;

export const POINT_VS = `#version 300 es
layout(location=0) in vec4 a_p; // x, y, size(px), hue
layout(location=1) in vec4 a_c;
uniform vec2 u_cam; uniform float u_zoom; uniform vec2 u_res;
out vec4 v_c;
void main(){ vec2 ndc = (a_p.xy - u_cam) * u_zoom / (u_res*0.5); gl_Position = vec4(ndc.x, -ndc.y, 0., 1.); gl_PointSize = a_p.z; v_c = a_c; }`;
export const POINT_FS = `#version 300 es
precision highp float; in vec4 v_c; out vec4 o;
void main(){ vec2 q = gl_PointCoord*2.-1.; float r = dot(q,q); float a = exp(-r*3.)*v_c.a; o = vec4(v_c.rgb*a, a); }`;
