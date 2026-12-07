# GF(2) full 7-by-7 polynomial multiplication: scoped experiments

The problem is the full product of two degree-at-most-6 polynomials over GF(2), producing 13 coefficients. We count scalar products of binary linear forms; XOR costs are not included. A 22-product construction is known. **The global existence or impossibility of a formula with at most 21 products remains open.** No claimed exclusion below resolves it.

## Run

Node.js is required; the two scripts use only its built-in modules. Run from this directory:

```sh
node check-10to9.cjs
node check-fibers.cjs /path/to/nist7.txt
```

The first program uses the included independently constructed 22-product seed and prints its result to standard output. It verifies the seed and a rank-preserving flip on all 49 basis input pairs. For deletion set {3,4,5,6,7,8,10,13,21,22}, it keeps 12 columns and tests arbitrary output recombination and up to nine new rank-one products. The previously recorded result has 196 surviving quotient planes, none covering all seven target directions. This one calculation does not decide the other 12 fixed 10-to-9 candidates, which were **not run**.

For the second program, obtain `nist7.txt` yourself from [Yu's public transcription at a fixed revision](https://raw.githubusercontent.com/my-name-is-yu/math/effc44211178a6d3d9f5ab62b6ca2f3d2cedc80a/research/poly8/nist7.txt); the relevant published circuit is described in [NIST's paper](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=920783). This package does not redistribute the external file. Required exact SHA-256 of the input bytes: `23d4dbece17680dab50cc59960577ea0fe0d89b0b121f41d657e5ca1a17d6144`. If the available file has a different hash, do not claim reproduction of this control. The script checks the hash and the complete 49-pair, 637-bit formula identity before testing the quotient. It enumerates 8,192 Hankel matrices and 16,129 nonzero rank-one matrices, and compares a bound with exact ranks for the 511 hyperplanes of that particular nine-dimensional quotient span. A recorded run rejected all 511 and matched exact rank checks; this is a control within a fixed witness span, not an exclusion of all eight-dimensional spaces. The 16 rank-at-most-two Hankel matrices including zero span dimension 8. For the associated low-rank count see https://arxiv.org/abs/2109.05415; the span dimension is a separate computation.

Redirect standard output to a file if desired. Compare mathematical counts rather than byte hashes of newly printed JSON. The included JSON records preserve earlier outputs and are not themselves proof that a new run has taken place.

## Recorded results and scope

* Rotation: lengths 13 and 15 avoid wraparound. Independently computed 15-cycle field blocks cost at least 28 under the stated model. A 13-cycle degree-12 component sees a restricted seven-dimensional input, not arbitrary field inputs. Recoverability from the 7+8 remainder pair is not a saving.
* Independent CRT: coprime irreducible-power places of dimension at most seven, independently paid, with at least 13 reconstruction dimensions, give a recorded minimum of 22. The included CRT construction was recorded as passing all 16,384 input pairs. This is not a general tensor-rank lower bound.
* 5+2 split: the cross-term identity was checked on 49 input basis pairs. In a fixed termwise-symmetric search with five pure terms, 672,211 spaces with at most one external direction and 3,023,616 spaces from only four of 651 two-direction planes had no success. These are not all possible formulas.
* Fixed mixed libraries: among 65,780 choices of 21 from 26 input forms there were zero successes; a separate seven-witness 44-form symmetric library also recorded zero. These are distinct restricted libraries, not additive coverage.
* Fixed local replacement: across seven specified 22-term seeds, 522,291 indexed six-to-five instances were recorded with no success, retaining 16 terms and allowing arbitrary output recombination and up to five arbitrary new rank-one products. This does not exclude other starting formulas.
* Three-point intersections: for 247 masks in each of four fixed arrays, 45, 81, 76 and 105 exclusions respectively are strict additional exclusions beyond both the previous shared-output test and full-kernel two/three-point tests, totaling 307 of 988. Relative to the shared-output test alone the figure is 327. Another overlapping sample produced five witnesses, not additive to 307. A separate recorded direct check reported 312 witnesses and zero discrepancies. The four arrays remain unresolved.
* Lower-side context: the 3,370 potentially overlapping starting branches have zero closed branches. The first normalized branch has 2,688 ring classes and 83,328 necessary-condition checks with zero ring closures. A restricted four-ring test excluded 256 fixed bases, not all four rings. Bounded solver outcomes reported as UNKNOWN are not exclusions.

The rotation, CRT, split, mixed-library, six-to-five and three-point JSON files are **result records**. Their complete generating programs and inputs are not included here, so those complete searches are not independently reproducible from this package alone. The three-point records include 312 selected witness records, but not all inputs needed to regenerate or independently verify their search. No claim of a newly rerun full search is made. The 10-to-9 and fiber scripts have the narrower executable scopes described above.

## Data files

`p7-our-formulas-joint-merge-v1.json` contains our seed and a recorded fixed-library summary. `p7-rotating-crt-audit.json`, `p7-split-5plus2-audit.json`, `p7-role-six-closure-v1.json`, `p7-role-catalog-pool44-v1.json`, `p7_v2_intersection_strict_summary.json`, `p7_v2_intersection_direct_replay.json`, `intersection-witnesses.json`, `p7-fiber-round1-local-result.json`, and `result-10to9.json` are historical result records. `SHA256SUMS.txt` lists package file hashes; it is not a signature or proof of correctness. Third-party datasets and formula files are not included.

## Licensing

The repository licensing scope is unchanged: original project code is MIT (see `LICENSE`), original project documentation is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the included original mathematical data and numerical outputs have no separately specified license. No code or documentation license is implied for those data. Third-party materials retain their own terms and are not bundled here.
