# Lane D: Inputs, communication, logic and small drivers (Gemini Neon 4 (extra), Machine 3: friend 2)

Paste everything below the line into the model.

---

You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane D: inputs, communication, logic and small drivers, 42 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 3: friend 2)
- You run on your own computer; the other lanes run on other computers and reach you only through GitHub.
- The owner adds you to the GitHub repository first (write access). Then: `git clone https://github.com/ParthVarekar/RoboForge.git`, `cd RoboForge`, `git switch -c parts/inputs origin/main`, `bun install`.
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
You may edit: only the files below.
- `src/schema/kinds/inputs.ts`
- `src/catalog/expansion/inputs.ts`
- `src/catalog/expansion/inputsGeometry.ts`
- `src/viewport/parts/expansion/inputs.ts` (split into more files under src/viewport/parts/expansion/inputs/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/inputs.ts`
- `src/engine/__tests__/expansion/inputs.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane D: inputs")
Every other file is read-only for you, including the shared kit files, the engine, the schema and other lanes' files. New packages go in your lane kit file. Do not change an existing kit function.

## 5. Your parts, in build order (P1 first)
- `resistor_220_330`: 220 ohm resistor, 1/4 W (P1, easy). Copy `resistor_10k`; correct colour bands.
- `diode_1n5819`: 1N5819 Schottky diode (P1, easy). Copy `diode_1n4007`; DO-41, grey band.
- `level_shifter_4ch`: 4-channel BSS138 level shifter (P1, easy). Two rows: LV side and HV side.
- `shift_reg_74hc595`: 74HC595 (DIP-16, loose) (P1, medium). Loose DIP: legs are soldered points (`lead`) until breadboards exist.
- `adc_ads1115`: ADS1115 breakout (P1, easy).
- `drv8825`: DRV8825 stepper carrier (P1, easy). Same footprint as the `a4988`: share its geometry.
- `tmc2209`: TMC2209 SilentStepStick (P1, easy). Same footprint as the `a4988`.
- `l9110s`: L9110S dual H-bridge module (P1, easy). Screw terminals for the motors.
- `mosfet_driver_pwm`: Dual MOSFET PWM trigger module (P1, easy). Screw terminals.
- `rotary_encoder_ky040`: KY-040 rotary encoder (P1, easy). Knob shaft, 5 pins.
- `keypad_4x4`: 4 x 4 membrane keypad (P1, medium). Flat membrane, ribbon tail, 8-way female connector (`socket` contacts).
- `touch_ttp223`: TTP223 touch module (P1, easy).
- `limit_switch_kw11`: KW11 roller-lever micro switch (P1, medium). Three tabs: COM, NO, NC (`lead`).
- `slide_switch_spdt`: SPDT slide switch (SS12D00) (P1, easy). Three legs (`lead`).
- `ir_remote_nec`: NEC IR remote (17 or 21 keys: state which) (P1, medium). Hand-held, no pins.
- `trimpot_10k`: 10 k trimmer (3362P) (P1, easy). Reuse `trimpot3362` from the kit.
- `rgb_led_5mm`: 5 mm RGB LED, common cathode (4 legs) (P1, medium). Longest leg is the common one; legs as `lead`.
- `seg7_1digit`: Single 7-segment display (0.56", state CC or CA) (P1, medium). 10 legs.
- `rc522_rfid`: MFRC522 RFID reader (P1, easy). Antenna coil as copper traces; 8 pins.
- `hm10_ble`: HM-10 BLE module on its base board (P1, easy). Like the HC-05.
- `lora_sx1278`: LoRa Ra-02 (SX1278) on an adapter (P1, medium). Castellated module, spring antenna or IPEX: say which.
- `rf433_tx_rx`: 433 MHz TX/RX pair (FS1000A + XY-MK-5V) (P1, medium). Two boards: one kind or two, decide and say why.
- `ft232rl_usb_ttl`: FT232RL USB-TTL adapter (P1, easy). 5 V / 3.3 V jumper: state its setting.
- `ball_caster`: Metal ball caster (P1, medium). Mechanical: no pins.
- `uln2003_array`: ULN2003 breakout (P2, easy).
- `toggle_switch_spdt`: MTS-102 toggle switch (P2, medium). Panel nut and three tabs (`lead`).
- `dip_switch_4`: 4-position DIP switch (P2, easy). Legs as `lead`.
- `reed_switch`: Reed switch module (P2, easy).
- `touch_mpr121`: MPR121 breakout (P2, easy).
- `led_bargraph_10`: 10-segment LED bar graph (P2, medium). 20 legs.
- `nrf24l01_palna`: nRF24L01+ PA+LNA with SMA antenna (P2, medium). Same 2 x 4 header as the `nrf24l01`.
- `hc12_433`: HC-12 433 MHz transceiver (P2, easy). Spring antenna.
- `pn532_nfc`: PN532 NFC module (red board) (P2, easy).
- `mcp2515_can`: MCP2515 + TJA1050 CAN module (P2, medium). Screw terminal, 8 MHz crystal.
- `max485_rs485`: MAX485 RS-485 module (P2, easy).
- `w5500_ethernet`: W5500 Ethernet module (P2, medium). RJ45 jack.
- `i2c_expander_pcf8574`: PCF8574 I/O expander module (P2, easy).
- `mux_cd74hc4067`: CD74HC4067 16-channel mux breakout (P2, easy). 24 pins.
- `optocoupler_pc817`: PC817 optocoupler module (1 channel) (P2, easy).
- `screw_terminal_2p`: 2-pin screw terminal (5.08 mm) (P2, easy). Reuse `screwTerminal` from the kit.
- `ultrasonic_mount`: HC-SR04 mounting bracket (P2, medium). Mechanical: no pins; holes match the HC-SR04.
- `sim800l_gsm`: SIM800L GSM module (P3, medium). Spring antenna; 3.7-4.2 V supply, 2 A bursts.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Patterns to copy (open the existing part first, then copy its structure):
- resistors and diodes: `resistor_10k`, `diode_1n4007`
- loose parts with legs: `npn_2n2222`, `pot_10k`, `led_5mm`
- stepper carriers: `a4988`
- radio and interface boards: `nrf24l01`, `hc05_bt`, `microsd_module`
- a female connector (`socket` contacts): `arduino_uno`
- switches with tabs: `rocker_switch`
- mechanical parts with no pins: `chassis_2wd` and the CAD shapes

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 5 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/inputs`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/inputs`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.
- Do not start the next batch until every check passes and you have looked at every image.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.
- Stop and write it in your pull request instead of working around it if: you need a file outside your lane, a new pin contact type, or behaviour in the simulator; or you cannot find a datasheet and two photos.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
