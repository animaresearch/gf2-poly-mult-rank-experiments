# GF(2) polynomial multiplication: explicit formulas

These are formulas for **full, unreduced** polynomial multiplication over GF(2), not cyclic or modular products. All additions are XOR. P7 multiplies two polynomials with seven coefficients and outputs 13 coefficients; P8 uses eight coefficients and outputs 15. A product means one multiplication of two binary linear forms. XOR operations are not included in the count.

## How to read the triples

Let A(x) = Σ a_i x^i and B(x) = Σ b_i x^i, with i from 0 to n−1. Each decimal integer triple `[u,v,w]` specifies one term. Bit i of `u` selects a_i and bit i of `v` selects b_i, least-significant bit first. Compute `q = (XOR of selected a_i) AND (XOR of selected b_i)`. For every set bit k of `w`, XOR q into output coefficient c_k. Thus

`c_k = XOR_t (bit_k(w_t) AND (XOR_i bit_i(u_t) a_i) AND (XOR_j bit_j(v_t) b_j))`.

When `u = v`, the same mask is applied to A and B separately; the two inputs are independent. For example, `[3,3,2322]` multiplies `(a_0 XOR a_1)` by `(b_0 XOR b_1)` and adds the result to each output selected by the set bits of 2322.

The identity to check for every i, j, k is `XOR_t bit_i(u_t) bit_j(v_t) bit_k(w_t) = 1 if k = i+j, otherwise 0`. Checking these tensor coefficients proves the formula for all input pairs by bilinearity.

## P7: 22 products

The following independently constructed CRT seed is recorded in [the P7 audit](p7/p7-rotating-crt-audit.json), under `crtSeed.terms`. The source stores `u` and `w`; the middle entry below is `v = u`. The same audit records CRT and fixed-seed local replacement calculations, and [the joint-merge record](p7/p7-our-formulas-joint-merge-v1.json) lists CRT22 among its source constructions. These are scoped computations, not a claim of novelty against the literature. No third-party formula is reproduced here.

<!-- P7-TRIPLES -->
```json
[
  [64, 64, 4644],
  [1, 1, 3483],
  [2, 2, 2322],
  [3, 3, 2322],
  [85, 85, 3612],
  [42, 42, 3612],
  [127, 127, 3048],
  [109, 109, 2580],
  [54, 54, 1548],
  [91, 91, 3096],
  [105, 105, 2800],
  [58, 58, 1988],
  [83, 83, 3380],
  [116, 116, 3976],
  [29, 29, 2124],
  [78, 78, 700],
  [57, 57, 3204],
  [114, 114, 2860],
  [75, 75, 980],
  [92, 92, 1148],
  [101, 101, 1960],
  [46, 46, 3920]
]
```

This formula proves a bilinear upper bound of 22 scalar products. The existence or impossibility of a general 21-product P7 formula is not settled here. Results about particular local replacements, CRT models, or restricted libraries do not establish a global lower bound. See [P7 scope and executable checks](p7/README.md).

### Reversal-symmetric P7 witness

The following separate 22-product construction is available as [machine-readable data](p7/reversal-symmetric-witness.json). It gives the same upper bound, not a 21-product formula.

<!-- P7-REV-TRIPLES -->
```json
[
  [1, 1, 903],
  [2, 2, 1806],
  [3, 3, 1806],
  [23, 23, 1148],
  [32, 32, 3612],
  [39, 39, 1616],
  [46, 46, 1328],
  [54, 54, 1548],
  [57, 57, 1764],
  [58, 58, 404],
  [64, 64, 7224],
  [75, 75, 1960],
  [78, 78, 1260],
  [83, 83, 1400],
  [91, 91, 516],
  [96, 96, 3612],
  [101, 101, 980],
  [105, 105, 700],
  [109, 109, 1032],
  [114, 114, 332],
  [116, 116, 1988],
  [127, 127, 1524]
]
```

## P8: 26 products

This is the fourth witness in [the 53-pool positive result](p8/pool53/p8-53-dual-26.json), under `witness`. It is presented in its recorded order and decimal mask convention.

<!-- P8-TRIPLES -->
```json
[
  [1, 1, 2655],
  [2, 2, 1062],
  [3, 3, 3178],
  [4, 4, 2124],
  [5, 5, 1988],
  [13, 13, 3976],
  [46, 46, 1904],
  [64, 64, 8496],
  [85, 85, 3232],
  [92, 92, 3808],
  [96, 96, 7952],
  [102, 102, 1400],
  [109, 109, 600],
  [114, 114, 2880],
  [128, 128, 25424],
  [151, 151, 720],
  [153, 153, 2800],
  [161, 161, 3976],
  [170, 170, 2520],
  [182, 182, 1200],
  [185, 185, 2448],
  [192, 192, 12712],
  [203, 203, 952],
  [219, 219, 2400],
  [224, 224, 7952],
  [255, 255, 1120]
]
```

This formula proves a bilinear upper bound of 26 scalar products. Reported exclusions of 25 products concern specified finite pools and depend on their search and reduction implementations; they are not a general lower bound. The 185-element pool was only preflighted, not decided. Whether a general P8 formula with 25 or fewer products exists remains open in this work. No literature-wide novelty or global optimality is claimed. See [P8 scope and verification](p8/README.md).


### Three earlier P8 witnesses

The following three 26-product witnesses are included in [the P8 witness data](p8/pool53/witnesses.json), with their recorded identifiers and order. They obey the same conventions and upper-bound scope above.

#### t10_k26

<!-- P8-A-TRIPLES -->
```json
[
  [1, 1, 2655],
  [2, 2, 994],
  [3, 3, 1062],
  [46, 46, 3204],
  [51, 51, 1400],
  [64, 64, 11960],
  [85, 85, 1616],
  [92, 92, 1300],
  [96, 96, 7952],
  [109, 109, 3536],
  [114, 114, 3900],
  [128, 128, 25424],
  [151, 151, 1708],
  [170, 170, 808],
  [182, 182, 2872],
  [185, 185, 3564],
  [192, 192, 12712],
  [202, 202, 2124],
  [204, 204, 700],
  [205, 205, 2124],
  [219, 219, 2400],
  [221, 221, 3976],
  [224, 224, 4248],
  [229, 229, 3060],
  [251, 251, 3976],
  [255, 255, 280]
]
```

#### w12

<!-- P8-B-TRIPLES -->
```json
[
  [1, 1, 2655],
  [2, 2, 1062],
  [3, 3, 3178],
  [4, 4, 2124],
  [5, 5, 6356],
  [13, 13, 3976],
  [64, 64, 8496],
  [85, 85, 3232],
  [92, 92, 2448],
  [101, 101, 7952],
  [102, 102, 1400],
  [109, 109, 600],
  [114, 114, 3120],
  [128, 128, 31808],
  [133, 133, 7952],
  [151, 151, 1440],
  [153, 153, 2800],
  [161, 161, 3976],
  [170, 170, 2520],
  [182, 182, 1200],
  [185, 185, 3808],
  [192, 192, 12712],
  [203, 203, 1224],
  [219, 219, 2400],
  [229, 229, 6240],
  [255, 255, 1120]
]
```

#### w09

<!-- P8-C-TRIPLES -->
```json
[
  [1, 1, 1495],
  [2, 2, 3178],
  [3, 3, 2990],
  [42, 42, 4248],
  [51, 51, 1400],
  [64, 64, 11960],
  [74, 74, 7952],
  [85, 85, 1616],
  [92, 92, 1560],
  [105, 105, 3976],
  [109, 109, 600],
  [114, 114, 3120],
  [128, 128, 29640],
  [151, 151, 2600],
  [170, 170, 5040],
  [182, 182, 2872],
  [185, 185, 360],
  [192, 192, 12712],
  [202, 202, 5980],
  [203, 203, 3204],
  [204, 204, 3380],
  [205, 205, 1988],
  [219, 219, 2400],
  [229, 229, 2296],
  [247, 247, 3976],
  [255, 255, 3728]
]
```

## Reproduce the tensor checks

Save this file as `FORMULAS.md` alongside the `p7/` and `p8/` directories. The following self-contained Node.js command reads the actual tables above, checks their term counts and mask ranges, and tests every tensor coefficient: 7×7×13 = 637 bits for P7 and 8×8×15 = 960 bits for each P8 witness. Zero mismatches proves each identity by bilinearity, without relying on the historical search results. No network or packages are required. The example uses a POSIX shell. In PowerShell, save the JavaScript between the `node` and `NODE` lines as `verify-formulas.cjs` in the same directory and run `node verify-formulas.cjs`.

```sh
node - <<'NODE'
const fs = require('fs');
const text = fs.readFileSync('FORMULAS.md', 'utf8');
for (const [label, n, count] of [['P7', 7, 22], ['P7-REV', 7, 22], ['P8', 8, 26], ['P8-A', 8, 26], ['P8-B', 8, 26], ['P8-C', 8, 26]]) {
  const re = new RegExp('<!-- ' + label + '-TRIPLES -->\\s*```json\\s*([\\s\\S]*?)\\s*```');
  const match = text.match(re);
  if (!match) throw new Error(label + ': table missing');
  const terms = JSON.parse(match[1]);
  if (terms.length !== count) throw new Error(label + ': wrong term count');
  for (const row of terms) {
    if (!Array.isArray(row) || row.length !== 3 ||
        row.some(x => !Number.isInteger(x) || x <= 0) ||
        row[0] >= 2 ** n || row[1] >= 2 ** n || row[2] >= 2 ** (2*n-1))
      throw new Error(label + ': invalid triple');
  }
  let mismatches = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    for (let k = 0; k < 2*n-1; k++) {
      let bit = 0;
      for (const [u,v,w] of terms) bit ^= ((u >> i) & 1) & ((v >> j) & 1) & ((w >> k) & 1);
      if (bit !== Number(k === i+j)) mismatches++;
    }
  console.log(`${label}: ${terms.length} terms, ${n*n*(2*n-1)} tensor bits, ${mismatches} mismatches`);
  if (mismatches) process.exitCode = 1;
}
NODE
```

The package additionally provides `node p8/verify-witnesses.cjs` for its four P8 witnesses, including all 65,536 input pairs. The P7 `check-10to9.cjs` checks a **different** joint-merge seed and its fixed replacement problem, not the CRT table above. Consult each package README for exact working directories, dependencies, and the distinction between rerun checks and historical records.