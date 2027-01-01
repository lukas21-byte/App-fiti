/* Baut die Hauptfigur: node scripts/held-bauen.mjs → scripts/held.bin (nur zum Rendern, die App lädt fertige Bilder)
   Ein Körper, zwei Formen: schlank und Feldsack. Jeder Punkt kennt beide Positionen, die App mischt dazwischen. Dazu drei Frisuren. */
import fs from 'node:fs';
export const KN = ['becken', 'brust', 'kopf', 'armR', 'unterR', 'armL', 'unterL', 'beinR', 'schienR', 'beinL', 'schienL'];
const lang = v => Math.hypot(...v), smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const ell = (b, a, r, k = .05) => ({ b, a, r, k }), keg = (b, a, c, r1, r2, k = .04) => ({ b, a, c, r1, r2, k });
function d(t, p) {
  if (t.r) { const q = [0, 1, 2].map(i => (p[i] - t.a[i]) / t.r[i]), g = [0, 1, 2].map(i => q[i] / t.r[i]), l = lang(q); return l < 1e-6 ? -Math.min(...t.r) : l * (l - 1) / lang(g); }
  const ab = [0, 1, 2].map(i => t.c[i] - t.a[i]), ap = [0, 1, 2].map(i => p[i] - t.a[i]), h = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return lang([0, 1, 2].map(i => ap[i] - ab[i] * h)) - (t.r1 + (t.r2 - t.r1) * h);
}
/* Arme im Rohzustand fast waagerecht, damit der Bauch Platz hat */
const SCH = [.17, .985, 0], AD = [.94, -.34, 0], auf = (t, y = 0, z = 0) => [SCH[0] + AD[0] * t, SCH[1] + AD[1] * t + y, z];
function koerper(f) { /* f: 0 schlank, 1 Feldsack */
  const m = (a, b) => a + (b - a) * f, T = [];
  T.push(ell('becken', [0, .53, 0], [m(.14, .33), m(.11, .17), m(.105, .29)], .06), ell('becken', [0, m(.66, .65), m(.005, .07)], [m(.118, .41), m(.15, .25), m(.09, .37)], .07), ell('brust', [0, .86, m(0, .02)], [m(.192, .27), m(.168, .22), m(.12, .22)], .07));
  T.push(ell('kopf', [0, 1.345, 0], [m(.212, .25), m(.232, .232), m(.212, .235)], .05), ell('kopf', [0, m(1.25, 1.215), m(.04, .05)], [m(.15, .245), m(.12, .13), m(.15, .2)], .07), keg('kopf', [0, 1.0, 0], [0, 1.17, 0], m(.062, .17), m(.064, .2), .05), ell('kopf', [0, 1.315, m(.222, .252)], [.034, .028, .03], .02));
  for (const s of [1, -1]) {
    const k = s > 0 ? 'R' : 'L', x = a => [a[0] * s, a[1], a[2]];
    T.push(ell('brust', x([m(.075, .11), .9, m(.07, .15)]), [m(.098, .13), m(.07, .095), m(.062, .1)], .04));
    T.push(ell('kopf', x([m(.216, .252), 1.325, 0]), [.03, .05, .042], .02));
    T.push(ell('brust', x(auf(.02)), [m(.082, .11), m(.078, .1), m(.078, .1)], .05), keg('arm' + k, x(auf(.03)), x(auf(.2)), m(.07, .098), m(.058, .084)), ell('arm' + k, x(auf(.12, m(.022, 0))), [m(.078, .09), m(.06, .09), m(.062, .09)], .03));
    T.push(keg('unter' + k, x(auf(.22)), x(auf(.38)), m(.05, .082), m(.041, .055)), ell('unter' + k, x(auf(.45)), [.068, .058, .064], .03), ell('unter' + k, x(auf(.42, .015, .055)), [.026, .024, .032], .02));
    const B = m(.085, .14);
    T.push(keg('bein' + k, x([B, .5, 0]), x([B, .29, 0]), m(.086, .15), m(.064, .118), .05), keg('schien' + k, x([B, .27, 0]), x([B, .1, 0]), m(.06, .108), m(.046, .07), .04));
    T.push(keg('schien' + k, x([B, .062, -.03]), x([B + .008, .052, .1]), .066, .062, .03), ell('schien' + k, x([B + .006, .03, .035]), [.078, .032, .125], .02));
  }
  return T;
}
const KOPF = t => t.b === 'kopf', BEIN = t => /bein|schien/.test(t.b);
function sdf(T) { return p => { let r = 9, L = 9, R = 9; for (const t of T) { const q = d(t, p); if (BEIN(t)) { if (t.b.endsWith('R')) R = smin(R, q, t.k); else L = smin(L, q, t.k); } else r = smin(r, q, t.k); } return Math.max(smin(r, Math.min(L, R), .05), .002 - p[1]); }; }
const grad = (S, p, e = .003) => { const g = [0, 1, 2].map(a => { const x = [...p], y = [...p]; x[a] += e; y[a] -= e; return S(x) - S(y); }), l = lang(g) || 1; return g.map(v => v / l); };
function netz(S, min, N, h) {
  const D = new Float32Array(N[0] * N[1] * N[2]), id = (i, j, k) => i + N[0] * (j + N[1] * k), V = [], VI = new Int32Array(D.length).fill(-1), I = [];
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) D[id(i, j, k)] = S([min[0] + i * h, min[1] + j * h, min[2] + k * h]);
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) { const e = [], ec = c => D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b)) { const a = ec(c), z = ec(c | b); if (a < 0 !== z < 0) { const q = [c & 1, c >> 1 & 1, c >> 2]; q[b >> 1] += a / (a - z); e.push(q); } } if (e.length) { VI[id(i, j, k)] = V.length; V.push([i, j, k].map((o, a) => min[a] + h * (o + e.reduce((s, q) => s + q[a], 0) / e.length))); } }
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const s = D[id(i, j, k)] < 0; [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((a, n) => { if (s === D[id(i + a[0], j + a[1], k + a[2])] < 0) return; const u = [[0, 1, 0], [0, 0, 1], [1, 0, 0]][n], v = [[0, 0, 1], [1, 0, 0], [0, 1, 0]][n], g = (x, y) => VI[id(i - x * u[0] - y * v[0], j - x * u[1] - y * v[1], k - x * u[2] - y * v[2])], q = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)]; s ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]); }); }
  return { V: V.map(p => { for (let r = 0; r < 3; r++) { const q = S(p), g = grad(S, p); p = p.map((v, a) => v - g[a] * q * .8); } return p; }), I };
}
/* ---- Körper ---- */
const dünn = koerper(0), dick = koerper(1), S0 = sdf(dünn), S1 = sdf(dick), { V, I } = netz(S0, [-.72, -.02, -.3], [112, 125, 48], .0129), n = V.length;
const nb = V.map(() => new Set()); for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nb[I[i + a]].add(I[i + b]); nb[I[i + b]].add(I[i + a]); }
const N0 = V.map(p => grad(S0, p)), istK = p => p[1] > 1.135, hals = p => p[1] > 1.045 && p[1] <= 1.135;
const SK = sdf(dick.filter(KOPF)), SR = sdf(dick.filter(t => !KOPF(t))), SH = p => { let r = 9; const t = dick.find(t => t.a[1] === 1 && t.c); return d(t, [p[0], Math.min(p[1], 1.12), p[2]]); };
const S1v = p => istK(p) ? SK : hals(p) ? SH : SR;
let W = V.map((p, i) => { /* Strahl nach außen bis zur dicken Form */
  const t = Math.abs(p[0]) < .2 && p[1] > .42 && p[1] < 1.02 ? .55 : 0, ra = [p[0], 0, p[2] * 1.4], l = lang(ra) || 1, Sx = S1v(p), g = hals(p) ? ra.map(v => v / l) : N0[i].map((v, a) => (a === 1 && p[1] > .96 && !istK(p) ? .35 * v : v) * (1 - t) + ra[a] / l * t), gl = lang(g); let q = [...p], w = 0;
  for (let s = 0; s < 60 && w < .5; s++) { const f = Sx(q); if (f > -.0008) break; const c = Math.max(.001, -f * .8); w += c; q = q.map((v, a) => v + g[a] / gl * c); } return q.map((v, a) => v - p[a]);
});
for (let r = 0; r < 14; r++) W = W.map((w, i) => { const l = [...nb[i]]; return w.map((v, a) => v * .5 + .5 * l.reduce((s, j) => s + W[j][a], 0) / l.length); });
const V1 = V.map((p, i) => { let q = p.map((v, a) => v + W[i][a]); for (let r = 0; r < 4; r++) { if (p[1] > 1.02 && p[1] < 1.17) break; const Sx = S1v(p), f = Sx(q), g = grad(Sx, q); q = q.map((v, a) => v - g[a] * f * .7); } return q; }), N1 = V1.map(() => [0, 0, 0]); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [V1[I[i]], V1[I[i + 1]], V1[I[i + 2]]], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let k = 0; k < 3; k++) N1[I[i + k]] = N1[I[i + k]].map((v, j) => v + q[j]); } N1.forEach((v, i) => { const l = lang(v) || 1; N1[i] = v.map(x => x / l); }); { const z = N1.reduce((s, v, i) => s + v[0] * N0[i][0] + v[1] * N0[i][1] + v[2] * N0[i][2], 0); if (z < 0) N1.forEach((v, i) => { N1[i] = v.map(x => -x); }); }
const teile = [], rein = a => { const b = Buffer.from(a.buffer); teile.push(b, Buffer.alloc((4 - b.length % 4) % 4)); };
const q16 = L => Int16Array.from(L.flat(), v => Math.round(v * 10000)), q8 = L => Int8Array.from(L.flat(), v => Math.round(v * 127));
/* Gewichte getrennt für schlank und dick: sonst hängt beim Feldsack die Bauchhaut an den Armen */
function gewichte(P, prim) {
  const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  P.forEach((p, i) => { const w = {}, ds = prim.map(t => { const s = /R$/.test(t.b) ? 1 : /L$/.test(t.b) ? -1 : 0; return s && s * p[0] < -.004 ? 9 : d(t, p); }), m = Math.min(...ds); ds.forEach((q, j) => { const g = Math.max(0, 1 - (q - m) / .07) ** 2, b = KN.indexOf(prim[j].b); w[b] = Math.max(w[b] || 0, g); }); const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), su = l.reduce((s, x) => s + x[1], 0); let re = 255; l.forEach(([b, v], j) => { si[i * 4 + j] = +b; const g = j === l.length - 1 ? re : Math.min(re, Math.round(v / su * 255)); sw[i * 4 + j] = g; re -= g; }); });
  return [si, sw];
}
const [si, sw] = gewichte(V, dünn), [si2, sw2] = gewichte(V1, dick);
/* ---- Frisuren: Schale um den Kopf, aus der das Gesicht ausgeschnitten ist ---- */
const schnitt = (a, b, k) => -smin(-a, -b, k), kopf = ell('k', [0, 1.35, -.012], [.236, .25, .236]);
const frisur = {
  bro: p => { const w = .011 * Math.sin(p[0] * 52 + p[2] * 18) * Math.sin(p[2] * 46); let r = schnitt(d(kopf, p) + w, 1.395 - p[1] + Math.max(0, p[2]) * .34 - Math.max(0, -p[2]) * .62, .03); r = smin(r, d(keg('', [-.05, 1.56, .09], [.07, 1.6, .15], .05, .024), p), .05); return smin(r, d(keg('', [.07, 1.57, .04], [.15, 1.6, .06], .045, .02), p), .05); },
  minh: p => { const r = schnitt(d(kopf, p), 1.405 - p[1] + Math.max(0, p[2]) * .18 - Math.max(0, -p[2]) * .75, .025); return smin(smin(r, d(keg('', [-.13, 1.53, .1], [.12, 1.56, .17], .05, .05), p), .05), d(keg('', [.08, 1.56, .15], [.2, 1.47, .13], .045, .022), p), .04); },
  linh: p => { const a = [Math.abs(p[0]), p[1], p[2]], dk = ell('', [0, 1.35, -.015], [.25, .258, .25]); let r = schnitt(d(dk, p), 1.43 - p[1] + Math.max(0, p[2]) * .1 - Math.max(0, .1 - p[2]) * 1.6, .03); r = smin(r, d(keg('', [.2, 1.4, -.02], [.235, 1.05, .02], .066, .05), a), .05); r = smin(r, d(keg('', [.235, 1.05, .02], [.2, .88, .1], .05, .022), a), .04); return smin(r, d(ell('', [0, 1.2, -.19], [.2, .25, .08]), p), .06); }
};
const H = Object.values(frisur).map(S => { const m = netz(S, [-.34, .84, -.34], [46, 56, 46], .0148); return { ...m, N: m.V.map(p => grad(S, p)) }; });
rein(new Uint32Array([n, I.length, ...H.flatMap(m => [m.V.length, m.I.length])])); rein(q16(V)); rein(q16(V1)); rein(q8(N0)); rein(q8(N1)); rein(si); rein(sw); rein(new Uint16Array(I)); H.forEach(m => { rein(q16(m.V)); rein(q8(m.N)); rein(new Uint16Array(m.I)); }); rein(si2); rein(sw2);
fs.writeFileSync(new URL('./held.bin', import.meta.url), Buffer.concat(teile)); console.log(n, I.length / 3, H.map(m => m.V.length));
