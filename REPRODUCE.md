# Reproducing the GF(2) polynomial multiplication experiments

This guide reproduces experiments from the public code and data snapshot at commit **`1f4a6894ff5f3b74e2f5727c9b906eaeeda632f0`**. This guide and the map were written after that snapshot. The guide distinguishes runnable checks from archived search results.

## 1. Start here

The experiments concern the full, unreduced product of two binary polynomials: coefficients are in GF(2), so addition is XOR. A term `[u,v,w]` means `(u·a)(v·b)w`, where set bits choose input coefficients and output positions. A P8 input has eight coefficients and its product has 15. The number of terms counts products of binary linear forms, not XOR operations. See [the formulas](research-2026-12-07/FORMULAS.md).

A **witness** is a concrete formula that can be checked; it supplies an upper bound. A **bounded negative search** rules out candidates only within its stated model, assuming the implementation and reduction are correct. An **archived record** reports an earlier computation and is not evidence that you have rerun it. **Open** means the supplied results do not decide the unrestricted question. In particular, a 22-product P7 witness does not exclude 21 products, and a 26-product P8 witness does not exclude 25 globally.

### Requirements

Install Node.js and Git. The commands below use Node's built-in modules, without npm installation. The P8 package reports testing with Node 22.15.0; the local-replacement package reports Node 26.5.0 with BigInt support. Unless stated otherwise, commands run offline after acquisition. Check `node --version`. Results and elapsed times depend on the platform; avoid assuming a fixed runtime or memory bound. Scripts may create files as described below. A nonzero exit, an error, `UNKNOWN`, or `TIME_LIMIT_INCOMPLETE` is not a negative mathematical result.

### Get this exact version

In PowerShell, Command Prompt, or a Unix shell, run:

```sh
git clone https://github.com/animaresearch/gf2-poly-mult-rank-experiments.git
cd gf2-poly-mult-rank-experiments
git checkout --detach 1f4a6894ff5f3b74e2f5727c9b906eaeeda632f0
git rev-parse HEAD
node --version
```

The printed commit must be `1f4a6894ff5f3b74e2f5727c9b906eaeeda632f0`. Alternatively download the [ZIP for this exact commit](https://github.com/animaresearch/gf2-poly-mult-rank-experiments/archive/1f4a6894ff5f3b74e2f5727c9b906eaeeda632f0.zip), extract it and open a terminal in the extracted folder containing `README.md`. A ZIP has no Git metadata, so `git rev-parse` cannot verify it. Do not confuse this repository ZIP with the two research-package ZIPs inside it. For those packages, see [their index and checksums](research-2026-12-07/README.md); the separately published P7 reversal-symmetric formula is not in the original P7 ZIP.

**Working-directory rule:** every command below is explicitly labeled. The repository root is the folder containing `README.md`, `scripts/`, and `research-2026-12-07/`. Forward slashes in these Node paths work in Windows and Unix. Open a new terminal and return to that folder before a block labeled root. Paths supplied as arguments are relative to the current terminal directory, not necessarily to the script's directory. Quote paths containing spaces. A zero exit on its own is not enough for search programs that report `UNKNOWN`; inspect their output and recorded status.

## 2. Quick checks: run from repository root

```sh
node scripts/test.js
node research-2026-12-07/p8/verify-witnesses.cjs
node p3/enumerate.cjs
node p3/check_common_gl3.cjs
```

Expected:

- The root test checks the three original 26-term P8 witnesses, all 960 tensor coefficients per witness, 12 restricted transformation slots and controls; reconstructs 32 candidates from 65,025 nonzero input pairs; samples **1,000** of **3,365,856** subsets; and checks the CNF generator hash. The sample is not the full enumeration.
- The separate P8 checker prints four JSON lines, one each for `t10_k26`, `w12`, `w09`, and `dual26`: each has `terms:26`, `tensorBits:960`, `tensorMismatch:0`, `inputPairs:65536`, and `inputMismatch:0`. This checks identities, not pool minimality.
- P3 prints JSON for comparison with [`p3/data.json`](p3/data.json) and [`p3/common_gl3_results.json`](p3/common_gl3_results.json). The documented finite model has rank 6 and nine unordered six-term decompositions, not nine symmetry orbits. Seven are already termwise symmetric; the separate input-basis check covers 168 relative invertible maps.

In a fresh copy of the public inputs, the four quick commands above and the two checks `node certificates/test.cjs` and `node research-2026-12-07/p7/check-10to9.cjs` were rerun successfully. That is not a replay of the long searches.

## 3. Deeper checks: run from repository root

### Transform-10 full enumeration and certificate

```sh
node scripts/enumerate.js --full
node scripts/enumerate.js --independent --full
node certificates/check-rup.cjs certificates/t10_k25.cnf certificates/t10_k25.lrat
node certificates/test.cjs
node certificates/check-rup.cjs --self-test
```

The recorded full enumeration finds zero spanning subsets among **3,365,856** choices of 25 of the **32** fixed candidates in a 28-dimensional parent sum. The 64-coordinate run may take 10 minutes or longer. Both enumeration implementations share candidate construction, so they are not completely independent. The certificate checker should accept the bundled hash-bound proof; the documented run reports **6,519 variables, 24,966 input clauses, 50,360 additions, 15,604 deletion lines and empty clause 75,326**. The tests include rejection controls. The checker reads both files into memory (the proof is about 4.9 MB) and handles a RUP-only text-LRAT subset, not general LRAT. Acceptance depends on the checker, and the mathematical interpretation also depends on the CNF encoding and candidate construction. No pinned solver executable or complete proof-generation recipe is included. This is a fixed-candidate result, not a global lower bound. Details and hashes: [certificate README](certificates/README.md).

### Local replacement

```sh
node local_replacement/verify_k23.cjs --selftest
node local_replacement/verify_k4.cjs --selftest
node local_replacement/partial_k5.cjs --selftest
node local_replacement/verify_k23.cjs --case w09 9,24 2
node local_replacement/verify_k4.cjs --case w09 0,1,2,21
node local_replacement/partial_k5.cjs --case w09 0,3,6,9,24
node local_replacement/verify_k23.cjs --all both
```

The documented k2/k3 full run gives **5,850 cases, 0 yes and 5,850 no**; the example k2 case scans 65,025 input pairs and reports no. These are fixed-seed, indexed-deletion replacement questions, not unrestricted rank exclusions. The general k2/k3 `d=0` branch is unsupported. The k4 public port has only selftests and samples reported, not a fresh full public-port run; its optional `--all both` can be very long, has no resume and does not compare case by case with historical records. The k5 program is a partial single-case checker; `d≤2` returns `unsupported_incomplete`. The historical k4 and k5 totals are not equivalent to fresh independent reruns. See [local replacement](local_replacement/README.md).

### P7 executable checks

To verify both displayed P7 formulas (and all four P8 formulas), follow the [tensor-check example](research-2026-12-07/FORMULAS.md#reproduce-the-tensor-checks) from `research-2026-12-07/`. It checks the exact tables with a POSIX shell or PowerShell. The separate 10-to-9 check below uses a different joint-merge seed, not either displayed P7 formula.

From the **repository root**:

```sh
node research-2026-12-07/p7/check-10to9.cjs
```

The recorded result for one specified deletion set has **196** surviving quotient planes and none covering all seven target directions. It checks the seed and flip on 49 basis pairs; it does not decide the other 12 fixed candidates or unrestricted P7. Compare mathematical counts with [`result-10to9.json`](research-2026-12-07/p7/result-10to9.json), not a byte hash of fresh printed JSON.

The optional fiber control requires the separately obtained [fixed-revision `nist7.txt`](https://raw.githubusercontent.com/my-name-is-yu/math/effc44211178a6d3d9f5ab62b6ca2f3d2cedc80a/research/poly8/nist7.txt), which is not bundled. Save it at the repository root as `nist7.txt`, then from the **repository root** run:

```sh
node research-2026-12-07/p7/check-fibers.cjs nist7.txt
```

The script checks that the exact input bytes have SHA-256 `23d4dbece17680dab50cc59960577ea0fe0d89b0b121f41d657e5ca1a17d6144`; a different hash is not reproduction of this control. The recorded calculation checks 49 input pairs and compares bounds to exact ranks for **511** hyperplanes in a particular nine-dimensional quotient span, rejecting all 511. It is not a search over all eight-dimensional spaces. Observe the external file's own terms. Other P7 rotation, CRT, split, library, local-replacement and intersection results are historical records: their complete generating programs and inputs are not all included. See [P7 scope](research-2026-12-07/p7/README.md).

### P5 and P6: directory-specific commands

For a short P5 witness check, first change from the root to `lower/p5_rank12_reproduction`:

```sh
cd lower/p5_rank12_reproduction
node verify.js decomposition.json verification-new.json
```

The documented `PASS` checks **225** tensor coefficients of the 13-term witness, not the full rank-12 enumeration. It writes `verification-new.json`; compare its SHA-256 with the bundled verification file as explained in [P5 README](lower/p5_rank12_reproduction/README.md). The documented full two-implementation run reports **263,387** TERM12 keys and zero survivors, but can be expensive and create large files. Its time-limited second implementation can be incomplete; consult the README for the exact commands and completion status before interpreting it.

For the compact P6 restriction check, start a **new terminal at repository root**, then:

```sh
cd lower/p6_hyperplane_restrictions
node enumerate.cjs 6 orbits 0 orbits.json
node enumerate.cjs 6 1 13 rec531.json --time-ms=600000
node compare_sample.cjs orbits.json rec531.json sample_expected.json 531 sample.json
node negative_tests.cjs orbits.json rec531.json sample_expected.json 531 test-output
```

These commands write output files in the current directory. The documented 15 representatives are one implementation's restricted results; only three have reported independent agreement. The compact comparison covers the orbit count and representative 531 only. Exit code 2 and `TIME_LIMIT_INCOMPLETE` mean the timed run did not finish. The optional upper-decomposition equivalence comparison needs a converted external certificate representation not supplied here. P6 r16 is an archived single-implementation measurement and extrapolation, not an exclusion; its full scripts and sampled data are not supplied. See [P6 restrictions](lower/p6_hyperplane_restrictions/README.md) and [r16 measurement](lower/p6_r16_cut_measurement/README.md).

## 4. Longer P8 searches and archived results

The P8 README provides exact commands for the 53-candidate, outside-pair and 77-candidate searches. Read [its Run section](research-2026-12-07/p8/README.md) first: it specifies the required input file and current directory for each. Use a **fresh empty working directory with only the specified input copied in**. Existing completed checkpoints can make a program exit without repeating its search. The four-outside script instead uses its own script directory for inputs and outputs, so copy the script and its stated input together into a clean directory. Some programs can record `UNKNOWN` on errors: inspect each status, not just the process exit code. These searches may be expensive; hardware-dependent runtime, output storage and memory are not guaranteed.

The archived fixed 53-candidate and fixed 77-candidate computations report minimum **26 within their respective pools**, subject to their reductions and implementations. The 77-pool record reports **737** residual selections, **63** normalized cases, and **39** after dominance reduction, with two cases reused and 37 new searches. Checkpoints are records, not independently checkable proof certificates; an executable independent reproduction of the full coverage reduction is not supplied. The 364-trial implementation is also absent. The 185-candidate search is preparation with `completedSearch25: false`, not a completed exclusion. None of these results settles unrestricted P8 at 25.

## 5. Sources, interpretation and reuse

- Repository [README](README.md), [research index](research-2026-12-07/README.md), [formulas](research-2026-12-07/FORMULAS.md), [P7](research-2026-12-07/p7/README.md), [P8](research-2026-12-07/p8/README.md), [lower-side index](lower/README.md), and the linked scripts and JSON are the sources for the statements above.
- External P8 reference formulas are not bundled. The optional `scripts/verify.js` and `scripts/triple-invariant.js` comparisons require separately obtained fixed-revision files; source links and the exact argument order are in the [root README](README.md). Their absence does not prevent the offline quick test. The independent P6 equivalence check has an additional unbundled conversion requirement.
- The repository states that original code is MIT, original documentation CC BY 4.0, and original mathematical data and proof outputs have no separately specified license. Third-party material retains its own terms. Hashes identify bytes, not correctness, authorship, permission, or a fresh run.
- Treat archived `NO`, pending `UNKNOWN`, sampled checks, witness verification, and complete reruns as different kinds of evidence. Record your command, commit, Node version, platform, input hashes, completion status and relevant counts when reporting a new run.
