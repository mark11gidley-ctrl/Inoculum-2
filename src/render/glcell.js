// WebGL2 renderer: background + instanced SDF cells + particles + bloom composite.
import { CELL_VS, CELL_FS, QUAD_VS, BG_FS, BRIGHT_FS, BLUR_FS, COMP_FS, POINT_VS, POINT_FS } from './shaders.js';
import { STYLE_DEFAULT } from '../data/shapes.js';

export const VIEW_MODES = [
  { id: 0, key: 'cinematic', name: 'Cinematic', note: 'Pseudo-colour artistic rendering (colours are not physical).' },
  { id: 1, key: 'brightfield', name: 'Brightfield', note: 'Transmitted light: unstained cells are nearly transparent; pigments and dyes absorb.' },
  { id: 2, key: 'phase', name: 'Phase contrast', note: 'Zernike phase contrast: optical path differences become dark with a bright halo.' },
  { id: 3, key: 'darkfield', name: 'Darkfield', note: 'Only scattered light reaches the objective: edges and granules glow on black.' },
  { id: 4, key: 'dic', name: 'DIC', note: 'Differential interference contrast: gradients of optical path appear as relief shading.' },
  { id: 5, key: 'fluor', name: 'Fluorescence', note: 'Only fluorophores emit: DAPI (blue), MitoTracker (red), GFP (green), PI (red, dead cells), chlorophyll autofluorescence.' },
  { id: 6, key: 'he', name: 'H&E histology', note: 'Hematoxylin stains nuclei blue-purple; eosin stains cytoplasm/protein pink; lipids dissolve during processing.' },
  { id: 7, key: 'gram', name: 'Gram stain', note: 'Gram-positive walls retain crystal violet (purple); Gram-negative take safranin (pink).' },
  { id: 8, key: 'em', name: 'Electron microscope', note: 'TEM-style greyscale: membranes, heterochromatin, mitochondria and ribosomes are electron dense.' },
];

const INST_FLOATS = 28;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    const lines = src.split('\n');
    const m = /0:(\d+)/.exec(log);
    const ctx = m ? lines.slice(Math.max(0, +m[1] - 3), +m[1] + 2).join('\n') : '';
    throw new Error('Shader compile failed: ' + log + '\n' + ctx);
  }
  return s;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link failed: ' + gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false, alpha: false });
    if (!gl) throw new Error('WebGL2 is not available in this browser.');
    this.gl = gl;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float');
    this.cellProg = program(gl, CELL_VS, CELL_FS);
    this.bgProg = program(gl, QUAD_VS, BG_FS);
    this.brightProg = program(gl, QUAD_VS, BRIGHT_FS);
    this.blurProg = program(gl, QUAD_VS, BLUR_FS);
    this.compProg = program(gl, QUAD_VS, COMP_FS);
    this.ptProg = program(gl, POINT_VS, POINT_FS);
    // quad
    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.quadVao = gl.createVertexArray();
    gl.bindVertexArray(this.quadVao);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // cells VAO
    this.instCap = 0; this.instData = null;
    this.instBuf = gl.createBuffer();
    this.cellVao = gl.createVertexArray();
    gl.bindVertexArray(this.cellVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    for (let i = 0; i < 7; i++) {
      gl.enableVertexAttribArray(1 + i);
      gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, INST_FLOATS * 4, i * 16);
      gl.vertexAttribDivisor(1 + i, 1);
    }
    // points
    this.ptBuf = gl.createBuffer(); this.ptVao = gl.createVertexArray();
    gl.bindVertexArray(this.ptVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.ptBuf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.bindVertexArray(null);
    // heat texture
    this.heatTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.heatTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    this.setTexParams(gl.LINEAR);
    this.typeTex = null; this.typeIndex = new Map();
    this.fbos = null; this.scale = 1;
    this.stats = { instances: 0 };
  }
  setTexParams(filter) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // Build the per-type style texture (9 RGBA32F texels per type)
  setTypes(types) {
    const gl = this.gl;
    const W = 9, H = types.length;
    const data = new Float32Array(W * H * 4);
    types.forEach((t, row) => {
      const s = { ...STYLE_DEFAULT, ...(t.style || {}) };
      const kingdom = t.kingdom || 0;
      const gram = t.gram === '+' ? 1 : t.gram === '-' ? 2 : t.gram === 'acid-fast' ? 3 : 0;
      const tex = [
        [s.fam, s.ar, s.ext, s.variant], [...s.cyto, s.alpha], [...s.mem, s.memW], [s.nuc, s.nucShape, s.nucOff, s.lobes],
        [...s.nucCol, s.nucleolus], [s.gran, s.granSize, s.chl, s.vac], [...s.granCol, s.wall], [s.procN, s.procL, s.procT, s.motion],
        [s.mito, s.er, gram, kingdom],
      ];
      tex.forEach((v, i) => data.set(v, (row * W + i) * 4));
      this.typeIndex.set(t.id, row);
    });
    if (!this.typeTex) this.typeTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.typeTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, W, H, 0, gl.RGBA, gl.FLOAT, data);
    this.setTexParams(gl.NEAREST);
    this.types = types;
  }
  resize(scale = this.scale) {
    const c = this.canvas, gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * scale;
    const w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h || !this.fbos || this.scale !== scale) {
      c.width = w; c.height = h; this.scale = scale; this.dpr = dpr;
      this.makeFbos(w, h);
    }
  }
  makeFbos(w, h) {
    const gl = this.gl;
    if (this.fbos) for (const f of Object.values(this.fbos)) { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.tex); }
    const mk = (fw, fh) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.setTexParams(gl.LINEAR);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { fb, tex, w: fw, h: fh };
    };
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1), qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2);
    this.fbos = { scene: mk(w, h), a: mk(hw, hh), b: mk(hw, hh), c: mk(qw, qh), d: mk(qw, qh) };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  setHeat(bytes, n) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.heatTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
  }
  packInstances(cells, selectedId, stainFn) {
    const n = cells.length;
    if (n > this.instCap) { this.instCap = Math.max(1024, n * 1.5 | 0); this.instData = new Float32Array(this.instCap * INST_FLOATS); }
    const D = this.instData;
    let k = 0;
    for (let i = 0; i < n; i++) {
      const c = cells[i];
      const ti = this.typeIndex.get(c.type);
      if (ti === undefined || c.hidden) continue;
      const o = k * INST_FLOATS;
      D[o] = c.x; D[o + 1] = c.y; D[o + 2] = c.r; D[o + 3] = c.angle;
      D[o + 4] = ti; D[o + 5] = c.seed; D[o + 6] = c.alive ? Math.max(0.001, c.health) : -Math.min(1, 0.05 + (c.deadT || 0) / 600); D[o + 7] = c.z || 0;
      D[o + 8] = c.glow || 0; D[o + 9] = c.mitosis || 0; D[o + 10] = c.sickle || 0; D[o + 11] = c.infView || 0;
      const st = stainFn ? stainFn(c) : null;
      if (st) { D[o + 12] = st.r; D[o + 13] = st.g; D[o + 14] = st.b; D[o + 15] = st.comp + Math.min(0.99, st.amt); D[o + 16] = st.dapi; D[o + 17] = st.mito; D[o + 18] = st.gfp; D[o + 19] = st.pi; }
      else { D.fill(0, o + 12, o + 20); }
      if (c.gfp) D[o + 18] = Math.max(D[o + 18], c.gfp);
      D[o + 20] = c.vol || 1; D[o + 21] = c.lysed ? 1 : 0; D[o + 22] = c.phase2 || 0; D[o + 23] = c.id === selectedId ? 1 : 0;
      // soft-body deformation + mitotic furrow + membrane activity (location 7 in the shader)
      D[o + 24] = c.defAx || 1; D[o + 25] = c.defAng || 0; D[o + 26] = c.furrow || 0; D[o + 27] = c.caBeta || 0;
      k++;
    }
    return k;
  }
  render(state) {
    const gl = this.gl;
    const { cam, mode, time, cells, selectedId, stainFn, particles, heatOn, dish, focus, dof, detail, bloom, flow, cb, minPx, exposure = 1, vign = 0.5, grain = 0.02, tint = [1, 1, 1] } = state;
    this.resize(state.scale || this.scale);
    const W = this.canvas.width, H = this.canvas.height;
    const zoomPx = cam.zoom * this.dpr; // device px per µm
    const useBloom = bloom > 0 && this.fbos;
    const target = useBloom ? this.fbos.scene : null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.DEPTH_TEST);
    // background
    gl.disable(gl.BLEND);
    gl.useProgram(this.bgProg.p);
    const bu = this.bgProg.u;
    gl.uniform2f(bu.u_cam, cam.x, cam.y); gl.uniform1f(bu.u_zoom, zoomPx); gl.uniform2f(bu.u_res, W, H);
    gl.uniform1f(bu.u_time, time); gl.uniform1i(bu.u_mode, mode); gl.uniform1f(bu.u_heatOn, heatOn ? 1 : 0); gl.uniform1f(bu.u_dish, dish);
    gl.uniform1f(bu.u_cb, cb ? 1 : 0); gl.uniform4f(bu.u_flow, flow ? flow.x : 0, flow ? flow.y : 0, flow ? flow.r : 0, flow ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.heatTex); gl.uniform1i(bu.u_heat, 0);
    gl.bindVertexArray(this.quadVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // cells
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const n = this.packInstances(cells, selectedId, stainFn);
    this.stats.instances = n;
    if (n > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
      gl.bufferData(gl.ARRAY_BUFFER, this.instData.subarray(0, n * INST_FLOATS), gl.DYNAMIC_DRAW);
      gl.useProgram(this.cellProg.p);
      const u = this.cellProg.u;
      gl.uniform2f(u.u_cam, cam.x, cam.y); gl.uniform1f(u.u_zoom, zoomPx); gl.uniform2f(u.u_res, W, H);
      gl.uniform1f(u.u_time, time); gl.uniform1i(u.u_mode, mode); gl.uniform1f(u.u_focus, focus || 0); gl.uniform1f(u.u_dof, dof || 0);
      gl.uniform1f(u.u_detail, detail ?? 1); gl.uniform1f(u.u_cb, cb ? 1 : 0); gl.uniform1f(u.u_minPx, mode === 0 ? (minPx ?? 1.5) * this.dpr : 0.5);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.typeTex); gl.uniform1i(u.u_types, 1);
      gl.bindVertexArray(this.cellVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    // particles
    if (particles && particles.length) {
      const pd = new Float32Array(particles.length * 8);
      particles.forEach((p, i) => { pd.set([p.x, p.y, p.size * this.dpr, 0, p.r, p.g, p.b, p.a], i * 8); });
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ptBuf); gl.bufferData(gl.ARRAY_BUFFER, pd, gl.DYNAMIC_DRAW);
      gl.useProgram(this.ptProg.p);
      gl.uniform2f(this.ptProg.u.u_cam, cam.x, cam.y); gl.uniform1f(this.ptProg.u.u_zoom, zoomPx); gl.uniform2f(this.ptProg.u.u_res, W, H);
      gl.bindVertexArray(this.ptVao); gl.drawArrays(gl.POINTS, 0, particles.length);
    }
    gl.disable(gl.BLEND);
    if (useBloom) this.postProcess(bloom, mode, time, exposure, vign, grain, tint);
    gl.bindVertexArray(null);
  }
  pass(prog, fbo, setup) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo ? fbo.fb : null);
    gl.viewport(0, 0, fbo ? fbo.w : this.canvas.width, fbo ? fbo.h : this.canvas.height);
    gl.useProgram(prog.p); setup(prog.u);
    gl.bindVertexArray(this.quadVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  postProcess(bloom, mode, time, exposure, vign, grain, tint) {
    const gl = this.gl, F = this.fbos;
    const bind = (u, name, tex, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u[name], unit); };
    const th = mode === 5 ? 0.35 : mode === 0 ? 0.72 : 0.95;
    this.pass(this.brightProg, F.a, (u) => { bind(u, 'u_src', F.scene.tex, 0); gl.uniform1f(u.u_th, th); });
    this.pass(this.blurProg, F.b, (u) => { bind(u, 'u_src', F.a.tex, 0); gl.uniform2f(u.u_dir, 1 / F.a.w, 0); });
    this.pass(this.blurProg, F.a, (u) => { bind(u, 'u_src', F.b.tex, 0); gl.uniform2f(u.u_dir, 0, 1 / F.a.h); });
    this.pass(this.blurProg, F.c, (u) => { bind(u, 'u_src', F.a.tex, 0); gl.uniform2f(u.u_dir, 2 / F.a.w, 0); });
    this.pass(this.blurProg, F.d, (u) => { bind(u, 'u_src', F.c.tex, 0); gl.uniform2f(u.u_dir, 0, 2 / F.c.h); });
    this.pass(this.compProg, null, (u) => {
      bind(u, 'u_src', F.scene.tex, 0); bind(u, 'u_bloom', F.a.tex, 1); bind(u, 'u_bloom2', F.d.tex, 2);
      gl.uniform1f(u.u_bloomAmt, mode === 0 ? bloom * 0.55 : mode === 5 ? bloom : bloom * 0.12); gl.uniform1f(u.u_exposure, exposure);
      gl.uniform1f(u.u_vign, mode === 0 ? vign : vign * 0.3); gl.uniform1f(u.u_grain, grain); gl.uniform1f(u.u_time, time % 100);
      gl.uniform3f(u.u_tint, tint[0], tint[1], tint[2]);
    });
  }
}
