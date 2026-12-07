# Binary polynomial multiplication: reproducible upper-bound witnesses

This repository studies full binary polynomial multiplication over GF(2) through reproducible bilinear decompositions and scoped computational checks. For eight-coefficient inputs, the original quick start tests three 26-term witnesses: `w09`, `w12` and `t10_k26`. Each term `[u,v,w]` represents `(u·a)(v·b)w`, with bit 0 corresponding to degree 0; the output has 15 coefficients. A fourth 26-term witness and the latest P7 and P8 results are described in the [2026-12-07 research index](research-2026-12-07/README.md). None is presented as a world first.

### Research index

**[Open the research map](MAP.md)** to see the experiment branches, or **[follow the reproduction guide](REPRODUCE.md)** to run the public checks from a fresh copy.

**[Open the exact P7 and P8 formulas](research-2026-12-07/FORMULAS.md)** or [browse their verification code and data](research-2026-12-07/README.md). The files are readable here without downloading an archive.

- **2026-12-07 P8:** A fourth 26-multiplication witness was checked on all 65,536 input pairs and is inequivalent to the original three under a common basis transformation with one-to-one term correspondence. The documented computation reports a minimum of 26 within its fixed 77-candidate set; this repository does not decide whether an unrestricted formula with at most 25 products exists. See the [research index](research-2026-12-07/README.md) for the verification scope and reproduction ZIP and hash guidance.
- **2026-12-07 P7:** A 22-multiplication construction gives an upper bound; this repository does not decide whether an unrestricted formula with at most 21 products exists. See the [research index](research-2026-12-07/README.md) for the applicable conditions and reproduction ZIP and hash guidance.

- **2026-12-06 P7:** [Research notes](lower/p7_anchored_rings_20261206/p7_anchored_rings_20261206/README.md) and [reproduction ZIP](lower/p7_anchored_rings_20261206/p7_anchored_rings_20261206/p7-reproduction-20261206.zip). The work excludes 256 fixed bases in a restricted subfamily; these exclusions do not settle the unrestricted 21-term case.
- **P8:** [Quick-start test](scripts/test.js), [certificates](certificates/README.md), and [local replacement](local_replacement/README.md).
- **P3 and P5:** [P3](p3/README.md) and [P5 rank-12 reproduction](lower/p5_rank12_reproduction/README.md).
- **P6:** [Hyperplane restrictions](lower/p6_hyperplane_restrictions/README.md) and [R16 cut measurement](lower/p6_r16_cut_measurement/README.md).
- **Earlier P7:** [Profile 0 reproduction](lower/p7_profile0_reproduction/README.md), a restricted-profile result rather than a general bound.

## Contents

- [Eight-coefficient witnesses and offline checks](#quick-start).
- [Transform-10 CNF and RUP certificate](certificates/README.md): a restricted 32-candidate problem, not a global lower bound.
- [Three-coefficient multiplication](p3/README.md): finite enumeration and a separate common-input-basis check.
- [Lower-side reproduction materials](lower/README.md): P5, P6 and P7 experiments with distinct scopes and dependencies; see the individual subdirectory descriptions.

## Quick start

Requires Node.js, with no packages or network access. From the repository root:

```sh
node scripts/test.js
```

The automatic test runs four checks. The first checks all 960 tensor coefficients of each witness, twelve restricted transformation slots, and positive and tamper controls. The second checks the output triple-dependency invariant for all three local witnesses. The third independently reconstructs the 28-dimensional parent sum and visits all 65,025 nonzero input pairs; it then samples 1,000 of 3,365,856 subsets. The fourth checks that the independently written CNF generator reproduces the recorded SHA-256 without writing a file. These commands exit nonzero on a failed assertion.

For full subset enumeration, run `node scripts/enumerate.js --full`. For the separate original-64-coordinate calculation use `node scripts/enumerate.js --independent --full`. The latter can take 10 minutes or more depending on hardware. These runs do not require the Internet. A nonzero count of positive subsets causes a nonzero exit. To write the CNF, specify a new output file: `node scripts/make-cnf.js t10-k25.cnf`.

## Scope and evidence

The transform-10 experiment uses two specified parents. Their input-column sum has dimension 28; enumeration of all 255² nonzero rank-one input pairs yields 32 distinct candidate columns in that space. Examination of all C(32,25) = 3,365,856 subsets found no set spanning all 15 target slices. Checking exactly 25 covers all sizes at most 25 because a smaller set can be padded with available candidates. This says nothing about candidates outside that sum space or a global lower bound. The original 28-coordinate production run and a separate 64-coordinate exhaustive implementation both recorded a negative result. The code here provides another 28-coordinate implementation and an optional 64-coordinate calculation; their shared candidate construction is not fully independent.

A separate SAT encoding for the same candidate set and 25-term bound is distinct evidence from subset enumeration. The original CNF and LRAT proof are included in [`certificates/`](certificates/README.md), together with a newly written independent RUP checker. The checker accepts the hash-bound original proof and rejects a mutated real proof without relying on the hash check. Acceptance establishes unsatisfiability of the supplied CNF subject to trust in the checker; the mathematical conclusion additionally depends on the encoding and candidate construction. It is not a global lower bound.

The checker supports the RUP-only text-LRAT subset with positive hints and deletions; it is neither a general LRAT checker nor a formally verified proof checker. The recorded solver was CaDiCaL, but the exact executable version for this run was not independently recorded. No solver executable or pinned proof-generation recipe is supplied. The CNF SHA-256 is `5a32abdc188d29c7ec11ab6184992812d39b7141a5479237691f52db34ba28ed`; the proof SHA-256 is `1f488353bebf2644f730c1504fb76ccbd35cf3ee7dc635f964d168660ed2be36`. See the certificate README for input provenance and the limits of the rights assessment; inclusion does not assert ownership of third-party software or automatically apply the code license to solver output.

From the repository root, replay the certificate and its positive/negative controls:

```sh
node certificates/check-rup.cjs certificates/t10_k25.cnf certificates/t10_k25.lrat
node certificates/test.cjs
```

The broader transform-0 SAT search was last observed running with status **UNKNOWN** (2026-12-05 10:38 KST); it establishes no global nonexistence result.

## Common-basis term-correspondence inequivalence

For the three local formulas w09, w12, and t10_k26 and the two reference formulas (NIST transcription and jets), the numbers of indexed output triples `w_i XOR w_j XOR w_k = 0` are respectively **7, 5, 4, 12, and 13**. Each formula has 26 nonzero terms, satisfies all 960 tensor coefficient equations, and has all 2,600 index triples tested, including repeated output vectors at different indices.

These distinct counts prove pairwise inequivalence under **one common** `GL(8,2) × GL(8,2) × GL(15,2)` transformation, optional global input exchange and term permutation, when rank-one terms correspond one-to-one. For decompositions of the same tensor, the common transformation must preserve that tensor. This does not exclude independently transforming, merging or replacing individual terms and does not establish priority. The complete proof, provenance hashes, and positive common-transformation/permutation test are in [the invariant note](reproduction/TRIPLE_INVARIANT.md).

Run `node scripts/triple-invariant.js` offline for the three local formulas. To include the references, obtain both files yourself from the fixed links below. Save them in the repository root, then run from that directory: `node scripts/triple-invariant.js nist8.txt p8-jets-r26.txt`; neither external formula is distributed here.

## Restricted comparison

The comparison applies the six-element group generated by translation and reversal, plus input exchange, and compares complete term multisets in 12 slots. Some slots duplicate because the included witnesses are symmetric. These transformations preserve all 960 coefficients. The local `t10_k26` witness has no match with either local seed in those slots. Prior post-hoc comparisons also found no match with the two reference formulas below in those slots. This restricted enumeration alone does not test the full isotropy group or establish priority. The separate invariant above proves inequivalence for the broader common-basis term-correspondence relation.

The external formulas are **not redistributed**. To reproduce the comparison, obtain both files yourself from the fixed revision below. Save them in the repository root, then run from that directory: `node scripts/verify.js nist8.txt p8-jets-r26.txt`. This optional step reads your local copies and checks the external formulas as well as their restricted matches to the three local witnesses. The default test remains completely offline. The files are subject to their own licensing terms.

- [Reference NIST transcription, fixed revision](https://github.com/my-name-is-yu/math/blob/effc44211178a6d3d9f5ab62b6ca2f3d2cedc80a/research/poly8/nist8.txt)
- [Reference jets formula, fixed revision](https://github.com/my-name-is-yu/math/blob/effc44211178a6d3d9f5ab62b6ca2f3d2cedc80a/research/poly8/fixtures/p8-jets-r26.txt)
- [Çalık, Dworkin, Dykas and Peralta, 2019](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=928663)

## Three-coefficient experiment

The [P3 experiment](p3/README.md) concerns untruncated multiplication over GF(2) of inputs with three coefficients. Its finite argument and exhaustive enumeration establish bilinear rank 6 in that specific model and find nine individual unordered six-term decompositions, not nine symmetry orbits. Seven are already termwise symmetric. A separate [independent checker](p3/check_common_gl3.cjs) tests all 168 relative invertible input maps, equivalent to testing common input basis pairs for termwise symmetry: the remaining two cannot be made termwise symmetric by one common `GL(3,2) × GL(3,2)` pair, even with global input exchange. This is not a claim that individual terms cannot be changed or replaced. The P3 README describes both the target-preserving stabilizer test and the broader input-basis test.

From the repository root, the following commands print JSON to standard output. Compare their JSON values with `p3/data.json` and `p3/common_gl3_results.json` respectively:

```sh
node p3/enumerate.cjs
node p3/check_common_gl3.cjs
```

## Lower-side materials

See [lower/README.md](lower/README.md) and the case-specific descriptions before interpreting or running them. The P6 hyperplane experiment reports one implementation for 15 representatives, with independent agreement on three only; the P7 result concerns profile 0, not unrestricted rank exclusion. P5 records two implementations for rank-12 enumeration, but its full run is expensive and the short witness check alone does not replay it. P6 r16 is a single-implementation measurement and extrapolation, not an exclusion, and its full rerun is not provided. Some comparisons require separately obtained upstream data, which are not bundled; P7 explicitly lists required files, while the P6 source is used for the specified equivalence checks. These lower-side computations were not rerun as part of the root quick test.

## Local replacement records

The [local replacement package](local_replacement/README.md) supplies offline scripts for indexed deletions from the two local 26-term seeds w09 and w12. For each deletion, it asks whether at most k−1 arbitrary nonzero rank-one input columns can be added to the retained columns, with output masks allowed to be recomputed. Negative results concern only this specified seed, deletion and replacement model; they do not establish global nonexistence of a 25-term decomposition.

- **k=2 and k=3:** the public `verify_k23.cjs --all both` runner has been rerun for all 5,850 cases, with 0 yes and 5,850 no. This reruns the decision code but does not compare case by case against historical producer records. The general d=0 branch is unsupported; the documented full run encountered no d=0 cases.
- **k=4:** the original independent run completed all 29,900 cases and matched the original producer. The public `verify_k4.cjs` port has been run on selftests and samples only, not on all 29,900 cases; its full runner has no checkpoint or resume and does not compare against the historical records.
- **k=5:** the original producer recorded all 131,560 cases as impossible. Independent checking is still partial, not complete. The public `partial_k5.cjs` is a single-case partial implementation; only selftests and samples have been run. It returns `unsupported_incomplete` for d≤2. The recorded producer distribution contains only d=3, 4 and 5; this observation is not a general guarantee for other inputs.

Commands, the full recorded dimension breakdown, selftest details and file hashes are in the linked package. The scripts implement the stated bounded cases, not a general-purpose complete decision procedure for all possible quotient dimensions or inputs.

The approximately 189 million trial target or registered workload must not be interpreted as that many completed trials. The separate search record reported 10,214,420 completed trials before interruption; it was unfinished and does not establish exclusion. No 2.36-fold measured speedup is claimed.

## Licensing

All original project code is licensed under the [MIT License](LICENSE). Original project documentation is licensed separately under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), including documentation accompanying code. The included original mathematical data and generated proof certificates are distributed without a separately specified license; no additional reuse permission or code/document license for them is implied. Third-party material, external sources and solver software retain their own rights and terms; no ownership over them is asserted. See the [certificate provenance note](certificates/README.md) for the limits of the rights assessment.
