// Magazine clip: the magazine is held by a hook that turns on a pin; a small rubber ring pulls it shut.
const Kin3 = (() => {
  const PX = 107.5, PZ = -29.65;                // hook pin
  const HOOK = [[-4.2,-3.35],[-2.8,2.45],[5.3,2.45],[5.3,1.45],[2.53,-3.35]];
  const ledge = o => [[113.5,-27.1+o],[112,-27.1+o],[112,-24.1+o],[113.5,-24.1+o]];
  const turned = a => HOOK.map(([u, w]) => [PX + u*Math.cos(a) - w*Math.sin(a), PZ + u*Math.sin(a) + w*Math.cos(a)]);
  const hit = (A, B) => { for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const [a, b] = [P[i], P[(i+1)%P.length]], n = [b[1]-a[1], a[0]-b[0]], d = q => q[0]*n[0]+q[1]*n[1], A1 = A.map(d), B1 = B.map(d);
    if (Math.max(...A1) <= Math.min(...B1)+1e-6 || Math.max(...B1) <= Math.min(...A1)+1e-6) return false; } return true; };
  const lean = o => { let a = 0; while (a < .6 && hit(turned(a), ledge(o))) a += .002; return a; };   // how far the ledge turns the hook
  const lift = a => { let o = 0; while (o < 2 && hit(turned(a), ledge(o))) o += .01; return o; };                         // the tip rises as it turns and lifts the magazine a little
  let PRESS = 0; while (Math.max(...turned(PRESS).map(p => p[0])) > 111.9) PRESS += .002;
  const clamp = v => Math.min(1, Math.max(0, v)), ease = v => (v = clamp(v), v*v*(3-2*v)), DROP = -110, TOP = -15.6, UNDER = -23.35, PITCH = 12.7, OVER = .8;
  const D = { press: .9, gone: 2.3, rise: 2.9, top: 5.2, home: 5.6, len: 6.4 };
  const load = (off, n = 5) => { const z = Math.min(TOP + off, UNDER); return { darts: Array.from({ length: n }, (_, i) => ({ i, x: 115.5, z: z - i*PITCH })), pusher: n ? z - (n-1)*PITCH - 29.01 : TOP - 23.01 + off, mag: off }; };
  const rise = t => t < D.top ? DROP + (OVER - DROP)*(1 - (1 - clamp((t - D.rise)/(D.top - D.rise)))**2) : OVER*(1 - ease((t - D.top)/(D.home - D.top)));
  const swap = t => { const s = Kin.at(0);
    if (t < 2.6) { let a = PRESS*ease(t < 1.6 ? (t-.2)/.6 : (2.1-t)/.4); const off = t < D.press ? lift(a) : -190*clamp((t - D.press)/(D.gone - D.press))**2; if (off < 0 && off > -20) a = Math.max(a, lean(off)); return Object.assign(s, load(off, 0), { hook: a, phase: 5 }); }
    const off = rise(t), a = lean(off); return Object.assign(s, load(off), { hook: a, phase: 5 }); };
  return { swap, rise, load, lean, lift, PRESS, PX, PZ, D, OVER, DROP };
})();
if (typeof module !== 'undefined') module.exports = Kin3;
