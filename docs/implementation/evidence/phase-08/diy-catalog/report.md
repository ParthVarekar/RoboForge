# DIY catalog and build layouts

Reviewed 7 December 2026 (IST). The application has 1,635 registered parts. The five additions are distinct purchased packages, with no duplication of the existing Digispark USB board or Vishay variants.

| Placeable ID | Exact component | Source and limits |
| --- | --- | --- |
| `attiny25_pdip` | Microchip ATtiny25-20PU, 2 KB flash | 8P3 pinout, ordering code, 2.7–5.5 V supply and outline. [Microchip data sheet](https://ww1.microchip.com/downloads/en/DeviceDoc/atmel-2586-avr-8-bit-microcontroller-attiny25-attiny45-attiny85_datasheet.pdf). |
| `attiny45_pdip` | Microchip ATtiny45-20PU, 4 KB flash | Same 8P3 drawing and pinout, separate device identity. [Microchip data sheet](https://ww1.microchip.com/downloads/en/DeviceDoc/atmel-2586-avr-8-bit-microcontroller-attiny25-attiny45-attiny85_datasheet.pdf). |
| `attiny85_pdip` | Microchip ATtiny85-20PU, 8 KB flash | Same 8P3 drawing and pinout, separate device identity. [Microchip product page](https://www.microchip.com/en-us/product/ATtiny85). |
| `ne555p` | Texas Instruments NE555P precision timer | TI P through-hole package and pinout. The recommended supply is 4.5–16 V. [TI data sheet](https://www.ti.com/lit/ds/symlink/ne555.pdf). |
| `lm358p` | Texas Instruments LM358P dual op amp | TI P through-hole package, paired channel pinout and 3–30 V total supply range. [TI part page](https://www.ti.com/product/LM358/part-details/LM358P), [TI data sheet](https://www.ti.com/lit/ds/symlink/lm358.pdf). |

The procedural package model uses the drawing pitch, lead rows, dimensions and lead lengths. It simplifies the package contour, seating clearance and upper lead profile. The five parts expose terminals and pin labels. Their firmware and analog behavior remain outside the supported simulator. Price, mass and project-specific current demands are unknown.

## Manufacturer reference

Upside Down Labs **Neuro PlayGround (NPG) Lite**, ESP32-C6 edition, is searchable in Parts under its product name, common shortened names and vendor. The app links to the manufacturer's published layout and pinout. The public documentation describes the Feather form factor. The reviewed sources did not provide a dimensioned board outline and connector positions for the exact edition. The reference is excluded from the runtime inventory count. [Manufacturer documentation](https://docs.upsidedownlabs.tech/hardware/bioamp/neuro-play-ground-lite/index.html), [campaign hardware availability statement](https://www.crowdsupply.com/upside-down-labs/neuro-playground-lite).

## Build assistant

The automatic wiring recipes remain narrow. The planner now also accepts verified catalog matches and known part IDs for a parts layout. It can place them beside a rover, drone, or powered bench template with their own footprint and BOM identity. For model-specific requests without a template, it can start a blank layout with no assumed controller or power supply. Add-ons that exceed a template's mount or automatic-wiring constraints are staged for manual setup. A switch between platforms retains explicitly selected components. Project validation checks the requested quantities and the existing circuit diagnostics. The offline route preserves a manufacturer reference without constructing a placeholder.

The provider prompt uses matched IDs, not external webpage content. The server still validates returned plans. The client keeps explicit catalog matches if the provider omits them. Live provider behavior was outside this batch's verification.

The production workflow passed in Chromium, Firefox and WebKit. Each browser found the NPG reference, built a parts layout containing a bare ATtiny85 and two NE555Ps, and downloaded the matching netlist with no invented connections. The workbench raycast independently found geometry at all 40 new terminals. [Browser artifacts and results](targeted-browser/results.json), [terminal check](pin-check.log).

All ten production gates exited 0 for this batch. The run passed 307 unit tests, 95 catalog checks, 33 end-to-end cases, 24 visual cases and three performance cases. [Recorded gate exits](gate/gates.json).

[Runtime inventory](inventory.json) · [Production verification](gate/gates.json)
