# GF(2) P7 research supplement v1

This supplement adds omitted research code and compact evidence to the existing public release. Keep this directory beside `P7-PUBLIC-20261206-v1`; its already-published inputs are intentionally not duplicated. Node.js is required. Scripts use only Node built-ins. Outputs are written in this directory; remove or rename previously generated outputs before rerunning scripts that use exclusive creation.

## Reproduction

Run from this directory:

```sh
node annihilator.cjs ../P7-PUBLIC-20261206-v1/p7_p6style_cover.json
node quota.cjs
node ring-pressure.cjs 0 1
```

For the recorded full ring range, run `node ring-pressure.cjs 0 672`, then similarly 672 1344, 1344 2016, and 2016 2688. These checks may be expensive. The published ring-generation input is checked by SHA-256 in the code. Each of the 2,688 rings has 31 separate necessary extension checks, 83,328 in total; the recorded audit reports no ring closed. These are necessary tests, not a global construction or impossibility proof.

## Evidence and limitations

`evidence.json` is a compact transcription of recorded mathematical outputs, not a fresh run of these scripts. The quota enumeration reports 3,370 cases, none closed under the 2D upper-quota restriction. The 1,288 saturated inputs are counted directly from the public input; the annihilator program checks the stronger evaluation-functional property if run successfully. The fixed-span pilot is limited to one 22-dimensional rank-one span: 511 hyperplanes checked, none containing the target space in the recorded test. It does not resolve all possible spans or the full P7 problem.

## Replay status

A fresh Node.js 22 replay used the released input files. It reproduced all 3,370 two-dimensional checks with zero exclusions, the unique evaluation-annihilator counts for all 1,288 labelled saturated cases with output dimension and active-union size both 12, and all 2,688 rings with 83,328 extension checks and zero closed rings. `recorded/` contains the complete fresh quota, evaluation-annihilator and ring-screen outputs. These necessary-condition results do not settle P7 or the unrestricted 21-product case. The fixed-span pilot is a historical summary, not part of that fresh rerun.

Download [the supplement archive](p7-research-supplement-20261206.zip) and the [original reproduction archive](p7-reproduction-20261206.zip). Extract them into sibling directories `p7-public-supplement-v1` and `P7-PUBLIC-20261206-v1` respectively. Original code is covered by the included MIT notice; documentation is separately licensed under CC BY 4.0. Third-party code and inputs are not redistributed.