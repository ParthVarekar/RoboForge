# Lane A: Platforms and new infrastructure (Claude Opus 5.5 (extra), Machine 1: the owner's desktop)

Paste everything below the line into the model.

---

You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane A: platforms and new infrastructure, 22 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 1: the owner's desktop)
- You run on the owner's desktop, which also runs lane C (another AI agent) at the same time. Each lane has its own folder (a git worktree), its own branch and its own dev server port.
- Open a PowerShell terminal. If `C:\Users\Parth\Desktop\phaltan4_similator\lanes\A-platforms` already exists, `cd` into it and skip to the next line. Otherwise: `cd C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target`, then `git fetch origin`, then `git worktree add ..\lanes\A-platforms -b parts/platforms origin/main`, then `cd ..\lanes\A-platforms`.
- Install: `bun install`. If the download is too slow, link the modules the owner already has instead: `cmd /c mklink /J node_modules C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\node_modules` (this works because no lane adds npm packages).
- Dev server: `npx vite --port 8071 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8071/#app`. Before every check script, in the same terminal: `$env:STUDIO_URL = "http://127.0.0.1:8071"`.
- **Never touch lane C:** do not open, edit, build in, copy from or delete `C:\Users\Parth\Desktop\phaltan4_similator\lanes\C-sensors`; never switch branches there or touch branch `parts/sensors`; never stop the dev server on port 8072; never run `git worktree remove`, `git worktree prune`, `git gc` or `git clean`. The two folders share one git store, so `git fetch` is fine.
- Also never use the owner's folders `C:\Users\Parth\Desktop\phaltan4_similator\studio_trial` and `C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target` for work (only for the two set-up lines above), and never use ports 8000, 8001, 8060 or 8070.
- The browser checks need Chrome and Playwright at `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright` (already installed on this machine), and bun for `jumper_every_pin.cjs`.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Step 0 first: the lane scaffold (the other three lanes wait for it)
Skip this if `src/schema/kinds/` already exists on `origin/main`. It gives each lane its own files so four people never edit the same file:
- Kind lists: `src/schema/kinds/{platforms,outputs,sensors,inputs}.ts`, each `export const <LANE>_KINDS = [] as const;`. `ComponentKindSchema` in `src/schema/projectSchema.ts` becomes the existing list plus the four arrays spread in.
- Catalog records: `src/catalog/expansion/{platforms,outputs,sensors,inputs}.ts`, each exporting `<LANE>_PARTS: Record<LaneKind, PartSpec>` (empty), spread into `PARTS_CATALOG` after `EXTRA_PARTS`.
- Geometry: `src/catalog/expansion/{lane}Geometry.ts` (empty), on the pattern of `moduleGeometry.ts`.
- Builders: `src/viewport/parts/expansion/{lane}.ts`, each exporting `<LANE>_BUILDERS`, spread into `PART_BUILDERS`.
- Lane kit files: `src/viewport/kit/expansion/{lane}.ts` for packages a lane adds.
- Tests: `src/engine/__tests__/expansion/{lane}.test.ts`, and the footprint check in `partsLibrary.test.ts` widened from `EXTRA_PARTS` to all expansion records.
- Docs: four headings in `docs/05_COMPONENT_REFERENCE.md`, one per lane ("Expansion lane A: platforms" and so on), far apart, each with one placeholder line.
- Commit "Parts expansion: lane scaffold" on a branch; the owner merges it into `main` before the lanes open pull requests.
- After it, nothing changes for the user: still 64 kinds, all checks pass. Push branch `parts/scaffold`, open a pull request, and tell the owner it blocks lanes B, C and D.

## 4. Your files
You may edit: the files below, and the shared files when a change is needed by everyone: `src/schema/projectSchema.ts`, `src/catalog/partsCatalog.ts`, `src/catalog/moduleGeometry.ts` (helpers only), `src/engine/pinCapacity.ts`, `src/viewport/wireGeometry.ts`, `src/viewport/kit/{pcb,headers,packages,thruhole,pbr}.ts`, `src/viewport/parts/{index,moduleKit}.ts`, `src/viewport/WorkbenchScene.ts`, `src/components/PartsPanel.tsx`, `src/engine/__tests__/partsLibrary.test.ts`.
- `src/schema/kinds/platforms.ts`
- `src/catalog/expansion/platforms.ts`
- `src/catalog/expansion/platformsGeometry.ts`
- `src/viewport/parts/expansion/platforms.ts` (split into more files under src/viewport/parts/expansion/platforms/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/platforms.ts`
- `src/engine/__tests__/expansion/platforms.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane A: platforms")
Do not edit other lanes' files. When another lane asks for a shared change in its pull request, make it in a small separate pull request.

## 5. Your parts, in build order (P1 first)
- `breadboard_830`: Solderless breadboard, 830 tie-points (P1, hard). 830 sockets: rows of 5 joined with `internal`, 4 rails split or joined as on the real board; check pin picking and hover speed with this many pins.
- `breadboard_400`: Solderless breadboard, 400 tie-points (P1, hard). Same code as the 830 with other counts; one geometry function for both.
- `mb102_breadboard_psu`: MB102 breadboard power supply (P1, medium). Sits on the breadboard rails; 3.3 V / 5 V jumpers per side (pick one setting and say which).
- `esp32_s3_devkit`: ESP32-S3 DevKitC-1 (P1, hard). 2 x 22 pins, two USB-C, real GPIO numbers and strapping pins (`gpioNumber`, `bootStrapping`); wiring only.
- `esp32_c3_supermini`: ESP32-C3 SuperMini (P1, medium). 2 x 8 pins, strapping pins GPIO2/8/9.
- `esp8266_nodemcu`: ESP8266 NodeMCU (state V2 or V3) (P1, medium). V2 and V3 differ in width (rows 22.86 vs 27.94 mm): model one and name it.
- `wemos_d1_mini`: Wemos / Lolin D1 Mini (P1, medium). 2 x 8 pins, D-names and GPIO numbers.
- `arduino_pro_mini`: Arduino Pro Mini (state 5 V or 3.3 V) (P1, medium). Male pins like the Nano; FTDI header at the end; A4-A7 inner pads.
- `arduino_pro_micro`: Arduino Pro Micro (ATmega32U4) (P1, medium). 2 x 12 pins, micro-USB or USB-C clone: say which.
- `rpi_pico_w`: Raspberry Pi Pico W (P1, medium). Reuse the Pico geometry; add the CYW43439 shield can and the antenna end.
- `ws2812_strip`: WS2812B LED strip segment (P1, hard). The list asks for a configurable LED count: either a fixed segment (say how many LEDs) or a length per instance with the end pads still from one function.
- `pan_tilt_bracket`: Two-axis pan-tilt bracket (for 2 x SG90) (P1, hard). Mechanical: a bracket that holds two SG90s; decide if it includes the servos or mounts the existing `servo_sg90`.
- `esp32_c6_devkit`: ESP32-C6 DevKitC-1 (P2, medium). Same family as the S3 board.
- `esp01s`: ESP-01S Wi-Fi module (P2, easy). 2 x 4 male header, 3.3 V only.
- `arduino_uno_r4_wifi`: Arduino Uno R4 WiFi (P2, hard). Reuse the Uno grid and `arduinoBoards.ts`; 12 x 8 LED matrix, USB-C, Qwiic; headers are 5 V.
- `stm32_blue_pill`: STM32F103C8T6 "Blue Pill" (P2, medium). 2 x 20 pins, 3.3 V logic, some pins 5 V tolerant (FT): say which in the labels.
- `stm32_black_pill`: STM32F411CEU6 "Black Pill" (P2, medium). WeAct board, USB-C.
- `attiny85_digispark`: ATtiny85 Digispark (P2, medium). The USB plug is the PCB edge itself; 6 I/O pads.
- `mecanum_wheel_set`: 60 mm mecanum wheel (left and right) (P2, hard). Rollers at 45 degrees, left and right hand; instanced rollers.
- `teensy_40`: Teensy 4.0 (P3, medium). 2 x 14 edge pins plus underside pads (say which are drawn).
- `rpi_4_5`: Raspberry Pi 4 Model B (or 5: pick one) (P3, hard). 85 x 56 board, 40-pin header with GPIO numbers, USB / Ethernet stack, many connectors; wiring only.
- `rplidar_a1`: Slamtec RPLIDAR A1 (P3, hard). Base, belt-driven rotating head as a separate object, UART connector.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Extra checks for your lane:
- With a breadboard on the bench, hovering pins and drawing a wire stay responsive. Note the frame time in `docs/10_TESTING.md`.
- The Parts panel renders a thumbnail for every part: with the library near 200, check it still opens quickly and make the thumbnails lazy if it does not.
- Each board's GPIO numbers and strapping pins match its datasheet (the circuit check uses them).
- Breadboard tests: every socket in a row of 5 is one net, rails as on the real board, one jumper per socket.

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 4 to 6 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/platforms`. Lane A also uses `parts/scaffold` for step 0. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/platforms`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files and the shared files lane A owns. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
