# 03 · Wiring

> Status 2026-12-02 (the wiring text is from 2026-11-24 and was not re-checked; the pin-capacity rules are from 2026-11-24 and tested; the female header socket ends are from 2026-12-02 and tested). Section numbers inside this file are the handover's own numbers (HANDOFF.md, section 18 has the map), so the cross-references in the other files still work.

How wires are laid, what each style does, and which pins take one jumper. The wire algorithms themselves (the deck
router, the hanging-rope solver and the pipeline) are in 09, sections 9.3 and 9.4.

## 4. Wiring Dressed Like a Hand-Wired Board (`wireDeckRouter.ts`, `wireRope.ts`, `wireGeometry.ts`)

![Close-Up of the rover's wiring](screenshots/2026-11-24/bench_rover_close.webp)

### 4.1 How a natural wire is laid
"Natural" wires (the default) are dressed flat on the deck, the way a tidy hand-wired board looks:
- **Lanes 2.54 mm apart.** The deck under the parts is a grid of lanes with the same pitch as header pins. `makeDeckGrid` finds the deck by itself (the rover's chassis plate, or the bench for parts laid out on it) and keeps every lane clear of the sides of parts and of the deck edge.
- **Straight runs, square corners, bundles.** `routeDeck` lays each wire's run along the chassis axes with rounded corners (A* search over lanes, with a cost for each corner and each crossing). Wires going the same way end up side by side as a bundle.
- **No wire ever passes through another.** A lane used along X can only be crossed along Z, never followed, and no wire turns where another lies. Where a wire crosses others it lifts over them; crossings close together merge into one lift, so a wire crossing a bundle lifts once instead of rippling. If no free lane is left, a wire lies on top of the bundle it follows rather than through it. Lanes also keep off the joints of other wires near the deck (capacitor legs, battery leads, hand-placed clips).
- **Neat ends.** Each end rises straight out of its socket, bends over and comes down beside the part onto its run. Pins in a row land on neighbouring lanes in the same order, so wires leave a header side by side. Wires sharing one pin sit one behind the other in the socket or on the pad, each bending over a little higher than the one in front, and any two ends whose paths would cross swap landings.
- **Short jumpers** between two pins of the same part are small square bridges over the header.
- **Last check.** After everything is laid, `separateWires` measures every pair of wires; where two still touch, the more level one is lifted over the other (or eased aside if both rise side by side). Socket ends never move. On the rover, room mapper, fault lab and quad presets no two wires touch.

### 4.2 Styles, tie points and speed
- **Natural** (default) is laid flat in lanes as above. **Tight** is a jumper pulled almost straight; **Arched** is a stiff formed jumper that holds an arch. Both hang as a light rope (`wireRope.ts`): fixed straight stubs at the sockets, gravity, length and bend limits, tethers that keep a long wire from stretching, collisions with the parts' own oriented boxes, and the wires already laid as obstacles. **Lay out again** changes their slack.
- **Route by hand:** click parts or the deck to place adhesive cable clips (`waypoints: Vec3[]`); the wire hangs through each clip.
- **ESC phase leads** are drawn as a loosely twisted three-wire loom (one turn every ~3 cm), and natural wires attached far above the deck (a quad's battery leads) hang the same way instead of diving down to it.
- Finished paths are cached and reused until a wire's ends, style or the parts around it change, so selecting a wire only redraws. Laying all 37 wires of the rover preset takes about 0.1 s on this machine; dragging a part uses one quick routing pass per frame and the full pass runs on drop.
- The inspector's cable length is an estimate from the straight distance between the ends; a dressed wire is longer.

### 4.3 DuPont sockets and solder joints
- **DuPont female housings** on header pins: a 2.5 x 2.5 x 14 mm black sleeve over the pin with the latch window and the crimp where the wire leaves.
- **Solder joints with heat-shrink** on component leads, solder tabs and pads, facing along the lead.
- **Male DuPont ends** in female header sockets (`contact: 'socket'`: the Arduino Uno R3, Leonardo and Mega, added
  2026-12-02): the black housing stands on the header top with the pin hidden in the socket. The wire leaves at the
  same height as from a female DuPont on a pin (`wireExit` in `viewport/wireGeometry.ts`).

## 11. Wiring rules

### 11.7 One jumper per header pin, solder splices (added 2026-11-24)
A 2.54 mm header pin takes one DuPont socket (and a female header socket takes one male jumper pin), so
`engine/pinCapacity.ts` gives header pins and sockets a capacity of 1 and soldered
points (`contact: 'lead'`: resistor / LED / capacitor leads, buck and FC pads, motor tabs, battery leads, splices) no
limit. The bench refuses to start or finish a wire on a full pin (`pinRefusal`, red tooltip line "Has its jumper", a
notice saying to use a splice); `App.handleConnectPins` checks again; `analyzeCircuit` reports `pin-overloaded-*` errors
for imported or older builds (`overloadedPins`). The new part `wire_splice` (Passives, one soldered pin `J`) joins several
wires. The presets were rewired to match: the rover feeds 3V3, GND, SDA and SCL to the MPU6050 and OLED through four
splices (`sp_3v3`, `sp_gnd`, `sp_sda`, `sp_scl`), the driver's VM/GND come through the bulk capacitor's leads, the ECHO
divider resistors are soldered together at the GPIO35 end, and the MPU's AD0 strap is gone (the GY-521 pulls AD0 low
itself). The Display Lab splits GPIO21/22 at two splices; the fault lab feeds the driver straight from the buck. Tests:
`engine/__tests__/pinCapacity.test.ts`. `scripts/checks/wire_overlap.cjs` ignores contact within 3.5 mm of a shared
soldered end.

