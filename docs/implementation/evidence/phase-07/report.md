# Phase 07 · Device behavior

Status **PARTIAL**. The existing TB6612FNG catalog kind now drives the TT motor model using direction pins, PWM and standby. Unit fixtures require the expected sign and duty and exercise missing enable, missing standby and a disconnected supply return. This model omits braking current, thermal behavior and load calibration.

Evidence [unit tests](../phase-12/recheck/test.log). The device-family expansion and browser interaction matrix remain open. [Toshiba TB6612FNG manufacturer record, accessed 7 December 2026](https://toshiba.semicon-storage.com/eu/semiconductor/product/general-purpose-logic-ics/detail.TB6612FNG.html)

The revision-specific DHT11 model now samples the bench environment, returns a cached sample during its minimum interval, and invalidates the reading when its power or data path fails. It is tested with missing return, no pull-up, an input-only GPIO and a data level above the configured ESP32 pin rating. Pulse-level protocol, calibration and transient response remain outside the model. [DHT11 source review](../phase-04/dht11/source-review.md), [resumed unit results](../phase-12/resumed/test.log).

The FS90R V1.0 model starts from a valid supply and shared return, maps pulses to signed unloaded RPM and rotates the shaft on the bench. The Murata passive sounder follows a timed sketch tone on a valid output with a controller ground return. Its steady-HIGH and expired-tone states are silent. These models omit loaded servo dynamics and the piezo drive and acoustic response. [Component source and limit review](../phase-04/component-batch/source-review.md), [latest unit results](../phase-04/component-batch/final-unit.log).
