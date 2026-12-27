// Motion of the blaster, in mm. x = forward, z = up, Track fixed at the FreeCAD origin.
// Every angle and trip point is solved from the part profiles, not hand-animated.
const Kin = (() => {
  const HANDLE = -5, HOLDER = 105, MAGX = 113, MAGZ = -124.1;      // fixed part offsets
  const CATCH0 = 106, PIN0 = 135, MOUNT_FULL = 13;                  // rest / full-pull positions
  const HOOK_LOW = [[-2,-4.3],[-1.7,-4.6],[-1.5,-4.5],[2,-1],[2,2],[-2,2]];
  const HOOK_ARM = [[-2,-4.3],[1,-1],[1,5],[2,5],[2,13],[-2,13]], ARM = [[-2,0],[1,0],[2,5],[2,13],[-2,13]];
  const BLOCK = [[70,6],[80,6],[85,11],[85,12],[70,12]], BARB = [[-12,-5],[-10,-5],[-10,-3]];
  const rot = (p, a, x) => p.map(([u, w]) => [u*Math.cos(a) + w*Math.sin(a) + x, -u*Math.sin(a) + w*Math.cos(a)]);
  const hit = (A, B) => {                                            // separating-axis test
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
      const [a, b] = [P[i], P[(i + 1) % P.length]], n = [b[1]-a[1], a[0]-b[0]], d = q => q[0]*n[0] + q[1]*n[1];
      const a1 = A.map(d), b1 = B.map(d);
      if (Math.max(...a1) <= Math.min(...b1) + 1e-6 || Math.max(...b1) <= Math.min(...a1) + 1e-6) return false;
    }
    return true;
  };
  const least = f => { for (let a = 0; a <= 50; a += .25) if (!f(a*Math.PI/180)) return a*Math.PI/180; return NaN; };
  const blockTilt = c => least(a => hit(rot(ARM, a, c + 22), BLOCK));
  const barbTilt = (c, p) => least(a => hit(rot(HOOK_LOW, a, c + 22), BARB.map(([u, w]) => [u + p, w])));
  // Where a hook tilted by a holds the firing pin, or null once its tip clears the barb (z = -3).
  const held = (c, a) => {
    const P = rot(HOOK_LOW, a, c + 22), xs = [];
    P.forEach((p, i) => { const q = P[(i + 1) % P.length];
      if (p[1] < -3) xs.push(p[0]);
      if ((p[1] < -3) !== (q[1] < -3)) xs.push(p[0] + (q[0]-p[0])*(-3-p[1])/(q[1]-p[1])); });
    return xs.length ? Math.min(...xs) + 10 : null;
  };
  let trip = 0; while (held(CATCH0 - 2*trip, blockTilt(CATCH0 - 2*trip)) !== null) trip += .01;
  const PULL = trip + .15, MOUNT0 = MOUNT_FULL + PULL;
  const pinTrip = held(CATCH0 - 2*(trip - .01), blockTilt(CATCH0 - 2*(trip - .01)));
  const clamp = v => Math.min(1, Math.max(0, v)), ease = v => (v = clamp(v), v*v*(3 - 2*v));
  const T = { pull: .5, pulled: 3.3, back: 4.3, home: 5.5, cycle: 6.1, shots: 5, fly: .16 };
  let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi)/2; ease(m)*PULL < trip ? lo = m : hi = m; }
  T.trip = T.pull + lo*(T.pulled - T.pull); T.hit = T.trip + T.fly; T.total = T.cycle*T.shots;
  const TOP = -15.6, UNDER = -17 - 6.35, PITCH = 12.7, REAR = 115.5;
  // Magazine swap. The clip hook (Mag Catch) turns back by an angle about its pin; the magazine sits off mm from home.
  const CLIP = [[-2.5,2.5],[5.5,2.5],[-2.5,-11.36]], CLIPX = HOLDER + 2.5, CLIPZ = -29.65, DROP = -165, S = { press: .9, gone: 2.3, rise: 2.9, top: 5.2, home: 5.6 };
  const ledge = off => [[112,-27.1+off],[113,-27.1+off],[113,-24.1+off],[112,-24.1+off]];
  const clipHit = (a, off) => hit(CLIP.map(([u, w]) => [CLIPX + u*Math.cos(a) - w*Math.sin(a), CLIPZ + u*Math.sin(a) + w*Math.cos(a)]), ledge(off));
  const DEG = Math.PI/180;
  const pushed = off => { let a = 26; while (a > 0 && !clipHit((a - .25)*DEG, off)) a -= .25; return a*DEG; };  // pushed aside by the ledge
  const lifted = a => { let o = 0; while (o < 3 && clipHit(a, o)) o += .02; return o; };                         // ledge lifted by the hook tip
  T.swapAt = T.total; T.swap = 6.6; T.total += T.swap;
  function swap(t) {
    const s = at(0); let off, clip, fresh = t > (S.gone + S.rise)/2;
    if (!fresh) {
      clip = 18.5*DEG*ease(t < S.gone - .3 ? (t - .3)/(S.press - .3) : (S.gone + .3 - t)/.5);
      off = t < S.press ? (clip > 17*DEG ? 1.6 : lifted(clip)) : 1.6 + (DROP - 1.6)*clamp((t - S.press)/(S.gone - S.press))**2;
    } else {
      off = t < S.top ? DROP + (1.9 - DROP)*(1 - (1 - clamp((t - S.rise)/(S.top - S.rise)))**2) : 1.9*(1 - ease((t - S.top - .1)/(S.home - S.top - .1)));
      clip = t < S.top - .02 ? pushed(off) : 0;
    }
    const z = Math.min(TOP + off, UNDER);
    s.darts = fresh ? Array.from({ length: T.shots }, (_, i) => ({ i, x: REAR, z: z - i*PITCH })) : [];
    s.pusher = fresh ? z - (T.shots - 1)*PITCH - 29.01 : TOP - 29.01 + 6 + off;
    return Object.assign(s, { t, shot: T.shots, mag: off, clip, phase: 5 });
  }
  function at(time) {
    if (time >= T.swapAt) return swap(time - T.swapAt);
    const shot = Math.floor(time/T.cycle) % T.shots, t = time % T.cycle;
    const pull = t < T.back ? ease((t - T.pull)/(T.pulled - T.pull))*PULL : (1 - ease((t - T.back)/(T.home - T.back)))*PULL;
    const c = CATCH0 - 2*pull, fired = t >= T.trip;
    let a = blockTilt(c), pin;
    if (!fired) { const h = held(c, a); pin = Math.min(PIN0, h === null ? pinTrip : h); }
    else { pin = pinTrip + (PIN0 - pinTrip)*clamp((t - T.trip)/T.fly)**2; if (t > T.hit) a = Math.max(a, barbTilt(c, pin)); }
    const blade = pin + 20, darts = [], lift = ease((115.4 - blade)/6);
    let z = UNDER + (TOP - UNDER)*lift;                              // centre of the top dart in the magazine
    if (fired) {
      const v = 2*(PIN0 - pinTrip)/T.fly;
      darts.push({ i: shot, x: t < T.hit ? Math.max(REAR, blade) : PIN0 + 20 + v*(t - T.hit), z: TOP });
      z = TOP - PITCH + (UNDER - TOP + PITCH)*ease((t - T.hit)/.2);
    }
    const first = fired ? shot + 1 : shot;
    for (let i = first; i < T.shots; i++) darts.push({ i, x: REAR, z: z - (i - first)*PITCH });
    const left = T.shots - first, low = z - (left - 1)*PITCH;
    const pusher = left ? low - 5.3 - 23.71 : (TOP - 5.3 - 23.71) + 6*ease((t - T.hit)/.2);
    const phase = t < T.pull ? 0 : !fired ? (c > 65 ? 1 : 2) : t < T.back ? 3 : t < T.home ? 4 : 0;
    return { t, shot, pull, travel: 2*pull, mount: MOUNT0 - pull, catch: c, pin, tilt: a, darts, pusher, phase, fired, mag: 0, clip: 0 };
  }
  const contact = (() => { let lo = T.pull, hi = T.trip; for (let i = 0; i < 40; i++) { const m = (lo+hi)/2; at(m).catch > 65 ? lo = m : hi = m; } return hi; })();
  return { at, T, HANDLE, HOLDER, MAGX, MAGZ, PULL, MOUNT0, trip, pinTrip, contact, CLIPX, CLIPZ, starts: [0, T.pull, contact, T.trip, T.back] };
})();
if (typeof module !== 'undefined') module.exports = Kin;
