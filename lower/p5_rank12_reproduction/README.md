# P5 rank 12 reproduction

Two independent implementations agree on 263,387 TERM12 keys, key-set SHA-256 `e5df0bff2661ac9413d46abac43ad18ac3c8712467c111eaa573860843e4cc72`, and zero survivors. A 13-term decomposition was rediscovered and is supplied with an independent coefficient verifier. The enumerator copies have publication-only identifier and comment changes; a reduced P3 r6 cross-test agrees on 12 keys and 3 survivors.

Boundary: the clean-room test covered P3 r6 and the supplied decomposition, not the complete P5 r12 run. The coefficient verifier checks the decomposition only. Full P5 enumeration may be expensive and creates large output files; a time-limited or incomplete run is not an exclusion.

Run `node enumerate_a.js 5 12 a.json full` and `node enumerate_b.cjs 5 12 full b.json --time-ms=1500000`, then `node compare.cjs a.json b.json comparison.json`. Compare the count, hash and survivor values with `summary.json`. For a short test, substitute 3 and 6 and compare the resulting comparison file SHA-256 to `sample_expected.json`.

Run `node verify.js decomposition.json verification.json` to check the witness. PASS checks 225 tensor coefficients; compare the output SHA-256 with the bundled verification file. The decomposition is a generated result, not upstream data.