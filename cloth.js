// Real cloth: a front and a back panel sewn together, hung on a wooden hanger and solved with XPBD (small steps).
// Units are centimetres and seconds. The same file settles the garment offline and moves it live on the page.
export const HOOK = 16; // height of the hook above the collar line
const ARMS = [[0, -1.2, 9, -3.6, 1.0, 1.15], [9, -3.6, 15.5, -5.7, 1.15, 1.35], [15.5, -5.7, 21, -8.9, 1.35, 1.25]], FLAT = 1.75; // hanger arm: x0 y0 x1 y1 r0 r1, wider front to back
export function makeCloth(m, pose, o = {}) {
  const n = m.s.length, P = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) P[i] = m.p[i] / 400;
  const tri = Uint16Array.from([...m.f, ...m.b]), nf = m.f.length / 3, nt = tri.length / 3, side = Int8Array.from(m.s);
  const x = new Float32Array(n * 3), p = new Float32Array(n * 3), v = new Float32Array(n * 3), N = new Float32Array(n * 3);
  const len = (a, b) => Math.hypot(P[a * 2] - P[b * 2], P[a * 2 + 1] - P[b * 2 + 1]), ed = new Map(), key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const a = tri[t * 3 + k], b = tri[t * 3 + (k + 1) % 3], c = tri[t * 3 + (k + 2) % 3], q = key(a, b); (ed.get(q) || ed.set(q, []).get(q)).push(c); }
  let E = [], B = []; for (const [q, op] of ed) { const a = Math.floor(q / 65536), b = q % 65536; E.push([a, b, len(a, b)]); if (op.length === 2 && op[0] !== op[1]) { const s = side[a] || side[b] || side[op[0]], s2 = side[op[1]]; if (side[a] === 0 && side[b] === 0 && s2 !== side[op[0]]) { const d = i => { const ux = P[b * 2] - P[a * 2], uy = P[b * 2 + 1] - P[a * 2 + 1]; return Math.abs((P[i * 2] - P[a * 2]) * uy - (P[i * 2 + 1] - P[a * 2 + 1]) * ux) / Math.hypot(ux, uy); }; B.push([op[0], op[1], Math.hypot((d(op[0]) + d(op[1])) * .93, 0)]); } else B.push([op[0], op[1], len(...op)]); } }
  const mix = l => { let r = 7; for (let i = l.length - 1; i > 0; i--) { r = (r * 16807) % 2147483647; const j = r % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }; E = mix(E); B = mix(B);
  const ne = E.length, nc = ne + B.length, I = new Uint16Array(nc * 2), L = new Float32Array(nc); [...E, ...B].forEach(([a, b, l], i) => { I[i * 2] = a; I[i * 2 + 1] = b; L[i] = l; });
  // points that come close without being neighbours push each other apart, so cloth never passes through cloth
  const sd = new Float32Array(n).fill(99), seam = []; for (let i = 0; i < n; i++) if (!side[i]) seam.push(i); for (let i = 0; i < n; i++) for (const j of seam) sd[i] = Math.min(sd[i], len(i, j));
  if (pose) x.set(pose); else for (let i = 0; i < n; i++) { const e = 1 - Math.exp(-sd[i] / 4), X = P[i * 2], Y = P[i * 2 + 1]; x[i * 3] = X * .985; x[i * 3 + 1] = Y + .9; x[i * 3 + 2] = side[i] * (2.5 * Math.sqrt(e) + e * (Math.sin(X * .17 + Y * .05 + side[i] + (o.seed || 0) * 1.7) * .5 + Math.sin(X * .31 - Y * .04 + 2 * side[i] + (o.seed || 0) * 2.9) * .3)); }
  const THICK = 1.15, CELL = 2.4, HS = 8192, head = new Int32Array(HS), next = new Int32Array(n), PM = 60000, PI_ = new Uint16Array(PM * 2), PR = new Float32Array(PM); let np = 0; const cell = (a, b, c) => ((a * 92837111 ^ b * 689287499 ^ c * 283923481) >>> 0) % HS;
  function near() { head.fill(-1); np = 0; for (let i = 0; i < n; i++) { const a = i * 3, X = Math.floor(x[a] / CELL), Y = Math.floor(x[a + 1] / CELL), Z = Math.floor(x[a + 2] / CELL);
    for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) for (let k = -1; k < 2; k++) for (let j = head[cell(X + u, Y + w, Z + k)]; j >= 0; j = next[j]) { const b = j * 3, dx = x[a] - x[b], dy = x[a + 1] - x[b + 1], dz = x[a + 2] - x[b + 2]; if (dx * dx + dy * dy + dz * dz > 4.4) continue; const rx = P[i * 2] - P[j * 2], ry = P[i * 2 + 1] - P[j * 2 + 1], geo = side[i] * side[j] < 0 ? Math.max(sd[i] + sd[j], Math.sqrt(rx * rx + ry * ry)) : Math.sqrt(rx * rx + ry * ry), r = Math.min(THICK, geo * .8); if (geo < 1.9 || np >= PM) continue; PI_[np * 2] = i; PI_[np * 2 + 1] = j; PR[np++] = r; }
    const c = cell(X, Y, Z); next[i] = head[c]; head[c] = i; } }
  const top = []; for (let i = 0; i < n; i++) if (P[i * 2 + 1] > -17 && Math.abs(P[i * 2]) < 27) top.push(i);
  const pins = []; const h = { x: 0, z: 0, yaw: 0, roll: 0, pitch: 0 }, R = new Float32Array(9);
  const frame = () => { const cy = Math.cos(h.yaw), sy = Math.sin(h.yaw), cr = Math.cos(h.roll), sr = Math.sin(h.roll), cp = Math.cos(h.pitch), sp = Math.sin(h.pitch); R.set([cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp, cp * sr, cp * cr, -sp, -sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp]); };
  frame();
  const local = (a, i, q) => { const X = a[i] - h.x, Y = a[i + 1] - HOOK, Z = a[i + 2] - h.z; q[0] = R[0] * X + R[3] * Y + R[6] * Z; q[1] = R[1] * X + R[4] * Y + R[7] * Z + HOOK; q[2] = R[2] * X + R[5] * Y + R[8] * Z; };
  const world = (q, a, i) => { const X = q[0], Y = q[1] - HOOK, Z = q[2]; a[i] = R[0] * X + R[1] * Y + R[2] * Z + h.x; a[i + 1] = R[3] * X + R[4] * Y + R[5] * Z + HOOK; a[i + 2] = R[6] * X + R[7] * Y + R[8] * Z + h.z; };
  function hold() { const q = [0, 0, 0]; for (const i of top) if (side[i] === 0 && P[i * 2 + 1] > -6.6 || (P[i * 2 + 1] > -4.5 && Math.abs(P[i * 2]) < 15)) { local(x, i * 3, q); pins.push([i, q[0], q[1], q[2]]); } }
  if (pose) hold();
  function normals() { N.fill(0); for (let t = 0; t < nt * 3; t += 3) { const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2], X = uy * wz - uz * wy, Y = uz * wx - ux * wz, Z = ux * wy - uy * wx; N[a] += X; N[a + 1] += Y; N[a + 2] += Z; N[b] += X; N[b + 1] += Y; N[b + 2] += Z; N[c] += X; N[c + 1] += Y; N[c + 2] += Z; } for (let i = 0; i < n * 3; i += 3) { const l = 1 / (Math.hypot(N[i], N[i + 1], N[i + 2]) + 1e-9); N[i] *= l; N[i + 1] *= l; N[i + 2] *= l; } }
  const grab = { i: -1, x: 0, y: 0, z: 0 }, wind = [0, 0, 0], q = [0, 0, 0], KB = o.bend ?? 7e-4, KE = 3e-7, AIR = o.air ?? 1.5;
  let ph = { ...h };
  function step(dt, S = 12, damp = .5) {
    const g = 981, H = dt / S, iH = 1 / H, ae = KE * iH * iH, ab = KB * iH * iH, ap = 4e-6 * iH * iH, dm = Math.exp(-damp * H), to = { ...h }; normals(); near();
    for (let s = 1; s <= S; s++) {
      for (const k in h) h[k] = ph[k] + (to[k] - ph[k]) * s / S; frame();
      for (let i = 0; i < n * 3; i += 3) { let a = v[i], b = v[i + 1], c = v[i + 2]; const vn = ((a - wind[0]) * N[i] + (b - wind[1]) * N[i + 1] + (c - wind[2]) * N[i + 2]) * (1 - Math.exp(-AIR * H)); a = (a - vn * N[i]) * dm; b = (b - vn * N[i + 1]) * dm - g * H; c = (c - vn * N[i + 2]) * dm; const sp = Math.sqrt(a * a + b * b + c * c), k = sp > 420 ? 420 / sp : 1; p[i] = x[i] + a * k * H; p[i + 1] = x[i + 1] + b * k * H; p[i + 2] = x[i + 2] + c * k * H; }
      for (let e = 0; e < nc; e++) { const a = I[e * 2] * 3, b = I[e * 2 + 1] * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, w = (l - L[e]) / ((2 + (e < ne ? ae : ab)) * l), X = dx * w, Y = dy * w, Z = dz * w; p[a] -= X; p[a + 1] -= Y; p[a + 2] -= Z; p[b] += X; p[b + 1] += Y; p[b + 2] += Z; }
      for (const [i, X, Y, Z] of pins) { q[0] = X; q[1] = Y; q[2] = Z; world(q, T, 0); const w = 1 / (1 + ap), a = i * 3; p[a] += (T[0] - p[a]) * w; p[a + 1] += (T[1] - p[a + 1]) * w; p[a + 2] += (T[2] - p[a + 2]) * w; }
      if (grab.i >= 0) { const gx = p[grab.i * 3], gy = p[grab.i * 3 + 1], gz = p[grab.i * 3 + 2], ex = grab.x - gx, ey = grab.y - gy, ez = grab.z - gz; for (const [i, w] of grab.w) { const a = i * 3; p[a] += ex * w * .12; p[a + 1] += ey * w * .12; p[a + 2] += ez * w * .12; } }
      for (let k = 0; k < np; k++) { const a = PI_[k * 2] * 3, b = PI_[k * 2 + 1] * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d2 = dx * dx + dy * dy + dz * dz, r = PR[k]; if (d2 < r * r) { const d = Math.sqrt(d2) + 1e-6, w = (r - d) / d * .4; p[a] += dx * w; p[a + 1] += dy * w; p[a + 2] += dz * w; p[b] -= dx * w; p[b + 1] -= dy * w; p[b + 2] -= dz * w; } }
      for (const i of top) { const a = i * 3; local(p, a, q); const ax = Math.abs(q[0]), sg = q[0] < 0 ? -1 : 1; let hit = 0; for (const [x0, y0, x1, y1, r0, r1] of ARMS) { const dx = x1 - x0, dy = y1 - y0; let t = ((ax - x0) * dx + (q[1] - y0) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t + .18, ex = Math.abs(q[0]) - cx, ey = q[1] - cy, ez = q[2] / FLAT, d = Math.sqrt(ex * ex + ey * ey + ez * ez); if (d < r) { const k = r / (d + 1e-6); q[0] = sg * (cx + ex * k); q[1] = cy + ey * k; q[2] = ez * k * FLAT; hit = 1; } } if (hit) { world(q, p, a); const f = .45; p[a] -= (p[a] - x[a]) * f * (pins.length ? .15 : 1); p[a + 2] -= (p[a + 2] - x[a + 2]) * f * (pins.length ? .15 : 1); } }
      if (o.slab) for (let i = 2; i < n * 3; i += 3) { const L = o.slab; if (p[i] > L) p[i] = L; else if (p[i] < -L) p[i] = -L; }
      for (let i = 0; i < n * 3; i++) { v[i] = (p[i] - x[i]) * iH; x[i] = p[i]; }
    }
    ph = { ...h };
  }
  const T = [0, 0, 0];
  function hook(i, r = 5) { grab.i = i; grab.w = []; if (i < 0) return; for (let j = 0; j < n; j++) { const d = side[j] * side[i] < 0 ? 99 : len(i, j); if (d < r) grab.w.push([j, (1 - (d / r) ** 2) ** 2]); } grab.x = x[i * 3]; grab.y = x[i * 3 + 1]; grab.z = x[i * 3 + 2]; }
  return { n, x, v, P, tri, nf, nt, side, h, step, hold, grab, hook, wind, pins, get pairs() { return np; }, local, world, normals, N, reset() { ph = { ...h }; } };
}
// One smooth subdivision (Loop) for drawing; the physics stays on the coarse cloth.
export function subdivide(c) {
  const { n, tri, nt, nf, P } = c, em = new Map(), key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, E = [];
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const a = tri[t * 3 + k], b = tri[t * 3 + (k + 1) % 3], o = tri[t * 3 + (k + 2) % 3], q = key(a, b); let e = em.get(q); if (e === undefined) { em.set(q, e = E.length); E.push([a, b]); } E[e].push(o); }
  const nb = Array.from({ length: n }, () => []), bd = Array.from({ length: n }, () => []); for (const [a, b, ...o] of E) { nb[a].push(b); nb[b].push(a); if (o.length === 1) { bd[a].push(b); bd[b].push(a); } }
  const S = [], J = [], W = [], add = (...l) => { S.push(J.length); for (const [j, w] of l) { J.push(j); W.push(w); } };
  for (let i = 0; i < n; i++) { if (bd[i].length === 2) add([i, .75], [bd[i][0], .125], [bd[i][1], .125]); else { const k = nb[i].length, be = (5 / 8 - (3 / 8 + Math.cos(2 * Math.PI / k) / 4) ** 2) / k; add([i, 1 - k * be], ...nb[i].map(j => [j, be])); } }
  for (const [a, b, ...o] of E) o.length === 1 ? add([a, .5], [b, .5]) : add([a, .375], [b, .375], [o[0], .125], [o[1], .125]); S.push(J.length);
  const m = n + E.length, uv = new Float32Array(m * 2); uv.set(P); E.forEach(([a, b], i) => { uv[(n + i) * 2] = (P[a * 2] + P[b * 2]) / 2; uv[(n + i) * 2 + 1] = (P[a * 2 + 1] + P[b * 2 + 1]) / 2; });
  const T = new Uint16Array(nt * 12); for (let t = 0; t < nt; t++) { const [a, b, d] = tri.subarray(t * 3, t * 3 + 3), x = n + em.get(key(a, b)), y = n + em.get(key(b, d)), z = n + em.get(key(d, a)); T.set([a, x, z, x, b, y, z, y, d, x, y, z], t * 12); }
  // open edges (collar, cuffs, hem) as loops, for the turned-in thickness
  const nx = new Map(); { const cnt = new Map(); for (let t = 0; t < T.length; t += 3) for (let k = 0; k < 3; k++) { const a = T[t + k], b = T[t + (k + 1) % 3]; cnt.set(a * 65536 + b, 1); } for (const q of cnt.keys()) { const a = Math.floor(q / 65536), b = q % 65536; if (!cnt.has(b * 65536 + a)) nx.set(a, b); } }
  const loops = []; while (nx.size) { const l = []; let a = nx.keys().next().value; while (nx.has(a)) { l.push(a); const b = nx.get(a); nx.delete(a); a = b; } loops.push(l); }
  const s = Uint32Array.from(S), j = Uint16Array.from(J), w = Float32Array.from(W);
  return { m, uv, T, split: nf * 12, loops, apply(x, out) { for (let i = 0; i < m; i++) { let X = 0, Y = 0, Z = 0; for (let k = s[i]; k < s[i + 1]; k++) { const a = j[k] * 3, q = w[k]; X += x[a] * q; Y += x[a + 1] * q; Z += x[a + 2] * q; } out[i * 3] = X; out[i * 3 + 1] = Y; out[i * 3 + 2] = Z; } } };
}
