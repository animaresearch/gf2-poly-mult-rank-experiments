'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MODE = process.argv[2] || 'all';
const OUT = process.argv[3] || path.join(__dirname, 'out', 'p7b_' + MODE + '.json');
const LIMIT_MS = (+(process.argv[4] || 1800)) * 1000;
const T0 = Date.now();
const DATA = path.join(__dirname, 'yu_data');
let timedOut = false;
function checkTime() { if (Date.now() - T0 > LIMIT_MS) { timedOut = true; throw new Error('SELF_TIME_LIMIT'); } }

function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp' + process.pid;
  fs.writeFileSync(tmp, text);
  for (let i = 0; i < 40; i++) {
    try { fs.renameSync(tmp, file); return; } catch (e) {
      if (e.code === 'EPERM' || e.code === 'EBUSY' || e.code === 'EACCES') { sleepSync(250); continue; } throw e;
    }
  }
  fs.copyFileSync(tmp, file); try { fs.unlinkSync(tmp); } catch (e) {}
}

function parity(x) { x ^= x >>> 16; x ^= x >>> 8; x ^= x >>> 4; x ^= x >>> 2; x ^= x >>> 1; return x & 1; }
function popc(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }
class Ech { // 32비트 이하 벡터의 사다리꼴 기저 (pivot = 최상위 비트)
  constructor(n) { this.n = n; this.piv = new Int32Array(n); this.dim = 0; this.gens = []; }
  reduce(x) { for (let b = this.n - 1; b >= 0; b--) if (((x >>> b) & 1) && this.piv[b]) x ^= this.piv[b]; return x; }
  add(x) { const r = this.reduce(x); if (!r) return false; this.piv[31 - Math.clz32(r)] = r; this.dim++; this.gens.push(x); return true; }
  clone() { const e = new Ech(this.n); e.piv.set(this.piv); e.dim = this.dim; e.gens = this.gens.slice(); return e; }
  pivots() { const p = []; for (let b = 0; b < this.n; b++) if (this.piv[b]) p.push(b); return p; }
}
function rankOf(vs, n) { const e = new Ech(n); for (const v of vs) e.add(v); return e.dim; }

function cD(D, u) { let c = 0; for (let k = 0; k < 3; k++) if (parity(u & D[k])) c |= 1 << k; return c; }
function rank1(s, t) { let m = 0; for (let k = 0; k < 3; k++) if ((s >> k) & 1) m |= t << (7 * k); return m; }
function Hmats(D) { // M_t[k,j] = [x^t](d_k x^j), t=0..12
  const out = [];
  for (let t = 0; t <= 12; t++) { let m = 0; for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) { const e = t - j; if (e >= 0 && e <= 6 && ((D[k] >> e) & 1)) m |= 1 << (7 * k + j); } out.push(m); }
  return out;
}
const POOL = (() => { const p = []; for (let s = 1; s < 8; s++) for (let t = 1; t < 128; t++) p.push(rank1(s, t)); return p; })(); // 889
function isRank1(m) { // 0 아닌 3x7 행렬이 s t^T 형태인지
  if (!m) return false; let t = 0;
  for (let k = 0; k < 3; k++) { const r = (m >>> (7 * k)) & 127; if (r) { if (t && r !== t) return false; t = r; } }
  return true;
}
function gauss2(m, k) { let num = 1n, den = 1n; for (let i = 0; i < k; i++) { num *= (1n << BigInt(m - i)) - 1n; den *= (1n << BigInt(i + 1)) - 1n; } return num / den; }

function decide(D, uStar, v, a, opts = {}) {
  const c = cD(D, uStar);
  const rec = { D: D.slice(), uStar, v, a, c };
  if (rankOf(D, 7) !== 3) { rec.status = 'BAD_D'; return rec; }
  if (!c) { rec.status = 'MARK_INACTIVE'; return rec; }
  const H = Hmats(D); const Hech = new Ech(21); for (const m of H) Hech.add(m); rec.dimH = Hech.dim;
  const marked = rank1(c, v);
  const G = Hech.clone(); G.add(marked); rec.dimG = G.dim; rec.markedInH = (G.dim === Hech.dim);
  const piv = new Set(G.pivots()); const fp = []; for (let b = 0; b < 21; b++) if (!piv.has(b)) fp.push(b);
  const m = fp.length; rec.m = m;
  const maxw = Math.min(m, a - G.dim); rec.maxw = maxw;
  rec.countByDim = []; rec.expectedByDim = [];
  if (maxw < 0) { rec.status = 'EXCLUDED'; rec.reason = 'dimG>a'; return rec; }
  const Ggens = G.gens.slice();
  let found = null;
  for (let w = 0; w <= maxw && !found; w++) {
    let cnt = 0;
    const pc = new Int32Array(w);
    const recur = (i, start) => {
      if (found) return;
      if (i === w) { enumFree(); return; }
      for (let p = start; p <= m - (w - i); p++) { pc[i] = p; recur(i + 1, p + 1); if (found) return; }
    };
    const enumFree = () => {
      const isP = new Uint8Array(m); for (let i = 0; i < w; i++) isP[pc[i]] = 1;
      const freeOf = []; let tot = 0;
      for (let i = 0; i < w; i++) { const f = []; for (let q = pc[i] + 1; q < m; q++) if (!isP[q]) f.push(q); freeOf.push(f); tot += f.length; }
      const flat = []; for (let i = 0; i < w; i++) for (const q of freeOf[i]) flat.push([i, q]);
      const N = 2 ** tot;
      for (let z = 0; z < N; z++) {
        if ((cnt & 1023) === 0) checkTime();
        cnt++;
        const rows = new Array(w); for (let i = 0; i < w; i++) rows[i] = 1 << fp[pc[i]];
        for (let f = 0; f < tot; f++) if (Math.floor(z / 2 ** f) % 2) { const [i, q] = flat[f]; rows[i] |= 1 << fp[q]; }
        const U = G.clone(); for (const r of rows) if (!U.add(r)) throw new Error('lift dependent');
        for (const g of Ggens) if (U.reduce(g)) throw new Error('G not in U');
        const Sp = new Ech(21); const basisS = [];
        for (const p of POOL) if (U.reduce(p) === 0) { if (Sp.add(p)) { basisS.push(p); if (Sp.dim === U.dim) break; } }
        if (Sp.dim === U.dim) { found = { w, dimU: U.dim, S: basisS }; return; }
      }
    };
    recur(0, 0);
    rec.countByDim.push(cnt); rec.expectedByDim.push(gauss2(m, w).toString());
  }
  if (found) { rec.status = 'COVER_FOUND'; rec.cover = found; rec.coverCheck = verifyCover(D, uStar, v, a, found.S); }
  else {
    rec.status = 'EXCLUDED';
    rec.enumComplete = rec.countByDim.every((x, i) => BigInt(x) === BigInt(rec.expectedByDim[i]));
    if (!rec.enumComplete) rec.status = 'ENUM_MISMATCH';
  }
  return rec;
}
function verifyCover(D, uStar, v, a, S) {
  const r = { ok: false };
  if (S.length > a) { r.why = '|S|>a'; return r; }
  for (const s of S) if (!isRank1(s)) { r.why = 'not rank1'; return r; }
  const E = new Ech(21); for (const s of S) E.add(s);
  const tg = Hmats(D).concat([rank1(cD(D, uStar), v)]);
  for (const g of tg) if (E.reduce(g)) { r.why = 'G not in span(S)'; return r; }
  r.ok = true; r.size = S.length; r.rankS = E.dim; return r;
}

function sha256(f) { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); }
function gitBlob(f) { const b = fs.readFileSync(f); return crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex'); }
function bitsToMask(s) { let m = 0; for (let i = 0; i < s.length; i++) if (s[i] === '1') m |= 1 << i; return m; }
function loadNist() {
  const L = fs.readFileSync(path.join(DATA, 'nist7.txt'), 'utf8').trim().split(/\r?\n/);
  const [n, r] = L[0].trim().split(/\s+/).map(Number);
  const terms = L.slice(1).map(l => { const [a, b, c] = l.trim().split(/\s+/); return { u: bitsToMask(a), v: bitsToMask(b), w: bitsToMask(c), raw: l.trim() }; });
  return { n, r, terms };
}
function check637(terms) { // Σ u(x^p) v(x^q) w_t = [p+q=t]
  let bad = 0, tot = 0;
  for (let p = 0; p < 7; p++) for (let q = 0; q < 7; q++) for (let t = 0; t < 13; t++) {
    let s = 0; for (const T of terms) s ^= ((T.u >> p) & 1) & ((T.v >> q) & 1) & ((T.w >> t) & 1);
    tot++; if (s !== (p + q === t ? 1 : 0)) bad++;
  }
  return { equations: tot, violated: bad };
}
function loadProfiles() { return fs.readFileSync(path.join(DATA, 'rank7-21-profiles.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.trim().split(/\s+/).map(Number)); }
function loadRightForms() {
  return fs.readFileSync(path.join(DATA, 'rank7-21-right-forms.txt'), 'utf8').trim().split(/\r?\n/).map(l => {
    const f = l.trim().split(/\s+/); return { idx: +f[0], marked: +f[1], D: [+f[2], +f[3], +f[4]], hex: f[5], mask: BigInt('0x' + f[5]), raw: l.trim() };
  });
}

function fullQuotient() {
  const n = 49; const piv = new Map(); let dimT = 0;
  const red = x => { for (let b = n - 1; b >= 0; b--) { if ((x >> BigInt(b)) & 1n) { const p = piv.get(b); if (p) x ^= p; } } return x; };
  const add = x => { const r = red(x); if (!r) return false; piv.set(r.toString(2).length - 1, r); return true; };
  const Tm = []; for (let t = 0; t <= 12; t++) { let m = 0n; for (let p = 0; p < 7; p++) { const q = t - p; if (q >= 0 && q <= 6) m |= 1n << BigInt(p * 7 + q); } Tm.push(m); if (add(m)) dimT++; }
  const r1 = (u, v) => { let m = 0n; for (let p = 0; p < 7; p++) if ((u >> p) & 1) m |= BigInt(v) << BigInt(7 * p); return m; };
  const imgs = new Set(); let inT = 0;
  for (let u = 1; u < 128; u++) for (let v = 1; v < 128; v++) { const im = red(r1(u, v)); imgs.add(im.toString(16)); if (!im) inT++; }
  const nist = loadNist(); const piv2 = new Map();
  const red2 = x => { for (let b = n - 1; b >= 0; b--) { if ((x >> BigInt(b)) & 1n) { const p = piv2.get(b); if (p) x ^= p; } } return x; };
  let rk = 0; for (const T of nist.terms) { const r = red2(r1(T.u, T.v)); if (r) { piv2.set(r.toString(2).length - 1, r); rk++; } }
  const Tin = Tm.every(m => red2(m) === 0n);
  return { dimMat: 49, dimT, dimQ: 49 - dimT, rank1Points: 127 * 127, distinctImages: imgs.size, rank1InT: inT, nistSpanRank: rk, nistSpanContainsT: Tin };
}

function formJ(u) { let r = 0; for (let j = 0; j < 7; j++) if ((u >> j) & 1) r |= 1 << (6 - j); return r; }
function formS(u) { let r = 0; for (let j = 0; j < 7; j++) { let s = 0; for (let i = 0; i <= j; i++) if ((i & j) === i) s ^= (u >> i) & 1; if (s) r |= 1 << j; } return r; } // (u∘S)(x^j)=u((x+1)^j)
function polyMul(a, b) { let r = 0; for (let i = 0; i < 7; i++) if ((a >> i) & 1) r ^= b << i; return r; }
function polyJ(a, deg) { let r = 0; for (let j = 0; j <= deg; j++) if ((a >> j) & 1) r |= 1 << (deg - j); return r; }
function polyS(a, deg) { let r = 0; for (let j = 0; j <= deg; j++) if ((a >> j) & 1) { for (let i = 0; i <= j; i++) if ((i & j) === i) r ^= 1 << i; } return r; }
function groupCheck() {
  const res = {};
  let okJ = true, okS = true;
  for (let a = 1; a < 128; a++) for (let b = 1; b < 128; b++) {
    if (polyMul(polyJ(a, 6), polyJ(b, 6)) !== polyJ(polyMul(a, b), 12)) okJ = false;
    if (polyMul(polyS(a, 6), polyS(b, 6)) !== polyS(polyMul(a, b), 12)) okS = false;
  }
  res.tensorPreservedJ = okJ; res.tensorPreservedS = okS;
  const permOf = f => { const p = [0]; for (let u = 1; u < 128; u++) p.push(f(u)); return p; };
  const pJ = permOf(formJ), pS = permOf(formS);
  const key = p => p.join(',');
  const comp = (p, q) => p.map((_, i) => p[q[i]]);
  const id = [...Array(128).keys()];
  const grp = new Map([[key(id), id]]); let frontier = [id];
  while (frontier.length) { const nf = []; for (const g of frontier) for (const h of [pJ, pS]) { const x = comp(h, g); if (!grp.has(key(x))) { grp.set(key(x), x); nf.push(x); } } frontier = nf; }
  res.groupOrder = grp.size;
  res.J_involution = key(comp(pJ, pJ)) === key(id); res.S_involution = key(comp(pS, pS)) === key(id);
  const JS = comp(pJ, pS); res.JS_order3 = key(comp(JS, comp(JS, JS))) === key(id) && key(JS) !== key(id);
  res.bijective = [pJ, pS].every(p => new Set(p).size === 128 && p[0] === 0);
  res.evalFormsPermuted = [1, 64, 127].map(u => [u, pJ[u], pS[u]]);
  const profs = loadProfiles(); const G = [...grp.values()];
  const closures = profs.map(P => { const imgs = new Set(G.map(g => P.map(u => g[u]).sort((x, y) => x - y).join(' '))); return [...imgs].sort(); });
  res.closureSizes = closures.map(c => c.length);
  res.stabilizerSizes = closures.map(c => 6 / c.length);
  res.reps = closures.map(c => c.slice().sort((x, y) => { const a = x.split(' ').map(Number), b = y.split(' ').map(Number); for (let i = 0; i < 21; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; })[0]);
  let inter = 0; for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const s = new Set(closures[i]); if (closures[j].some(x => s.has(x))) inter++; }
  res.pairwiseIntersections = inter; res.repsDistinct = new Set(res.reps).size === 16;
  res.allContainEval = profs.map(P => [1, 64, 127].every(e => P.includes(e)));
  return res;
}

function controls() {
  const nist = loadNist(); const out = { header: [nist.n, nist.r], rows: nist.terms.length, eq637: check637(nist.terms) };
  const D = [1, 16, 64]; out.D = D;
  out.cases = [];
  for (const idx of [0, 2, 5]) {
    const T = nist.terms[idx];
    const a = nist.terms.filter(x => cD(D, x.u) !== 0).length; // 22슬롯 실제 투영, 중복 산입
    const proj = nist.terms.filter(x => cD(D, x.u) !== 0).map(x => rank1(cD(D, x.u), x.v));
    const rec = decide(D, T.u, T.v, a);
    const E = new Ech(21); for (const p of proj) E.add(p);
    const tg = Hmats(D).concat([rank1(cD(D, T.u), T.v)]);
    rec.witnessProjection = { slotsActive: proj.length, distinct: new Set(proj).size, rank: E.dim, containsG: tg.every(g => !E.reduce(g)) };
    rec.term = T.raw; rec.idx = idx; rec.uMask = T.u; rec.vMask = T.v;
    if (rec.status === 'COVER_FOUND') {
      const wmin = rec.cover.w; rec.wmin = wmin; rec.minCoverDim = rec.cover.dimU;
      const atMin = decide(D, T.u, T.v, rec.dimG + wmin); const below = decide(D, T.u, T.v, rec.dimG + wmin - 1);
      rec.boundary = { aEqMin: atMin.status, aMinMinus1: below.status, belowCounts: below.countByDim, belowExpected: below.expectedByDim };
      let rej = 0, acc = 0; const S = rec.cover.S;
      for (let b = 0; b < 21; b++) { const S2 = S.slice(); S2[0] ^= 1 << b; const vc = verifyCover(D, T.u, T.v, a, S2); if (vc.ok) acc++; else rej++; }
      rec.tamper = { flips: 21, rejected: rej, accepted: acc };
      let vrej = 0; for (let b = 0; b < 7; b++) { const v2 = T.v ^ (1 << b); if (!v2) continue; if (!verifyCover(D, T.u, v2, a, S).ok) vrej++; }
      rec.tamperV = { rejected: vrej };
    }
    out.cases.push(rec);
  }
  out.pass = out.eq637.violated === 0 && out.cases.every(c => c.status === 'COVER_FOUND' && c.coverCheck.ok && c.witnessProjection.containsG);
  return out;
}

function yu0() {
  const profs = loadProfiles(); const rf = loadRightForms(); const P = profs[0];
  const rows = rf.filter(r => r.idx === 0);
  const out = { profile: P, profileLen: P.length, rows: rows.map(r => r.raw), nRows: rows.length };
  const marks = new Set(rows.map(r => r.marked)); out.markedForms = [...marks];
  out.markedInProfile = P.includes(rows[0].marked);
  let union = 0n, overlap = false; for (const r of rows) { if (union & r.mask) overlap = true; union |= r.mask; }
  const full = ((1n << 128n) - 1n) ^ 1n; out.exactPartition1to127 = union === full; out.overlap = overlap; out.bit0Set = rows.some(r => r.mask & 1n);
  out.Dindependent = rows.map(r => rankOf(r.D, 7) === 3);
  out.results = []; let excl = 0;
  for (const r of rows) {
    const a = P.filter(u => cD(r.D, u) !== 0).length;
    for (let v = 1; v < 128; v++) if ((r.mask >> BigInt(v)) & 1n) {
      const rec = decide(r.D, r.marked, v, a);
      if (rec.status === 'EXCLUDED') excl++;
      out.results.push({ v, D: r.D, a, c: rec.c, dimH: rec.dimH, dimG: rec.dimG, m: rec.m, maxw: rec.maxw, counts: rec.countByDim, expected: rec.expectedByDim, status: rec.status, cover: rec.cover ? rec.cover.S : undefined });
      checkTime();
    }
  }
  out.excluded = excl; out.tested = out.results.length;
  out.pass = out.exactPartition1to127 && !overlap && !out.bit0Set && out.markedInProfile && marks.size === 1 && excl === 127 && out.tested === 127;
  const r0 = rows[0]; const vs = [...Array(127).keys()].map(i => i + 1).find(v => (r0.mask >> BigInt(v)) & 1n);
  const a0 = P.filter(u => cD(r0.D, u) !== 0).length;
  out.budgetSanity = [];
  for (const da of [1, 2, 3, 21]) { const rec = decide(r0.D, r0.marked, vs, Math.min(21, a0 + da)); out.budgetSanity.push({ v: vs, a: Math.min(21, a0 + da), status: rec.status, w: rec.cover ? rec.cover.w : null, check: rec.coverCheck ? rec.coverCheck.ok : null }); }
  return out;
}

function selftest() {
  const r = {};
  r.pool = POOL.length; r.poolDistinct = new Set(POOL).size; r.poolAllRank1 = POOL.every(isRank1);
  r.rank1Count3x7 = (() => { let c = 0; for (let m = 1; m < (1 << 21); m++) if (isRank1(m)) c++; return c; })();
  r.poolSpanDim = rankOf(POOL, 21);
  const D = [1, 16, 64]; r.dupCount = [1, 1, 1, 2, 64].filter(u => cD(D, u) !== 0).length; // 1,1,1,64 활성 -> 4
  r.gauss = [gauss2(7, 3).toString(), gauss2(4, 2).toString()]; // 11811, 35
  const rec = decide(D, 1, 1, 21); r.smallCase = { status: rec.status, counts: rec.countByDim, expected: rec.expectedByDim };
  r.groupFull = groupCheck();
  r.fullQuotient = fullQuotient();
  return r;
}

const result = { tool: 'enumerate_b.cjs', mode: MODE, limitSec: LIMIT_MS / 1000 };
try {
  result.inputs = {};
  for (const f of ['nist7.txt', 'rank7-21-profiles.txt', 'rank7-21-right-forms.txt', 'RANK.md', 'PROFILE_CUTS.md']) { const p = path.join(DATA, f); result.inputs[f] = { gitBlob: gitBlob(p), sha256: sha256(p), bytes: fs.statSync(p).size }; }
  result.self = { sha256: sha256(__filename) };
  if (MODE === 'selftest' || MODE === 'all') result.selftest = selftest();
  if (MODE === 'controls' || MODE === 'all') result.controls = controls();
  if (MODE === 'yu0' || MODE === 'all') result.yu0 = yu0();
  result.status = 'DONE';
} catch (e) { result.status = timedOut ? 'TIMEOUT' : 'ERROR'; result.error = String(e && (e.code || e.name) || 'ERROR'); }
result.elapsedSec = (Date.now() - T0) / 1000;
result.cpu = process.cpuUsage(); result.maxRssMB = Math.round(process.resourceUsage().maxRSS / 1024);
writeAtomic(OUT, JSON.stringify(result, (k, v) => typeof v === 'bigint' ? v.toString() : v, 1));
