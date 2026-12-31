# Declarative CNN Lab (100% TensorGraph · Zero Custom Code)

This side-by-side notebook runs the **exact same 1,210-parameter 2-layer MNIST Convolutional Neural Network** (`~97.5%` pretrained validation accuracy) with **zero `CnnRuntime`, zero `CnnLabView`, and zero model-specific TypeScript** — strictly 9 declarative `spec.tensorGraph` ops, SHA-256 verified `OSDP`/`OSDS` Data Packs, analytical reverse-mode autograd, and declarative ` ```lab ` v2 controls.

## 1. Draw & Classify (Live Declarative Inference)

Draw on the `16×16` pixel pad or click any digit `0–9` to load a real held-out MNIST validation image:

```lab
{
  "mode": "sandbox",
  "title": "Draw & Classify (TensorGraph)",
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
              "type": "actions",
              "items": [
                { "label": "Use Pretrained", "kind": "dispatch", "target": "setSource", "payload": { "source": "pretrained" }, "when": "bridge:canUsePretrained", "tone": "accent" },
                { "label": "Use Live Trained", "kind": "dispatch", "target": "setSource", "payload": { "source": "trained" }, "when": "!bridge:canUsePretrained" }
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
        "dispatch": "loadDigit",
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

## 2. Live Analytical Training & 3D Objective Landscape

Press **`▶ Train`** to train from Step 0 random noise using OpenSoup's generic analytical VJP tape (`autograd.ts`) and `OptimizationLoop`, scrub backward through recorded checkpoints, or drag the emerald ball directly on the live 3D 1,210-D loss slice:

```lab
{
  "mode": "sandbox",
  "title": "Analytical Autograd & 3D Loss Surface",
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
            { "label": "▶ Train", "activeLabel": "⏸ Pause", "activeExpr": "bridge:training", "kind": "dispatch", "target": "toggleTrain", "tone": "accent", "solid": true },
            { "label": "Step Detail →", "kind": "dispatch", "target": "advanceSubStep" },
            { "label": "Reset", "kind": "dispatch", "target": "resetTrain" }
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
        }
      ]
    },
    {
      "type": "output",
      "divider": true,
      "output": {
        "label": "Live 1,210-D Cross-Entropy Surface (drag ball to teleport)",
        "expr": "bridge:landscape3d",
        "kind": "landscape3d",
        "onClickDispatch": "teleportLandscape"
      }
    }
  ]
}
```
