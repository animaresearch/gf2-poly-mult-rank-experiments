# Research map: binary polynomial multiplication

[Start with the reproduction guide](REPRODUCE.md) · [Read the exact P7 and P8 formulas](research-2026-12-07/FORMULAS.md) · [Browse the P7/P8 files](research-2026-12-07/README.md)

The problem is the **full**, unreduced product of two length-(n) coefficient vectors over GF(2). The output has (2n-1) coefficients. We count products of two binary linear forms; XOR is not counted. The diagram is a reading path, not a proof dependency: P3, P5 and P6 experiments do not by themselves settle P7 or P8.

```mermaid
flowchart TD
  T["Full polynomial product over GF(2)"]
  T --> S["Small inputs: P3, P5 and P6"]
  T --> A["P7: seven coefficients"]
  T --> B["P8: eight coefficients"]
  S --> S1["P3: exact finite enumeration"]
  S --> S2["P5: rank-12 reproduction"]
  S --> S3["P6: hyperplanes and cut measurements"]
  A --> A1["Upper side: explicit 22-product constructions"]
  A --> A2["Local search: decompositions, libraries and replacements"]
  A --> A3["Lower side: restricted profiles and anchored rings"]
  A2 -. does not settle .-> A4["Unrestricted P7 at most 21: open here"]
  A3 -. does not settle .-> A4
  B --> B1["Upper side: four 26-product witnesses"]
  B --> B2["Exact search in specified candidate pools"]
  B --> B3["Local replacements and flips"]
  B2 --> B4["Separate pools: 32, 53 and 77 candidates"]
  B3 --> B5["185-candidate pool: prepared, not decided"]
  B4 -. does not settle .-> B6["Unrestricted P8 at most 25: open here"]
  B5 -. does not settle .-> B6
  classDef open fill:#f6e5cb,stroke:#a65314,color:#291502;
  class A4,B5,B6 open;
```

## How to choose an experiment

| Route | Method and result | What you can check |
|---|---|---|
| **P3: start here** | Enumerate rank-one choices and test whether they span the target. Rank 6 in the stated model; nine unordered decompositions, not nine symmetry orbits. | [Source, data, and complete replay](p3/README.md). An independent common-input-basis check is included. |
| **P5: reproduce an exact enumeration** | Rank-12 experiment with two enumeration implementations. The quick witness check and the long enumeration are different tasks. | [P5 commands, inputs and limits](lower/p5_rank12_reproduction/README.md). |
| **P6: compare restrictions** | Hyperplane experiments and a separate rank-16 cut measurement. The latter is not an exclusion. | [Hyperplane checks](lower/p6_hyperplane_restrictions/README.md) and [cut measurement record](lower/p6_r16_cut_measurement/README.md). Note the narrower independent comparison and any upstream dependencies. |
| **P7: construct an upper bound** | Direct identities give 22 products. Rotation, independent CRT, the 5+2 split and fixed mixed libraries explore alternative constructions. | [Two exact formulas](research-2026-12-07/FORMULAS.md#p7-22-products) and [scoped result records](research-2026-12-07/p7/README.md). Many historical searches are records, not one-command replays. |
| **P7: try local compression** | Fix retained products, pass to the quotient, and check possible replacements. One published 10-to-9 deletion set is runnable; 12 other specified candidates were not run. Six-to-five and intersection results are recorded separately. | [10-to-9 verifier](research-2026-12-07/p7/check-10to9.cjs), [its result](research-2026-12-07/p7/result-10to9.json), and [P7 scope](research-2026-12-07/p7/README.md). |
| **P7: test lower-side restrictions** | Profile 0 and anchored-ring restrictions narrow a search. Fixed witness-fiber controls or fixed bases do not cover all P7 decompositions. | [Profile 0 replay](lower/p7_profile0_reproduction/README.md), [anchored-ring notes, replay and supplement](lower/p7_anchored_rings_20261206/p7_anchored_rings_20261206/README.md), and [fiber control and input requirements](research-2026-12-07/p7/README.md). |
| **P8: verify witnesses** | Four explicit 26-product formulas. For each, verify all 960 tensor coefficients and all 65,536 input pairs. The upper bound is not a global minimum. | [Four formulas](research-2026-12-07/FORMULAS.md#p8-26-products) and [direct checker](research-2026-12-07/p8/verify-witnesses.cjs). |
| **P8: test the 32-candidate pool** | A specified transform-10 candidate set has separate span enumeration and a SAT certificate. They concern that pool only. | [Enumeration and scope](README.md#scope-and-evidence) and [CNF, LRAT and checker](certificates/README.md). |
| **P8: test other fixed candidate pools** | Independent search formulations were used on the same 53-candidate data. The fixed 77-candidate computation also reports minimum 26. Its result depends on the case-coverage reduction and the decision searches; checkpoints are records, not proof certificates. | [53-candidate files](research-2026-12-07/p8/pool53/), [outside-pair files](research-2026-12-07/p8/pair20/), [77-candidate files](research-2026-12-07/p8/pool77/), and [replay limits](research-2026-12-07/p8/README.md). |
| **P8: test local changes** | Delete indexed seed terms, recompute output masks, and try to replace the deleted terms with fewer rank-one products. Separate flip trials and candidate-pool expansion do not decide global rank. | [Local replacement code and replay coverage](local_replacement/README.md) and [flip trials and 185-pool preparation](research-2026-12-07/p8/preflight/). |

## Where the map stops

- A **verified witness** proves an upper bound. It does not prove that fewer products are impossible.
- A **restricted exclusion** applies only to the explicitly defined search space. To broaden it, first prove that a proposed reduction covers every case claimed.
- A **recorded run** describes an earlier computation. To independently reproduce it, confirm which inputs, generator, decision code, or certificate are actually available. A checkpoint is not a fresh replay.
- An **open branch** includes an unrun, incomplete or undecided case. In particular, this repository does not settle unrestricted P7 at 21 products or P8 at 25 products.

To build on the work, pick one row above, verify an existing input and output first, then change exactly one assumption or candidate pool. Record the input version, the command and expected result, and classify the outcome as a witness, a bounded exclusion, a partial result, or an undecided case. Keep a clean output directory and record any missing inputs or unhandled branches.
