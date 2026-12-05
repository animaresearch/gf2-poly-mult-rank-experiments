# Reproduction record

Node.js 26.5.0. The tests were run against a fresh copy containing only the README, LICENSE, scripts and data. No dependency installation or network access was used. The script paths pointed into that clean copy. Results:

```text
node scripts/test.js
w09, w12, t10_k26: each 26 terms and 960 equations OK
12 restricted transformation slots per witness: OK
restricted t10 vs w09 and w12: no match
positive and tamper controls: OK
28-dimensional sum; 65,025 rank-one pairs; 32 candidates
1,000 subset sample: 0 positive, incomplete
CNF: 6,519 variables; 24,966 clauses
CNF SHA-256: 5a32abdc188d29c7ec11ab6184992812d39b7141a5479237691f52db34ba28ed
Automatic offline tests passed
exit=0

node scripts/enumerate.js --independent
original 64-coordinate method: 1,000 subsets, 0 positive, incomplete
exit=0

node scripts/enumerate.js --full
28-coordinate method: 3,365,856 subsets, 0 positive, complete
elapsed in this run: 12.82 seconds
exit=0
```

The optional source comparison was separately run with the two locally acquired reference files: each external input passed the 960 coefficients and no matches were found with any of the three local witnesses in 12 restricted slots. This does not establish general GL inequivalence. The 64-coordinate command above was only a sample, not a replay of the historical full independent run. The CNF generator does not replay the LRAT acceptance. Timings vary by machine.


## Additional checks (2026-12-05)

- Root offline suite: exit 0.
- Included CNF and proof: hash-bound RUP checker ACCEPT, exit 0; checker tests exit 0, including rejection of a modified real proof without hash binding.
- All three local-replacement selftests: exit 0. These selftests are not a full k4 or k5 replay.
- P3 enumeration and common-input-basis checker: each exit 0; each output matched the included expected JSON file hash.
- Git byte-preserving roundtrip for these files: not completed in the test environment; do not treat the attribute file alone as a verified roundtrip.
- Lower-side full computations were not rerun in these checks.
