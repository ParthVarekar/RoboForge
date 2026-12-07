# Studio documentation (index)

This folder holds the studio's documentation. The handover for the next session is `../HANDOFF.md`: read its "Start here"
block first. The project front page is `../README.md`.

The [implementation state](implementation/STATE.md) records current phase progress, verification and catalog evidence for the master specification.

## Reading order and status

| # | File | What it is | Status (2026-12-01) |
|---|---|---|---|
| 01 | `01_OVERVIEW.md` | what the studio is, what it does, how far it is checked, the terms | current |
| 02 | `02_BENCH_AND_PARTS.md` | using the bench: parts, tools, inspector, presets, the Design tab, the glow | current (the bench text is from 2026-11-24, plus the additions) |
| 03 | `03_WIRING.md` | the wires: Natural, Tight, Arched, hand clips, pin capacity | from 2026-11-24, tested |
| 04 | `04_COMPONENTS.md` | the 61 kinds, how they are modelled, the look | current list; the first 23 models are from 2026-11-24 |
| 05 | `05_COMPONENT_REFERENCE.md` | dimensions, pins and sources | current for the first 23; the extended library is marked "not re-checked" |
| — | `PARTS_LIBRARY.md` | the equipment list: simulated, wiring only, planned | current |
| — | `PARTS_STYLE_GUIDE.md` | the rules for building any new part; read it before a new part | current |
| 06 | `06_SKETCH_EDITOR.md` | the editor, the C++ subset, the virtual ESP32 and its API, displays, actuators | current |
| 07 | `07_ARENA_AND_VEHICLES.md` | the arena, the bench build in the arena, the reality gap, the physics | the arena code has not changed since 2026-11-24 |
| 08 | `08_THE_REAL_ROVER.md` | the hardware, the firmware, what is measured, the risks | current; the rover has never run the wireless firmware |
| 09 | `09_ARCHITECTURE.md` | the module map, the data model, the wire algorithms, the circuit check | current map; sections 2 and 3 from 2026-11-24 |
| 10 | `10_TESTING.md` | how to run the checks, the tests, the browser checks | current, with the 2026-11-23 matrix kept as history |
| 11 | `11_STATUS_AND_ROADMAP.md` | known issues, development history, honesty, roadmap | current |
| 12 | `12_RESEARCH_AND_COMPARISON.md` | the 2026-11-23 comparison with BenchTwin and Constructa | history |

## Status legend

- **current**: checked against the code on the date of the restructure (2026-12-01).
- **from <date>**: written on that date and not re-checked since; the text says what was checked.
- **history**: a dated record, kept as it was written.

## Rules for these docs

- Every claim must match the code. When the two disagree, fix the file that owns the fact in the same change.
- Plain words. No "safe", "guaranteed" or "proven". Say what was not checked.
- Numbers (tests, parts, sizes) come from the code or from a test run, and carry a date.
- Section numbers inside each file are the handover's own numbers; HANDOFF section 18 has the map.
- Screenshots live in `screenshots/<date>/` (WebP, 1200 px wide). The README and file 01 use the 2026-11-24 set.
- `assets/` holds the older images. Only the ones still linked are used; the rest are kept but unlinked.
