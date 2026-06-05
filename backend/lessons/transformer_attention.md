---
id: transformer-attention
title: Transformer Multi-Head Attention
subtitle: Demystifying the scaled dot-product attention mechanism
animation_type: transformer-attention
shapes:
  input: "Batch Size (B) × Seq Length (S) × Model Dim (D)"
  output: "Batch Size (B) × Seq Length (S) × Model Dim (D)"
  intermediate:
    - name: "Queries (Q)"
      shape: "B × S × D"
    - name: "Keys (K)"
      shape: "B × S × D"
    - name: "Values (V)"
      shape: "B × S × D"
    - name: "Attention Weights"
      shape: "B × H × S × S"
flops:
  formula: "4 \\cdot B \\cdot S \\cdot D^2 + 2 \\cdot B \\cdot H \\cdot S^2 \\cdot (D / H)"
  explanation: "Includes Q, K, V projections ($3 \\cdot B \\cdot S \\cdot D^2$), query-key dot product ($B \\cdot H \\cdot S^2 \\cdot d_k$), attention-value multiplication ($B \\cdot H \\cdot S^2 \\cdot d_k$), and the output projection ($B \\cdot S \\cdot D^2$). Here, $d_k = D / H$."
breakthroughs:
  - "Replaces sequential recurrence (LSTMs/RNNs) with global self-attention, enabling complete parallelization during training."
  - "Processes long-range dependencies in constant path length ($O(1)$ operations between distant tokens)."
  - "Introduced in the seminal paper 'Attention Is All You Need' (Vaswani et al., 2017), forming the basis for GPT, BERT, and modern LLMs."
parameters:
  - id: "B"
    name: "Batch Size"
    min: 1
    max: 8
    default: 2
  - id: "S"
    name: "Seq Length"
    min: 8
    max: 128
    step: 8
    default: 32
  - id: "D"
    name: "Model Dim"
    min: 64
    max: 512
    step: 64
    default: 128
  - id: "H"
    name: "Heads"
    min: 1
    max: 8
    default: 4
---

The **Multi-Head Attention** mechanism is the core building block of the Transformer architecture. Instead of performing attention once across the entire model dimension $D$, multi-head attention splits the queries, keys, and values into $H$ parallel heads, allowing the model to jointly attend to information from different representation subspaces at different positions.

### Scaled Dot-Product Attention

For each head, the attention is computed as:

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$$

Where:
- $Q$ is the matrix of **Queries**
- $K$ is the matrix of **Keys**
- $V$ is the matrix of **Values**
- $d_k = D / H$ is the scaling factor (dimension of keys/queries per head)

The dot product of $Q$ and $K^T$ computes similarity scores between all pairs of tokens. We divide by $\sqrt{d_k}$ to prevent the dot products from growing excessively large in high dimensions, which would push the softmax function into regions with extremely small gradients.

### The Multi-Head Step

We project the input representations into queries, keys, and values using learned weight matrices:

$$Q = X W_Q, \quad K = X W_K, \quad V = X W_V$$

After computing the scaled dot-product attention for each head individually, the outputs of all heads are concatenated and projected once more to produce the final output:

$$\text{MultiHead}(Q, K, V) = \text{Concat}(\text{head}_1, \dots, \text{head}_H) W^O$$

$$\text{where} \quad \text{head}_i = \text{Attention}(X W_i^Q, X W_i^K, X W_i^V)$$
