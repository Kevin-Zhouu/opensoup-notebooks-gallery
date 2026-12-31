# AETHER VORTEX: 256×256 WebGPU Bioluminescent Fluid Arena

Every pixel on the canvas is a live **256×256 incompressible Navier-Stokes fluid simulation** compiled purely from declarative JSON into **GPU shaders** (zero-readback fused WebGL2 GPU and WebGPU, with automatic CPU fallback and zero custom TypeScript game code).

### How to Play

- **Left-drag directly on the arena:** Whip iridescent plasma currents in the exact direction you swipe.
- **Right-drag on the arena:** Spin up a **cryo cyclone** to curl passing filaments into tight spirals.
- **WASD / Arrows + Shift:** Pilot the **Aether Craft** with inertia and hyper-afterburner wakes around the twin obsidian pillars.
- **Space:** Trigger a radial **Resonance Shockwave** that blasts plasma across the arena.
- **Q / E:** Cycle plasma spectrums (Neon Cyan-Magenta, Solar Gold-Crimson, Abyssal Emerald). **R:** Reset run.
- **Objective:** Pour glowing plasma into the pulsing **Energy Gate** (by whipping vortices around the pillars or flying through it). The gate's charge reads real GPU fluid flux directly via `reduce`, detonates a shockwave on capture, and warps to a new position for combo chains.

## Live WebGPU Controls & Time-Travel Scrubber

```lab
{
  "mode": "sandbox",
  "title": "60fps WebGPU Fluid Engine & Time-Travel",
  "sections": [
    {
      "type": "row",
      "gap": 12,
      "children": [
        { "type": "output", "output": { "label": "Backend", "expr": "bridge:backend", "tone": "accent" } },
        { "type": "output", "output": { "label": "Speed", "expr": "bridge:fpsLabel", "tone": "accent" } }
      ]
    },
    {
      "type": "row",
      "gap": 12,
      "children": [
        { "type": "output", "output": { "label": "Frame", "expr": "bridge:computeMsLabel" } },
        { "type": "output", "output": { "label": "Kinetic |v|", "expr": "bridge:fluidEnergy", "decimals": 2 } }
      ]
    },
    {
      "type": "actions",
      "items": [
        { "label": "▶ Play", "activeLabel": "⏸ Pause", "activeExpr": "bridge:feedbackRunning", "kind": "dispatch", "target": "toggleFeedback", "tone": "accent", "solid": true },
        { "label": "Step +1", "kind": "dispatch", "target": "stepTick" },
        { "label": "Reset Fluid", "kind": "dispatch", "target": "resetField" }
      ]
    },
    {
      "type": "row",
      "gap": 12,
      "children": [
        { "type": "input", "input": { "param": "vorticity", "label": "Vorticity Curl ε", "kind": "slider", "min": 0, "max": 0.9, "step": 0.02 } },
        { "type": "input", "input": { "param": "brushForce", "label": "Vortex Impulse", "kind": "slider", "min": 20, "max": 150, "step": 4 } }
      ]
    },
    {
      "type": "row",
      "gap": 12,
      "children": [
        { "type": "input", "input": { "param": "dyeFade", "label": "Glow Persistence", "kind": "slider", "min": 0.94, "max": 0.998, "step": 0.001 } },
        { "type": "input", "input": { "param": "ambientFlow", "label": "Reactor Jets", "kind": "slider", "min": 0, "max": 2.0, "step": 0.1 } }
      ]
    },
    {
      "type": "input",
      "input": { "param": "bypassPressure", "label": "Bypass Pressure (∇·v ≠ 0)", "kind": "toggle" }
    },
    {
      "type": "output",
      "divider": true,
      "output": {
        "label": "CHECKPOINT TIME-TRAVEL",
        "expr": "bridge:tick",
        "kind": "timeline",
        "min": 0,
        "max": 360,
        "step": 1,
        "subtitleExpr": "bridge:tickLabel",
        "onChangeDispatch": "scrubTick"
      }
    }
  ]
}
```

## Inside the GPU Compute Graph

Every single frame encodes the entire solver into **one fused WebGPU `CommandEncoder` submission**:

1. **Semi-Lagrangian Advection (`sample2d`):** Traces each pixel backward along velocity $\mathbf{v}$ and bilinearly interpolates previous velocity and RGB plasma dye:
   $$q^{n+1}(\mathbf{x}) = q^n(\mathbf{x} - \Delta t \, \mathbf{v}(\mathbf{x}))$$
2. **Vorticity Confinement (`conv2d` curl):** Computes curl $\omega = \frac{\partial v_y}{\partial x} - \frac{\partial v_x}{\partial y}$ and injects small-scale rotational energy $\mathbf{f}_{\text{vort}} = \varepsilon (\mathbf{N} \times \boldsymbol{\omega})$ so eddies stay silky and alive instead of smearing out.
3. **Incompressible Pressure Projection (`repeat: 8` warm-started Jacobi):** Enforces $\nabla \cdot \mathbf{v} = 0$ around the twin obsidian pillars by solving the Poisson equation $\nabla^2 p = \nabla \cdot \mathbf{v}^*$ and subtracting $\nabla p$. Toggle **Bypass Pressure** above to watch swirling eddies immediately collapse into compressible shock clumps.
4. **Liquid Specular Shading & Flux Sensor (`packRgb` + `reduce`):** Sobel gradients on dye luminance create liquid-neon rim highlights, ACES-style filmic tone mapping prevents neon clipping, and a GPU `reduce` measures live plasma flux inside the Energy Gate.
