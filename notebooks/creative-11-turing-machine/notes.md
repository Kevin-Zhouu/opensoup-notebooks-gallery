# UNIVERSAL TURING MACHINE: 5-Tuple Tape Computer

A real universal Turing Machine executing authentic **5-tuple transition tables** `δ(state, read) → (write, L/R, next)` over a mechanical tape with a gliding Read/Write Head.

## 4 Classic Computability Programs
1. **3-State Busy Beaver (`BB-3`):** Starting from an all-zero blank tape, Tibor Rado's 1962 champion executes **13 shifts**, writes **6 ones** (proven to be the maximum possible for any 3-state halting machine!), and halts.
2. **Binary Incrementer (`N + 1`):** Slide **Tape N** from `1` to `31` (try `15 = 01111₂ → 16 = 10000₂`) to watch binary carry propagation on a 1D tape!
3. **Palindrome Recognizer:** Toggle **Palindrome Valid** between `10101` (**ACCEPT**) and `10110` (**REJECT**) to watch two-ended tape matching.
4. **Unary Adder (`A + 3`):** Bridges two unary blocks and trims one edge.
