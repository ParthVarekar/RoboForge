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
        - generic [ref=e19]: RoboForge Studio
        - generic [ref=e20]: Trial
      - button "Undo (Ctrl+Z)" [ref=e21] [cursor=pointer]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e25]
      - combobox "Starter Preset" [ref=e29]:
        - option "RoboForge 2WD Rover (Wired)"
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
        - option "Blank Workbench" [selected]
      - group "Workspace mode" [ref=e30]:
        - button "Bench" [pressed] [ref=e31] [cursor=pointer]
        - button "Arena" [ref=e36] [cursor=pointer]
    - group "Simulation controls" [ref=e40]:
      - button "Run" [ref=e41] [cursor=pointer]
      - button "E-STOP" [ref=e44] [cursor=pointer]
    - generic [ref=e49]:
      - 'button "Guard: ON" [ref=e50] [cursor=pointer]'
      - button "Build it for real" [ref=e55] [cursor=pointer]
      - button "Projects" [ref=e58] [cursor=pointer]
      - generic [ref=e59] [cursor=pointer]:
        - text: Import
        - button "Import" [ref=e64]
      - button "Toggle Light or Dark Theme" [ref=e65] [cursor=pointer]
  - main [ref=e68]:
    - complementary "Parts library" [ref=e69]:
      - group "Parts library panels" [ref=e70]:
        - button "Parts" [pressed] [ref=e71] [cursor=pointer]
        - button "Shapes" [ref=e72] [cursor=pointer]
        - button "Tasks 3/8" [ref=e73] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e74]: 3/8
      - generic [ref=e75]:
        - generic [ref=e76]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e77]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
          - text: AC03000001509JAC00
        - group "Catalog view" [ref=e78]:
          - button "Workbench parts" [pressed] [ref=e79] [cursor=pointer]
          - button "References" [ref=e80] [cursor=pointer]
        - generic [ref=e81]:
          - button "All 2888" [ref=e82] [cursor=pointer]
          - button "Controllers" [ref=e83] [cursor=pointer]
          - button "Drivers" [ref=e84] [cursor=pointer]
          - button "Sensors" [ref=e85] [cursor=pointer]
          - button "Displays" [ref=e86] [cursor=pointer]
          - button "Input" [ref=e87] [cursor=pointer]
          - button "Communication" [ref=e88] [cursor=pointer]
          - button "Actuators" [ref=e89] [cursor=pointer]
          - button "Power" [ref=e90] [cursor=pointer]
          - button "Passives" [ref=e91] [cursor=pointer]
          - button "Drone / Frame" [ref=e92] [cursor=pointer]
        - generic [ref=e93]:
          - checkbox "Modeled behavior only" [ref=e94]
          - text: Modeled behavior only
        - generic [ref=e95]:
          - button "Previous" [disabled] [ref=e96]
          - status [ref=e97]: 1–1 of 1
          - button "Next" [disabled] [ref=e98]
        - button "Vishay AC03000001509JAC00 · 15 Ω Vishay AC03000001509JAC00 · 15 Ω Axial cemented wirewound resistor, ±5%, 2.5 W at 70 °C. Straight leads. DC resistance Price unknown · 0.75 g" [ref=e99] [cursor=pointer]:
          - img "Vishay AC03000001509JAC00 · 15 Ω" [ref=e101]
          - generic [ref=e102]: Vishay AC03000001509JAC00 · 15 Ω
          - generic [ref=e107]: Axial cemented wirewound resistor, ±5%, 2.5 W at 70 °C. Straight leads.
          - generic [ref=e108]:
            - generic "The DC solver uses the nominal resistance. Tolerance, temperature drift, parasitics and thermal limits are outside the model." [ref=e109]: DC resistance
            - generic [ref=e110]: Price unknown · 0.75 g
    - generic [ref=e111]:
      - toolbar "CAD Workbench Tools" [ref=e112]:
        - button "Box" [ref=e113] [cursor=pointer]
        - button "Cylinder" [ref=e119] [cursor=pointer]
        - button "Standoff" [ref=e124] [cursor=pointer]
        - button "CF Plate" [ref=e128] [cursor=pointer]
        - button "Select" [ref=e135] [cursor=pointer]
        - button "Wire" [ref=e139] [cursor=pointer]
        - button "Move" [ref=e147] [cursor=pointer]
        - button "Lift" [ref=e156] [cursor=pointer]
        - button "Turn" [ref=e163] [cursor=pointer]
        - button "+15°" [ref=e169] [cursor=pointer]
        - button "Copy" [ref=e174] [cursor=pointer]
        - button "Delete" [ref=e179] [cursor=pointer]
        - button "Measure" [ref=e188] [cursor=pointer]
        - button "CoM" [ref=e196] [cursor=pointer]
      - generic [ref=e204]:
        - button "Browser 4 items" [ref=e209] [cursor=pointer]:
          - strong [ref=e216]: Browser
          - generic [ref=e217]: 4 items
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e221] [cursor=pointer]:
          - img [ref=e222]: XYZ
        - generic [ref=e229]:
          - button "Iso" [ref=e230] [cursor=pointer]
          - button "Top" [ref=e231] [cursor=pointer]
          - button "Front" [ref=e232] [cursor=pointer]
          - button "Right" [ref=e233] [cursor=pointer]
          - button "Fit" [ref=e234] [cursor=pointer]
          - button "Mat" [ref=e235] [cursor=pointer]
          - button "Zoom out" [ref=e236] [cursor=pointer]
          - button "Zoom in" [ref=e239] [cursor=pointer]
    - region "Project tools" [ref=e243]:
      - separator "Resize the side panel" [ref=e244]
      - group "Project panels" [ref=e245]:
        - button "Inspect" [pressed] [ref=e246] [cursor=pointer]
        - button "Design" [ref=e249] [cursor=pointer]
        - button "Code" [ref=e256] [cursor=pointer]
        - button "Serial" [ref=e261] [cursor=pointer]
        - button "Scope" [ref=e265] [cursor=pointer]
        - button "Map" [ref=e268] [cursor=pointer]
        - button "Twin" [ref=e273] [cursor=pointer]
        - button "Nets" [ref=e284] [cursor=pointer]
      - generic [ref=e285]:
        - group [ref=e286]:
          - generic "Wire by pin" [ref=e287]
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
        - generic [ref=e288]:
          - generic [ref=e289]:
            - strong [ref=e290]: AC03 15 Ω Resistor 1
            - generic [ref=e291]: 0.75 g
          - link "Vishay Draloric 28730 · 2024-12-05 datasheet" [ref=e292] [cursor=pointer]:
            - /url: https://www.vishay.com/docs/28730/ac_ac-at_ac-ni.pdf
          - textbox "Component Label" [ref=e293]: AC03 15 Ω Resistor 1
          - generic [ref=e294]:
            - text: Resistance (Ω)
            - spinbutton "Resistance (Ω)" [ref=e295]: "15"
          - generic [ref=e296]:
            - generic [ref=e297]:
              - text: X (mm)
              - spinbutton "X (mm)" [ref=e298]: "25"
            - generic [ref=e299]:
              - text: Lift Z (mm)
              - spinbutton "Lift Z (mm)" [ref=e300]: "5"
            - generic [ref=e301]:
              - text: Y (mm)
              - spinbutton "Y (mm)" [ref=e302]: "5"
          - generic [ref=e303]:
            - button "+15°" [ref=e304] [cursor=pointer]
            - button "Duplicate" [ref=e308] [cursor=pointer]
            - button "Delete" [ref=e312] [cursor=pointer]
          - generic [ref=e319]:
            - generic [ref=e320]: PINOUT & LIVE NET VOLTAGES
            - generic [ref=e321]:
              - generic [ref=e322]:
                - generic [ref=e323]: Terminal A
                - generic [ref=e324]: Open
              - generic [ref=e325]:
                - generic [ref=e326]: Terminal B
                - generic [ref=e327]: Open
        - generic [ref=e328]:
          - button "Circuit checks All clear" [ref=e329] [cursor=pointer]:
            - generic [ref=e330]: Circuit checks
            - generic [ref=e333]: All clear
          - generic [ref=e334]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e340]:
    - generic [ref=e341]:
      - generic [ref=e342]:
        - text: Units
        - strong [ref=e343]: mm
      - generic [ref=e344]:
        - text: Snap
        - strong [ref=e345]: "1"
      - generic [ref=e346]:
        - text: Turn
        - strong [ref=e347]: 15°
      - generic [ref=e348]: X 0.0 · Y 0.0
      - generic [ref=e349]:
        - text: Parts
        - strong [ref=e350]: "4"
      - generic [ref=e351]: AC03 15 Ω Resistor 1 selected
    - generic [ref=e352]:
      - generic [ref=e353]:
        - text: Known mass
        - strong [ref=e354]: 108 g
      - generic [ref=e355]:
        - text: Known cost est.
        - strong [ref=e356]: ₹1,680
      - generic [ref=e357]: No problems
  - dialog "Build package" [ref=e361]:
    - generic [ref=e362]:
      - generic [ref=e363]: Build package
      - button "Close" [ref=e364] [cursor=pointer]
    - generic [ref=e368]:
      - button "Download BOM CSV" [ref=e369] [cursor=pointer]
      - button "Download netlist" [active] [ref=e370] [cursor=pointer]
      - button "Download sketch" [ref=e371] [cursor=pointer]
    - generic [ref=e372]:
      - button "BOM & Wire Cut-List" [ref=e373] [cursor=pointer]
      - button "RoboForge Bridge Spec" [ref=e374] [cursor=pointer]
      - button "Project JSON" [ref=e375] [cursor=pointer]
    - generic [ref=e376]:
      - generic [ref=e377]:
        - generic [ref=e378]:
          - generic [ref=e379]: Known Mass
          - generic [ref=e380]: 108 g
        - generic [ref=e381]:
          - generic [ref=e382]: Known Parts Cost Est.
          - generic [ref=e383]: ₹1,680
        - generic [ref=e384]:
          - generic [ref=e385]: Total Wire Cut
          - generic [ref=e386]: 0.00 m
        - generic [ref=e387]:
          - generic [ref=e388]: Est. Runtime
          - generic [ref=e389]: Load unknown
      - generic [ref=e390]: 1. Bill of Materials (4 items)
      - table [ref=e391]:
        - rowgroup [ref=e392]:
          - row [ref=e393]:
            - columnheader "Part" [ref=e394]
            - columnheader "Qty" [ref=e395]
            - columnheader "Mass" [ref=e396]
            - columnheader "Est. Unit" [ref=e397]
            - columnheader "Subtotal" [ref=e398]
        - rowgroup [ref=e399]:
          - row [ref=e400]:
            - cell "ESP32 DevKit V1" [ref=e401]
            - cell "1" [ref=e402]
            - cell "12 g" [ref=e403]
            - cell "₹672" [ref=e404]
            - cell "₹672" [ref=e405]
          - row [ref=e406]:
            - cell "2S Li-Ion Pack (7.4V 2200mAh)" [ref=e407]
            - cell "1" [ref=e408]
            - cell "95 g" [ref=e409]
            - cell "₹1,008" [ref=e410]
            - cell "₹1,008" [ref=e411]
          - row [ref=e412]:
            - cell [ref=e413]:
              - text: TDK C1608X7R1H104K080AA · 0603 100 nF MLCC
              - link "C series · 2018-10-10 datasheet" [ref=e415] [cursor=pointer]:
                - /url: https://media.digikey.com/pdf/Data%20Sheets/TDK%20PDFs/C_Series_Rev2018.pdf
            - cell "1" [ref=e416]
            - cell "Unknown" [ref=e417]
            - cell "Unknown" [ref=e418]
            - cell "Unknown" [ref=e419]
          - row [ref=e420]:
            - cell [ref=e421]:
              - text: Vishay AC03000001509JAC00 · 15 Ω
              - link "28730 · 2024-12-05 datasheet" [ref=e423] [cursor=pointer]:
                - /url: https://www.vishay.com/docs/28730/ac_ac-at_ac-ni.pdf
            - cell "1" [ref=e424]
            - cell "0.75 g" [ref=e425]
            - cell "Unknown" [ref=e426]
            - cell "Unknown" [ref=e427]
      - generic [ref=e428]: 2. Wire Harness Cut-List (0 cables, includes +30 mm strip slack)
      - table [ref=e429]:
        - rowgroup [ref=e430]:
          - row [ref=e431]:
            - columnheader "Color" [ref=e432]
            - columnheader "From Pin" [ref=e433]
            - columnheader "To Pin" [ref=e434]
            - columnheader "Routed" [ref=e435]
            - columnheader "Cut Length" [ref=e436]
        - rowgroup
      - generic [ref=e437]: All masses, prices, wire lengths, and runtimes are datasheet estimates from the simulated bench. Verify continuity and polarity on physical hardware before applying battery power.
    - button "View RoboForge Bridge JSON →" [ref=e439] [cursor=pointer]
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
> 230 |   expect(project.components.map(({ kind }) => kind)).toEqual(['esp32_devkit', 'battery_2s', 'tdk_chip_c1608x7r1h104k080aa', 'vishay_axial_ac03000001509jac00']);
      |                                                      ^ Error: expect(received).toEqual(expected) // deep equality
  231 |   expect(errors).toEqual([]);
  232 | });
  233 | 
```