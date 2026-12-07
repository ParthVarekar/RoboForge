# FS90R V1.0 and Murata passive piezo source review

Reviewed 7 December 2026 (IST). The source dimensions inform original procedural meshes. The repository contains no copied product imagery for these parts.

| Catalog ID | Adopted variant | Manufacturer reference reviewed |
| --- | --- | --- |
| `servo_fs90r` | FEETECH FS90R V1.0 | [V1.0 specification, §§3–6 and drawing](https://www.pololu.com/file/0J1867/FS90R.pdf). SHA-256 `4c77c42a709d23a3013e8bf3e1dc376325bc57598b26e03417f2a6ae3cd01ce1`. |
| `buzzer_passive` | Murata PKM13EPYH4000-A0 | [JGB40-1586A, pp. 1–2, 5](https://www.murata.com/products/productdata/8801054523422/SPEC-PKM13EPYH4000-A0.pdf?1517839212000=). The catalog links to the [manufacturer PDF mirrored by Promelec](https://cdn.promelec.ru/upload/datasheet/0/0/SPEC-PKM13EPYH4000-A0.pdf_1517839212000.pdf) while the primary site returns a maintenance page. SHA-256 `797017168f1b03ce53efcd35b38f3efb9e4840f3dbe1a8e6cc7206ac799a84d2`. |

## FS90R

The case is 22.5 × 12.1 mm and reaches 23.4 mm to the lid, 27.7 mm to the boss and 30.7 mm to the shaft tip. The mounting ears span 32.3 mm, with Ø2.2 mm holes at 27.7 mm centers. The manufacturer drawing specifies a Ø4.86 mm 21-tooth spline. The procedural model includes the exposed spline and an index mark for observing rotation. It simplifies the gear-cover contour, surface details and spline profile.

The bench lead uses the documented brown ground, red supply and orange signal order. The cable is drawn shortened, with a bench jumper adapter and its own connectable tips. The manufacturer lists a 250 ± 5 mm cable for this variant. The supplementary FEETECH leaflet confirms the conductor roles and shows both revisions. The catalog uses the V1.0 operating points from the two-page specification. [FEETECH connection and revision leaflet](https://www.mantech.co.za/Datasheets/Products/FS90R-FT-1R.pdf).

The model requires 4.8–6 V and a shared controller ground. It interpolates between the published unloaded endpoints of 80 rpm at 4.8 V and 100 rpm at 6 V, scaling speed up from a centered 90 µs deadband. Pulses below and above 1500 µs select clockwise and counter-clockwise motion respectively outside that deadband. The model clamps speed at the 700 and 2300 µs endpoints and omits mechanical load, stall response and trim variation. The budget uses the high-voltage stopped and stall figures of 6 and 800 mA. The datasheet lists nominal mass as 9 g.

## Murata passive piezo

The drawing specifies a 12.6 mm diameter, 6.9 mm shell, 0.9 mm standoff and two Ø0.5 mm leads spaced 5.0 mm apart. The model shows the full 22 mm leads below the standoffs. The shell edge radius and aperture dimensions are visual approximations from the drawing. The drawing has no lead numbering. DRIVE and RETURN name their roles in the single-ended bench model.

The catalog identifies the 4 kHz nominal sounder. Workbench audio follows the sketch tone and stops when the tone ends, the return opens or the controller loses power. A steady HIGH has no sustained output. The datasheet specifies test conditions, a maximum AC input and capacitance. Drive current depends on the circuit, so the peak-current field and affected runtime estimate are left unknown. The idle budget assumes no sustained drive. Measured sound pressure, impedance, drive current and frequency response are outside the model.

Murata's May 2025 product data sheet lists 799 mg and labels the part for discontinuation. Its detailed 2017 specification supplies the modeled standalone lead geometry. Both catalog entries leave price and current supplier coverage unknown. No physical hardware was used for acceptance. [Murata product data sheet](https://www.mouser.com/datasheet/3/76/1/PKM13EPYH4000-A0.pdf).
