'use strict';
const fs = require('fs'), crypto = require('crypto');
const argvAll = process.argv.slice(2);
const opt = {}; for (const a of argvAll) { const m = /^--([a-z-]+)=(.*)$/.exec(a); if (m) opt[m[1]] = m[2]; }
const argv = argvAll.filter(a => !/^--[a-z-]+=/.test(a));
const n = +argv[0], uArg = argv[1], RMAX = +argv[2], outPath = argv[3];
const TIME_LIMIT_MS = +(opt['time-ms'] || 600000), PROGRESS_MS = 1000 * +(opt['progress-sec'] || 30);
const tStart = Date.now();
const out = { tool: 'enumerate.cjs', n, u: uArg, rmax: RMAX, codeSha256: null };
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
out.codeSha256 = sha(fs.readFileSync(__filename, 'utf8'));
let lastProg = 0;
function writeOut(status) { out.status = status; out.elapsedMs = Date.now() - tStart; out.cpu = process.cpuUsage(); out.peakRssMB = Math.max(out.peakRssMB || 0, Math.round(process.memoryUsage().rss / 1048576)); fs.writeFileSync(outPath, JSON.stringify(out, null, 1)); progress('END:' + status, true); }
function progress(stage, force, extra) { const now = Date.now(); if (!force && now - lastProg < PROGRESS_MS) return; lastProg = now; const rss = Math.round(process.memoryUsage().rss / 1048576); out.peakRssMB = Math.max(out.peakRssMB || 0, rss); fs.writeFileSync(outPath + '.progress.json', JSON.stringify({ stage, elapsedMs: now - tStart, rssMB: rss, runs: out.runs || null, extra: extra || null })); }
function tick(stage, extra) { progress(stage, false, extra); if (Date.now() - tStart > TIME_LIMIT_MS) { const e = new Error('TIME_LIMIT'); e.timeUp = true; e.stage = stage; throw e; } }
function fail(msg) { out.error = msg; writeOut('ERROR'); process.exit(3); }
process.on('uncaughtException', e => { if (e && e.timeUp) { out.timeLimitHit = true; out.timeLimitStage = e.stage; writeOut('TIME_LIMIT_INCOMPLETE'); process.exit(2); } out.error = String(e && (e.code || e.name) || 'ERROR'); writeOut('ERROR'); process.exit(4); });
for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGBREAK']) { try { process.on(sig, () => { writeOut('KILLED_' + sig); process.exit(5); }); } catch (e) { /* */ } }

const popc = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
const hib = x => 31 - Math.clz32(x);
const clmul = (a, b) => { let s = 0; for (let j = 0; b >>> j; j++) if ((b >>> j) & 1) s ^= a << j; return s; };
function rank(vecs) { const piv = new Map(); let r = 0; for (let v of vecs) { while (v) { const b = hib(v); const p = piv.get(b); if (p === undefined) { piv.set(b, v); r++; break; } v ^= p; } } return r; }
function rrefKey(vecs) { let rows = []; for (let v of vecs) { for (const w of rows) if ((v >>> hib(w)) & 1) v ^= w; if (v) { const b = hib(v); rows = rows.map(w => ((w >>> b) & 1) ? (w ^ v) : w); rows.push(v); } } rows.sort((a, b) => b - a); return rows.map(w => w.toString(16)).join(','); }
const spanAll = basis => { let el = [0]; for (const b of basis) el = el.concat(el.map(x => x ^ b)); return el; };
if (!(n >= 2 && n <= 6)) fail('n 2..6');

function substCols(deg, a, b, c, d) { const L1 = b | (a << 1), L2 = d | (c << 1), cols = []; for (let i = 0; i <= deg; i++) { let s = 1; for (let t = 0; t < i; t++) s = clmul(s, L1); for (let t = 0; t < deg - i; t++) s = clmul(s, L2); cols.push(s); } return cols; }
const GL2 = []; for (let m = 0; m < 16; m++) { const a = m & 1, b = (m >> 1) & 1, c = (m >> 2) & 1, d = (m >> 3) & 1; if ((a * d + b * c) % 2 === 1) GL2.push([a, b, c, d]); }
const MTs = GL2.map(g => { const cols = substCols(n - 1, ...g); return u => { let s = 0; for (let j = 0; j < n; j++) if (popc(cols[j] & u) & 1) s |= 1 << j; return s; }; });
if (uArg === 'orbits') {
  const seen = new Set(), orbits = [];
  for (let u = 1; u < (1 << n); u++) { if (seen.has(u)) continue; const orb = [...new Set(MTs.map(f => f(u)))].sort((a, b) => a - b); orb.forEach(x => seen.add(x)); orbits.push({ rep: orb[0], size: orb.length, members: orb }); }
  out.orbits = orbits; out.orbitCount = orbits.length; out.sumSizes = orbits.reduce((s, o) => s + o.size, 0);
  writeOut('ORBITS_DONE'); process.exit(0);
}
const U0 = +uArg; if (!(U0 >= 1 && U0 < (1 << n))) fail('u 범위');

const p0 = hib(U0 & -U0), Hb = []; for (let j = 0; j < n; j++) if (j !== p0) Hb.push((1 << j) | (((U0 >>> j) & 1) ? (1 << p0) : 0));
const h = Hb.length, NN = h * n, NH = 2 * n - 1;
if (NN > 31) fail('행렬 비트 > 31');
const bitIQ = (i, q) => i * n + q;
const slices = []; for (let k = 0; k < NH; k++) { let X = 0; for (let i = 0; i < h; i++) for (let q = 0; q < n; q++) { const p = k - q; if (p >= 0 && p < n && ((Hb[i] >>> p) & 1)) X ^= 1 << bitIQ(i, q); } slices.push(X); }
if (opt['tamper']) { const [tk, ti, tq] = opt['tamper'].split(',').map(Number); if (!(tk >= 0 && tk < NH && ti >= 0 && ti < h && tq >= 0 && tq < n)) fail('--tamper 범위'); slices[tk] ^= 1 << bitIQ(ti, tq); out.TAMPERED_TEST_ONLY = { slice: tk, i: ti, q: tq }; }
if (opt['check-terms']) {
  const J = JSON.parse(fs.readFileSync(opt['check-terms'], 'utf8')); const rec = J.records.find(x => String(x.index) === String(opt['rec']));
  if (!rec) fail('check-terms: 레코드 없음');
  let bad = 0, cnt = 0;
  for (let a = 0; a < (1 << h); a++) { let A = 0; for (let i = 0; i < h; i++) if ((a >>> i) & 1) A ^= Hb[i];
    for (let b = 0; b < (1 << n); b++) { let lhs = 0; for (const [al, be, ga] of rec.terms) if ((popc(al & A) & 1) && (popc(be & b) & 1)) lhs ^= ga;
      let rhs = 0; for (let k = 0; k < NH; k++) { let s = 0; for (let i = 0; i < h; i++) if ((a >>> i) & 1) s ^= popc(((slices[k] >>> (i * n)) & ((1 << n) - 1)) & b) & 1; if (s) rhs |= 1 << k; }
      cnt++; if (lhs !== rhs) bad++; } }
  out.equiv = { record: rec.index, u: rec.u, recordU_matches: rec.u === U0, terms: rec.terms.length, checks: cnt, mismatches: bad, verdict: bad === 0 && rec.u === U0 ? 'EQUIVALENT' : 'REJECTED' };
  progress('equiv', true);
}
const outer = (al, v) => { let X = 0; for (let i = 0; i < h; i++) if ((al >>> i) & 1) X |= v << (i * n); return X; };
const Trows = (() => { let rows = []; for (let v of slices) { for (const w of rows) if ((v >>> hib(w)) & 1) v ^= w; if (v) { const b = hib(v); rows = rows.map(w => ((w >>> b) & 1) ? (w ^ v) : w); rows.push(v); } } return rows.sort((a, b) => b - a); })();
const dimT = Trows.length, pivSet = new Set(Trows.map(hib));
const freeBits = []; for (let b = 0; b < NN; b++) if (!pivSet.has(b)) freeBits.push(b);
const QD = freeBits.length;
const pi = X => { for (const w of Trows) if ((X >>> hib(w)) & 1) X ^= w; let y = 0; for (let k = 0; k < QD; k++) if ((X >>> freeBits[k]) & 1) y |= 1 << k; return y; };
out.tensor = { H_basis: Hb, h, dimT, QD, slicesIndependent: dimT === NH };
const E0 = [], pts = [];
for (let al = 1; al < (1 << h); al++) for (let v = 1; v < (1 << n); v++) { const X = outer(al, v), y = pi(X); if (y === 0) E0.push({ al, v, X }); else pts.push({ al, v, X, img: y }); }
out.tensor.rank1Total = pts.length + E0.length; out.tensor.rank1InT = E0.length; out.tensor.E0rank = rank(E0.map(e => e.X));
const bArr = new Uint8Array(1 << QD); const bucket = new Map();
pts.forEach((P, id) => { if (!bucket.has(P.img)) bucket.set(P.img, []); bucket.get(P.img).push(id); });
for (const [y, a] of bucket) { if (a.length > 255) fail('bucket>255'); bArr[y] = a.length; }
const bsize = y => bArr[y];
const images = [...bucket.keys()].sort((a, b) => a - b);
out.tensor.distinctImages = images.length;
function verify(terms) { let bad = 0; for (let a = 0; a < (1 << h); a++) { let A = 0; for (let i = 0; i < h; i++) if ((a >>> i) & 1) A ^= Hb[i]; for (let b = 0; b < (1 << n); b++) { let s = 0; for (const t of terms) if ((popc(t[0] & a) & 1) && (popc(t[1] & b) & 1)) s ^= t[2]; if (s !== clmul(A, b)) bad++; } } return bad; }
function decompose(Bbasis) {
  const N = []; for (const y of spanAll(Bbasis)) if (y) { const a = bucket.get(y); if (a) for (const id of a) N.push(id); }
  const cand = E0.map(e => ({ al: e.al, v: e.v, X: e.X })).concat(N.map(id => pts[id]));
  const S = []; const piv = new Map(); const add = X => { let v = X; while (v) { const b = hib(v); const p = piv.get(b); if (p === undefined) { piv.set(b, v); return true; } v ^= p; } return false; };
  for (const c of cand) if (add(c.X)) S.push(c);
  const rows = []; S.forEach((s, i) => { let v = s.X, c = [i]; for (const [w, cw] of rows) if ((v >>> hib(w)) & 1) { v ^= w; c = c.concat(cw); } if (v) rows.push([v, c]); });
  rows.sort((a, b) => b[0] - a[0]);
  const coef = S.map(() => 0);
  for (let k = 0; k < NH; k++) { let v = slices[k]; let c = []; for (const [w, cw] of rows) if ((v >>> hib(w)) & 1) { v ^= w; c = c.concat(cw); } if (v) return null; const cnt = new Map(); for (const i of c) cnt.set(i, (cnt.get(i) || 0) ^ 1); for (const [i, par] of cnt) if (par) coef[i] |= 1 << k; }
  const terms = S.map((s, i) => [s.al, s.v, coef[i]]);
  return { terms, size: S.length, mismatches: verify(terms) };
}

out.runs = [];
for (let r = dimT; r <= RMAX; r++) {
  const D = r - dimT, mMin = r - E0.length, t = [];
  const run = { r, D, mMin, t: null, nodes: new Array(D + 1).fill(0), visits: new Array(D + 2).fill(0), terminalTests: 0, rankHist: {}, result: null, ms: 0 };
  out.runs.push(run); const tr = Date.now();
  if (D === 0) { const rk = rank(E0.map(e => e.X)); run.terminalTests = 1; run.rankHist[rk] = 1; run.result = rk === r ? 'FOUND' : 'NONE_EXHAUSTED'; if (rk === r) { run.decomposition = decompose([]); } run.ms = Date.now() - tr; if (run.result === 'FOUND') break; continue; }
  t[D] = mMin; for (let k = D; k >= 2; k--) t[k - 1] = Math.ceil(t[k] * ((1 << (k - 1)) - 1) / ((1 << k) - 1)); run.t = t.slice(1);
  const ownedBy = (U, Pkey, k) => { for (let f = 1; f < (1 << k); f++) { const el = []; let w = 0; const ims = []; for (let c = 0; c < (1 << k); c++) { if (popc(c & f) & 1) continue; let v = 0; for (let i = 0; i < k; i++) if ((c >>> i) & 1) v ^= U[i]; el.push(v); if (v && bsize(v)) { w += bsize(v); ims.push(v); } } if (w < t[k - 1]) continue; const key = rrefKey(el); if (key >= Pkey) continue; if (rank(ims) === k - 1) return false; } return true; };
  let found = null, tk = 0;
  const testTerm = b => { run.terminalTests++; const vecs = E0.map(e => e.X); for (const y of spanAll(b)) if (y) { const a = bucket.get(y); if (a) for (const id of a) vecs.push(pts[id].X); } const rk = rank(vecs); run.rankHist[rk] = (run.rankHist[rk] || 0) + 1; return rk === r; };
  const dfs = (U, w, k) => {
    run.nodes[k]++; if ((++tk & 0x3ff) === 0) tick('r' + r, { nodes: run.nodes });
    if (k === D) { if (testTerm(U)) { found = U.slice(); return true; } return false; }
    const Pel = spanAll(U), inP = new Set(Pel), Pkey = rrefKey(U);
    for (const x of images) { if (inP.has(x)) continue; run.visits[k + 1]++; let isMin = true, cw = 0; for (const u of Pel) { const z = x ^ u; const bz = bsize(z); if (z < x && bz > 0) { isMin = false; break; } cw += bz; } if (!isMin || w + cw < t[k + 1]) continue; const B2 = U.concat([x]); if (!ownedBy(B2, Pkey, k + 1)) continue; if (dfs(B2, w + cw, k + 1)) return true; }
    return false;
  };
  for (const y of images) { if (bsize(y) < t[1]) continue; if (dfs([y], bsize(y), 1)) break; }
  run.result = found ? 'FOUND' : 'NONE_EXHAUSTED'; run.ms = Date.now() - tr;
  if (found) { run.decomposition = decompose(found); break; }
  progress('r' + r + '-done', true);
}
if (n <= 3) {
  const all = E0.map(e => e.X).concat(pts.map(P => P.X)); let minR = null;
  for (let r = 1; r <= Math.min(RMAX, all.length) && minR === null; r++) {
    const idx = []; const rec = s => { if (idx.length === r) { const vs = idx.map(i => all[i]); const rk = rank(vs); return rank(vs.concat(slices)) === rk; } for (let i = s; i <= all.length - (r - idx.length); i++) { idx.push(i); if (rec(i + 1)) return true; idx.pop(); } return false; };
    if (rec(0)) minR = r;
  }
  out.bruteMinR = minR;
}
const last = out.runs[out.runs.length - 1];
out.L = last && last.result === 'FOUND' ? last.r : null;
{ let m = null; for (const x of out.runs) { if (x.result === 'NONE_EXHAUSTED') m = x.r; else break; } out.exhaustedUpTo = m; out.reproducedLowerBound = m === null ? null : m + 1; }
out.lowerBoundReproduced = out.L !== null && out.runs.filter(x => x.r < out.L).every(x => x.result === 'NONE_EXHAUSTED');
out.decompositionValid = out.L !== null && last.decomposition && last.decomposition.mismatches === 0 && last.decomposition.size <= out.L;
writeOut(out.L !== null ? 'L_FOUND' : 'NO_SOLUTION_UP_TO_RMAX');
