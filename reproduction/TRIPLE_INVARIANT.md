# Output triple-dependency invariant

For a 26-term decomposition over GF(2), let `W` be the 15 by 26 matrix whose columns are the nonzero output factors `w_i`. Define `N3(W)` as the number of index sets `{i,j,k}` with `i<j<k` and `w_i XOR w_j XOR w_k = 0`. Index sets, not distinct vector values, are counted. In particular, repeated output vectors remain separate indexed columns. Exactly `C(26,3) = 2,600` triples are tested for each formula.

## Claim and proof

Suppose the rank-one terms of one decomposition correspond to those of another under one common tensor transformation in `GL(8,2) × GL(8,2) × GL(15,2)`, optionally one global exchange of the two input modes, and a permutation of the 26 terms. If this is claimed as an equivalence of decompositions of the same multiplication tensor, the common tensor transformation must also preserve that tensor. The argument below applies even to arbitrary invertible common transformations, whether or not they preserve the original tensor.

The input transformations do not alter the output factors. A global input exchange swaps the two input factors and leaves the output factors unchanged. An output map `G` and a term permutation `P` transform the output matrix to `W' = G W P`. Since `G` is invertible, `ker(W') = P^(-1) ker(W)`. A permutation preserves the number of nonzero coordinates of a kernel vector. Over GF(2), a kernel vector with exactly three nonzero coordinates corresponds uniquely to one index triple with zero XOR. Consequently `N3(W') = N3(W)`.

The independently reproduced values are:

| Formula | 960 coefficients | Triples tested | Zero-XOR triples |
| --- | ---: | ---: | ---: |
| w09 | 960/960 | 2,600 | 7 |
| w12 | 960/960 | 2,600 | 5 |
| t10_k26 | 960/960 | 2,600 | 4 |
| NIST transcription | 960/960 | 2,600 | 12 |
| jets | 960/960 | 2,600 | 13 |

All five values differ, so all ten pairs are inequivalent under the stated common term-correspondence equivalence. This is **not** a claim about independently changing the bases of individual terms, merging or replacing terms, or arbitrary manipulations of decompositions; the invariant does not exclude those operations. It is not a priority or world-first claim. Equal counts would not prove equivalence. The Hamming weight used above is the support size of a relation vector indexed by terms, not the coordinate Hamming weight of a `w_i`; the latter is only a basis-dependent coordinate statistic, not a GL invariant.

## Run

`node scripts/triple-invariant.js` checks the three local witnesses offline. The default `node scripts/test.js` includes it. To include the two reference inputs, obtain them yourself from the fixed links in the README, then run:

```sh
node scripts/triple-invariant.js nist8.txt p8-jets-r26.txt
```

The external files are not distributed here. Every run validates the 960 original coefficient equations, all 2,600 triples, nonzero term factors and output-vector hashes. It also applies invertible common maps in all three modes, reverses term order, exchanges the inputs globally, and checks both the transformed tensor and triple-support mapping. This is a positive test, not an exhaustive test of all GL maps; the proof establishes invariance generally. External raw file hashes are printed to assist provenance, while the expected output-vector hashes are checked independent of file line endings. Bit 0 is the first character of each reference bitstring.

## Source fingerprints

The checked public `data/witnesses.json` file SHA-256 is `a21210a73f1ea11e6f2c473763461d1bbc53a60284cd1025eb143439a598255f`. External reference fingerprints observed for the fixed public sources linked in the README:

- reference NIST transcription observed: `aae41e2a5b9dd81269955f79618ea245722a752afb979c68f6d0117f0ea06577`
- reference jets observed: `e1fc7255ba6ae0d664fdcf6116daeeb6aeb9451c764b973d28ecb649ac6faf38`

For each input the script also checks the SHA-256 of the output vectors: each `w` as four lowercase hexadecimal digits followed by a newline, in original term order. These fingerprints are computed from the actual inputs rather than trusted as a substitute for the 960 equations.
