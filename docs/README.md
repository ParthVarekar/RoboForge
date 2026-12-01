# Studio documentation (index)

This folder holds the studio's documentation. The handover for the next session is `../HANDOFF.md`; read its
"Start here" block first. The project overview is `../README.md`.

## Reading order and status

| # | File | What it is | Status (2026-12-01) |
|---|---|---|---|
| — | `../README.md` | the front page: what the studio does, quick start, the docs index | current |
| — | `../HANDOFF.md` | the handover: state, owner's rules, every module, every decision, open work | current |
| 07 | `07_PARTS_LIBRARY.md` | the equipment list: simulated, wiring only, planned | current |
| — | `PARTS_STYLE_GUIDE.md` | the rules for building any new part; read it before a new part | current |
| 06 | `06_COMPONENT_REFERENCES.md` | dimensions, pins and sources for every part | current for the first 23 parts (2026-11-24); the extended library is marked "not re-checked against sources" |
| 02 | `02_ARCHITECTURE_AND_IMPLEMENTATION.md` | the source map and the data flow | partly current: the file map is from 2026-12-01; sections 2 to 5 are from 2026-11-24 |
| 03 | `03_VISUAL_FIDELITY_COMPONENTS_AND_WIRING.md` | how the first 23 parts and the deck wiring are built and look | partly current: the parts section covers the first 23 kinds; the wiring section is from 2026-11-24 |
| 04 | `04_CUSTOMIZABLE_ARENA_AND_ENVIRONMENTS.md` | the arena, its environments and the builder | from 2026-11-24; the arena code has not changed since |
| 05 | `05_PROGRESS_VERIFICATION_AND_ROADMAP.md` | the progress log and the verification record, by date | history, with a 2026-12-01 section at the end |
| 01 | `01_RESEARCH_AND_GAP_ANALYSIS.md` | the competitor research (BenchTwin, Constructa) | history (2026-11-23) |

## Status legend

- **current**: checked against the code on the date shown in the file.
- **partly current**: some sections are checked and dated; the rest says when it was written.
- **history**: a dated record, kept as it was written.

## Rules for these docs

- Every claim must match the code. When the two disagree, fix the doc in the same change.
- Plain words. No "safe", "guaranteed" or "proven". Say what was not checked.
- Numbers (tests, parts, sizes) come from the code or from a test run, and carry a date.
- Screenshots live in `screenshots/<date>/` (WebP, 1200 px wide). The README uses the 2026-11-24 set.
