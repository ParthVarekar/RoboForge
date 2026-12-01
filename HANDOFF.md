# HANDOFF: RoboForge Studio (the 3D bench, editor and arena)

Written 2026-11-24 and last updated 2026-12-01 for the next coding agent (Antigravity) and for the owner, Parth Varekar. This file is the single
source of truth for this project: what exists, how it is built, where every piece lives, what the physical rover is
like, what was verified and how, what is open, and what to do next. Read the Start here block, then sections 0 to 3, then the section for
whatever you touch. If anything here disagrees with the code, the code wins: fix this file in the same change.

Plain-words rule that runs through everything: **the wireless rover has never run on the real hardware.** Say
"tested in the simulator" or "verified on hardware for these tests", never "works", "safe", "guaranteed" or "proven".
The app text and the docs must not contain those words.

---

## Start here (state on 2026-12-02)

**Where things stand**
- Code: `main` on GitHub. The newest code commit is the Arduino boards commit of 2026-12-02 (after the docs commits
  `2b1d6fc` and `ba8b162`). Checked on 2026-12-02 in the working copy: `npx vitest run` (133 tests in 12 files),
  `bun run typecheck`, `bun run lint` and `bun run build` all pass.
- **Not in git yet:** another session's Design-tab work in the working copy (`server/designAi.ts`,
  `src/components/DesignPanel.tsx`, `src/engine/__tests__/design.test.ts`, and `src/engine/design/` `assemble.ts`,
  `designChat.ts`, `offline.ts`, `plan.ts`, `sketch.ts` and the new `verify.ts`). The Arduino commit left those files
  out on purpose, so do not run the full `tar` sync (2.6) until that work is committed or set aside: it would carry
  them into the clone.
- The parts library has **64 kinds**: 27 simulated, 33 wiring only (pins and voltage rules, no behaviour) and 4 CAD
  shapes. Sections 9.1 and 11.10, and `docs/PARTS_LIBRARY.md`, say which is which.
- Added since 2026-11-24: the Design tab (AI plans a build, the assembler builds it; 11.9), the 35-part extended library
  (11.10), servos, buzzer, relay and DHT22 simulated with the Actuator Lab preset (11.11), the breathing selection
  glow (11.12), and the Arduino Uno R3, Leonardo and Mega 2560 R3 with female header sockets (2026-12-02,
  `docs/05_COMPONENT_REFERENCE.md`, "Arduino boards").

**To resume (in Antigravity or anywhere)**
1. Read section 2 (the owner's rules) before changing anything. Two are easy to break: no AI co-author line in commits,
   and never print or commit a key or a Wi-Fi password.
2. `cd studio_trial` and run `bun install` once (`node_modules` is not in git).
3. Start the dev server on port 8070: `npx vite --port 8070 --host 127.0.0.1`. Ports 8000, 8001 and 8060 belong to other
   things on this machine; do not use them.
4. Check the baseline: `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`. All should pass before you
   change anything.
5. Open `http://127.0.0.1:8070/#app` (the landing page is `/`). To load a preset in a script, write the session to
   localStorage on `/` first, then open `/#app` (section 21).
6. Make the change in `studio_trial`, check it in the browser (section 4 lists the checks), then sync the clone with the
   recipe in 2.6 and commit with the owner's name only.
7. Pick the next task from section 19, and read the section for each file you touch before editing it.

**Known gaps to keep in mind**
- The real rover has never run the wireless firmware. `docs/08_THE_REAL_ROVER.md`, section 8.6, lists what the owner
  must answer first (the ECHO divider and the pin map).
- The 35 extended parts were sized from general knowledge, not checked against datasheets or photos (`docs/05_COMPONENT_REFERENCE.md`).
- Only the parts in 11.11 have behaviour in the simulator. Analog inputs (joystick, pot) are not simulated.
- The Design tab does not place the extended parts yet.
- The docs are in the 12-file layout (section 18). The numbered files in `docs/` are the reference.

---

## 0. Read this first (ten facts)

1. This is **RoboForge Studio**: a browser app (React 18, Vite, TypeScript, Three.js, Monaco). A 3D electronics bench
   where you place real-size parts, wire them pin to pin, check the circuit, write Arduino/ESP32 C++ that runs on a
   **virtual ESP32**, and drive a rover or a quadcopter around a **3D physics arena**.
2. The studio is **separate** from the older Python RoboForge project in the same parent folder. That project has its
   own handoff at `C:\Users\Parth\Desktop\phaltan4_similator\docs\handoff\HANDOFF.md` (FastAPI dashboard, chat planner,
   wireless rover firmware, 1027 Python tests). Do not mix the two up.
3. The studio working copy is `C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\`. **It is not a git repo**; it has
   `node_modules` and `dist`. The git clone is `C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target\`, origin
   `https://github.com/ParthVarekar/RoboForge.git`, branch `main`, HEAD **`29d4c98`** on 2026-12-01 (pushed; the docs update comes after it).
4. The studio is what is on GitHub: the repo root is the studio (README, docs, src, package.json).
5. Units: **bench = centimetres** (`MM = 0.1` cm), **arena = metres** (physics and meshes), **north is −Z**,
   **PWM = 0..255**, GPIO numbers are ESP32 GPIO numbers.
6. Tests: **117 Vitest tests in 12 files, all passing** on 2026-12-01 (section 14). Type check, lint and the
   production build pass on 2026-12-01.
7. Browser checks (section 15): on 2026-11-24, **zero touching wires** on the rover, quad, room mapper and fault lab (not re-run since the parts and
   actuator work)
   presets. A mixed-style check (tight, arched and one hand clip on the rover) still had **one pair touching by 0.3 mm**.
8. The **physical rover** is an ESP32 DevKit with a DRV8833 driver, two TT gearmotors, an MPU6050 gyro, an HC-SR04
   sonar, an ESP32-CAM (GC2145) and a 2S Li-ion pack through an LM2596 buck. Its wireless firmware is written and
   compiled but **not run on the real rover**. Section 8 has every fact and every open question about it.
9. **Open hardware risks you must not miss** (`docs/08_THE_REAL_ROVER.md`, section 8.6): the HC-SR04 echo is 5 V and needs a divider before it
   touches GPIO35 (the notes say no divider is fitted yet); the older USB sketch and the wireless firmware use
   **different pins for the right motor**; no capacitors are fitted; the first DRV8833 was destroyed on 2026-11-01.
10. The owner's standing rules are in section 2. Two that get broken easily: **no AI or Claude co-author line in
    commits**, and **never print or commit an API key or a Wi-Fi password**.

---

## 1. Where everything is

| Thing | Location | Notes |
|---|---|---|
| Studio working copy (edit here) | `C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\` | no git; `node_modules/` and `dist/` present |
| Git clone (push from here) | `C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target\` | `.git` present; origin GitHub; branch `main` |
| Sync working copy into the clone | section 2.6 (a `tar` pipe) | excludes `node_modules`, `dist`, `.vite`, `recordings`, `part_shots` (not in git) |
| Dev server (our private copy) | `http://127.0.0.1:8070/` | port 8070 is ours; 8060 belongs to someone else on this machine |
| Python RoboForge (other project) | `C:\Users\Parth\Desktop\phaltan4_similator\` (`sewerbot/`, `simlab/`, `firmware/`, `docs/`) | its handoff: `docs\handoff\HANDOFF.md` |
| Clone of the Python project | `hack-odyssey-target/` (origin `college-hack24-nov26/hack-odyssey`) | pushes for that project only |
| Scratchpad (throwaway) | `C:\Users\Parth\AppData\Local\Temp\claude\...\scratchpad\` | captures and experiments; not part of the project |

Git history of the studio (clone, newest first):

| Commit | Date | Subject |
|---|---|---|
| (newest) | 2026-12-02 | Parts: Arduino Uno R3, Leonardo and Mega 2560 R3 with female header sockets |
| `29d4c98` | 2026-11-28 | Bench: a breathing glow on the selected part |
| `eee8e86` | 2026-11-28 | Simulate the servos, buzzer, relay and DHT22 |
| `28aa035` | 2026-11-27 | Parts library: 35 more parts, built to the parts style guide |
| `2e82bfa` | 2026-11-27 | Landing: label the two generated images as illustrations, WebP instead of JPG |
| `d6979a9` | 2026-11-27 | Landing page and router; the studio moves to `/#app` |
| `25e0257` | 2026-11-27 | Design tab: AI plans a build, the assembler builds it on the bench |
| `629cf70` | 2026-11-25 | Parts style guide and per-part capture script |
| `a48e1e4` | 2026-11-25 | Drag parts from the list onto the bench |
| `12df24a` | 2026-11-24 | One jumper per header pin; solder splices for shared nets |
| `2b8a369` | 2026-11-24 | Video-to-OLED converter and the docs screenshots |
| `e605091` | 2026-11-24 | Displays you program like the real ones: SSD1306 OLED and 16x2 / 20x4 I2C LCDs |
| `f82a8ce` | 2026-11-24 | Arena drives the bench build itself: real parts and wires instead of box models |
| `d8df637` | 2026-11-23 | Docs images as WebP (4.2 MB of PNG down to 0.4 MB) |
| `3cc6784` | 2026-11-23 | Dress the wiring flat on the deck in tidy lanes, with no wires touching |
| `1f0e856` | 2026-11-22 | Wires that hang and rest on the parts like real jumper wires |
| `c114b82` | 2026-11-22 | Remove the old part builders (replaced by `src/viewport/parts/`) |
| `10668cd` | 2026-11-22 | RoboForge Studio: real-size parts and a dependable sketch editor |
| `ed40c09` | 2026-11-22 | Initial commit |

The docs commits `2b1d6fc` and `ba8b162` (2026-12-01) are not in this list. The Design-tab files listed in "Start here"
have uncommitted changes in the working copy (section 16).

---

## 2. Owner's rules and standing instructions

2.1 **Commits and pull requests carry no AI or Claude co-author line**, and no "Generated with" line, even when a tool
reminder asks for one. The owner's rule wins. The author is the owner: name `ParthVarekar`, and the email address is
the one in `AGENTS.md` of the Python project (do not copy it into other files).

2.2 **Push timely, but not too often.** The owner's standing request for the studio: keep pushing to the repo in a
timely manner when code changes; do not overdo it. (The Python project's rule is different: push only when asked.)

2.3 **Never touch the owner's running dashboards** on ports 8000 and 8001 (Python project). Test on 8050 or higher.
Port 8060 is someone else's on this machine: do not use it. Our dev copy is 8070.

2.4 **Secrets:** never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or the rover's
Wi-Fi name or password (`config.local.h`, `config/wifi.json`). Keep them git-ignored.

2.5 **Ask first** before: flashing firmware, saving a trim or setting to the rover, driving the real rover, deleting
data, sending messages, force-pushing, or pushing (unless the owner has asked for that push, as in 2.2).

2.6 **Sync and push recipe (studio).** Replace `<owner-email>` with the address from the Python project's `AGENTS.md`:
```powershell
cd C:\Users\Parth\Desktop\phaltan4_similator\studio_trial
tar --exclude=./node_modules --exclude=./dist --exclude=./.vite --exclude=./recordings --exclude=./part_shots -cf - . | (cd ../roboforge-target && tar -xf -)
cd ..\roboforge-target
git status --short
git add -A
git -c user.name="ParthVarekar" -c user.email="<owner-email>" commit -m "Short, plain subject" -m "Body in plain words."
git push origin main
```
The sync copies but does not delete: a file removed in the working copy must also be removed in the clone (use
`git rm`; the old PNGs were removed that way). `recordings/` (local video and sketch exports) and `part_shots/`
(review screenshots) stay out of git.

2.7 **Honesty in app text and docs:** never write "safe", "guaranteed" or "proven". Every result must say what was not
checked. Plain words, short summaries.

2.8 **Pronouns:** when a person's pronouns are not known, use they/them.

---

## 3. What the studio does (product)

The product is described in `docs/01_OVERVIEW.md`. The bench (old section 3.1) is in `docs/02_BENCH_AND_PARTS.md`,
the editor (3.2) in `docs/06_SKETCH_EDITOR.md`, and the arena (3.3) in `docs/07_ARENA_AND_VEHICLES.md`. The section
numbers are kept, so "section 3.1" still means the same thing.

## 4. How to run, check and debug

```powershell
cd C:\Users\Parth\Desktop\phaltan4_similator\studio_trial
bun install                              # once (node_modules is already present)
npx vite --port 8070 --host 127.0.0.1    # our private copy: the one all the checks use
bun run typecheck                        # tsc --noEmit
bun run lint                             # eslint src (strict, no any)
npx vitest run                           # 117 tests in 12 files
bun run build                            # tsc + vite build; prints a chunk-size warning (known, section 17)
```

The `dev` script in `package.json` hard-codes port 8060, and `vite.config.ts` also sets 8060. On this machine use the
`npx vite --port 8070` line above.

**Browser checks** (`scripts/checks/`, see section 15): they need Chrome and a running dev server on 8070. They use
Playwright from the global npm folder (`%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright`) and Chrome at
`C:\Program Files\Google\Chrome\Application\chrome.exe`. `wire_overlap.cjs` accepts `CHROME_PATH` to override Chrome.

**Checks added on 2026-11-27 and 2026-11-28:** `scripts/checks/part_sheet.cjs <kind ...>` (Iso, Top and close shots of
several parts, into `part_shots/sheet/`), `scripts/checks/actuator_lab.cjs` (runs the Actuator Lab, moves the DHT22
sliders and reads Serial), `scripts/checks/selection_glow.cjs` (selection glow shots). The 2026-11-24 checks
(`wire_overlap.cjs`, `presets.cjs`, `editor.cjs`, `arena.cjs`) were not re-run after the parts work.

**Debug hook (DEV builds only, `import.meta.env.DEV`):** `window.__roboforgeWires` holds the finished wire paths
(`{ id, radius, from, to, points }[]`), set at the end of `WorkbenchScene.rebuildWires`. A production build does not expose it.

**Stopping and restarting the dev server:** the server stops when the machine sleeps or the session pauses. Start it
again with the `npx vite` line above (or the preview named `studio`, if the preview tool is available), then check that
`curl -s -o NUL -w "%{http_code}" http://127.0.0.1:8070/` returns 200.

---

## 5 to 15. Detailed reference (moved to `docs/`; the section numbers are kept)

| Sections | Where | What |
|---|---|---|
| 5 architecture, 6 data model, 7 module map, 9.2 to 9.4 the algorithms, 10 circuit check | `docs/09_ARCHITECTURE.md` | the code map, the data, the wire algorithms, the checks |
| 8 the real rover | `docs/08_THE_REAL_ROVER.md` | pins, power, firmware, measured and not, risks (8.6), timeline |
| 9.1 parts, 9.5 bench build in the arena | `docs/04_COMPONENTS.md`, `docs/07_ARENA_AND_VEHICLES.md` | the 61 kinds; the first 23 in detail |
| 11.1 to 11.6, 11.11 editor, runtime, API, displays, servo/buzzer/relay/DHT22 | `docs/06_SKETCH_EDITOR.md` | the sketch side |
| 3.1, 11.6b, 11.9, 11.12 bench, drag and drop, Design tab, glow | `docs/02_BENCH_AND_PARTS.md` | using the bench |
| 11.7 one jumper per header pin | `docs/03_WIRING.md` | the wiring rules |
| 11.8 style guide, 11.10 extended library | `docs/PARTS_STYLE_GUIDE.md`, `docs/04_COMPONENTS.md`, `docs/PARTS_LIBRARY.md`, `docs/05_COMPONENT_REFERENCE.md` | building parts |
| 12 reality gap, 13 arena in depth | `docs/07_ARENA_AND_VEHICLES.md` | the arena and the physics |
| 14 tests, 15 browser checks | `docs/10_TESTING.md` | how to run and what was checked |
| 17 known issues | `docs/11_STATUS_AND_ROADMAP.md` | what is missing or wrong |

## 16. Working copy versus the clone (2026-12-01, note of 2026-12-02)

**2026-12-02:** the Arduino boards were committed by copying only their files into the clone. The working copy also
holds another session's uncommitted Design-tab changes (listed in "Start here"), so the working copy and the clone
differ in those files until that work is committed. Check with `git -C roboforge-target status --short` and a `diff`
of `src/engine/design/` before any full sync.


On 2026-12-01 the working copy in `studio_trial` and the clone `roboforge-target` had the same files (checked with `diff`;
the clone was clean). The last code commit is `29d4c98`. This file and the docs were then updated in the working copy and
synced with the recipe in 2.6. To check before any work: `git -C roboforge-target status --short` should be empty after
the sync, and `npx vitest run` should report 117 tests.

Local outputs that are not in git: `part_shots/` (review screenshots), `recordings/` (video and sketch exports), and
`node_modules/` and `dist/`.

---

## 17. Known issues

Moved to `docs/11_STATUS_AND_ROADMAP.md`, section 17. The two most important ones for the next session: the real rover
has never run the wireless firmware (`docs/08_THE_REAL_ROVER.md`), and the extended parts are wiring only (`docs/PARTS_LIBRARY.md`).

## 18. Documentation (restructured 2026-12-01)

The reader-facing reference is in `docs/`, numbered as below. The index and the status of each file are in
`docs/README.md`. When a fact changes, change the file that owns it and keep this map current. A new file needs a row
here and in `docs/README.md`.

| File | Owns |
|---|---|
| `README.md` | the front page and the quick start |
| `HANDOFF.md` (this file) | the state, the owner's rules, the next steps, the glossary and the quick reference |
| `docs/README.md` | the index and the status legend |
| `docs/01_OVERVIEW.md` | what the studio is, what it does, how far it is checked, the terms |
| `docs/02_BENCH_AND_PARTS.md` | using the bench: parts, tools, inspector, presets, the Design tab, the glow |
| `docs/03_WIRING.md` | the wires: Natural, Tight, Arched, hand clips, pin capacity |
| `docs/04_COMPONENTS.md` | the 61 kinds, how they are modelled, the look, the first 23 in detail |
| `docs/05_COMPONENT_REFERENCE.md` | dimensions, pins and sources (the extended library is marked "not re-checked") |
| `docs/PARTS_LIBRARY.md` | the equipment list: simulated, wiring only, planned |
| `docs/PARTS_STYLE_GUIDE.md` | the rules for building any new part |
| `docs/06_SKETCH_EDITOR.md` | the editor, the C++ subset, the virtual ESP32 and its API, displays, actuators, example sketches |
| `docs/07_ARENA_AND_VEHICLES.md` | the arena, environments, the bench build in the arena, the reality gap, the physics |
| `docs/08_THE_REAL_ROVER.md` | the hardware, the firmware, what is measured, the risks |
| `docs/09_ARCHITECTURE.md` | the module map, the data model, the wire algorithms, the circuit check |
| `docs/10_TESTING.md` | how to run the checks, the tests, the browser checks |
| `docs/11_STATUS_AND_ROADMAP.md` | known issues, development history, issues caught, honesty, roadmap |
| `docs/12_RESEARCH_AND_COMPARISON.md` | the 2026-11-23 comparison with BenchTwin and Constructa (history) |

### 18.2 Screenshot inventory (WebP, 1200 px wide, `docs/screenshots/2026-11-24/`)

| File | What it shows |
|---|---|
| `bench_rover_iso.webp` | the rover preset, Iso, light theme |
| `bench_rover_top.webp` | the rover, Top view (the deck and the lanes) |
| `bench_rover_front.webp` | the rover, Front view |
| `bench_rover_close.webp` | a close-up of the wiring around the ESP32 and the drivers |
| `bench_rover_dark_iso.webp` | the rover, Iso, dark theme |
| `app_light_full.webp` | the full app, light theme, Inspect tab |
| `app_light_wire_selected.webp` | a wire selected: cable length and style buttons |
| `app_dark_full.webp` | the full app, dark theme |
| `bench_quad_iso.webp` | the 5-inch quad preset |
| `bench_fault_lab_iso.webp` | the fault lab preset |
| `editor_verified.webp` | the Code tab with the bag-pass example, after Verify |
| `editor_problem.webp` | the Code tab with a deliberate error: red status, line 129 flagged |
| `arena_rover_chase.webp` | the arena, the rover, Chase camera (the bench build in the arena) |
| `arena_rover_driving.webp` | the arena, the rover driving after Run |
| `arena_drone_chase.webp` | the arena, the quad, Chase camera |
| `arena_forest_orbit.webp` | the forest park arena, the quad flying, the FPV inset |
| `arena_warehouse_builder_full.webp` | the arena builder ribbon and the warehouse world |
| `room_mapper_arena_map.webp` | the room mapper running in the arena, with the Map panel |

**Not available yet:** photographs of the physical rover. None are in the project (only simulator dataset images). The owner
should supply them. Put them in `docs/photos/` with a caption each. Do not invent or stage them.

Older images still linked in places: `docs/assets/06_sketch_editor.webp` (older editor) and
`docs/assets/01b_rover_closeup_wiring.webp` (earlier wiring), plus the old arena images (section 17.1). Replace them with the set above.

---

## 19. Next steps (in order)

1. **Hardware gates (owner).** Confirm the ECHO divider and the pin map on the physical rover (`docs/08_THE_REAL_ROVER.md`, sections 8.6.1
   and 8.6.2). Do not drive the real rover until both are answered. G-W1 to G-W5 stay the owner's (Python project).
2. **More Arduino boards, and the ICSP pins.** The Pro Mini and the Micro (male pins, like the Nano, on
   `moduleBoard`), and the ICSP headers of the Uno, Leonardo and Mega as wiring points (MISO, SCK, MOSI, RESET, 5V, GND,
   joined to the header pins with `internal`; the Leonardo's SPI is only there). Find the ICSP pin order on a photo or
   the Arduino schematic first: it is not checked (`docs/05_COMPONENT_REFERENCE.md`, "Arduino boards").
3. **Simulate more of the wiring-only parts**, in this order, because they are the ones a robot build uses most: the
   L298N and TB6612FNG (the same H-bridge model as the DRV8833, `engine/circuit.ts` `resolveMotors`), then the
   joystick and the 10 k pot (this needs an analog model and `analogRead`). The rest of the list is in `docs/PARTS_LIBRARY.md`.
4. **Design tab for the new single-pin parts.** Let the planner and the assembler place the servo, DHT22, buzzer, relay
   and PIR, with their pins and a starter sketch (`docs/02_BENCH_AND_PARTS.md`, section 11.9). The Design tab currently says they must be
   added by hand.
5. **Re-run the 2026-11-24 checks** (`wire_overlap.cjs`, `presets.cjs`, `editor.cjs`, `arena.cjs`, `docshots.cjs`) after
   the parts work, and record the results in `docs/10_TESTING.md`.
6. **Studio gaps** (`docs/11_STATUS_AND_ROADMAP.md`, section 17.2): the mixed-style 0.3 mm pair on the rover; the quad battery-lead shape; the
   `stacked` count on the presets; Scope and Twin screenshots and checks; code splitting for the 500 kB build warning.
7. **Check the plan file before you call anything done.** `C:\Users\Parth\.claude\plans\compressed-bubbling-treasure.md`
   (the realistic-components and code-editor plan) was written before the parts library. Several of its editor items exist
   (autosave, confirm before replacing, loop guards, error lines and the Problems list, the status bar, the themes,
   autocomplete); verify each one in the code before you mark it done.
8. **Python project (separate):** missions on the real rover, the draft-versus-AI wording, the judges' brief and the demo
   rehearsals. Its own handoff is `docs\handoff\HANDOFF.md` in the parent folder.

---

## 20. Glossary and conventions

- **Bench units:** centimetres. `MM = 0.1` (one millimetre). Part sizes are in `sizeCm`. Wire radius: 0.056 cm (signal),
  0.072 (power), 0.14 (ESC loom).
- **Arena units:** metres. Bench to arena: `CM = 0.01`.
- **Axes:** X to the right, Y up, Z towards the viewer; **north is −Z**. A part's `rotationY` is in radians about Y.
- **Pins:** `pinId` is the catalog id (`GPIO25`, `VIN`, `BAT_POS`). The world position comes from the pin mesh.
- **Natural (routed):** the default wire style, laid on the deck. **Tight (direct):** pulled almost straight. **Arched:** a stiff
  jumper that holds an arch. **Route by hand:** adds clips (`waypoints`).
- **Deck:** the surface the wires lie on (the chassis plate, or the bench). **Lane:** one cell of the deck grid (2.54 mm).
- **Port:** the cell a wire leaves its landing through. **Landing:** the cell under the socket where a wire comes down.
- **Socket:** a DuPont female housing on a header pin. **Joint:** a solder joint with heat-shrink, on a lead or a pad.
- **Virtual ESP32 / HAL:** the simulated board and its API (`halApi.ts`). **Watchdog:** the 8 s loop guard.
- **Reality gap:** the difference between the simulator and the real rover (motor scale, deadband, gyro drift, friction, sonar noise).
- **Writing style for the app and docs:** plain words; no "safe", "guaranteed" or "proven"; say what was not tested.
- **Simulated / wiring only / mechanical:** the three states of a catalog part, set by its `simulated` flag. Simulated: the
  runtime and the circuit drive it. Wiring only: pins and voltage rules are checked, nothing runs. Mechanical: the four
  CAD shapes, which have no pins.
- **Twin:** the right-dock tab that edits the reality-gap faults; its id in the code is `arena`.
- **Glow:** the teal pulse on the selected part (section 11.12). **Card:** a small float panel on the bench with a live
  readout or a control (the HC-SR04 target, the DHT22 air, the sound switch).

---

## 21. Quick reference

| Need | Where |
|---|---|
| Add a part | `catalog/partsCatalog.ts` (pins, size); `viewport/parts/*.ts` (builder); `parts/index.ts` (the map); `catalog/boardGeometry.ts` (dimensions). For the extended library: `catalog/partsCatalogExtra.ts` and `catalog/moduleGeometry.ts` (sizes and pin tips), and `viewport/parts/*Extra.ts` |
| Make a part simulated | its `simulated: true` (catalog); the circuit rules in `engine/circuit.ts` `resolveSensorsAndCheck`; the bench behaviour in `WorkbenchScene.ts` (`render`, `animateActuators`) and `engine/actuators.ts`; a test in `engine/__tests__/actuators.test.ts` |
| Add a sketch library class | `engine/actuatorLibs.ts` (the factory); `engine/runtime.ts` (`createHal`, the binding); `engine/halApi.ts` (a `HAL_CLASSES` entry with its members); the members test in `engine/__tests__/displays.test.ts` |
| Add a bench card | `components/Viewport3D.tsx` (the float-card blocks next to the HC-SR04 target card) |
| Change the selection glow | `viewport/selectionGlow.ts` (the rim shader; the pulse in `update`) |
| Add a preset | `catalog/presets.ts` (a `makeXxxPreset` function, an entry in `STUDIO_PRESETS`; an example sketch in `SKETCH_TEMPLATES` if it needs one) |
| Sync to the clone | section 2.6 |
| Add a preset | `catalog/presets.ts` (`STUDIO_PRESETS`, `createPresetProject`) |
| Add an example sketch | `catalog/presets.ts` (`SKETCH_TEMPLATES`) |
| Add a HAL function | `engine/halApi.ts` (`HAL_API`); then `engine/runtime.ts` (the implementation); and `sketchTranspiler.ts` if the name needs special handling |
| Change the wire router | `viewport/wireDeckRouter.ts` (the deck, drops, bridges, separation); `viewport/wireRope.ts` (hanging wires); `viewport/wireRouting.ts` (slack per leg); `engine/wireLength.ts` (slack rules); `viewport/WorkbenchScene.ts` `rebuildWires` (the pipeline) |
| Change the arena physics | `engine/arenaPhysics.ts` (constants near the top; `applyMotorImperfections`, `castUltrasonic`) |
| Change the arena look | `viewport/ArenaScene.ts`, `viewport/arenaMeshes.ts`, `viewport/arenaVehicle.ts` |
| Change the look of parts | `viewport/kit/*`, `viewport/materials.ts`, `viewport/parts/*` |
| Change the data model | `schema/projectSchema.ts` (then fix every reader; `version` is 1, so bump it only when the stored format breaks) |
| Find the doc for a topic | `docs/README.md` (the index) and HANDOFF section 18 (the map) |
| Change the editor | `components/CodePanel.tsx`, `components/sketchLanguage.ts`, `engine/sketchTranspiler.ts` |
| Add a test | `src/engine/__tests__/*.test.ts` |
| Check that wires do not touch | `scripts/checks/wire_overlap.cjs` (needs the DEV hook) |
| Replace an image | `docs/screenshots/...` (WebP, 1200 px wide); update the link in the README or the docs |

Key constants, in one place:
- Wires: `SOCKET_RISE_CM` 0.88 (`wireLength.ts`); `RISE_CM` 0.45, `SIDE_CLEARANCE_CM` 0.1, `LOW_PART_CM` 0.35 (`wireDeckRouter.ts`);
  the deck `pitch` 0.254, `NEXT` 0.3 and `LIFTS` (`WorkbenchScene.ts`); `STUB_POINTS` 2, `SETTLE` 600, `passes` 8, `damping` 0.9,
  `g` 0.0075 (`wireRope.ts`); `DUPONT_BELOW_TIP` 0.6, `DUPONT_ABOVE_TIP` 0.8, `SLEEVE_LEN` 0.46 (`wireGeometry.ts`).
- Runtime: `watchdogMs` 8000, the loop sleep 16 ms, `INPUT_ONLY_PINS` 34, 35, 36, 39 (`runtime.ts`).
- Arena physics: `ROVER_HALF_EXTENTS` (0.085, 0.035, 0.105) m, `MAX_ULTRASONIC_M` 4.0, `MAX_WHEEL_SPEED_MPS` 0.55,
  `TRACK_WIDTH_M` 0.14 (`arenaPhysics.ts`); `CM` 0.01 (`arenaVehicle.ts`).
- Actuators: `SERVO_MIN_US` 544 and `SERVO_MAX_US` 2400 (`engine/actuatorLibs.ts`); `ACTIVE_BUZZER_HZ` 2300 (`engine/actuators.ts`); the DHT22 reads at most every 2 s (`engine/actuatorLibs.ts`); the glow pulse is `sin(3.1 t)` (`viewport/selectionGlow.ts`).
- Editor: `LINT_DELAY_MS` 450 (`CodePanel.tsx`); the session key `roboforge.studio.session.v1` (`App.tsx`).
- Hardware: left motor 25/26, right motor 27/14, MPU 32/33, TRIG 13, ECHO 35 (the wireless firmware); speed level 180 and a
  minimum strength of about 150 (measured, the USB build); a 2S Li-ion pack into an LM2596 at about 5.2 V.

---

*End of handoff. Last updated 2026-12-01, after commit `29d4c98`. The docs restructure is committed after it.*
