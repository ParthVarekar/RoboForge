# Phase 05 · Electrical model

Status **PARTIAL**. The Nets panel uses the same connectivity graph as the 3D bench. It estimates ideal DC relative to the selected return and energizes supported regulator rails only when a modeled source feeds them on that return. The ESP32 ADC uses its board ground. The ultrasonic divider check uses the configured resistor values.

Unit fixtures cover divider values, parallel resistors, current balance, floating networks, isolated supply returns, a buck converter without input, and excessive ECHO voltage after changing resistance. The imported-divider browser fixture reads 2180 on ADC1 with the idealized 3.1 V full scale and a 1.65 V divider. General mixed-domain circuits, active components, transient and AC solving, complete schematic editing and advanced instruments remain open.

Evidence [targeted DC and board tests](return-domains/targeted.log), [production browser fixture](../phase-12/domain-release-check/test-e2e.log).
