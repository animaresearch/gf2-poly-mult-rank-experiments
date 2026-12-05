# Three-coefficient binary polynomial multiplication

This is a self-contained finite computation over F2. It concerns ordinary, untruncated multiplication of two polynomials of degree at most 2, not multiplication modulo a polynomial. Node.js is the only requirement.

```sh
node enumerate.cjs > result.json
```

The checked-in `data.json` is the expected output. Compare JSON values, not whitespace. A successful run exits with status 0; failed assertions exit nonzero. The script enumerates rather than reads the data file.

## Objects and counting

Write a = sum a_i x^i and b = sum b_j x^j, for i,j=0,1,2. A term is (u dot a)(v dot b) w, where u and v are nonzero 3-bit masks and w is a 5-bit mask. Bit i is the coefficient of x^i; arithmetic is XOR/AND. There are 49 possible nonzero rank-one matrices X = u v^T. The target has five 3-by-3 slices H_h with (H_h)_ij = 1 precisely when i+j=h. It has tensor coefficients [i+j=h].

The program visits *unordered sets* of distinct, linearly independent X, ordered only to avoid repeated permutations, and retains sets whose span contains all five slices. Coefficients w are uniquely recovered because X are independent. Over F2, nonzero scalars are only 1, so there is no nontrivial term scaling normalization. The nine results are **individual unordered decompositions**, not nine orbits under a symmetry group. No quotient by input transformations or transpose is used in that count.

This restricted search covers every decomposition with at most six nonzero products: the H_h are linearly independent, so the matrices X span dimension at least five. If their rank is five, their span equals H = span(H_h); only three rank-one matrices lie in H, so they cannot span H. Thus the matrix rank is at least six, forcing six independent, distinct nonzero X for any decomposition using at most six terms. Zero products can be discarded. This also proves the lower bound of six: the program checks that H has dimension five and exactly three of the 49 rank-one matrices are in H. The code also explicitly enumerates independent five-point sets, finding none spanning H. The completeness statement is for this precise F2 bilinear tensor and cost model, not other fields, nonlinear algorithms, or other product problems.

## Symmetry test

A decomposition is termwise symmetric if u=v in every term. For the stated transformation test, enumerate every ordered pair (A,B) in GL(3,F2)^2 that preserves H under X -> A X B^T. Since the action is invertible, inclusion implies equality. There are six such ordered pairs. A pair acts on each term by u -> Au, v -> Bv; the output coordinates are transformed by the uniquely induced invertible map on H, so the full target tensor remains fixed. Test whether *one common pair* makes Au=Bv for every term. Seven are already termwise symmetric; two fail this test for all six pairs. Simultaneous term permutation cannot alter the test, and transposing the two input factors does not change its yes/no answer because the stabilizer includes the swapped pairs. The broader test below also rules out arbitrary common invertible input transformations for the same two term sets. Neither test rules out replacing terms with a different decomposition.

## Arbitrary common input-basis test

`check_common_gl3.cjs` independently checks the nine decompositions in `data.json`, in their stored order. It tests a broader condition than the six target-preserving pairs above: one arbitrary common pair A,B in GL(3,F2) acting on every term. It does not require the transformed tensor to equal the original target in the original coordinates. The condition Au_i = Bv_i for all six terms is equivalent to L u_i = v_i for all six with L = B^(-1)A in GL(3,F2). Conversely, every such L gives a pair, for example A=L and B=I. Nonzero F2 scalars are only 1, so no separate per-term scalar factors are missing.

Run from this directory with Node.js, without packages or network access:

```sh
node check_common_gl3.cjs fresh-common-gl3.json
```

The output file must not already exist. Compare the resulting JSON with `common_gl3_results.json`; omitting the argument prints it to standard output. A successful run exits 0, and any failed assertion exits nonzero. The script reads `data.json` but shares no enumeration or group code with `enumerate.cjs`. Its results are conditional on that input: it rechecks that each of the nine entries has six valid nonzero terms and satisfies all 45 target tensor equations, but does not itself re-enumerate all minimal decompositions. Run `enumerate.cjs` separately to reproduce the nine-term-set completeness and lower-bound computation described above.

The checker generates all 2^9 = 512 binary 3-by-3 matrices by their three columns, in lexicographic order. It retains a matrix exactly when its eight vector images are distinct, giving (8-1)(8-2)(8-4) = 168 invertible matrices. For every input decomposition, it tests every L against every one of the six paired terms. The results file records the 168 column triples and, for each decomposition and each matrix, the number of failed equalities. Thus zero matches is reproducible from the full mismatch arrays, not merely a reported count. It also tests global input exchange by checking L v_i = u_i and verifies that the matching matrices are precisely the inverses of the original matches.

The observed numbers of matching L, in the order of `data.json`, are **1, 1, 1, 1, 1, 1, 0, 0, 1**. Global input exchange gives the same counts. Entries 7 and 8 are the two asymmetric decompositions: no common arbitrary invertible input-basis pair can make their existing terms individually symmetric. The other seven are already termwise symmetric and each has the identity as its sole matching L. Across the nine inputs the checker verifies 9 x 45 = 405 coefficient equations; it also checks all six terms for every matrix in both orientations.

The checker includes a nonidentity positive control obtained from the first symmetric term set using the invertible column triple [2,4,1]: exactly one L is found. Its negative control flips a bit of one right-hand vector in that synthetic control and finds zero L. These controls test the common-map matching logic; the modified synthetic sets are not asserted to be decompositions of the original target tensor. Separately, `enumerate.cjs` flips one output bit in the first term of each of the nine actual solutions and requires both its coefficient and input-pair checks to fail.

A simultaneous reordering of complete terms does not affect the common-map test. Global input exchange is tested as stated; independent exchanges or recombinations of individual factors, term replacement, and conversion to a different decomposition are not ruled out. These finite checks do not establish novelty or exclude prior work: the full prior literature has not been surveyed.

## Checks

For every solution the program checks all 3*3*5=45 tensor coefficients and independently checks multiplication for all 8*8 input pairs. As negative controls it flips one output bit of the first term in each solution and requires both checks to fail. Expected summary: 49 rank-one matrices, 3 in H, 168 invertible 3-by-3 matrices, 6 ordered stabilizer pairs, 9 six-term solutions, 7 symmetric and 2 not symmetrisable under the stated test. The complete computation is small and uses only built-in Node.js modules.
