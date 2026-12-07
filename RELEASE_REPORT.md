# RoboForge Studio release report

**Release decision: NOT READY**  
**Evidence date:** 8 December 2026 (IST)  
**Scope:** Working tree based on `50f15bb203f9faa5f5fd725fd18c08ba16aa6cc0`. No release commit, deployment or hardware validation was performed.

The [master specification](RoboForge_Master_Implementation_Plan.md) defines the release gates. Each of its twelve phases has implementation work and a [phase record](docs/implementation/STATE.md). Several phases reached partial verification while earlier gates were open. All twelve phase statuses remain partial.

## Executed verification

| Command or suite | Result | Evidence |
| --- | --- | --- |
| Broad component catalog | 1,256 new placeable variants and 1,210 new references. All 2,512 new terminals passed geometry checks. The 10 final gate commands passed, including 312 unit, 100 catalog, 36 end-to-end, 27 visual and three performance cases. The security audit passed its high-severity threshold. | [Source and verification records](docs/implementation/evidence/phase-08/broad-catalog/report.md), [first batch gates](docs/implementation/evidence/phase-08/broad-catalog/gate/gates.json), [final batch gates](docs/implementation/evidence/phase-08/broad-catalog/gate-final/gates.json) |
| DIY catalog and design staging | All ten gate commands exited 0. 307 unit, 95 catalog, 33 E2E, 24 visual and three performance cases passed. All 40 new terminals passed the raycast check. | [Source and bench review](docs/implementation/evidence/phase-08/diy-catalog/report.md), [batch gates](docs/implementation/evidence/phase-08/diy-catalog/gate/gates.json) |
| Adafruit PCA9685 Rev C follow-up | All ten batch gate commands exited 0. The gate passed 308 unit, 96 catalog, 33 end-to-end, 27 visual and three performance cases. After adding the exhaustive layout regression, the standalone unit and catalog suites passed 309 and 97 checks. Geometry checks reached all 62 board contacts. | [Source and rerun evidence](docs/implementation/evidence/phase-08/pca9685-revc/report.md), [batch gates](docs/implementation/evidence/phase-08/pca9685-revc/gate/gates.json) |
| Vishay catalog batch | All verification commands exited 0. 302 unit, 90 catalog, 30 E2E, 24 visual and three performance tests passed. The dependency audit passed the high-severity threshold. Terminal rays hit all 2,886 new anchors. | [Batch gates](docs/implementation/evidence/phase-08/vishay-crcw/gate/gates.json), [source and model review](docs/implementation/evidence/phase-08/vishay-crcw/report.md), [catalog browser verification](docs/implementation/evidence/phase-08/vishay-crcw/targeted-browser/results.json) |
| Original `bun run test` | 193 passed in 17 files | [Baseline](docs/implementation/evidence/phase-01/report.md) |
| `bun install --frozen-lockfile`, `bun run typecheck`, `bun run lint`, `bun run build` | Each exited 0 in the actuator batch gate | [Command exits](docs/implementation/evidence/phase-04/component-batch/gate/gates.json) |
| Latest component source | 296 unit tests, 84 catalog checks and 9 targeted production browser cases passed. Chromium displayed both cards and placed both models. The final production build measured 54,131 gzip bytes of initial JavaScript. | [Unit](docs/implementation/evidence/phase-04/component-batch/final-unit.log), [catalog](docs/implementation/evidence/phase-04/component-batch/final-catalog.log), [browser](docs/implementation/evidence/phase-04/component-batch/final-browser/results.json), [bundle](docs/implementation/evidence/phase-04/component-batch/final-bundle.json) |
| Actuator batch `bun run test:e2e` | 30 passed across Chromium, Firefox and WebKit in 4.5 min before the final Murata metadata update | [Browser log](docs/implementation/evidence/phase-04/component-batch/gate/test-e2e.log) |
| Actuator batch `bun run test:visual` and `bun run test:perf` | 21 visual cases and 3 Chromium performance cases passed. Initial JavaScript was 54,125 gzip bytes. | [Visual results](docs/implementation/evidence/phase-04/component-batch/gate/test-visual/results.json), [performance log](docs/implementation/evidence/phase-04/component-batch/gate/test-perf.log) |
| Actuator batch dependency audit | Registry TLS verification required the Windows trust-root bundle. The rerun checked 269 packages and passed the high severity threshold, with one advisory below that threshold. | [Initial error](docs/implementation/evidence/phase-04/component-batch/gate/test-security.log), [successful rerun](docs/implementation/evidence/phase-04/component-batch/final-security-rerun.log) |
| `bun run test` | 292 passed in 25 files, 4.52 s | [Unit log](docs/implementation/evidence/phase-12/domain-release-check/test.log) |
| `bun run test:catalog` | 82 passed in 6 files | [Catalog log](docs/implementation/evidence/phase-12/domain-release-check/test-catalog.log) |
| `bun run test:e2e` | 30 passed across Chromium, Firefox and WebKit, 6.2 min | [Browser log](docs/implementation/evidence/phase-12/domain-release-check/test-e2e.log), [Playwright results](docs/implementation/evidence/phase-12/domain-release-check/test-e2e/results.json) |
| `bun run test:visual` | 15 passed across Chromium, Firefox and WebKit, 6.7 min | [Visual log](docs/implementation/evidence/phase-12/domain-release-check/test-visual.log), [screenshots and results](docs/implementation/evidence/phase-12/domain-release-check/test-visual/) |
| `bun run test:visual` on the supervised build | 12 passed and 3 dark contrast failures. Both Chromium viewport matrices finished. | [Visual log](docs/implementation/evidence/phase-12/supervised/test-visual.log), [screenshots and traces](docs/implementation/evidence/phase-12/supervised/test-visual/) |
| Dark palette follow-up | 3 passed. No critical or serious axe findings in the dark bench fixture across the three engines. | [Source build log](docs/implementation/evidence/phase-12/dark-palette/build.log), [axe rerun](docs/implementation/evidence/phase-12/dark-palette/axe/results.json) |
| `bun x vitest run resistiveDc boardProfiles circuit` | 16 passed in 3 files, including separate supply returns and an unpowered converter | [Targeted DC run](docs/implementation/evidence/phase-05/return-domains/targeted.log) |
| Profiled startup refinement | 3 passed on Chromium. Initial JavaScript was 54,129 gzip bytes. | [Bundle and browser log](docs/implementation/evidence/phase-12/startup-refined/), [profile samples](docs/implementation/evidence/phase-12/startup-refined/profile-summary.json) |
| `bun run test:security` | No high or critical advisory among 269 packages. One finding below the configured threshold. | [Audit log](docs/implementation/evidence/phase-12/domain-release-check/test-security.log), [original advisory evidence](docs/implementation/evidence/phase-01/dependency-audit-before-upgrade.log) |

The full gate run opened all seven presets and exercised sketch execution, E-STOP, the no-WebGL fallback and local project recovery. All three engines completed the 390 × 844 emulated touch workflow through a downloaded netlist and read 2180 from the imported ADC divider. The no-key assistant built a validated offline plan without a provider request. The subsequent startup changes are verified in a separate build. [Full gate log](docs/implementation/evidence/phase-12/domain-release-check/gates.json), [startup refinement logs](docs/implementation/evidence/phase-12/startup-refined/).

The Windows install exposed 227 installed package manifests with license declarations, including all 24 direct dependencies and development dependencies. The source and supervised build had no matches in the recorded credential-format scan. The scan and manifest inventory do not replace a license compatibility review. [Installed license inventory](docs/implementation/evidence/phase-12/isolated/installed-license-inventory.json), [credential scan](docs/implementation/evidence/phase-12/isolated/credential-pattern-scan.log).

Windows NT 10.0.26300, Bun 1.4.5, Node 22.19.0 and Intel Core i5-12500H were used. Local results use Playwright Chromium 156.0.8078.4, Firefox 157 and WebKit 27.2 with Windows software rendering or the graphics fallback as applicable. The production server bound to loopback. The Windows host has no WSL installation. Linux CI is configured and its result is unverified. Physical phone and tablet, Safari on Apple hardware, and hardware-in-the-loop evidence are unavailable.

### Profiled startup

Each row uses three fresh Chromium contexts on the Windows reference host. Desktop uses 20 ms simulated latency, 12/4 Mbit/s down/up and normal CPU speed. Phone emulation uses 60 ms, 4/2 Mbit/s and 3× CPU slowdown. Launch ends when Playwright activates E-STOP successfully.

| Build and profile | Landing LCP p50 / p95 | Launch p50 / p95 | CLS p95 |
| --- | --- | --- | --- |
| Full gate · desktop | 1.096 / 1.224 s | 5.654 / 13.080 s | 0 |
| Full gate · phone | 3.156 / 3.256 s | 15.079 / 18.974 s | 0 |
| Lazy startup · desktop | 1.812 / 2.980 s | 1.361 / 1.509 s | 0 |
| Lazy startup · phone | 2.312 / 2.676 s | 4.914 / 5.544 s | 0 |
| Startup refinement · desktop | 0.884 / 1.072 s | 1.001 / 1.287 s | 0 |
| Startup refinement · phone | 1.088 / 1.240 s | 3.326 / 3.603 s | 0 |
| Broad catalog · desktop | 0.516 / 0.756 s | 1.009 / 1.094 s | 0 |
| Broad catalog · phone | 1.100 / 1.104 s | 1.729 / 1.733 s | 0 |

The budgets remain 2.5 s desktop LCP, 3.0 s phone LCP, 5.0 s launch and 0.1 CLS. Application INP, high-density bench FPS and memory plateau await additional instrumentation and runs. [Profile configurations and samples](docs/implementation/evidence/phase-12/startup-refined/profile-summary.json).

## Implemented scope and open acceptance

| Phase | Delivered changes | Open acceptance |
| --- | --- | --- |
| 1 | Frozen install, CI, portable checks, inventory and reproducible test logs | Full baseline control and input traversal, cross-OS results |
| 2 | Project graph validation, local IndexedDB, restricted QuickJS WASM executor, production design API and CSP | Worker isolation, full recovery and permissions matrix, hostile-input acceptance matrix |
| 3 | Compact navigation, touch pin chooser, plain sketch editor, E-STOP and no-WebGL fallback | Complete keyboard and touch journeys, rotation, soft keyboard and reflow matrix, physical device verification |
| 4 | Capability labels, bounded thumbnail queue, resistor parameters, Aosong DHT11 V1.3, FEETECH FS90R V1.0 and Murata PKM13EPYH4000-A0 | Remaining 13 Appendix B variants, legacy source review, full asset and breadboard insertion gates |
| 5 | Net inspection, ideal resistor DC estimates relative to a selected return domain, and divider checks | Schematic editing, typed bus and electrical rules, instruments and analog devices |
| 6 | ESP32 ADC1 subset, selected board profiles and unsupported-target diagnostics | Additional firmware runtimes, boards, peripheral timing and communication |
| 7 | TB6612FNG motor outputs, DHT11 samples, FS90R continuous motion and passive piezo tones | Most device families and calibration fixtures |
| 8 | Supplier snapshot pipeline, 1,443 Vishay variants, five documented PDIP devices and a searchable NPG Lite reference | Authorized snapshots for three suppliers, individual Appendix C dispositions and coverage denominators |
| 9 | Wire length from rendered routes, terminal offsets and service allowance | Mechanical constraints, enclosure editing and export, expanded physics and arena acceptance |
| 10 | Verified offline assembly, catalog name and part-number lookup, parts layouts, manual staging, exact quantity retention, locked revisions and server-owned provider prompt | Automatic recipes for additional parts, broader retrieval and live authorized provider benchmark |
| 11 | Project library and local JSON, BOM CSV, netlist, sketch and scope CSV exports | Remaining format round-trips, guided lessons, supplier BOM completeness, offline shell |
| 12 | Route and editor splitting, initial JS budget, portable regression runner | Full performance, stress, compatibility, independent review and clean-checkout release gates |

## Catalog and supplier coverage

The runtime inventory has 1,636 entries, including 1,443 manufacturer-defined Vishay D/CRCW e3 variants, five newly verified through-hole integrated circuits and the Adafruit PCA9685 Rev C breakout. The NPG Lite reference is searchable and excluded from this count. Stock remains unknown. [Current inventory](docs/implementation/evidence/phase-08/pca9685-revc/inventory.json), [PCA9685 batch review](docs/implementation/evidence/phase-08/pca9685-revc/report.md), [DIY batch review](docs/implementation/evidence/phase-08/diy-catalog/report.md).

The catalog ledger tracks 16 Appendix B roadmap entries, 897 top-level Appendix C candidates and 10 child variants. Three roadmap parts passed their behavior checks. The PCA9685 Rev C passed its placement and wiring checks, and its behavior checks remain open. Authorized bulk exports from Robu.in, Silverline Electronics India and Quartz Components remain unverified. Discovery, eligible and validated totals for those suppliers are unknown. [Catalog ledger](docs/implementation/catalog-coverage.json).

## Design evaluation and competitive evidence

All 60 feasible offline fixtures in the fixed prompt set retained the requested parts and produced a build accepted by the deterministic validator. Two additional fixtures covered a locked-part conflict and rejection of a dropped requested part. The provider handler used test doubles for upstream fault cases. No live model, provider latency or provider cost comparison was executed. [Offline fixtures](src/engine/__tests__/designEvaluation.test.ts), [test log](docs/implementation/evidence/phase-12/resumed/test.log).

Local scores use Appendix D's verified fixture results and the benchmark definitions in §3. Scope **2** means the named task ran in the stated environment. Scope **1** means only a subset ran. **Unscored** marks tasks with insufficient execution evidence.

| Benchmark | RoboForge score | Evidence and limits |
| --- | --- | --- |
| B1 · Blink and pin trace | 1 | HAL tests exercise GPIO and PWM. The complete from-scratch trace journey is unverified. [Runtime tests](src/engine/__tests__/runtime.test.ts) |
| B2 · Display, sensor and bus fault | 1 | Display and sensor fixtures cover addresses, swapped bus pins, a pull-up and power loss separately. [Display tests](src/engine/__tests__/displays.test.ts), [DHT tests](src/engine/__tests__/actuators.test.ts) |
| B3 · Breadboard and schematic | 1 | The connected-net view reflects the bench graph. Physical insertion and schematic equivalence remain open. [Electrical record](docs/implementation/evidence/phase-05/report.md) |
| B4 · PWM, encoder and stall | 1 | PWM direction and standby are tested. Encoder and loaded stall acceptance remain open. [Actuator record](docs/implementation/evidence/phase-07/report.md) |
| B5 · Firmware workflow | 1 | The production fixture runs a sketch in the virtual ESP32 subset. Compilation to a board firmware target is outside the current path. [Browser results](docs/implementation/evidence/phase-12/domain-release-check/test-e2e/results.json) |
| B6 · Custom chip or board | Unscored | No completed custom chip benchmark. |
| B7 · 2WD obstacles and mapping | 2 | Three virtual integration fixtures assert map coverage, distance and collisions for their configured arenas. [Room mapper tests](src/engine/__tests__/roomMapper.test.ts) |
| B8 · Quad or arm physics | 1 | The quad arena fixture exercises a gate. Arm joints and sensor acceptance remain open. [Arena tests](src/engine/__tests__/arenaPhysics.test.ts) |
| B9 · Enclosure and manufacturing export | 1 | Placement and parametric bench shapes exist. The enclosure and manufacturing format journey is unverified. [CAD record](docs/implementation/evidence/phase-09/report.md) |
| B10 · Sourced BOM | 1 | A variant BOM exports the DHT11 revision and source. Supplier coverage and price remain open. [Catalog record](docs/implementation/evidence/phase-04/report.md) |
| B11 · Refuse an impossible design | 1 | Offline fixtures refuse a revision that would drop a locked part and reject a generated build missing requested parts. [Design fixtures](src/engine/__tests__/designEvaluation.test.ts) |
| B12 · Mobile create, edit, run and export | 2 | The 390 × 844 touch emulation journey passed on all three Windows Playwright engines. Physical device results remain unavailable. [Downloaded artifacts and results](docs/implementation/evidence/phase-12/domain-release-check/test-e2e/) |

Competitor scores are unknown because equivalent benchmark journeys were not executed. Public documentation was checked for board, library and sensor interfaces. [Wokwi hardware](https://docs.wokwi.com/getting-started/supported-hardware), [BenchTwin Arduino](https://benchtwin.com/arduino-simulator/), [Gazebo sensors](https://gazebosim.org/docs/latest/sensors/).

## Resume

Use the [phase records](docs/implementation/STATE.md), [task manifest](docs/implementation/tasks.json) and [issue ledger](docs/implementation/issues.json). For a new verification run, use an available loopback port with `BASE_URL` and run `bun run check:all <new-evidence-directory>`. Preserve the earlier failing results alongside their follow-up evidence.
