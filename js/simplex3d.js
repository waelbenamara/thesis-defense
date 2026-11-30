/* The 3D landscape of a density over the simplex (slides 5, 6, 10), drawn with three.js (vendor/three, r149).
   World: the floor is an equilateral triangle in the plane y = 0, side 2, centred at the origin:
   espresso E = (-1, 0, 0.577), latte L = (1, 0, 0.577), tea T = (0, 0, -1.155). Height y = density x unit.
   It is drawn as a chart: a base plate under the triangle, a back wall over the espresso-latte edge with
   a gridline at every unit of height, and a height axis at the espresso corner, so heights can be read.
   Seen from straight above (pitch 90, yaw 0) with the calibrated target, the floor lands exactly on
   the slide's flat triangle, so the 3D view rises out of the 2D figure and lands back on it.
   State (tweened by the slide's timeline): pitch, yaw (degrees), dist, tx, ty, tz (camera target),
   g (height factor: 1/24 shows the raw score, 1 the density), contour, axis (axis line and ticks),
   box (plate and back wall), tea, lik, post, p0..p3 (pins), w0..w2 (pin sizes), cen, cmove, ghost,
   band (the region w . theta < c, cfg.band = { w, c, from, to }, shaded, with a curtain along its edge from `from` to `to`), disc and dr (a round patch around
   cfg.patch of radius dr, with its column), flat (a sheet at height cfg.flat), surf (the surface's opacity, default 1),
   t2, t4, t8 ... (columns over the pieces of an m-grid, cfg.tiles = [2, 4, 8]: each column's volume is the chance of its piece). */
(function () {
  const RAMP = [[0, [198, 216, 236]], [0.35, [126, 166, 210]], [0.7, [44, 93, 152]], [1, [9, 45, 90]]];
  function ramp(t) {
    for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) {
      const [t0, a] = RAMP[i - 1], [t1, b] = RAMP[i], u = (t - t0) / (t1 - t0);
      return a.map((x, k) => (x + (b[k] - x) * u) / 255);
    }
    return RAMP[RAMP.length - 1][1].map((x) => x / 255);
  }

  window.makeSimplex3D = function (canvas, cfg) {
    const THREE = window.THREE;
    THREE.ColorManagement.legacyMode = false;               // hex colours are sRGB, as on the rest of the slide
    const W = cfg.w, H = cfg.h;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(2);
    renderer.setSize(W, H, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0xffffff, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(cfg.fov || 30, W / H, 0.1, 100);

    // soft, matte light from the viewer's side: shape from shading, no glare
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb6c3d2, 0.88));
    const key = new THREE.DirectionalLight(0xffffff, 0.6); key.position.set(-2.2, 6, -4.5); scene.add(key);

    const E = [-1, 0.57735], L = [1, 0.57735], T = [0, -1.1547];
    const xz = (t) => [t[0] * E[0] + t[1] * L[0] + t[2] * T[0], t[0] * E[1] + t[1] * L[1] + t[2] * T[1]];
    const hU = cfg.unit;                                    // world height per unit of density
    const f = cfg.f, fmax = cfg.fmax;
    const fade = [];                                        // [material, base opacity, which state fades it]
    const faded = (m, base, by) => { m.transparent = true; fade.push([m, base, by]); return m; };

    // ========== the surface ==========
    const n = cfg.n || 96, pos = [], col = [], dens = [], tea = [], likA = [], TH = [], idx = [], at = {};
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const t = [i / n, j / n, (n - i - j) / n], [x, z] = xz(t), d = f(t), c = ramp(d / fmax);
      at[i + ',' + j] = pos.length / 3;
      pos.push(x, d * hU, z); dens.push(d); tea.push(t[2]); likA.push(cfg.lik ? cfg.lik(t) : 0); TH.push(t);
      const k = new THREE.Color(c[0], c[1], c[2]).convertSRGBToLinear(); col.push(k.r, k.g, k.b);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      idx.push(at[i + ',' + j], at[i + ',' + (j + 1)], at[(i + 1) + ',' + j]);
      if (i + j < n - 1) idx.push(at[(i + 1) + ',' + j], at[i + ',' + (j + 1)], at[(i + 1) + ',' + (j + 1)]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('dens', new THREE.Float32BufferAttribute(dens, 1));
    geo.setAttribute('tea', new THREE.Float32BufferAttribute(tea, 1));
    geo.setAttribute('lik', new THREE.Float32BufferAttribute(likA, 1));
    geo.setAttribute('thv', new THREE.Float32BufferAttribute(TH.flat(), 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const uContour = { value: 0 }, uTea = { value: 0 }, uGain = { value: 0 }, uLik = { value: 0 };
    const BD = cfg.band || { w: [0, 0, 1], c: 0.2, from: [0.8, 0, 0.2], to: [0, 0.8, 0.2] };
    const uBand = { value: 0 }, uBW = { value: new THREE.Vector3(...BD.w) }, uBT = { value: BD.c }, uDisc = { value: 0 }, uDR = { value: 0.14 }, uDC = { value: new THREE.Vector2(0, 0) };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {                         // grid, likelihood tint, tea region, contour lines at density 1, 2, 3, ...
      sh.uniforms.uContour = uContour; sh.uniforms.uTea = uTea; sh.uniforms.uGain = uGain; sh.uniforms.uLik = uLik;
      Object.assign(sh.uniforms, { uBand, uBW, uBT, uDisc, uDR, uDC });
      sh.vertexShader = 'attribute float dens;\nattribute float tea;\nattribute float lik;\nattribute vec3 thv;\nvarying float vDens;\nvarying float vTea;\nvarying float vLik;\nvarying vec3 vTh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vDens = dens; vTea = tea; vLik = lik; vTh = thv;');
      sh.fragmentShader = 'uniform float uBand;\nuniform vec3 uBW;\nuniform float uBT;\nuniform float uDisc;\nuniform float uDR;\nuniform vec2 uDC;\nuniform float uContour;\nuniform float uTea;\nuniform float uGain;\nuniform float uLik;\nvarying float vDens;\nvarying float vTea;\nvarying float vLik;\nvarying vec3 vTh;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(vec3(0.565, 0.686, 0.833), diffuseColor.rgb, uGain);   // the colour of height 0 (linear) while flat, full colour at full height
        vec3 gq = vTh * 10.0, gw = max(fwidth(gq), vec3(1e-4));                   // grid lines on the surface, every 0.1 of each drink
        vec3 gd = abs(fract(gq - 0.5) - 0.5) / gw;
        float gl = 1.0 - smoothstep(0.5, 1.5, min(min(gd.x, gd.y), gd.z));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.22 * gl);
        float up = clamp((vLik - 0.68) / 0.12, 0.0, 1.0);   // above the evidence 0.68: this height will grow (warm)
        float dn = clamp((0.68 - vLik) / 0.12, 0.0, 1.0);   // below it: this height will shrink (grey)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.36, 0.02), 0.82 * up * uLik);
        float lum = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum * 0.78), 0.92 * dn * uLik);
        float lw = abs(vLik - 0.68) / max(fwidth(vLik), 1e-5);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.02, 0.06), (1.0 - smoothstep(1.2, 2.8, lw)) * uLik);
        float inTea = smoothstep(0.094, 0.106, vTea) * uTea;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.42, 0.09), 0.62 * inTea);
        float tl = abs(vTea - 0.1) / max(fwidth(vTea), 1e-4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.14, 0.02), (1.0 - smoothstep(1.0, 2.4, tl)) * uTea);
        float wx = vTh.y - vTh.x, wz = 0.57735 * (vTh.x + vTh.y) - 1.1547 * vTh.z;   // the floor position of this point
        float bv = dot(vTh, uBW), bsd = (bv - uBT) / max(fwidth(bv), 1e-4);      // band: w . theta below c
        float dd = length(vec2(wx, wz) - uDC), dsd = (dd - uDR) / max(fwidth(dd), 1e-4);   // disc: a round patch
        float inR = max((1.0 - smoothstep(-1.0, 1.0, bsd)) * uBand, (1.0 - smoothstep(-1.0, 1.0, dsd)) * uDisc);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.6, 0.0), 0.62 * inR);
        float eR = max((1.0 - smoothstep(0.8, 2.2, abs(bsd))) * uBand, (1.0 - smoothstep(0.8, 2.2, abs(dsd))) * uDisc);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.17, 0.0), 0.9 * eR);
        float wd = max(fwidth(vDens), 1e-4);
        float dl = abs(fract(vDens - 0.5) - 0.5) / wd;
        float line = (1.0 - smoothstep(0.9, 2.2, dl)) * step(0.5, vDens) * uContour;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.70, 0.0), 0.95 * line);`);
    };
    const surf = new THREE.Mesh(geo, mat);
    // the cut face along the espresso-latte edge (the density is positive there)
    const wp = [], wi = [];
    for (let i = 0; i <= n; i++) { const t = [i / n, 1 - i / n, 0], [x, z] = xz(t); wp.push(x, 0, z, x, f(t) * hU, z); }
    for (let i = 0; i < n; i++) wi.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    const wgeo = new THREE.BufferGeometry(); wgeo.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wgeo.setIndex(wi); wgeo.computeVertexNormals();
    const wall = new THREE.Mesh(wgeo, new THREE.MeshStandardMaterial({ color: 0x5f86b3, roughness: 0.9, side: THREE.DoubleSide }));
    const ridgeGeo = (fn) => { const pts = []; for (let i = 0; i <= 64; i++) { const t = [i / 64, 1 - i / 64, 0], [x, z] = xz(t); pts.push(new THREE.Vector3(x, fn(t) * hU + 0.003, z)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 128, 0.008, 8, false); };
    const ridge = new THREE.Mesh(ridgeGeo(f), new THREE.MeshStandardMaterial({ color: 0x00274c, roughness: 0.6 }));
    const lift = new THREE.Group(); lift.add(surf, wall, ridge); scene.add(lift);

    // ========== a region and its column: curtains from the floor up to the surface; a flat sheet ==========
    const fromXZ = (x, z) => { const q = (z + 1.1547) / 1.73205; return [(q - x) / 2, (q + x) / 2, 1 - q]; };
    const curtainGeo = (ths) => {
      const p = [], ix = [];
      ths.forEach((t) => { const [x, z] = xz(t); p.push(x, 0.003, z, x, f(t) * hU, z); });
      for (let i = 0; i < ths.length - 1; i++) ix.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
    };
    const veil = () => new THREE.MeshBasicMaterial({ color: 0xffcb05, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const bandTh = [];
    for (let i = 0; i <= 64; i++) bandTh.push(BD.from.map((v, k) => v + (BD.to[k] - v) * (i / 64)));
    const bandC = new THREE.Mesh(curtainGeo(bandTh), veil()); bandC.visible = false; lift.add(bandC);
    const pc = xz(cfg.patch || [0.4, 0.4, 0.2]); uDC.value.set(pc[0], pc[1]);
    const discC = new THREE.Mesh(new THREE.BufferGeometry(), veil()); discC.visible = false; lift.add(discC);
    let lastR = -1;
    const discTo = (r) => {
      const ths = []; for (let i = 0; i <= 72; i++) { const a = (2 * Math.PI * i) / 72; ths.push(fromXZ(pc[0] + r * Math.cos(a), pc[1] + r * Math.sin(a))); }
      discC.geometry.dispose(); discC.geometry = curtainGeo(ths); lastR = r;
    };
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const sheetEdge = new THREE.LineBasicMaterial({ color: 0x00274c, transparent: true, opacity: 0 });
    const sheet = new THREE.Group();
    {
      const shp = new THREE.Shape([new THREE.Vector2(E[0], E[1]), new THREE.Vector2(L[0], L[1]), new THREE.Vector2(T[0], T[1])]);
      const sm = new THREE.Mesh(new THREE.ShapeGeometry(shp), sheetMat); sm.rotation.x = Math.PI / 2; sheet.add(sm);
      const eg = new THREE.BufferGeometry().setFromPoints([E, L, T, E].map((v) => new THREE.Vector3(v[0], 0, v[1])));
      sheet.add(new THREE.Line(eg, sheetEdge));
      sheet.position.y = (cfg.flat || 2) * hU; sheet.visible = false; lift.add(sheet);
    }
    // columns over the pieces of an m-grid: a piece's column has the piece's average density as its height,
    // so its volume is exactly the chance that the habit lies in that piece
    const QW = [0.225, 0.132394152788506, 0.132394152788506, 0.132394152788506, 0.125939180544827, 0.125939180544827, 0.125939180544827];
    const QA = 0.059715871789770, QB = 0.470142064105115, QC = 0.797426985353087, QD = 0.101286507323456;
    const QL = [[1 / 3, 1 / 3, 1 / 3], [QA, QB, QB], [QB, QA, QB], [QB, QB, QA], [QC, QD, QD], [QD, QC, QD], [QD, QD, QC]];
    const tileSets = {};
    (cfg.tiles || []).forEach((m) => {
      const g = new THREE.Group(), mats = [], lines = new THREE.LineBasicMaterial({ color: 0x00274c, transparent: true, opacity: 0 }), info = [];
      const cell = (ijs) => {
        const V3 = ijs.map(([i, j]) => [i / m, j / m, 1 - (i + j) / m]);
        let mean = 0;
        QL.forEach((l, q) => { mean += QW[q] * f(V3[0].map((x, k) => l[0] * x + l[1] * V3[1][k] + l[2] * V3[2][k])); });
        const h = mean, area = 0.5 / (m * m), cen = V3[0].map((x, k) => (x + V3[1][k] + V3[2][k]) / 3), [cx, cz] = xz(cen);
        const pts = V3.map((t) => { const [x, z] = xz(t); return new THREE.Vector2(cx + (x - cx) * 0.92, cz + (z - cz) * 0.92); });
        const pg = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: Math.max(h * hU, 0.003), bevelEnabled: false });
        const c = ramp(Math.min(1, h / fmax));
        const mt = new THREE.MeshStandardMaterial({ color: new THREE.Color(c[0], c[1], c[2]).convertSRGBToLinear(), roughness: 0.9, flatShading: true, transparent: true, opacity: 0 });
        const mesh = new THREE.Mesh(pg, mt); mesh.rotation.x = Math.PI / 2; mesh.position.y = Math.max(h * hU, 0.003);
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(pg), lines));
        g.add(mesh); mats.push(mt); info.push({ P: h * area, h, cen });
      };
      for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) {
        cell([[i, j], [i + 1, j], [i, j + 1]]);
        if (i + j < m - 1) cell([[i + 1, j], [i, j + 1], [i + 1, j + 1]]);
      }
      g.visible = false; scene.add(g); tileSets[m] = { g, mats, lines, info };
    });
    const liftMats = [mat, wall.material, ridge.material];

    // ========== the chart: base plate, back wall with height gridlines ==========
    const plateMat = faded(new THREE.MeshStandardMaterial({ color: 0xe9eef4, roughness: 1 }), 1, 'box');
    const m = 0.2, outline = [], ccw = [E, T, L];             // the triangle grown by a margin m, with round corners
    ccw.forEach((v, i) => {
      const a = ccw[(i + 2) % 3], b = ccw[(i + 1) % 3];
      const na = Math.atan2(-(v[0] - a[0]), v[1] - a[1]), nb0 = Math.atan2(-(b[0] - v[0]), b[1] - v[1]);
      const nb = nb0 < na ? nb0 + 2 * Math.PI : nb0;
      for (let s = 0; s <= 10; s++) { const q = na + ((nb - na) * s) / 10; outline.push(new THREE.Vector2(v[0] + m * Math.cos(q), v[1] + m * Math.sin(q))); }
    });
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 0.05, bevelEnabled: false }), plateMat);
    plate.rotation.x = Math.PI / 2; plate.position.y = -0.008; scene.add(plate);   // rotated: shape (x, y) becomes floor (x, z), extruded downward
    const ZP = E[1] + 0.006, YT = (Math.floor(fmax) + 0.5) * hU;
    const box = new THREE.Group();
    const strip = (w, h, x, y, z, mtl) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mtl); s.position.set(x, y, z); box.add(s); return s; };
    strip(2, YT, 0, YT / 2, ZP, faded(new THREE.MeshBasicMaterial({ color: 0xf2f5f9, side: THREE.DoubleSide }), 1, 'box'));
    const gMajor = faded(new THREE.MeshBasicMaterial({ color: 0xa9b9cb, side: THREE.DoubleSide }), 1, 'box');
    const gMinor = faded(new THREE.MeshBasicMaterial({ color: 0xd3dce7, side: THREE.DoubleSide }), 1, 'box');
    for (let d = 1; d <= Math.floor(fmax); d++) strip(2, 0.0065, 0, d * hU, ZP - 0.002, d % 2 ? gMinor : gMajor);
    strip(2, 0.006, 0, YT, ZP - 0.002, gMajor);             // top edge and the far (latte) edge of the wall
    strip(0.006, YT, L[0], YT / 2, ZP - 0.002, gMajor);
    scene.add(box);

    // ========== the floor: the simplex, its grid, its edges ==========
    const tri = new THREE.Shape([new THREE.Vector2(E[0], E[1]), new THREE.Vector2(L[0], L[1]), new THREE.Vector2(T[0], T[1])]);
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.02, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xdbe3ed, roughness: 1 }));
    slab.rotation.x = Math.PI / 2; slab.position.y = -0.001; scene.add(slab);
    const gl = [];
    for (let k = 1; k < 10; k++) {
      const a = k / 10;
      [[[a, 1 - a, 0], [a, 0, 1 - a]], [[1 - a, a, 0], [0, a, 1 - a]], [[1 - a, 0, a], [0, 1 - a, a]]].forEach(([p, q]) => {
        const [x1, z1] = xz(p), [x2, z2] = xz(q); gl.push(x1, 0.002, z1, x2, 0.002, z2);
      });
    }
    const ggeo = new THREE.BufferGeometry(); ggeo.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
    scene.add(new THREE.LineSegments(ggeo, new THREE.LineBasicMaterial({ color: 0x9fb2c6 })));
    const sc2 = document.createElement('canvas'); sc2.width = sc2.height = 256;
    const g2 = sc2.getContext('2d'), rg = g2.createRadialGradient(128, 128, 30, 128, 128, 128);
    rg.addColorStop(0, 'rgba(0,39,76,0.10)'); rg.addColorStop(1, 'rgba(0,39,76,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 256, 256);
    const shMat = faded(new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc2), depthWrite: false }), 1, 'box');
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.1), shMat);
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -0.07, -0.05); scene.add(shadow);
    const ink = new THREE.MeshStandardMaterial({ color: 0x00274c, roughness: 0.6 });
    const bar = (a, b, r, mtl) => {                          // a thin cylinder from a to b
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), len = va.distanceTo(vb);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mtl);
      c.position.copy(va).add(vb).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      return c;
    };
    [[E, L], [L, T], [T, E]].forEach(([a, b]) => scene.add(bar([a[0], 0.004, a[1]], [b[0], 0.004, b[1]], 0.01, ink)));

    // ========== the height axis, on the espresso edge of the back wall ==========
    const AX = [E[0], ZP - 0.004];
    const axis = new THREE.Group(), axMat = faded(new THREE.MeshStandardMaterial({ color: 0x00274c, roughness: 0.6 }), 1, 'axis');
    axis.add(bar([AX[0], 0, AX[1]], [AX[0], YT, AX[1]], 0.007, axMat));
    for (let d = 0; d <= fmax; d += 2) axis.add(bar([AX[0] - 0.045, d * hU, AX[1]], [AX[0], d * hU, AX[1]], 0.006, axMat));
    scene.add(axis);

    // ========== pins, the centre marker and the old centre ==========
    const pins = (cfg.pins || []).map((p) => {
      const g = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: 0x00274c, roughness: 0.45, transparent: true });
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), mm);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, p.lead, 8), mm);
      stick.position.y = p.lead / 2; g.add(ball, stick); scene.add(g);
      return { ...p, g, ball, m: mm };
    });
    const BEAM = cfg.beam || 0.42;
    const marker = (color, r) => {                          // a ball on the surface and a stick above it
      const mm = new THREE.MeshStandardMaterial({ color, roughness: 0.4, transparent: true, opacity: 0 });
      const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mm);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, BEAM, 10), mm);
      stick.position.y = BEAM / 2; g.add(ball, stick); scene.add(g); return { g, mm };
    };
    const beam = marker(0xffcb05, 0.058), ghost = marker(0x7d91a8, 0.05);
    // the surface can morph from f to cfg.f2 (state 'post' from 0 to 1)
    const fNow = (t, mm) => (cfg.f2 && mm > 0 ? (1 - mm) * f(t) + mm * cfg.f2(t) : f(t));
    let lastM = 0;
    function reshape(mm) {
      const P = geo.attributes.position, D = geo.attributes.dens, Cc = geo.attributes.color;
      for (let i = 0; i < TH.length; i++) {
        const d = fNow(TH[i], mm), c = ramp(d / fmax), k = new THREE.Color(c[0], c[1], c[2]).convertSRGBToLinear();
        P.setY(i, d * hU); D.setX(i, d); Cc.setXYZ(i, k.r, k.g, k.b);
      }
      P.needsUpdate = D.needsUpdate = Cc.needsUpdate = true; geo.computeVertexNormals();
      const W2 = wgeo.attributes.position;
      for (let i = 0; i <= n; i++) W2.setY(2 * i + 1, fNow([i / n, 1 - i / n, 0], mm) * hU);
      W2.needsUpdate = true; wgeo.computeVertexNormals();
      ridge.geometry.dispose(); ridge.geometry = ridgeGeo((t) => fNow(t, mm));
      lastM = mm;
    }
    const maize = new THREE.Color(0xffcb05), navy = new THREE.Color(0x00274c);

    const v3 = new THREE.Vector3();
    const toSlide = (x, y, z) => { v3.set(x, y, z).project(camera); return [cfg.left + ((v3.x + 1) / 2) * W, cfg.top + ((1 - v3.y) / 2) * H]; };
    const place = (el, p, side) => {
      if (!el) return;
      const w = el.offsetWidth, h = el.offsetHeight;
      el.style.left = `${side === 'c' ? p[0] - w / 2 : side === 'l' ? p[0] - w - 10 : p[0] + 10}px`;
      el.style.top = `${side === 'c' ? p[1] - h - 6 : p[1] - h / 2}px`;
    };

    function draw(s) {
      last = s;
      const pa = (s.pitch * Math.PI) / 180, ya = (s.yaw * Math.PI) / 180;
      const tgt = new THREE.Vector3(s.tx, s.ty, s.tz);
      camera.position.set(tgt.x + s.dist * Math.cos(pa) * Math.sin(ya), tgt.y + s.dist * Math.sin(pa), tgt.z + s.dist * Math.cos(pa) * Math.cos(ya));
      camera.up.set(-Math.sin(pa) * Math.sin(ya), Math.cos(pa), -Math.sin(pa) * Math.cos(ya));
      camera.lookAt(tgt); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      if (cfg.f2 && Math.abs((s.post || 0) - lastM) > 1e-6) reshape(s.post || 0);
      const post = s.post || 0, bx = s.box === undefined ? 1 : s.box;
      uLik.value = s.lik || 0;
      lift.scale.y = Math.max(s.g, 1e-4);
      uContour.value = s.contour; uTea.value = s.tea || 0; uGain.value = Math.sqrt(Math.min(1, Math.max(0, s.g)));
      const band = s.band || 0, disc = s.disc || 0, dr = s.dr === undefined ? 0.14 : s.dr, fl = s.flat || 0;
      uBand.value = band; bandC.visible = band > 0.01; bandC.material.opacity = 0.42 * band;
      uDisc.value = disc; uDR.value = dr; discC.visible = disc > 0.01 && dr > 0.02; discC.material.opacity = 0.5 * disc;
      if (discC.visible && Math.abs(dr - lastR) > 1e-4) discTo(dr);
      sheet.visible = fl > 0.01; sheetMat.opacity = 0.62 * fl; sheetEdge.opacity = 0.8 * fl;
      const sf = s.surf === undefined ? 1 : s.surf;
      lift.visible = sf > 0.01;
      liftMats.forEach((mm) => { const tr = sf < 0.999; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = sf; mm.depthWrite = !tr; });
      Object.keys(tileSets).forEach((m) => {
        const a = s['t' + m] || 0, T = tileSets[m];
        T.g.visible = a > 0.01; T.mats.forEach((mm) => { mm.opacity = a; mm.depthWrite = a > 0.99; }); T.lines.opacity = 0.45 * a;
      });
      fade.forEach(([mtl, base, by]) => { mtl.opacity = base * (by === 'box' ? bx : s.axis); });
      box.visible = plate.visible = shadow.visible = bx > 0.01;
      axis.visible = s.axis > 0.01;
      pins.forEach((p, i) => {
        const a = s['p' + i] || 0, [x, z] = xz(p.th), y = fNow(p.th, post) * hU * s.g;
        p.g.position.set(x, y, z); p.g.visible = a > 0.01; p.m.opacity = a;
        const hot = p.centre ? s.cen : 0;
        p.m.color.copy(navy).lerp(maize, hot); p.ball.scale.setScalar((1 + 0.6 * hot) * (s['w' + i] || 1));
        place(p.el, toSlide(x, y + p.lead, z), p.side);
      });
      const cm = s.cmove || 0, c0 = cfg.centre, c1 = cfg.centre2 || c0;
      const cNow = c0.map((v, k) => v + (c1[k] - v) * cm), [bxx, bzz] = xz(cNow), [gx, gz] = xz(c0);
      beam.g.position.set(bxx, fNow(cNow, post) * hU * s.g, bzz); beam.mm.opacity = s.cen || 0; beam.g.visible = (s.cen || 0) > 0.01;
      ghost.g.position.set(gx, fNow(c0, post) * hU * s.g, gz); ghost.mm.opacity = 0.75 * (s.ghost || 0); ghost.g.visible = (s.ghost || 0) > 0.01;
      (cfg.tokens || []).forEach((tk, i) => {                 // the drink tokens sit on the plate, just outside their corners
        const c = [E, L, T][i], q = toSlide(c[0] * 1.094, 0, c[1] * 1.094);
        tk.style.left = `${q[0] - 17}px`; tk.style.top = `${q[1] - 17}px`;
      });
      (cfg.ticks || []).forEach((el, k) => {                // 0 is the floor itself, under the espresso token
        const q = toSlide(AX[0] - 0.05, 2 * k * hU, AX[1]); el.style.left = `${q[0] + 8}px`; el.style.top = `${q[1] - el.offsetHeight / 2}px`; el.style.visibility = k ? '' : 'hidden';
      });
      if (cfg.axisTitle) place(cfg.axisTitle, toSlide(AX[0], YT + 0.04, AX[1]), 'c');
      (cfg.anchors || []).forEach((a) => { const [x, z] = xz(a.th); place(a.el, toSlide(x, (a.y !== undefined ? a.y : fNow(a.th, post)) * hU * s.g + (a.up || 0), z), a.side || 'c'); });
      renderer.render(scene, camera);
    }
    let last = null;                                         // redraw if the browser drops and restores the graphics context
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { if (last) draw(last); });
    // the camera that lands the floor exactly on the slide's flat triangle (side 2 = cfg.px pixels)
    const sc = cfg.px / 2, half = H / 2 / sc, dist = half / Math.tan((((cfg.fov || 30) / 2) * Math.PI) / 180);
    const top = { pitch: 90, yaw: 0, dist, tx: (cfg.left + W / 2 - cfg.cx) / sc, ty: 0, tz: (cfg.top + H / 2 - cfg.cy) / sc };
    return { draw, top, tiles: tileSets };
  };
})();
