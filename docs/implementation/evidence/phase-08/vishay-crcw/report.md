# Vishay D/CRCW e3 catalog batch

Reviewed 7 December 2026 (IST). The batch adds **1,443 placeable component variants** and brings the runtime inventory to **1,630 entries**. There are 481 resistance values per package across 0603, 0805 and 1206. The catalog uses 10 Ω through 1 MΩ inclusive, ±1% tolerance, ±100 ppm/K TCR and one documented reel code. Distinct resistance or package combinations receive stable IDs. Packaging quantities produce no duplicate entries.

## Provenance

| Source | What was checked | SHA-256 |
| --- | --- | --- |
| [Vishay 20035, rev. 14 April 2026](https://www.vishay.com/docs/20035/dcrcwe3.pdf) | Pages 1–2 for standard-mode ratings, resistance series and range. Page 3 for the order-code fields and EA/ET1 availability for all three packages. Page 11 for outlines, wrap dimensions and mass. | `9d50a73ef2c090b259dc8b8bb6f4665730c01d2c44bf5f308aa017ebed8cda42` |
| [Vishay 28372, E-Series Values](https://www.vishay.com/docs/28372/e-series.pdf) | All 96 E96 values extracted and compared with the implementation. | `774e8cbd06a54f2392274fb32509a4965b01caae553bbf156f7ce39cd73a3bc8` |

The 1,443 codes come from the published ordering matrix and preferred values. Listing examples were cross-checked for [0603](https://www.digikey.com/en/products/detail/vishay-dale/CRCW060310K0FKEA/1179924), [0805](https://www.tti.com/content/dam/ttiinc/products/PCN/Vishay/Vishay-PIN-DBR-00004-2025-REV-0.pdf#page=16) and [1206](https://www.digikey.com/en/products/detail/vishay-dale/CRCW120610K0FKEA/1176758). These are manufacturer-defined variants. This batch does not establish current stock, price or distributor coverage for all codes.

## Implementation and checks

Parts are searchable by their full manufacturer code and placeable through the regular catalog. The three unmarked package meshes use separate, dimensioned outlines with tin wraparound ends. The plating thickness is illustrated for visibility. The pin anchors share the top termination dimensions, and the thumbnails reuse the matching package render. Circuit calculations use the nominal resistance. The model omits tolerance sampling, heat and electrical parasitics. The selected resistance and dimensions stay fixed when saved or imported. The generated BOM preserves each code and groups only identical variants.

The exhaustive variant test covers distinct IDs, code decoding, nominal values, schema recognition and provenance. Other tests cover outline and terminal ray hits for all three packages, invalid variant and override rejection, project round-trip, BOM grouping and DC divider behavior. [Source table comparison](source-table.log), [focused tests](focused.log), [inventory](inventory.json), [batch gates](gate/gates.json).

The targeted production browser run passed on Chromium, Firefox and WebKit. Each engine searched and paged across all 1,443 results, then placed one exact resistor per package, checked the locked resistance and datasheet link and downloaded a BOM with each selected order code. Chromium rendered all three catalog thumbnails. [Browser tests and artifacts](targeted-browser/results.json).

Separate Chromium raycasts checked all 2,886 terminal anchors on all 1,443 generated component meshes. Every ray hit geometry and the three runs recorded no page errors. [0603 terminals](pin-check-0603.log), [0805 terminals](pin-check-0805.log), [1206 terminals](pin-check-1206.log).

The Windows production gate exited 0. Frozen install, typecheck, lint and build passed. It passed 302 unit tests, 90 catalog tests, 30 E2E tests, 24 visual tests and three performance tests. The initial JavaScript was 54,127 gzip bytes against the 250,000-byte limit. The dependency audit passed its high-severity threshold over 269 packages with one advisory below the threshold. [Recorded exits](gate/gates.json), [E2E](gate/test-e2e/results.json), [visual](gate/test-visual/results.json), [performance](gate/test-perf.log), [audit](gate/test-security.log).
