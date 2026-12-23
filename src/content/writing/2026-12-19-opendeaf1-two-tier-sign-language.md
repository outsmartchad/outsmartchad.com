---
title: "OpenDeaf: A Foundation Model that Turns Text and Speech into 3D Sign Language"
subtitle: "A two-tier open-weights architecture pairing semantic language planning with 4-step 3D flow matching — running offline in 588 MB on Apple Silicon and scaling to a 35B-A3B flagship trained on a single desk box."
date: "2026-12-19"
summary: "Introducing the OpenDeaf1 model family: a decoupled Thinker + 3D Flow-Matching architecture for Hong Kong Sign Language that runs 100% offline on Apple Silicon in 588 MB (~85 ms) and scales to a 35B-A3B Pro flagship achieving 360/360 on Cantonese status, 356/360 across 60 languages, and 0.8059 F1 on directed events."
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "DGX Spark", "iOS", "Open Source"]
epigraph: "“I haven’t eaten yet” and “I didn’t eat” differ by one Cantonese character — and by an entire future."
epigraphSource: "OpenDeaf technical report, December 2026"
featured: true
pinned: false
draft: false
---

**OpenDeaf** is an open-weights foundation model family designed to translate text, speech, and real-world documents into expressive **3D sign language** — starting with **Hong Kong Sign Language (HKSL)** and Cantonese.

Most attempts at automated sign language treat signing as animated subtitles: take a spoken sentence, look up each word in a dictionary, and play clips end to end. That approach breaks down immediately in real life, because sign languages are complete visual languages with their own spatial grammar, facial expressions, and aspectual timing.

Consider two everyday Hong Kong Cantonese sentences that differ by a single character:

- **「醫生仲未打電話嚟。」** — *“The doctor hasn’t called yet.”* (Still expected; keep waiting.)
- **「醫生冇打電話嚟。」** — *“The doctor didn’t call.”* (Negated past fact.)

In Hong Kong Sign Language (Sze, 2022), those two sentences do not merely swap one vocabulary item — they use different manual signs, distinct non-manual facial grammar (brow furrow, backward head tilt, mouthing), and different rhythm. Crucially, unlike textbook American Sign Language (ASL), pure manual negation in HKSL does **not** default to a Western side-to-side headshake. An AI system that confuses *not yet* with *never happened*, or applies foreign signing conventions, can invert the meaning of a medical update or family message.

To solve this cleanly for both everyday mobile users and high-stakes institutional documents, we introduce the **OpenDeaf1** family — a decoupled **Semantic Planner (Thinker) + 4-Step Flow-Matching 3D Motion Generator (Talker)** trained and verified end-to-end on a single desktop **NVIDIA DGX Spark**.

> **Project & Open Weights (Apache-2.0):** Visit **[opendeaf.ai](https://opendeaf.ai/)** for interactive 3D demos, our [Data &amp; Ethics Charter](https://opendeaf.ai/charter/), and [Deaf Blind Evaluation](https://opendeaf.ai/eval/) · Download all 5 open-weights models on **[Hugging Face (`OpenDeaf`)](https://huggingface.co/OpenDeaf)** · Follow **[GitHub (`OpenDeaf`)](https://github.com/OpenDeaf)**.

### Key Highlights

- **One open family across two deployment tiers:** All three planners (`0.8B`, `4B`, `35B-A3B`) share an identical **248,077-token vocabulary**, allowing seamless knowledge distillation from a single-workstation flagship down to an airplane-mode phone.
- **588 MB 100% offline Apple Silicon engine:** `OpenDeaf1-0.8B` runs natively on Apple Metal (`MLX 4-bit`) and `CoreML` (`4-step CFM` + `55-bone / 52-face VAE`) in **~85 ms end-to-end**, with **6/6** accuracy across all six Hong Kong Cantonese grammatical status classes in airplane mode.
- **3.6× faster, higher-precision 3D signing:** Conditioning our 32M-parameter Conditional Flow Matching (CFM) DiT natively on language representations and a 128-D discourse vector — then distilling it to 4 steps — reduced body error by **8.0%** (`91.42 → 84.11 mm`), boosted isolated sign retrieval R@1 from **34.6% → 42.3%**, maintained **0.0 mm** self-penetration, and cut generation latency from **131.8 ms → 36.5 ms**.
- **Flagship accuracy trained in pure BF16 on one desk box:** Using disk-offloaded n-gram lookup tables (`os.pread`), we post-trained the 106 GB `OpenDeaf1-35B-A3B` Pro model in unquantized BF16 in **77 minutes** with zero NaNs — reaching **360/360 (100%)** on Cantonese status, **356/360 (98.9%)** across 60 languages, **170/178 (95.5%)** on natural Cantonese comprehension, and **0.8059 F1** on directed event extraction.
- **Real government PDFs, fail-closed safety:** Our Apache-2.0 document translation engine parses a real 4-page Hong Kong Department of Health Elderly Health Care Voucher PDF in **20.6 ms**, extracting **190 clauses** and **129 exact rational quantity obligations** (amounts, dates, ages) with immutable character-span provenance.

### Model Family Overview

| Model | Role | Active / Total Params | Target Hardware | Package Size | Measured Latency | Primary Use Case |
| --- | --- | --- | --- | ---: | ---: | --- |
| **[`OpenDeaf1-0.8B`](https://huggingface.co/OpenDeaf/OpenDeaf1-0.8B)** *(v1 / v2)* | Offline Edge All-in-One | 0.8B + 42M motion | iPhone / Mac (MLX + CoreML) | **588 MB** | **~85 ms** (offline) | Subway / airplane-mode daily communication |
| **[`OpenDeaf1-4B`](https://huggingface.co/OpenDeaf/OpenDeaf1-4B)** | Real-Time Live Bridge | 4.0B + 42M motion | Consumer GPU / DGX Spark | **~2.5 GB** *(Q4)* | **59 ms** ping · **110 ms** TTFT | Live speech & mobile companion streaming |
| **[`OpenDeaf1-35B-A3B` Pro](https://huggingface.co/OpenDeaf/OpenDeaf1-35B-A3B-Pro)** | Flagship Discourse Engine | 3B active / 35B MoE + 42M | Single DGX Spark / Workstation | **~20 GB** *(Q4)* · **106 GB** *(BF16)* | **36.5 ms** motion | Official PDFs, newsrooms, hospitals, teacher distillation |

*(Standalone Apache-2.0 3D motion checkpoints: [`OpenDeaf1-Motion-32M-Fast`](https://huggingface.co/OpenDeaf/OpenDeaf1-Motion-32M-Fast) · [`OpenDeaf1-VAE-10M`](https://huggingface.co/OpenDeaf/OpenDeaf1-VAE-10M). Looking for early motion demos, rigging logs, and our chronological build notes? See the companion [OpenDeaf Build Log](/writing/2026-12-15-opendeaf/).)*

---

## 1. Architecture: Decoupling Meaning from Continuous 3D Motion

A tempting shortcut in multimodal AI is to discretize 3D hand poses into integer tokens and ask a single LLM to autoregressively predict both words and body movements. In practice, that creates an ugly trade-off: coarse motion tokens make delicate finger shapes jittery or ambiguous, while fine motion tokens explode sequence length and degrade language reasoning.

Inspired by decoupled multimodal designs such as Qwen’s *Thinker–Talker* paradigm, OpenDeaf cleanly separates **what a sentence means** from **how hands, torso, and face move through 3D space**:

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 232" width="100%" role="img" aria-label="OpenDeaf decoupled architecture diagram from text, speech, and PDF input through semantic planner, 4-step flow matching motion generator, and 6-group motion VAE to 3D 55-bone and 52-blendshape sign language output" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="od-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--muted)" />
    </marker>
    <marker id="od-arr-accent" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.06em">OPENDEAF1 ARCHITECTURE · THINKER (SEMANTICS) → TALKER (CONTINUOUS 3D MOTION)</text>
  <rect x="20" y="56" width="118" height="118" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="79" y="84" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">Input</text>
  <text x="79" y="106" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">Cantonese Text</text>
  <text x="79" y="123" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">Live Speech (ASR)</text>
  <text x="79" y="140" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">Official PDF / HTML</text>
  <text x="79" y="160" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-family="var(--mono)">+ Rational Numerals</text>
  <line x1="138" y1="115" x2="164" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr)" />
  <rect x="168" y="44" width="168" height="142" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="252" y="66" text-anchor="middle" fill="var(--link)" font-size="10" font-weight="600" font-family="var(--mono)">1. SEMANTIC PLANNER</text>
  <text x="252" y="86" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">OpenDeaf Thinker</text>
  <text x="252" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">0.8B · 4B · 35B-A3B</text>
  <line x1="184" y1="116" x2="320" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="252" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">6-Way Status &amp; Polarity</text>
  <text x="252" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">Actor → Recipient Roles</text>
  <text x="252" y="167" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">HKSL Non-Manual Grammar</text>
  <line x1="336" y1="88" x2="394" y2="88" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-accent)" />
  <text x="366" y="79" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--mono)">Layer-24</text>
  <line x1="336" y1="142" x2="394" y2="142" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-accent)" />
  <text x="366" y="133" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--mono)">128-D State</text>
  <rect x="398" y="44" width="142" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="469" y="66" text-anchor="middle" fill="var(--accent)" font-size="10" font-weight="600" font-family="var(--mono)">2. MOTION GENERATOR</text>
  <text x="469" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">Shortcut CFM DiT</text>
  <text x="469" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">32M · 4 ODE Steps</text>
  <line x1="412" y1="116" x2="526" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="469" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">Frozen Duration Head</text>
  <text x="469" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">112-D Motion Latents</text>
  <text x="469" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">36.5 ms · 17 ms (Mac)</text>
  <line x1="540" y1="115" x2="564" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr)" />
  <rect x="568" y="44" width="132" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="634" y="66" text-anchor="middle" fill="var(--muted)" font-size="10" font-weight="600" font-family="var(--mono)">3. 3D CODEC</text>
  <text x="634" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">6-Group VAE</text>
  <text x="634" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">10M · 30 FPS</text>
  <line x1="582" y1="116" x2="686" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="634" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">55-Bone Body &amp; Hands</text>
  <text x="634" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">52 ARKit Blendshapes</text>
  <text x="634" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">6.2 ms · 0.0 mm Clip</text>
  <text x="20" y="212" fill="var(--muted)" font-size="10" font-family="var(--sans)">All components bundle into a single .opendeaf package (SHA-256 verified) with deterministic numeral &amp; safety verification.</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>Figure 1.</strong> Decoupled OpenDeaf1 pipeline. Semantic reasoning and discourse planning run inside a vision-stripped Qwen backbone, which feeds both continuous Layer-24 hidden states and an explicit 128-D discourse state into a 4-step Flow-Matching DiT and 6-group 3D MotionVAE.</figcaption>
</figure>

### Why three distinct components beat one monolith

1. **The Semantic Planner (Thinker)** resolves everything sign language grammar needs *before* a hand moves: six-way event status (`AFFIRMED`, `NEGATED`, `NOT_YET`, `PROHIBITED`, `UNSPECIFIED`, `NOT_REQUIRED`), who acts on whom (reversing Cantonese passives like 「病人畀醫生轉介」 cleanly into `Doctor → Patient`), and which spatial loci and non-manual facial markers belong to each clause. Removing brittle regex splitters eliminated failures on everyday unpunctuated mobile messages (such as 「我今日仲未食午飯唔使等我」).
2. **The 128-D Discourse Interface** packs explicit grammatical state directly into the motion generator: 6 hard status bits, 6 calibrated probabilities, 5 authentic HKSL non-manual flags, 7-slot 3D spatial loci (`SIGNER`, `ADDRESSEE`, `L1`, `R1`, `L2`, `R2`, `CENTER`), and 8 relation types. Rather than pasting artificial expressions on top of finished animations, the motion generator learns how grammar shapes posture, gaze, brow, and rhythm from the ground up.
3. **The 3D Motion Stack (`32M` CFM DiT + `10M` MotionVAE)** operates entirely in a continuous 112-D latent space decoded into 55-bone 6D rotations (`rot6d`) plus 52 ARKit facial blendshapes at 30 FPS — keeping finger kinematics smooth, anatomically bounded, and small enough (**~79 MB** combined) to run in milliseconds on a phone.

---

## 2. Post-Training & Alignment: Three Lessons from Solving Cantonese Grammar

Before touching 3D motion, we tested unmodified open-weight language models on Hong Kong Cantonese sign-planning diagnostics and uncovered a striking failure mode.

Out of the box, `Qwen3.5-4B` understood colloquial Cantonese far better than `Qwen3-4B` (**161/178** vs **148/178** on natural sentences). Yet when asked to distinguish **NOT_YET** (*hasn’t happened yet*) from **NEGATED** (*did not happen*) across 60 languages, `Qwen3.5-4B` collapsed to **15/60 (25%)** — misclassifying **42 out of 60** “not yet” sentences as plain negation.

Fixing that cliff taught us three general post-training lessons that shaped every tier of OpenDeaf1:

### Lesson 1: Surgical adaptation beats heavy fine-tuning
A targeted low-rank MLP adaptation on **3,904** balanced, strictly zero-overlap training examples lifted `Qwen3.5-4B` from **323 → 357 / 360 (99.2%)** on Cantonese status (**60/60** on *not yet*), pushed wording-invariant agreement from **291 → 353 / 360**, recovered 60-language *not yet* from **15 → 56 / 60**, and raised structured event extraction F1 from **0.000 → 0.7634** — all while preserving general Cantonese fluency (**162/178**).

### Lesson 2: Counterfactual traps belong in Preference Optimization (SimPO), not SFT
Real Hong Kong Cantonese is packed with polarity traps: idioms containing negative characters that mean the *opposite* (**不斷進步** *“constantly improving”*, **無問題** *“no problem”*, **唔該晒** *“thank you”*, **不妨** *“might as well”*), double negations (**唔係唔食藥** *“not refusing medicine”*), conditionals (**除非…否則…**), passive voice flips, and numeral minimal pairs (`HK$12,500` vs `HK$250,000`).

We built a deterministic generator producing **744** zero-overlap counterfactual pairs covering all five trap families — and ran a direct ablation:

| Training Strategy (4B Backbone) | Held-Out Spoken F1 | Directed-Event F1 (`833`) | Empty-Sentence Errors | 60-Language Status (`/360`) |
| --- | ---: | ---: | ---: | ---: |
| Balanced SFT Only *(Baseline Champion)* | **0.7356** | **0.7634** | 49 | **327** |
| Mixing 744 Counterfactuals directly into SFT *(Negative Ablation)* | 0.6753 *(-0.060)* | 0.7429 | **20** *(-59%)* | 317 *(-10)* |

**Why SFT failed here:** Mixing 744 single-letter classification traps into SFT cut empty-sentence hallucinations by more than half, **but diluted the structured event-extraction training ratio from 63.1% down to 53.0%**, pulling spoken F1 down by 6 full points.

Moving those exact 744 pairs *out* of SFT and into **Simple Preference Optimization (SimPO)** — where each trap enforces a contrastive margin between `chosen` and `rejected` without distorting structured output priors — gave us the best of both worlds. On our distilled 0.8B model, SimPO actually yielded **fewer status errors (`29 vs 33`), fewer false assertions (`7 vs 11`), and half as many empty-sentence hallucinations (`24 vs 49`) as our 4B SFT-only champion.**

### Lesson 3: Cross-template distillation & the 44× capacity gap
Because `Qwen3.5-0.8B`, `Qwen3.5-4B`, and `Qwen4-35B-A3B` share a **100% bit-for-bit identical 248,077-token vocabulary**, we can distill sparse **Top-32 teacher logits** (`5.58 MB` across `16,514` target token positions) directly into the 0.8B edge student using a combined **Teacher-Aligned On-Policy Distillation (`0.25 CE + 0.25 FwdKL + 0.50 RevKL`) + `0.20` Counterfactual SimPO** objective. Even when the 35B teacher uses a different system chat template than the 0.8B student, we run each model on its native prompt template and align logits 1-to-1 strictly over the identical `answer + EOS` target span.

Comparing 4B-distilled (`v1`) vs 35B-distilled (`v2`) students revealed an instructive scaling law:
- Jumping to the 35B Pro teacher lifted the 0.8B student by **+20 points** on wording-invariant Cantonese status (**294 → 314 / 360** — beating *three* different 4B models!), **+9 points** on 60-language status (**297 → 306 / 360**), **+7** on actor direction, and **+1.10 F1** on the 833-sentence directed-event suite (**0.7383**).
- **Honest trade-off:** Spanning a **44× parameter gap** (`35B → 0.8B`) made `v2` more conservative on short colloquial utterances (`0.5833` vs `v1`’s `0.6575` on held-out spoken events, while keeping `85/107` exact matches and only `4` empty errors). This matches known teacher-student capacity-gap effects and points directly to progressive `35B → 4B → 0.8B` teacher-assistant distillation as our next experiment.

---

## 3. Real-Time 3D Motion: 4-Step Shortcut Flow Matching

A strong semantic planner only helps if the 3D motion generator actually responds to it. Instead of running slow 20–50 step diffusion or bolting rule-based expression overlays onto finished animations, we train our 32M-parameter **Conditional Flow Matching (CFM) DiT** with straight-line optimal transport paths from Gaussian noise to 112-D motion latents, upgraded with four targeted improvements:

1. **Native Semantic & Discourse Conditioning:** Direct cross-attention to Layer-24 hidden states of our adapted Cantonese planner plus zero-initialized residual injection of the 128-D `discourse_state` vector (with 20% classifier-free dropout).
2. **Opposite-Status Contrastive Pairs:** Within each training batch, contrastive foils explicitly pair minimal-contrast statuses (`NEGATED ↔ NOT_YET`, `PROHIBITED ↔ NOT_REQUIRED`) so the generator learns sharp, visually legible grammatical differences.
3. **1.5× Facial Loss Weighting:** Prioritizes brow, eye, and mouth articulation where HKSL grammatical cues live.
4. **4-Step Shortcut Distillation with Frozen Timing:** Distilling the 10-step teacher down to **4 ODE steps** while strictly freezing all 9 tensors of the duration predictor (`0.0` parameter drift) preserves natural signing cadence and eliminates speed-up jitter.

Evaluated blind across **96 held-out 3D validation clips** (using *predicted* duration, never oracle ground-truth length) plus **24 Cantonese `冇` vs `仲未` minimal contrast pairs** with post-hoc facial overlays switched completely off:

| 3D Motion Metric (96 Held-Out Clips · Predicted Duration) | Legacy `Qwen3-4B` (10-Step) | Adapted `OpenDeaf-4B` (10-Step Teacher) | **`OpenDeaf-Motion-32M` (4-Step Shortcut)** |
| --- | ---: | ---: | ---: |
| Body Joint Error MPJPE *(mm, lower is better)* | 91.42 | 85.15 | **84.11** *(-8.0%)* |
| Hands Joint Error MPJPE *(mm)* | 91.39 | 87.31 | **86.26** *(-5.6%)* |
| Fingertips Error MPJPE *(mm)* | 114.09 | 109.10 | **107.59** *(-5.7%)* |
| Continuous Sentence Body MPJPE *(mm)* | 92.77 | 84.12 | **82.85** *(-10.7%)* |
| Isolated Sign Retrieval R@1 *(higher is better)* | 34.6% | 38.5% | **42.3%** *(+7.7 pt)* |
| Body Self-Penetration *(mm)* | 0.0 | 0.0 | **0.0** |
| Native `冇` vs `仲未` Facial L2 Contrast *(no overlay)* | — | 0.3180 | **0.2981** *(94% retained)* |
| Generation Latency per Clip *(DGX Spark)* | 131.8 ms | 131.8 ms | **36.5 ms** *(3.61× faster)* |

Remarkably, the 4-step Shortcut student outperformed its own 10-step teacher across **every single geometric and retrieval metric** while running **3.61× faster** — averaging **36.5 ms** on DGX Spark and **17.25 ms** (for 90 frames = 3.0 seconds of 3D signing) on Apple Silicon CoreML.

---

## 4. Evaluation Protocol & Complete Benchmark Results

To prevent benchmark contamination or cherry-picking, every model in the OpenDeaf1 family is evaluated on the **exact same frozen, zero-overlap evaluation suites** (verified 0% string and template overlap against all training data):

| Benchmark Suite | Size | What It Measures |
| --- | ---: | --- |
| **Cantonese Status Consistency** | 360 × 2 wordings | Six-way grammatical status (`AFFIRMED`, `NEGATED`, `NOT_YET`, `PROHIBITED`, `UNSPECIFIED`, `NOT_REQUIRED`) tested under two distinct instruction wordings; reports both individual accuracy and strict wording-invariant intersection. |
| **60-Language Grammatical Status** | 360 probes | Cross-lingual generalization of the same 6-way status distinction across 60 languages (6 balanced probes per language), tracking `NOT_YET → NEGATED` confusion. |
| **Natural Cantonese Comprehension** | 178 items | Daily conversation, Hong Kong radio transcripts, and long multi-clause utterances verifying zero catastrophic forgetting of everyday language. |
| **60-Language Actor Direction** | 360 probes | Identifying who performs an action and who receives it across active, passive, and reversed-role constructions. |
| **Held-Out Spoken Event Extraction** | 107 utterances | Strict structured extraction F1 on real spoken Hong Kong Cantonese (including 70 empty/no-event negatives to catch hallucinations). |
| **Directed-Event Benchmark** | 833 sentences | Large-scale strict F1 across HKCanCor, UD Cantonese, parallel corpora, and grammatical minimal pairs. |

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 332" width="100%" role="img" aria-label="Grouped horizontal bar chart comparing OpenDeaf1 model tiers against base Qwen models across Cantonese status intersection, 60-language status, and 833-sentence directed event F1" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <text x="18" y="24" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">OpenDeaf1 Full Family — Frozen Zero-Overlap Benchmarks</text>
  <rect x="18" y="34" width="9" height="9" rx="2" fill="var(--link)" />
  <text x="32" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">Cantonese Status Both (/360)</text>
  <rect x="195" y="34" width="9" height="9" rx="2" fill="#188c7c" />
  <text x="209" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">60-Language Status (/360)</text>
  <rect x="358" y="34" width="9" height="9" rx="2" fill="var(--accent)" />
  <text x="372" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">Directed-Event F1 (833)</text>
  <text x="18" y="76" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen3.5-0.8B (Base)</text>
  <rect x="192" y="60" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="60" width="144" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="67" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">118/360</text>
  <rect x="192" y="70" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="70" width="155" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="77" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">127/360</text>
  <rect x="192" y="80" width="440" height="7" rx="3.5" fill="var(--foam)" />
  <text x="642" y="87" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">0.0000</text>
  <text x="18" y="114" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-0.8B v1 (4B T)</text>
  <rect x="192" y="98" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="98" width="359" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="105" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">294/360</text>
  <rect x="192" y="108" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="108" width="363" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="115" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">297/360</text>
  <rect x="192" y="118" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="118" width="320" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="125" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">0.7273</text>
  <text x="18" y="152" fill="#188c7c" font-size="11" font-weight="650" font-family="var(--sans)">OpenDeaf1-0.8B v2 (35B T)</text>
  <rect x="192" y="136" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="136" width="384" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="143" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">314/360</text>
  <rect x="192" y="146" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="146" width="374" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="153" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">306/360</text>
  <rect x="192" y="156" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="156" width="325" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="163" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">0.7383</text>
  <text x="18" y="190" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen3.5-4B (Base)</text>
  <rect x="192" y="174" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="174" width="356" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="181" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">291/360</text>
  <rect x="192" y="184" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="184" width="336" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="191" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">275/360</text>
  <rect x="192" y="194" width="440" height="7" rx="3.5" fill="var(--foam)" />
  <text x="642" y="201" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">—</text>
  <text x="18" y="228" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-4B (Live Bridge)</text>
  <rect x="192" y="212" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="212" width="431" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="219" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">353/360</text>
  <rect x="192" y="222" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="222" width="400" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="229" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">327/360</text>
  <rect x="192" y="232" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="232" width="336" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="239" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">0.7634</text>
  <text x="18" y="266" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen4-35B-A3B (Base)</text>
  <rect x="192" y="250" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="250" width="429" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="257" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">351/360</text>
  <rect x="192" y="260" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="260" width="418" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="267" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">342/360</text>
  <rect x="192" y="270" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="270" width="154" height="7" rx="3.5" fill="var(--accent)" opacity="0.65" />
  <text x="642" y="277" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">0.3506</text>
  <text x="18" y="304" fill="var(--link)" font-size="11.2" font-weight="700" font-family="var(--sans)">OpenDeaf1-35B-A3B Pro</text>
  <rect x="192" y="288" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="288" width="439" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="295" fill="var(--link)" font-size="9.5" font-weight="700" font-family="var(--mono)">359/360</text>
  <rect x="192" y="298" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="298" width="435" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="305" fill="#188c7c" font-size="9.5" font-weight="700" font-family="var(--mono)">356/360</text>
  <rect x="192" y="308" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="308" width="355" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="315" fill="var(--accent)" font-size="9.5" font-weight="700" font-family="var(--mono)">0.8059</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>Figure 2.</strong> Scaling across the OpenDeaf1 family on identical frozen, zero-overlap evaluation suites. Notably, the distilled <code>0.8B v2</code> mobile model outperforms unadapted <code>Qwen3.5-4B</code> (5× larger) on both Cantonese status consistency and 60-language grammatical status, while <code>OpenDeaf1-35B-A3B Pro</code> reaches near-ceiling status accuracy (99.7% / 98.9%) and crosses 0.80 F1.</figcaption>
</figure>

### Full Sealed Scoreboard

| Model | Cant. Status Orig `/360` | Cant. Status Cant `/360` | Cant. Status Both `/360` | 60-Lang Status `/360` (`NOT_YET`) | Natural `/178` | Spoken F1 (`107`) | Directed-Event F1 (`833`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Qwen3.5-0.8B` *(Base)* | 137 | 133 | 118 | 127 (`11`) | 123 | 0.0000 | 0.0000 |
| **`OpenDeaf1-0.8B` v1** *(4B Teacher)* | 316 | 306 | 294 | 297 (`50`) | 136 | **0.6575** | 0.7273 |
| **`OpenDeaf1-0.8B` v2** *(35B Teacher)* | **324** | **322** | **314** | **306** (`54`) | **139** | 0.5833 | **0.7383** |
| `Qwen3-4B` *(Base)* | 308 | 284 | 260 | 310 (`57`) | 148 | 0.0000 | — |
| `Qwen3.5-4B` *(Base)* | 323 | 327 | 291 | 275 (`15`) | 161 | 0.0000 | — |
| **`OpenDeaf1-4B`** *(Live Bridge)* | 357 | 356 | 353 | 327 (`56`) | 162 | 0.7356 | 0.7634 |
| `Qwen4-35B-A3B` *(Base)* | 357 | 353 | 351 | 342 (`57`) | 169 | 0.2083 | 0.3506 |
| **`OpenDeaf1-35B-A3B` Pro** | **359** | **360** | **359** | **356** (`58`) | **170** | **0.7470** | **0.8059** |

On **`OpenDeaf1-35B-A3B` Pro**, Cantonese status reached **360/360 (100%)** on Cantonese wording and **359/360 (99.7%)** across both wordings (**0** shared errors, **60/60** exact `冇` vs `仲未` pairs, **59/60** all six classes twice); 60-language status scored `[60, 59, 58, 59, 60, 60]` (**98.9%**); 60-language actor direction hit **344/360 (95.6%)**; natural Cantonese even *improved* over the base model (**170/178**); and the 833-sentence directed-event suite crossed 0.80 for the first time (**0.8059 F1**, **723/833** exact, **0.9738** grammar F1, only **2** wrong actor-recipient pairs out of 833).

---

## 5. Systems Engineering: From Airplane-Mode iPhone to Official Government PDFs

A foundation model only matters if people can actually run it where life happens — offline on a subway, cheaply on a desktop GPU, and safely on real civic documents.

### A. 100% Offline Apple Silicon (`588 MB`, `~85 ms` end-to-end)
We package the vision-stripped, LoRA-merged 0.8B planner (`MLX 4-bit`, **423.5 MB**), 4-step `MotionCFMStep.mlpackage` (`CoreML FP16`, **59.0 MB**), 55-bone + 52-face `MotionVAEDecode.mlpackage` (`CoreML FP32` exact geometry, **20.5 MB**), and our 4,234-sign HKSL civic lexicon (**63.2 MB**) into a single SHA-256 verified **`588.11 MB`** Apple-native bundle (`OpenDeaf1-0.8B-v2-Apple.opendeaf`).

Measured completely offline on Apple Silicon Metal + CoreML (zero network):
- **Planner:** loads in `0.81 s`, steady latency **`~77 ms`**, scoring **`6/6` (100%)** across all six Hong Kong Cantonese grammatical classes — including defeating the false-negation idiom *「公司不斷進步」* (`→ AFFIRMED`) and distinguishing *「仲未食飯」* (`→ NOT_YET`), *「冇去過醫院」* (`→ NEGATED`), and *「你食咗飯未呀？」* (`→ UNSPECIFIED`).
- **3D Motion Synthesis:** **17.25 ms** (4-step CFM) + **6.17 ms** (VAE decode, `0` NaN, exact `(1, 90, 52)` blendshapes) = **23.4 ms** for 3.0 seconds of 30 FPS 3D signing.
- **iOS Runtime:** `OfflineBundleManager.swift` verifies `MANIFEST.sha256` with streaming `CryptoKit.SHA256`, loads CoreML across Apple Neural Engine + GPU, and exposes an Airplane Mode switch inside the app.

### B. Training a 106 GB MoE in Pure BF16 on One Desktop Machine
How did we post-train a `105.84 GiB` Mixture-of-Experts flagship in **pure unquantized BF16** on a single 121.7 GiB **DGX Spark** without turning off our live iPhone bridge?

Inspecting the 33 safetensors shards showed that **`38.15 GiB`** is a read-only hashed n-gram Per-Layer Embedding (PLE) table, and **`2.43 GiB`** is unused vision/MTP heads — leaving **`65.26 GiB`** for the entire 35B neural language model (256 routed experts, 40 shared experts, 40 hybrid-attention layers, and embeddings). By streaming only deduplicated batch rows of the PLE table directly from NVMe via `os.pread` (`0.00 GiB` RAM) and evicting Linux page cache per shard with `posix_fadvise(POSIX_FADV_DONTNEED)`, the model loaded in **122.85 s** (`peak CUDA = 71.91 GB`, `19 GiB` free headroom), completed all **488 SFT + SimPO steps in 77 minutes** with **0 NaN** (`loss 0.8901 → 0.00257`), and shadow-merged LoRA weights across only the 8 modified shards in **13.25 s** (zero-copy symlinking the other 25 untouched shards).

### C. High-Stakes Official Government PDFs (`20.6 ms`)
Daily conversation is only half of Deaf accessibility. Citizens also navigate hospital discharge summaries, Elderly Health Care Voucher leaflets, housing notices, and legislative documents packed with exact amounts (`HK$2,000`, `HK$12,500`), dates, hotlines, and legal conditions (`除非…否則…`).

Our Apache-2.0 clean-room document translation engine pairs the semantic planner with three deterministic guardrails:
1. **Zero-Float Exact Rational Quantities:** Decomposes currencies, dates, ages, and dosages into bijective base-10,000 HKSL sign units so a neural model can never hallucinate `HK$12,500` into `HK$25,000`.
2. **Immutable Character-Span Provenance:** Every translated clause links back to exact Unicode `[lo, hi)` offsets in the source PDF, alongside non-destructive Hong Kong privacy (PCPD) PII indexing.
3. **Fail-Closed Verification (`V1–V6`):** Medical dosages, legal obligations, or ambiguous pronouns automatically trigger a visible safety banner or abstain to a qualified human interpreter.

Uploaded end-to-end to our live Spark bridge, a **real 4-page Hong Kong Department of Health Elderly Health Care Voucher official PDF (853 KB)** parsed in **20.6 ms** into **11 structural blocks → 190 clauses → 129 verified quantity obligations** (`2023 年 11 月 13 日`, `65 歲`, `11 個`, `一年`), with all safety checks green.

---

## 6. Why Open Weights — and What Still Has to Be Earned

Closed cloud signing APIs can render impressive promotional videos, but public accessibility runs straight into two structural walls:

1. **Privacy:** Public hospitals, banks, and government bureaus cannot ship citizen medical records or confidential notices to an opaque third-party cloud. Open weights running air-gapped inside an institution’s own server — or offline on a Deaf user’s phone — solve privacy at the architecture level.
2. **Public Accountability:** When an assistive system reverses a negation or drops a zero on a medication dose, Deaf communities have the right to inspect the clause plan, source span, and benchmark failure modes rather than trust a black box.

That principle guides **[opendeaf.ai](https://opendeaf.ai/)**: keeping offline personal/family apps and open model weights on **[Hugging Face](https://huggingface.co/OpenDeaf)** **free forever**, offering self-serve hosted API access to **`OpenDeaf1-35B-A3B` Pro** for developers and media creators, and partnering with hospitals, schools, and broadcasters on air-gapped deployments.

### Honest Limitations: What We Have *Not* Proven Yet

Every single evaluation artifact in our repository carries an explicit metadata flag:

```json
"human_or_deaf_validation": false
```

Automated joint error (MPJPE), retrieval R@1, and frozen semantic F1 prove that our engineering loop is real and improving quickly. **They do not prove that native Hong Kong Deaf signers find the signing natural, culturally faithful, and effortless to read without captions.** Until Hong Kong Deaf signers and certified HKSL interpreters formally evaluate, critique, and co-design these models directly, **OpenDeaf remains clearly labelled as a research and assistive preview — never a substitute for qualified human interpreters in medical, legal, or emergency settings.**

If you are a Hong Kong Deaf signer, certified HKSL interpreter, Deaf NGO, accessibility researcher, or ML engineer who wants to test our models and tell us honestly what is still broken, visit **[opendeaf.ai](https://opendeaf.ai/)**, review our [Data &amp; Ethics Charter](https://opendeaf.ai/charter/), or join the [Blind Evaluation Portal](https://opendeaf.ai/eval/) — open accessibility infrastructure only succeeds when it is built *with* the community it serves.

---

<details>
<summary><strong>Technical Appendix: Reproducibility, Internal Run IDs &amp; CoreML Compiler Notes</strong></summary>

For AI researchers inspecting our audit logs or reproducing runs, here is the exact mapping between public model names and internal experiment artifacts:

- **Semantic Planner Checkpoints:**
  - `OpenDeaf1-4B` → `r30m17` (Qwen3.5-4B MLP LoRA on `3,904` balanced `status30.json` rows; rejected counterfactual-SFT ablation → `r31m17`).
  - `OpenDeaf1-0.8B` v1 → `taopd08b` (`5.31M` LoRA params, 976 steps, `0` NaN, loss `3.9161 → 0.00945`, distilled from 4B `r30m17` Top-32 logits + 744 SimPO pairs).
  - `OpenDeaf1-0.8B` v2 → `taopd08bv2` (`5.31M` LoRA params, 976 steps, `0` NaN, loss `3.9385 → 0.0755`, SHA-256 `ca5bdc1f…`, cross-template distilled from `od1pro35`).
  - `OpenDeaf1-35B-A3B` Pro → `od1pro35` (`16.22M` FP32 LoRA across 220 `shared_expert` + attention projections, 488 steps in `4,625.2 s`, `0` NaN, SHA-256 `ca8eabbf…`, evaluated via native vLLM in `645.1 s`).
- **Frozen Evaluation Suite Mapping:** Cantonese Status Consistency → `status-26` (360 × 2); 60-Language Status / Actor / Natural / Spoken → `app-24` + `spoken-20-held`; Directed-Event 833 → `transfer-18-extra`.
- **Clean-Room Civic Data Firewall:** Harvested `42/42` live bilingual `info.gov.hk` full-body press releases (paired via exact second-level timestamp matching across adjacent EN/ZH IDs), `75` `DATA.GOV.HK` civic datasets (`620` resources), and `40` LegCo Hansard/Questions records — verified **155/155 Tier-A**, **0** license violations.
- **Three Apple CoreML (`coremltools 9.0` + PyTorch 2.16) Fixes:**
  1. Replaced removed `torch.jit.trace` with `torch.export.export()` + `core_aten_decompositions()` plus an FX pass rewriting `aten.__and__ → logical_and` and decomposing `logit(x) → log(x / (1 - x))`.
  2. Kept `MotionCFMStep.mlpackage` in `FLOAT16` while setting `MotionVAEDecode.mlpackage` to `FLOAT32` compute so Rodrigues / Gram-Schmidt `rot6d` hand normalization never underflows to `NaN` (`root_xyz` max abs diff `5.8e-5`, `rot6d` `0.0080`).
  3. Stripped zero-length `(1, 90, 0)` slice inputs from `aten.cat` in FX so CoreML MIL `slice_by_index` stops inflating 52 ARKit blendshapes to 53 (`face_weights` exact `(1, 90, 52)`, max abs diff `3.9e-4`).
- **Earlier Chronological Build Notes & Early Video Demos:** [OpenDeaf Build Log (15 Dec 2026)](/writing/2026-12-15-opendeaf/).

</details>
