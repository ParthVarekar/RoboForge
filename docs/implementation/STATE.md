# RoboForge implementation state

Release decision **NOT READY**. The [master specification](../../RoboForge_Master_Implementation_Plan.md) remains authoritative. Work in all twelve phases is partial.

The starting Git revision was `50f15bb203f9faa5f5fd725fd18c08ba16aa6cc0`. The working tree already contained changes before implementation, including currency display in Studio, Design and exports. Continue in the current working tree to retain those changes and this work.

## Phase records

| Phase | Record |
| --- | --- |
| 1 | [Baseline and reproducibility](evidence/phase-01/report.md) |
| 2 | [Security and local projects](evidence/phase-02/report.md) |
| 3 | [Responsive and accessible Studio](evidence/phase-03/report.md) |
| 4 | [Catalog and visuals](evidence/phase-04/report.md) |
| 5 | [Electrical model](evidence/phase-05/report.md) |
| 6 | [Board and sketch interfaces](evidence/phase-06/report.md) |
| 7 | [Device behavior](evidence/phase-07/report.md) |
| 8 | [Supplier snapshot ingestion](evidence/phase-08/report.md) |
| 9 | [CAD and arena](evidence/phase-09/report.md) |
| 10 | [Design assistant](evidence/phase-10/report.md) |
| 11 | [Interoperability and exports](evidence/phase-11/report.md) |
| 12 | [Release hardening](evidence/phase-12/report.md) |

## Resume

Read the [release report](../../RELEASE_REPORT.md), [task manifest](tasks.json), [issue ledger](issues.json) and [catalog coverage](catalog-coverage.json). Use the exact commands and failing fixtures in the phase records. Save rerun evidence to a fresh subdirectory.

The [resumed verification](evidence/phase-12/resumed/gates.json) passed 290 unit tests, 82 catalog tests and 18 E2E tests. The dark Chromium matrix timed out. The [follow-up](evidence/phase-12/follow-up/e2e.log) exposed ambiguous pin chooser labels in the new compact workflow. Correcting those labels and workbench redraw scheduling passed the isolated Chromium workflow and dark matrix. [Isolated results](evidence/phase-12/isolated/chromium-workflow/results.json).

The [current complete gate attempt](evidence/phase-12/domain-release-check/gates.json) passed 292 unit tests, 82 catalog checks, 30 E2E cases and 15 visual cases. It also passed the initial bundle and high security budgets. The profiled launch gate failed. Desktop launch p95 was 13.08 s and phone-emulation p95 was 18.97 s against 5 s. Phone-emulation landing LCP p95 was 3.256 s against 3.0 s. [Three samples per profile](evidence/phase-12/domain-release-check/profile-summary.json).

The Studio now loads the 3D and thumbnail modules separately from its controls and defers the below-fold landing circuit checker. The [startup refinement](evidence/phase-12/startup-refined/profile-summary.json) passed the measured desktop and emulated phone launch and LCP budgets. A short-lived toast assertion failed in the Chromium offline design workflow. The test now checks the durable Serial build entry, and passed across the three engines in the component batch.

The current [component batch](evidence/phase-04/report.md) adds FEETECH FS90R V1.0 and Murata PKM13EPYH4000-A0, bringing the catalog to 187 kinds. The latest source passed 296 unit checks, 84 catalog checks and nine targeted production browser cases across Chromium, Firefox and WebKit. A production gate run before the final Murata mass and source-link update passed 30 E2E, 21 visual and three performance cases. Its security check passed on rerun with the Windows trust-root bundle. Thirteen Appendix B variants and the broader release gates remain open. [Batch evidence](evidence/phase-04/component-batch/).

Run `bun install --frozen-lockfile` and `bun x playwright install chromium firefox webkit`, then `bun run check:all <new-evidence-directory>`. The verifier runs a loopback production server from the current build and records commands as they finish. It chooses an available port unless `BASE_URL` specifies one. On this Windows host, package registry and browser installer TLS were verified by pointing `NODE_EXTRA_CA_CERTS` at a temporary export of the Windows system trust certificates.

Use `bun run catalog:inventory <output>` to regenerate the inventory. Continue source-specific acquisition through documented data reuse channels. Leave unresolved hardware revisions in quarantine and use recorded catalog denominators when reporting coverage.

The [Vishay manufacturer batch](evidence/phase-08/vishay-crcw/report.md) adds 1,443 distinct resistor variants across three SMD packages. The runtime catalog contains 1,630 entries. The production gate passed every command, including 302 unit, 90 catalog, 30 E2E, 24 visual and three performance tests. Raycasts reached every new terminal anchor. The named supplier snapshots, remaining seed work and full-release requirements are still open. [Recorded exits](evidence/phase-08/vishay-crcw/gate/gates.json).

The later [DIY catalog batch](evidence/phase-08/diy-catalog/report.md) adds five documented through-hole ICs and advances the inventory to 1,635 entries. It gives the design assistant a parts-layout mode and manual staging for verified components outside the automatic wiring recipes. NPG Lite is searchable as a manufacturer reference pending exact mechanical data. [Batch gates](evidence/phase-08/diy-catalog/gate/gates.json).

The follow-up [Adafruit PCA9685 Rev C batch](evidence/phase-08/pca9685-revc/report.md) raises the catalog to 1,636 entries. Its 62 modeled terminals passed geometry checks. The wiring-only model keeps VCC, the servo rail, the protected terminal input and PWM channels distinct. All ten production gate commands passed. The offline Design layout regression passed for all 1,636 canonical IDs, and the final standalone runs passed 309 unit tests and 97 catalog checks. The ledger ties the new models to exact variants and records current supplier acquisition blockers. [Gate results](evidence/phase-08/pca9685-revc/gate/gates.json), [catalog evidence](evidence/phase-08/report.md).

The [broad catalog batch](evidence/phase-08/broad-catalog/report.md) raises the inventory to 2,892 placeable IDs. It covers additional metal-film and wirewound resistors, four capacitor technologies, ferrite inductors, and axial rectifiers. The Parts panel fetches 1,211 references on demand, including a pinned DigiKey KiCad snapshot and all 142 listings from the observed ThingsBoard device-directory pages. All 2,512 new terminals passed the geometry check. All ten final gate commands passed, including 312 unit, 100 catalog, 36 end-to-end, 27 visual and three performance cases. The full release and supplier-wide coverage remain open. [Final batch gates](evidence/phase-08/broad-catalog/gate-final/gates.json).
