# Lane B: Outputs, motion and simulation (GPT 6.2 Sol (extra), Machine 2: friend 1)

Paste everything below the line into the model.

---

You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane B: outputs, motion and simulation, 28 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 2: friend 1)
- You run on your own computer; the other lanes run on other computers and reach you only through GitHub.
- The owner adds you to the GitHub repository first (write access). Then: `git clone https://github.com/ParthVarekar/RoboForge.git`, `cd RoboForge`, `git switch -c parts/outputs origin/main`, `bun install`.
- Set your own git name and email in this clone (`git config user.name "..."`, `git config user.email "..."`).
- Dev server: `npx vite --port 8070 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8070/#app`. If 8070 is taken, use any free port and set `$env:STUDIO_URL = "http://127.0.0.1:<port>"` before the check scripts.
- The browser checks need Google Chrome and Playwright: `npm i -g @playwright/mcp` (the scripts load it from `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright`; on macOS or Linux change that path in the scripts locally and do not commit the change). Set `CHROME_PATH` if Chrome is not in the default place. `jumper_every_pin.cjs` also needs bun.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Wait for the scaffold, then your files
Lane A first adds a scaffold that gives each lane its own files. Check it is on `main`: `git fetch origin` then `git ls-tree origin/main src/schema/kinds/`. Until it is there, do the sourcing and write the reference rows for your first batch in a local notes file; paste them into your section once it lands, and rebase your branch on `main`.

## 4. Your files
You may edit: the files below, and the simulation files: `src/engine/actuators.ts`, `src/engine/actuatorLibs.ts`, `src/viewport/displayPainter.ts`, the behaviour parts of `src/engine/circuit.ts`, and their tests.
- `src/schema/kinds/outputs.ts`
- `src/catalog/expansion/outputs.ts`
- `src/catalog/expansion/outputsGeometry.ts`
- `src/viewport/parts/expansion/outputs.ts` (split into more files under src/viewport/parts/expansion/outputs/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/outputs.ts`
- `src/engine/__tests__/expansion/outputs.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane B: outputs")
Do not edit the schema, the catalog merge, the shared kit files or other lanes' files: ask lane A in your pull request text.

## 5. Your parts, in build order (P1 first)
- `oled_sh1106_13`: 1.3" SH1106 OLED 128 x 64 (I2C) (P1, hard). Simulate it with the OLED painter (`displayPainter.ts`): the SH1106 has a 132-column RAM, so the image is offset by 2. **Simulate.**
- `relay_2ch`: 2-channel 5 V relay module (P1, medium). Reuse the relay model in `engine/actuators.ts` for each channel; simulate. **Simulate.**
- `relay_4ch`: 4-channel 5 V relay module (P1, medium). As the 2-channel; simulate. **Simulate.**
- `buzzer_passive`: Passive buzzer module (KY-006) (P1, medium). `tone()` already exists: the pitch follows the sketch; simulate. **Simulate.**
- `servo_fs90r`: FS90R continuous-rotation servo (P1, hard). Servo pulse sets speed and direction, not angle: extend the servo model; simulate. **Simulate.**
- `dht11`: DHT11 temperature and humidity sensor (P1, medium). The DHT library supports DHT22: add DHT11 (whole-degree values, its own ranges); simulate. **Simulate.**
- `tft_st7735_18`: 1.8" ST7735 TFT 128 x 160 (P1, medium). Screen drawn dark (wiring only) unless a colour painter fits in a day.
- `tft_ili9341_24`: 2.4"/2.8" ILI9341 TFT with XPT2046 touch (P1, hard). Red board, 14 + 5 + 4 pins (display, touch, SD): say which size.
- `ws2812_ring12`: WS2812B ring, 12 LEDs (P1, medium). Reuse the `ws2812` package; pads on the back.
- `stepper_nema17`: NEMA 17 bipolar stepper (state length) (P1, medium). 4-wire lead with its connector; coil pairs labelled.
- `dc_motor_encoder`: JGA25-370 gearmotor with Hall encoder (P1, hard). 6-wire lead (M+, M-, VCC, GND, A, B); encoder disc and board on the back.
- `dc_motor_130`: 130-size hobby DC motor (P1, easy). Two solder tabs (`lead`).
- `pca9685`: PCA9685 16-channel PWM / servo driver (P1, hard). 16 x 3 servo headers plus two 6-pin input rows and a screw terminal: about 60 pins.
- `max7219_4in1`: MAX7219 4-in-1 32 x 8 LED matrix (P2, medium). Four of the existing matrix side by side; in and out headers.
- `tft_gc9a01_round`: 1.28" GC9A01 round TFT (P2, medium). Round glass on a round or square board: say which.
- `epaper_29`: 2.9" e-paper module (state the maker) (P2, medium). Matte grey panel, FPC to the driver board.
- `vibration_motor`: Coin vibration motor (ERM, 10 mm) (P2, easy). Two thin wire leads.
- `solenoid_5v`: Mini push-pull solenoid (state voltage) (P2, medium). Plunger as a separate object.
- `water_pump_5v`: Mini 5 V submersible pump (P2, medium). Outlet spout, two leads.
- `cooling_fan_5v`: 40 x 40 mm fan (5 V) (P2, medium). Blades as a separate object (spin like the props).
- `servo_ds3218`: DS3218 20 kg digital servo (P2, medium). Same pins as the MG996R; reuse the servo model.
- `speaker_pam8403`: 3 W 8 ohm speaker + PAM8403 amp board (P2, medium). One kind or two: decide and say why.
- `dfplayer_mini`: DFPlayer Mini MP3 module (P2, easy). 2 x 8 pins, microSD slot.
- `bts7960`: BTS7960 43 A H-bridge (IBT-2) (P2, hard). Big heatsink, 8-pin header, screw terminals (`lead`).
- `esc_30a_single`: 30 A brushless ESC with BEC (P2, medium). Heat-shrink body, three motor leads, battery leads, servo lead.
- `ssr_g3mb`: G3MB-202P solid-state relay module (P3, medium). AC side as screw terminals.
- `nokia_5110`: Nokia 5110 PCD8544 LCD (P3, medium). Red or blue board: say which.
- `cytron_mdd10a`: Cytron MDD10A dual 10 A driver (P3, medium). Screw terminals and a 2.54 mm control header.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Simulation: parts marked "Simulate" reuse the existing models (servo, relay and `tone` in `src/engine/actuators.ts` and `src/engine/actuatorLibs.ts`, the OLED painter in `src/viewport/displayPainter.ts`, the DHT class). Each needs an engine test, a browser check (run a sketch, see the result) and a line in `docs/05_COMPONENT_REFERENCE.md` on what is and is not simulated. If a model does not fit in about a day, ship the part wiring only and say so. Screens that stay wiring only are drawn dark, with the reflection kept low (style guide M4).

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 4 to 6 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/outputs`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/outputs`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files. If any other file shows, undo that change first.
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
