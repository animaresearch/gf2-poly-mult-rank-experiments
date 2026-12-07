# P8: quotient-space search in the fixed 185-candidate pool

Four known 26-product witnesses were used as reference spaces. The search exhausted the blocks formed by adjoining at most three independent directions to any one reference space, accepting all allowed columns in each block. It found no formula with at most 25 products in these blocks.

| Reference witness | Blocks checked | At-most-25 solutions |
|---|---:|---:|
| t10_k26 | 195,773 | 0 |
| w12 | 229,052 | 0 |
| w09 | 232,844 | 0 |
| dual26 | 222,994 | 0 |
| Across references | 880,663 | 0 |

The total can count a block under more than one reference. Within the fixed pool, any at-most-25 solution must therefore supply at least four independent directions modulo every reference span. The rest of the 185-candidate pool and unrestricted P8 remain undecided.

- [Method and replay commands](p8-quotient-blocks/README.md)
- [Decision code](p8-quotient-blocks/explore-3-segmented.cjs), [input and the four witnesses](p8-complement-gravity-185/pool-and-seeds.json), and [case records](p8-quotient-blocks/)
- [ZIP download](p8-185-quotient-blocks.zip) (SHA-256: `2878cb64c8b0a5ae8b5429f42c6ee2d1aa575a365a58b8c8edbd1925a91f2b32`); [individual file checksums](p8-quotient-blocks/SHA256SUMS.txt)

The archive includes the [project license notice](LICENSE). See the [repository README](../../README.md#licensing) for the scope of the existing project licenses.
