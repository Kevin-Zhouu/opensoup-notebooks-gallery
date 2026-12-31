# Inside a Living CNN: Neural Links & 3D Gradient Descent

All **2,084 live neurons**, **28,872 real neural links**, and **1,210 Float32 parameters** of a real 2-layer Convolutional Neural Network running and training live in your browser on OpenSoup's generic declarative `spec.tensorGraph` with zero model-specific TypeScript.

## 1. Try Inference: Draw Any Digit

Draw directly on the `16×16` pixel pad below (or on the large Canvas pad to the left). Your brushstrokes propagate live through every layer on the canvas and illuminate the active neural path in green.

```lab
{
  "mode": "tensorGraph",
  "title": "Draw & Classify (Live Inference)",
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
              "type": "row",
              "gap": 6,
              "align": "center",
              "children": [
                {
                  "type": "actions",
                  "items": [
                    { "label": "▶ Trace Flow", "kind": "dispatch", "target": "traceFlow", "tone": "accent" },
                    { "label": "Use Pretrained", "kind": "dispatch", "target": "setSource", "payload": { "source": "pretrained" }, "when": "bridge:canUsePretrained" }
                  ]
                },
                { "type": "text", "text": "Draw or pick 0-9", "muted": true, "when": "!bridge:canUsePretrained" }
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
        "dispatch": "loadPresetSample",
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

## 2. How the Network Connects (Architecture Map)

Click any layer below to zoom directly into its live feature maps, `3×3` convolution kernels, and exact synaptic links on the canvas:

```diagram
title: SoupConv-Live · 2-Layer CNN Connectome
direction: down
pinned: false
nodes:
  - id: pad    | 16×16 Pixel Pad      | sub: 256 pixels → right-edge bus  | tone: muted | focus: stage:input  | match: stage:input
  - id: conv1  | Conv1 (6 × 3×3)      | sub: 6 edge maps · 10,584 links   | tone: muted | focus: stage:conv1  | match: stage:conv1
  - id: pool1  | MaxPool1 (2×2)       | sub: 7×7 strongest winners        | tone: muted | focus: stage:pool1  | match: stage:pool1
  - id: conv2  | Conv2 (12 × 3×3×6)   | sub: 12 shape maps · 16,200 links | tone: muted | focus: stage:conv2  | match: stage:conv2
  - id: pool2  | MaxPool2 → 48 Nodes  | sub: 48 aligned concept neurons   | tone: muted | focus: stage:pool2  | match: stage:pool2
  - id: out    | Softmax 0-9 & Result | sub: 480 dense votes → winner     | tone: pine  | focus: stage:output | match: stage:output, stage:fc
edges:
  - pad -> conv1 -> pool1 -> conv2 -> pool2 -> out
  - out -.-> conv1 [label="Backprop ∂L/∂w", style=tied]
```

> [!TIP] Two Linked Frames, One Shared Brain
> - **[Frame 1 · Inference](frame:inference)** opens on **pretrained MNIST weights** (`97.5%` val) so you can draw and trace active neural paths right away.
> - **[Frame 2 · Training](frame:training)** starts **untrained at Step 0 (random noise, Loss ≈ 2.30)** in the exact same spatial layout. The moment you train, step, or drag the 3D ball, your newly learned weights sync live straight into Frame 1.

---

## 3. Train From Scratch & Scrub Through Time

Press **`▶ Train`** to watch random static filters self-organize into edge detectors while loss drops from `2.30` to `< 0.15`. Drag the **Training Timeline** anytime to travel backward to Step 0 noise and forward to convergence.

```lab
{
  "mode": "tensorGraph",
  "title": "Live Training Timeline & Gradient Descent",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "titleExpr": "bridge:stepLabel",
        "badgeExpr": "bridge:stageName",
        "badgeActiveExpr": "bridge:stageActive",
        "metricsExpr": "bridge:trainMetrics"
      }
    },
    {
      "type": "output",
      "output": {
        "label": "TRAINING TIMELINE",
        "expr": "bridge:activeCheckpointIdx",
        "kind": "timeline",
        "min": 0,
        "maxExpr": "bridge:checkpointsMaxIdx",
        "step": 1,
        "subtitleExpr": "bridge:timelineSubtitle",
        "onChangeDispatch": "restoreCheckpoint",
        "milestones": ["Step 0 · Noise", "Edges Emerge", "bridge:timelineEndLabel"]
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
            { "label": "▶ Train", "activeLabel": "⏸ Pause", "activeExpr": "bridge:training", "kind": "dispatch", "target": "toggleTrain", "tone": "accent", "solid": true }
          ]
        },
        {
          "type": "input",
          "input": {
            "param": "speed",
            "kind": "choice",
            "style": "pills",
            "bridgeExpr": "bridge:speed",
            "dispatch": "setSpeed",
            "choiceOptions": [
              { "value": 1, "label": "1×" },
              { "value": 10, "label": "10×" },
              { "value": 100, "label": "100×" }
            ]
          }
        },
        {
          "type": "actions",
          "items": [
            { "label": "Step Detail →", "kind": "dispatch", "target": "advanceSubStep" },
            { "label": "Reset", "kind": "dispatch", "target": "resetTrain" }
          ]
        }
      ]
    },
    {
      "type": "col",
      "gap": 5,
      "children": [
        {
          "type": "input",
          "input": {
            "param": "subStepPhase",
            "kind": "choice",
            "style": "grid",
            "cols": 4,
            "bridgeExpr": "bridge:subStepPhase",
            "dispatch": "setSubStepPhase",
            "choiceOptions": [
              { "value": "forward", "label": "① Forward", "tone": "accent" },
              { "value": "loss", "label": "② Loss", "tone": "danger" },
              { "value": "backward", "label": "③ Backprop", "tone": "violet" },
              { "value": "update", "label": "④ GD Step", "tone": "accent" }
            ]
          }
        },
        { "type": "text", "expr": "bridge:subPhaseDesc", "muted": true }
      ]
    }
  ]
}
```

---

## 4. Explore Core Neural Network Mechanisms

Click any scenario below to jump directly into the exact failure mode or mechanism on the live canvas:

```lab
{
  "mode": "tensorGraph",
  "title": "Interactive Neural Network Scenarios",
  "sections": [
    {
      "type": "cards",
      "items": [
        {
          "id": "forward",
          "title": "Forward Pass (Pixels → Prediction)",
          "subtitle": "Watch brushstroke pixels sweep through Conv1 edge maps, MaxPool winners, and Softmax bars.",
          "badge": "▶ Play",
          "activeExpr": "bridge:scenarioActive.forward",
          "action": { "label": "▶ Play", "kind": "dispatch", "target": "runScenario", "payload": { "id": "forward" } }
        },
        {
          "id": "backprop",
          "title": "Backpropagation (Blame Flowing Backward)",
          "subtitle": "Pause on a live mistake and trace exact gradients ∂L/∂w flowing right → left across all 1,210 weights.",
          "badge": "▶ Play",
          "activeExpr": "bridge:scenarioActive.backprop",
          "action": { "label": "▶ Play", "kind": "dispatch", "target": "runScenario", "payload": { "id": "backprop" } }
        },
        {
          "id": "gd3d",
          "title": "3D Gradient Descent (Roll Into the Valley)",
          "subtitle": "Watch the green ball slide down the real 1,210-D cross-entropy surface as edge filters crystallize from noise.",
          "badge": "▶ Run 10×",
          "activeBadge": "⏸ Pause",
          "activeExpr": "bridge:scenarioActive.gd3d",
          "action": { "label": "▶ Run 10×", "kind": "dispatch", "target": "runScenario", "payload": { "id": "gd3d" } }
        },
        {
          "id": "weights2",
          "title": "2-Weight Slice (Explore wₐ, wᵦ Directly)",
          "subtitle": "Freeze 1,208 weights, highlight 2 live links in gold, and drag the 3D ball to warp predictions live.",
          "badge": "▶ Inspect",
          "activeBadge": "1,210-D View",
          "activeExpr": "bridge:scenarioActive.weights2",
          "action": { "label": "▶ Inspect", "kind": "dispatch", "target": "runScenario", "payload": { "id": "weights2" } }
        },
        {
          "id": "vanishing",
          "title": "Vanishing Gradients (Sigmoid vs. ReLU)",
          "subtitle": "Switch to Sigmoid and inspect Per-Layer Gradient Health to watch early Conv1 gradients starve near zero.",
          "badge": "▶ Break",
          "activeBadge": "Restore ReLU",
          "activeExpr": "bridge:scenarioActive.vanishing",
          "action": { "label": "▶ Break", "kind": "dispatch", "target": "runScenario", "payload": { "id": "vanishing" } }
        },
        {
          "id": "exploding",
          "title": "Exploding Learning Rate (η = 0.45)",
          "subtitle": "Overshoot the valley walls: crank η 50× higher and watch loss bounce wildly on the 3D surface.",
          "badge": "▶ Break",
          "activeBadge": "Restore η=0.008",
          "activeExpr": "bridge:scenarioActive.exploding",
          "action": { "label": "▶ Break", "kind": "dispatch", "target": "runScenario", "payload": { "id": "exploding" } }
        },
        {
          "id": "ablation",
          "title": "Brain Surgery & Neuroplasticity (Kill F0, F1)",
          "subtitle": "Ablate two Conv1 edge filters live to watch accuracy drop, then press Train to watch survivors adapt.",
          "badge": "▶ Ablate",
          "activeBadge": "Heal Filters",
          "activeExpr": "bridge:scenarioActive.ablation",
          "action": { "label": "▶ Ablate", "kind": "dispatch", "target": "runScenario", "payload": { "id": "ablation" } }
        }
      ]
    }
  ]
}
```

---

## 5. How Real 1,210-Dimensional Gradient Descent Works in 3D

A neural network does not slide down a toy 2D parabola: it navigates a **1,210-dimensional loss surface** $\mathcal{L}(W)$ where every weight is its own axis:

$$W_{t+1} = W_t - \eta \cdot \nabla_W \mathcal{L}(W_t)$$

In **[Frame 2's 3D Gradient Descent Landscape](focus:stage:landscape3d)**, we evaluate the **actual Cross-Entropy loss** of the live CNN across two switchable real 2D slices of $\mathbb{R}^{1210}$:

1. **`1,210-D Plane` (Default):** Spans the exact optimization vector ($W_0 \to W_t$) and orthogonal gradient direction (Li et al., NeurIPS 2018), letting you watch the emerald ball roll from the high **Coral peak** (`Loss ≈ 2.30`) down through the **Ochre slope** into the **Pine valley** (`Loss < 0.15`).
2. **`2 Weights`:** Freezes 1,208 weights and slices strictly along two live connections (highlighted in Warm Gold on the connectome above).
3. **Drag the Green Ball Live:** Grab the ball on the 3D surface and drag it uphill onto a Coral ridge so all 1,210 weights teleport instantaneously and predictions collapse; drop it back into the Pine valley and recognition snaps right back.
