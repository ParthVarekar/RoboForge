# Aosong DHT11 V1.3

The [manufacturer's V1.3_20170331 manual](https://osepp.com/downloads/pdf/DHT11_ASAIRv1.3-2017331.pdf) was retrieved from the OSEPP mirror on 7 December 2026. SHA-256 `bd2b4989e0ffd00b599fbee1ce97eb204ec52ec844e85bc757f18b53d3b2200d` identifies the reviewed copy.

- The revision history on printed page 1 separates the chosen range and timing from earlier DHT11 documentation.
- Figure 1 on printed page 2 specifies a 12.50 × 16.00 × 6.00 mm case and 7.20 ± 0.50 mm leads. The adjacent lead pitch is 2.54 mm. Pin 1 is at the left when viewed from the grille.
- Printed pages 3 and 4 give VDD, DATA, NC and GND in order, supply voltage of 3.3–5.5 V, a 4.7 kΩ example for short leads, and more than two seconds between measurements. The tables list −20 to 60 °C and 5 to 95% RH. The document lists 0.06 mA standby and up to 1.0 mA while measuring. Datasheet accuracy conditions remain outside the model.
- The simulator implements the data-level library behavior and validation for its direct ESP32 wiring. The underlying pulse waveform, environmental response, calibration, sensor startup timing and supply noise remain outside the model. Mass, part price and supplier SKU have no verified source for this variant and stay unknown.
- The mesh uses repository geometry primitives and reviewer-observed package features. Grille and cavity details are simplified. The datasheet and its images are referenced and remain outside repository assets.

The first [targeted run](targeted-tests.log) failed three tests. It found a DHT11 GPIO field mismatch, a stale DHT22 assertion after wiring status gained type and readiness, and a QuickJS double-disposal on a synchronous result. The cumulative rerun is recorded under [phase 12](../../phase-12/resumed/).
