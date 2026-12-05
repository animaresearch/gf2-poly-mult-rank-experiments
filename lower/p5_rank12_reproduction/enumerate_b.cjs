'use strict';
const fs = require('fs');
const crypto = require('crypto');

const argvAll = process.argv.slice(2);
const opt = {}; for (const a of argvAll) { const m = /^--([a-z-]+)=(.*)$/.exec(a); if (m) opt[m[1]] = m[2]; }
const argv = argvAll.filter(a => !/^--[a-z-]+=/.test(a));
const n = +argv[0], r = +argv[1], mode = argv[2] || 'full', outPath = argv[3];
const TIME_LIMIT_MS = +(opt['time-ms'] || (mode !== 'dumporder' && argv[4]) || 9 * 60 * 1000);
const PROGRESS_MS = 1000 * +(opt['progress-sec'] || 30);
const tStart = Date.now();
const out = { tool: 'enumerate_b.cjs', n, r, mode, timeLimitMs: TIME_LIMIT_MS, checks: {}, stages: {} };
const progPath = outPath + '.progress.json';
let lastProg = 0;
function writeOut(status) {
  out.status = status; out.elapsedMs = Date.now() - tStart; out.cpu = process.cpuUsage(); out.peakRssMB = Math.max(out.peakRssMB || 0, Math.round(process.memoryUsage().rss / 1048576));
  fs.writeFileSync(outPath, JSON.stringify(out, (k, v) => typeof v === 'bigint' ? v.toString() : v, 1));
  try { progress('END:' + status, true); } catch (e) { /* 무시 */ }
}
function progress(stage, force, extra) {
  const now = Date.now(); if (!force && now - lastProg < PROGRESS_MS) return; lastProg = now;
  const rss = Math.round(process.memoryUsage().rss / 1048576); out.peakRssMB = Math.max(out.peakRssMB || 0, rss);
  fs.writeFileSync(progPath, JSON.stringify({ stage, elapsedMs: now - tStart, rssMB: rss, peakRssMB: out.peakRssMB, levelProfile: out.levelProfile || null, extra: extra || null }));
}
function tick(stage, extra) { progress(stage, false, extra); if (Date.now() - tStart > TIME_LIMIT_MS) { const e = new Error('TIME_LIMIT'); e.timeUp = true; e.stage = stage; throw e; } }
function fail(msg) { out.error = msg; writeOut('ERROR'); process.exit(3); }
process.on('uncaughtException', e => {
  if (e && e.timeUp) { out.timeLimitHit = true; out.timeLimitStage = e.stage; writeOut('TIME_LIMIT_INCOMPLETE'); process.exit(0); }
  out.error = String(e && (e.code || e.name) || 'ERROR'); writeOut('ERROR'); process.exit(4);
});
for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGBREAK']) { try { process.on(sig, () => { writeOut('KILLED_' + sig); process.exit(5); }); } catch (e) { /* 미지원 신호 */ } }
if (!(n >= 2 && n <= 6)) fail('n은 2..6만 지원(몫 마스크 32비트: (n-1)^2<=25; n=6은 행렬 BigInt)');

function popc(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }
const hib = x => 31 - Math.clz32(x);           // 최상위 비트 위치
function makeElim(nbits) { return { piv: new Int32Array(nbits).fill(0), has: new Uint8Array(nbits), rank: 0 }; }
function elimAdd(el, v) { // 독립이면 추가하고 true
  while (v) { const b = hib(v); if (!el.has[b]) { el.has[b] = 1; el.piv[b] = v; el.rank++; return true; } v ^= el.piv[b]; }
  return false;
}
function rankOf(vecs, nbits) { const el = makeElim(nbits); for (const v of vecs) elimAdd(el, v); return el.rank; }
function rrefKey(vecs) {
  let rows = [];
  for (let v of vecs) {
    for (const w of rows) if ((v >>> hib(w)) & 1) v ^= w;
    if (v) { const b = hib(v); rows = rows.map(w => ((w >>> b) & 1) ? (w ^ v) : w); rows.push(v); }
  }
  rows.sort((a, b) => b - a);
  return rows.map(w => w.toString(16)).join(',');
}
function clmul(a, b) { let s = 0; for (let j = 0; b >>> j; j++) if ((b >>> j) & 1) s ^= a << j; return s; }

const BIG = n * n > 31;
const MZ = BIG ? 0n : 0;
const mUnit = BIG ? (b => 1n << BigInt(b)) : (b => 1 << b);
const mBit = BIG ? ((X, b) => Number((X >> BigInt(b)) & 1n)) : ((X, b) => (X >>> b) & 1);
const hibBig = X => { const hi = Number(X >> 32n); return hi ? 32 + hib(hi) : hib(Number(X & 0xffffffffn)); };
const mCmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function rankBig(vecs) { const piv = new Map(); let rk = 0; for (let v of vecs) { while (v) { const b = hibBig(v); const p = piv.get(b); if (p === undefined) { piv.set(b, v); rk++; break; } v ^= p; } } return rk; }
function rrefKeyBig(vecs) {
  let rows = [];
  for (let v of vecs) {
    for (const w of rows) if ((v >> BigInt(hibBig(w))) & 1n) v ^= w;
    if (v) { const b = BigInt(hibBig(v)); rows = rows.map(w => ((w >> b) & 1n) ? (w ^ v) : w); rows.push(v); }
  }
  rows.sort((a, b) => mCmp(b, a));
  return rows.map(w => w.toString(16)).join(',');
}
function rrefLowBig(vecs) {
  let rows = [];
  for (let v of vecs) {
    for (const w of rows) { const pb = w & -w; if (v & pb) v ^= w; }
    if (v) { const pb = v & -v; rows = rows.map(w => (w & pb) ? (w ^ v) : w); rows.push(v); }
  }
  return rows.sort(mCmp);
}
const rankM = (vecs) => BIG ? rankBig(vecs) : rankOf(vecs, NN);
const rrefKeyM = vecs => BIG ? rrefKeyBig(vecs) : rrefKey(vecs);

const NN = n * n, NH = 2 * n - 1;
const bitPQ = (p, q) => p * n + q;                // 행렬 비트: (p,q) -> p*n+q
function outer(u, v) {
  if (BIG) { let X = 0n; const V = BigInt(v); for (let p = 0; p < n; p++) if ((u >>> p) & 1) X |= V << BigInt(p * n); return X; }
  let X = 0; for (let p = 0; p < n; p++) if ((u >>> p) & 1) X |= v << (p * n); return X;
}
const H = []; for (let h = 0; h < NH; h++) { let X = MZ; for (let p = 0; p < n; p++) { const q = h - p; if (q >= 0 && q < n) X |= mUnit(bitPQ(p, q)); } H.push(X); }
const qEnt = [], qRep = [];
for (let h = 0; h < NH; h++) { const ps = []; for (let p = 0; p < n; p++) { const q = h - p; if (q >= 0 && q < n) ps.push(p); } for (let i = 1; i < ps.length; i++) { qEnt.push(bitPQ(ps[i], h - ps[i])); qRep.push(bitPQ(ps[0], h - ps[0])); } }
const QD = qEnt.length;
function pi(X) {
  if (BIG) { let y = 0; for (let k = 0; k < QD; k++) if (mBit(X, qEnt[k]) ^ mBit(X, qRep[k])) y |= 1 << k; return y; }
  let y = 0; for (let k = 0; k < QD; k++) if (((X >>> qEnt[k]) ^ (X >>> qRep[k])) & 1) y |= 1 << k; return y;
}
function lift(y) { let X = MZ; for (let k = 0; k < QD; k++) if ((y >>> k) & 1) X |= mUnit(qEnt[k]); return X; }
out.checks.dimT = rankM(H);
out.checks.piT_zero = H.every(X => pi(X) === 0);
out.checks.matrixRepr = BIG ? 'BigInt' : 'Number';
{ const imgs = []; for (let b = 0; b < NN; b++) imgs.push(pi(mUnit(b))); out.checks.rankPi = rankOf(imgs, Math.max(QD, 1)); }
out.checks.QD = QD;
if (out.checks.dimT !== NH || !out.checks.piT_zero || out.checks.rankPi !== (n - 1) ** 2 || QD !== (n - 1) ** 2) fail('T/Q 구성 검사 실패');
for (let y = 0; y < Math.min(1 << QD, 4096); y++) if (pi(lift(y)) !== y) fail('lift 검사 실패');

const evalNames = ['0', '1', 'inf'];
const evalU = [1, (1 << n) - 1, 1 << (n - 1)];
const evalX = evalU.map(u => outer(u, u));
const pts = []; // 비평가: {u,v,X,img}, ID = (u,v) 사전식 정렬 순번
const evalsFound = [];
for (let u = 1; u < (1 << n); u++) for (let v = 1; v < (1 << n); v++) {
  const X = outer(u, v), img = pi(X);
  if (img === 0) evalsFound.push([u, v]); else pts.push({ u, v, X, img });
}
out.checks.rank1_total = ((1 << n) - 1) ** 2;
out.checks.rank1_inT = evalsFound.length;
out.checks.evalsMatchHankelClass = evalsFound.length === 3 && evalsFound.every(([u, v]) => u === v && evalU.includes(u));
if (!out.checks.evalsMatchHankelClass) fail('T 안 rank-1이 0/1/inf 평가 3개가 아님');
out.checks.evalsIndependent = rankM(evalX) === 3;
const NP = pts.length;
const bucket = new Map(); // img -> [ids]
pts.forEach((P, id) => { if (!bucket.has(P.img)) bucket.set(P.img, []); bucket.get(P.img).push(id); });
const bArr = QD >= 20 ? new Uint8Array(1 << QD) : null;
if (bArr) for (const [y, a] of bucket) { if (a.length > 255) fail('버킷 크기 >255'); bArr[y] = a.length; }
const bsize = bArr ? (y => bArr[y]) : (y => { const a = bucket.get(y); return a ? a.length : 0; });
const images = [...bucket.keys()].sort((a, b) => a - b);
out.checks.nonEvalPoints = NP; out.checks.distinctImages = images.length;
const hist = {}; for (const y of images) { const k = bsize(y); hist[k] = (hist[k] || 0) + 1; } out.checks.bucketSizeHist = hist;

function substMat(deg, a, b, c, d) { // 열 i = (a x + b)^i (c x + d)^(deg-i), deg = 차수 상한
  const L1 = b | (a << 1), L2 = d | (c << 1), cols = [];
  for (let i = 0; i <= deg; i++) { let s = 1; for (let t = 0; t < i; t++) s = clmul(s, L1); for (let t = 0; t < deg - i; t++) s = clmul(s, L2); cols.push(s); }
  return cols;
}
const applyCols = (cols, a) => { let s = 0; for (let i = 0; i < cols.length; i++) if ((a >>> i) & 1) s ^= cols[i]; return s; };
const GL2 = [];
for (let m = 0; m < 16; m++) { const a = m & 1, b = (m >> 1) & 1, c = (m >> 2) & 1, d = (m >> 3) & 1; if ((a * d + b * c) % 2 === 1) GL2.push([a, b, c, d]); }
const G = [];
for (const g of GL2) for (const tau of [0, 1]) {
  const cols = substMat(n - 1, ...g), colsOut = substMat(2 * n - 2, ...g);
  const MT = u => { let s = 0; for (let j = 0; j < n; j++) if (popc(cols[j] & u) & 1) s |= 1 << j; return s; };
  const rowMask = []; for (let p = 0; p < n; p++) { let s = 0; for (let j = 0; j < n; j++) if ((cols[j] >>> p) & 1) s |= 1 << j; rowMask.push(s); }
  const unitImg = []; for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) unitImg[bitPQ(p, q)] = tau ? outer(rowMask[q], rowMask[p]) : outer(rowMask[p], rowMask[q]);
  const actX = BIG ? (X => { let s = 0n; for (let b = 0; b < NN; b++) if (mBit(X, b)) s ^= unitImg[b]; return s; })
                   : (X => { let s = 0; for (let b = 0; b < NN; b++) if ((X >>> b) & 1) s ^= unitImg[b]; return s; });
  const qImg = []; for (let k = 0; k < QD; k++) qImg.push(pi(actX(lift(1 << k))));
  const actQ = y => { let s = 0; for (let k = 0; k < QD; k++) if ((y >>> k) & 1) s ^= qImg[k]; return s; };
  G.push({ g, tau, cols, colsOut, MT, actX, actQ });
}
{
  let eq = true;
  for (const gg of G) for (let a = 0; a < (1 << n); a++) for (let b = 0; b < (1 << n); b++)
    if (clmul(applyCols(gg.cols, a), applyCols(gg.cols, b)) !== applyCols(gg.colsOut, clmul(a, b))) eq = false;
  out.checks.groupProductEquivariant = eq;
  out.checks.groupPreservesT = G.every(gg => H.every(X => pi(gg.actX(X)) === 0));
  out.checks.groupPointConsistent = G.every(gg => pts.every(P => { const u2 = gg.MT(P.u), v2 = gg.MT(P.v); const X2 = gg.tau ? outer(v2, u2) : outer(u2, v2); return X2 === gg.actX(P.X) && pi(X2) === gg.actQ(P.img); }));
  const sigs = new Set(G.map(gg => pts.slice(0, Math.min(NP, 64)).map(P => gg.actX(P.X)).join(',') + '|' + evalX.map(x => gg.actX(x)).join(',')));
  out.checks.groupDistinctActions = sigs.size;
  if (!eq || !out.checks.groupPreservesT || !out.checks.groupPointConsistent) fail('군 작용 검사 실패');
}
const ptIndex = new Map(); pts.forEach((P, id) => ptIndex.set(P.X, id));
const evalIndex = new Map(); evalX.forEach((X, i) => evalIndex.set(X, i));
const actPt = (gg, id) => ptIndex.get(gg.actX(pts[id].X));
const actE = (gg, Emask) => { let s = 0; for (let i = 0; i < 3; i++) if ((Emask >>> i) & 1) s |= 1 << evalIndex.get(gg.actX(evalX[i])); return s; };
out.checks.groupPermutesEvals = G.every(gg => evalX.every(X => evalIndex.has(gg.actX(X))));

function orbitCheck(items, keyOf, act) {
  const keys = new Set(items.map(keyOf));
  let closed = true, reps = 0, sum = 0; const stabHist = {};
  for (const x of items) {
    const k = keyOf(x); let isMin = true, stab = 0;
    for (const gg of G) { const k2 = keyOf(act(gg, x)); if (!keys.has(k2)) closed = false; if (k2 < k) isMin = false; if (k2 === k) stab++; }
    if (isMin) { reps++; sum += G.length / stab; stabHist[stab] = (stabHist[stab] || 0) + 1; }
  }
  return { total: items.length, distinctKeys: keys.size, closed, reps, sumGoverStab: sum, identityHolds: closed && sum === items.length && keys.size === items.length, repStabHist: stabHist };
}
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const preimageKey = Ubasis => rrefKeyM(H.concat(Ubasis.map(lift)));

const D = r - NH;
out.D = D;
const mMin = argv[5] && argv[5] !== '-' ? +argv[5] : r - 3;
const PARTIAL_STRIDE = Math.max(1, +(opt['sample-stride'] || argv[6] || 1) || 1);
const SAMPLE_DEPTH = +(opt['sample-depth'] || 2);
const MAX_NODES = +(opt['max-nodes'] || 0); // >0 이면 깊이별 고유 노드 저장 상한(넘으면 저장 중단·표시, 측정 전용)
if (argv[5] && argv[5] !== '-') out.WMIN_OVERRIDE_TEST_ONLY = mMin;
const MAX_DEPTH = Math.min(D, +(opt['max-depth'] || D)); // 깊이 상한(< D 이면 종단·TERM 없음, 측정 전용)
out.sampling = { sampleDepth: SAMPLE_DEPTH, sampleStride: PARTIAL_STRIDE, maxDepth: MAX_DEPTH, maxNodes: MAX_NODES || null };
const forcedPair = D >= 0 && mMin > (1 << D) - 1; // 비평가 상은 첫 몫에서 비영 → 비둘기집으로 같은 상 쌍(무게 2 관계) 강제
out.forcedPairSeed = forcedPair;

function stage1() {
  const coll = images.filter(y => bsize(y) >= 2);
  let rawPairs = 0; for (const y of coll) { const k = bsize(y); rawPairs += k * (k - 1) / 2; }
  const s = { seedRule: forcedPair ? '무게2 최소관계(같은 몫 상의 서로 다른 비평가 원점 쌍)' : '강제 없음: 모든 비평가 상을 첫 방향으로',
    rawSeedPairs: forcedPair ? rawPairs : null, rawSeedsWithE: forcedPair ? rawPairs * 8 : null, weight1Seeds: 0,
    distinctInitialDirections: forcedPair ? coll.length : images.length };
  return { initialDirs: forcedPair ? coll : images, s, coll, rawPairs };
}

function seedOrbitChecks(coll, rawPairs) {
  const pairs = []; for (const y of coll) { const ids = bucket.get(y); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]); }
  const pk = p => { const a = Math.min(p[0], p[1]), b = Math.max(p[0], p[1]); return a * 100000 + b; };
  const res = { pairs: orbitCheck(pairs, pk, (gg, p) => [actPt(gg, p[0]), actPt(gg, p[1])]) };
  if (pairs.length * 8 <= 3e6) {
    const withE = []; for (const p of pairs) for (let E = 0; E < 8; E++) withE.push([E, p]);
    res.pairsWithE = orbitCheck(withE, x => x[0] * 1e10 + pk(x[1]), (gg, x) => [actE(gg, x[0]), [actPt(gg, x[1][0]), actPt(gg, x[1][1])]]);
  }
  res.initialDirs = orbitCheck(coll, y => y, (gg, y) => gg.actQ(y));
  res.seedKeyStreamSha256 = sha(pairs.map(p => [Math.min(...p), Math.max(...p)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(p => p.join(',')).join('\n'));
  return res;
}

function spanAll(basis) { let el = [0]; for (const b of basis) el = el.concat(el.map(x => x ^ b)); return el; }

const tTh = [];
if (D >= 1) { tTh[D] = mMin; for (let k = D; k >= 2; k--) tTh[k - 1] = Math.ceil(tTh[k] * ((1 << (k - 1)) - 1) / ((1 << k) - 1)); }
out.weightThresholds = tTh.slice(1);
const wOf = elems => { let s = 0; for (const y of elems) if (y) s += bsize(y); return s; };

function rrefLow(vecs) {
  let rows = [];
  for (let v of vecs) {
    for (const w of rows) { const pb = w & -w; if (v & pb) v ^= w; }
    if (v) { const pb = v & -v; rows = rows.map(w => (w & pb) ? (w ^ v) : w); rows.push(v); }
  }
  return rows.sort((a, b) => a - b);
}
function canonBytesKey(Ubasis) {
  const rows = BIG ? rrefLowBig(H.concat(Ubasis.map(lift))) : rrefLow(H.concat(Ubasis.map(lift)));
  const s = n + ',' + rows.length + ',' + rows.join(',');
  return { s, key: crypto.createHash('sha256').update(s, 'ascii').digest('hex'), dim: rows.length };
}
const levelsAll = [];
function termSet() {
  const T = { definition: 'TERM_r = {U<=Q: dim U=D, #비평가 점(행렬 단위) with pi(p) in U >= r-3}' };
  if (D < 0) { T.count = 0; T.setSha256 = sha(''); out.term = T; return; }
  const elems = []; // {b, spanned}
  if (D === 0) { if (0 >= mMin) elems.push({ b: [], spanned: true }); }
  else {
    for (const o of levelsAll[D - 1] || []) if (o.w >= mMin) elems.push({ b: o.b, spanned: true });
    for (let d = 1; d <= D - 1; d++) {
      const heavy = (levelsAll[d - 1] || []).filter(o => o.w >= mMin);
      if (heavy.length && d < D - 1) fail(`TERM: dim ${d} < D-1 인 무거운 상생성 V 존재(미지원)`);
      for (const o of heavy) {
        const Vel = spanAll(o.b); const inV = new Set(Vel);
        for (let z = 1; z < (1 << QD); z++) {
          if ((z & 0xfffff) === 0) tick('term-nonspanned', { d, z });
          if (inV.has(z)) continue; let isMin = true, hasImg = false;
          for (const v of Vel) { const y = z ^ v; if (y < z) { isMin = false; break; } if (bsize(y)) hasImg = true; }
          if (!isMin || hasImg) continue;
          elems.push({ b: o.b.concat([z]), spanned: false });
        }
      }
      T['heavyNonSpanningV_dim' + d] = heavy.length;
    }
  }
  const keys = []; const rankHist = {}; let surv = 0, dimBad = 0;
  let ei = 0;
  for (const e of elems) {
    if ((++ei & 0xfff) === 0) tick('term-rank', { done: ei, total: elems.length });
    const ck = canonBytesKey(e.b); if (ck.dim !== r) dimBad++;
    keys.push(ck.key);
    const vecs = evalX.slice(); for (const y of spanAll(e.b)) if (y) { const a = bucket.get(y); if (a) for (const id of a) vecs.push(pts[id].X); }
    const rk = rankM(vecs); rankHist[rk] = (rankHist[rk] || 0) + 1; if (rk === r) surv++;
  }
  keys.sort();
  T.count = elems.length; T.imageSpanned = elems.filter(e => e.spanned).length; T.nonSpanned = elems.length - T.imageSpanned;
  T.distinctKeys = new Set(keys).size; T.preimageDimMismatch = dimBad;
  T.setSha256 = sha(keys.join('\n'));
  T.liftRankHist = rankHist; T.survivorsRankEqR = surv;
  T.depthUniqueCanonCounts = levelsAll.map(L => new Set(L.map(o => canonBytesKey(o.b).key)).size);
  if (elems.length && elems.length <= 2e5) T.orbits = orbitCheck(elems, e => rrefKey(e.b), (gg, e) => ({ b: e.b.map(gg.actQ) }));
  if (elems.length) { T.example = canonBytesKey(elems[0].b); }
  if ((D === 1 || D === 2) && (1 << QD) ** D <= 4e6 * 4) {
    const bk = [];
    if (D === 1) { for (let a = 1; a < (1 << QD); a++) if (bsize(a) >= mMin) bk.push(canonBytesKey([a]).key); }
    else for (let a = 1; a < (1 << QD); a++) for (let b = a + 1; b < (1 << QD); b++) { const c = a ^ b; if (c < b) continue; if (bsize(a) + bsize(b) + bsize(c) >= mMin) bk.push(canonBytesKey([a, b]).key); }
    bk.sort(); T.bruteAllSubspaces = { count: bk.length, setSha256: sha(bk.join('\n')), equal: sha(bk.join('\n')) === T.setSha256 };
  }
  const kp = outPath.replace(/\.json$/, '') + '.term_keys.txt'; fs.writeFileSync(kp, keys.join('\n')); T.keysFile = require('path').basename(kp);
  out.term = T;
}

const survivors = [];
let terminalVisits = 0, passCount = 0, rankFail = 0;
const passKeys = new Set();
function terminal(Bbasis) {
  terminalVisits++;
  const elems = spanAll(Bbasis); const N = [];
  for (const y of elems) if (y) { const a = bucket.get(y); if (a) for (const id of a) N.push(id); }
  if (N.length < mMin) return;
  const key = rrefKey(Bbasis);
  if (passKeys.has(key)) return; passKeys.add(key); passCount++;
  let anyE = false;
  for (let E = 0; E < 8; E++) {
    const vecs = []; for (let i = 0; i < 3; i++) if ((E >>> i) & 1) vecs.push(evalX[i]);
    for (const id of N) vecs.push(pts[id].X);
    if (rankM(vecs) === r) { anyE = true; survivors.push({ Bbasis: Bbasis.slice(), E, N }); }
  }
  if (!anyE) rankFail++;
}

function enumerate() {
  if (D < 0) { out.stages.note = 'D<0: 예산이 dim T 미만 → 분해 불가'; return; }
  if (D === 0) { terminal([]); out.stages.nodesByDepth = [1]; return; }
  let level = new Map(); // key -> {b: basis, w}
  for (const y of images) if (bsize(y) >= tTh[1]) level.set(rrefKey([y]), { b: [y], w: bsize(y) });
  const nodesByDepth = [level.size], levelBases = [[...level.values()].map(o => o.b)];
  levelsAll.push([...level.values()]);
  let extVisits = 0;
  out.levelProfile = [{ k: 1, nodes: level.size, ms: Date.now() - tStart, rssMB: Math.round(process.memoryUsage().rss / 1048576), heavyGeWmin: [...level.values()].filter(o => o.w >= mMin).length }];
  progress('level1', true);
  for (let k = 2; k <= MAX_DEPTH; k++) {
    const next = new Map(); const tk = Date.now(); let parents = 0, visitsK = 0, genRaw = 0, capSkipped = 0;
    let idx = -1;
    for (const { b: U, w } of level.values()) {
      idx++; if (PARTIAL_STRIDE > 1 && k - 1 === SAMPLE_DEPTH && idx % PARTIAL_STRIDE !== 0) continue; // 규모 측정 전용 표본
      parents++; visitsK += images.length;
      if ((parents & 0x3f) === 0) tick('level' + k, { parents, nodes: next.size, genRaw });
      const Uel = spanAll(U); const inU = new Set(Uel);
      for (const x of images) {
        if (inU.has(x)) continue; extVisits++;
        let isMin = true, cw = 0; for (const u of Uel) { const z = x ^ u; const bz = bsize(z); if (z < x && bz > 0) { isMin = false; break; } cw += bz; }
        if (!isMin) continue;                       // 코셋 x+U는 그 안의 최소 '상'에서 한 번만 (v2 수정: 최소원이 상이 아니면 누락되던 결함)
        if (w + cw < tTh[k]) continue;               // 무게 사슬 문턱
        genRaw++;
        const B2 = U.concat([x]); const key = rrefKey(B2);
        if (!next.has(key)) { if (MAX_NODES && next.size >= MAX_NODES) { capSkipped++; continue; } next.set(key, { b: B2, w: w + cw }); }
      }
      if (Date.now() - tStart > TIME_LIMIT_MS) { out.timeLimitHit = true; out.stages.nodesByDepthPartial = nodesByDepth; return; }
    }
    level = next; nodesByDepth.push(level.size); levelBases.push([...level.values()].map(o => o.b));
    out.levelProfile.push({ k, parentsProcessed: parents, parentsTotal: idx + 1, visitsApprox: visitsK, passRaw: genRaw, nodeCapSkipped: capSkipped, nodeCapHit: capSkipped > 0, nodes: level.size, ms: Date.now() - tk, rssMB: Math.round(process.memoryUsage().rss / 1048576), heapMB: Math.round(process.memoryUsage().heapUsed / 1048576), heavyGeWmin: [...level.values()].filter(o => o.w >= mMin).length });
    progress('level' + k + '-done', true);
    levelsAll.push([...level.values()]);
  }
  if (MAX_DEPTH < D) { out.stages.nodesByDepth = nodesByDepth; out.stages.depthCapped = MAX_DEPTH; return; }
  let ti = 0;
  for (const { b } of level.values()) { if ((++ti & 0x3ff) === 0) tick('terminal', { done: ti, total: level.size }); terminal(b); }
  out.stages.nodesByDepth = nodesByDepth;
  out.stages.extensionVisits = extVisits;
  out.stages.nodeNote = '깊이 k 노드 = 서로 다른 k차원 몫 부분공간 U, 상으로 생성, w(U)>=t_k (E 무관; E별 논리 노드는 x8). 마지막 깊이 노드 = 종단 후보 B.';
  if (PARTIAL_STRIDE > 1) return;
  progress('node-orbits', true);
  out.stages.nodeOrbits = levelBases.map(bases => bases.length <= 2e5 ? orbitCheck(bases, b => rrefKey(b), (gg, b) => b.map(gg.actQ)) : { skipped: bases.length });
  out.stages.nodeKeyStreamSha256 = levelBases.map(bases => sha(bases.map(preimageKey).sort().join('\n')));
}

function decomposeBig(sv) {
  const S = []; const piv = new Map();
  const addIndep = X => { let v = X; while (v) { const b = hibBig(v); const p = piv.get(b); if (p === undefined) { piv.set(b, v); return true; } v ^= p; } return false; };
  for (let i = 0; i < 3; i++) if ((sv.E >>> i) & 1) { addIndep(evalX[i]); S.push({ u: evalU[i], v: evalU[i], tag: 'E' + evalNames[i] }); }
  for (const id of [...sv.N].sort((a, b) => a - b)) { if (S.length === r) break; if (addIndep(pts[id].X)) S.push({ u: pts[id].u, v: pts[id].v, tag: 'P' + id }); }
  if (S.length !== r) return { ok: false, why: 'basis size' };
  const rows = [];
  S.forEach((s, i) => { let v = outer(s.u, s.v), c = 1 << i; for (const [w, cw] of rows) if ((v >> BigInt(hibBig(w))) & 1n) { v ^= w; c ^= cw; } if (v) rows.push([v, c]); });
  rows.sort((a, b) => mCmp(b[0], a[0]));
  const coef = []; for (let i = 0; i < r; i++) coef.push(0);
  for (let h = 0; h < NH; h++) {
    let v = H[h], c = 0; for (const [w, cw] of rows) if ((v >> BigInt(hibBig(w))) & 1n) { v ^= w; c ^= cw; }
    if (v) return { ok: false, why: 'H_h not in span' };
    for (let i = 0; i < r; i++) if ((c >>> i) & 1) coef[i] |= 1 << h;
  }
  let ok = true;
  for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) for (let h = 0; h < NH; h++) {
    let s = 0; for (let i = 0; i < r; i++) s ^= ((S[i].u >>> p) & (S[i].v >>> q) & (coef[i] >>> h)) & 1;
    if (s !== (p + q === h ? 1 : 0)) ok = false;
  }
  return { ok, terms: S.map((s, i) => ({ tag: s.tag, u: s.u, v: s.v, c: coef[i] })) };
}
function decompose(sv) {
  if (BIG) return decomposeBig(sv);
  const S = []; const el = makeElim(NN);
  for (let i = 0; i < 3; i++) if ((sv.E >>> i) & 1) { elimAdd(el, evalX[i]); S.push({ u: evalU[i], v: evalU[i], tag: 'E' + evalNames[i] }); }
  for (const id of [...sv.N].sort((a, b) => a - b)) { if (S.length === r) break; if (elimAdd(el, pts[id].X)) S.push({ u: pts[id].u, v: pts[id].v, tag: 'P' + id }); }
  if (S.length !== r) return { ok: false, why: 'basis size' };
  const rows = []; // [vec, combo]
  S.forEach((s, i) => { let v = outer(s.u, s.v), c = 1 << i; for (const [w, cw] of rows) if ((v >>> hib(w)) & 1) { v ^= w; c ^= cw; } if (v) rows.push([v, c]); });
  rows.sort((a, b) => b[0] - a[0]);
  const coef = []; // coef[i] = 출력 마스크 c_i (비트 h)
  for (let i = 0; i < r; i++) coef.push(0);
  for (let h = 0; h < NH; h++) {
    let v = H[h], c = 0; for (const [w, cw] of rows) if ((v >>> hib(w)) & 1) { v ^= w; c ^= cw; }
    if (v) return { ok: false, why: 'H_h not in span' };
    for (let i = 0; i < r; i++) if ((c >>> i) & 1) coef[i] |= 1 << h;
  }
  let ok = true;
  for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) for (let h = 0; h < NH; h++) {
    let s = 0; for (let i = 0; i < r; i++) s ^= ((S[i].u >>> p) & (S[i].v >>> q) & (coef[i] >>> h)) & 1;
    if (s !== (p + q === h ? 1 : 0)) ok = false;
  }
  return { ok, terms: S.map((s, i) => ({ tag: s.tag, u: s.u, v: s.v, c: coef[i] })) };
}

function brute() {
  const all = evalX.map((X, i) => ({ X, e: i })).concat(pts.map((P, id) => ({ X: P.X, id })));
  const M = all.length; let cntSpan = 0, cntIndepSpan = 0; const BE = new Set(); const idx = [];
  const rec = (start, depth) => {
    if (depth === r) {
      const vecs = idx.map(i => all[i].X); const el = makeElim(NN); let indep = true; for (const v of vecs) if (!elimAdd(el, v)) indep = false;
      const rk = el.rank; for (const h of H) elimAdd(el, h);
      if (el.rank === rk) { cntSpan++; if (indep) { cntIndepSpan++; let E = 0; const ys = []; for (const i of idx) { if (all[i].e !== undefined) E |= 1 << all[i].e; else ys.push(pts[all[i].id].img); } BE.add(rrefKey(ys) + '|' + E); } }
      return;
    }
    for (let i = start; i <= M - (r - depth); i++) { idx.push(i); rec(i + 1, depth + 1); idx.pop(); }
  };
  if (r <= M) rec(0, 0);
  return { points: M, subsetsWithTinSpan: cntSpan, independentSubsetsWithTinSpan: cntIndepSpan, distinctBE: BE.size, BEset: [...BE].sort() };
}

const st1 = stage1();
out.stages.stage1 = st1.s;
if (forcedPair || mode === 'seeds') out.stages.stage1Orbits = seedOrbitChecks(st1.coll, st1.rawPairs);
if (mode === 'seeds') { writeOut('SEEDS_ONLY_DONE'); process.exit(0); }
if (mode === 'brute' && n > 3) fail('brute는 n<=3');
{ let tri = 0; const imgSet = new Set(images); for (let i = 0; i < images.length; i++) for (let j = i + 1; j < images.length; j++) { const c = images[i] ^ images[j]; if (c > images[j] && imgSet.has(c)) tri += bsize(images[i]) * bsize(images[j]) * bsize(c); } out.stages.stage1.rawWeight3Triples = tri; }
out.stages.stage1.initialDirsUsed = D >= 1 ? images.filter(y => bsize(y) >= tTh[1]).length : null;
function initialStop() {
  const F = { order: '깊이우선, 첫 방향 = bsize>=t1 인 상 오름차순(몫좌표 정수), 확장 = U 밖 상 오름차순 중 코셋 최소 상', visitsByDepth: new Array(D + 1).fill(0), nodesByDepth: new Array(D + 1).fill(0), terminalTests: 0, rankHist: {}, peakRssMB: 0 };
  out.initial = F;
  if (D < 0) { F.result = 'NONE_EXHAUSTED'; return null; }
  const seen = []; for (let k = 0; k <= D; k++) seen.push(new Set());
  const testTerm = (b) => {
    F.terminalTests++;
    const N = []; for (const y of spanAll(b)) if (y) { const a = bucket.get(y); if (a) for (const id of a) N.push(id); }
    const vecs = evalX.concat(N.map(id => pts[id].X)); const rk = rankM(vecs);
    F.rankHist[rk] = (F.rankHist[rk] || 0) + 1;
    return rk === r ? { Bbasis: b.slice(), E: 7, N } : null;
  };
  if (D === 0) { const s0 = testTerm([]); F.result = s0 ? 'FOUND' : 'NONE_EXHAUSTED'; return s0; }
  let stopTime = false, found = null, tick = 0;
  const rec = (U, w, k) => { // U: k차원 노드
    if (k === D) return testTerm(U);
    const Uel = spanAll(U); const inU = new Set(Uel);
    for (const x of images) {
      if (inU.has(x)) continue; F.visitsByDepth[k + 1]++;
      let isMin = true, cw = 0; for (const u of Uel) { const z = x ^ u; const bz = bsize(z); if (z < x && bz > 0) { isMin = false; break; } cw += bz; }
      if (!isMin || w + cw < tTh[k + 1]) continue;
      const B2 = U.concat([x]);
      if (k + 1 <= D - 2) { const key = rrefKey(B2); if (seen[k + 1].has(key)) continue; seen[k + 1].add(key); }
      F.nodesByDepth[k + 1]++;
      const res = rec(B2, w + cw, k + 1); if (res) return res;
      if ((++tick & 0xffff) === 0) { const m = process.memoryUsage().rss / 1048576; if (m > F.peakRssMB) F.peakRssMB = Math.round(m); progress('initial', false, { dirIdx, visitsByDepth: F.visitsByDepth, nodesByDepth: F.nodesByDepth, terminalTests: F.terminalTests }); if (Date.now() - tStart > TIME_LIMIT_MS) { stopTime = true; return null; } }
      if (stopTime) return null;
    }
    return null;
  };
  let dirIdx = 0;
  for (const y of images) {
    if (bsize(y) < tTh[1]) continue; dirIdx++; F.visitsByDepth[1]++; F.nodesByDepth[1]++;
    found = rec([y], bsize(y), 1);
    if (found || stopTime) { F.initialDirIndexAtStop = dirIdx; F.initialDirImageAtStop = y; break; }
  }
  F.initialDirsTotal = images.filter(y => bsize(y) >= tTh[1]).length;
  F.peakRssMB = Math.max(F.peakRssMB, Math.round(process.memoryUsage().rss / 1048576));
  F.result = found ? 'FOUND' : (stopTime ? 'TIME_LIMIT_INCOMPLETE' : 'NONE_EXHAUSTED');
  return found;
}
function* order12() {
  const seen2 = new Set(); let i1 = 0, i2 = 0;
  for (const y of images) {
    if (bsize(y) < tTh[1]) continue; i1++;
    yield { depth: 1, idx1: i1, idx2: null, b: [y], w: bsize(y) };
    if (D < 2) continue;
    const U = [y], Uel = spanAll(U), inU = new Set(Uel), w = bsize(y);
    for (const x of images) {
      if (inU.has(x)) continue;
      let isMin = true, cw = 0; for (const u of Uel) { const z = x ^ u; const bz = bsize(z); if (z < x && bz > 0) { isMin = false; break; } cw += bz; }
      if (!isMin || w + cw < tTh[2]) continue;
      const B2 = U.concat([x]);
      if (2 <= D - 2) { const key = rrefKey(B2); if (seen2.has(key)) continue; seen2.add(key); }
      i2++; yield { depth: 2, idx1: i1, idx2: i2, b: B2, w: w + cw };
    }
  }
}
if (mode === 'dumporder') {
  const limit = +(argv[4] || 1000), locatePath = argv[7] && argv[7] !== '-' ? argv[7] : null; // argv[5]=무게하한('-'), argv[6]=stride('1')
  const DO = { note: 'initial 모드 깊이 1·2 정규 순서. 탐색·랭크 계산 없음.', thresholds: tTh.slice(1), limit, items: [] };
  let tot1 = 0, tot2 = 0;
  let Bset = null, Bimgs = null;
  if (locatePath) {
    const J = JSON.parse(fs.readFileSync(locatePath, 'utf8')); const dd = (J.decompositions || [J])[0];
    const ys = dd.terms.map(t => pi(outer(t[0], t[1]))).filter(y => y);
    const rows = []; for (let y of ys) { for (const w of rows) if ((y >>> hib(w)) & 1) y ^= w; if (y) rows.push(y); }
    Bset = new Set(spanAll(rows)); Bimgs = [...Bset].filter(y => y && bsize(y) > 0);
    DO.locate = { source: locatePath, Bdim: rows.length, Bweight: wOf([...Bset]), BtermKey: canonBytesKey(rows).key, matches: [] };
  }
  const reaches = (U2, w2) => { // initial 모드 규칙으로 U2 → U3 → B 경로 존재?
    const el2 = spanAll(U2), in2 = new Set(el2);
    for (const x of images) {
      if (in2.has(x)) continue; let isMin = true, cw = 0;
      for (const u of el2) { const z = x ^ u; const bz = bsize(z); if (z < x && bz > 0) { isMin = false; break; } cw += bz; }
      if (!isMin || w2 + cw < tTh[3]) continue;
      if (!Bset.has(x)) continue;
      const U3 = U2.concat([x]), el3 = spanAll(U3), in3 = new Set(el3), w3 = w2 + cw;
      for (const x2 of Bimgs) {
        if (in3.has(x2)) continue; let m2 = true, c2 = 0;
        for (const u of el3) { const z = x2 ^ u; const bz = bsize(z); if (z < x2 && bz > 0) { m2 = false; break; } c2 += bz; }
        if (m2 && w3 + c2 >= tTh[4]) return { x, x2 };
      }
    }
    return null;
  };
  for (const it of order12()) {
    if (it.depth === 1) tot1++; else tot2++;
    if (((tot1 + tot2) & 0x3ff) === 0) tick('dumporder', { tot1, tot2 });
    if (DO.items.length < limit) DO.items.push({ seq: DO.items.length + 1, depth: it.depth, idx1: it.idx1, idx2: it.idx2, basis: it.b, w: it.w, termKey: canonBytesKey(it.b).key });
    if (Bset && it.depth === 2 && D === 4 && it.b.every(v => Bset.has(v))) { const p = reaches(it.b, it.w); if (p && DO.locate.matches.length < 50) DO.locate.matches.push({ idx1: it.idx1, idx2: it.idx2, basis: it.b, via: p }); }
    if (!Bset && DO.items.length >= limit) break;
  }
  DO.totalDepth1 = tot1; DO.totalDepth2 = locatePath ? tot2 : null;
  if (DO.locate) { DO.locate.initialMatch = DO.locate.matches[0] || null; if (DO.locate.initialMatch) DO.locate.initialMatchFractionOfDepth2 = DO.locate.initialMatch.idx2 / tot2; }
  DO.orderSha256 = sha(DO.items.map(x => x.depth + ':' + x.termKey).join('\n'));
  out.dumpOrder = DO; writeOut('DUMP_DONE'); process.exit(0);
}
if (mode === 'initial') {
  const sv = initialStop(); out.initial.elapsedMs = Date.now() - tStart;
  if (sv) {
    const d = decompose(sv); out.initial.formulaOk = d.ok;
    out.initial.canonTermKey = canonBytesKey(sv.Bbasis); // §11.1 규약 키
    if (d.ok) { const p = outPath.replace(/\.json$/, '') + '.decomps.json'; fs.writeFileSync(p, JSON.stringify({ format: '{n,r,terms:[[u,v,c],...]} 정수 마스크 LSB=상수항, c 비트 h = 출력 x^h', n, r, count: 1, decompositions: [{ n, r, E: 7, termKey: out.initial.canonTermKey.key, terms: d.terms.map(t => [t.u, t.v, t.c]) }] })); out.decompsFile = require('path').basename(p); out.decomposition = d.terms; }
  }
  writeOut(out.initial.result); process.exit(0);
}
enumerate();
const MEASURE_ONLY = PARTIAL_STRIDE > 1 || MAX_DEPTH < D || MAX_NODES > 0;
if (!out.timeLimitHit && !MEASURE_ONLY) { progress('termSet', true); termSet(); }
if (PARTIAL_STRIDE > 1) out.PARTIAL_SAMPLE_NOT_A_RUN = `깊이 ${SAMPLE_DEPTH} 노드 중 1/${PARTIAL_STRIDE}만 부모로 확장(규모 측정). 판정·TERM 아님.`;
if (MAX_DEPTH < D) out.DEPTH_CAPPED_NOT_A_RUN = `깊이 ${MAX_DEPTH}까지만(D=${D}). 종단·TERM·판정 없음.`;
if (MAX_NODES > 0) out.NODE_CAP_MEASURE_ONLY = `깊이별 노드 저장 상한 ${MAX_NODES}. 상한에 걸리면 노드 수는 하한.`;
out.terminal = { visits: terminalVisits, distinctPassingCount_ge_rminus3: passCount, passingButRankFail: rankFail, survivorsBE: survivors.length };
if (survivors.length && survivors.length <= 2e5) {
  out.terminal.survivorOrbits = orbitCheck(survivors, s => rrefKey(s.Bbasis) + '|' + s.E, (gg, s) => ({ Bbasis: s.Bbasis.map(gg.actQ), E: actE(gg, s.E) }));
}
const canonKeys = survivors.map(s => preimageKey(s.Bbasis) + '|' + s.E).sort();
out.terminal.survivorKeyStreamSha256 = sha(canonKeys.join('\n'));
if (canonKeys.length <= 5000) out.terminal.survivorCanonicalKeys = canonKeys;
out.terminal.survivorEHist = {}; for (const s of survivors) out.terminal.survivorEHist[s.E] = (out.terminal.survivorEHist[s.E] || 0) + 1;
let verified = 0; const shown = [], exportList = [];
for (const sv of survivors) {
  const d = decompose(sv); if (d.ok) verified++; else out.decompFail = (out.decompFail || 0) + 1;
  if (d.ok) { if (shown.length < 3) shown.push({ E: sv.E, Bkey: rrefKey(sv.Bbasis), terms: d.terms }); if (exportList.length < 20000) exportList.push({ n, r, E: sv.E, canonKey: preimageKey(sv.Bbasis) + '|' + sv.E, terms: d.terms.map(t => [t.u, t.v, t.c]) }); }
}
out.terminal.survivorsFormulaVerified = verified;
out.decompositions = shown;
if (exportList.length) { const p = outPath.replace(/\.json$/, '') + '.decomps.json'; fs.writeFileSync(p, JSON.stringify({ format: '{n,r,terms:[[u,v,c],...]} 정수 마스크 LSB=상수항, c 비트 h = 출력 x^h', n, r, count: exportList.length, decompositions: exportList })); out.decompsFile = require('path').basename(p); }
out.exists = survivors.length > 0;
if (mode === 'brute') {
  const b = brute(); out.brute = { points: b.points, subsetsWithTinSpan: b.subsetsWithTinSpan, independentSubsetsWithTinSpan: b.independentSubsetsWithTinSpan, distinctBE: b.distinctBE };
  const enumBE = survivors.map(s => rrefKey(s.Bbasis) + '|' + s.E).sort();
  out.brute.BEsetEqualsSurvivors = JSON.stringify(enumBE) === JSON.stringify(b.BEset);
  out.brute.existsAgree = (b.subsetsWithTinSpan > 0) === out.exists;
}
writeOut(out.timeLimitHit ? 'TIME_LIMIT_INCOMPLETE' : (MEASURE_ONLY ? 'MEASURE_DONE' : 'DONE'));