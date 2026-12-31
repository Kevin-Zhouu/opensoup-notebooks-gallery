# NEURAL PLAYGROUND: Live 20×20 MLP & Backpropagation

A genuine **2 → 3 → 1 neural network** running **60 epochs of exact analytical backpropagation** inside OpenSoup—rendering a live **400-cell probability heatmap** and real-time synapse weights.

## The Geometric "Aha!" Moment
1. **Concentric Circle (3 Neurons vs 2 Neurons):** Click **Circle w/ Only 2 Neurons (Fail!)** and then **Concentric Circle (3 Neurons)**. You can only enclose a 2D interior region with **≥ 3 linear hyperplanes** (a triangle!). Flipping **3rd Hidden Neuron (h3)** ON literally snaps the 3rd wall shut and jumps accuracy to **100%**!
2. **Drag `DRAG ΔW1` (bottom-right purple pad):** Manually rotate and stretch Hidden Neuron 1's weight vector—watch the 400-cell decision boundary warp and the live loss/accuracy react instantaneously!
3. **Drag `PROBE (x1,x2)` (top-right pad):** Sweep the yellow crosshair across the heatmap to watch all 3 hidden `tanh` activations and the output probability `P(1)` fire live across the network graph.
