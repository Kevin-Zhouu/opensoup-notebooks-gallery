---
title: Riemann Hypothesis · Lean 4 Formalization Map
tags: [riemann-hypothesis, lean4, grh-readable, number-theory, formalization]
defaultFrame: galaxy
---
# Riemann Hypothesis: 300,000-Line Lean 4 Formalization

Interactive map of all **23,968 Lean 4 declarations** in [lsernau/grh-lean/grh](https://github.com/lsernau/grh-lean/tree/72fead102f663d5c7a407964a13dc0cf9d977207/grh) (~300,000 LOC, commit `72fead102f66`, targeting Mathlib's `RiemannHypothesis`, compiles with **0 `sorry`** and **3 standard Lean axioms**). Search declarations, trace dependencies, and inspect the Lean source directly.
```lab
{
  "mode": "galaxy",
  "title": "Search & Explore",
  "caption": "Search all 23,968 declarations, switch views, or jump to a milestone",
  "pinned": false,
  "presets": [
    { "label": "3 Axioms", "focus": "c0", "params": { "lens": "storyline" } },
    { "label": "Thm A · Theta Jets", "focus": "New.Data.seesaw_identity", "play": "galaxy:node:New.Data.seesaw_identity" },
    { "label": "Thm B · Filling", "focus": "New.Data.isSpread_goodPoincare", "play": "galaxy:node:New.Data.isSpread_goodPoincare" },
    { "label": "Thm C · Exchange", "focus": "New.Exchange.exchange_identity", "play": "galaxy:node:New.Exchange.exchange_identity" },
    { "label": "Master Squeeze", "focus": "New.star_inequality", "play": "galaxy:node:New.star_inequality" }
  ],
  "sections": [
    {
      "type": "search",
      "search": {
        "queryName": "search",
        "placeholderExpr": "bridge:searchPlaceholder",
        "badgeExpr": "bridge:searchBadge",
        "limit": 8,
        "showOnFocus": true,
        "emptyHeader": "Key Milestones (click to fly)",
        "emptyMessage": "No matching declarations for “{q}”. Try a symbol name or .lean filename.",
        "selectDispatch": "focusNode",
        "hoverHighlight": true
      }
    },
    {
      "type": "row",
      "gap": 6,
      "align": "center",
      "children": [
        {
          "type": "input",
          "input": {
            "param": "lens",
            "kind": "choice",
            "style": "segmented",
            "bridgeExpr": "bridge:activeLens",
            "dispatch": "setLens",
            "choiceOptions": [
              { "value": "storyline", "label": "Full Map" },
              { "value": "spine", "label": "Key Path" }
            ]
          }
        },
        {
          "type": "actions",
          "items": [
            { "label": "↺ Restore", "when": "bridge:showExplorerRestore", "kind": "dispatch", "target": "restoreProof", "tone": "accent", "solid": true },
            { "label": "← Return to Galaxy", "when": "bridge:offGalaxyFrame", "kind": "dispatch", "target": "returnToGalaxy", "tone": "accent" }
          ]
        }
      ]
    },
    {
      "type": "presets",
      "label": "Key Milestones",
      "style": "pills",
      "dispatch": "runExplorePreset",
      "items": [
        { "label": "3 Axioms", "focus": "c0", "params": { "lens": "storyline" } },
        { "label": "Thm A · Theta Jets", "focus": "New.Data.seesaw_identity", "play": "galaxy:node:New.Data.seesaw_identity" },
        { "label": "Thm B · Filling", "focus": "New.Data.isSpread_goodPoincare", "play": "galaxy:node:New.Data.isSpread_goodPoincare" },
        { "label": "Thm C · Exchange", "focus": "New.Exchange.exchange_identity", "play": "galaxy:node:New.Exchange.exchange_identity" },
        { "label": "Master Squeeze", "focus": "New.star_inequality", "play": "galaxy:node:New.star_inequality" }
      ]
    },
    {
      "type": "status",
      "when": "bridge:hasSelection",
      "status": {
        "variant": "compact",
        "divider": true,
        "titleExpr": "bridge:selectedTitle",
        "captionExpr": "bridge:selectedSummary",
        "actions": [
          { "label": "Trace", "icon": "play", "kind": "dispatch", "target": "traceSelected", "tone": "accent", "solid": true },
          { "label": "⚡ Break", "activeLabel": "↺ Restore", "activeExpr": "bridge:isBlastAtSelected", "kind": "dispatch", "target": "toggleBreakSelected", "tone": "danger" }
        ]
      }
    }
  ]
}
```

## 10-Stage Dependency Architecture
[Play All 10 Stages](frame:galaxy?local=galaxy:tour)
```diagram
title: lsernau/grh-lean · 10-Stage Dependency Architecture
caption: Click any stage to fly · Hover ▶ to trace dependency flow in place · Live Camera GPS syncs as you explore
direction: down
pinned: false
nodes:
  - id: c0 | 01 · 3 Kernel Axioms & Mathlib | sub: 1,120 decls · propext, choice, Quot | tone: muted  | focus: c0 | play: galaxy:continent:c0 | match: stage:c0,item:c0
  - id: c1 | 02 · Analytic & Local GL(n)    | sub: src/Lib · 2,800 decls               | tone: blue   | focus: c1 | play: galaxy:continent:c1 | match: stage:c1,item:c1
  - id: c2 | 03 · Adeles & CFT              | sub: 3,653 decls · Woods Hole           | tone: blue   | focus: c2 | play: galaxy:continent:c2 | match: stage:c2,item:c2
  - id: c3 | 04 · Shimura & Kisin           | sub: 3,241 decls · Galois               | tone: violet | focus: c3 | play: galaxy:continent:c3 | match: stage:c3,item:c3
  - id: c4 | 05 · Weil Vacuum & CM Periods  | sub: src/Lib · 4,294 decls · SEAM       | tone: pine   | focus: c4 | play: galaxy:continent:c4 | match: stage:c4,item:c4
  - id: c5 | 06 · Thm A · Jets              | sub: 2,745 decls · Upper Jaw            | tone: amber  | focus: c5 | play: galaxy:continent:c5 | match: stage:c5,item:c5
  - id: c7 | 08 · Selmer & One Lift         | sub: 2,116 decls · Lower Jaw            | tone: violet | focus: c7 | play: galaxy:continent:c7 | match: stage:c7,item:c7
  - id: c6 | 07 · Thm B · Filling           | sub: 2,674 decls · 59k LOC              | tone: pine   | focus: c6 | play: galaxy:continent:c6 | match: stage:c6,item:c6
  - id: c8 | 09 · Thm C · Exchange          | sub: 916 decls · m² squares             | tone: amber  | focus: c8 | play: galaxy:continent:c8 | match: stage:c8,item:c8
  - id: c9 | 10 · Master Squeeze → Target   | sub: 409 decls · star_inequality → RH   | tone: crimson| focus: c9 | play: galaxy:continent:c9 | match: stage:c9,item:c9
edges:
  - c0 -> c1
  - c1 -> c2
  - c1 -> c3
  - c2 -> c4
  - c3 -> c4
  - c4 -> c5 [label="Lib → New", style=dashed]
  - c4 -> c7 [style=dashed]
  - c5 -> c6
  - c7 -> c8
  - c6 -> c9
  - c8 -> c9
```

## Interactive Experiment Labs

### 1. Dependency Break Simulator
**What it does:** Simulates removing any declaration from the Lean build and traces every downstream theorem that breaks across all 75,220 edges. **How to play:** Click a preset or search any lemma, watch the red collapse sweep across the canvas, check whether `riemannHypothesis` breaks or stays unaffected, then click `Restore Proof`.
```lab
{
  "mode": "galaxy",
  "variant": "break",
  "title": "Dependency Break Simulator",
  "caption": "Pick any theorem or search any lemma to test what breaks downstream without it",
  "pinned": false,
  "presets": [
    { "label": "⚡ Break Thm B (Filling)", "focus": "New.Data.isSpread_goodPoincare", "params": { "blastNode": "New.Data.isSpread_goodPoincare" } },
    { "label": "⚡ Break Master Squeeze", "focus": "New.star_inequality", "params": { "blastNode": "New.star_inequality" } },
    { "label": "⚡ Break Weil Vacuum (5,318 deps)", "focus": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one", "params": { "blastNode": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one" } },
    { "label": "⚡ Break Axiom of Choice", "focus": "Classical.choice", "params": { "blastNode": "Classical.choice" } },
    { "label": "⚡ Break Landau's Trap", "focus": "New.LFunction_ne_zero_of_primeRemainder_le", "params": { "blastNode": "New.LFunction_ne_zero_of_primeRemainder_le" } }
  ],
  "sections": [
    {
      "type": "presets",
      "style": "buttons",
      "tone": "danger",
      "activeExpr": "bridge:brokenNodeKey",
      "dispatch": "breakPreset",
      "items": [
        { "label": "⚡ Break Thm B (Filling)", "focus": "New.Data.isSpread_goodPoincare", "params": { "blastNode": "New.Data.isSpread_goodPoincare" } },
        { "label": "⚡ Break Master Squeeze", "focus": "New.star_inequality", "params": { "blastNode": "New.star_inequality" } },
        { "label": "⚡ Break Weil Vacuum (5,318 deps)", "focus": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one", "params": { "blastNode": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one" } },
        { "label": "⚡ Break Axiom of Choice", "focus": "Classical.choice", "params": { "blastNode": "Classical.choice" } },
        { "label": "⚡ Break Landau's Trap", "focus": "New.LFunction_ne_zero_of_primeRemainder_le", "params": { "blastNode": "New.LFunction_ne_zero_of_primeRemainder_le" } }
      ]
    },
    {
      "type": "search",
      "search": {
        "queryName": "searchBreak",
        "tone": "danger",
        "placeholderExpr": "bridge:breakSearchPlaceholder",
        "limit": 6,
        "selectDispatch": "breakNode",
        "clearOnSelect": true
      }
    },
    {
      "type": "status",
      "when": "bridge:isBroken",
      "status": {
        "variant": "banner",
        "tone": "danger",
        "titleExpr": "bridge:breakVerdict",
        "captionExpr": "bridge:breakCaption",
        "metricsExpr": "bridge:breakMetrics",
        "progressExpr": "bridge:breakPct",
        "actions": [
          { "label": "Replay", "icon": "play", "kind": "dispatch", "target": "replayBreak", "tone": "danger" },
          { "label": "Restore Proof", "icon": "reset", "kind": "dispatch", "target": "restoreProof", "tone": "accent", "solid": true }
        ]
      }
    },
    {
      "type": "status",
      "when": "!bridge:isBroken",
      "status": { "variant": "banner", "tone": "accent", "titleExpr": "bridge:intactBanner" }
    }
  ]
}
```

### 2. Shortest Path Tracer
**What it does:** Finds the exact shortest directed chain of Lean declarations connecting any two theorems and animates the bridge across the galaxy. **How to play:** Pick a preset or choose any `From` and `To` declarations, click `Animate Path` to watch the route light up, click any numbered hop to jump straight to its Lean source, or hit `⇄` to test the one-way `src/Lib → src/New` boundary.
```lab
{
  "mode": "galaxy",
  "variant": "path",
  "title": "Shortest Path Tracer",
  "caption": "Trace the exact shortest chain between any two Lean declarations",
  "pinned": false,
  "presets": [
    { "label": "Artin → riemannHypothesis (18 hops)", "from": "New.artin_reciprocity", "to": "riemannHypothesis" },
    { "label": "Weil Vacuum → Master Squeeze (11 hops)", "from": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one", "to": "New.star_inequality" },
    { "label": "Thm B → riemannHypothesis (8 hops)", "from": "New.Data.isSpread_goodPoincare", "to": "riemannHypothesis" },
    { "label": "Woods Hole → Selmer Twists (18 hops)", "from": "New.Variety.ellAdicCohom.woods_hole", "to": "New.exists_isRegularFamily" },
    { "label": "Reverse Seam Test (New → Lib)", "from": "New.star_inequality", "to": "New.artin_reciprocity" }
  ],
  "sections": [
    {
      "type": "presets",
      "style": "buttons",
      "tone": "accent",
      "activeExpr": "bridge:activePathKey",
      "dispatch": "selectPathPreset",
      "items": [
        { "label": "Artin → riemannHypothesis (18 hops)", "from": "New.artin_reciprocity", "to": "riemannHypothesis" },
        { "label": "Weil Vacuum → Master Squeeze (11 hops)", "from": "New.Heisenberg.IsVacuum.integral_norm_sq_eq_one", "to": "New.star_inequality" },
        { "label": "Thm B → riemannHypothesis (8 hops)", "from": "New.Data.isSpread_goodPoincare", "to": "riemannHypothesis" },
        { "label": "Woods Hole → Selmer Twists (18 hops)", "from": "New.Variety.ellAdicCohom.woods_hole", "to": "New.exists_isRegularFamily" },
        { "label": "Reverse Seam Test (New → Lib)", "from": "New.star_inequality", "to": "New.artin_reciprocity" }
      ]
    },
    {
      "type": "search",
      "search": {
        "queryName": "searchSlot",
        "limit": 6,
        "selectDispatch": "setPathFrom",
        "dualSlots": {
          "fromLabelExpr": "bridge:pathFromLabel",
          "toLabelExpr": "bridge:pathToLabel",
          "fromDispatch": "setPathFrom",
          "toDispatch": "setPathTo",
          "swapDispatch": "swapPath"
        }
      }
    },
    {
      "type": "col",
      "when": "bridge:pathConnected",
      "gap": 6,
      "children": [
        {
          "type": "status",
          "status": {
            "variant": "banner",
            "tone": "accent",
            "titleExpr": "bridge:pathSummary",
            "actions": [
              { "label": "Animate Path", "activeLabel": "Stop", "activeExpr": "bridge:pathAnimating", "icon": "play", "kind": "dispatch", "target": "toggleAnimatePath", "tone": "accent", "solid": true }
            ]
          }
        },
        {
          "type": "list",
          "list": {
            "expr": "bridge:pathHops",
            "numbered": true,
            "maxHeight": 175,
            "onClickDispatch": "focusNode",
            "hoverHighlight": true
          }
        }
      ]
    },
    {
      "type": "status",
      "when": "!bridge:pathConnected",
      "status": {
        "variant": "banner",
        "tone": "muted",
        "titleExpr": "bridge:pathUnreachableTitle",
        "captionExpr": "bridge:pathUnreachableDesc",
        "actions": [
          { "label": "⇄ Try Reverse", "when": "bridge:pathCanReverse", "kind": "dispatch", "target": "tryReversePath", "tone": "accent", "solid": true }
        ]
      }
    }
  ]
}
```

### 3. Code Effort & Complexity Explorer
**What it does:** Switches the canvas into a live line-count heatmap showing where all 303,870 lines of Lean actually live (`riemannHypothesis` itself is 1 line, while the heaviest single lemma is 156 lines). **How to play:** Drag the minimum-lines slider or pick a threshold chip to filter out short helper lemmas on the canvas in real time, click any stage bar segment to fly there, or click a declaration in the leaderboard to inspect its Lean code.
```lab
{
  "mode": "galaxy",
  "variant": "effort",
  "title": "Code Effort & Complexity Explorer",
  "caption": "Filter declarations by line count and inspect the heaviest proofs in the repo",
  "pinned": false,
  "sections": [
    {
      "type": "row",
      "gap": 6,
      "align": "center",
      "children": [
        {
          "type": "input",
          "input": {
            "param": "effortMinLines",
            "kind": "choice",
            "style": "pills",
            "tone": "warn",
            "bridgeExpr": "bridge:effortActiveChip",
            "optionsExpr": "bridge:effortChipOptions",
            "dispatch": "setEffortMinLines"
          }
        },
        {
          "type": "actions",
          "when": "bridge:isEffortActive",
          "items": [
            { "label": "Back to Full Map", "kind": "dispatch", "target": "exitEffort", "tone": "accent", "solid": true }
          ]
        }
      ]
    },
    {
      "type": "input",
      "input": {
        "param": "effortMinLines",
        "label": "Minimum declaration size (lines)",
        "kind": "slider",
        "min": 0,
        "maxExpr": "bridge:effortMaxLines",
        "step": 5,
        "valueExpr": "bridge:effortMinLines",
        "rightBadgeExpr": "bridge:effortMatchCount",
        "captionExpr": "bridge:effortSummary",
        "dispatch": "setEffortMinLines",
        "tone": "warn"
      }
    },
    {
      "type": "stacked-bar",
      "stackedBar": {
        "label": "Code Volume by Stage",
        "expr": "bridge:effortSegments",
        "unit": "ln",
        "emptyHint": "Hover or click a segment",
        "onClickDispatch": "focusTarget",
        "hoverHighlight": true
      }
    },
    {
      "type": "output",
      "output": {
        "label": "Longest Declarations in Repo",
        "labelExpr": "bridge:effortLeaderboardTitle",
        "expr": "bridge:effortTopItems",
        "kind": "bar-list",
        "style": "leaderboard",
        "tone": "warn",
        "pct": false,
        "decimals": 0,
        "unit": "ln",
        "maxItems": 8,
        "onClickDispatch": "focusNode",
        "hoverHighlight": true
      }
    }
  ]
}
```
