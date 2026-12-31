# Heuristic Learning Lab: Beating a CNN with 14 Lines of Code

> *"No neural nets. No gradient descent. Just code. My bet is that the first AGI will be a neural net: and it'll write the first one that isn't."*: Jiayi Weng (`@Trinkle23897`), *Beating Neural Nets with Code* (2026)

Instead of nudging **1,210 opaque floating-point weights** backward for 160 Adam epochs, **Heuristic Learning** optimizes in **discrete code space**: a programmer or coding agent inspects real failures, writes explicit geometric/spectral rules, and solves a single closed-form linear equation: **zero backpropagation, zero vanishing gradients, 100% readable logic**.

---

## 1. Play Live: Draw a Digit & Watch the 14-Line X-Ray

Draw on the `16×16` pad below (or on the big canvas pad to the left). Try drawing an `8` and erasing **just one pixel** from its top loop: watch the amber cavity flood-escape in real time!

```lab
{
  "mode": "heuristicLab",
  "title": "Draw & Inspect 14-Line Heuristic",
  "sections": [
    {
      "type": "row",
      "gap": 14,
      "align": "stretch",
      "children": [
        {
          "type": "input",
          "input": {
            "param": "pixels",
            "kind": "pixel-grid",
            "gridSize": 16,
            "toolbar": true,
            "brushRadius": 1.2,
            "bridgeExpr": "bridge:pixels",
            "dispatch": "paintPixel",
            "onEndDispatch": "paintEnd",
            "clearDispatch": "clearPad"
          }
        },
        {
          "type": "col",
          "flex": 1,
          "minWidth": 185,
          "justify": "between",
          "gap": 8,
          "children": [
            {
              "type": "status",
              "status": {
                "variant": "hero",
                "heroExpr": "bridge:predictedDigit",
                "heroSubExpr": "bridge:confidencePct",
                "captionExpr": "bridge:sourceCaption"
              }
            },
            {
              "type": "output",
              "output": {
                "label": "",
                "expr": "bridge:top4Probs",
                "kind": "bar-list",
                "style": "monochrome",
                "maxItems": 4,
                "pct": true,
                "decimals": 1
              }
            },
            {
              "type": "text",
              "expr": "bridge:evidenceSummary",
              "muted": true
            },
            {
              "type": "actions",
              "items": [
                { "label": "Heal Ablated Rules", "kind": "dispatch", "target": "healRules", "tone": "accent", "when": "bridge:hasAblations" },
                { "label": "Open Feature Playground →", "kind": "dispatch", "target": "openFrame", "payload": { "frame": "infer" } }
              ]
            }
          ]
        }
      ]
    },
    {
      "type": "input",
      "input": {
        "param": "digit",
        "kind": "choice",
        "style": "grid",
        "divider": true,
        "bridgeExpr": "bridge:predictedDigit",
        "dispatch": "loadPreset",
        "choiceOptions": [
          { "value": 0, "label": "0", "tone": "accent" },
          { "value": 1, "label": "1", "tone": "accent" },
          { "value": 2, "label": "2", "tone": "accent" },
          { "value": 3, "label": "3", "tone": "accent" },
          { "value": 4, "label": "4", "tone": "accent" },
          { "value": 5, "label": "5", "tone": "accent" },
          { "value": 6, "label": "6", "tone": "accent" },
          { "value": 7, "label": "7", "tone": "accent" },
          { "value": 8, "label": "8", "tone": "accent" },
          { "value": 9, "label": "9", "tone": "accent" }
        ]
      }
    }
  ]
}
```

---

## 2. How 14 Lines Replace a 28,872-Link CNN

Every stage of a Convolutional Neural Network exists to slowly rediscover basic math from random noise. Click any block below to focus its live visual X-ray on the canvas:

```diagram
title: 14-Line Heuristic Pipeline (Zero Backprop)
direction: down
pinned: false
nodes:
  - id: pad   | 16×16 Pixel Pad          | sub: Raw brushstrokes               | tone: muted | focus: stage:input
  - id: topo  | L03–04: Flood-Fill Holes | sub: Replaces Conv2 loop detectors  | tone: amber | focus: stage:topology
  - id: hog   | L05–07: 4×4 Edge Compass | sub: Replaces Conv1 (160 epochs!)   | tone: pine  | focus: stage:hog
  - id: spec  | L08–09: 5×5 Spectral DCT | sub: Global shape waves (Cranmer)   | tone: muted | focus: stage:spectral
  - id: norm  | L10–11: Fisher √-Norm    | sub: Replaces ReLU + BatchNorm      | tone: muted | focus: stage:code
  - id: ridge | L12–14: 1-Shot Ridge ±1px| sub: Exact linear solve + shift vote| tone: pine  | focus: stage:output
edges:
  - pad -> topo -> hog -> spec -> norm -> ridge
```

---

## 3. Evolve the Code From Scratch (0 Backprop, 0% Forgetting)

Press **`▶ Evolve Code`** (or drag the Generation Scrubber) to watch the codebase grow from **Gen 0 (2 lines · ~36%)** to **Gen 5 (14 lines · 97.5%)**: overtaking the pretrained **94.8% CNN** in just 5 discrete code patches!

```lab
{
  "mode": "heuristicLab",
  "title": "Discrete Code Evolution Timeline",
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
        "label": "CODE GENERATION SCRUBBER (G0 → G5)",
        "expr": "bridge:activeGeneration",
        "kind": "timeline",
        "min": 0,
        "max": 5,
        "step": 1,
        "subtitleExpr": "bridge:genSubtitle",
        "onChangeDispatch": "setGeneration",
        "milestones": ["G0 · 2L (36%)", "G2 · +HOG (96%)", "G5 · 14L (97.5%)"]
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
            { "label": "▶ Evolve Code", "activeLabel": "⏸ Pause", "activeExpr": "bridge:evolving", "kind": "dispatch", "target": "toggleEvolve", "tone": "accent", "solid": true },
            { "label": "Next Gen →", "kind": "dispatch", "target": "stepGen", "payload": { "delta": 1 } },
            { "label": "Reset G0", "kind": "dispatch", "target": "resetEvolve" }
          ]
        }
      ]
    }
  ]
}
```

> [!TIP] Three Linked Frames, One Shared Live Engine
> - **[Frame 1 · Live Code & X-Ray](frame:infer)** lets you draw digits, inspect holes & orientation compasses, and click any code line to ablate it.
> - **[Frame 2 · Evolve & Train](frame:evolve)** lets you step through discrete code patches (`G0 → G5`), inspect real MNIST Failure Replays, and **teach custom drawings in ~4 ms** via rank-1 Gram-matrix Ridge updates with **0% catastrophic forgetting**.
> - **[Frame 3 · vs. Trained CNN](frame:compare)** runs the **real pretrained `SoupConv-Live` CNN** (`/models/cnn-mnist-v1.osdp`) side-by-side on the exact same pixels!

---

## 4. Break It & Race the Pretrained CNN

Click any experiment below to test where Heuristic Learning shines: and where neural nets still fight back:

```lab
{
  "mode": "heuristicLab",
  "title": "Interactive Experiments & CNN Showdown",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "title": "Real 400-Digit Held-Out MNIST Scoreboard",
        "metricsExpr": "bridge:compareMetrics"
      }
    },
    {
      "type": "cards",
      "items": [
        {
          "id": "evolve-watch",
          "title": "Watch 14 Lines Overtake a CNN (G0 → G5)",
          "subtitle": "Start at 2-line Gen 0 (~36%) and watch each code diff cure real failure replays up to 97.5%.",
          "badge": "▶ Evolve",
          "activeBadge": "⏸ Pause",
          "activeExpr": "bridge:scenarioActive.evolveWatch",
          "action": { "label": "▶ Evolve", "kind": "dispatch", "target": "runScenario", "payload": { "id": "evolve-watch" } }
        },
        {
          "id": "ablate-hog",
          "title": "Ablate the Edge Compass (Kill HOG)",
          "subtitle": "Turn off lines 5–7 (the 3-line Conv1 replacement) and watch confidence & accuracy collapse.",
          "badge": "▶ Ablate",
          "activeBadge": "Restore HOG",
          "activeExpr": "bridge:scenarioActive.ablateHog",
          "action": { "label": "▶ Ablate", "kind": "dispatch", "target": "runScenario", "payload": { "id": "ablate-hog" } }
        },
        {
          "id": "holes-break",
          "title": "Topology-Only Mode (Loops Alone!)",
          "subtitle": "Keep only flood-fill holes & ink mass on an 8: then erase 1 pixel of the loop wall on the pad!",
          "badge": "▶ Try X-Ray",
          "activeExpr": "bridge:scenarioActive.holesBreak",
          "action": { "label": "▶ Try X-Ray", "kind": "dispatch", "target": "runScenario", "payload": { "id": "holes-break" } }
        },
        {
          "id": "teach-zero-forget",
          "title": "Teach Custom Handwriting (4 ms · 0% Forgetting)",
          "subtitle": "Open Teach Drawing on Frame 2, draw an unusual 4, and click + Patch & Refit via rank-1 Ridge.",
          "badge": "▶ Teach",
          "activeExpr": "bridge:scenarioActive.teachZeroForget",
          "action": { "label": "▶ Teach", "kind": "dispatch", "target": "runScenario", "payload": { "id": "teach-zero-forget" } }
        },
        {
          "id": "disagreement-hunt",
          "title": "⚡ Real MNIST Disagreement Finder (HL vs. CNN)",
          "subtitle": "Jump directly to real validation digits where the 14-line Heuristic and Trained CNN disagree!",
          "badge": "⚡ Next Case",
          "activeExpr": "bridge:scenarioActive.disagreementHunt",
          "action": { "label": "⚡ Next Case", "kind": "dispatch", "target": "runScenario", "payload": { "id": "disagreement-hunt" } }
        },
        {
          "id": "shift-stress",
          "title": "Stress Test: Shift +2px Off-Center",
          "subtitle": "Slide a digit 2 pixels off-center and watch Shift Consensus race CNN MaxPooling live.",
          "badge": "▶ Shift",
          "activeBadge": "Reset Clean",
          "activeExpr": "bridge:scenarioActive.shiftStress",
          "action": { "label": "▶ Shift", "kind": "dispatch", "target": "runScenario", "payload": { "id": "shift-stress" } }
        },
        {
          "id": "noise-stress",
          "title": "Stress Test: Inject Pixel Noise",
          "subtitle": "Add pixel static to see how crisp gradient heuristics vs. smooth learned CNN kernels handle noise.",
          "badge": "▶ Add Noise",
          "activeBadge": "Reset Clean",
          "activeExpr": "bridge:scenarioActive.noiseStress",
          "action": { "label": "▶ Add Noise", "kind": "dispatch", "target": "runScenario", "payload": { "id": "noise-stress" } }
        }
      ]
    }
  ]
}
```

---

## 5. First Principles: Why One Equation Replaces 160 Epochs

Once explicit code maps an image $X \in \mathbb{R}^{16 \times 16}$ into a power-normalized geometric/spectral descriptor $\phi(X) \in \mathbb{R}^{277}$ using **Fisher signed square-root normalization**:

$$\phi(X) = \frac{\operatorname{sign}(f(X))\sqrt{|f(X)|}}{\|\operatorname{sign}(f(X))\sqrt{|f(X)|}\|_2}$$

the digit classes become almost linearly separable! So instead of rolling slowly down a 1,210-dimensional non-convex loss valley via Adam backpropagation, we solve for the **globally optimal** classifier weights $W^*$ in **one closed-form Cholesky linear solve**:

$$W^* = \left(\Phi^\top \Phi + \lambda I\right)^{-1} \Phi^\top Y$$

- **Why continual patching never forgets:** Adding your custom drawn digit $(x_{\text{new}}, y^*)$ simply updates the Gram matrix $A \leftarrow A + w\,\phi\phi^\top$ and target projection $B \leftarrow B + w\,\phi y^{*\top}$ in **~4 ms** while keeping all 3,500 historical MNIST digits intact in $A$.
- **Why this matters (Jiayi Weng's thesis):** Historically, hand-crafted heuristics hit a human engineering ceiling: writing and maintaining rules for ImageNet or robotics took years. Modern coding agents shatter that ceiling: they read failure logs, invent classical/mathematical pipelines (Fisher vectors, DCT harmonics, HOG compasses, ridge solvers, multi-shift consensus), and guard every improvement with regression suites: leaving behind tiny, fast, inspectable code that needs **no neural network at runtime**.
