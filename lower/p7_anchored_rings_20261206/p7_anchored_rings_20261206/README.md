# P7: Full seven-coefficient multiplication over GF(2)

P7 studies the full product of two polynomials with seven coefficients over GF(2). A bilinear formula expresses the 13 output coefficients using products of linear forms in the input coefficients. A 22-product upper bound is reported in the NIST reference below. No formula using 21 or fewer products is provided here, and a global exclusion of such formulas remains incomplete.

## Entry cover and scope

The P6-style starting cover has 3,370 overlapping branches. These are necessary entry conditions, not a partition and not 3,370 disjoint problems. No global starting branch has been closed by the results summarized below.

**Why the entry cover is complete.** Pad with zero-output terms if necessary. Evaluating the 21 left forms gives a binary linear [21,7] code: for each nonzero left input the product map has rank 7, while each active term has rank at most one. Thus its minimum distance d is at least 7, and the Griesmer bound excludes d ≥ 9. Puncture on the support of a minimum word p. The resulting code has dimension 6 and distance at least ceil(d/2): two lifts q and q+p of a nonzero word of weight r satisfy w(q)+w(q+p)=d+2r. For d=7 the residual has length 14, so Griesmer leaves distances 4, 5, and 6; distance 6 is excluded by puncturing its minimum support, giving length 14−6=8, dimension 5, and distance at least 3. For d=8 the residual has length 13, so Griesmer leaves distances 4 and 5; puncturing a minimum support of size 5 in the latter case gives length 13−5=8, dimension 5, and distance at least 3. Both impossible [8,5,≥3] cases violate the single-error sphere bound, since 32×9>256. The remaining residual distances are therefore 4 or 5 for d=7 and 4 for d=8. Taking a minimum residual word gives one plane with unordered weights (7,7,8), (7,7,10), (7,8,9), or (8,8,8). Each form nonzero on a binary plane takes value one on exactly two of its three nonzero inputs, so the active union size is half the weight sum. Its restricted output dimension cannot exceed that number. Enumerating the 2,667 underlying planes with each compatible assignment of weights to the three inputs, checking the dimension bound, and identifying labelled planes under translation and reversal gives respectively 485, 873, 1,706 and 306 representatives. A potential decomposition can be represented in more than one branch.

Within the first normalized saturated entry branch only, the search separates into 2,688 nonoverlapping type-span classes, called rings. Testing all 31 three-dimensional extensions of the given plane in each ring supplied 83,328 necessary-condition checks and closed zero rings. Passing a necessary test is not a construction. Separately, the earlier screen covered 132 saturated entry planes with 31 extensions each, or 4,092 checks. The two counts concern different domains.

## Fixed-basis experiment

The two-free-term experiment is restricted to the normalized minimum-eight saturated first plane, with ten restricted terms fixed, the different types of the two remaining terms fixed, and common slots at all three vertices. It excluded all 256 compatible fixed bases in this subfamily, including 240 beyond our earlier, locally tested subfamily of 16. These are local exclusions, not ring closures or global exclusions.

The first and second stages checked 268,435,456 and 239,712,256 assignments respectively; 234,094 passed the first stage and none passed the second. The first stage closed 27 bases and the second closed the remaining 229. The selected bases belong to four rings, 64 per ring. They are not a random sample and do not exhaust those rings. An independent implementation checked the 256-basis subfamily cover. A prior fixed basis was independently replayed, but the 256-basis exclusion run has not been independently rerun in full.

## Other structural and solver investigations

The research also examines 12/9 saturation and the eight-slot consequence when one evaluation slot vanishes, residual-generation tests at ranks 7 and 8, and a five-direction representation using commuting idempotent matrices. These are scoped structural investigations, not a proof of the global bound.

Bounded solver runs on rings 1356 and 1364 with a configured 100,000-conflict budget returned UNKNOWN. Five rank-split cases for ring 1356, each with a 100,000-conflict cap, also returned UNKNOWN. UNKNOWN is neither a formula nor an exclusion. The enlarged synthetic control uses 47 slots (42 nonzero terms); its recovered formula passed all 49 original input coefficient pairs, but it is not a 21-term construction. Candidate formulas require direct verification against those 49 pairs, and exclusions require appropriate verified evidence.

## Reproduction

Download [`p7-reproduction-20261206.zip`](p7-reproduction-20261206.zip), extract it, and run these from its top directory with Node.js 20 or later. No network or npm dependencies are needed for the audit and enumeration commands.

```sh
node p7_triangle_two_free_audit_v1.cjs
node idempotent/p7.cjs 1356 emit
node subset/generate.cjs
```

The first command audits the retained result rows; it is not a rerun. To rerun the fixed-basis search, move `p7_triangle_two_free_v1_rows/` out of a **separate copy** and run `node p7_triangle_two_free_run_v1.cjs 0 1` for one row or `node p7_triangle_two_free_run_v1.cjs 0 256` for the whole subfamily. The range is half-open. The package check reran only row 0, not all 256. Full enumeration is computationally intensive. The three-dimensional screen sources and saved results for the earlier 132-plane screen are included separately. `p7_rings_parallel_audit_v1.json` records the later ring screen. `results-summary.json` labels the remaining runs by status and scope. The rank split and synthetic control audit files are under `idempotent/`.

The idempotent command generates CNF, not a solver result. In `idempotent/`, the optional runner is `node solve.cjs ring-1356-emit 100000 55` after setting `P7_SOLVER` to a compatible CaDiCaL executable. Set `P7_CHECKER` to a compatible separate text-LRAT checker that reports the expected JSON if testing UNSAT. Neither executable, external checker, nor incomplete proof fragments are bundled. The subset generator replays structural CNF construction; prior cuts in its input do not come with an independent derivation here. Treat those bounded solver runs as diagnostics, not ring exclusions. The five rank cases split one idempotent by the dimension of its fixed space, not by the rank of the full P7 tensor.

## References

- NIST, [Better Circuits for Binary Polynomial Multiplication](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=920783).
- Yu, [poly8 research](https://github.com/my-name-is-yu/math/tree/main/research/poly8).

## Licensing and contents

Original project code in this repository is licensed under MIT (see `LICENSE` in the archive); documentation is licensed under CC BY 4.0. No separate license for generated data is asserted here. The external references are citations only; their source code and formulas are not redistributed.
