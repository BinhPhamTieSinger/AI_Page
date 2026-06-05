---
id: resnet-block
title: ResNet Residual Block
subtitle: Overcoming vanishing gradients with identity shortcut connections
animation_type: resnet-block
shapes:
  input: "Batch Size (B) × Channels (C) × Height (H) × Width (W)"
  output: "Batch Size (B) × Channels (C) × Height (H) × Width (W)"
  intermediate:
    - name: "First Conv (3x3)"
      shape: "B × C × H × W"
    - name: "First ReLU"
      shape: "B × C × H × W"
    - name: "Second Conv (3x3)"
      shape: "B × C × H × W"
    - name: "Shortcut Branch"
      shape: "B × C × H × W"
flops:
  formula: "2 \\cdot B \\cdot C^2 \\cdot H \\cdot W \\cdot (3 \\cdot 3 + 3 \\cdot 3)"
  explanation: "Consists of two 3x3 convolutions. A 3x3 conv with $C$ input channels and $C$ output channels requires $2 \\cdot 3 \\cdot 3 \\cdot C^2$ operations per pixel. Over $H \\cdot W$ pixels and batch size $B$, the FLOP count is $18 \\cdot B \\cdot C^2 \\cdot H \\cdot W$ per conv layer."
breakthroughs:
  - "Introduces shortcut/residual connections, allowing gradients to flow directly back through the network without attenuation."
  - "Solved the degradation problem where deeper neural networks performed worse than shallower ones."
  - "Enabled training of extremely deep networks (e.g., ResNet-152) and won 1st place in the ILSVRC 2015 challenges."
parameters:
  - id: "B"
    name: "Batch Size"
    min: 1
    max: 8
    default: 2
  - id: "C"
    name: "Channels"
    min: 16
    max: 128
    step: 16
    default: 32
  - id: "H"
    name: "Height"
    min: 14
    max: 56
    step: 14
    default: 28
  - id: "W"
    name: "Width"
    min: 14
    max: 56
    step: 14
    default: 28
---

The **Residual Block** is the foundational building block of ResNet (Residual Networks). It addresses the "degradation" problem: as networks become deeper, their accuracy saturates and then degrades, which is caused by vanishing or exploding gradients during backpropagation.

### Residual Mapping

Instead of hoping that a few stacked layers can directly fit a desired underlying mapping $\mathcal{H}(x)$, the residual block explicitly forces these layers to fit a residual mapping $\mathcal{F}(x) := \mathcal{H}(x) - x$. 

The original mapping is cast back into:

$$\mathcal{H}(x) = \mathcal{F}(x) + x$$

Where:
- $x$ is the input vector to the block.
- $\mathcal{F}(x)$ is the weight mapping (typically two convolutional layers with ReLU activation in between).
- $\mathcal{H}(x)$ is the output mapping.

The operation $\mathcal{F}(x) + x$ is performed by a shortcut connection and element-wise addition.

```
          x
          │ ＼
          │   ＼  Shortcut (Identity)
    [Conv 3x3]   │
      [ReLU]     │
    [Conv 3x3]   │
          │   ／
          ▼ ↙
        [ + ]  (Addition)
          │
        [ReLU]
          │
        Output
```

### Why It Works

If an identity mapping is optimal, it is much easier for optimizer routines to push the weights of the residual mapping $\mathcal{F}(x)$ toward zero than to learn an identity mapping from scratch using stacked non-linear layers. 

Furthermore, during backpropagation, the gradient with respect to the input contains an additive term:

$$\frac{\partial \mathcal{H}}{\partial x} = \frac{\partial \mathcal{F}}{\partial x} + 1$$

Even if the gradient through the weight layers $\frac{\partial \mathcal{F}}{\partial x}$ becomes extremely small (vanishes), the constant term $+1$ ensures that the gradient flows back through the shortcut connection to earlier layers, preventing vanishing gradient problems.
