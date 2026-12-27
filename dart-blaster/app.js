{
const $ = id => document.getElementById(id), stage = $('stage'), V = (x, y, z) => new THREE.Vector3(x, y, z);
const start = () => {
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 10, 4000); cam.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8c8c94, .78)); const sun = new THREE.DirectionalLight(0xffffff, .55); sun.position.set(120, -260, 300); scene.add(sun);
  const COLORS = { Track: '#e9e9ea', Handle: '#c9cbd0', 'Mag Holder': '#d8dade', 'Clip Hook': '#ff8a1f', 'Mag Body': '#8d9199', 'Mag Bottom Cap': '#6d7179', 'Mag Bottom Base': '#a5a9b0', 'Mag Pusher': '#5e636c',
    'Trigger Mount': '#f08a93', 'Trigger Lever': '#d7263d', Trigger: '#d7263d', 'Trigger Wheel': '#24262b', 'Catch Body': '#0e9aa7', 'Catch Hook': '#c2187a', 'Firing Pin': '#5b3cc4' };
  const newG = new THREE.Group(); scene.add(newG);
  const solid = (m, color) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.v, 3)); g.setIndex(m.f); const flat = g.toNonIndexed(); flat.computeVertexNormals(); const o = new THREE.Group();
    o.add(new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })), new THREE.LineSegments(m.e ? new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(m.e, 3)) : new THREE.EdgesGeometry(g, 28), new THREE.LineBasicMaterial({ color: 0x1b1c20, transparent: true, opacity: .55 }))); return o;
  };
  const part = (m, n, parent) => { const p = new THREE.Group(); p.full = solid(m.full, COLORS[n]); p.cut = solid(m.cut, COLORS[n]); p.add(p.full, p.cut); parent.add(p); return p; };
  const mat = c => new THREE.MeshLambertMaterial({ color: c }), steel = mat('#9aa1ac');
  const rod = (len, axis, parent, r = .5) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), steel); if (axis === 'z') c.rotation.x = Math.PI/2; const g = new THREE.Group(); g.add(c); parent.add(g); return g; };
  class Poly extends THREE.Curve { constructor(p) { super(); this.p = p; } getPoint(t) { const n = this.p.length - 1, i = Math.min(n - 1, Math.floor(t*n)); return this.p[i].clone().lerp(this.p[i + 1], t*n - i); } }
  const wire = (r, color, seg, parent) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat(color)); m.frustumCulled = false; parent.add(m); return { m, set: p => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new Poly(p), seg, r, 6); } }; };
  const coil = (n, turns, f) => Array.from({ length: n + 1 }, (_, i) => f(i/n, i/n*turns*2*Math.PI)), smooth = (p, closed, n) => new THREE.CatmullRomCurve3(p, closed, 'centripetal').getPoints(n);
  // The main spring with a ring at each end. Each end is [where the ring bears, height, tilt]; tilt 90 = that end of the spring stands straight up.
  const mainSpring = (a, b) => { const R = 1.85, end = ([x, z, q = 0], k) => { const w = q*Math.PI/180, d = V(k*Math.cos(w), 0, Math.sin(w)); return { d, c: V(x + k*(1.6 - R), 0, z - .9).addScaledVector(d, R) }; }, A = end(a, 1), B = end(b, -1), y = V(0, 1, 0);
    const ring = E => Array.from({ length: 41 }, (_, i) => { const w = (50 + i/40*260)*Math.PI/180; return E.c.clone().addScaledVector(E.d, R*Math.cos(w)).addScaledVector(y, R*Math.sin(w)); });
    const P0 = A.c.clone().addScaledVector(A.d, 2.2), P3 = B.c.clone().addScaledVector(B.d, 2.2), h = P0.distanceTo(P3)/3 + (Math.abs(a[2] || 0) + Math.abs(b[2] || 0) > 0 ? 1 : 0), axis = new THREE.CubicBezierCurve3(P0, P0.clone().addScaledVector(A.d, h), P3.clone().addScaledVector(B.d, h), P3);
    return [...ring(A), ...coil(420, 9, (u, w) => { const g = axis.getTangent(u); return axis.getPoint(u).addScaledVector(y, -1.7*Math.cos(w)).addScaledVector(V(-g.z, 0, g.x), 1.7*Math.sin(w)); }), ...ring(B).reverse()]; };
  const magCoil = (z0, z1) => coil(200, 9, (u, w) => V(Kin.MAGX + 22 + 8*Math.cos(w), 4*Math.sin(w), z0 + u*(z1 - z0)));
  const REST = Kin.at(0), clamp = v => Math.min(1, Math.max(0, v)), ease = v => (v = clamp(v), v*v*(3 - 2*v)), ph = (t, a, b) => ease((t - a)/(b - a)), mix = (a, b, u) => a + (b - a)*u;

  const hookAt = p => { for (const o of [p.full, p.cut]) o.position.x = -2; };
  const makeDart = parent => { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(6.35, 6.35, 32, 32), mat('#2f7de1')), tip = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 6.35, 4, 32), mat('#ff7a1a')); body.rotation.z = tip.rotation.z = -Math.PI/2; body.position.x = 16; tip.position.x = 34; g.add(body, tip); parent.add(g); return g; };
  const stringPath = (wx, end, cx) => [V(72.5, 0, 7.9), ...Array.from({ length: 17 }, (_, i) => { const w = Math.PI/2 + i/16*Math.PI; return V(wx + 2.9*Math.cos(w), 0, 5 + 2.9*Math.sin(w)); }), V(cx, 0, end)];

  const P = {}, SRC = MESHES; for (const n of ['Track', 'Handle', 'Mag Holder', 'Clip Hook', 'Trigger Mount', 'Trigger Lever', 'Trigger Wheel', 'Catch Body', 'Catch Hook', 'Firing Pin', 'Mag Body', 'Mag Pusher', 'Mag Bottom Cap', 'Mag Bottom Base']) P[n] = part(SRC[n], n, newG);
  hookAt(P['Catch Hook']); for (const o of [P['Clip Hook'].full, P['Clip Hook'].cut]) o.position.set(-(Kin3.PX - Kin.HOLDER), 0, -Kin3.PZ); const PIN = { clipPin: rod(24, 'y', newG), wheelPin: rod(10, 'y', newG), hookPin: rod(14, 'y', newG) };
  const W = { spring: wire(.25, '#33363d', 900, newG), magSpring: wire(.5, '#33363d', 200, newG), string: wire(.4, '#111214', 120, newG), band: wire(.38, '#f26a1b', 420, newG), ring: wire(.95, '#12a150', 224, newG) };
  const ball = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), mat('#111214')); newG.add(m); return m; }, knots = [ball(), ball()], darts = Array.from({ length: 5 }, () => makeDart(newG));
  // The clip's rubber ring: a small loop lying flat round the post on the holder and the top of the hook.
  // on = 0 waits above, then it drops over the post (front end) and stretches back over the hook (rear end).
  const ringPath = (a, on) => { const c = Math.cos(a), n = Math.sin(a), rear = [Kin3.PX - 6.95*c - 7.65*n, Kin3.PZ - 6.95*n + 7.65*c], front = [109.45, -22.05];
    const key = (t, K) => { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = ph(t, K[i - 1][0], K[i][0]); return [mix(K[i - 1][1], K[i][1], u), mix(K[i - 1][2], K[i][2], u)]; } return K[K.length - 1].slice(1); };
    const F = key(on, [[0, 90, -12], [.4, 111, -17], [.6, ...front], [1, ...front]]), R = key(on, [[0, 80, -12], [.4, 101.5, -16.8], [.6, 101.5, -17.8], [.82, rear[0] - 1.6, -18.2], [1, ...rear]]);
    const len = Math.hypot(F[0] - R[0], F[1] - R[1]), H = 6.45, r = 1.8, pts = [], put = (d, y) => pts.push(V(mix(F[0], R[0], d/len), y, mix(F[1], R[1], d/len)));
    for (const [d0, y0, w0] of [[r, H - r, 90], [r, -H + r, 180], [len - r, -H + r, 270], [len - r, H - r, 360]]) for (let k = 0; k <= 6; k++) { const w = (w0 + k*15)*Math.PI/180; put(d0 + r*Math.cos(w), y0 + r*Math.sin(w)); }
    pts.push(pts[0].clone()); return pts; };

  // One closed rubber band: front post, back along both sides of the hook, crossed behind the stub, forward round the hook's slot.
  const bandPath = (s, stretch, flip) => {
    const b = s.catch + 15.5, co = Math.cos(s.tilt), si = Math.sin(s.tilt), neck = (u, y, w) => [s.catch + 22 + u*co + w*si, y, -u*si + w*co];
    const pts = m => { const z = m > 0 ? 4.35 : 3.4, r = m > 0 ? 3.1 : 2.9, L = [];                 // [final, first stretch, loop held above the hook]
      const put = (f, a = f, c = f) => L.push([f, a, c]);
      put([158, 3*m, 8.8]); for (let i = 0; i < 7; i++) { const u = i/6, p = [mix(146, b + 4, u), 3.3*m, mix(7.7, z + .3, u)]; put(p, [p[0], p[1], Math.max(p[2], 5)]); }
      for (let i = 0; i <= 6; i++) { const q = Math.PI/2 + i/6*Math.PI, f = [b + r*Math.cos(q), r*Math.sin(q)*m, z]; put(f, [b - 4*i/6, (3.2 - 6.4*i/6)*m, 5.4], f); }
      for (const [u, y] of [[-2.1, 1.75], [-.5, 1.8], [1.1, 1.6]]) { const f = neck(u, -y*m, 3.5 + .35*m), i = (u + 2.1)/3.2; put(f, [b - 6 - 5*i, -2.6*m, 5.4], [f[0] + (i - .5)*3, -3.2*m, 15.5]); }
      return L; };
    const f = neck(1.5, 0, 3.5), all = [[[160.5, 0, 8.8], [160.5, 0, 8.8], [160.5, 0, 8.8]], ...pts(1), [f, [b - 12, 0, 5.4], [f[0] + 2.5, 0, 15.5]], ...pts(-1).reverse()];
    return smooth(all.map(([f, a, c]) => { let p = flip <= 0 ? a : flip < .55 ? a.map((v, i) => mix(v, c[i], ease(flip/.55))) : c.map((v, i) => mix(v, f[i], ease((flip - .55)/.45))); return V(mix(157, p[0], stretch), p[1], mix(8.8, p[2], stretch)); }), true, 420);
  };

  // ---------- steps ----------
  const CAM = { whole: [82, -38, 190, 225, -.2, .13], solid: [80, -40, 200, 240, .4, .3], glue: [40, 37, 76, 100, .55, .3], bench: [62, 14, 125, 250, .4, .42], front: [128, -14, 122, 190, .5, .26], string: [76, 4, 44, 96, .3, .34], band: [138, 7, 38, 70, .35, .75], mag: [128, -170, 175, 220, -.3, .16], clip: [112, -26, 48, 81, .1, .16], ring: [146, -9, 60, 104, .85, .42], rear: [112, -34, 92, 120, .85, .12], slide: [70, 4, 74, 170, .42, .5], hook: [148, 4, 25, 46, .3, .38], lock: [130, 6, 84, 150, .45, .45] };
  const T = Kin.T, D = Kin3.D, mag = (off, n) => Kin3.load(off, n), DR = Kin3.DROP;
  // p: s = mechanism state, off = part offsets [x,y,z], has = how many build steps are finished
  const SHOW = { Track: 0, 'Trigger Mount': 1, 'Trigger Lever': 1, 'Trigger Wheel': 1, wheelPin: 1, 'Firing Pin': 1, spring: 3.5, 'Catch Body': 1, 'Catch Hook': 1, hookPin: 1, 'Mag Holder': 4, 'Clip Hook': 4, clipPin: 4, ring: 4, string: 5, band: 6, Handle: 7, 'Mag Body': 8, 'Mag Pusher': 8, magSpring: 8, 'Mag Bottom Base': 8, 'Mag Bottom Cap': 8 };
  const hold = { trig: [-34 - REST.mount + 46, 0, 40], fire: [-26, 0, 48], cat: [-46, 0, 42] }, trail = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0] || i === pts.length - 1) { const u = ph(t, pts[i-1][0], pts[i][0]); return pts[i][1].map((v, k) => mix(pts[i-1][1][k], v, u)); } };
  const FOLD = 76*Math.PI/180, ride = Array.from({ length: 121 }, (_, i) => Kin.at(T.back + (T.home - T.back)*i/120)), rideTilt = c => ride.reduce((a, b) => Math.abs(b.catch - c) < Math.abs(a.catch - c) ? b : a).tilt;
  const ct = o => ({ 'Catch Body': o, 'Catch Hook': o, hookPin: o }), REAR = -58, step = (name, cap, text, dur, cam, cut, pose, labels = [], extra = {}) => ({ name, cap, text, dur, cam, cut, pose, labels, ...extra });
  const tr = o => ({ 'Trigger Mount': o, 'Trigger Lever': o, 'Trigger Wheel': o }), fp = o => ({ 'Firing Pin': o });
  const still = (has, off = {}, more = {}) => ({ s: REST, has, off, ...more });
  const segs = []; { const add = (a, b, d) => segs.push([a, b, d]); for (let i = 0; i < T.shots; i++) { const o = i*T.cycle, f = i === 0, a = T.trip - .05, b = T.hit + .25; add(o + (f ? .2 : .45), o + a, f ? 3 : 1); add(o + a, o + b, f ? 1 : .75); add(o + b, o + T.back, f ? .4 : .15); add(o + T.back, o + T.home + (i === 4 ? .5 : .05), f ? 1.2 : .55); } add(T.swapAt - .01, T.swapAt - .01, 1); }
  const fireAt = t => { for (const [a, b, d] of segs) { if (t < d) return a + (b - a)*t/d; t -= d; } return T.swapAt - .01; };
  const at = (n, x, z, dx, dy, y = 0) => [n, s => typeof x === 'function' ? x(s) : [x, y, z], dx, dy];
  const STEPS = [
    step('1 Glue', 'Glue the trigger to its top part', 'Put glue on the tongue and push it up until the shoulder stops. Let it dry before the wheel goes in.', 5, 'glue', false, t => { const G = hold.trig; return still(1, { ...tr(G), 'Trigger Lever': [G[0], 0, G[2] - 26*(1 - ph(t, 1, 2.8))] }, { hide: ['Track', 'wheelPin', 'Trigger Wheel', 'Firing Pin', 'spring', 'Catch Body', 'Catch Hook', 'hookPin'], from: .5 }); },
      [at('Top part', () => [REST.mount + hold.trig[0] + 4, -5, 47], 0, -90, 6), at('Trigger, printed flat', () => [REST.mount + hold.trig[0] + 28, -3, 20], 0, 130, 20)]),
    step('2 Pins', 'Push in two pins', 'Wheel into the trigger, hook into the catch.', 6, 'bench', false, t => { const y = -34*(1 - ph(t, 1.4, 2.4)), yh = -34*(1 - ph(t, 2.2, 3.2)) , C = hold.cat, F = hold.fire, G = hold.trig; return { ...still(1, { ...tr(G), ...ct(C), ...fp(F), 'Trigger Wheel': [G[0] + 22*(1 - ph(t, .4, 1.3)), 0, G[2]], wheelPin: [G[0], y, G[2]], 'Catch Hook': [C[0], 0, C[2] + 24*(1 - ph(t, .4, 1.6))], hookPin: [C[0], yh, C[2]] }), s: { ...REST, tilt: FOLD*ph(t, 4.5, 5.5) } }; },
      [at('Wheel', () => [REST.mount + hold.trig[0] + 30, 0, 44], 0, 50, 70), at('Hook', s => [REST.catch + hold.cat[0] + 22 + 9*Math.sin(s.tilt), 0, 42 + 9*Math.cos(s.tilt)], 0, 30, -44)]),
    step('3 Catch', 'Slide in the firing pin, then the catch', 'The pinned hook folds flat to pass under the block, then stands up on the other side.', 7, 'slide', false, t => { const a = trail(t, [[0, hold.fire], [.8, [REAR - REST.pin, 0, 48]], [1.1, [REAR - REST.pin, 0, 0]], [2.3, [0, 0, 0]]]), b = trail(t, [[0, hold.cat], [1.2, hold.cat], [2, [REAR - REST.catch, 0, 42]], [2.4, [REAR - REST.catch, 0, 0]], [4.3, [76 - REST.catch, 0, 0]], [5.1, [76 - REST.catch, 0, 0]], [6.2, [0, 0, 0]]]), c = REST.catch + b[0]; return { ...still(1, { ...fp(a), ...ct(b), ...tr(hold.trig), wheelPin: hold.trig }), hide: t > .3 ? ['Trigger Mount', 'Trigger Lever', 'Trigger Wheel', 'wheelPin'] : [], from: 2.6, s: { ...REST, tilt: t < 5.1 ? FOLD*(1 - ph(t, 4.35, 5.05)) : rideTilt(c) } }; },
      [at('Block', 77, 12, 120, -20), at('Hook', s => [s.hx, 0, 5], 0, 90, 60)]),
    step('4 Trigger', 'Slide in the trigger', 'Glued up, with its wheel already in place.', 3, 'bench', false, t => { const c = trail(t, [[0, hold.trig], [.4, hold.trig], [1, [REAR - REST.mount, 0, 40]], [1.4, [REAR - REST.mount, 0, 0]], [2.5, [0, 0, 0]]]); return still(3, { ...tr(c), wheelPin: c }); }),
    step('5 Spring', 'Hook the spring on', 'Tilt each end up to pass its ring over the beak, then lay it flat. The tips turn back down, so a slack ring stays on.', 7, 'hook', true, t => { const a = trail(t, [[0, [144.8, 12, 50]], [.7, [144.8, 12, 50]], [1.5, [144.8, 1.95, 50]], [1.9, [144.8, .35, 50]], [2.4, [146.15, .3, 50]], [3, [146.9, 0, 22]], [5.1, [146.9, 0, 22]], [5.7, [146.9, 0, 0]]]), f = trail(t, [[0, [151.9, 20.4, -50]], [.7, [151.9, 20.4, -50]], [1.5, [151.9, 10.4, -50]], [1.9, [151.9, 8.8, -50]], [2.4, [153.2, 8.7, -50]], [3, [157.1, 4.1, -22]], [3.8, [160.3, 4.5, 50]], [4.2, [160, 1.95, 50]], [4.6, [160, .35, 50]], [5.1, [158.65, .3, 50]], [5.7, [157.9, 0, 0]]]); return still(3.5, {}, { ends: [a, f] }); },
      [at('Tip turns back down', 145.2, -.2, -100, 110), at('Hook on the Track', 157, 1.6, 70, -90)]),
    step('6 Clip', 'Pin the hook, drop on the ring', 'The rubber ring lies flat round the post and the top of the hook.', 6, 'ring', false, t => { const x = 72, z = -26*(1 - ph(t, .5, 1.4)), y = -40*(1 - ph(t, 1.6, 2.5)); return still(4, { 'Mag Holder': [x, 0, 0], 'Clip Hook': [x, 0, z], clipPin: [x, y, 0], ring: [x, 0, 0] }, { from: 3, ring: t < 2.9 ? 0 : .001 + .999*clamp((t - 3.1)/1.7), rx: x }); },
      [at('Post on the holder', s => [107 + s.rx, 3, -19.5], 0, -170, 10), at('Rubber ring', s => [99.6 + s.rx, 0, -22], 0, -150, 40), at('Press here to release', s => [100.5 + s.rx, 0, -35.4], 0, -130, 50)]),
    step('7 Holder', 'Glue the holder to the Track', 'Glue both sides of the Track, then slide the holder back until it meets the stops.', 6, 'lock', false, t => { const x = 72*(1 - ph(t, 1.6, 4)); return still(4, { 'Mag Holder': [x, 0, 0], 'Clip Hook': [x, 0, 0], clipPin: [x, 0, 0], ring: [x, 0, 0] }, { rx: x, from: .9 }); },
      [at('Stop', 104, 0, -110, 90, -12.1), at('Tongue', 109, -3, 0, 120, -12.1), at('Notch', s => [107 + s.rx, -12.1, -3], 0, 110, 90)]),
    step('8 String', 'Thread the string', 'Push it through the back of the catch. The curved pocket guides the end up and out. Knot it, then pull it back in.', 6.5, 'string', true, t => still(5, {}, { string: ph(t, .4, 3.4), knot: t > 3.7, out: 1 - ph(t, 4.4, 5.6) }),
      [at('Block', 82, 11, 110, -14), at('Wheel', REST.mount + 27.5, 5, -70, -46), at('Curved end', REST.catch + 10, .6, 60, 62)]),
    step('9 Band', 'Loop one rubber band', 'Hook it on the front post, cross it behind the stub, then drop it over the hook.', 6, 'band', false, t => still(6, {}, { stretch: .04 + .96*ph(t, .4, 2), flip: ph(t, 2.3, 4.8)*.999 + (t > 4.8 ? .001 : 0) }),
      [at('Front post', 158.5, 10, 30, -46), at('Stub', REST.catch + 15.5, 5, -90, -50), at('Hook', REST.catch + 22, 12, 30, -40)]),
    step('10 Handle', 'Push the handle on', 'It slides onto the Track from behind.', 3.5, 'solid', false, t => still(7, { Handle: [-62*(1 - ph(t, .3, 2)), 0, 0] })),
    step('11 Magazine', 'Fill the magazine', 'Pusher and spring go in from below, the base and cap close it, then five darts.', 7.5, 'mag', true, t => { const n = Math.min(5, Math.max(0, Math.floor((t - 3.6)/.6) + 1)), u = ph(t, 3.6 + (n - 1)*.6, 4.1 + (n - 1)*.6), a = mag(DR, Math.max(0, n - 1)), b = mag(DR, n), pre = -95*(1 - ph(t, .2, 1.3)), pu = n ? mix(a.pusher, b.pusher, u) : a.pusher + pre;
      const list = b.darts.map((d, i) => i === 0 ? { ...d, x: d.x + 60*(1 - u) } : { ...d, z: mix(a.darts[i - 1].z, d.z, u) }); return { s: { ...REST, mag: DR, darts: list, pusher: pu }, has: 8, off: { 'Mag Bottom Base': [0, 0, pre], 'Mag Bottom Cap': [-75*(1 - ph(t, 1.6, 2.8)), 0, 0] }, springLow: pre, only: 1, from: 2.8 }; },
      [at('Pusher', s => [Kin.MAGX + 8, 0, s.pusher + 6], 0, -130, 0), at('Cap', () => [Kin.MAGX + 6, 0, Kin.MAGZ + DR], 0, -120, 30)]),
    step('Click in', 'Push the magazine in', 'It turns the hook aside, then the ring snaps the hook under the ledge on the magazine.', 6, 'clip', true, t => { const q = t < 1.6 ? D.rise + t*.94 : t < 4 ? 4.4 + (t - 1.6)*.25 : 5 + (t - 4)*.6, off = Kin3.rise(q), a = Kin3.lean(off); return { s: { ...REST, ...mag(off) }, has: 9, off: {}, hook: a }; },
      [at('Clip hook', () => [102.5, 0, -39], 0, -110, 20), at('Rubber ring', () => [99.6, 0, -22], 0, -110, -14), at('Ledge on the magazine', s => [112.5, 0, -25.6 + Math.max(-16, s.mag)], 0, 160, 24)]),
    step('Fire', 'Fire', 'Pulling the trigger draws the firing pin back, then lets it go. The rubber band resets everything for the next shot.', segs.reduce((n, s) => n + s[2], 0), 'whole', true, t => { const s = Kin.at(fireAt(t)); return { s, has: 9, off: {}, shot: s.shot }; },
      [at('Stub and band', s => [s.catch + 15.5, 0, 5], 0, -60, -62), at('Knot', s => [s.catch + 8, 0, 0], 0, -40, 60), at('Clip hook', () => [103, -4, -37], 0, -110, 40)]),
    step('Release', 'Press the tail forward to release', 'The magazine drops, and the ring pulls the hook back.', 4.4, 'clip', true, t => { const q = Kin3.swap(clamp((t - 1)/2.8)*2.59); return { s: { ...REST, darts: [], pusher: q.pusher, mag: q.mag }, has: 9, off: {}, hook: q.hook }; },
      [at('Press here', s => [100.5, 0, -35.4], 0, -110, 24)], { arrow: 1 }),
  ]; let acc = 0; for (const s of STEPS) { s.at = acc; acc += s.dur; } const TOTAL = acc;

  let W0 = 0, H0 = 0, time = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, flipCut = false; const view = { az: 0, el: 0, zoom: 1, pan: V(0, 0, 0) }; let perPx = 1;
  const which = t => { let i = STEPS.length - 1; while (i && STEPS[i].at > t) i--; return i; };
  const frame = (i, t) => { const a = CAM[STEPS[(i + STEPS.length - 1) % STEPS.length].cam], b = CAM[STEPS[i].cam], u = i ? ph(t, 0, .8) : 1, [x, z, h, w, az, el] = b.map((v, k) => k === 2 || k === 3 ? Math.exp(mix(Math.log(a[k]), Math.log(v), u)) : mix(a[k], v, u));
    const k = Math.tan(cam.fov*Math.PI/360), d = Math.max(h/2/k, w/2/k/cam.aspect)/view.zoom, A = az + view.az, E = Math.max(-1.4, Math.min(1.4, el + view.el)); cam.position.set(x - d*Math.sin(A)*Math.cos(E), -d*Math.cos(A)*Math.cos(E), z + d*Math.sin(E)); cam.lookAt(V(x, 0, z)); cam.position.add(view.pan); cam.updateMatrixWorld(); perPx = 2*k*d/Math.max(1, H0); };
  const px = p => { const q = V(...p).project(cam); return [(q.x + 1)*W0/2, (1 - q.y)*H0/2]; };
  let tagKey = '', tags = [], leads = [];
  const setTags = (key, list) => { if (key === tagKey) return; tagKey = key; $('labels').replaceChildren(...list.map(l => { const e = document.createElement('span'); e.textContent = l[0]; return e; })); $('leads').innerHTML = list.map(() => '<g><line/><circle r="2.5"/></g>').join(''); tags = [...$('labels').children]; leads = [...$('leads').children]; };
  $('steps').innerHTML = STEPS.map(s => `<li><button>${s.name}</button></li>`).join('');

  function draw() {
    const i = which(time), st = STEPS[i], t = time - st.at, p = st.pose(t), cut = st.cut !== flipCut; frame(i, t);
    {
      const s = p.s; s.rx = p.rx || 0; const off = n => p.off[n] || [0, 0, 0], hide = p.hide || [], vis = n => SHOW[n] <= p.has && !hide.includes(n) && !(p.only && SHOW[n] < 8), put = (o, n, x, y, z) => { const d = off(n); o.position.set(x + d[0], y + d[1], z + d[2]); o.visible = vis(n); };
      for (const n in P) { const c = cut && !['Catch Hook', 'Trigger Wheel'].includes(n) && (n !== 'Clip Hook' || st.cam !== 'clip'); P[n].cut.visible = c; P[n].full.visible = !c; }
      put(P.Track, 'Track', 0, 0, 0); put(P.Handle, 'Handle', Kin.HANDLE, 0, 0); put(P['Mag Holder'], 'Mag Holder', Kin.HOLDER, 0, 0);
      put(P['Clip Hook'], 'Clip Hook', Kin3.PX, 0, Kin3.PZ); P['Clip Hook'].rotation.y = -(p.hook || 0); put(PIN.clipPin, 'clipPin', Kin3.PX, 0, Kin3.PZ);
      put(W.ring.m, 'ring', 0, 0, 0); if (p.ring === 0) W.ring.m.visible = false; if (W.ring.m.visible) W.ring.set(ringPath(p.hook || 0, p.ring === undefined ? 1 : p.ring));
      put(P['Trigger Mount'], 'Trigger Mount', s.mount, 0, 0); put(P['Trigger Lever'], 'Trigger Lever', s.mount, 0, 0); put(P['Trigger Wheel'], 'Trigger Wheel', s.mount, 0, 0); put(PIN.wheelPin, 'wheelPin', s.mount + 27.5, 0, 5);
      put(P['Catch Body'], 'Catch Body', s.catch, 0, 0); put(P['Catch Hook'], 'Catch Hook', s.catch + 22, 0, 0); P['Catch Hook'].rotation.y = s.tilt; put(PIN.hookPin, 'hookPin', s.catch + 22, 0, 0); s.hx = P['Catch Hook'].position.x;
      put(P['Firing Pin'], 'Firing Pin', s.pin, 0, 0); 
      const M = s.mag; for (const n of ['Mag Body', 'Mag Bottom Cap', 'Mag Bottom Base']) put(P[n], n, Kin.MAGX, 0, Kin.MAGZ + M); put(P['Mag Pusher'], 'Mag Pusher', Kin.MAGX, 0, s.pusher);
      W.spring.set(mainSpring(...(p.ends || [[s.pin + 11.9, 0], [157.9, 0]]))); W.spring.m.visible = vis('spring');
      W.magSpring.m.visible = vis('magSpring'); if (vis('magSpring')) W.magSpring.set(magCoil(Kin.MAGZ + 2 + M + (p.springLow || 0), s.pusher + 10));
      W.string.m.visible = vis('string'); knots[0].visible = vis('string'); knots[1].visible = vis('string') && p.knot !== false; knots[0].position.set(72.5, 0, 8.6); const lead = p.out ? [...Array.from({ length: 9 }, (_, i) => { const w = i/8*1.35; return V(s.catch + 7.6 + 2.5*Math.sin(w), 0, .2 + 2.5*(1 - Math.cos(w))); }), V(s.catch + 10.6, 0, 6), V(s.catch + 9.8, 0, 11)] : [], along = (P, f) => { const c = new THREE.CatmullRomCurve3(P); return c.getPoint(clamp(f)); }, kn = p.out ? along([V(s.catch + 7.3, 0, .4), ...lead], p.out*.8) : V(s.catch + 7.3, 0, .4); knots[1].position.copy(kn);
      if (vis('string')) { const c = new Poly([...stringPath(s.mount + 27.5, .4, s.catch + 7), ...(p.out > 0 ? p.knot ? lead.filter((_, i) => i/(lead.length - 1) <= p.out*.95) : lead : [])]), len = c.p.slice(1).map((q, k) => q.distanceTo(c.p[k])), sum = len.reduce((x, y) => x + y, 0); let left = Math.max(.02, p.string === undefined ? 1 : p.string)*sum; const out = [c.p[0]]; for (let k = 0; k < len.length && left > 0; k++) { out.push(c.p[k].clone().lerp(c.p[k + 1], Math.min(1, left/len[k]))); left -= len[k]; } W.string.set(out); }
      W.band.m.visible = vis('band'); if (vis('band')) W.band.set(bandPath(s, p.stretch === undefined ? 1 : p.stretch, p.flip === undefined ? 1 : p.flip));
      darts.forEach(d => d.visible = false); if (p.has >= 8) for (const d of s.darts) { darts[d.i].visible = d.x < 420; darts[d.i].position.set(d.x, 0, d.z); }
      setTags('s' + i, st.labels); const show = (st.dur < 8 || t < 6) && t > (p.from || .8);
      st.labels.forEach((l, k) => { tags[k].style.display = leads[k].style.display = show ? '' : 'none'; if (!show) return; const [x, y] = px(l[1](s)), w = tags[k].offsetWidth, z = W0 < 640 ? .55 : 1, tx = Math.min(W0 - w - 8, Math.max(8, x + l[2]*z - w/2)), ty = Math.min(H0 - 26, Math.max(74, y + l[3]*z - 11));
        tags[k].style.transform = `translate(${tx}px,${ty}px)`; const [ln, dot] = leads[k].children; for (const [n, v] of [['x1', x], ['y1', y], ['x2', Math.min(tx + w, Math.max(tx, x))], ['y2', ty + 11 < y ? ty + 22 : ty + 2]]) ln.setAttribute(n, v); dot.setAttribute('cx', x); dot.setAttribute('cy', y); });
    }
    renderer.render(scene, cam);
    const [b, sp] = $('cap').children, title = p.shot === undefined ? st.cap : `Shot ${p.shot + 1} of 5`; if (b.textContent !== title) b.textContent = title; if (sp.textContent !== st.text) sp.textContent = st.text;
    $('scrub').value = 1000*t/st.dur; $('cut').setAttribute('aria-pressed', cut); [...$('steps').children].forEach((li, k) => k === i ? li.firstChild.setAttribute('aria-current', 'step') : li.firstChild.removeAttribute('aria-current'));
  }
  const setPlay = v => { playing = v; $('play').textContent = v ? 'Pause' : 'Play'; };
  $('play').onclick = () => setPlay(!playing); $('scrub').oninput = e => { setPlay(false); const s = STEPS[which(time)]; time = s.at + Math.min(.9999, e.target.value/1000)*s.dur; draw(); };
  $('cut').onclick = () => { flipCut = !flipCut; draw(); }; $('reset').onclick = () => { Object.assign(view, { az: 0, el: 0, zoom: 1, pan: V(0, 0, 0) }); flipCut = false; draw(); };
  [...$('steps').children].forEach((li, k) => li.firstChild.onclick = () => { time = STEPS[k].at; setPlay(true); draw(); });
  let moving = false; const fingers = new Map(), pan = (dx, dy) => { const e = cam.matrixWorld.elements; view.pan.add(V(e[0], e[1], e[2]).multiplyScalar(-dx*perPx)).add(V(e[4], e[5], e[6]).multiplyScalar(dy*perPx)); };
  const setMove = v => { moving = v; $('move').setAttribute('aria-pressed', v); stage.classList.toggle('moving', v); }; $('move').onclick = () => setMove(!moving);
  stage.oncontextmenu = e => e.preventDefault();
  stage.onpointerdown = e => { if (e.button === 1) e.preventDefault(); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button > 0 || e.shiftKey }); stage.setPointerCapture(e.pointerId); };
  stage.onpointerup = stage.onpointercancel = e => fingers.delete(e.pointerId);
  stage.onpointermove = e => { const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (fingers.size > 1) { const o = [...fingers].find(([id]) => id !== e.pointerId)[1], a = Math.hypot(f.x - o.x, f.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); pan(dx/2, dy/2); if (a > 10) view.zoom = Math.max(.6, Math.min(8, view.zoom*b/a)); }
    else if (moving || f.pan) pan(dx, dy); else { view.az += dx*.008; view.el += dy*.006; }
    f.x = e.clientX; f.y = e.clientY; draw(); };
  // Scroll or trackpad pinch zooms, keeping the spot under the mouse where it is.
  stage.addEventListener('wheel', e => { e.preventDefault(); const b = stage.getBoundingClientRect(), x = e.clientX - b.left - W0/2, y = e.clientY - b.top - H0/2, step = Math.max(-120, Math.min(120, e.deltaY*[1, 33, 400][e.deltaMode]))*(e.ctrlKey ? .01 : .0018), z = view.zoom;
    view.zoom = Math.max(.6, Math.min(8, z*Math.exp(-step))); const k = 1 - view.zoom/z; draw(); pan(x*k, y*k); draw(); }, { passive: false });
  // ?step=3&at=2.5 opens a still of that step, handy for screenshots.
  const q = new URLSearchParams(location.search); if (q.has('step')) { time = STEPS[+q.get('step')].at + (+q.get('at') || 0); if (q.has('at')) playing = false; }
  if (q.has('view')) [view.az, view.el, view.zoom] = q.get('view').split(',').map(Number);
  if (q.has('pan')) requestAnimationFrame(() => { pan(...q.get('pan').split(',').map(Number)); draw(); });
  const size = () => { if (!stage.clientWidth) return; W0 = stage.clientWidth; H0 = stage.clientHeight; renderer.setSize(W0, H0, false); cam.aspect = W0/H0; cam.updateProjectionMatrix(); draw(); };
  setPlay(playing); $('wait').remove(); new ResizeObserver(size).observe(stage); size();
  if (!q.has('step')) time = STEPS.find(s => s.name === 'Fire').at + .8; // open on the finished blaster
  let seen = true; new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; }).observe(stage);
  let last = performance.now(); const loop = now => { const dt = Math.max(0, Math.min(.05, (now - last)/1000)); last = now; if (playing && seen) { time = (time + dt*$('speed').value) % TOTAL; draw(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
};
try { start(); } catch (e) { const w = $('wait'); if (w) w.textContent = 'The 3D view could not start: ' + e.message; else throw e; }
}
