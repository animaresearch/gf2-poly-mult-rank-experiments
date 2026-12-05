# Local term-replacement experiments

These offline scripts examine replacement of indexed terms in the 26-term `w09` and `w12` witnesses from `../data/witnesses.json`. They are adapted from local research implementations. They require Node.js with BigInt support; Node.js v26.5.0 was used for the checks below. Only the Node.js built-in `fs`, `path` and `crypto` modules are used. No package install, network connection or private data is required. Indices are zero-based and strictly increasing. The scripts verify the 8-bit polynomial multiplication tensor identity before actual seed cases.

For each deletion, let B be the span of the retained input rank-one columns and U the span of the target slices modulo B, of dimension d. The question is whether at most k-1 arbitrary nonzero rank-one columns can be added so that their quotient images span U. A negative answer excludes only that local replacement for that indexed deletion, not all 25-term formulas or a global lower bound. Output weights may be recomputed; retained input columns are not restricted to their old output weights.

## Commands

From the repository root:

```sh
node local_replacement/verify_k23.cjs --selftest
node local_replacement/verify_k4.cjs --selftest
node local_replacement/partial_k5.cjs --selftest

node local_replacement/verify_k23.cjs --case w09 9,24 2
node local_replacement/verify_k4.cjs --case w09 0,1,2,21
node local_replacement/partial_k5.cjs --case w09 0,3,6,9,24

node local_replacement/verify_k23.cjs --all both
node local_replacement/verify_k4.cjs --all both
```

The last command is potentially very long. This simplified public k4 runner has no checkpoint or resume; interrupting it loses its aggregate progress. `--all` also accepts `w09` or `w12` instead of `both`. The k5 script is deliberately a single-case partial implementation, not a general exhaustive runner.

## Decision scope and limits

* k2/k3 use the independent verifier's quotient scan. If d exceeds k-1 the answer is no; in the applicable scan branches all 255² input pairs are considered. For k3, d=1, all quotient images are retained, including images outside U: a pair whose XOR is the nonzero target is accepted. **d=0 is explicitly unsupported** and exits with an error rather than returning a result. The observed full run below encountered no unsupported case.
* k4 uses an independently implemented GF(2) basis and the original exact decision tests for d=0,1,2,3 and the dimension rejection for d>3. Its d=2 test includes one internal plus two external images and three external images; d=1 checks one-, two- and three-image combinations. Thus cancellation outside U is not discarded. The d=1 three-image search is quadratic in the number of distinct quotient images. Its selftest compares 200 small instances against brute force and includes explicit outside-U controls. These tests are not a full proof for every possible input.
* k5 is **partial**, not a complete general algorithm. d≤2 returns `unsupported_incomplete`; d=3 and d=4 use the original decision branches, and d>4 is rejected by dimension. When a case is classified possible the script reconstructs and validates a tensor witness. A negative result is limited to the specific case and the stated replacement model. The selftest includes small brute-force and external-image cancellation controls; this is not a substitute for a general proof.

## Observed checks

A clean copy containing only these scripts and `data/witnesses.json` was used offline. All three selftests passed. The fresh k2/k3 `--all both` run completed 5,850 cases: 0 yes and 5,850 no. By seed, k and d: w09 k2 d1=1, d2=324; w09 k3 d2=31, d3=2,569; w12 k2 d1=2, d2=323; w12 k3 d2=53, d3=2,547. This independently reruns the decision code but the public runner does not compare individual cases against the historical producer. Examples from that copy:

* k2 `w09 9,24`: d=1, no, 65,025 pairs scanned.
* k3 `w12 0,1,2`: d=3, no by dimension.
* k4 `w09 0,1,2,21`: d=3, no, 65,025 pairs scanned and 59,104 distinct nonzero images.
* k5 `w09 0,3,6,9,24`: d=3, impossible; `w12 0,1,2,3,4`: d=4, impossible; `w09 0,1,2,3,4`: d=5, impossible by dimension.

The original independent k4 run, distinct from this public port, recorded 29,900 matches against its original producer across five resumable segments, with 2,575,446 ms combined segment elapsed time on that machine. The public k4 full run was **not** executed during this port check. Its simplified runner does not compare against the old producer records and may take longer or shorter.

The original k5 producer run, also distinct from this public port, recorded 131,560 cases: d=3: 102, d=4: 9,522, d=5: 121,936, all classified impossible. No d≤2 cases were present in that recorded run. These are historical run records, not a fresh public-port full run or independent verification of all k5 cases. The public k5 checks above are samples only.

## Integrity

SHA-256 of the files used for the checks:

```text
../data/witnesses.json  a21210a73f1ea11e6f2c473763461d1bbc53a60284cd1025eb143439a598255f
verify_k23.cjs          a6917da7f1ec46ca046fd03e02f3a079b3ed19333dcf65a02f542a73a610deb0
verify_k4.cjs           c0c5aca5f8d9982d16adc35c5cb2145704334c864b50e9938a34ea9b3d1d3e58
partial_k5.cjs          111bd68d870732e9a57b403c42c8a71f01542d48d717498bb03bf2d96d2caa12
```

These hashes identify the checked files, not a mathematical proof or an independent determination of third-party rights.
