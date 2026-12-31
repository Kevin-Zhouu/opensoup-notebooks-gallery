# SOUP-SYNTH OP-8: 100% Canvas2D Modular Synthesizer

Every interactive widget on this synthesizer—the **8-band Harmonic EQ**, **13-key octave piano**, **8 sequencer pads**, and **3 rotary modulation knobs**—is rendered natively on Canvas2D using declarative Atomic Interactive Components (`ui:HarmonicBars`, `ui:RotaryKnob`, `custom:PianoWhiteKey`, `custom:PianoBlackKey`).

## Play the Hardware
- **Sculpt Harmonics Live:** Sweep your pointer across the purple **Harmonic EQ** bars—the green CRT oscilloscope synthesizes `Σ a_n sin(n·ωt)` at 60fps!
- **Play the Piano:** Press any white or black key directly on the Canvas2D keyboard to hold its pitch and snap the amber Lissajous knot to its frequency ratio.
- **Twist the Rotary Knobs:** Drag vertically on **Harmonics**, **FM Index**, and **XY Phase** (double-click any knob to reset!).
