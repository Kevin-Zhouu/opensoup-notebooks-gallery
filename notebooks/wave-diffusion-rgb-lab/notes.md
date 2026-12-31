# 2D RGB Wave & Diffusion Tank (Non-ML TensorGraph Proof)

This notebook proves OpenSoup's `spec.tensorGraph` is **not** just for neural networks — it is a general-purpose array & field engine. Using the exact same `conv2d` (5-point discrete Laplacian $\nabla^2 u$), `binary` / `unary` ops, `feedback` ping-pong state, and `packRgb` WebGL2 color projection, it simulates the 2D damped wave PDE at 60fps with exact backward checkpoint scrubbing and **zero custom TypeScript**:

$$u_{t+1} = d \cdot \left(2 u_t - u_{t-1} + c^2 \nabla^2 u_t\right)$$

## Interactive Ripple Tank Controls

Press **`▶ Play`** to watch circular waves propagate and bounce off the walls, **click or draw on the ripple pad** to poke new disturbances into the field live, or drag the **Tick Scrubber** backward to replay any exact past wave state:

```lab
{
  "mode": "sandbox",
  "title": "60fps Wave PDE & Exact Time-Travel",
  "sections": [
    {
      "type": "row",
      "gap": 14,
      "align": "start",
      "children": [
        {
          "type": "input",
          "input": {
            "param": "fieldGrid",
            "kind": "pixel-grid",
            "gridSize": 24,
            "toolbar": true,
            "brushRadius": 1.5,
            "bridgeExpr": "bridge:fieldGrid",
            "dispatch": "pokeField",
            "clearDispatch": "resetField"
          }
        },
        {
          "type": "col",
          "flex": 1,
          "minWidth": 180,
          "gap": 8,
          "children": [
            {
              "type": "actions",
              "items": [
                { "label": "▶ Play", "activeLabel": "⏸ Pause", "activeExpr": "bridge:feedbackRunning", "kind": "dispatch", "target": "toggleFeedback", "tone": "accent", "solid": true },
                { "label": "Step +1", "kind": "dispatch", "target": "stepTick" },
                { "label": "Reset", "kind": "dispatch", "target": "resetField" }
              ]
            },
            {
              "type": "input",
              "input": { "param": "waveSpeed", "label": "Wave Speed c²", "kind": "slider", "min": 0.02, "max": 0.42, "step": 0.02 }
            },
            {
              "type": "input",
              "input": { "param": "damping", "label": "Damping d", "kind": "slider", "min": 0.9, "max": 1.0, "step": 0.005 }
            },
            {
              "type": "output",
              "output": { "label": "Mean Curvature Energy", "expr": "bridge:meanEnergy", "decimals": 4 }
            }
          ]
        }
      ]
    },
    {
      "type": "output",
      "divider": true,
      "output": {
        "label": "EXACT CHECKPOINT TIMELINE",
        "expr": "bridge:tick",
        "kind": "timeline",
        "min": 0,
        "max": 120,
        "step": 1,
        "subtitleExpr": "bridge:tickLabel",
        "onChangeDispatch": "scrubTick"
      }
    }
  ]
}
```
