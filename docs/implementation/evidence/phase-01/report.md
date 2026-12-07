# Phase 01 · Baseline

Status **PARTIAL**. Starting revision `50f15bb203f9faa5f5fd725fd18c08ba16aa6cc0`, with existing working-tree edits.

Frozen install succeeded with Bun 1.4.5 and Node 22.19.0 on Windows NT 10.0.26300, Intel Core i5-12500H. The original unit runner reported 193 passes in 17 files. The first portable browser trial had 1 pass and 5 failures in its launch and preset suite. Its visual suite had 1 pass and 5 failures. The preset fixture waited for a confirmation on unchanged builds, where the app correctly skips it. The fixture now checks both paths.

The original dependency scan returned eight high or critical findings. The first gate transcript spans repository changes and is development evidence. The pre-upgrade advisory output is preserved separately. Typecheck and lint exposed a Vite configuration conflict and an irregular whitespace error when extended to server code. Both were corrected and covered by the cumulative recheck.

Evidence [command exits](gates.json), [inventory](inventory.json), [original advisory log](dependency-audit-before-upgrade.log), [browser log](test-e2e.log), [visual log](test-visual.log). Full control traversal and the complete baseline screenshot matrix remain open.
