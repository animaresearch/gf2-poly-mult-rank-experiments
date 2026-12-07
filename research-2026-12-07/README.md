# Research index: 2026-12-07

These files document restricted computational experiments for full binary polynomial multiplication over GF(2). The formulas, verification code, input data, and recorded runs can be opened directly on GitHub. No ZIP extraction is needed to read them.

- **[Read the formulas term by term](FORMULAS.md):** two 22-product P7 constructions and four 26-product P8 constructions, with the exact input and output masks.
- **[P7 code and data](p7/):** [scope and commands](p7/README.md), [10-to-9 check](p7/check-10to9.cjs), [quotient check](p7/check-fibers.cjs), and a separately published [reversal-symmetric formula](p7/reversal-symmetric-witness.json). The unrestricted 21-product question remains open.
- **[P8 code and data](p8/):** [scope and commands](p8/README.md), [direct witness checker](p8/verify-witnesses.cjs), and [53 candidates](p8/pool53/), [outside pairs](p8/pair20/), [77 candidates](p8/pool77/), and [local trials and 185-candidate preparation](p8/preflight/). The reported minimum of 26 is for the specified pools only. The 185-candidate search and unrestricted 25-product question remain open.

- **[P8 quotient-space search in the 185-candidate pool](p8-quotient-search/):** 880,663 blocks counted across four references; no at-most-25 solution in the tested blocks. This does not decide the full fixed pool.

The original [P7 ZIP](p7-research-2026-12-07.zip), [P8 ZIP](p8-research-2026-12-07.zip), and [ZIP checksums](SHA256SUMS.txt) remain available unchanged. The additional reversal-symmetric P7 formula is not in the original ZIP. Its separate SHA-256 is `b686dba665c40392b9505a8907ee7cafb33c855c869a45997810d29f171fbee8`. The per-package checksum lists correspond to the original archives.
