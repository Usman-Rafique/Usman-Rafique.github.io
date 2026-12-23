---
title: "On the Fundamental Limits of LLMs at Scale"
collection: publications
permalink: /scaling_llm/
excerpt: "A unified theoretical synthesis connecting five limits of LLM scaling—hallucination, context compression, reasoning degradation, retrieval fragility, and multimodal misalignment—to constraints in computation, information, and learning."
date: 2026-08-01
venue: "Transactions on Machine Learning Research (TMLR)"
---

<p class="pub-detail__authors">Muhammad Ahmed Mohsin, Muhammad Umer, Ahsan Bilal, Zeeshan Memon, Muhammad Ibtsaam Qadir, Sagnik Bhattacharya, Hassan Rizwan, Abhiram Rao Gorle, Maahe Zehra Kazmi, Ayesha Mohsin, Ali Subhan, <strong>M. Usman Rafique</strong>, Zihao He, Pulkit Mehta, Jinda Han, Muhammad Ali Jamshed, Dean F. Hougen, John M. Cioffi</p>

<p class="pub-detail__note">Published in <em>Transactions on Machine Learning Research (TMLR)</em>, August 2026. Earlier arXiv preprint released November 2025 (<a href="https://arxiv.org/abs/2511.12869">arXiv:2511.12869</a>).</p>

<p class="artifact-links">
  <a href="https://openreview.net/forum?id=BIRDGVrom8">[Paper (TMLR)]</a>
  <a href="https://jmlr.org/tmlr/papers/bib/BIRDGVrom8.bib">[BibTeX]</a>
  <a href="https://arxiv.org/abs/2511.12869">[arXiv]</a>
  <a href="https://arxiv.org/pdf/2511.12869">[PDF]</a>
</p>

## Overview

<figure class="pub-figure">
  <a href="/images/llm_scaling_3.png">
    <img src="/images/llm_scaling_3.png" alt="Diagram of five interacting fronts that bound LLM reliability: long context window, reasoning, hallucination, retrieval quality, and multimodality." width="1870" height="1430" loading="lazy">
  </a>
  <figcaption>Figure 1: Five interacting fronts that bound LLM reliability—long context window, reasoning, hallucination, retrieval quality, and multimodality. <a href="/images/llm_scaling_3.png">View full size</a>.</figcaption>
</figure>

## Abstract

Large Language Models (LLMs) have benefited enormously from scaling, yet these gains are bounded by five fundamental limitations: (1) hallucination, (2) context compression, (3) reasoning degradation, (4) retrieval fragility, and (5) multimodal misalignment. While existing surveys describe these phenomena empirically, they lack a rigorous theoretical synthesis connecting them to the foundational limits of computation, information, and learning. This work closes that gap by presenting a unified, proof-informed framework that formalizes the innate theoretical ceilings of LLM scaling. First, computability and uncomputability imply an irreducible residue of error: for any computably enumerable model family, diagonalization guarantees inputs on which some model must fail, and undecidable queries (e.g., halting-style tasks) induce infinite failure sets for all computable predictors. Second, information-theoretic and statistical constraints bound attainable accuracy even on decidable tasks, finite description length enforces compression error, and long-tail factual knowledge requires prohibitive sample complexity. Third, geometric and computational effects compress long contexts far below their nominal size due to positional under-training, encoding attenuation, and softmax crowding. We further show how likelihood-based training favors pattern completion over inference, how retrieval under token limits suffers from semantic drift and coupling noise, and how multimodal scaling inherits shallow cross-modal alignment. Across sections, we pair theorems and empirical evidence to outline where scaling helps, where it saturates, and where it cannot progress, providing both theoretical foundations and practical mitigation paths like bounded-oracle retrieval, positional curricula, and sparse or hierarchical attention.

## Citation

```bibtex
@article{mohsin2026fundamental,
  title={On the Fundamental Limits of LLMs at Scale},
  author={Mohsin, Muhammad Ahmed and Umer, Muhammad and Bilal, Ahsan and Memon, Zeeshan and Qadir, Muhammad Ibtsaam and Bhattacharya, Sagnik and Rizwan, Hassan and Gorle, Abhiram Rao and Kazmi, Maahe Zehra and Mohsin, Ayesha and Subhan, Ali and Rafique, M. Usman and He, Zihao and Mehta, Pulkit and Han, Jinda and Jamshed, Muhammad Ali and Hougen, Dean F. and Cioffi, John M.},
  journal={Transactions on Machine Learning Research},
  year={2026},
  url={https://openreview.net/forum?id=BIRDGVrom8}
}
```
