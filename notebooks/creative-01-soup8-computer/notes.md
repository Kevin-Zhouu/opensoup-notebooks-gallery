# SOUP-8: A Real 8-Bit Breadboard Computer

This entire **SAP-1 style 8-bit CPU** runs natively inside OpenSoup's expression & state engine—no JavaScript, no custom renderer, just pure JSON primitives.

## What is actually executing?
- **16-Byte RAM (`0x00..0x0F`):** Holds real 8-bit instructions (`upper nibble = opcode`, `lower nibble = 4-bit address`) and live data bytes.
- **8-Bit Glowing Data Bus:** Every wire down the center spine lights gold when its bit is `1` (`mod(floor(bus / 2^k), 2)`).
- **8-Bit ALU & Flags:** Computes `A + B` and `A - B` modulo 256 while setting real **Carry (`CF`)** and **Zero (`ZF`)** flags for conditional jumps (`JC`, `JZ`).
- **True 3-Digit 7-Segment LEDs:** 21 individual LED segment bars decoded from `out_val` via authentic 7-segment truth tables.

## Try breaking & programming it
1. Click **Fibonacci → 233** and press **Play** (or scrub the timeline) to watch all 12 8-bit Fibonacci numbers light up on the red 7-segment display until `144 + 233 = 377` trips the **Carry Flag** and halts!
2. Switch to **Multiply X×Y** and drag the **RAM X** and **RAM Y** sliders—you are patching live RAM bytes `0x0C` and `0x0D` and re-executing the entire CPU in under 2ms.
