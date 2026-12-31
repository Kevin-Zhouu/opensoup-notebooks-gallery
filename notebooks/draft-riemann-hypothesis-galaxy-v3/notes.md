---
title: The Riemann Hypothesis — Lean 4 Proof Galaxy
tags: [riemann-hypothesis, lean4, number-theory, automorphic-forms, formal-proof]
defaultFrame: galaxy
---
# The Riemann Hypothesis: A 10,698-Node Formal Proof Galaxy

Every point of light on the canvas is a **kernel-verified Lean 4 declaration** from Levent Alpöge's formalization (`lsernau/grh-lean`, compact edition @ `72fead10`, Lean `v4.35.0`, **0 `sorry`**, strictly 3 axioms: `propext`, `Classical.choice`, `Quot.sound`).

Instead of flattening **10,698 proof nodes** (10,166 local Lean 4 declarations, 529 Mathlib boundary interfaces, and 3 kernel axioms) into an unreadable wall of text — or replacing rigor with pop-science hand-waving — this notebook places **macroscopic architecture**, **undergraduate intuition**, and **exact Lean 4 source code** in one continuous coordinate space.

- [Play the 10-Continent Causal Proof Wave](frame:galaxy?scenario=storyline)
- [Counterfactual: Inject Off-Line Zero ρ = 0.65 + 14.13i](frame:galaxy?scenario=offline_zero)
- [Counterfactual: What-if sorry in Theorem B (Blast Radius)](frame:galaxy?scenario=sorry_blast)

**Switch Analytical Lenses:** [Storyline](exp:lens=storyline) · [Effort Heatmap](exp:lens=effort) · [What-if sorry Blast](exp:lens=blast) · [Critical Spine](exp:lens=spine)

---

## How to Explore (Google Maps for Formal Math)

1. **Zoom Out (Satellite Die-Shot)**: See all **10 proportional continents**, **194 landmark neighborhoods**, animated **Living Landmark Glyphs**, and the **3 parallel golden rivers** converging into [riemannHypothesis](focus:riemannHypothesis).
2. **Scroll In (Smooth Roof-Peel)**: Watch each continent's translucent veil peel back in place — revealing landmark neighborhoods first, then all **10,698 individual Lean 4 proof cards** with their real dependency arrows.
3. **Click Any Star or Card**: Open the **Pinned Live Lens** right on the canvas to read the verbatim Lean 4 declaration, trace its causal cone, launch interactive instruments in 1 click, or jump straight to GitHub.

---

## The 60-Second Proof Arc (3 Axioms → 3 Rivers → 1 Squeeze → Q.E.D.)

Why is the Riemann Hypothesis so notoriously hard? Because $\zeta(s)$ ties prime numbers to complex zeros, and classical contour methods stall short of $\operatorname{Re}(s) = \tfrac{1}{2}$. This proof embeds prime-power information inside **automorphic forms on unitary groups $U(V)$**, traps one covolume determinant between opposing bounds (**Theorem A + B** above, **Theorem C** below), cancels the huge main term $h_{\text{main}}$ identically, and springs **Landau's one-sided trap**.

### Stage I · Axiomatic Bedrock & Linear Algebra
- [01 · Axioms & Mathlib Bridge](focus:c0) *(532 nodes)* — Lean 4's 3 kernel axioms ([propext](focus:propext), [Classical.choice](focus:Classical.choice), [Quot.sound](focus:Quot.sound)) bridged across ~150k Mathlib theorems into 529 boundary interfaces.
- [02 · Schur & Linear Bedrock](focus:c1) *(1,286 nodes)* — Collapses unitary matrix integrals into clean inner products via [schur_orthogonality](focus:schur_orthogonality).

### Stage II · Three Parallel Mathematical Rivers
- **Top River — Shimura & Galois Patching**: [04 · Shimura & p-adic Hodge](focus:c3) *(2,290 nodes)* extracts $\ell$-adic Galois representations ([Model.exists_galois_rep](focus:Model.exists_galois_rep)), feeding [06 · Galois Patching](focus:c5) *(615 nodes)* to build fit twists ([exists_isFitFamily](focus:exists_isFitFamily)) and [09 · Exchange Grid](focus:c8) *(547 nodes)* to factor chain covolumes ([Data.volume_iota_eq_prod_liftVolume](focus:Data.volume_iota_eq_prod_liftVolume)).
- **Center River — Weil Lift & Second-Moment Filling**: [05 · Weil & Rallis](focus:c4) *(1,372 nodes)* computes theta-lift norms ([rallis_inner_product_euler](focus:rallis_inner_product_euler)), feeding [08 · Filling (Thm B)](focus:c7) *(1,348 nodes)* where few translates cover $(1 - 4/b^2)D$ target rows.
- **Bottom River — Adeles & CM Theta Divisibility**: [03 · Adelic CFT](focus:c2) *(1,845 nodes)* unifies all places in $\mathbb{A}_f$ ([artinMap_surjective](focus:artinMap_surjective)), feeding [07 · CM Theta (Thm A)](focus:c6) *(786 nodes)* where Taylor jets at inert primes stamp exact prime-power divisibility.

### Stage III · The Endgame Runway & Q.E.D.
- [10 · Master Squeeze, Landau's Trap & RH](focus:c9) *(77 nodes)* — Collides Theorems A + B against Theorem C at [star_inequality](focus:star_inequality): $h_{\text{main}}$ cancels **identically**, leaving $O(1/\sqrt{x})$ for [New.grh](focus:New.grh) and pinning every nontrivial zero of $\zeta(s)$ on $\operatorname{Re}(s) = \tfrac{1}{2}$ in [riemannHypothesis](focus:riemannHypothesis).

---

## Five Interactive Zoom-2 Mathematical Instruments

Each turning point on the 3-river spine unfolds into a playable mathematical apparatus with live sliders and counterfactual break switches:

1. [Act 1 · Theorem A — Stepanov Over ℤ (CM Theta Divisibility)](frame:act1_theta)
   *Grounded in* [Data.exists_indexDvd_Bmu_divisible](focus:Data.exists_indexDvd_Bmu_divisible). Scrub derivative order $a$ and cutoff $x$ to watch inert primes in $\mathbb{Q}(\sqrt{-7})$ accumulate cubic valuation $v_p(B_\mu\varphi) \ge \operatorname{gain}(p) - \operatorname{err}(p)$, then toggle **Split primes** to watch the lower bound collapse.
2. [Act 2 · Theorem B — Second-Moment Filling](frame:act2_filling)
   *Grounded in* [Data.ramifiedColumns_fill_rows](focus:Data.ramifiedColumns_fill_rows). Watch each ramified translate halve the missed subspace $u_k$ across a 48-mode $U(r)$ lattice until it dives under $4/b^2$ — then toggle **No ramif** to see projections stall.
3. [Act 3 · Theorem C — The Product Formula Scale](frame:act3_product)
   *Grounded in* [Data.integral_forms_long](focus:Data.integral_forms_long). Balance archimedean covolume $2(V + 2\delta)$ against $-2D\,h_{\text{main}}$ pinned $\ge 0$ by `HeightLe.nonneg`, then flip **Unfit twist** to watch an $\ell$-adic denominator shatter the scale.
4. [Act 4 · The Master Squeeze (⋆)](frame:act4_squeeze)
   *Grounded in* [star_inequality](focus:star_inequality). Scrub **Cancel h_main** from `0 → 1` to watch the two giant $h_{\text{main}}$ elephants drop off the scale identically, exposing $1/m \approx x^{-1/2}$.
5. [Act 5 · Landau's One-Sided Trap & RH](frame:act5_landau)
   *Grounded in* [New.grh](focus:New.grh) → [riemannHypothesis](focus:riemannHypothesis). Drag a hypothetical zero $\rho = \beta + i\gamma$ past $\operatorname{Re}(s) = \tfrac{1}{2}$ and watch its prime-error wave $x^{\beta - 1}\cos(\gamma \log x)$ smash straight through the crimson one-sided ceiling $x^{8\varepsilon - 1/2}$.

---

## Formal Audit Telemetry

- **Total Proof Nodes**: **10,698** (`3` kernel axioms · `529` Mathlib boundary · `10,166` local Lean 4 declarations)
- **Dependency Skeleton**: **33,166** non-redundant directed edges (from `65,344` raw edges; `49.2%` transitive chords tagged)
- **Unproved Gaps (`sorry`)**: **0** across all 794 Lean modules
- **Kernel Axioms**: Strictly `[propext, Classical.choice, Quot.sound]`
- **Locked Commit**: [lsernau/grh-lean@72fead10](https://github.com/lsernau/grh-lean/commit/72fead102f663d5c7a407964a13dc0cf9d977207)
