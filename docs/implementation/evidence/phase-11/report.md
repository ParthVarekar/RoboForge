# Phase 11 · Interoperability and exports

Status **PARTIAL**. The local export dialog offers BOM CSV, netlist JSON and sketch downloads. Scope CSV uses actual recorded timestamps. BOM rows distinguish configured resistor values and leave their prices empty when unknown. Existing v1 project and bridge paths remain available.

The compact journey downloads a real netlist and checks the added component and wire from its JSON on all three browser engines. A DHT11 BOM row carries its manufacturer revision and a source URL. Project JSON and netlist cover a DHT11 build. Bridge v1 requires a documented part mass and reports the constraint when necessary.

Evidence [export fixtures and legacy project round trips](../phase-12/domain-release-check/test.log), [browser export checks](../phase-12/domain-release-check/test-e2e/results.json). Supplier-linked procurement, learning flows, all-format round trips, broader device coverage and the offline PWA remain open.
