# ENIGMA M3: Authentic WWII 3-Rotor Cipher Machine

Built with **custom declarative Canvas2D Atomic Interactive Components** (`custom:BrassRotorThumbwheel` and `custom:EnigmaLampKey`) using the **exact historical Wehrmacht Enigma I/M3 wirings** (Rotors **I, II, III** + Reflector **UKW-B**).

## Interact Directly With the Machine
- **Click Any of the 26 QWERTZU Lamps:** Tap letters right on the glowing Lampboard (or type in the **`MSG:`** input box) to encrypt your own custom message live!
- **Spin the Brass Rotor Thumbwheels:** Drag vertically on **Rotor I / II / III** (or click `▲ / ▼`) to set any of the `17,576` daily keys; double-click any wheel to snap back to `A`.
- **Self-Inverse Decryption:** Click **Decrypt "THCSBKLW" → OPENSOUP** to watch UKW-B symmetry recover `OPENSOUP` letter-for-letter!
- **Fatal Cryptanalytic Flaw (Verified Engine Invariant):** No letter can ever encrypt to itself (`out_idx != in_idx`).
