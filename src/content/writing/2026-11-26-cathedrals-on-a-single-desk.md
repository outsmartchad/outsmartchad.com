---
title: "Cathedrals on a Single Desk"
subtitle: "What sixteen November nights measuring frontier open-weight models on one 128 GB DGX Spark taught me about sovereignty and storm light."
date: "2026-11-26"
summary: "Running 180B to 321B open-weight models locally on one silent desktop box — pushing Qwen 3.8 Flash Next past 101 tok/s, pinning every commit, and hanging Bruegel and John Martin above the raw numbers."
category: "silicon"
tags: ["DGX Spark", "Local AI", "CUDA", "Benchmarks", "Art"]
epigraph: "A cathedral is not measured only by its height, but by whether a solitary person can step inside and hear their own thoughts."
epigraphSource: "After hanging Pieter Bruegel above a CUDA log"
featured: true
---

In late November, I spent a week turning my desk into a small observatory. Sitting beside my monitor was a single **NVIDIA DGX Spark** — 128 GB of unified memory, ARM64 Linux, quiet airflow, no datacenter rack behind a frosted door.

The goal was simple and slightly stubborn: take the finest open-weight models released this season — architectures spanning 26B to 321B parameters — and see how fast, honestly, and reproducibly they could breathe on **one machine bound to `127.0.0.1`**.

No cherry-picked screenshots. No invisible cloud fallback. Every recipe pinned to its exact inference commit, its exact checkpoint hash, its cold prefill latency, and its peak sampled process-tree RSS.

## What one box actually holds

When you measure rather than guess, surprises arrive quickly. Memory bandwidth is the true gravity of local decoding — which is why quantization format, multi-token prediction (MTP / DSpark / DFlash), and kernel choice can turn a sluggish model into liquid prose on the exact same silicon.

| Model | Engine | Quantization | Single-Stream Decode | Cold Prefill / Notes |
| --- | --- | --- | ---: | --- |
| **Qwen 3.8 Flash Next** | Hibana (fast) | NVFP4 | **101.7 tok/s** | 3,796 tok/s @ 32K · 101.2 GiB |
| **Qwen 3.8 Flash Next** (180B/6B) | Magnitude CUDA | Q2_0 + MTP | **81.99 tok/s** | 739.0 tok/s @ 64K · 50.25 GiB |
| **Qwen 3.8 Flash Next** | TensorFold 1.2.7 | NVFP4 QAD | **56.0 tok/s** | 2,343 tok/s @ 32K · native vision |
| **Inkling 2 Mini** (26.4B) | Strata SQ-10 | SQ-10 | **44.43 tok/s** | 96.47 tok/s aggregate (5 users) |
| **Inkling 2 Mini** (26.4B) | vLLM + DSpark ×7 | NVFP4/MXFP8 | **42.7 tok/s** | 18.8 GiB checkpoint |
| **HY4 Flash** | Patched llama.cpp | MTP ×2 | **34.72 tok/s** | 695 tok/s @ 32K |
| **GLM 5.3 Flash** (321B/18B) | Magnitude CUDA | UD-IQ2_XXS | **14.27 tok/s** | 639.6 tok/s @ 64K · 98.30 GiB |

Seeing **321 billion total parameters** load into 98.30 GiB of unified memory on a machine you can carry under one arm changes how you think about intelligence. And watching **Qwen 3.8 Flash Next** pour across a local terminal at **101.7 tokens per second** feels less like querying a remote utility and more like playing an acoustic instrument that belongs entirely to the room you sit in.

## Why I hung John Martin above the numbers

When I published those benchmark cards to GitHub, I could have used standard grey bar charts. Instead, I set the measured telemetry over high-resolution monochrome reproductions of paintings that have haunted me for years:

- **Pieter Bruegel the Elder**, *The Tower of Babel* (1563) — for Qwen 3.8 Flash Next on Magnitude.
- **John Martin**, *Belshazzar's Feast* (1820) — for 321B GLM 5.3 Flash.
- **John Martin**, *Joshua Commanding the Sun to Stand Still upon Gibeon* (1816) — for Inkling 2 Mini on vLLM.
- **Herbert James Draper**, *Ulysses and the Sirens* (1909) — for Inkling 2 Mini on Strata.

People sometimes ask why pair nineteenth-century storm clouds with CUDA throughput tables.

Because the numbers alone tell you *how fast*, never *what it feels like*. These weights are compressed human libraries — billions of fragments of speech, architecture, scripture, proof, and longing folded into quantized matrices. When you watch them awaken locally inside a dark room in Hong Kong, bare plastic dashboards feel spiritually too small for the moment. A mezzotint storm sky tells the truth faster than a gradient card ever will.

## Looking past the memory wall

Spending November inside unified memory also planted a deeper itch: every time a decode loop waits on DRAM bytes instead of ALUs, you can practically feel the **von Neumann memory wall** humming under your fingertips. Moving weights costs more energy than multiplying them.

That is why I keep reading about **Compute-in-Memory (CiM)** and spatially mapped silicon. Today we coax marvels out of copper and cache hierarchies. Tomorrow the memory itself will wake up and do the arithmetic where the weights already sleep.
