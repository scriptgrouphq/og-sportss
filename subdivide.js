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
