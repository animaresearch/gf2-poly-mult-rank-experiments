# Replaying the transform-10 certificate

This directory provides the original text CNF and LRAT proof, plus a separately written RUP checker. It concerns only the stated transform-10 set of 32 candidate columns and a budget of at most 25. Acceptance proves that this CNF is unsatisfiable, subject to trusting the checker; relating the CNF to the mathematical claim also requires checking the encoding and candidate construction. It is not a global lower bound.

## Run

Requires Node.js, no packages or network access. From this directory:

```sh
node check-rup.cjs t10_k25.cnf t10_k25.lrat
node test.cjs
node check-rup.cjs --self-test
```

The first command checks both recorded SHA-256 digests and every proof line, and exits zero only after an empty clause has been checked. The second runs small positive and negative tests, plus a deliberately corrupted final hint of the real proof. The third tests the handling of hints after a conflict and valid and invalid deletion lines. The tests invoke the proof checker without digest binding, so rejection checks the proof rather than merely a hash mismatch. They do not change files. For other test instances only, `--unbound` disables both digest checks; do not use it as a substitute for checking the recorded inputs.

The independent checker accepts only a text LRAT subset consisting of RUP additions with positive hints and deletions. All hints, including those following the first conflict, must name active clauses; only hints up to the conflict are used for propagation. A deletion line must carry the most recent addition ID (or the initial clause count before any addition), and every deleted ID must be active and occur only once. RAT hints, new variables, malformed input, missing steps, and failures are rejected. It reads each file into memory. It is not a general-purpose LRAT checker or a formally verified program.

## Recorded inputs and observed result

- `t10_k25.cnf`: 415,196 bytes, SHA-256 `5a32abdc188d29c7ec11ab6184992812d39b7141a5479237691f52db34ba28ed`.
- `t10_k25.lrat`: 4,942,007 bytes, SHA-256 `1f488353bebf2644f730c1504fb76ccbd35cf3ee7dc635f964d168660ed2be36`.
- Independent checker: ACCEPT, 6,519 variables, 24,966 input clauses, 50,360 additions, 15,604 deletion lines, empty clause 75,326.

The root README links to this directory and describes the included proof and checker.

## Provenance and terms

The CNF and proof are experiment data; the proof is a solver-produced certificate, not the solver itself. The recorded solver was CaDiCaL. Version 2.1.2 was observed in the environment, but the exact executable version was not independently captured for this particular run. No solver executable or source is redistributed here.

[CaDiCaL 2.1.2's official LICENSE](https://github.com/arminbiere/cadical/blob/rel-2.1.2/LICENSE) licenses its software under MIT and requires its copyright and permission notices in copies or substantial portions of the software. Its [official README](https://github.com/arminbiere/cadical/blob/rel-2.1.2/README.md) describes a separate proof output. The license text reviewed does not state a separate condition on proof output; this is not a legal determination that every possible output is unprotected, or that the project's code license automatically applies to proof data.

The new `check-rup.cjs` and `test.cjs` were independently written for this package and are distributed under the repository's [MIT license](../LICENSE). The CNF and proof are included as project experiment data; this statement does not assert ownership of third-party software or impose the code license on solver output.
