/* Baut den 3D-Körper für die Übungsanimationen: node scripts/figur-bauen.mjs → data/figur.bin
   Weiche Vereinigung aus einfachen Formen, jede hängt an einem Knochen und optional an einem Muskel. */
import fs from 'node:fs';
export const KNOCHEN = ['becken', 'taille', 'brustkorb', 'kopf', ...['R', 'L'].flatMap(s => ['schulter', 'oberarm', 'ellbogen', 'unterarm', 'huefte', 'oberschenkel', 'knie', 'schienbein', 'fuss'].map(k => k + s))];
export const MUSKELN = ['', 'brust', 'ruecken', 'nacken', 'schulter', 'hintere', 'bizeps', 'trizeps', 'bauch', 'strecker', 'po', 'quadrizeps', 'beinrueck', 'waden'];
const T = [];
const kegel = (b, a, c, r1, r2, m = '') => T.push({ b, a, c, r1, r2, m }), ell = (b, a, r, m = '') => T.push({ b, a, r, m });
ell('becken', [0, .955, 0], [.15, .105, .1]); ell('taille', [0, 1.10, 0], [.128, .15, .088]); ell('brustkorb', [0, 1.3, -.005], [.152, .165, .1]);
ell('kopf', [0, 1.675, .005], [.074, .1, .09]); ell('kopf', [0, 1.62, .035], [.05, .05, .052]); ell('kopf', [0, 1.655, .098], [.011, .02, .016]); kegel('kopf', [0, 1.46, -.012], [0, 1.58, .002], .053, .05);
for (const s of [1, -1]) {
  const k = s > 0 ? 'R' : 'L', x = (a, y, z) => [a * s, y, z], S = [.185, 1.43, 0], d = [.643, -.766], auf = (t, z = 0, q = 0) => x(S[0] + d[0] * t + .766 * q, S[1] + d[1] * t + .643 * q, z);
  ell('kopf', x(.076, 1.665, 0), [.01, .026, .017]);
  ell('becken', x(.075, .915, -.05), [.082, .088, .075], 'po');
  for (const y of [1.2, 1.13, 1.06, 1.0]) ell(y > 1.18 ? 'brustkorb' : 'taille', x(.034, y, .068), [.036, .036, .026], 'bauch');
  ell('brustkorb', x(.074, 1.335, .066), [.08, .058, .046], 'brust'); ell('brustkorb', x(.1, 1.365, .05), [.07, .045, .04], 'brust');
  ell('brustkorb', x(.108, 1.24, -.035), [.058, .135, .062], 'ruecken'); ell('brustkorb', x(.06, 1.32, -.068), [.07, .09, .04], 'ruecken');
  kegel('brustkorb', x(.03, 1.515, -.02), x(.14, 1.455, -.012), .036, .036, 'nacken'); ell('brustkorb', x(.04, 1.42, -.06), [.055, .06, .035], 'nacken');
  ell('taille', x(.036, 1.09, -.062), [.03, .11, .032], 'strecker');
  ell('schulter' + k, x(.2, 1.43, .01), [.06, .062, .058], 'schulter'); ell('schulter' + k, x(.198, 1.425, -.036), [.048, .05, .038], 'hintere'); kegel('schulter' + k, x(.19, 1.43, .012), auf(.12, .012, .012), .055, .036, 'schulter');
  kegel('oberarm' + k, auf(.04), auf(.27), .043, .035); kegel('oberarm' + k, auf(.11, .022), auf(.215, .022), .035, .031, 'bizeps'); kegel('oberarm' + k, auf(.08, -.022), auf(.2, -.022), .037, .031, 'trizeps');
  kegel('ellbogen' + k, auf(.28, -.004), auf(.3, -.004), .036, .036); kegel('unterarm' + k, auf(.33, .004), auf(.41, .002), .041, .035); kegel('unterarm' + k, auf(.33), auf(.55), .038, .024);
  kegel('unterarm' + k, auf(.585, .012), auf(.645, .012), .031, .033); kegel('unterarm' + k, auf(.6, .036), auf(.64, .046), .015, .013);
  const B = (y, z = 0, a = .098) => x(a, y, z);
  kegel('huefte' + k, B(.93), B(.86), .086, .084); kegel('oberschenkel' + k, B(.84), B(.56), .08, .049);
  kegel('oberschenkel' + k, B(.82, .026, .11), B(.6, .022, .108), .056, .042, 'quadrizeps'); kegel('oberschenkel' + k, B(.68, .024, .082), B(.57, .018, .078), .036, .033, 'quadrizeps'); kegel('oberschenkel' + k, B(.8, -.032), B(.6, -.022), .053, .037, 'beinrueck');
  kegel('knie' + k, B(.52, .006), B(.48, .006), .05, .046); kegel('schienbein' + k, B(.45), B(.12), .044, .03); kegel('schienbein' + k, B(.41, -.026), B(.31, -.022), .046, .035, 'waden'); kegel('schienbein' + k, B(.12), B(.08), .031, .033);
  kegel('fuss' + k, B(.055, -.035), B(.05, .02), .045, .046); kegel('fuss' + k, B(.05, .02), B(.034, .15, .104), .046, .036);
}
const lang = v => Math.hypot(v[0], v[1], v[2]);
function dist(t, p) {
  if (t.r) { const q = [0, 1, 2].map(i => (p[i] - t.a[i]) / t.r[i]), g = [0, 1, 2].map(i => q[i] / t.r[i]), l = lang(q); return l < 1e-6 ? -Math.min(...t.r) : l * (l - 1) / lang(g); }
  const ab = [0, 1, 2].map(i => t.c[i] - t.a[i]), ap = [0, 1, 2].map(i => p[i] - t.a[i]), h = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return lang([0, 1, 2].map(i => ap[i] - ab[i] * h)) - (t.r1 + (t.r2 - t.r1) * h);
}
const seite = t => t.b.endsWith('R') ? 1 : t.b.endsWith('L') ? -1 : 0, bein = t => /huefte|schenkel|knie|schien|fuss/.test(t.b), KK = .016;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function sdf(p) { /* Beine werden getrennt vereinigt, damit sie nicht zusammenwachsen */
  let r = 9, bR = 9, bL = 9; for (const t of T) { const d = dist(t, p); if (bein(t)) { if (seite(t) > 0) bR = smin(bR, d, KK * 1.6); else bL = smin(bL, d, KK * 1.6); } else r = smin(r, d, /kopf/.test(t.b) ? .024 : t.m === 'bauch' ? .012 : KK * 1.5); }
  return Math.max(smin(r, Math.min(bR, bL), .035), .006 - p[1]);
}
const h = .0118, min = [-.72, -.03, -.17], N = [122, 156, 32], D = new Float32Array(N[0] * N[1] * N[2]), id = (i, j, k) => i + N[0] * (j + N[1] * k);
for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) D[id(i, j, k)] = sdf([min[0] + i * h, min[1] + j * h, min[2] + k * h]);
const V = [], VI = new Int32Array(D.length).fill(-1), I = [];
for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
  const e = []; const ecke = c => D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))];
  for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b)) { const a = ecke(c), z = ecke(c | b); if (a < 0 !== z < 0) { const t = a / (a - z), q = [c & 1, c >> 1 & 1, c >> 2]; q[b >> 1] += t; e.push(q); } }
  if (e.length) { VI[id(i, j, k)] = V.length; V.push([i, j, k].map((o, a) => min[a] + h * (o + e.reduce((s, q) => s + q[a], 0) / e.length))); }
}
for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const s = D[id(i, j, k)] < 0; [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((a, n) => { if (s === D[id(i + a[0], j + a[1], k + a[2])] < 0) return; const u = [[0, 1, 0], [0, 0, 1], [1, 0, 0]][n], v = [[0, 0, 1], [1, 0, 0], [0, 1, 0]][n], g = (x, y) => VI[id(i - x * u[0] - y * v[0], j - x * u[1] - y * v[1], k - x * u[2] - y * v[2])], q = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)]; s ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]); }); }
const grad = p => { const e = .002, g = [0, 1, 2].map(a => { const x = [...p], y = [...p]; x[a] += e; y[a] -= e; return sdf(x) - sdf(y); }), l = lang(g) || 1; return g.map(v => v / l); };
const n = V.length, pos = new Int16Array(n * 3), nor = new Int8Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), mu = new Uint8Array(n * 2);
V.forEach((p, i) => {
  for (let r = 0; r < 3; r++) { const d = sdf(p), g = grad(p); p = p.map((v, a) => v - g[a] * d * .8); } const g = grad(p);
  for (let a = 0; a < 3; a++) { pos[i * 3 + a] = Math.round(p[a] * 10000); nor[i * 3 + a] = Math.round(g[a] * 127); }
  const w = {}; let dm = 9, bm = 9, m = 0; const ds = T.map(t => { const s = seite(t); return s && s * p[0] < -.004 ? 9 : dist(t, p); }); dm = Math.min(...ds);
  ds.forEach((d, j) => { const q = Math.max(0, 1 - (d - dm) / .034) ** 2, b = KNOCHEN.indexOf(T[j].b); w[b] = Math.max(w[b] || 0, q); if (T[j].m && d < bm) { bm = d; m = MUSKELN.indexOf(T[j].m); } });
  const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), su = l.reduce((s, x) => s + x[1], 0); let rest = 255; l.forEach(([b, v], j) => { si[i * 4 + j] = +b; const q = j === l.length - 1 ? rest : Math.min(rest, Math.round(v / su * 255)); sw[i * 4 + j] = q; rest -= q; });
  mu[i * 2] = m; mu[i * 2 + 1] = Math.round(255 * Math.max(0, Math.min(1, 1 - (bm - dm) / .012)));
});
const kopf = new Uint32Array([n, I.length]), idx = new Uint16Array(I); if (n > 65535) throw new Error('zu fein');
const teile = [kopf, pos, nor, si, sw, mu, idx].map(a => { const b = Buffer.from(a.buffer); return Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); });
fs.writeFileSync(new URL('../data/figur.bin', import.meta.url), Buffer.concat(teile)); console.log(n, 'Punkte', I.length / 3, 'Dreiecke', I.includes(-1));
