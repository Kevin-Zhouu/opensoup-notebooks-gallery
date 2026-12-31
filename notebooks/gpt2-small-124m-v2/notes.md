# Inside Real GPT-2 Small (124M) · TensorGraph

All **124,439,808 real pretrained parameters** of OpenAI's `gpt2` (Small), running live in your browser at **60fps** on OpenSoup's generic declarative `spec.tensorGraph` (`repeat: 12`), off-main-thread `TensorGraphWorker`, fused WebGPU, and WebGL2 (`Q8_0`, cosine **> 0.9997** vs PyTorch FP32). Zero model-specific TypeScript.

```lab
{
  "mode": "tensorGraph",
  "title": "Live 124M Transformer Playground",
  "sections": [
    {
      "type": "input",
      "input": {
        "param": "prompt",
        "kind": "text-tokens",
        "placeholder": "Type any prompt for GPT-2…",
        "bridgeExpr": "bridge:prompt",
        "dispatch": "setPrompt",
        "continuationOffsetExpr": "bridge:baseCharOffset",
        "tokensExpr": "bridge:tokens",
        "baseTokenCountExpr": "bridge:baseTokenCount",
        "tracedIndexExpr": "bridge:tracedTokenIndex",
        "tokenClickDispatch": "traceToken",
        "clearTraceDispatch": "clearTrace",
        "submitDispatch": "predictNext",
        "loadingTextExpr": "bridge:loadingText",
        "actionItems": [
          {
            "label": "Predict next token",
            "activeLabel": "Predicting…",
            "activeExpr": "bridge:predicting",
            "disabledExpr": "bridge:notCanPredict",
            "kind": "dispatch",
            "target": "predictNext",
            "tone": "accent",
            "solid": true
          },
          {
            "label": "+8",
            "activeLabel": "Stop",
            "activeExpr": "bridge:generating",
            "disabledExpr": "bridge:notCanGenerateMulti",
            "kind": "dispatch",
            "target": "generateMulti",
            "payload": { "count": 8, "maxGenerate": 24 },
            "tone": "danger",
            "solid": true
          },
          {
            "label": "Reset",
            "title": "Reset prompt",
            "icon": "reset",
            "when": "bridge:isModified",
            "kind": "dispatch",
            "target": "resetPrompt"
          }
        ]
      }
    },
    {
      "type": "presets",
      "style": "editorial",
      "items": [
        { "label": "Factual", "prompt": "The United States of" },
        { "label": "Snow Soup", "prompt": "If the soup was snow, it feels very" },
        { "label": "Induction", "scenario": "induction-circuit" },
        { "label": "Python", "prompt": "def fibonacci(n):" }
      ]
    },
    { "type": "progress", "progress": { "expr": "bridge:weightLoading", "tone": "accent", "divider": true } },
    { "type": "progress", "progress": { "expr": "bridge:processingInfo", "tone": "accent", "divider": true } },
    {
      "type": "status",
      "when": "bridge:hasError",
      "status": { "variant": "compact", "tone": "danger", "titleExpr": "bridge:error" }
    },
    {
      "type": "output",
      "when": "bridge:showPredictions",
      "divider": true,
      "output": {
        "label": "Next token",
        "expr": "bridge:topNextTokens",
        "kind": "bar-list",
        "style": "tokens",
        "maxItems": 5,
        "pct": true,
        "decimals": 1,
        "onClickDispatch": "appendToken",
        "highlightIndexExpr": "bridge:flashingRowIndex",
        "highlightTagExpr": "bridge:flashingRowTag",
        "captionExpr": "bridge:lastChoiceLabel",
        "captionToneExpr": "bridge:lastChoiceTone",
        "headerSlider": {
          "param": "temperature",
          "label": "Sampling temperature",
          "min": 0,
          "max": 1.5,
          "step": 0.1,
          "zeroLabel": "Greedy",
          "prefix": "τ "
        }
      }
    }
  ]
}
```

```diagram
title: GPT-2 Small (124M) · Declarative TensorGraph
direction: down
pinned: false
stack:
  id: block
  label: 12× Transformer Block
  var: L
  count: 12
  prefix: L
nodes:
  - id: embed   | Token + Pos Embed (W_te + W_pe) | sub: Stage 0 · 50,257×768 | tone: blue    | focus: group:embed           | play: stage:embed           | match: stage:embed
  - id: ln1     | Pre-LayerNorm 1 (LN₁)           | sub: 768-dim norm         | group: block  | tone: muted                  | focus: h.{L}.ln1            | match: box:h.*.ln1
  - id: mha     | Masked Multi-Head Attention     | sub: 12 × 64d causal      | group: block  | tone: pine                   | focus: h.{L}.attn_probs     | play: group:layer_{L}:heads | match: sub:qkv,heads,attn_out
  - id: res1    | + Residual 1                    | sub: x + AttnOut          | group: block  | tone: default                | focus: h.{L}.res1           | match: box:h.*.res1
  - id: ln2     | Pre-LayerNorm 2 (LN₂)           | sub: 768-dim norm         | group: block  | tone: muted                  | focus: h.{L}.ln2            | match: box:h.*.ln2
  - id: mlp     | Feed-Forward MLP (4× GELU)      | sub: 768 → 3072 → 768     | group: block  | tone: amber                  | focus: h.{L}.mlp_gelu       | play: group:layer_{L}:mlp   | match: sub:mlp_fc,mlp_proj
  - id: res2    | + Residual 2                    | sub: r₁ + MLPOut          | group: block  | tone: default                | focus: h.{L}.res2           | match: box:h.*.res2
  - id: lnf     | Final LayerNorm (LN_f)          | sub: Stage 13             | tone: muted   | focus: ln_f                  | match: box:ln_f
  - id: lm_head | Linear Unembedding (W_teᵀ)      | sub: 768 → 50,257 logits  | tone: violet  | focus: logits                | play: view:logits           | match: box:logits
  - id: softmax | Softmax (/τ) → Probabilities    | sub: Top-10 probs         | tone: pine    | focus: probs                 | match: stage:head,box:probs
edges:
  - embed -> ln1 -> mha -> res1 -> ln2 -> mlp -> res2 -> lnf -> lm_head -> softmax
  - embed -> res1 [style=residual]
  - res1 -> res2 [style=residual]
  - embed -.-> lm_head [label="tied W_teᵀ", style=tied]
```

> [!TIP] Zoom in & animate in-place
> Click **`▶`** on any `LAYER L` header on the canvas (or any diagram node above) to sweep live micro-beats across that block on your prompt without moving the camera. Zoom into any `Q8_0` weight tile (`W_te`, `W_QKV`, `W_fc`) to inspect floating-point cells via the WebGL2 glyph atlas, or click any `linear` output cell for exact dot-product provenance.

---

## 1. Two Layouts & Parameter Budget

Toggle **Layout** in the top bar without losing your prompt or hydrated weights: **3×4 Silicon Die-Shot** arranges all 12 repeated blocks as a wafer, while **12-Layer Tower** stacks [Stage 0 Embeddings](focus:group:embed) through [Stage 13 LM Head](focus:group:head) vertically.

- **[Token Embedding W_te](focus:wte.weight)** (`50,257 × 768`): **38.6M params (31.0%)**
- **12× Self-Attention (`W_QKV`, `W_O`)**: **28.3M params (22.8%)**
- **12× MLP Feed-Forward (`W_fc`, `W_proj`)**: **56.7M params (45.5%)**

---

## 2. Logit Lens & Counterfactual Op Surgery

Because each block writes additively onto the same 768-dim residual stream:

$$x_{l+1} = x_l + \operatorname{Attn}_l(\operatorname{LN}_1(x_l)) + \operatorname{MLP}_l(\operatorname{LN}_2(r_1))$$

each group declares `"probeBadge": "layer_{l}"`, projecting `h.{l}.res2` through `LN_f · W_teᵀ` live. Track the emerald **`LENS = ...`** pills from [Layer 0](focus:group:layer_0) to [Layer 11](focus:group:layer_11).

> [!EXPERIMENT] Live Counterfactual Scenarios
> 1. **Causal Mask OFF:** Upper-triangular hatches vanish across all 144 heads and tokens illegally peek at future words.
> 2. **Bypass Residual Highway:** Declarative `bypass: "param:disableResiduals"` cuts every skip connection and collapses next-token logits.
> 3. **Zero All MLPs:** Setting `zero: "param:bypassMlp"` wipes the 56.7M MLP weights on `"The United States of"`, erasing factual recall.
