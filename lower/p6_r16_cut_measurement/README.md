# P6 r16 cut measurement

Measurement only, no exclusion claim. A single implementation measured the input-restriction inequality device ON versus OFF on 1,471 paired depth-3 states. The M1 point estimate is 1.83 and the optimistic upper estimate is 2.36, including registration and checking cost. The report omitted 279 duplicate ON rows, keeping one per index. The pre-registered criterion (ratio ≥ 5 and ON cost ≤ 200 core-hours) was not met: the optimistic ratio upper estimate is 2.36 and the ON cost lower estimate including checking is approximately 2.33 × 10⁶ core-hours. The r16 case remains open.

| Depth | OFF states | ON states | OFF time | ON time |
| --- | ---: | ---: | ---: | ---: |
| 2 | 8.02e6 | 7.60e6 | included below | included below |
| 3 | 1.11e10 | 7.63e9 | depth ≤3: 82 core-hours | depth ≤3: 63 core-hours |
| 4 | 5.72e12 | 3.47e12 | included below | included below |
| 5 | 8.89e14 | 3.11e14 | depth 4–5: 4.94e6 core-hours | depth 4–5: 2.70e6 core-hours |

Boundary: figures are extrapolations, not full enumeration. Depth ≤3 uses extrapolated wall-clock measurements, whereas depth 4–5 uses sampled CPU time. The full measurement scripts and large sampled data are omitted because they require large inputs and extensive computation; this summary alone does not rerun the measurement. No standalone reproduction command is available.