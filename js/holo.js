/* About page: a landed house drawn as a hologram. Plain WebGL, no library.
   It builds itself from the piles up, comes apart floor by floor, and turns when dragged. */
(() => {
  const box = document.querySelector('.holo'); if (!box) return;
  const cv = box.querySelector('canvas'), btn = box.querySelector('.holo-btn'), svg = box.querySelector('svg');
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) { box.classList.add('holo--off'); return; }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---- the house. Layers: 0 foundation, 1 ground floor, 2 second floor, 3 third floor, 4 roof, 5 to 7 rings, 8 beam */
  const lines = [], faces = [], dots = [];
  const L = (a, b, l, w = 1, c = 0) => { lines.push([a, b, l, w, c]); if (l < 5) { const n = Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 3.2)); for (let i = 0; i < n; i++) { const t = rnd(); dots.push([[0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t), l]); } } };
  const path = (p, l, w, c) => { for (let i = 1; i < p.length; i++) L(p[i - 1], p[i], l, w, c); };
  const loop = (p, l, w, c) => path([...p, p[0]], l, w, c);
  const F = (p, l, v = 1) => { for (let i = 2; i < p.length; i++) faces.push([[p[0], p[i - 1], p[i]], l, v]); };
  const cube = (x0, y0, z0, x1, y1, z1, l, w = 1, v = 1) => {
    const p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => L(p[a], p[b], l, w));
    if (v) [[4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].forEach(q => F(q.map(i => p[i]), l, v));
  };
  const X = [-4, 0, 4], Z = [-5.5, -1.8, 1.8, 5.5];
  // piles and ground beams
  X.forEach(x => Z.forEach(z => { cube(x - .22, -2.6, z - .22, x + .22, -.5, z + .22, 0, .7, .6); cube(x - .55, -.5, z - .55, x + .55, -.1, z + .55, 0, .8, 1); }));
  X.forEach(x => L([x, -.3, Z[0]], [x, -.3, Z[3]], 0, .7)); Z.forEach(z => L([X[0], -.3, z], [X[2], -.3, z], 0, .7));
  const slab = (y, l, z1 = 5.5, z0 = -5.5) => { cube(-4.2, y, z0 - .2, 4.2, y + .28, z1 + .2, l, 1.25, 1.5); for (let x = -3; x <= 3; x += 1) L([x, y + .28, z0], [x, y + .28, z1], l, .3); };
  const cols = (y0, y1, l, zs) => X.forEach(x => zs.forEach(z => cube(x - .16, y0, z - .16, x + .16, y1, z + .16, l, .8, .8)));
  // a window or door: frame, bars and a pane, on a wall facing z or x
  const pane = (s, k, u0, u1, y0, y1, n, l, v = 1.6) => { const q = (u, y) => s === 'z' ? [u, y, k] : [k, y, u]; loop([q(u0, y0), q(u1, y0), q(u1, y1), q(u0, y1)], l, 1.1); for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; L(q(u, y0), q(u, y1), l, .6); } F([q(u0, y0), q(u1, y0), q(u1, y1), q(u0, y1)], l, v); };
  const ring = (c, r, l, w, col, n = 40, f = (a) => [c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r]) => { const p = []; for (let i = 0; i <= n; i++) p.push(f(i / n * Math.PI * 2)); path(p, l, w, col); };
  const stair = (y0, h, l) => { const n = 9, x0 = -3.6, x1 = -2.5; for (let i = 0; i < n; i++) { const a = y0 + h * i / n, b = y0 + h * (i + 1) / n, z = -1.4 + i * .36; [x0, x1].forEach(x => path([[x, a, z], [x, b, z], [x, b, z + .36]], l, .9, 1)); L([x0, b, z], [x1, b, z], l, .9, 1); L([x0, b, z + .36], [x1, b, z + .36], l, .6, 1); F([[x0, b, z], [x1, b, z], [x1, b, z + .36], [x0, b, z + .36]], l, 2); } };
  // ground floor: carport in front, glass doors behind, boundary wall and gate
  slab(0, 1); cols(.28, 3.2, 1, Z); stair(.28, 2.95, 1); pane('z', 1.8, -2.2, 3.8, .3, 2.9, 6, 1); pane('x', 4, -5.2, -2.1, .9, 2.6, 3, 1); pane('z', -5.5, -3.4, 3.4, .9, 2.7, 5, 1);
  loop([[-4.2, .28, -5.6], [-4.2, 3.2, -5.6], [-4.2, 3.2, 1.8], [-4.2, .28, 1.8]], 1, .9); F([[-4.2, .28, -5.6], [-4.2, 3.2, -5.6], [-4.2, 3.2, 1.8], [-4.2, .28, 1.8]], 1, .9);
  cube(-5.4, 0, 8.2, -.6, 1.7, 8.4, 1, .9, 1); cube(3.4, 0, 8.2, 5.4, 1.7, 8.4, 1, .9, 1); for (let i = 0; i <= 14; i++) L([-.4 + i * .26, .1, 8.3], [-.4 + i * .26, 1.6, 8.3], 1, .5, 1); L([-.6, 1.6, 8.3], [3.4, 1.6, 8.3], 1, .9, 1); L([-.6, .1, 8.3], [3.4, .1, 8.3], 1, .9, 1);
  loop([[-5.5, 0, -7], [5.5, 0, -7], [5.5, 0, 8.3], [-5.5, 0, 8.3]], 1, .7);
  // a tree by the gate
  path([[-4.6, 0, 6.8], [-4.55, 1.4, 6.8], [-4.7, 2.6, 6.7]], 1, 1); path([[-4.55, 1.4, 6.8], [-4.1, 2.5, 6.9]], 1, .8); for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, u = rnd() * 2 - 1, r = 1.35 * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u); dots.push([[-4.5 + r * s * Math.cos(a), 3.4 + r * u * .85, 6.8 + r * s * Math.sin(a)], 1]); }
  // second floor: balcony in front, three round windows down the side
  slab(3.2, 2, 6.9); cols(3.48, 6.4, 2, Z); stair(3.48, 2.95, 2); pane('z', 5.5, -3.8, 3.8, 3.5, 6.1, 6, 2); pane('z', -5.5, -3.4, 3.4, 4.2, 5.9, 5, 2);
  loop([[-4.2, 3.48, -5.6], [-4.2, 6.4, -5.6], [-4.2, 6.4, 5.6], [-4.2, 3.48, 5.6]], 2, .9); F([[-4.2, 3.48, -5.6], [-4.2, 6.4, -5.6], [-4.2, 6.4, 5.6], [-4.2, 3.48, 5.6]], 2, .9);
  loop([[4.2, 3.48, -5.6], [4.2, 6.4, -5.6], [4.2, 6.4, 5.6], [4.2, 3.48, 5.6]], 2, .9); F([[4.2, 3.48, -5.6], [4.2, 6.4, -5.6], [4.2, 6.4, 5.6], [4.2, 3.48, 5.6]], 2, .9);
  [-2.6, 0, 2.6].forEach(z => { ring([4.2, 5, z], .72, 2, 1.3, 1); ring([4.2, 5, z], .56, 2, .7, 1); });
  L([-4.2, 4.5, 7.1], [4.2, 4.5, 7.1], 2, 1.2); [-4.2, 4.2].forEach(x => L([x, 4.5, 5.6], [x, 4.5, 7.1], 2, 1)); for (let i = 0; i <= 28; i++) L([-4.2 + i * .3, 3.48, 7.1], [-4.2 + i * .3, 4.5, 7.1], 2, .4);
  // third floor, set back, with a long window
  slab(6.4, 3); cols(6.68, 9.3, 3, [-5.5, -1.8, 3.2]); pane('z', 3.4, -3.8, 3.8, 6.9, 9, 7, 3); pane('x', 4, -5.1, -2.2, 7.4, 8.9, 4, 3); pane('x', 4, -1.4, 2.8, 7.4, 8.9, 5, 3); pane('x', -4, -5.1, 2.8, 7.4, 8.9, 8, 3); pane('z', -5.5, -3.4, 3.4, 7.3, 8.9, 5, 3);
  L([-4.2, 7.5, 5.7], [4.2, 7.5, 5.7], 3, 1.1); for (let i = 0; i <= 20; i++) L([-4.2 + i * .42, 6.68, 5.7], [-4.2 + i * .42, 7.5, 5.7], 3, .4);
  // curved roof on ribs
  const arc = (z, dy = 0) => Array.from({ length: 21 }, (_, i) => { const u = i / 20 * 2 - 1; return [u * 4.7, 9.35 + dy + 1.55 * (1 - u * u), z]; });
  for (let i = 0; i <= 12; i++) path(arc(-6 + i * .86), 4, i % 12 ? .65 : 1.5); path(arc(-6, .28), 4, 1.2); path(arc(4.32, .28), 4, 1.4);
  for (let i = 0; i <= 20; i += 2) { const a = arc(-6, .28)[i]; L(a, [a[0], a[1], 4.32], 4, i % 20 ? .6 : 1.3); }
  for (let i = 0; i < 20; i++) { const a = arc(-6, .28), b = arc(4.32, .28); F([a[i], a[i + 1], b[i + 1], b[i]], 4, 1.4); } [-4.7, 4.7].forEach(x => L([x, 9.35, -6], [x, 9.35, 4.32], 4, 1.1));
  // rings on the floor and one tilted ring around the house
  const turn = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
  const arcs = (r, l, y, parts, w, c, g = .12) => { for (let k = 0; k < parts; k++) { const a0 = k / parts * 6.2832 + g, a1 = (k + 1) / parts * 6.2832 - g, n = Math.ceil(60 / parts); path(Array.from({ length: n + 1 }, (_, i) => turn(r, a0 + (a1 - a0) * i / n, y)), l, w, c); } };
  arcs(10.4, 5, -3, 3, 1.5, 0, .16); arcs(9.8, 5, -3, 12, .6, 0, .05); for (let i = 0; i < 120; i++) { const a = i / 120 * 6.2832; L(turn(10.8, a, -3), turn(i % 10 ? 11.05 : 11.5, a, -3), 5, i % 10 ? .5 : 1.1); }
  arcs(12.4, 6, -3, 4, .9, 1, .5); arcs(12.8, 6, -3, 2, 2.2, 0, 1.1); arcs(7.4, 6, -3, 24, .8, 0, .07);
  arcs(13.6, 7, 0, 5, .7, 0, .22); arcs(13.95, 7, 0, 2, 1.6, 1, 1.35);
  for (let i = -6; i <= 6; i++) { const s = Math.sqrt(49 - i * i) || 0; L([i, -3, -s], [i, -3, s], 8, .28); L([-s, -3, i], [s, -3, i], 8, .28); }
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, b = (i + 1) / 48 * 6.2832; faces.push([[turn(2.2, a, -3), turn(2.2, b, -3), turn(9, b, 9)], 8, 1], [[turn(2.2, a, -3), turn(9, b, 9), turn(9, a, 9)], 8, 1]); }

  /* ---- shaders */
  const HEAD = 'precision highp float;uniform mat4 M;uniform float O[9];uniform float B[9];uniform float Q[9];uniform float T;uniform vec2 R;uniform float D;' +
    'vec3 put(vec3 p,int l){float c=cos(Q[l]),s=sin(Q[l]);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);if(l==7){float k=.34;p=vec3(p.x*cos(k)-p.y*sin(k),p.x*sin(k)+p.y*cos(k)+3.6,p.z);}p.y+=O[l];return p;}';
  const FRAG = 'precision highp float;uniform float T;uniform float S;uniform float A;';
  const make = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const buf = (prog, data, parts) => { const b = gl.createBuffer(), n = parts.reduce((a, x) => a + x[1], 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return { ...prog, b, n: data.length / n, on() { gl.useProgram(prog.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); parts.forEach(([name, k]) => { const at = gl.getAttribLocation(prog.p, name); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, k, gl.FLOAT, false, n * 4, o); } o += k * 4; }); } }; };
  let li, fa, pt;
  const setup = () => {
    const ld = []; lines.forEach(([a, b, l, w, c]) => { const s = rnd(), len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); [[-1, 0], [1, 0], [-1, 1], [-1, 1], [1, 0], [1, 1]].forEach(([x, e]) => ld.push(...a, ...b, x, e, l, s, w, c, len)); });
    li = buf(make(HEAD + 'attribute vec3 a,b;attribute vec4 d;attribute vec3 e;varying float s,y,c,w,k,t,q;void main(){int l=int(d.z+.5);float g=clamp(B[l]*1.8-d.w*.8,0.,1.);vec3 p=put(a,l),r=put(mix(a,b,g),l);vec4 u=M*vec4(p,1.),v=M*vec4(r,1.);vec2 m=(v.xy/v.w-u.xy/u.w)*R;float n=length(m);m=n>.01?m/n:vec2(1.,0.);float h=(5.+4.*e.x)*D;vec4 o=d.y<.5?u:v;vec2 f=vec2(-m.y,m.x)*d.x*h+m*(d.y*2.-1.)*D;o.xy+=f/R*2.*o.w;gl_Position=o;s=d.x*h/D;w=e.x;c=e.y;y=mix(p,r,d.y).y;k=g*clamp(1.55-o.w/62.,.25,1.);q=g<1.&&g>0.?1.:0.;t=d.y*e.z*.12-T*.32+d.w*9.;}',
      FRAG + 'varying float s,y,c,w,k,t,q;void main(){float x=abs(s);float core=smoothstep(.45+w*.55,.0,x-.25);float glow=exp(-x*.62)*.34*w;vec3 cy=vec3(.36,.83,1.),am=vec3(1.,.62,.26);vec3 z=mix(cy,am,c);float sc=exp(-pow((y-S)*2.2,2.));float pu=pow(max(0.,1.-abs(fract(t)-.5)*14.),2.)*step(.75,w);float i=(core*(.42+.4*w)+glow)*(1.+sc*2.1+pu*1.6+q*1.4);vec3 o=z*i+vec3(1.)*core*(sc*.5+pu*.5+w*.08+q*.5);gl_FragColor=vec4(o*k*A,0.);}'), ld, [['a', 3], ['b', 3], ['d', 4], ['e', 3]]);
    const fd = []; faces.forEach(([p, l, v]) => { const s = rnd(); p.forEach(a => fd.push(...a, l, v, s)); });
    fa = buf(make(HEAD + 'attribute vec3 a;attribute vec3 d;varying float y,v,k,b;void main(){int l=int(d.x+.5);vec3 p=put(a,l);gl_Position=M*vec4(p,1.);y=p.y;v=d.y;k=clamp(B[l]*2.4-1.2,0.,1.);b=d.x>7.5?1.:0.;}',
      FRAG + 'varying float y,v,k,b;void main(){float sc=exp(-pow((y-S)*2.2,2.));float st=.72+.28*sin(y*34.-T*3.);vec3 z=vec3(.16,.55,.86)*v*(.034*st+sc*.16);if(b>.5)z=vec3(.16,.6,.95)*.022*clamp(1.-(y+3.)/11.,0.,1.);gl_FragColor=vec4(z*k*A,0.);}'), fd, [['a', 3], ['d', 3]]);
    const pd = []; dots.forEach(([a, l]) => { const h = rnd() * 6.283, r = 7 + rnd() * 9; pd.push(...a, Math.cos(h) * r, -3 + rnd() * 16, Math.sin(h) * r, l, rnd()); });
    for (let i = 0; i < 260; i++) { const h = rnd() * 6.283, r = 3 + rnd() * 10; pd.push(Math.cos(h) * r, -3, Math.sin(h) * r, 0, 0, 0, 8, rnd()); }
    pt = buf(make(HEAD + 'uniform vec2 P;attribute vec3 a,b;attribute vec2 d;varying float k,y;void main(){int l=int(d.x+.5);vec3 p;float g=clamp(B[l]*1.9-d.y*.9,0.,1.);if(l==8){p=a;p.y+=mod(T*(.35+d.y*.6)+d.y*40.,15.);k=.5*(1.-(p.y+3.)/15.);}else{float e=1.-pow(1.-g,3.);p=mix(b,a,e);float w=(1.-e)*2.6;p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz;p=put(p,l);float tw=.5+.5*sin(T*2.+d.y*60.);k=mix(.75,.16+.3*tw*tw,e)*smoothstep(0.,.12,B[l]);}vec4 o=M*vec4(p,1.);vec2 f=o.xy/o.w-P;f.x*=R.x/R.y;float r=length(f);o.xy+=normalize(f+1e-4)*vec2(R.y/R.x,1.)*smoothstep(.34,0.,r)*.11*o.w;k*=1.+smoothstep(.34,0.,r)*2.5;gl_Position=o;gl_PointSize=(1.6+d.y*2.2+(1.-g)*1.2)*D*34./o.w*1.1;y=p.y;}',
      FRAG + 'varying float k,y;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,r);float sc=exp(-pow((y-S)*2.2,2.));gl_FragColor=vec4(mix(vec3(.4,.86,1.),vec3(1.),a*.4+sc*.4)*a*a*k*(1.+sc)*A,0.);}'), pd, [['a', 3], ['b', 3], ['d', 2]]);
  };
  setup();

  /* ---- camera and timing */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  let W = 0, H = 0, dpr = 1; const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * dpr; cv.height = H * dpr; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const tags = [...box.querySelectorAll('.holo-tag')].map((el, i) => ({ el, ln: svg.children[i], p: [[4, -1.4, 5.5], [4, 1.6, -5.5], [4.2, 5, 2.6], [4, 8.2, 2.8], [4.7, 9.6, 4.3]][i], l: i }));
  let clock = still ? 8 : 0, yaw = -.62, pitch = .27, vy = 0, ex = 0, want = null, px = 9, py = 9, tx = 0, ty = 0, drag = null, live = false, last = 0;
  const O = new Float32Array(9), B = new Float32Array(9), Q = new Float32Array(9);
  const auto = () => { const c = clock - 9; return c > 0 && c % 15 < 6.5; };   // open for 6.5 seconds out of every 15
  const draw = () => {
    const open = want === null ? !still && auto() : want; box.classList.toggle('is-open', open && ex > .55); const word = open ? 'Put it back together' : 'Take it apart'; if (btn.textContent !== word) btn.textContent = word;
    for (let i = 0; i < 5; i++) { B[i] = ease((clock - .3 - i * 1.05) / 2.3); O[i] = (i - 1.6) * 2.5 * ease(ex); } for (let i = 5; i < 9; i++) B[i] = ease(clock / 1.6);
    Q[5] = clock * .12; Q[6] = -clock * .2; Q[7] = clock * .3;
    const cy = Math.cos(yaw + tx), sy = Math.sin(yaw + tx), cp = Math.cos(pitch + ty), sp = Math.sin(pitch + ty), asp = W / H, dist = 47 * Math.max(1, .98 / asp) + ex * 7, f = 1 / Math.tan(.29), n = 1, z = 200, mid = 3.6;
    const V = new Float32Array([cy, sy * sp, -sy * cp, 0, 0, cp, sp, 0, sy, -cy * sp, cy * cp, 0, -2.6 * ex * Math.min(1.5, Math.max(1, .98 / asp)), -mid * cp, -mid * sp - dist, 1]);
    const M = mul(new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]), V);
    const S = clock < 6.6 ? -3 + clock * 2.3 : -5 + ((clock - 6.6) * 3.2) % 26, A = .94 + (still ? 0 : .06 * Math.sin(clock * 31) * Math.sin(clock * 7.3));
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    [[fa, gl.TRIANGLES], [li, gl.TRIANGLES], [pt, gl.POINTS]].forEach(([m, t]) => { m.on(); const u = m.u; gl.uniformMatrix4fv(u.M, false, M); gl.uniform1fv(u.O, O); gl.uniform1fv(u.B, B); gl.uniform1fv(u.Q, Q); gl.uniform1f(u.T, clock); gl.uniform1f(u.S, S); gl.uniform1f(u.A, A); if (u.R) gl.uniform2f(u.R, cv.width, cv.height); if (u.D) gl.uniform1f(u.D, dpr); if (u.P) gl.uniform2f(u.P, px, py); gl.drawArrays(t, 0, m.n); });
    const at = []; tags.forEach(({ el, ln, p, l }) => { const y = p[1] + O[l], v = [0, 1, 3].map(r => M[r] * p[0] + M[4 + r] * y + M[8 + r] * p[2] + M[12 + r]); at.push([(v[0] / v[2] * .5 + .5) * W, (.5 - v[1] / v[2] * .5) * H, el, ln]); });
    let prev = 1e9; at.forEach(([x, y, el, ln]) => { const X1 = W - el.offsetWidth - 20, Y1 = Math.min(Math.max(y, 24), H - 84, prev - 26); prev = Y1; el.style.transform = `translate(${X1}px,${Y1 - el.offsetHeight / 2}px)`; ln.setAttribute('points', `${x},${y} ${Math.max(x + 14, X1 - 36)},${Y1} ${X1 - 8},${Y1}`); });
  };
  const tick = (now) => {
    if (!live) return; const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    const open = want === null ? auto() : want; ex += ((open ? 1 : 0) - ex) * (1 - Math.exp(-dt * 2.6));
    if (!drag) { yaw += dt * .16 + vy; vy *= Math.exp(-dt * 3); } tx += ((Math.abs(px) < 2 ? px * .16 : 0) - tx) * .06; ty += ((Math.abs(py) < 2 ? -py * .1 : 0) - ty) * .06;
    draw(); requestAnimationFrame(tick);
  };
  size(); draw(); new ResizeObserver(() => { size(); draw(); }).observe(box);
  if (!still) new IntersectionObserver(([e]) => { if (e.isIntersecting && !live) { live = true; last = performance.now(); requestAnimationFrame(tick); } else if (!e.isIntersecting) live = false; }, { threshold: .12 }).observe(box);
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = 1 - (e.clientY - r.top) / r.height * 2; if (drag) { const d = (e.clientX - drag[0]) * .008; yaw += d; vy = d * .5; pitch = Math.min(1.1, Math.max(.02, pitch + (e.clientY - drag[1]) * .004)); drag = [e.clientX, e.clientY]; if (still) draw(); } });
  cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, (e) => { drag = null; if (n !== 'pointerup' || e.pointerType === 'touch') px = py = 9; }));
  btn.addEventListener('click', () => { want = !(want === null ? !still && auto() : want); if (clock < 7) clock = 7; if (still) { ex = want ? 1 : 0; draw(); } });
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); live = false; }); cv.addEventListener('webglcontextrestored', () => { setup(); draw(); });
})();
