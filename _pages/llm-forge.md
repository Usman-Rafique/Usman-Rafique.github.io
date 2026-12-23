---
layout: single
title: "LLM-Forge"
subtitle: "Modular PyTorch pretraining and text generation for GPT-style models under constrained compute"
permalink: /llm-forge/
description: "Engineering report for LLM-Forge: from-scratch 407M-parameter GPT-2 Medium pretraining on deduplicated FineWeb-Edu across two RTX 4090 GPUs."
---

<p class="artifact-links">
  <a href="https://github.com/Usman-Rafique/llm_forge">[Code]</a>
  <a href="https://github.com/Usman-Rafique/llm_forge/blob/main/docs/gpt2_logs.md">[Training Logs]</a>
  <a href="https://github.com/Usman-Rafique/llm_forge/blob/main/configs/gpt2.yaml">[Config]</a>
</p>

## Overview & Compute Budget

LLM-Forge is a personal open-source experimental codebase built to pretrain GPT-style language models from scratch on publicly available text within a tight compute envelope: roughly **24 hours** of wall-clock training on **2 &times; NVIDIA RTX 4090** GPUs (24 GB VRAM each).

Rather than a one-off training script, the repository is organized as an installable PyTorch package (`src/llm_forge/`) with YAML model/training configurations, unit tests, reproducible checkpointing, and dedicated CLI entry points for pretraining (`python -m llm_forge.train`) and text generation (`python -m llm_forge.generate_text`).

## Model, Data & Parameter Convention

- **Architecture (`gpt2_medium`)**: 24 transformer layers, 16 attention heads, 1024 embedding dimension, 1024-token context window, `drop_rate: 0.0`, and `qkv_bias: false`.
- **Tokenization, Multi-GPU & Optimization**: `r50k_base` BPE tokenizer, `nn.DataParallel` across `2 × RTX 4090` (`['cuda:0', 'cuda:1']`), `AdamW` optimizer (`weight_decay: 0.01`), gradient clipping at `max_norm = 1.0`, and full precision (`mixed_precision: false`). Documents are truncated to `max_length = 1024` tokens and padded within each batch (unpacked; cross-entropy computed only over non-padded tokens where `labels != -100`).
- **Evaluation Split & Token Budget**: 1% random held-out validation split (`val_split = 0.01`, `seed = 42`) evaluated every 1,000 steps over 50 validation batches. At global batch size 4, the 179,000-step 24-hour run processes 716,000 documents (up to ~733M token positions before padding)—less than a single epoch of the corpus.
- **Parameter Count Convention**: The model contains **407M total trainable parameters**, which includes the token embedding matrix. Some papers report GPT-2 Medium as ~355M parameters by excluding embedding parameters from the reported total.
- **Training Corpus**: [FineWeb-Edu Deduplicated](https://huggingface.co/datasets/HuggingFaceTB/smollm-corpus) from SmolLM-Corpus (`HuggingFaceTB/smollm-corpus`), a deduplicated and classifier-filtered educational subset of FineWeb-Edu.

## Learning-Rate Runs & Training Curves

Three learning rates were compared on `gpt2_medium` in TensorBoard. The 24-hour target run (`gpt2_medium_LR_1e-4`, batch size 4) reached **3.3855** validation loss in 179,000 steps, outperforming both a longer `3e-4` run and a `6e-4` run that stalled early.

| Run | Learning Rate | Steps | Wall-Clock Time | Final Val Loss (Smoothed) | Final Train Loss (Smoothed) |
| --- | --- | --- | --- | --- | --- |
| `gpt2_medium_LR_1e-4` | `1e-4` | 179,000 | ~24 h (1.003 days) | **3.3855** (3.3886) | 3.6369 (3.5392) |
| `gpt2_medium_LR_3e-4` | `3e-4` | 198,000 | ~2.83 days | **3.6182** (3.6227) | 3.9903 (3.7217) |
| `gpt2_medium_LR_6e-4` | `6e-4` | 51,000 (stopped) | ~6.6 h (6.592 h) | **6.6563** (6.6580) | 6.7113 (6.7872) |

<figure class="pub-figure">
  <a href="/images/llm_forge_val_loss.png">
    <img src="/images/llm_forge_val_loss.png" alt="TensorBoard validation loss curves (Loss/val) comparing gpt2_medium_LR_1e-4, gpt2_medium_LR_3e-4, and gpt2_medium_LR_6e-4 on FineWeb-Edu." width="775" height="530" loading="lazy">
  </a>
  <figcaption>Figure 1: Held-out validation loss (<code>Loss/val</code>) across three learning rates for 407M-parameter <code>gpt2_medium</code>. Lowering the learning rate to <code>1e-4</code> achieved the steepest descent and lowest final validation loss (3.3855 at 179k steps). <a href="/images/llm_forge_val_loss.png">View full size</a>.</figcaption>
</figure>

<figure class="pub-figure">
  <a href="/images/llm_forge_train_loss.png">
    <img src="/images/llm_forge_train_loss.png" alt="TensorBoard training loss curves (Loss/train) comparing gpt2_medium_LR_1e-4, gpt2_medium_LR_3e-4, and gpt2_medium_LR_6e-4 on FineWeb-Edu." width="775" height="520" loading="lazy">
  </a>
  <figcaption>Figure 2: Corresponding training loss (<code>Loss/train</code>) over steps for the same three <code>gpt2_medium</code> learning-rate runs, reaching 3.6369 raw (3.5392 smoothed) at <code>1e-4</code> versus 3.9903 raw (3.7217 smoothed) at <code>3e-4</code>. <a href="/images/llm_forge_train_loss.png">View full size</a>.</figcaption>
</figure>

A larger 36-layer `gpt2_large` configuration (`emb_dim: 1280`, `n_heads: 20`, batch size 2, learning rate `5e-5`, gradient clipping `1.0`) was also explored in the repository's [training logs](https://github.com/Usman-Rafique/llm_forge/blob/main/docs/gpt2_logs.md).

## Debugging & Engineering Notes

- **Gradient instability (`NaN` loss)**: Early multi-hour runs crashed after diverging to `NaN` loss. Adding gradient clipping (`max_norm = 1.0`) together with pre-backward `NaN`/`Inf` checks stabilized 24-hour runs.
- **Tokenizer edge case**: One training run crashed mid-corpus when encountering literal `<|endoftext|>` strings inside dataset documents. Passing `allowed_special={"<|endoftext|>"}` to `tokenizer.encode(...)` resolved the failure.
- **Learning-rate sensitivity**: A constant `3e-4` learning rate initially appeared workable, but reducing it to `1e-4` substantially accelerated convergence and lowered final validation loss (`3.3855` vs. `3.6182` in fewer steps), while `6e-4` stalled near `6.66`.
- **Mixed precision memory observation**: Enabling PyTorch automatic mixed precision (AMP) did not produce the expected VRAM reduction on this `2 × RTX 4090` setup, so training remained in full precision (`mixed_precision: false`); gradient accumulation remains untried.

## Sample Generation & Limitations

Prompting the 24-hour `gpt2_medium` checkpoint on *"Fruits are good for you..."* produces coherent topical prose before lapsing into repetition characteristic of a small-budget, sub-epoch model:

```text
Fruits are good for you because fruits contain vitamin C and vitamin E.
Fruits also contain fiber, which is very important for the health of the brain and the mind.
According to the Food and Agriculture Organization (FAO) it is recommended to consume a wide range of fruits and vegetables for the health of your body and the health of your brain and the mind.
Fruits are rich in vitamins, fiber, and vitamins and are also rich in vitamins and minerals.
Fruits are rich in vitamins and fiber as
```

**Limitations**: The 24-hour run completes less than a single epoch of FineWeb-Edu Deduplicated. Validation loss here measures next-token fit on held-out educational text and is **not** evidence of downstream reasoning capability. Learning-rate schedules, supervised fine-tuning (SFT), reinforcement learning, and downstream benchmark evaluations are not implemented in this codebase.

## Acknowledgements

The initial implementation was adapted from [Sebastian Raschka's LLM Workshop 2024](https://github.com/rasbt/LLM-workshop-2024) (*Pretraining and Finetuning LLMs from the Ground Up*). The project also drew architectural and educational inspiration from [Andrej Karpathy's nanoGPT](https://github.com/karpathy/nanoGPT), which served as the reference for an earlier character-level exercise ([GPT-Nano](https://github.com/Usman-Rafique/GPT-Nano)).
