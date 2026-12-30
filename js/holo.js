/* About page: a two-storey landed house drawn in fine lines on the page itself. Plain WebGL, no library.
   It draws itself from the piles up, then opens a little and shows one part at a time with a line about how the work is done. */
(() => {
  const box = document.querySelector('.holo'); if (!box) return;
  const cv = box.querySelector('canvas'), notes = [...box.querySelectorAll('.holo-notes li')];
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) { box.classList.add('holo--off'); return; }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---- the house, put together from things Just Build has built: an oval courtyard with a tree through the roof, a curved roof,
     three round windows and a bare concrete wall. Layers: 0 foundation, 1 ground floor, 2 upper floor, 3 roof, 4 courtyard and rooms, 5 to 7 floor lines */
  const lines = [], faces = [], panes = [], dots = [];
  const L = (a, b, l, w = 1, c = 0) => { lines.push([a, b, l, w, c]); if (l < 5) { const n = Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 3.2)); for (let i = 0; i < n; i++) { const t = rnd(); dots.push([[0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t), l]); } } };
  const path = (p, l, w, c) => { for (let i = 1; i < p.length; i++) L(p[i - 1], p[i], l, w, c); };
  const loop = (p, l, w, c) => path([...p, p[0]], l, w, c);
  const F = (p, l, v = 1) => { for (let i = 2; i < p.length; i++) faces.push([[p[0], p[i - 1], p[i]], l, v]); };
  const glassy = (p, l) => { for (let i = 2; i < p.length; i++) panes.push([[p[0], p[i - 1], p[i]], l, 1.6]); };
  const cube = (x0, y0, z0, x1, y1, z1, l, w = 1, v = 1) => {
    const p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => L(p[a], p[b], l, w));
    if (v) [[4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].forEach(q => F(q.map(i => p[i]), l, v));
  };
  const TAU = Math.PI * 2, at = (y, p) => [p[0], y, p[1]];
  // soft rounded outline, evenly spaced points
  const soft = (cx, cz, A, C, n = 120, e = 4.6) => { const raw = Array.from({ length: 1441 }, (_, i) => { const a = i / 1440 * TAU, c = Math.cos(a), q = Math.sin(a); return [cx + A * Math.sign(c) * Math.abs(c) ** (2 / e), cz + C * Math.sign(q) * Math.abs(q) ** (2 / e)]; }); const d = [0]; for (let i = 1; i < raw.length; i++) d.push(d[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const o = []; let k = 0; for (let i = 0; i < n; i++) { const t = d[1440] * i / n; while (d[k + 1] < t) k++; o.push(raw[k]); } return o; };
  const OV = [-1.4, .5, 3.1, 2.05], oval = (p, g = 0) => { const a = Math.atan2((p[1] - OV[1]) / OV[3], (p[0] - OV[0]) / OV[2]); return [OV[0] + Math.cos(a) * (OV[2] + g), OV[1] + Math.sin(a) * (OV[3] + g)]; };
  // a floor or roof with the oval cut out of it; h gives the height at a point
  const plate = (o, h, th, l, hole = true, w = 1.3) => { const n = o.length, T = p => [p[0], h(p) + th, p[1]], U = p => [p[0], h(p), p[1]], c = [0, 0]; o.forEach(p => { c[0] += p[0] / n; c[1] += p[1] / n; });
    loop(o.map(T), l, w); loop(o.map(U), l, w * .8); const inn = hole ? o.map(p => oval(p)) : null; if (hole) { loop(inn.map(T), l, w); loop(inn.map(U), l, w * .8); }
    for (let i = 0; i < n; i++) { const a = o[i], b = o[(i + 1) % n]; F([U(a), U(b), T(b), T(a)], l, 1.2); if (hole) { const e = inn[i], f = inn[(i + 1) % n]; [T, U].forEach(q => { const m = p => q(p), h1 = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], h2 = [(b[0] + f[0]) / 2, (b[1] + f[1]) / 2]; F([m(a), m(b), m(h2), m(h1)], l, 1.2); F([m(h1), m(h2), m(f), m(e)], l, 1.2); }); F([U(e), U(f), T(f), T(e)], l, 1.2); } else F([T(c), T(a), T(b)], l, 1.2); } };
  const flat = y => () => y;
  // foundation: pads, stumps and beams
  const FX = [-7.5, -2.8, 2.2, 7.2], FZ = [-3.6, 0, 4]; FX.forEach(x => FZ.forEach(z => { cube(x - .65, -1.75, z - .65, x + .65, -1.4, z + .65, 0, .8, 1); cube(x - .22, -1.4, z - .22, x + .22, -.3, z + .22, 0, .8, .8); })); FX.forEach(x => cube(x - .13, -.62, FZ[0], x + .13, -.3, FZ[2], 0, .55, .8)); FZ.forEach(z => cube(FX[0], -.62, z - .13, FX[3], -.3, z + .13, 0, .55, .8));
  // ground floor: a wide plinth with two broad steps
  const G = .02, TOP = .3, UP = 3.75; plate(soft(.2, .4, 10.2, 5.6), flat(G), TOP - G, 1, false, 1.4); for (let x = -9; x <= 9; x += 1.5) L([x, TOP, -4.9], [x, TOP, 5.7], 1, .22); for (let z = -4.5; z <= 5.5; z += 1.5) L([-9.6, TOP, z], [10, TOP, z], 1, .22);
  cube(1.6, -.28, 5.9, 8.2, -.02, 7.3, 1, .9, 1); cube(1.6, -.28, 5.9, 8.2, -.14, 8, 1, .7, 1);
  // bare concrete wall running past the house, with board joints, tie holes and three round openings
  const WZ = 3.7, W0 = -10.6, W1 = -.2; [WZ - .16, WZ + .16].forEach(z => { loop([[W0, TOP - .3, z], [W1, TOP - .3, z], [W1, UP - .15, z], [W0, UP - .15, z]], 1, 1.3); for (let i = 1; i < 6; i++) L([W0 + (W1 - W0) * i / 6, TOP - .3, z], [W0 + (W1 - W0) * i / 6, UP - .15, z], 1, .3); L([W0, 2, z], [W1, 2, z], 1, .3); });
  [W0, W1].forEach(x => [0, UP - .15].forEach(y => L([x, y, WZ - .16], [x, y, WZ + .16], 1, 1))); F([[W0, 0, WZ + .16], [W1, 0, WZ + .16], [W1, UP - .15, WZ + .16], [W0, UP - .15, WZ + .16]], 1, 1); F([[W0, 0, WZ - .16], [W1, 0, WZ - .16], [W1, UP - .15, WZ - .16], [W0, UP - .15, WZ - .16]], 1, 1);
  const hoop = (x, y, z, R, l, w) => path(Array.from({ length: 41 }, (_, i) => [x + Math.cos(i / 40 * TAU) * R, y + Math.sin(i / 40 * TAU) * R, z]), l, w); for (let i = 0; i < 12; i++) [.95, 2.95].forEach(y => hoop(W0 + .45 + i * .866, y, WZ + .18, .045, 1, .5));
  [-8.9, -7.05, -5.2].forEach(x => { hoop(x, 2, WZ + .18, .62, 1, 1.3); hoop(x, 2, WZ + .19, .52, 1, .6); glassy(Array.from({ length: 24 }, (_, i) => [x + Math.cos(i / 24 * TAU) * .6, 2 + Math.sin(i / 24 * TAU) * .6, WZ + .19]), 1); });
  // glass all round the living room, slim round columns
  const wallLine = (a, b, y0, y1, n, l) => { const q = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t]; loop([q(0, y0), q(1, y0), q(1, y1), q(0, y1)], l, .9); for (let i = 1; i < n; i++) L(q(i / n, y0), q(i / n, y1), l, .5); glassy([q(0, y0), q(1, y0), q(1, y1), q(0, y1)], l); };
  wallLine([2.6, 3.3], [8.4, 3.3], TOP, UP, 5, 1); wallLine([8.4, 3.3], [8.4, -3.6], TOP, UP, 5, 1); wallLine([8.4, -3.6], [-8.4, -3.6], TOP, UP, 11, 1); wallLine([-8.4, -3.6], [-8.4, 3.4], TOP, UP, 5, 1);
  [[2.6, 4.7], [6, 4.7], [9.2, 4.7], [9.2, -4], [2.6, -4], [-3.2, -4], [-8.8, -4]].forEach(([x, z]) => { const c = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * TAU) * .13, z + Math.sin(i / 10 * TAU) * .13]); [TOP, UP].forEach(y => loop(c.map(p => at(y, p)), 1, .5)); c.forEach((p, i) => { if (i % 3 === 0) L(at(TOP, p), at(UP, p), 1, .7); F([at(TOP, p), at(TOP, c[(i + 1) % 10]), at(UP, c[(i + 1) % 10]), at(UP, p)], 1, 1); }); });
  // upper floor: one long soft-cornered volume that reaches out past the ground floor, timber slats and long windows
  const UO = soft(1.5, .35, 10.2, 5, 168), y0 = UP + .32, y1 = 6.75; plate(UO, flat(UP), .32, 2); const IN = soft(1.5, .35, 9.95, 4.75, 168);
  IN.forEach((p, i) => { const q = IN[(i + 1) % IN.length], glass = (p[1] > 4 && p[0] > 1 && p[0] < 9.4) || (p[1] < -3.6 && p[0] > -5.5 && p[0] < 5) || p[0] > 11.2; if (glass) { glassy([at(y0, p), at(y0, q), at(y1, q), at(y1, p)], 2); if (i % 5 === 0) L(at(y0, p), at(y1, p), 2, .75); if (i % 2 === 0) L(at(y0 + .95, p), at(y0 + .95, IN[(i + 2) % IN.length]), 2, .4); } else { F([at(y0, p), at(y0, q), at(y1, q), at(y1, p)], 2, 1); L(at(y0, p), at(y1, p), 2, .5); const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; L(at(y0, m), at(y1, m), 2, .32); } });
  loop(IN.map(p => at(y1, p)), 2, 1.1); loop(IN.map(p => at(y0, p)), 2, .8);
  { const c = Array.from({ length: 48 }, (_, i) => [OV[0] + Math.cos(i / 48 * TAU) * OV[2], OV[1] + Math.sin(i / 48 * TAU) * OV[3]]); c.forEach((p, i) => { const q = c[(i + 1) % 48]; glassy([at(y0, p), at(y0, q), at(y1, q), at(y1, p)], 2); if (i % 3 === 0) L(at(y0, p), at(y1, p), 2, .5); }); loop(c.map(p => at(y1, p)), 2, .8); }
  // roof: a thin wide sheet with a low curve, the same oval cut through, timber lines underneath
  const RH = p => 6.95 + 1.15 * (1 - ((p[0] - 1.6) / 11.4) ** 2), RO = soft(1.6, .4, 11.3, 5.95, 132); plate(RO, RH, .24, 3, true, 1.5);
  for (let i = -5; i <= 5; i++) { const z = .4 + i * 1.02, half = 11.3 * (1 - Math.min(1, Math.abs(i * 1.02 / 5.95)) ** 4.6) ** (1 / 4.6), pts = []; for (let k = 0; k <= 60; k++) { const x = 1.6 - half + 2 * half * k / 60, inside = ((x - OV[0]) / OV[2]) ** 2 + ((z - OV[1]) / OV[3]) ** 2 < 1; pts.push(inside ? null : [x, RH([x]) + .245, z]); } for (let k = 1; k < pts.length; k++) if (pts[k] && pts[k - 1]) L(pts[k - 1], pts[k], 3, .32); }
  // courtyard: the tree, a round planting bed, a curling stair, a long table and sofas
  const ringAt = (x, z, a, b, y, l, w) => loop(Array.from({ length: 40 }, (_, i) => [x + Math.cos(i / 40 * TAU) * a, y, z + Math.sin(i / 40 * TAU) * b]), l, w); ringAt(OV[0], OV[1], 2.3, 1.5, TOP + .01, 4, .9); ringAt(OV[0], OV[1], 2.3, 1.5, TOP + .32, 4, .9); for (let i = 0; i < 40; i++) { const p = k => [OV[0] + Math.cos(k / 40 * TAU) * 2.3, OV[1] + Math.sin(k / 40 * TAU) * 1.5]; F([at(TOP, p(i)), at(TOP, p(i + 1)), at(TOP + .32, p(i + 1)), at(TOP + .32, p(i))], 4, 1); }
  const leaf = (c, R, n) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, u = rnd() * 2 - 1, d = R * Math.cbrt(.25 + .75 * rnd()), q = Math.sqrt(1 - u * u); dots.push([[c[0] + d * q * Math.cos(a) * 1.2, c[1] + d * u * .72, c[2] + d * q * Math.sin(a) * 1.05], 4, 1]); } };
  const grow = (p, a, tilt, len, w, n) => { const e = [p[0] + Math.cos(a) * Math.sin(tilt) * len, p[1] + Math.cos(tilt) * len, p[2] + Math.sin(a) * Math.sin(tilt) * len], m = [(p[0] + e[0]) / 2 + (rnd() - .5) * .14, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2 + (rnd() - .5) * .14]; path([p, m, e], 4, w); if (n) for (let i = 0; i < 3; i++) grow(e, a + i * 2.1 + rnd(), Math.min(1.05, tilt * .5 + .32 + rnd() * .25), len * .5, w * .7, n - 1); else leaf(e, 1.2, 125); };
  grow([OV[0] - .3, TOP + .3, OV[1]], .4, .05, 6.7, 1.7, 2); grow([OV[0] + 1, TOP + .3, OV[1] + .35], .2, .16, 2.6, 1, 1);
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU * 1.05 + 2.4, b = a + .38, y = TOP + (UP - TOP) * (i + 1) / 17, c = [5.6, -1.7], p = (t, d) => [c[0] + Math.cos(t) * d, y, c[1] + Math.sin(t) * d]; loop([p(a, .18), p(a, 1.35), p(b, 1.35), p(b, .18)], 4, .75); F([p(a, .18), p(a, 1.35), p(b, 1.35), p(b, .18)], 4, 1.2); L(p(a, 1.35), [p(a, 1.35)[0], y + .9, p(a, 1.35)[2]], 4, .35); if (i) L([p(a, 1.35)[0], y + .9, p(a, 1.35)[2]], [p(a - .388, 1.35)[0], y + .9 - (UP - TOP) / 17, p(a - .388, 1.35)[2]], 4, .7); } L([5.6, TOP, -1.7], [5.6, UP, -1.7], 4, 1.2);
  cube(3.4, TOP + .68, .9, 6.6, TOP + .76, 2, 4, .8, 1); [[3.7, 1.45], [6.3, 1.45]].forEach(([x, z]) => cube(x - .06, TOP, z - .4, x + .06, TOP + .68, z + .4, 4, .5, 1)); for (let i = 0; i < 4; i++) [.45, 2.1].forEach(z => cube(3.6 + i * .76, TOP, z, 4 + i * .76, TOP + .45, z + .36, 4, .5, 1)); cube(-7.6, TOP, -2.9, -4.9, TOP + .42, -2, 4, .8, 1); cube(-7.6, TOP + .42, -2.9, -4.9, TOP + .8, -2.7, 4, .7, 1); cube(-7.6, TOP, -.6, -6.9, TOP + .42, 1.6, 4, .8, 1); ringAt(-5.5, .3, .7, .7, TOP + .36, 4, .8);
  // the ground: one circle with ticks, one slow arc, a faint grid
  const turn = (R, a, y) => [Math.cos(a) * R, y, Math.sin(a) * R], arcs = (R, l, y, parts, w, g) => { for (let k = 0; k < parts; k++) { const a0 = k / parts * TAU + g, a1 = (k + 1) / parts * TAU - g, n = Math.ceil(110 / parts); path(Array.from({ length: n + 1 }, (_, i) => turn(R, a0 + (a1 - a0) * i / n, y)), l, w); } };
  arcs(12.3, 5, -1.75, 1, .7, 0); for (let i = 0; i < 144; i++) { const a = i / 144 * TAU; L(turn(12.5, a, -1.75), turn(i % 12 ? 12.65 : 13, a, -1.75), 5, i % 12 ? .3 : .7); } arcs(13.4, 6, -1.75, 2, .8, 1.2);

  // centre the house over the circle so it turns evenly
  const mv = (p, l) => l < 5 ? [p[0] - 1.2, p[1], p[2]] : p;
  lines.forEach(o => { o[0] = mv(o[0], o[2]); o[1] = mv(o[1], o[2]); }); [...faces, ...panes].forEach(o => { o[0] = o[0].map(p => mv(p, o[1])); }); dots.forEach(o => { o[0] = mv(o[0], o[1]); });

  /* ---- shaders */
  const HEAD = 'precision highp float;uniform mat4 M;uniform float O[9];uniform float B[9];uniform float Q[9];uniform float T;uniform vec2 R;uniform float D;' +
    'vec3 put(vec3 p,int l){float c=cos(Q[l]),s=sin(Q[l]);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);p.y+=O[l];return p;}';
  const FRAG = 'precision highp float;uniform float T;uniform float S;uniform float A;';
  const make = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const buf = (prog, data, parts) => { const b = gl.createBuffer(), n = parts.reduce((a, x) => a + x[1], 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return { ...prog, b, n: data.length / n, on() { gl.useProgram(prog.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); parts.forEach(([name, k]) => { const at = gl.getAttribLocation(prog.p, name); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, k, gl.FLOAT, false, n * 4, o); } o += k * 4; }); } }; };
  let li, fa, gs, pt;
  const setup = () => {
    const ld = []; lines.forEach(([a, b, l, w, c]) => { const s = rnd(), len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); [[-1, 0], [1, 0], [-1, 1], [-1, 1], [1, 0], [1, 1]].forEach(([x, e]) => ld.push(...a, ...b, x, e, l, s, w, c, len)); });
    li = buf(make(HEAD + 'uniform float N[9];attribute vec3 a,b;attribute vec4 d;attribute vec3 e;varying float s,y,w,k,n;void main(){int l=int(d.z+.5);float g=clamp(B[l]*1.8-d.w*.8,0.,1.);vec3 p=put(a,l),r=put(mix(a,b,g),l);vec4 u=M*vec4(p,1.),v=M*vec4(r,1.);vec2 m=(v.xy/v.w-u.xy/u.w)*R;float q=length(m);m=q>.01?m/q:vec2(1.,0.);float h=2.2*D;vec4 o=d.y<.5?u:v;o.xy+=vec2(-m.y,m.x)*d.x*h/R*2.*o.w;o.z-=.004*o.w;gl_Position=o;s=d.x*h/D;w=e.x;y=mix(p,r,d.y).y;n=N[l];k=smoothstep(0.,.06,g)*clamp(1.9-o.w/58.,.4,1.);}',
      FRAG + 'varying float s,y,w,k,n;void main(){float t=.32+.3*min(w,1.5);float c=1.-smoothstep(t,t+.8,abs(s));float sc=exp(-pow((y-S)*1.4,2.));vec3 z=mix(vec3(.30,.24,.20),vec3(.20,.12,.08),n);z=mix(z,vec3(.36,.52,.49),sc*.7);float a=c*k*A*(.24+.46*min(w,1.3))*(.78+.6*n+sc*.3);a=min(a,1.);gl_FragColor=vec4(z*a,a);}'), ld, [['a', 3], ['b', 3], ['d', 4], ['e', 3]]);
    const skin = (list) => { const fd = []; list.forEach(([p, l, v]) => { const [a, b, c] = p, u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], q = Math.hypot(...n) || 1; p.forEach(x => fd.push(...x, l, v === 1.6 ? 1 : 0, Math.abs(n[1]) / q + .45 * Math.abs(n[2]) / q)); });
    return buf(make(HEAD + 'uniform float N[9];attribute vec3 a;attribute vec3 d;varying float v,k,b,n;void main(){int l=int(d.x+.5);gl_Position=M*vec4(put(a,l),1.);v=d.y;b=d.z;n=N[l];k=clamp(B[l]*2.4-1.2,0.,1.);}',
      FRAG + 'varying float v,k,b,n;void main(){if(k<.02)discard;vec3 z=mix(vec3(.86,.845,.805),vec3(.995,.995,.98),b);z=mix(z,vec3(.80,.865,.85),v*.75);z=mix(z,vec3(.735,.82,.80),n*.42);float a=k*A;gl_FragColor=vec4(z*a,a);}'), fd, [['a', 3], ['d', 3]]); };
    fa = skin(faces); gs = skin(panes);
    const pd = []; dots.forEach(([a, l, t]) => { const h = rnd() * 6.283, r = 6 + rnd() * 6; if (t || rnd() < .4) pd.push(...a, Math.cos(h) * r, -3 + rnd() * 14, Math.sin(h) * r, l, rnd(), t ? 1 : 0); });
    pt = buf(make(HEAD + 'attribute vec3 a,b;attribute vec3 d;varying float k,t;void main(){int l=int(d.x+.5);float g=clamp(B[l]*1.9-d.y*.9,0.,1.);float e=1.-pow(1.-g,3.);vec3 p=mix(b,a,e);float w=(1.-e)*1.6;p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz;p=put(p,l);t=d.z;k=mix(.42,d.z*.75,smoothstep(.7,1.,e))*smoothstep(0.,.2,B[l]);vec4 o=M*vec4(p,1.);gl_Position=o;gl_PointSize=(1.5+d.y*1.3+d.z*1.2)*D*40./o.w;}',
      FRAG + 'varying float k,t;void main(){float a=smoothstep(1.,.5,length(gl_PointCoord-.5)*2.)*k*A;gl_FragColor=vec4(mix(vec3(.36,.29,.25),vec3(.42,.57,.52),t)*a,a);}'), pd, [['a', 3], ['b', 3], ['d', 3]]);
  };
  setup();

  /* ---- camera and timing */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  let W = 0, H = 0, dpr = 1; const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const EACH = 5, START = 6.2;   // seconds each part is shown, and when that begins
  let clock = still ? 6 : 0, yaw = -.68, pitch = .21, vy = 0, ex = 0, px = 9, py = 9, tx = 0, ty = 0, drag = null, live = false, last = 0, shown = -1;
  const O = new Float32Array(9), B = new Float32Array(9), Q = new Float32Array(9), N = new Float32Array(9);
  const part = () => still ? -1 : clock < START ? 0 : Math.floor((clock - START) / EACH) % 5;
  const draw = () => {
    const now = part(); if (now !== shown) { shown = now; notes.forEach((n, i) => n.classList.toggle('is-on', i === now)); }
    for (let i = 0; i < 5; i++) { B[i] = ease((clock - .2 - i * .85) / 2.2); O[i] = [-.75, 0, .75, 1.6, .35][i] * ease(ex); } for (let i = 5; i < 9; i++) B[i] = ease(clock / 1.8);
    Q[5] = clock * .03; Q[6] = -clock * .07;
    const cy = Math.cos(yaw + tx), sy = Math.sin(yaw + tx), cp = Math.cos(pitch + ty), sp = Math.sin(pitch + ty), asp = W / H, dist = 47.5 * Math.max(1, 1.04 / asp), f = 1 / Math.tan(.29), n = 8, z = 120, mid = 3.7;
    const V = new Float32Array([cy, sy * sp, -sy * cp, 0, 0, cp, sp, 0, sy, -cy * sp, cy * cp, 0, 0, -mid * cp, -mid * sp - dist, 1]);
    const M = mul(new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]), V), S = -4 + (clock * 2.1) % 30;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
    const pass = (m, t, depth, write, A) => { m.on(); const u = m.u; if (depth) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); gl.depthMask(write); gl.uniformMatrix4fv(u.M, false, M); gl.uniform1fv(u.O, O); gl.uniform1fv(u.B, B); gl.uniform1fv(u.Q, Q); if (u.N) gl.uniform1fv(u.N, N); if (u.S) gl.uniform1f(u.S, still ? -99 : S); if (u.A) gl.uniform1f(u.A, A); if (u.R) gl.uniform2f(u.R, cv.width, cv.height); if (u.D) gl.uniform1f(u.D, dpr); gl.drawArrays(t, 0, m.n); };
    pass(fa, gl.TRIANGLES, true, true, .93); pass(li, gl.TRIANGLES, false, false, .13); pass(li, gl.TRIANGLES, true, false, 1); pass(gs, gl.TRIANGLES, true, false, .4); pass(pt, gl.POINTS, true, false, 1); gl.depthMask(true);
  };
  const tick = (now) => {
    if (!live) return; const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    ex += ((clock > START ? 1 : 0) - ex) * (1 - Math.exp(-dt * 1.6)); const on = clock > START ? part() : -1; for (let i = 0; i < 5; i++) N[i] += ((i === on ? 1 : 0) - N[i]) * (1 - Math.exp(-dt * 3.2));
    if (!drag) { yaw += dt * .1 * Math.sin(clock * .2) + vy; vy *= Math.exp(-dt * 3); } tx += ((Math.abs(px) < 2 ? px * .12 : 0) - tx) * .05; ty += ((Math.abs(py) < 2 ? -py * .06 : 0) - ty) * .05;
    draw(); requestAnimationFrame(tick);
  };
  size(); draw(); new ResizeObserver(() => { size(); draw(); }).observe(box);
  if (!still) new IntersectionObserver(([e]) => { if (e.isIntersecting && !live) { live = true; last = performance.now(); requestAnimationFrame(tick); } else if (!e.isIntersecting) live = false; }, { threshold: .12 }).observe(box);
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = 1 - (e.clientY - r.top) / r.height * 2; if (drag) { const d = (e.clientX - drag[0]) * .008; yaw += d; vy = d * .5; pitch = Math.min(1.1, Math.max(.02, pitch + (e.clientY - drag[1]) * .004)); drag = [e.clientX, e.clientY]; if (still) draw(); } });
  cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, (e) => { drag = null; if (n !== 'pointerup' || e.pointerType === 'touch') px = py = 9; }));
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); live = false; }); cv.addEventListener('webglcontextrestored', () => { setup(); draw(); });
})();
