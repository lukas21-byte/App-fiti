/* 3D-Figur für die Übungen. Wird erst geladen, wenn eine Übung geöffnet wird. */
import * as THREE from 'three';
import { BEWEGUNGEN } from './bewegungen.js';
const KNOCHEN = ['becken', 'taille', 'brustkorb', 'kopf', ...['R', 'L'].flatMap(s => ['schulter', 'oberarm', 'ellbogen', 'unterarm', 'huefte', 'oberschenkel', 'knie', 'schienbein', 'fuss'].map(k => k + s))];
const MUSKELN = ['', 'brust', 'ruecken', 'nacken', 'schulter', 'hintere', 'bizeps', 'trizeps', 'bauch', 'strecker', 'po', 'quadrizeps', 'beinrueck', 'waden'];
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180;
const OA = .29, UA = .345, OS = .42, US = .42; /* Oberarm, Unterarm bis Griff, Oberschenkel, Schienbein */
const dA = v3(.643, -.766, 0);
/* Ruheposition je Knochen: Gelenkpunkt */
const RUHE = { becken: [0, .92, 0], taille: [0, 1.12, 0], brustkorb: [0, 1.12, 0], kopf: [0, 1.49, 0] };
for (const [k, s] of [['R', 1], ['L', -1]]) { const S = v3(.185, 1.43, 0), E = S.clone().addScaledVector(dA, OA); RUHE['schulter' + k] = RUHE['oberarm' + k] = [s * S.x, S.y, 0]; RUHE['ellbogen' + k] = RUHE['unterarm' + k] = [s * E.x, E.y, 0]; RUHE['huefte' + k] = RUHE['oberschenkel' + k] = [s * .098, .92, 0]; RUHE['knie' + k] = RUHE['schienbein' + k] = [s * .098, .5, 0]; RUHE['fuss' + k] = [s * .098, .08, 0]; }

const basis = (y, x) => { const Y = y.clone().normalize(), X = x.clone().addScaledVector(Y, -x.dot(Y)).normalize(); return new THREE.Matrix4().makeBasis(X, Y, v3().crossVectors(X, Y)); };
const dreh = (y0, x0, y1, x1) => new THREE.Quaternion().setFromRotationMatrix(basis(y1, x1).multiply(basis(y0, x0).invert()));
const winkel = a => v3(0, Math.cos(a * RAD), Math.sin(a * RAD)); /* 0 aufrecht, + nach vorn, -90 auf dem Rücken */

/* ---- Rechenhilfen für die Bewegungen ---- */
const mix = (a, b, u) => a + (b - a) * u, mixA = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
function rumpf(p) { const a0 = p.a ?? 0, a1 = p.a1 ?? a0, P = v3(0, p.P[0], p.P[1]), W = P.clone().addScaledVector(winkel(a0), .2), hoch = winkel(a1), S = W.clone().addScaledVector(hoch, .31); return { P, W, S, hoch, vor: v3(0, -hoch.z, hoch.y), a0, a1 }; }
function lokal(p, x, h, v) { const r = rumpf(p), q = r.S.clone().addScaledVector(r.hoch, h).addScaledVector(r.vor, v); return [x, q.y, q.z]; }
/* Arm aus Richtungen (seitlich, hoch, vor) im Rumpf: liefert Griff und Ellbogen */
function arm(p, oa, ua) { const r = rumpf(p), f = d => { const v = v3(...d).normalize(); return v3(v.x, 0, 0).addScaledVector(r.hoch, v.y).addScaledVector(r.vor, v.z); }, E = r.S.clone().add(v3(.185, 0, 0)).addScaledVector(f(oa), OA), H = E.clone().addScaledVector(f(ua), UA); return { E: E.toArray(), H: H.toArray() }; }
/* Bein aus Winkeln: 0 = nach vorn, 90 = nach unten, 180 = nach hinten */
function bein(p, os, us, x = .11) { const K = [x, p.P[0] - Math.sin(os * RAD) * OS, p.P[1] + Math.cos(os * RAD) * OS]; return { K, F: [x, K[1] - Math.sin(us * RAD) * US, K[2] + Math.cos(us * RAD) * US], s: 90 - us }; }
const H = { mix, mixA, rumpf, lokal, arm, bein, RAD };

function ik(A, Z, pol, l1, l2) { const d = Z.clone().sub(A), L = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + .01), (l1 + l2) * .999), n = d.normalize(), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), q = pol.clone().addScaledVector(n, -pol.dot(n)).normalize(); return { G: A.clone().addScaledVector(n, a).addScaledVector(q, h), Z: A.clone().addScaledVector(n, L), q }; }

let koerperDaten;
async function laden() {
  if (koerperDaten) return koerperDaten;
  const r = await fetch(`${process.env.NEXT_PUBLIC_BASIS ?? ''}/data/figur.bin`); if (!r.ok) throw new Error('Figur fehlt'); const b = await r.arrayBuffer(), [n, ni] = new Uint32Array(b, 0, 2); let o = 8;
  const nimm = (K, l) => { const a = new K(b, o, l); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  const p = nimm(Int16Array, n * 3), nor = nimm(Int8Array, n * 3), si = nimm(Uint8Array, n * 4), sw = nimm(Uint8Array, n * 4), mu = nimm(Uint8Array, n * 2), idx = nimm(Uint16Array, ni);
  return koerperDaten = { pos: Float32Array.from(p, x => x / 10000), nor, si, sw, mu, idx, n };
}

const FARBE = { haut: 0xE9D3BE, hose: 0x10292C, schuh: 0xFFFFFF, an: 0xFF4B2B, mit: 0xFFB03A, metall: 0xB9C9CA, rahmen: 0xF4FAF6, polster: 0x0E2A2E, gewicht: 0x22383B, griff: 0x0A2226, akzent: 0xFFC83D };
function koerper(d) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(d.si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(d.sw, 4, true)); g.setAttribute('ruhe', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('glut', new THREE.BufferAttribute(new Uint8Array(d.n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(d.idx, 1));
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .62 }), uni = { puls: { value: 1 } };
  const c = h => { const k = new THREE.Color(h); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
  m.onBeforeCompile = s => { s.uniforms.puls = uni.puls; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ruhe; attribute vec2 glut; varying vec3 vR; varying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = ruhe; vG = glut;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float puls; varying vec3 vR; varying vec2 vG;').replace('#include <color_fragment>', `
      vec3 f = ${c(FARBE.haut)}; float ax = abs(vR.x);
      if (vR.y > .725 && vR.y < 1.015 && ax < .24) f = ${c(FARBE.hose)}; if (vR.y > .725 && vR.y < .74 && ax < .24) f = ${c(FARBE.akzent)};
      if (vR.y < .098) f = vR.y < .022 ? ${c(FARBE.an)} : ${c(FARBE.schuh)}; else if (vR.y < .19) f = ${c(FARBE.rahmen)};
      if (vR.y > 1.70 && vR.y < 1.725) f = ${c(FARBE.an)}; else if (vR.y >= 1.725 || (vR.y > 1.655 && vR.z < -.012 && ax < .09)) f = ${c(0x3B2418)};
      if (vR.z > .07 && vR.y > 1.655 && vR.y < 1.685 && abs(ax - .03) < .0085 && abs(vR.y - 1.672) < .0085) f = vec3(.02);
      f = mix(f, ${c(FARBE.mit)}, smoothstep(.3, .7, vG.y) * .8); f = mix(f, ${c(FARBE.an)}, smoothstep(.3, .7, vG.x) * mix(.72, 1., puls)); diffuseColor.rgb = f;`); };
  const kn = KNOCHEN.map(n => { const b = new THREE.Bone(); b.position.set(...RUHE[n]); return b; }), mesh = new THREE.SkinnedMesh(g, m); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const gr = new THREE.Group(); kn.forEach(b => gr.add(b)); gr.add(mesh); gr.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(kn, KNOCHEN.map(n => new THREE.Matrix4().makeTranslation(...RUHE[n].map(x => -x)))), new THREE.Matrix4());
  return { gr, uni, kn: Object.fromEntries(KNOCHEN.map((n, i) => [n, kn[i]])), glut(an, mit) { const a = g.attributes.glut, A = new Set(an), M = new Set(mit); for (let i = 0; i < d.n; i++) { const m = MUSKELN[d.mu[i * 2]], w = d.mu[i * 2 + 1]; a.array[i * 2] = A.has(m) ? w : 0; a.array[i * 2 + 1] = M.has(m) ? w : 0; } a.needsUpdate = true; } };
}
const Q0 = new THREE.Quaternion(), X = v3(1, 0, 0), HOCH = v3(0, 1, 0);
function stellen(k, p) {
  const r = rumpf(p), q0 = dreh(HOCH, X, winkel(r.a0), X), q1 = dreh(HOCH, X, winkel(r.a1), X), setze = (n, o, q) => { k.kn[n].position.copy(o); k.kn[n].quaternion.copy(q); };
  setze('becken', r.P, q0); setze('taille', r.W, q0.clone().slerp(q1, .5)); setze('brustkorb', r.W, q1); setze('kopf', r.S.clone().addScaledVector(r.hoch, .06), dreh(HOCH, X, winkel(p.k ?? r.a1), X)); const aus = {};
  for (const [s, sg] of [['R', 1], ['L', -1]]) {
    const sp = v3(sg, 1, 1), w = (n, std) => { const q = s === 'L' && p[n + 'L'] !== undefined ? p[n + 'L'] : p[n]; return q === undefined ? std : q; }, vek = a => v3(...a).multiply(sp);
    let hg = vek(w('H', lokal(p, .24, -.58, .06))); const heben = Math.max(0, hg.clone().sub(r.S).normalize().dot(r.hoch) - .2) * .05, S = r.S.clone().add(v3(sg * .185, 0, 0)).addScaledVector(r.hoch, heben), e = w('E'), pol = e ? vek(e).sub(S.clone().add(hg).multiplyScalar(.5)) : vek(w('e', [.2, -.3, -1]));
    const A = ik(S, hg, pol, OA, UA), oa = A.G.clone().sub(S).normalize(), ua = A.Z.clone().sub(A.G).normalize(), n1 = v3().crossVectors(oa, A.q), n0 = v3().crossVectors(v3(sg * dA.x, dA.y, 0), v3(0, 0, -1)), dir0 = v3(sg * dA.x, dA.y, 0);
    const qo = dreh(dir0, n0, oa, n1), qu = dreh(dir0, n0, ua, n1); setze('schulter' + s, S, q1.clone().slerp(qo, .5)); setze('oberarm' + s, S, qo); setze('ellbogen' + s, A.G, qo.clone().slerp(qu, .5)); setze('unterarm' + s, A.G, qu);
    const Hh = v3(sg * .098, 0, 0).add(r.P), B = ik(Hh, vek(w('F', [.11, .08, 0])), vek(w('K') ? w('K') : w('n', [.12, .1, 1])).sub(w('K') ? Hh : v3()), OS, US), os = B.G.clone().sub(Hh).normalize(), us = B.Z.clone().sub(B.G).normalize(), m1 = v3().crossVectors(os, B.q), U = v3(0, -1, 0), m0 = v3(-1, 0, 0).negate();
    const qb0 = v3().crossVectors(U, v3(0, 0, 1)), qO = dreh(U, qb0, os, m1), qS = dreh(U, qb0, us, m1); setze('huefte' + s, Hh, q0.clone().slerp(qO, .5)); setze('oberschenkel' + s, Hh, qO); setze('knie' + s, B.G, qO.clone().slerp(qS, .5)); setze('schienbein' + s, B.G, qS);
    const sf = w('s', 0) * RAD; setze('fuss' + s, B.Z, dreh(v3(0, 0, 1), X, v3(sg * .1, Math.sin(sf), Math.cos(sf)), X)); aus['H' + s] = A.Z; aus['E' + s] = A.G; aus['F' + s] = B.Z; aus['K' + s] = B.G;
  }
  return { ...aus, S: r.S, P: r.P, hoch: r.hoch, vor: r.vor };
}

/* ---- Geräte-Baukasten ---- */
function baukasten(gr) {
  const mat = {}, M = f => mat[f] || (mat[f] = new THREE.MeshStandardMaterial({ color: FARBE[f], roughness: f === 'metall' ? .3 : .55, metalness: f === 'metall' ? .55 : 0 }));
  const da = (geo, f) => { const m = new THREE.Mesh(geo, M(f)); m.castShadow = m.receiveShadow = true; gr.add(m); return m; };
  const rund = (b, h, t, r = .025) => { const s = new THREE.Shape(), x = b / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.002, t - .02), bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -Math.max(.002, t - .02) / 2); return g; };
  const zw = new THREE.Vector3(), stab = (r, f) => { const m = da(new THREE.CylinderGeometry(r, r, 1, 14), f); return (a, b) => { const A = a.isVector3 ? a : v3(...a), B = b.isVector3 ? b : v3(...b); zw.subVectors(B, A); m.scale.set(1, Math.max(.001, zw.length()), 1); m.quaternion.setFromUnitVectors(HOCH, zw.clone().normalize()); m.position.addVectors(A, B).multiplyScalar(.5); }; };
  const K = {
    THREE, v3, polster(b, h, t, pos, rx = 0, f = 'polster') { const m = da(rund(b, h, t), f); m.position.set(...pos); m.rotation.x = rx * RAD; return m; }, stab, rohr(a, b, r = .024, f = 'rahmen') { stab(r, f)(a, b); },
    rolle(r, l, f = 'polster') { const m = da(new THREE.CylinderGeometry(r, r, l, 20), f); m.rotation.z = Math.PI / 2; return m; }, scheibe(r, t, f = 'gewicht') { return K.rolle(r, t, f); },
    sitz(y, z = 0, t = .4) { K.polster(.36, t, .08, [0, y - .13, z + .06], 90); K.rohr([0, y - .16, z + .05], [0, .02, z + .05], .035); K.rohr([-.22, .02, z + .05], [.22, .02, z + .05], .025); },
    lehne(p, l = .62) { const r = rumpf(p), c = r.P.clone().addScaledVector(r.hoch, l / 2 - .02).addScaledVector(r.vor, -.165); K.polster(.32, l, .07, c.toArray(), r.a0); },
    turm(z, h = 2.2, x = 0) { for (const s of [-.17, .17]) K.rohr([x + s, 0, z], [x + s, h, z], .022); K.rohr([x - .17, h, z], [x + .17, h, z], .022); K.rohr([x - .25, .02, z], [x + .25, .02, z], .03); const pl = [...Array(9)].map((_, i) => { const m = da(rund(.3, .055, .12, .01), i === 4 ? 'akzent' : 'gewicht'); m.position.set(x, .1 + i * .064, z); return m; }), seil = stab(.006, 'griff'); return u => { pl.forEach((m, i) => { m.position.y = .1 + i * .064 + (i >= 4 ? u * .42 : 0); }); seil([x, pl[8].position.y, z], [x, h, z]); }; },
    hantel() { const g = new THREE.Group(), a = (r, l, x, f) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 20), M(f)); m.rotation.z = Math.PI / 2; m.position.x = x; m.castShadow = true; g.add(m); }; a(.015, .2, 0, 'metall'); for (const s of [-1, 1]) { a(.062, .05, s * .085, 'gewicht'); a(.05, .03, s * .125, 'akzent'); } gr.add(g); return (p, ry = 0, rz = 0) => { g.position.copy(p); g.rotation.set(0, ry * RAD, rz * RAD); }; },
    stange(l = .55, d = 0) { const s = stab(.014, 'metall'), sch = d ? [-1, 1].map(q => [q, K.scheibe(d, .05), K.scheibe(d * .72, .04, 'akzent')]) : []; return (a, b) => { const m = v3().addVectors(a, b).multiplyScalar(.5); s([-l, m.y, m.z], [l, m.y, m.z]); sch.forEach(([q, x, y]) => { x.position.set(q * (l - .1), m.y, m.z); y.position.set(q * (l - .05), m.y, m.z); }); return m; }; },
    matte(z = 0, l = 1.9) { K.polster(.72, l, .03, [0, .012, z], 90, 'gewicht'); }, bank(y, z, l) { K.polster(.3, l, .08, [0, y - .04, z], 90); for (const q of [-.35, .35]) { K.rohr([0, y - .08, z + q * l], [0, .02, z + q * l], .03); K.rohr([-.2, .02, z + q * l], [.2, .02, z + q * l], .025); } }
  }; return K;
}

/* ---- Bühne ---- */
let B = null;
async function buehne() {
  if (B) return B; const d = await laden(), r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const sz = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 30); sz.add(new THREE.HemisphereLight(0xffffff, 0x9fb0c8, 2)); const l = new THREE.DirectionalLight(0xfff3df, 2.3); l.position.set(2.2, 4, 2.6); l.castShadow = true; l.shadow.mapSize.set(768, 768); Object.assign(l.shadow.camera, { left: -1.8, right: 1.8, top: 2.2, bottom: -1.6, near: .5, far: 9 }); l.shadow.bias = -.0006; l.shadow.normalBias = .02; sz.add(l); const l2 = new THREE.DirectionalLight(0x8ED8E8, 1.1); l2.position.set(-3, 2, -2.5); sz.add(l2);
  const bo = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, .05, 72), new THREE.MeshStandardMaterial({ color: 0xD5E1F1, roughness: .95 })); bo.position.y = -.026; bo.receiveShadow = true; sz.add(bo);
  const k = koerper(d); sz.add(k.gr); return B = { r, sz, cam, k, geraet: null, bo };
}
const sanft = t => t * t * (3 - 2 * t);
/* Zeitplan einer Wiederholung: zügig drücken, kurz halten, langsam zurück */
function takt(b, t) {
  if (b.art === 'kreis') return { u: (t / (b.dauer || 1.6)) % 1, text: b.text?.[0] || '' }; if (b.art === 'halten') return { u: .5 + .5 * Math.sin(t * 1.7), text: 'Halten und ruhig atmen' };
  const T1 = 1.15, H1 = .55, T2 = 2.3, H2 = .4, x = t % (T1 + H1 + T2 + H2), tx = b.text || ['Drücken', 'Langsam zurück'];
  if (b.abFirst) { if (x < T2) return { u: 1 - sanft(x / T2), text: tx[1] }; if (x < T2 + H2) return { u: 0, text: tx[2] || 'Kurz halten' }; if (x < T2 + H2 + T1) return { u: sanft((x - T2 - H2) / T1), text: tx[0] }; return { u: 1, text: tx[0] }; }
  if (x < T1) return { u: sanft(x / T1), text: tx[0] }; if (x < T1 + H1) return { u: 1, text: tx[2] || 'Kurz halten' }; if (x < T1 + H1 + T2) return { u: 1 - sanft((x - T1 - H1) / T2), text: tx[1] }; return { u: 0, text: tx[1] };
}
function einrichten(b, id) {
  const w = BEWEGUNGEN[id]; if (b.geraet) { b.sz.remove(b.geraet); b.geraet.traverse(o => { o.geometry?.dispose(); }); } b.geraet = new THREE.Group(); b.sz.add(b.geraet); b.k.glut(w.an, w.mit || []);
  const mit = w.geraet ? w.geraet(baukasten(b.geraet), w.pose(0, H), H) : null, zeige = u => { const g = stellen(b.k, w.pose(u, H)); if (mit) mit(u, g); return g; };
  const box = new THREE.Box3(); for (let i = 0; i <= 8; i++) { const g = zeige(i / 8); ['HR', 'HL', 'FR', 'FL', 'KR', 'KL', 'ER', 'EL', 'P'].forEach(n => box.expandByPoint(g[n])); box.expandByPoint(g.S.clone().addScaledVector(g.hoch, .34)); }
  box.min.y = 0; const c = box.getCenter(v3()), s = box.getSize(v3()); b.bo.position.z = c.z; return { w, zeige, c, rad: (w.weit || 1) * Math.max(s.y * .5 + .12, Math.hypot(s.x, s.z) * .42 + .16, .66) };
}
function kamera(b, e, yaw, pitch, seiten) { const q = e.rad / Math.sin(15 * RAD) / Math.min(1, seiten * 1.02), y = yaw * RAD, p = pitch * RAD; b.cam.aspect = seiten; b.cam.position.set(e.c.x + q * Math.sin(y) * Math.cos(p), e.c.y + q * Math.sin(p), e.c.z + q * Math.cos(y) * Math.cos(p)); b.cam.lookAt(e.c); b.cam.updateProjectionMatrix(); }

let lauf = null;
export function stopp() { if (lauf) { cancelAnimationFrame(lauf.raf); lauf.weg(); lauf = null; } }
export async function zeigen(ziel, id, takten) {
  stopp(); const b = await buehne(); b.bo.material.color.setHex(document.documentElement.classList.contains('dunkel') ? 0x22375A : 0xD5E1F1); if (!ziel.isConnected) return null; stopp(); const e = einrichten(b, id), cv = b.r.domElement; e.rad *= 1.12; ziel.prepend(cv); let yaw = e.w.blick ?? 42, soll = yaw, pitch = 9, t = 0, vor = 0, an = true, tempo = 1, zug = null;
  const mass = () => { const w = ziel.clientWidth, h = ziel.clientHeight; if (!w || !h) return; b.r.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); b.r.setSize(w, h, false); }; mass(); const ro = new ResizeObserver(mass); ro.observe(ziel);
  const pd = x => { zug = [x.clientX, x.clientY, yaw, pitch]; try { cv.setPointerCapture(x.pointerId); } catch (f) {} }, pm = x => { if (zug) { soll = yaw = zug[2] - (x.clientX - zug[0]) * .55; pitch = Math.max(-2, Math.min(40, zug[3] + (x.clientY - zug[1]) * .25)); } }, pu = () => { zug = null; }; cv.style.touchAction = 'pan-y'; cv.onpointerdown = pd; cv.onpointermove = pm; cv.onpointerup = cv.onpointercancel = pu;
  const L = { raf: 0, weg() { ro.disconnect(); cv.remove(); } }; lauf = L; let alt = '';
  const bild = z => { if (lauf !== L) return; if (!cv.isConnected) return stopp(); L.raf = requestAnimationFrame(bild); if (document.hidden || z - vor < 30) return; const dt = Math.min(.05, (z - vor) / 1000 || 0); vor = z; if (an) t += dt * tempo; const k = takt(e.w, t); e.zeige(k.u); b.k.uni.puls.value = e.w.art ? 1 : k.u; if (!zug) yaw += (soll - yaw) * Math.min(1, dt * 7); kamera(b, e, yaw, pitch, ziel.clientWidth / Math.max(1, ziel.clientHeight)); b.r.render(b.sz, b.cam); if (k.text !== alt) { alt = k.text; takten?.(alt); } };
  L.raf = requestAnimationFrame(bild);
  return { muskeln: [e.w.an, e.w.mit || []], pause() { an = !an; return an; }, langsam() { tempo = tempo === 1 ? .45 : 1; return tempo < 1; }, blick(w) { soll = w === 'drehen' ? soll + 60 : w; pitch = 9; } };
}
/* Rückt die Kamera so weit weg, dass Figur und Gerät ganz im Bild sind */
function einpassen(b, e, g, yaw, seiten) {
  const P = []; b.sz.updateMatrixWorld(true);
  b.geraet.traverse(o => { if (!o.isMesh || !o.visible) return; o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox; for (const x of [q.min.x, q.max.x]) for (const y of [q.min.y, q.max.y]) for (const z of [q.min.z, q.max.z]) P.push(v3(x, y, z).applyMatrix4(o.matrixWorld)); });
  const kugel = (m, r) => { for (const d of [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]]) P.push(m.clone().add(v3(...d))); };
  kugel(g.S.clone().addScaledVector(g.hoch, .21), .19); for (const n of ['HR', 'HL', 'ER', 'EL', 'KR', 'KL', 'P']) kugel(g[n], .09); for (const n of ['FR', 'FL']) kugel(g[n], .19);
  for (let i = 0; i < 14; i++) {
    kamera(b, e, yaw, 9, seiten); b.cam.updateMatrixWorld(true); const n = P.map(p => p.clone().project(b.cam)), x = n.map(p => p.x), y = n.map(p => p.y), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), h = e.rad / Math.cos(15 * RAD);
    e.c.addScaledVector(v3(1, 0, 0).applyQuaternion(b.cam.quaternion), (x0 + x1) / 2 * h * seiten).addScaledVector(v3(0, 1, 0).applyQuaternion(b.cam.quaternion), (y0 + y1) / 2 * h); e.rad *= Math.max(x1 - x0, y1 - y0) / 2 / .955;
  }
}
/* Standbild zum Rendern der Übungsbilder (scripts/uebungen-rendern.py). art: '' mit Bodenplatte, 'nah' dicht an der Figur, 'ganz' mit dem ganzen Gerät */
export async function standbild(id, u, b1, h1, art = '') {
  const b = await buehne(), e = einrichten(b, id), yaw = e.w.blick ?? 42; b.bo.visible = !art; if (art && !b.sb) { b.sb = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .3 })); b.sb.rotation.x = -Math.PI / 2; b.sb.receiveShadow = true; b.sz.add(b.sb); } if (b.sb) b.sb.visible = !!art;
  const g = e.zeige(u); b.k.uni.puls.value = 1; b.r.setPixelRatio(1); b.r.setSize(b1, h1, false); if (art === 'ganz') einpassen(b, e, g, yaw, b1 / h1); else if (art) e.rad *= /presse$/.test(id) && id !== 'brustpresse' ? 1.42 : 1.1; kamera(b, e, yaw, 9, b1 / h1); b.r.render(b.sz, b.cam); return b.r.domElement.toDataURL('image/png');
}
export const ALLE = Object.keys(BEWEGUNGEN);
