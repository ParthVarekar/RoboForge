# Phase 06 · Board and sketch interfaces

Status **PARTIAL**. The virtual ESP32 models nominal ADC1 voltage sampling, clipping and adjustable result resolution on the exposed supported pins. Unsupported board combinations are explained before running a sketch. The internal runtime executes the translated subset in WASM.

Unit fixtures exercise quantization, clipping, unsupported pins and an unavailable modeled DC value. CPU emulators, production firmware import, additional board profiles and most new communication protocols remain open. The ADC is an idealized nominal estimate.

Evidence [unit tests](../phase-12/recheck/test.log). [Arduino-ESP32 ADC documentation, accessed 7 December 2026](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html)
