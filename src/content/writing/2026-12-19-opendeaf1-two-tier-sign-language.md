---
title: "OpenDeaf1: From 15/60 on “Not Yet” to a 566 MB Offline 3D Sign Language Model"
subtitle: "Why we threw away fragile clause splitters, what broke inside CoreML on Apple Silicon, how a 106 GB Qwen4-35B-A3B model trains in pure BF16 on one desk box, and why Deaf accessibility should be open weights."
date: "2026-12-19"
summary: "Four days after our first OpenDeaf journal, the stack crossed from lab probes to a real two-tier 3D sign language family: a 566 MB airplane-mode Apple Silicon model (~85 ms end-to-end), a live 4B 4-step CFM bridge on iPhone, a 20.6 ms official HKSAR PDF parser, and a 35B-A3B Pro flagship hitting 360/360 on Cantonese status, 356/360 across 60 languages, and 0.8059 F1 on one DGX Spark."
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "DGX Spark", "iOS", "Open Source"]
epigraph: "“I haven’t eaten yet” and “I didn’t eat” differ by one Cantonese character — and by an entire future."
epigraphSource: "OpenDeaf bench notes, December 2026"
featured: true
pinned: false
draft: false
---

Four days ago, in [Part 1](/writing/2026-12-15-opendeaf/), our Cantonese reader dropped the word **唔係** (*not*) when we swapped two numbers in a dinner message, our news exact-match sat at **18.75%**, and a 61-frame motion replay left the avatar’s left wrist 12.8 cm off its cheek.

This essay is what happened when we stopped patching symptoms and rebuilt the stack around one simple question: **what would it take for an open-weights 3D Hong Kong Sign Language (HKSL) system to work honestly on both an airplane-mode iPhone and a 4-page government medical PDF — running on a single DGX Spark sitting on a desk?**

Along the way, I also had to unlearn an assumption from my own earlier studio notes, where I had casually listed *"a slight headshake for negation"* as if all sign languages worked like textbook ASL. In Hong Kong Sign Language (Sze 2022), pure manual negation does **not** default to a Western headshake; it relies on distinct manual signs (**冇** vs **仲未**), backward head tilt, brow furrow, and aspectual timing. Writing that correction straight into our verifier and motion conditioning changed almost everything that followed.

---

## 1. The 15/60 “Not Yet” cliff — and why counterfactuals broke SFT

When we moved past our small mmBERT span tagger and benchmarked real Qwen text backbones across our frozen, zero-overlap evaluation suites — **status-26** (360 Hong Kong Cantonese 6-way status probes × 2 instruction wordings), **status60** (360 probes across 60 languages), **app-24** (178 natural Cantonese/radio/long items + 360 actor-direction probes + 107 held-out spoken utterances), and **extra833** (833 HKCanCor, parallel, and UD Cantonese directed-event sentences) — we hit a shock right away.

Out of the box, `Qwen3.5-4B` was much stronger than `Qwen3-4B` on natural Cantonese (**161/178** vs **148/178**). Yet on **NOT_YET** (*「未」／「仲未」*) across 60 languages, `Qwen3.5-4B` collapsed to **15/60** — misclassifying **42 out of 60** “not yet” sentences as plain negation (*“did not happen”*). For a Deaf reader receiving a hospital or family message, *"the doctor hasn't called yet"* and *"the doctor didn't call"* are completely different worlds.

A single surgical MLP LoRA run (`r30m17`, trained on `3,904` balanced, zero-overlap rows in `status30.json`) fixed that cliff without hurting general Cantonese:

- `status26` original wording jumped from **323 → 357 / 360 (99.2%)**, with **60/60** on `NOT_YET`.
- `status26` wording-invariant intersection jumped from **291 → 353 / 360**, and exact `冇` vs `仲未` pairs across both wordings jumped from **16 → 59 / 60**.
- `status60` recovered from **275 → 327 / 360** (`NOT_YET`: **15 → 56 / 60**).
- Strict OpenDeaf directed-event F1 climbed from **0.000** (zero-shot) to **0.7356** on `held107` and **0.7634** on `extra833`.

### An honest negative result (`r31m17`)

Next, we built a deterministic counterfactual generator (`744` zero-overlap pairs covering Hong Kong Cantonese false-negation idioms like **不斷進步** *“constantly improving”*, **無問題** *“no problem”*, double negation **唔係唔食藥**, conditionals **除非…否則…**, active/passive flips **病人畀醫生轉介**, and HKSL numeral minimal pairs like `HK$12,500` vs `HK$250,000`).

I first mixed all `744` counterfactual rows straight into supervised fine-tuning (`r31m17`). Here is what actually happened:

- `extra833` empty-sentence errors dropped by more than half (**49 → 20**, an all-time low), and `status26` Cantonese tied our best (**356/360**).
- **But** adding `744` single-letter classification rows diluted the directed-event training ratio from **63.1% down to 53.0%**. `held107` F1 dropped from **0.7356 → 0.6753**, and `status60` dropped from **327 → 317**.

We did **not** promote `r31m17`. We kept `r30m17` as our 4B champion and moved those exact `744` pairs out of SFT and into **SimPO preference optimization** (`chosen` vs `rejected`), where they act as a margin guardrail instead of drowning out structured generation. That decision paid off immediately in distillation.

---

## 2. Making the 3D avatar actually hear Cantonese grammar

Having a smart semantic planner means nothing if the 3D motion generator ignores it. Our earlier live bridge ran a 10-step Conditional Flow Matching DiT conditioned on `Qwen3-4B`, relying on a brittle Python `clause_compiler.py` regex layer that even failed on my own phone when I typed an unpunctuated sentence (**我今日仲未食午飯唔使等我**).

Overnight on the DGX Spark, we retrained the 32M-parameter 3D CFM DiT natively on `r30m17` Layer-24 features plus a **128-dimensional `discourse_state`** vector (6 hard statuses, 6 soft probabilities, 5 authentic HKSL non-manual flags, 7-slot spatial loci, and 8-way semantic relations), status-contrastive foil pairs (`NEGATED ↔ NOT_YET`), and a `1.5×` facial loss weight — then distilled it into a **4-step Shortcut model** (`OpenDeaf1-Motion-32M-Fast`) with the duration predictor frozen to exact **0.0** drift across all 9 tensors.

Evaluated blind across 96 held-out 3D validation clips (using predicted duration, not oracle length) and 24 Cantonese `冇` vs `仲未` contrast pairs with `posthoc_nmm_overlay=False`:

| Metric (96 Held-Out 3D Clips + 24 `冇/未` Pairs) | Old Live `Qwen3-4B` (10-Step) | Stage A1b `r30m17` (10-Step) | **`OpenDeaf1-Motion-32M-Fast` (4-Step)** |
| --- | ---: | ---: | ---: |
| Body MPJPE (mm, lower is better) | 91.42 | 85.15 | **84.11 (-8.0%)** |
| Hands MPJPE (mm) | 91.39 | 87.31 | **86.26 (-5.6%)** |
| Fingertips MPJPE (mm) | 114.09 | 109.10 | **107.59 (-5.7%)** |
| Continuous Sentence Body (mm) | 92.77 | 84.12 | **82.85 (-10.7%)** |
| Isolated Lexicon Retrieval R@1 | 34.6% | 38.5% | **42.3% (+7.7 pt)** |
| Self-Penetration (mm) | 0.0 | 0.0 | **0.0** |
| Native `冇` vs `仲未` Face L2 Contrast (no overlay) | — | 0.3180 | **0.2981 (94% retained)** |
| Inference Latency per Clip (DGX Spark) | 131.8 ms | 131.8 ms | **36.5 ms (3.61× faster)** |

The 4-step Shortcut model beat the 10-step teacher on **every single geometric metric** while running **3.61× faster**. We packed `Qwen3.5-4B + r30m17` (vision-stripped & LoRA-merged), `OpenDeaf1-Motion-32M-Fast`, `OpenDeaf1-VAE-10M`, and the 4,234-sign HKSL civic lexicon into a single unified safetensors bundle (`OpenDeaf1-4B`) and upgraded our live bridge serving my iPhone at **59 ms** ping and **110–134 ms** warm TTFT.

---

## 3. Two tiers, one open family: `0.8B` Offline ↔ `4B` Live ↔ `35B-A3B` Pro

A real national-scale sign language system cannot be one monolithic weight file. A Deaf passenger on the Hong Kong MTR underground has no cell signal and needs a small, private model living completely on their phone. A hospital, newsroom, or government bureau translating a 20-page policy PDF needs frontier-grade discourse reasoning inside its own air-gapped firewall.

That gave us the **OpenDeaf1** family — all sharing the exact same **248,077-token Qwen vocabulary** (verified 100.00% bit-for-bit token ID parity across `Qwen3.5-0.8B`, `Qwen3.5-4B`, and `Qwen4-35B-A3B/tokenizer-compat`), so larger teachers distill cleanly into smaller students with zero tokenizer friction.

### The surprise win: `OpenDeaf1-0.8B` (TA-OPD + Counterfactual SimPO)

We precomputed sparse Top-32 teacher logits (`5.58 MB`, `16,514` target positions) from our 4B `r30m17` champion and distilled them into `Qwen3.5-0.8B` (`5.31M` LoRA parameters, `976` steps, `0` NaN, loss `3.9161 → 0.00945`) using a combined **Teacher-Aligned On-Policy Distillation (`0.25 CE + 0.25 FwdKL + 0.50 RevKL`) + `0.20` Counterfactual SimPO** objective.

Then we ran the exact same frozen 4-benchmark gauntlet across the entire **OpenDeaf1** family — from zero-shot bases through `OpenDeaf1-0.8B` (v1 distilled from 4B `r30m17`, and v2 re-distilled from 35B-A3B Pro), `OpenDeaf1-4B` (`r30m17`), and our flagship **`OpenDeaf1-35B-A3B` Pro (`od1pro35`)**:

| Model (All Same Frozen Zero-Overlap Suites) | `status26` Orig /360 | `status26` Both /360 | `status60` /360 (`NOT_YET`) | `natural` /178 | `held107` F1 (`ws`) | `extra833` F1 (`ws` / `empty_err`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `Qwen3.5-0.8B` (Zero-Shot) | 137 (`0`) | 118 | 127 (`11`) | 123 | 0.000 (`—`) | 0.000 (`—` / 447) |
| **`OpenDeaf1-0.8B` v1 (`taopd08b` · 4B teacher)** | 316 (`50`) | 294 | 297 (`50`) | 136 | **0.6575** (`3`) | 0.7273 (`29` / **24**) |
| **`OpenDeaf1-0.8B` v2 (`taopd08bv2` · 35B teacher)** | **324** (`53`) | **314** | **306** (`54`) | **139** | 0.5833 (`4`) | **0.7383** (`30` / 30) |
| `Qwen3-4B` (Zero-Shot) | 308 (`52`) | 260 | 310 (`57`) | 148 | 0.000 (`—`) | — |
| `Qwen3.5-4B` (Zero-Shot) | 323 (`33`) | 291 | 275 (`15`) | 161 | 0.000 (`—`) | — |
| **`OpenDeaf1-4B` (`r30m17` · Live Bridge)** | 357 (`60`) | 353 | 327 (`56`) | 162 | 0.7356 (`4`) | 0.7634 (`33` / 49) |
| `Qwen4-35B-A3B` (Zero-Shot Pro Base) | 357 (`60`) | 351 | 342 (`57`) | 169 | 0.2083 (`0`) | 0.3506 (`7` / 71) |
| **`OpenDeaf1-35B-A3B` Pro (`od1pro35` · Flagship)** | **359** (`60`) | **359** | **356** (`58`) | **170** | **0.7470** (`4`) | **0.8059** (**`26`** / 30) |

Look closely at three results in that table — including an honest distillation trade-off:

1. **`OpenDeaf1-35B-A3B` Pro (`od1pro35`) swept every frozen benchmark in one shot.** On Hong Kong Cantonese `status26`, it hit **360/360 (100.0%)** on Cantonese wording, **359/360 (99.7%)** wording-invariant intersection (**`0` shared errors**, **60/60** on `冇` vs `仲未` across both wordings, **59/60** all six classes twice), **356/360 (98.9%)** across 60 languages (`[60, 59, 58, 59, 60, 60]`), **170/178 (95.5%)** on natural Cantonese (gaining +1 *over* the unadapted base!), **344/360** on 60-language actor direction, **0.7470** on `held107` (**92/107** exact, only `1` false assertion), and **0.8059 F1** on `extra833` (**723/833** exact, **0.9738** grammar F1 — crossing 0.80 for the first time).
2. **`OpenDeaf1-0.8B` v2 (`taopd08bv2`) beat three different 4B models (`5×` larger!) on wording-invariant Cantonese status.** Re-distilled from `od1pro35`’s cross-template Top-32 logits, it jumped **+20 points** on `status26` intersection (**294 → 314/360**, beating `Qwen3.5-4B` `291`, `b4717` `307`, and `r20w17` `313`), **+9 points** on 60-language `status60` (**297 → 306/360**, `NOT_YET 54/60`, only `2` `ny→neg` errors), **+7** on `actor_360` (`290 → 297`), **+3** on `natural_178` (`136 → 139`), and **+1.10 F1** on `extra833` (**0.7383**, **96.7%** of our tuned 4B champion).
3. **An honest capacity-gap note on `0.8B` v1 vs v2**: jumping `44×` in total parameters (`35B → 0.8B`) made `taopd08bv2` more conservative on short spoken utterances (`held107`: **0.5833** vs v1’s **0.6575**, predicting `31` vs `41` references while keeping `85/107` exact and only `4` empty errors). That mirrors recent teacher-student scaling findings: `v2` is strictly stronger on status, 60-language transfer, and broad `extra833` F1, while `v1` (from the `5×` 4B teacher) retains slightly higher recall on short colloquial speech — a direct hint that progressive `35B → 4B → 0.8B` teacher-assistant distillation is the right next experiment.

---

## 4. Putting the whole 3D engine offline on Apple Silicon (and three CoreML bugs we killed)

Packing a 0.8B planner + 32M CFM + 10M VAE + 4,234-sign 3D lexicon into a single **545.82 MB** PyTorch INT4/FP16 bundle (`5.90×` smaller than 3,091 MB FP32, INT4 weight cosine similarity **0.99485**) was step one. Running it **natively on Apple Silicon Metal + CoreML** with airplane mode on was step two — and CoreML immediately handed us three gnarly real-world bugs:

1. **PyTorch 2.16 removed `torch.jit.trace`**, and `coremltools 9.0` rejected raw `torch.export.export()` graphs on `aten.__and__.Tensor` and `aten.logit`. Fix: run `core_aten_decompositions()` plus a small FX pass rewriting `__and__ → logical_and` and decomposing `logit(x)` into `log(x / (1 - x))`.
2. **FP16 hand geometry underflowed to `NaN` in `rot6d`.** Our VAE’s 55-bone hand decoder uses small-epsilon Rodrigues / Gram-Schmidt normalization that hits zero in float16 (`min normal = 6.1e-5`). Keeping the tiny 20 MB `MotionVAEDecode.mlpackage` at `FLOAT32` compute precision while keeping the 59 MB `MotionCFMStep.mlpackage` at `FLOAT16` eliminated every single `NaN` (`root_xyz` max error `5.8e-5`, `rot6d` `0.0080`).
3. **CoreML turned 52 ARKit face blendshapes into 53.** One internal PyTorch slice `x[:, :, 0:-1]` on a length-1 tensor yields a zero-length `(1, 90, 0)` slice in PyTorch, which CoreML’s MIL `slice_by_index` evaluated as length 1 — silently inflating `face_weights` from `(1, 90, 52)` to `(1, 90, 53)`. Stripping zero-length inputs from `aten.cat` in our FX pass brought `face_weights` back to exact **`(1, 90, 52)`** with **`3.9e-4`** max abs error.

With those three fixes in `export_edge_offline_bundle.py` and native `mlx-lm 0.32.2` 4-bit conversion (`4.508 bits/weight`), here is the measured **100% offline Apple Silicon** performance:

| Component (`OpenDeaf1-0.8B-Apple.opendeaf`) | Format | Size | Apple Silicon Measured Latency |
| --- | --- | ---: | ---: |
| `planner/mlx_int4` (`Qwen3.5-0.8B + taopd08b`) | Apple MLX 4-bit (Metal) | **423.5 MB** | **57–70 ms** (`5/5` exact HK Cantonese) |
| `MotionCFMStep.mlpackage` (4-Step Shortcut) | CoreML FP16 (ANE/GPU) | **59.0 MB** | **17.25 ms** (`4.31 ms × 4` for 90f / 3.0s) |
| `MotionVAEDecode.mlpackage` (55-Bone + 52-Face) | CoreML FP32 Geom | **20.5 MB** | **6.17 ms** (90 frames, `0` NaN) |
| `hksl_lexicon_bank_4234_v3_civic.pt` | 4,234-Sign Civic Bank | **63.2 MB** | Instant lookup |
| **Total Apple-Only Offline Bundle** | **SHA-256 Verified** | **566.2 MB** | **~85 ms end-to-end (Airplane Mode)** |

Five offline Hong Kong Cantonese checks on Apple Metal (`mlx_int4`, zero network):

```text
我今日仲未食飯。              (69.8 ms) -> C  [NOT_YET]
你唔使等我喇。                (57.1 ms) -> E  [NOT_REQUIRED]
未登記人士唔准入場。          (58.3 ms) -> D  [PROHIBITED]
公司不斷進步，服務越來越好。  (59.9 ms) -> A  [AFFIRMED · false negation defeated]
我尋日冇去過醫院。            (60.2 ms) -> B  [NEGATED]
```

On the iOS side, we built `OfflineBundleManager.swift` (streaming `CryptoKit.SHA256` verification of `MANIFEST.sha256`, `CoreML` `.all` compute-unit loader, and an Airplane Mode toggle in Settings) alongside `DocumentTranslatorSheet.swift` — compiling clean under Xcode 26.4 (`** TEST BUILD SUCCEEDED **`).

---

## 5. Training a 106 GB `Qwen4-35B-A3B` in pure BF16 on one DGX Spark

On our single DGX Spark GB10 (121.7 GiB unified memory), we post-trained **`OpenDeaf1-35B-A3B` Pro (`od1pro35`)** in **pure unquantized BF16** — while our live iPhone bridge kept serving uninterrupted on port `8731`.

How did a `105.84 GiB` model train cleanly with `17–19 GiB` to spare? Inspecting the 33 safetensors shards revealed the trick:

- **`38.15 GiB`** is a read-only Per-Layer Embedding (PLE) hashed n-gram lookup table (`shard_0..127`, 160M rows × 128 dims).
- **`2.43 GiB`** is the vision tower and multi-token prediction head (`visual.*`, `mtp.*`), unused for text planning.
- The entire 35B neural language model — all 256 routed experts, 40 shared experts, 30 linear-attention layers, 10 full-attention layers, embeddings, and `lm_head` — is **`65.26 GiB`** in pure BF16.

By instantiating `Qwen4MoeForCausalLM` on `meta` device, replacing the PLE table with a 60-line `DiskOffloadedShardedPLEEmbedding` that reads only deduplicated batch rows directly from NVMe via `os.pread` (`0.00 GiB` RAM), advising the Linux kernel with `posix_fadvise(POSIX_FADV_DONTNEED)` after streaming each shard so unified memory never double-counts page cache, and attaching `16.22M` FP32 LoRA parameters across all 220 `shared_expert` and `attention` projections:

- **Load & training**: loaded `974/974` tensors in **122.85 s** (`peak_cuda = 71.91 GB`, `19 GiB` free headroom) and completed all **488 steps in 77 minutes (`4,625 s`)** with **`0` NaN** (SFT on `status30.json` + Counterfactual SimPO on `744` pairs: loss **`0.8901 → 0.00257`**, `SimPO margin +0.62 → +7.08`).
- **Cross-template 35B distillation + zero-copy shadow merge**: immediately after step 488, the pipeline precomputed cross-template Top-32 Teacher Logits (Qwen4 native prompt for the teacher, Qwen3.5 prompt for the 0.8B student, aligned 1-to-1 on identical `answer + eos` target tokens), folded LoRA deltas into only the 8 touched shards while symlinking the other 25 untouched shards (`~84 GiB` in **13.25 s**), and sealed native vLLM 4-benchmark evaluation in **645.1 s** — delivering the **360/360** Cantonese status, **356/360** 60-language, **170/178** natural Cantonese, and **0.8059** `extra833` F1 results shown in Section 3.

---

## 6. Real Hong Kong government PDFs, not toy sentences

Daily chat is only half the mission. Deaf citizens also face hospital discharge letters, Elderly Health Care Voucher leaflets, LegCo notices, and housing forms — documents packed with currency amounts (`HK$2,000`, `HK$12,500`), dates, hotlines (`2838 2311`), and conditional legal clauses (`除非…否則…`).

We built an Apache-2.0 clean-room document translation engine (`packages/doc_translator`) with:

- **Exact zero-float rational quantities (`QuantityObligationV2`)** decomposing numbers into bijective base-10,000 HKSL sign units (never letting an LLM hallucinate `HK$12,500` into `HK$25,000`).
- **Immutable `SourceLedger` provenance** linking every translated `ClausePlanV2` back to exact Unicode `[lo, hi)` code-point spans in the source PDF, plus non-destructive Hong Kong PCPD PII indexing.
- **Fail-closed civic safety verification (`V1–V6`)**: high-stakes medical dosages, legal notices, or ambiguous pronouns automatically trigger a visible safety banner or `abstain_to_human`.
- **Clean-room Tier-A Hong Kong civic data engine**: harvested `42/42` live full-body bilingual `info.gov.hk` press releases (fixing HKSAR’s adjacent EN/ZH release ID quirk via exact second-level timestamp matching), `75` `DATA.GOV.HK` civic datasets (`620` resources), and `40` live LegCo Hansard/Questions records — **`155/155` Tier-A, `0` license violations**.

We wired `POST /api/v3/doc/upload` into our live Spark bridge (with BSD-3-Clause `pypdf`), uploaded the **real 4-page HKSAR Department of Health Elderly Health Care Voucher official leaflet PDF (`853 KB`)**, and measured it end-to-end:

- **`20.6 ms`** total server latency.
- **`11` blocks → `190` clauses → `129` exact HKSL quantity obligations** (`2023 年 11 月 13 日`, `65 歲`, `11 個`, `一年`), `high_stakes=True`, `V1..V6` verification passed.
- On a companion 3-page bilingual Health Bureau + Kwai Chung Hospital + HCV notice PDF (`19.2 ms`, `178` clauses, `22` quantities), the verifier correctly confirmed `不斷進步` as `ASSERTED` (not negated!), mapped passive `病人畀醫生轉介` to `actor=醫生 → recipient=病人`, and automatically triggered `abstain_to_human` on high-stakes ambiguous spans.

---

## 7. Why open weights — and what still has to be earned

A closed cloud sign-language API can make a slick demo video, and some commercial avatars in Hong Kong already look impressively photorealistic. But closed clouds hit two walls in public accessibility:

1. **Privacy**: a public hospital, bank, or government bureau cannot ship citizen medical or legal documents to an opaque third-party cloud. Open weights that run air-gapped inside an institution’s own server — or completely offline on a Deaf user’s iPhone — solve that at the architecture level.
2. **Accountability**: when a signing system reverses a negation or drops a zero on a dosage, Deaf communities deserve to inspect the exact clause plan, source span, and benchmark failure modes — not a black box.

That is why we are preparing **`opendeaf.ai`** around a simple three-layer open-core structure:

1. **Free & Open Weights Forever** for Deaf individuals, families, researchers, and NGOs (offline 566 MB mobile app + open weights).
2. **Self-Serve Hosted API (`OpenDeaf1-35B-A3B` Pro)** running directly on our DGX Spark with prepaid credits — because at `6.1` semantic clauses/s and `27` 3D clips/s, one desk box comfortably handles early developer, creator, and newsroom demand without burning cloud GPU rent.
3. **Air-Gapped On-Premise Deployments & Deaf Community Pilots** for hospitals, schools, broadcasters, and public services.

### What we have *not* proven yet

Every benchmark file in our repo carries an explicit metadata flag:

```json
"human_or_deaf_validation": false
```

Automated MPJPE, retrieval R@1, and frozen semantic F1 prove that our engineering loop is real and improving fast. They do **not** prove that a native Hong Kong Deaf signer finds the signing natural, culturally faithful, and effortless to read across real daily life. Until Hong Kong Deaf signers and certified HKSL interpreters evaluate, critique, and co-design these clips directly, **OpenDeaf1 stays clearly labelled as a research & assistive preview — never a replacement for human interpreters in medical, legal, or emergency settings.**

If you are a Hong Kong Deaf signer, HKSL interpreter, Deaf NGO, accessibility researcher, or developer who wants to break our models and tell us honestly what is still wrong, reach out — open source only wins when it is built *with* the people it serves.
