# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workflows.spec.ts >> @e2e the broad catalog searches source records and places exact passives by part number
- Location: e2e\workflows.spec.ts:197:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

  Array [
+   "esp32_devkit",
+   "battery_2s",
    "tdk_chip_c1608x7r1h104k080aa",
    "vishay_axial_ac03000001509jac00",
  ]
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to workspace" [ref=e4] [cursor=pointer]:
    - /url: "#studio-workspace"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - button "RoboForge Studio Trial" [ref=e7] [cursor=pointer]:
        - generic [ref=e11]: RoboForge Studio
        - generic [ref=e12]: Trial
      - button "Undo (Ctrl+Z)" [ref=e13] [cursor=pointer]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e17]
      - combobox "Starter Preset" [ref=e21]:
        - option "RoboForge 2WD Rover (Wired)"
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
        - option "Blank Workbench" [selected]
      - group "Workspace mode" [ref=e22]:
        - button "Bench" [pressed] [ref=e23] [cursor=pointer]
        - button "Arena" [ref=e27] [cursor=pointer]
    - group "Simulation controls" [ref=e31]:
      - button "Run" [ref=e32] [cursor=pointer]
      - button "E-STOP" [ref=e35] [cursor=pointer]
    - generic [ref=e38]:
      - 'button "Guard: ON" [ref=e39] [cursor=pointer]'
      - button "Build it for real" [ref=e44] [cursor=pointer]
      - button "Projects" [ref=e47] [cursor=pointer]
      - generic [ref=e48] [cursor=pointer]:
        - text: Import
        - button "Import" [ref=e52]
      - button "Toggle Light or Dark Theme" [ref=e53] [cursor=pointer]
  - main [ref=e56]:
    - complementary "Parts library" [ref=e57]:
      - group "Parts library panels" [ref=e58]:
        - button "Parts" [pressed] [ref=e59] [cursor=pointer]
        - button "Shapes" [ref=e60] [cursor=pointer]
        - button "Tasks 3/8" [ref=e61] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e62]: 3/8
      - generic [ref=e63]:
        - generic [ref=e64]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e65]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
          - text: AC03000001509JAC00
        - group "Catalog view" [ref=e66]:
          - button "Workbench parts" [pressed] [ref=e67] [cursor=pointer]
          - button "References" [ref=e68] [cursor=pointer]
        - generic [ref=e69]:
          - button "All 2888" [ref=e70] [cursor=pointer]
          - button "Controllers" [ref=e71] [cursor=pointer]
          - button "Drivers" [ref=e72] [cursor=pointer]
          - button "Sensors" [ref=e73] [cursor=pointer]
          - button "Displays" [ref=e74] [cursor=pointer]
          - button "Input" [ref=e75] [cursor=pointer]
          - button "Communication" [ref=e76] [cursor=pointer]
          - button "Actuators" [ref=e77] [cursor=pointer]
          - button "Power" [ref=e78] [cursor=pointer]
          - button "Passives" [ref=e79] [cursor=pointer]
          - button "Drone / Frame" [ref=e80] [cursor=pointer]
        - generic [ref=e81]:
          - checkbox "Modeled behavior only" [ref=e82]
          - text: Modeled behavior only
        - generic [ref=e83]:
          - button "Previous" [disabled] [ref=e84]
          - status [ref=e85]: 1–1 of 1
          - button "Next" [disabled] [ref=e86]
        - button "Vishay AC03000001509JAC00 · 15 Ω Vishay AC03000001509JAC00 · 15 Ω Axial cemented wirewound resistor, ±5%, 2.5 W at 70 °C. Straight leads. DC resistance Price unknown · 0.75 g" [ref=e87] [cursor=pointer]:
          - img "Vishay AC03000001509JAC00 · 15 Ω" [ref=e89]
          - generic [ref=e90]: Vishay AC03000001509JAC00 · 15 Ω
          - generic [ref=e93]: Axial cemented wirewound resistor, ±5%, 2.5 W at 70 °C. Straight leads.
          - generic [ref=e94]:
            - generic "The DC solver uses the nominal resistance. Tolerance, temperature drift, parasitics and thermal limits are outside the model." [ref=e95]: DC resistance
            - generic [ref=e96]: Price unknown · 0.75 g
    - generic [ref=e97]:
      - toolbar "CAD Workbench Tools" [ref=e98]:
        - button "Box" [ref=e99] [cursor=pointer]
        - button "Cylinder" [ref=e104] [cursor=pointer]
        - button "Standoff" [ref=e109] [cursor=pointer]
        - button "CF Plate" [ref=e113] [cursor=pointer]
        - button "Select" [ref=e120] [cursor=pointer]
        - button "Wire" [ref=e124] [cursor=pointer]
        - button "Move" [ref=e132] [cursor=pointer]
        - button "Lift" [ref=e139] [cursor=pointer]
        - button "Turn" [ref=e144] [cursor=pointer]
        - button "+15°" [ref=e150] [cursor=pointer]
        - button "Copy" [ref=e155] [cursor=pointer]
        - button "Delete" [ref=e160] [cursor=pointer]
        - button "Measure" [ref=e166] [cursor=pointer]
        - button "CoM" [ref=e174] [cursor=pointer]
      - generic [ref=e178]:
        - button "Browser 4 items" [ref=e183] [cursor=pointer]:
          - strong [ref=e187]: Browser
          - generic [ref=e188]: 4 items
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e192] [cursor=pointer]:
          - img [ref=e193]:
            - generic [ref=e197]: X
            - generic [ref=e199]: "Y"
            - generic [ref=e201]: Z
        - generic [ref=e202]:
          - button "Iso" [ref=e203] [cursor=pointer]
          - button "Top" [ref=e204] [cursor=pointer]
          - button "Front" [ref=e205] [cursor=pointer]
          - button "Right" [ref=e206] [cursor=pointer]
          - button "Fit" [ref=e207] [cursor=pointer]
          - button "Mat" [ref=e208] [cursor=pointer]
          - button "Zoom out" [ref=e209] [cursor=pointer]
          - button "Zoom in" [ref=e211] [cursor=pointer]
    - region "Project tools" [ref=e213]:
      - separator "Resize the side panel" [ref=e214]
      - group "Project panels" [ref=e215]:
        - button "Inspect" [pressed] [ref=e216] [cursor=pointer]
        - button "Design" [ref=e219] [cursor=pointer]
        - button "Code" [ref=e222] [cursor=pointer]
        - button "Serial" [ref=e227] [cursor=pointer]
        - button "Scope" [ref=e230] [cursor=pointer]
        - button "Map" [ref=e233] [cursor=pointer]
        - button "Twin" [ref=e236] [cursor=pointer]
        - button "Nets" [ref=e238] [cursor=pointer]
      - generic [ref=e239]:
        - group [ref=e240]:
          - generic "Wire by pin" [ref=e241]
          - option "Choose a part" [selected]
          - option "ESP32 Main"
          - option "2S Li-Ion 7.4V"
          - option "0603 100 nF MLCC 1"
          - option "AC03 15 Ω Resistor 1"
          - option "Choose a pin" [selected]
          - option "Choose a part" [selected]
          - option "ESP32 Main"
          - option "2S Li-Ion 7.4V"
          - option "0603 100 nF MLCC 1"
          - option "AC03 15 Ω Resistor 1"
          - option "Choose a pin" [selected]
        - generic [ref=e242]:
          - generic [ref=e243]:
            - strong [ref=e244]: AC03 15 Ω Resistor 1
            - generic [ref=e245]: 0.75 g
          - link "Vishay Draloric 28730 · 2024-12-05 datasheet" [ref=e246] [cursor=pointer]:
            - /url: https://www.vishay.com/docs/28730/ac_ac-at_ac-ni.pdf
          - textbox "Component Label" [ref=e247]: AC03 15 Ω Resistor 1
          - generic [ref=e248]:
            - text: Resistance (Ω)
            - spinbutton "Resistance (Ω)" [ref=e249]: "15"
          - generic [ref=e250]:
            - generic [ref=e251]:
              - text: X (mm)
              - spinbutton "X (mm)" [ref=e252]: "25"
            - generic [ref=e253]:
              - text: Lift Z (mm)
              - spinbutton "Lift Z (mm)" [ref=e254]: "5"
            - generic [ref=e255]:
              - text: Y (mm)
              - spinbutton "Y (mm)" [ref=e256]: "5"
          - generic [ref=e257]:
            - button "+15°" [ref=e258] [cursor=pointer]
            - button "Duplicate" [ref=e262] [cursor=pointer]
            - button "Delete" [ref=e266] [cursor=pointer]
          - generic [ref=e270]:
            - generic [ref=e271]: PINOUT & LIVE NET VOLTAGES
            - generic [ref=e272]:
              - generic [ref=e273]:
                - generic [ref=e274]: Terminal A
                - generic [ref=e275]: Open
              - generic [ref=e276]:
                - generic [ref=e277]: Terminal B
                - generic [ref=e278]: Open
        - generic [ref=e279]:
          - button "Circuit checks All clear" [ref=e280] [cursor=pointer]:
            - generic [ref=e281]: Circuit checks
            - generic [ref=e284]: All clear
          - generic [ref=e285]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e291]:
    - generic [ref=e292]:
      - generic [ref=e293]:
        - text: Units
        - strong [ref=e294]: mm
      - generic [ref=e295]:
        - text: Snap
        - strong [ref=e296]: "1"
      - generic [ref=e297]:
        - text: Turn
        - strong [ref=e298]: 15°
      - generic [ref=e299]: X 0.0 · Y 0.0
      - generic [ref=e300]:
        - text: Parts
        - strong [ref=e301]: "4"
      - generic [ref=e302]: AC03 15 Ω Resistor 1 selected
    - generic [ref=e303]:
      - generic [ref=e304]:
        - text: Known mass
        - strong [ref=e305]: 108 g
      - generic [ref=e306]:
        - text: Known cost est.
        - strong [ref=e307]: ₹1,680
      - generic [ref=e308]: No problems
  - dialog "Build package" [ref=e312]:
    - generic [ref=e313]:
      - generic [ref=e314]: Build package
      - button "Close" [ref=e315] [cursor=pointer]
    - generic [ref=e319]:
      - button "Download BOM CSV" [ref=e320] [cursor=pointer]
      - button "Download netlist" [active] [ref=e321] [cursor=pointer]
      - button "Download sketch" [ref=e322] [cursor=pointer]
    - generic [ref=e323]:
      - button "BOM & Wire Cut-List" [ref=e324] [cursor=pointer]
      - button "RoboForge Bridge Spec" [ref=e325] [cursor=pointer]
      - button "Project JSON" [ref=e326] [cursor=pointer]
    - generic [ref=e327]:
      - generic [ref=e328]:
        - generic [ref=e329]:
          - generic [ref=e330]: Known Mass
          - generic [ref=e331]: 108 g
        - generic [ref=e332]:
          - generic [ref=e333]: Known Parts Cost Est.
          - generic [ref=e334]: ₹1,680
        - generic [ref=e335]:
          - generic [ref=e336]: Total Wire Cut
          - generic [ref=e337]: 0.00 m
        - generic [ref=e338]:
          - generic [ref=e339]: Est. Runtime
          - generic [ref=e340]: Load unknown
      - generic [ref=e341]: 1. Bill of Materials (4 items)
      - table [ref=e342]:
        - rowgroup [ref=e343]:
          - row [ref=e344]:
            - columnheader "Part" [ref=e345]
            - columnheader "Qty" [ref=e346]
            - columnheader "Mass" [ref=e347]
            - columnheader "Est. Unit" [ref=e348]
            - columnheader "Subtotal" [ref=e349]
        - rowgroup [ref=e350]:
          - row [ref=e351]:
            - cell "ESP32 DevKit V1" [ref=e352]
            - cell "1" [ref=e353]
            - cell "12 g" [ref=e354]
            - cell "₹672" [ref=e355]
            - cell "₹672" [ref=e356]
          - row [ref=e357]:
            - cell "2S Li-Ion Pack (7.4V 2200mAh)" [ref=e358]
            - cell "1" [ref=e359]
            - cell "95 g" [ref=e360]
            - cell "₹1,008" [ref=e361]
            - cell "₹1,008" [ref=e362]
          - row [ref=e363]:
            - cell [ref=e364]:
              - text: TDK C1608X7R1H104K080AA · 0603 100 nF MLCC
              - link "C series · 2018-10-10 datasheet" [ref=e366] [cursor=pointer]:
                - /url: https://media.digikey.com/pdf/Data%20Sheets/TDK%20PDFs/C_Series_Rev2018.pdf
            - cell "1" [ref=e367]
            - cell "Unknown" [ref=e368]
            - cell "Unknown" [ref=e369]
            - cell "Unknown" [ref=e370]
          - row [ref=e371]:
            - cell [ref=e372]:
              - text: Vishay AC03000001509JAC00 · 15 Ω
              - link "28730 · 2024-12-05 datasheet" [ref=e374] [cursor=pointer]:
                - /url: https://www.vishay.com/docs/28730/ac_ac-at_ac-ni.pdf
            - cell "1" [ref=e375]
            - cell "0.75 g" [ref=e376]
            - cell "Unknown" [ref=e377]
            - cell "Unknown" [ref=e378]
      - generic [ref=e379]: 2. Wire Harness Cut-List (0 cables, includes +30 mm strip slack)
      - table [ref=e380]:
        - rowgroup [ref=e381]:
          - row [ref=e382]:
            - columnheader "Color" [ref=e383]
            - columnheader "From Pin" [ref=e384]
            - columnheader "To Pin" [ref=e385]
            - columnheader "Routed" [ref=e386]
            - columnheader "Cut Length" [ref=e387]
        - rowgroup
      - generic [ref=e388]: All masses, prices, wire lengths, and runtimes are datasheet estimates from the simulated bench. Verify continuity and polarity on physical hardware before applying battery power.
    - button "View RoboForge Bridge JSON →" [ref=e390] [cursor=pointer]
```

# Test source

```ts
  130 |     const picture = card.getByRole('img', { name: new RegExp(mpn) });
  131 |     const unavailable = card.getByText('3D preview unavailable', { exact: true });
  132 |     await expect(picture.or(unavailable)).toBeVisible();
  133 |     if (info.project.name === 'chromium') await expect(picture).toBeVisible();
  134 |     await card.screenshot({ path: info.outputPath(`${mpn}-catalog.png`) });
  135 |     await card.click();
  136 |     const value = page.getByLabel('Resistance (Ω)', { exact: true });
  137 |     await expect(value).toHaveValue(resistance);
  138 |     await expect(value).not.toBeEditable();
  139 |     await expect(page.getByRole('link', { name: 'Vishay 20035 · 2026-04-14 datasheet' })).toBeVisible();
  140 |   }
  141 |   await page.getByRole('button', { name: 'Build it for real' }).click();
  142 |   const dialog = page.getByRole('dialog', { name: 'Build package' });
  143 |   const [download] = await Promise.all([
  144 |     page.waitForEvent('download'),
  145 |     dialog.getByRole('button', { name: 'Download BOM CSV' }).click(),
  146 |   ]);
  147 |   const path = info.outputPath('crcw-bom.csv');
  148 |   await download.saveAs(path);
  149 |   const rows = (await readFile(path, 'utf8')).trimEnd().split('\n');
  150 |   for (const [mpn] of samples) expect(rows.filter((line) => line.includes(mpn))).toHaveLength(1);
  151 |   expect(errors).toEqual([]);
  152 | });
  153 | 
  154 | test('@e2e the DIY catalog retains bare chips and documented references in a real parts layout', async ({ page }, info) => {
  155 |   const errors: string[] = [];
  156 |   page.on('pageerror', (error) => errors.push(error.message));
  157 |   await page.goto('/#app?preset=blank_bench');
  158 |   const library = page.getByRole('complementary', { name: 'Parts library' });
  159 |   const search = library.getByRole('textbox', { name: 'Search parts' });
  160 |   await search.fill('NPG Light Neuro Playground');
  161 |   const reference = library.getByRole('article').filter({ hasText: 'Neuro PlayGround (NPG) Lite' });
  162 |   await expect(reference.getByText('Reference only')).toBeVisible();
  163 |   await expect(reference.getByRole('link', { name: 'Manufacturer documentation' })).toHaveAttribute('href', /upsidedownlabs\.tech/);
  164 |   await reference.screenshot({ path: info.outputPath('npg-lite-reference.png') });
  165 |   await search.fill('ATtiny 85');
  166 |   const tiny = library.getByRole('button', { name: /Microchip ATtiny85-20PU/ });
  167 |   const picture = tiny.getByRole('img', { name: 'Microchip ATtiny85-20PU' });
  168 |   await expect(picture.or(tiny.getByText('3D preview unavailable'))).toBeVisible();
  169 |   if (info.project.name === 'chromium') await expect(picture).toBeVisible();
  170 |   await tiny.screenshot({ path: info.outputPath('bare-attiny85.png') });
  171 | 
  172 |   const panels = page.getByRole('group', { name: 'Project panels' });
  173 |   await panels.getByRole('button', { name: 'Design' }).click();
  174 |   await page.getByPlaceholder('What should it do?').fill('A parts layout with NPG Lite, a bare ATtiny 85, and two NE555P.');
  175 |   await page.getByRole('button', { name: 'Send', exact: true }).click();
  176 |   await expect(page.getByText(/Its workbench model is pending/).first()).toBeVisible();
  177 |   const apply = page.getByRole('button', { name: 'Build on the bench' });
  178 |   await expect(apply).toBeEnabled();
  179 |   await apply.click();
  180 |   await panels.getByRole('button', { name: 'Serial' }).click();
  181 |   await expect(page.getByText(/Design built: .*\(3 steps\)/)).toBeVisible();
  182 | 
  183 |   await page.getByRole('button', { name: 'Build it for real' }).click();
  184 |   const dialog = page.getByRole('dialog', { name: 'Build package' });
  185 |   const [download] = await Promise.all([
  186 |     page.waitForEvent('download'),
  187 |     dialog.getByRole('button', { name: 'Download netlist' }).click(),
  188 |   ]);
  189 |   const path = info.outputPath('diy-layout-netlist.json');
  190 |   await download.saveAs(path);
  191 |   const netlist = JSON.parse(await readFile(path, 'utf8')) as { components: Array<{ kind: string }>; wires: unknown[] };
  192 |   expect(netlist.components.map(({ kind }) => kind)).toEqual(['attiny85_pdip', 'ne555p', 'ne555p']);
  193 |   expect(netlist.wires).toEqual([]);
  194 |   expect(errors).toEqual([]);
  195 | });
  196 | 
  197 | test('@e2e the broad catalog searches source records and places exact passives by part number', async ({ page }, info) => {
  198 |   const errors: string[] = [];
  199 |   page.on('pageerror', (error) => errors.push(error.message));
  200 |   await page.goto('/#app?preset=blank_bench');
  201 |   const library = page.getByRole('complementary', { name: 'Parts library' });
  202 |   const search = library.getByRole('textbox', { name: 'Search parts' });
  203 |   await library.getByRole('button', { name: 'References', exact: true }).click();
  204 |   await library.getByRole('button', { name: 'Next', exact: true }).click();
  205 |   await expect(library.getByRole('status')).toHaveText(/^33–64 of /);
  206 |   await library.getByRole('button', { name: 'Connectors', exact: true }).click();
  207 |   await search.fill('3M5607CT-ND');
  208 |   const reference = library.getByRole('article').filter({ hasText: '3M 2908-05WB-MG' });
  209 |   await expect(reference.getByRole('link', { name: 'DigiKey listing' })).toHaveAttribute('href', /^https:\/\/www\.digikey\.com\//);
  210 |   await reference.screenshot({ path: info.outputPath('digikey-reference.png') });
  211 | 
  212 |   await library.getByRole('button', { name: 'Workbench parts', exact: true }).click();
  213 |   await search.fill('100nF 50V X7R C1608X7R1H104K080AA');
  214 |   const capacitor = library.getByRole('button', { name: /TDK C1608X7R1H104K080AA/ });
  215 |   await expect(capacitor).toHaveCount(1);
  216 |   await capacitor.click();
  217 |   await expect(page.getByRole('link', { name: /TDK C series.*datasheet/ })).toBeVisible();
  218 |   await search.fill('AC03000001509JAC00');
  219 |   await library.getByRole('button', { name: /Vishay AC03000001509JAC00/ }).click();
  220 |   await expect(page.getByRole('link', { name: /Vishay Draloric 28730.*datasheet/ })).toBeVisible();
  221 |   await expect(page.getByText('DC resistance', { exact: true }).first()).toBeVisible();
  222 |   await page.getByRole('button', { name: 'Build it for real' }).click();
  223 |   const dialog = page.getByRole('dialog', { name: 'Build package' });
  224 |   const [download] = await Promise.all([
  225 |     page.waitForEvent('download'), dialog.getByRole('button', { name: 'Download netlist' }).click(),
  226 |   ]);
  227 |   const path = info.outputPath('broad-catalog-netlist.json');
  228 |   await download.saveAs(path);
  229 |   const project = JSON.parse(await readFile(path, 'utf8')) as { components: Array<{ kind: string }> };
> 230 |   expect(project.components.map(({ kind }) => kind)).toEqual(['tdk_chip_c1608x7r1h104k080aa', 'vishay_axial_ac03000001509jac00']);
      |                                                      ^ Error: expect(received).toEqual(expected) // deep equality
  231 |   expect(errors).toEqual([]);
  232 | });
  233 | 
```