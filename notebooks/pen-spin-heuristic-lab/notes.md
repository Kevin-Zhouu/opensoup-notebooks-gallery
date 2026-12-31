# 3D Pen Spinning in 365 Bytes: Heuristic Learning vs. Neural Net

> *"The hand gets one look at the falling pen and picks a starting point in a loop of eight poses. The 365-byte policy includes all 176 joint targets. It passed 913 of 1,024 drops (89.2%)."*: Jiayi Weng (`@Trinkle23897`), *Beating Neural Nets with Code* (2026)

Instead of running a **1 MB reinforcement-learning neural network** every 20 ms, a coding agent wrote **4 lines of Python (365 bytes)** that glance at the falling pen **once**, compute a starting phase, and replay an 8-pose cyclic finger gait on the 22-joint **Unitree Dex5-S** hand with **zero neural networks**.

---

## 1. Play Live: Drop, Orbit & Disturb the 3D Hand

Drag directly on the white studio viewport to orbit the 3D Unitree Dex5-S hand, click the vermilion pen to nudge it, or drop a fresh random trial below:

```lab
{
  "mode": "penSpinLab",
  "title": "Live 3D Dex5-S Pen-Spinning Controls",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "heroExpr": "bridge:turnsText",
        "heroSubExpr": "bridge:rpmText",
        "captionExpr": "bridge:statusNote"
      }
    },
    {
      "type": "row",
      "gap": 8,
      "align": "center",
      "children": [
        {
          "type": "actions",
          "items": [
            { "label": "Drop Random Pen", "kind": "dispatch", "target": "dropRandomPen", "tone": "accent", "solid": true },
            { "label": "Nudge Pen", "kind": "dispatch", "target": "nudgePen" },
            { "label": "Heal All Fingers", "kind": "dispatch", "target": "healFingers", "tone": "accent", "when": "bridge:hasDisabledFingers" },
            { "label": "Open Hand Lab vs. NN →", "kind": "dispatch", "target": "openFrame", "payload": { "frame": "infer" } }
          ]
        }
      ]
    }
  ]
}
```

---

## 2. The Exact 4-Line Policy (`unitree/365b.py`)

Every drop gives the hand one noisy 6-number camera reading `eye = [px, py, pz, ux, uy, uz]` in the palm frame. Four readable lines turn that single reading into 60 seconds of continuous spinning:

```python
def play(eye):
    phase = (atan2(eye[4], eye[3]) * -15.28 - 139.94 * eye[2] + 18.3) % 48
    poses = [((ord(c) + 26) % 226 - 127) * 0.014 for c in TABLE]
    return [poses[int((phase + i) % 48 / 6)::8] for i in range(48)]
```

- **Line 2 (One-look phase lock)**: Combines the pen's yaw `atan2(eye[4], eye[3])` and drop height `eye[2]` to pick which of the 8 poses (`0..7`) meets the falling pen in phase.
- **Line 3 (176-byte pose table)**: Each of the 176 characters decodes linearly into one radian target (`8 poses × 22 joints = 176 numbers`).
- **Line 4 (50 Hz open-loop cycle)**: Holds each pose for 6 ticks (`120 ms`), completing a full 48-tick loop every `0.96 s` with zero vision feedback after release.

---

## 3. Evolve the Controller From Scratch (`v0 → v5`)

Press **`▶ Auto-evolve`** or drag the scrubber to watch the program climb from **0% (static grasp)** to **89.2% (`365b.py`)** and **90.1% (`365b-thick.py` on a 17.6 mm pen)** across 1,024 random drops:

```lab
{
  "mode": "penSpinLab",
  "title": "Code Evolution vs. Unitree 1 MB Neural Net",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "titleExpr": "bridge:genTitle",
        "captionExpr": "bridge:genFix",
        "metricsExpr": "bridge:evolveMetrics"
      }
    },
    {
      "type": "output",
      "output": {
        "label": "CONTROLLER VERSION (v0 → v5)",
        "expr": "bridge:activeGeneration",
        "kind": "timeline",
        "min": 0,
        "max": 5,
        "step": 1,
        "subtitleExpr": "bridge:genSubtitle",
        "onChangeDispatch": "setGeneration",
        "milestones": ["v0 · 0%", "v2 · 41.8%", "v4 · 89.2% (365 B)"]
      }
    },
    {
      "type": "row",
      "gap": 6,
      "align": "center",
      "children": [
        {
          "type": "actions",
          "items": [
            { "label": "▶ Auto-evolve", "activeLabel": "⏸ Pause", "activeExpr": "bridge:evolving", "kind": "dispatch", "target": "toggleEvolve", "tone": "accent", "solid": true },
            { "label": "Next v →", "kind": "dispatch", "target": "stepGen", "payload": { "delta": 1 } },
            { "label": "Reset v0", "kind": "dispatch", "target": "resetEvolve" }
          ]
        }
      ]
    }
  ]
}
```

> [!TIP] Two Linked Frames, One Shared 3D Hand Engine
> - **[Frame 1 · How It Learns](frame:evolve)** lets you orbit the 3D Dex5-S hand, drop random seeds (`845230–845237`), and watch the 4-line controller grow from `v0` (0%) to `v4`/`v5` (89.2% / 90.1%).
> - **[Frame 2 · Interactive Hand Lab](frame:infer)** lets you switch individual fingers (`Thumb`, `Index`, `Middle`, `Ring`, `Pinky`) off, inspect any pose `P0–P7`, and watch **Unitree's 1 MB neural net (6.9%)** face the exact same random drop directly below the 4-line code.

---

## 4. Break It & Compare Against Unitree's 1 MB Neural Net

```lab
{
  "mode": "penSpinLab",
  "title": "Interactive 3D Experiments",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "title": "1,024-Drop Free-Spin Benchmark",
        "metricsExpr": "bridge:compareMetrics"
      }
    },
    {
      "type": "cards",
      "items": [
        {
          "id": "nn-compare",
          "title": "Race 365 Bytes vs. Unitree 1 MB Neural Net",
          "subtitle": "Drop seed #845232 into both hands simultaneously on Frame 2: watch the demo-trained neural net fumble while the 8-pose gait catches and spins.",
          "badge": "▶ Race",
          "action": { "label": "▶ Race", "kind": "dispatch", "target": "runScenario", "payload": { "id": "nn-compare" } }
        },
        {
          "id": "kill-thumb",
          "title": "Disable the Opposing Thumb",
          "subtitle": "Switch off the brushed-silver 5-DOF thumb and watch why opposing pinch torque is essential to keep the pen centered.",
          "badge": "⚡ Kill Thumb",
          "activeExpr": "bridge:scenarioActive.killThumb",
          "action": { "label": "⚡ Kill Thumb", "kind": "dispatch", "target": "runScenario", "payload": { "id": "kill-thumb" } }
        },
        {
          "id": "thick-pen",
          "title": "Switch to the 10% Thicker Pen (17.6 mm)",
          "subtitle": "Activate unitree/365b-thick.py (tuned in 8 seconds of simulation) to spin a 17.6 mm pen at 90.1% success.",
          "badge": "▶ 17.6 mm",
          "activeExpr": "bridge:scenarioActive.thickPen",
          "action": { "label": "▶ 17.6 mm", "kind": "dispatch", "target": "runScenario", "payload": { "id": "thick-pen" } }
        },
        {
          "id": "evolve-watch",
          "title": "Watch 365 Bytes Beat 1 MB (v0 → v5)",
          "subtitle": "Step through each controller revision and watch drop seeds flip from DROP to PASS.",
          "badge": "▶ Evolve",
          "activeExpr": "bridge:scenarioActive.evolveWatch",
          "action": { "label": "▶ Evolve", "kind": "dispatch", "target": "runScenario", "payload": { "id": "evolve-watch" } }
        }
      ]
    }
  ]
}
```
