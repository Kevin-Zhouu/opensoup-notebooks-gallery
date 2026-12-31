# Heuristic Learning Lab: How Code Beats a CNN

> *"No neural nets. No gradient descent. Just code. My bet is that the first AGI will be a neural net: and it'll write the first one that isn't."* : Jiayi Weng (`@Trinkle23897`), *Beating Neural Nets with Code* (2026)

This lab builds intuition for **Heuristic Learning** through two linked canvases:

- **[Frame 1 · How It Works](frame:infer)**: See how a short, readable Python function classifies handwritten digits with zero backpropagation, switch features off, push boundary perturbations, and compare live against a trained CNN.
- **[Frame 2 · How It Learns](frame:evolve)**: Watch an AI agent discover that exact algorithm from scratch by observing real MNIST errors, proposing hypotheses, editing code, fitting weights, evaluating mistakes, and reverting bad ideas.

---

## 1. How It Works: Draw, Trace & Break the Rules

Draw directly on the `16×16` pad on the canvas (or below). Try drawing an `8` and breaking its top loop, switching `edge_angles(X)` off, or toggling **Shift +2px**, **+ Noise**, or **Thin / Gap** to probe where explicit rules hold up and where they break.

```lab
{
  "mode": "heuristicLab",
  "title": "Live 16x16 Input & Prediction",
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
                { "label": "Restore All Features", "kind": "dispatch", "target": "healRules", "tone": "accent", "when": "bridge:hasAblations" },
                { "label": "But who discovered these rules? →", "kind": "dispatch", "target": "openFrame", "payload": { "frame": "evolve" } }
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

## 2. How It Learns: The Closed-Loop AI Agent Workbench

In neural networks, learning means nudging thousands of weights down a gradient. In **Heuristic Learning**, learning happens in **code space**: an AI agent acts like a researcher running rapid experiments on real failure clusters.

```diagram
title: Closed-Loop Algorithm Discovery
direction: down
pinned: false
nodes:
  - id: obs  | 1. Observe Errors      | sub: Zoom into MNIST failure clusters (e.g. 6 -> 0) | tone: muted | focus: stage:agent
  - id: hyp  | 2. Hypothesize Rule    | sub: Propose explicit visual feature in Python       | tone: muted | focus: stage:agent
  - id: edit | 3. Edit Code           | sub: Patch heuristic_digit.py (+diff)                | tone: pine  | focus: stage:code
  - id: run  | 4. Fit Weights & Eval  | sub: 1-shot closed-form Ridge on 3,500 MNIST digits  | tone: pine  | focus: stage:env
  - id: dec  | 5. Accept or Revert    | sub: Keep gains (v0 -> v5); roll back regressions    | tone: amber | focus: stage:tree
edges:
  - obs -> hyp -> edit -> run -> dec
  - dec -> obs
```

Switch to **[Frame 2 · How It Learns](frame:evolve)** and control the discovery loop directly below:

```lab
{
  "mode": "heuristicLab",
  "title": "AI Agent Discovery Loop Controls",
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
        "label": "CODE VERSION SCRUBBER (v0 → v5)",
        "expr": "bridge:activeGeneration",
        "kind": "timeline",
        "min": 0,
        "max": 5,
        "step": 1,
        "subtitleExpr": "bridge:genSubtitle",
        "onChangeDispatch": "setGeneration",
        "milestones": ["v0 · 2L (36%)", "v2 · +Edges (96%)", "v5 · 14L (97.3%)"]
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
            { "label": "▸ Play loop", "activeLabel": "❚❚ Pause", "activeExpr": "bridge:evolving", "kind": "dispatch", "target": "toggleAgentPlay", "tone": "accent", "solid": true },
            { "label": "← Prev", "kind": "dispatch", "target": "stepAgentPrev" },
            { "label": "Step →", "kind": "dispatch", "target": "stepAgentNext" },
            { "label": "↺ Rewind v0", "kind": "dispatch", "target": "rewindAgent" },
            { "label": "Test in Frame 1 →", "kind": "dispatch", "target": "testAgentInFrame1" }
          ]
        }
      ]
    }
  ]
}
```

---

## 3. Experiments: Failure Modes, Ablations & CNN Showdown

```lab
{
  "mode": "heuristicLab",
  "title": "Guided Experiments",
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
          "title": "Watch the AI Agent Discover v0 to v5",
          "subtitle": "Open Frame 2 and auto-play all 8 rounds, including real failed experiments that get reverted.",
          "badge": "▸ Play loop",
          "activeBadge": "❚❚ Pause",
          "activeExpr": "bridge:scenarioActive.evolveWatch",
          "action": { "label": "▸ Play loop", "kind": "dispatch", "target": "runScenario", "payload": { "id": "evolve-watch" } }
        },
        {
          "id": "ablate-hog",
          "title": "Switch Off Edge Angles",
          "subtitle": "Turn off edge_angles(X) on Frame 1 and watch confidence and class scores shift immediately.",
          "badge": "▸ Ablate",
          "activeBadge": "Restore",
          "activeExpr": "bridge:scenarioActive.ablateHog",
          "action": { "label": "▸ Ablate", "kind": "dispatch", "target": "runScenario", "payload": { "id": "ablate-hog" } }
        },
        {
          "id": "holes-break",
          "title": "Loops-Only X-Ray Test",
          "subtitle": "Keep only count_loops(X) on an 8, then erase 1 pixel of the top loop wall to watch the cavity vanish.",
          "badge": "▸ Try X-Ray",
          "activeExpr": "bridge:scenarioActive.holesBreak",
          "action": { "label": "▸ Try X-Ray", "kind": "dispatch", "target": "runScenario", "payload": { "id": "holes-break" } }
        },
        {
          "id": "disagreement-hunt",
          "title": "Find Where Heuristic & CNN Disagree",
          "subtitle": "Load real held-out MNIST digits where the 14-line heuristic model and 1,210-weight CNN predict differently.",
          "badge": "⚡ Next Case",
          "activeExpr": "bridge:scenarioActive.disagreementHunt",
          "action": { "label": "⚡ Next Case", "kind": "dispatch", "target": "runScenario", "payload": { "id": "disagreement-hunt" } }
        },
        {
          "id": "shift-stress",
          "title": "Boundary Test: Shift +2px Off-Center",
          "subtitle": "Slide the digit 2 pixels off-center and watch +-1px shift consensus race CNN pooling live.",
          "badge": "▸ Shift",
          "activeBadge": "Clean",
          "activeExpr": "bridge:scenarioActive.shiftStress",
          "action": { "label": "▸ Shift", "kind": "dispatch", "target": "runScenario", "payload": { "id": "shift-stress" } }
        },
        {
          "id": "noise-stress",
          "title": "Boundary Test: Inject Pixel Noise",
          "subtitle": "Add salt-and-pepper noise to compare crisp explicit edge rules against smooth learned CNN kernels.",
          "badge": "▸ Add Noise",
          "activeBadge": "Clean",
          "activeExpr": "bridge:scenarioActive.noiseStress",
          "action": { "label": "▸ Add Noise", "kind": "dispatch", "target": "runScenario", "payload": { "id": "noise-stress" } }
        }
      ]
    }
  ]
}
```

---

## 4. Scientific Honesty: Code Search vs. Linear Weight Fit

Two distinct mechanisms work together in this lab:

1. **Code Search (Outer Loop)**: Shown in Frame 2 as a recorded 8-round agent search trace (`R0` to `R7`), including two failed ideas (`pixel_var` and `binarize`) that hurt accuracy and are automatically reverted.
2. **Closed-Form Weight Fit (Inner Loop)**: Executed **live in your browser** on 3,500 real MNIST training digits and scored on 400 held-out validation digits. Once explicit code maps an image $X \in \mathbb{R}^{16 \times 16}$ into a signed square-root normalized vector:

$$\phi(X) = \frac{\operatorname{sign}(f(X))\sqrt{|f(X)|}}{\|\operatorname{sign}(f(X))\sqrt{|f(X)|}\|_2}$$

the optimal linear weights $W^*$ are solved analytically in milliseconds with zero gradient descent:

$$W^* = \left(\Phi^\top \Phi + \lambda I\right)^{-1} \Phi^\top Y$$
