# P8 over GF(2): restricted-pool computations

This is a computational research package, not a claimed solution of general P8. P8 here means the full, unreduced product of two eight-coefficient binary polynomials, with 15 output coefficients. A multiplication is one product of two input linear forms; additions over GF(2) are not counted. The data use triples `[u,v,w]`: bits 0..7 of `u` and `v` select input coefficients, and bits 0..14 of `w` select outputs to which that product contributes.

## Results and limits

* The three input formulas in `pool53/witnesses.json` generate a 32-dimensional space W of 8-by-8 binary matrices. Enumeration of all 255^2 nonzero rank-one matrices found 53 in W. The archived hyperplane and dual searches both report no formula with at most 25 products drawn from those 53; a 26-product formula exists in the pool. This establishes a reported minimum of 26 **only for this pool**, subject to the correctness of the search and reduction implementations.
* The dual positive search produced a fourth 26-product witness, `pool53/p8-53-dual-26.json`. Its 26 terms and the three earlier witnesses pass an independently written direct test in this package: all 960 tensor bits and all 65,536 input pairs. This is a verification of the identities, not an independent proof of minimality or a literature-wide novelty claim. The original report compares its output-zero triples against the three earlier formulas; no general equivalence classification is claimed.
* The fixed 77-candidate pool consists of those 53 matrices plus 24 outside W obtained from single flips of the four witnesses. The archived pair reduction considers 276 pairs of the 24 outside elements; 20 pairs have equal quotient class and reduce to 10 distinct effective sums. For the two-outside case the two original products, not their single sum, are charged. Ten archived searches report NO. The separate positive control checks a known 26-product direct flip and its reconstruction, not a 25-product discovery.
* The full 77-candidate computation reports no 25-product formula, with a 26-product witness present, hence minimum 26 **within this fixed 77-candidate pool**. Its reduction reports 737 residual outside selections, 63 normalized cases, and 39 cases after dominance reduction. Two cases reuse the pair computation and 37 new searches report NO. The audit and archived checkpoints are included; these claims depend on the coverage reduction as well as the search programs. Checkpoints are computational records, not independently checkable proof certificates.
* `preflight/p8-single-flip-delete364-result.json` records 14 flips of four seeds and 364 deletion trials, no successes, with positive and negative controls. This is a finite local test, not a general lower bound. The corresponding trial implementation is not included in the designated source material.
* `preflight/p8-combined-flip-pool-preflight-v1.json` reports an extended 185-element pool and `completedSearch25: false`. It is preparation only: **no 185-pool lower-bound decision is claimed**. General P8, including candidates outside these pools, remains open here.

## Contents and provenance

`pool53/`, `pair20/`, and `pool77/` contain selected research code, inputs, result summaries, and per-case checkpoint records. Code and JSON in those directories are original byte-for-byte copies, except `pair20/p8-pair20-terra-v2-positive.cjs`, whose hard-coded local input path was changed to a package-relative path. The adjacent JSON is the original historical result, not a fresh run of the modified code; it records an input hash but does not bind a code hash. No historical result was edited to claim a changed code hash. The other scripts with self-hashed checkpoints retain their original bytes. `verify-witnesses.cjs` is a new, separate checker. `SHA256SUMS.txt` hashes the present package, not evidence that every mathematical reduction is correct.

The archived calculations were not all rerun for this package. A fresh run in empty working directories reproduced the fourth witness with the original dual search, passed the independent direct checker for all four witnesses, and ran the relocated pair positive control successfully. It did not rerun the long negative searches, the 77-pool coverage audit, or the 364 local trials. Historical search outputs and these new tests must not be conflated. The two 53-pool search algorithms use the same underlying data; distinct implementations are not independent empirical datasets or external peer review.

## Run

Requires Node.js with built-in `fs`, `path` and `crypto`; tested with Node.js 22.15.0. No dependencies or network access are needed. From the package root:

```sh
node verify-witnesses.cjs
```

Expected: four JSON lines with `terms:26`, `tensorBits:960`, `tensorMismatch:0`, `inputPairs:65536`, and `inputMismatch:0`.

For a fresh positive witness search, copy **only** `pool53/witnesses.json` into an empty working directory, then run from the package root, replacing `WORK` with that directory:

```sh
node pool53/p8-53-dual.cjs WORK/witnesses.json WORK --positive
```

For the relocated pair positive control, copy **only** `pair20/p8-pair20-input-v1.json` into another empty working directory and run:

```sh
node pair20/p8-pair20-terra-v2-positive.cjs WORK
```

The fresh control writes its own JSON to WORK. It uses the package-relative `pool53/witnesses.json` and should report `directCount:26`, `recoveredCount:26`, and `verified960:true`.

For negative search reproduction, start with a fresh directory containing only the stated input. Existing completed checkpoints are intentionally reusable and can cause an immediate exit without repeating a search. These searches can be expensive; progress and resource requirements depend on the machine.

```sh
# Input: pool53/witnesses.json
node pool53/p8-53-final.cjs WORK/witnesses.json WORK
node pool53/p8-53-dual.cjs WORK/witnesses.json WORK
# Input: pair20/p8-pair20-input-v1.json
node pair20/p8-pair20-terra-search.cjs WORK
# Input: pool77/p8-out77-finalists-v2.json (37 new cases; two pair cases are reused)
node pool77/p8-out77-terra-search.cjs WORK
```

The additional four-outside search `pool77/p8-out4-terra-search.cjs` uses its own script directory for both input and output: copy that script and `p8-out3-profile-v1.json` together into a clean directory, then run `node p8-out4-terra-search.cjs INDEX MILLISECONDS` there for indices 0 through 13. `UNKNOWN` means incomplete and can be resumed; completed checkpoints are reused. Do not treat a checkpoint read as a fresh search. Some search programs record `UNKNOWN` on errors; inspect every status, not just process exit status.

## Scope of release

Only selected mathematical inputs, scripts, and outputs are included. The 364-trial code and an executable independent reproduction of the full 77-case coverage reduction are not included, so the supplied records alone do not independently certify those claims.

## Licensing

The repository licensing scope is unchanged: original project code is MIT (see `LICENSE`), original project documentation is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the included original mathematical data and numerical outputs have no separately specified license. No code or documentation license is implied for those data. Third-party materials retain their own terms and are not bundled here.
