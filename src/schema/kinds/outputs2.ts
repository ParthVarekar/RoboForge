/**
 * Lane B of the parts expansion, second half: the wiring-only parts from the bottom of lane B's list, built by lane A
 * so lane B (`./outputs.ts`, Om) can keep the simulated parts at the top (owner's split, 2026-12-05). Kept in its own
 * files so the two never edit the same lines. Spread into `ComponentKindSchema` beside the four lane lists.
 */
export const OUTPUT2_KINDS = ['vibration_motor', 'dfplayer_mini', 'ssr_g3mb', 'nokia_5110', 'solenoid_5v', 'bts7960', 'cytron_mdd10a', 'esc_30a_single', 'cooling_fan_5v', 'water_pump_5v', 'servo_ds3218', 'speaker_pam8403', 'max7219_4in1', 'tft_gc9a01_round', 'epaper_29'] as const;

export type Output2Kind = (typeof OUTPUT2_KINDS)[number];
