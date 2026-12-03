# Lane C: Sensors and power modules (Gemini Neon 4 (extra high), Machine 1: the owner's desktop)

Paste everything below the line into the model.

---

You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane C: sensors and power modules, 44 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 1: the owner's desktop)
- You run on the owner's desktop, which also runs lane A (another AI agent) at the same time. Each lane has its own folder (a git worktree), its own branch and its own dev server port.
- Open a PowerShell terminal. If `C:\Users\Parth\Desktop\phaltan4_similator\lanes\C-sensors` already exists, `cd` into it and skip to the next line. Otherwise: `cd C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target`, then `git fetch origin`, then `git worktree add ..\lanes\C-sensors -b parts/sensors origin/main`, then `cd ..\lanes\C-sensors`.
- Install: `bun install`. If the download is too slow, link the modules the owner already has instead: `cmd /c mklink /J node_modules C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\node_modules` (this works because no lane adds npm packages).
- Dev server: `npx vite --port 8072 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8072/#app`. Before every check script, in the same terminal: `$env:STUDIO_URL = "http://127.0.0.1:8072"`.
- **Never touch lane A:** do not open, edit, build in, copy from or delete `C:\Users\Parth\Desktop\phaltan4_similator\lanes\A-platforms`; never switch branches there or touch branch `parts/platforms`; never stop the dev server on port 8071; never run `git worktree remove`, `git worktree prune`, `git gc` or `git clean`. The two folders share one git store, so `git fetch` is fine.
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

## 3. Wait for the scaffold, then your files
Lane A first adds a scaffold that gives each lane its own files. Check it is on `main`: `git fetch origin` then `git ls-tree origin/main src/schema/kinds/`. Until it is there, do the sourcing and write the reference rows for your first batch in a local notes file; paste them into your section once it lands, and rebase your branch on `main`.

## 4. Your files
You may edit: only the files below.
- `src/schema/kinds/sensors.ts`
- `src/catalog/expansion/sensors.ts`
- `src/catalog/expansion/sensorsGeometry.ts`
- `src/viewport/parts/expansion/sensors.ts` (split into more files under src/viewport/parts/expansion/sensors/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/sensors.ts`
- `src/engine/__tests__/expansion/sensors.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane C: sensors")
Every other file is read-only for you, including the shared kit files, the engine, the schema and other lanes' files. New packages go in your lane kit file. Do not change an existing kit function.

## 5. Your parts, in build order (P1 first)
- `fc51_ir_obstacle`: FC-51 IR obstacle module (P1, easy). LM393, trimmer, IR LED pair.
- `vl53l1x`: VL53L1X ToF breakout (state the maker) (P1, easy). Like the existing `vl53l0x`.
- `bno055`: BNO055 9-DOF IMU breakout (state the maker) (P1, easy).
- `mpu9250`: MPU-9250 breakout (GY-9250) (P1, easy). Like the GY-521.
- `qmc5883l`: GY-271 compass (QMC5883L) (P1, easy).
- `ds18b20`: DS18B20 waterproof probe (P1, medium). Steel probe on a cable with three wire ends (`lead`).
- `bmp280`: BMP280 breakout (GY-BMP280) (P1, easy). 3.3 V version: rate VIN at 3.6 V.
- `ldr_photoresistor`: LDR light module (GL5528 + LM393) (P1, easy).
- `bh1750`: BH1750 lux sensor (GY-302) (P1, easy).
- `sharp_gp2y0a21`: Sharp GP2Y0A21YK0F (P1, medium). Moulded case with lens windows, JST 3-pin lead.
- `mq2_gas`: MQ-2 gas sensor module (P1, medium). Steel mesh can; heater draws about 150 mA.
- `soil_moisture_cap`: Capacitive soil moisture sensor v1.2 (P1, easy). Long board, JST 3-pin.
- `rain_water_level`: Raindrop sensor pad + comparator board (P1, medium). Two boards in one kind: the pad and the LM393 board.
- `hx711_loadcell`: HX711 board + bar load cell (P1, medium). Board and the aluminium bar with its four wires.
- `ina219`: INA219 current sensor breakout (P1, easy). Screw terminal for the measured line (`lead`).
- `acs712`: ACS712 current sensor module (state 5/20/30 A) (P1, easy). Screw terminal for the measured line.
- `hall_a3144`: A3144 Hall sensor module (P1, easy).
- `ky038_sound`: KY-038 sound sensor module (P1, easy). Electret mic, trimmer.
- `vs1838b_ir_rx`: VS1838B IR receiver (KY-022) (P1, easy).
- `battery_1s_18650`: 1S 18650 cell in a holder (P1, medium). Holder with leads; cell sleeve without brand artwork.
- `battery_9v_snap`: 9 V battery with snap clip (P1, medium). Snap clip with red and black leads.
- `lm7805`: LM7805 regulator (TO-220) (P1, medium). Loose TO-220 with feet like the IRLZ44N.
- `mp1584_buck`: MP1584EN mini buck module (P1, easy). Pads; state the output voltage it is shown set to.
- `dc_barrel_jack`: 5.5 x 2.1 mm DC jack to screw terminal adapter (P1, medium). Reuse `barrelJack` from the kit if the size matches.
- `rcwl0516_radar`: RCWL-0516 microwave radar (P2, easy). VIN rated 4-28 V.
- `am312_pir`: AM312 mini PIR (P2, easy). Small dome.
- `jsn_sr04t`: JSN-SR04T waterproof ultrasonic (P2, medium). Sealed probe on a cable plus the driver board.
- `tfluna_lidar`: Benewake TF-Luna (P2, medium). Small housing with a 6-pin lead.
- `adxl345`: ADXL345 breakout (GY-291) (P2, easy).
- `sw420_vibration`: SW-420 vibration module (P2, easy).
- `aht20`: AHT20 breakout (state the maker) (P2, easy).
- `mlx90614`: MLX90614 (GY-906) (P2, easy). TO-39 can on the board.
- `max6675_thermocouple`: MAX6675 board + K-type thermocouple (P2, medium). Screw terminals and the probe.
- `tcs3200_color`: TCS3200 colour sensor module (P2, easy). Four white LEDs around the sensor.
- `mq135_air`: MQ-135 air quality module (P2, medium). Same shape as the MQ-2: share the geometry.
- `ccs811_voc`: CCS811 breakout (CJMCU-811) (P2, easy). 3.3 V.
- `fsr402`: FSR402 force sensor (P2, medium). Thin round film with a tail and two leads.
- `inmp441_mic`: INMP441 I2S microphone (P2, easy). Round board, 6 pins.
- `battery_3s_lipo`: 3S LiPo pack 2200 mAh (XT60) (P2, medium). Like the existing packs; no brand artwork.
- `bms_2s_3s`: 2S / 3S BMS board (state which) (P2, easy). Pads (`lead`).
- `xl4015_buck`: XL4015 5 A buck module (P2, medium). Heatsink, trimmer, pads or terminals.
- `xl6009_buckboost`: XL6009 buck-boost module (P2, medium). State the output it is shown set to.
- `xt60_pdb`: XT60 power distribution board with fuse (P2, medium). Solder pads (`lead`), blade fuse.
- `max30102`: MAX30102 pulse sensor breakout (P3, easy).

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
- breakout boards with one pin row: `bme280`, `vl53l0x`, `mpu6050` (GY-521)
- modules with screw terminals: `relay_1ch`, `l298n`
- batteries and cells with leads: `battery_4aa`, `battery_2s`
- loose TO-220 with feet: `mosfet_irlz44n`
- converter modules with pads: `mt3608_boost`, `lm2596_buck`, `ams1117_3v3`
- probes and parts on a cable: the `battery_4aa` leads (wire ends are `lead`)

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 5 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/sensors`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/sensors`.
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
