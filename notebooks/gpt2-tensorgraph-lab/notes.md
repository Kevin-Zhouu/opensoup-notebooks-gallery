# Declarative GPT-2 Small 124M (100% TensorGraph · Zero Custom Code)

All **124,439,808 real pretrained parameters** of OpenAI's `gpt2` (Small) streaming directly from Cloudflare R2 via OpenSoup's generic `kind: 'shard-manifest'` Data Pack, executing inside the domain-agnostic **12-layer `repeat` `spec.tensorGraph`** with single-`CommandEncoder` fused WebGPU + 12 automatic Logit Lens `probes` — **zero `Gpt2Runtime`, zero `Gpt2LabView`, and zero `gpt2Arch`!**

## 1. Live Declarative Playground

```lab
{
  "mode": "sandbox",
  "title": "Live GPT-2 Playground (TensorGraph)",
  "maxGenerate": 24,
  "topK": 5,
  "sections": [
    {
      "type": "input",
      "input": {
        "param": "prompt",
        "kind": "text-tokens",
        "placeholder": "Type any prompt for declarative GPT-2…",
        "bridgeExpr": "bridge:prompt",
        "dispatch": "setPrompt",
        "continuationOffsetExpr": "bridge:baseCharOffset",
        "tokensExpr": "bridge:tokens",
        "baseTokenCountExpr": "bridge:baseTokenCount",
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
            "label": "+4",
            "activeLabel": "Stop",
            "activeExpr": "bridge:generating",
            "disabledExpr": "bridge:notCanGenerateMulti",
            "kind": "dispatch",
            "target": "generateMulti",
            "payload": { "count": 4, "maxGenerate": 16 },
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

## 2. Live Counterfactual Graph Surgery

Toggle universal `bypass` and `zero` surgery fields declared straight on the JSON ops to break LayerNorm or ablate all 12 MLPs live:

```lab
{
  "mode": "sandbox",
  "title": "Universal Op Surgery (Zero Custom Code)",
  "inputs": [
    { "param": "bypassLn", "label": "Bypass All LayerNorms", "kind": "toggle" },
    { "param": "bypassMlp", "label": "Zero All 12 MLP Branches", "kind": "toggle" }
  ]
}
```
