export type RecipeModelFamily =
  | 'Qwen3.8 Flash Next'
  | 'Inkling 2 Mini'
  | 'GLM 5.3 Flash'
  | 'HY4 Flash';

export interface RecipeHighlight {
  label: string;
  tone?: 'accent' | 'neutral';
}

export interface RecipeTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface RecipeSection {
  id: string;
  kicker: string;
  heading: string;
  paragraphs: string[];
  bullets?: Array<{ label: string; text: string }>;
  table?: RecipeTable;
  callout?: { label: string; text: string };
}

export interface RecipeMemorySegment {
  label: string;
  gib: number;
  tone: 'accent' | 'ink' | 'blue' | 'muted' | 'soft';
}

export interface Recipe {
  slug: string;
  repoName: string;
  repoUrl: string;
  date: string; // YYYY-MM-DD
  title: string;
  subtitle: string;
  summary: string;
  modelName: string;
  modelFamily: RecipeModelFamily;
  modelScale: string;
  engine: string;
  quant: string;
  speculative: string;
  contextLimit: string;
  decode1u: number;
  decode1uLabel: string;
  multiLabel: string;
  multiValue: string;
  prefillLabel: string;
  prefillValue: string;
  memoryPeakGib: number;
  memoryPeakLabel: string;
  diskFootprint: string;
  endpointPort: number;
  modelId: string;
  posterImage: string;
  posterWidth: number;
  posterHeight: number;
  posterAlt: string;
  artworkCredit: string;
  artworkSourceUrl?: string;
  highlights: RecipeHighlight[];
  archKind: 'glm53' | 'qwen38' | 'inkling2' | 'hy4';
  benchKind:
    | 'hibana-curves'
    | 'tensorfold-curves'
    | 'hy4-mtp-inversion'
    | 'inkling-strata-compare'
    | 'inkling-vllm-compare'
    | 'qwen38-magnitude-compare'
    | 'glm53-compression';
  memoryLedger: {
    caption: string;
    totalGib: number;
    note: string;
    segments: RecipeMemorySegment[];
  };
  sections: RecipeSection[];
  quickstart: string[];
  smokeCommand: string;
  references: Array<{ label: string; href: string }>;
}

export const RECIPES: Recipe[] = [
  {
    slug: 'qwen38-flash-next-hibana',
    repoName: 'qwen38-flash-next-single-dgx-spark-hibana',
    repoUrl: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana',
    date: '2026-11-21',
    title: 'Qwen3.8 Flash Next at 101.7 tok/s with Hibana',
    subtitle:
      'Pushing a 180B sparse hybrid model past 100 tokens per second on a single 128 GB DGX Spark using calibrated 3-bit W3 experts, NVFP4 KV cache, and adaptive MTP ×8.',
    summary:
      'A complete architectural and benchmark breakdown of Hibana 0.1.0 Exact vs Fast on one GB10 Spark — reaching 101.7 tok/s single-stream, 220.9 tok/s at four streams, and 3,796 tok/s cold prefill, alongside honest Traditional Chinese, tool-call, and multi-file coding quality checks.',
    modelName: 'Qwen3.8 Flash Next',
    modelFamily: 'Qwen3.8 Flash Next',
    modelScale: '180B total · 6B active',
    engine: 'Hibana 0.1.0',
    quant: '3-bit W3 + NVFP4 KV',
    speculative: 'Adaptive MTP up to ×8',
    contextLimit: '262K / stream',
    decode1u: 101.7,
    decode1uLabel: '101.7 tok/s',
    multiLabel: '5-stream agg (4-stream peak)',
    multiValue: '213.8 tok/s (220.9 peak)',
    prefillLabel: '32K / 128K cold prefill',
    prefillValue: '3,796 / 3,536 tok/s',
    memoryPeakGib: 101.2,
    memoryPeakLabel: '101.2 GiB GPU peak',
    diskFootprint: '~173 GiB (126 base + 47 W3)',
    endpointPort: 18904,
    modelId: 'RadixArk/Qwen3.8-Flash-Next-NVFP4',
    posterImage: '/images/recipes/qwen38-flash-next-hibana.jpg',
    posterWidth: 1536,
    posterHeight: 1024,
    posterAlt:
      'Qwen3.8 Flash Next on Hibana fast monochrome poster showing 101.7 tok/s single-stream decode, 213.8 tok/s five-stream aggregate, and 3,796 tok/s 32K prefill.',
    artworkCredit: 'Hermes Touching Light — Monochrome Studio Plate',
    highlights: [
      { label: '101.7 tok/s 1u', tone: 'accent' },
      { label: '220.9 tok/s 4u', tone: 'accent' },
      { label: '3-bit W3 + NVFP4 KV', tone: 'accent' },
      { label: 'Adaptive MTP ×8', tone: 'neutral' },
      { label: '3,796 tok/s Prefill', tone: 'neutral' },
    ],
    archKind: 'qwen38',
    benchKind: 'hibana-curves',
    memoryLedger: {
      caption: 'Hibana Fast vs Exact startup allocation inside the 128 GB GB10 unified memory pool',
      totalGib: 121.69,
      note: 'Dropping resident weights from 68.89 GiB (Exact) to 53.03 GiB (Fast W3) unlocked 22.54 GiB of NVFP4 KV cache — 1,853,962 one-token KV pages vs 545,364 on Exact — while preserving a 12 GiB host memory floor.',
      segments: [
        { label: 'Weights (W3 + FP8 trunk)', gib: 53.03, tone: 'ink' },
        { label: 'NVFP4 KV Pool (1.85M tok)', gib: 22.54, tone: 'accent' },
        { label: 'GDN Recurrent State', gib: 12.06, tone: 'blue' },
        { label: 'MTP & Verify Buffers', gib: 6.65, tone: 'muted' },
        { label: 'CUDA Graphs', gib: 2.8, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'How Qwen3.8 Flash Next packs 180B parameters into 6B active compute',
        paragraphs: [
          'The headline "180B" figure for Qwen3.8 Flash Next breaks down into three distinct weight pools that behave very differently on unified-memory hardware: a 125B language trunk (only ~6B active per token), a 51B n-gram prefix-lookup embedding (PLE) table, and a 4B single-layer multi-token prediction (MTP) drafter.',
          'Rather than stacking 48 identical quadratic attention blocks, Qwen organizes the trunk into 12 repeating four-layer groups: three Gated DeltaNet (GDN) linear-recurrence layers followed by one Qwen Sparse Attention (QSA) layer. Every one of the 48 layers feeds a sparse Mixture-of-Experts block where a router selects 10 of 512 routed experts (width 640 gated MLP) plus one always-on sigmoid-gated shared expert.',
          'Between sublayers, instead of a single residual stream, Flash Next maintains four parallel 2,560-wide gated residual branches. Before every mixer or MoE block, a 320-wide bottleneck computes per-branch read gates so the sublayer computes once on the combined stream and writes back to each branch via learned scalar gates.',
        ],
        bullets: [
          {
            label: '36 Gated DeltaNet layers',
            text: '16 Q/K heads and 48 value heads (width 128) maintain fixed-size associative recurrent matrices per stream — constant-memory decode updates instead of scanning full KV history.',
          },
          {
            label: '12 Qwen Sparse Attention layers',
            text: '24 query heads sharing 2 KV heads (width 256, 64-dim RoPE). Past 2,048 tokens, a lightweight indexer scores 4-token micro-blocks and selects up to 512 blocks (2,048 tokens) for exact attention.',
          },
          {
            label: '51B n-gram PLE table',
            text: 'At layer 2, 8 bigram + 8 trigram hash heads gather 16 learned phrase rows per token. Because addresses depend only on token IDs, the host prefetches rows from mmap-backed storage without pinning 51B weights in GPU allocations.',
          },
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization & Precision',
        heading: 'Exact NVFP4 vs Calibrated 3-bit W3 overlay and NVFP4 KV cache',
        paragraphs: [
          'Single-user decode on a DGX Spark is fundamentally memory-bandwidth bound (~273 GB/s LPDDR5x unified memory). Every bit shaved off routed experts and small decode projections translates almost linearly into higher tokens per second — provided calibration keeps the logit distribution sharp.',
          'Hibana separates serving into two explicit profiles on top of the RadixArk NVFP4 base checkpoint. Exact keeps routed experts in 4-bit NVFP4, trunk projections in FP8, and attention KV pages in FP8. Fast layers a calibrated 3-bit (W3) QAD overlay over the routed experts and eligible small decode/verify trunk projections, compresses the attention KV pool to NVFP4 (leaving recurrent GDN state in FP32 for numerical stability), and frees nearly 16 GiB of resident weight memory.',
        ],
        table: {
          caption: 'Hibana Exact vs Fast precision and verification matrix',
          headers: ['Subsystem', 'Exact Profile', 'Fast Profile'],
          rows: [
            ['Routed expert weights', 'Checkpoint NVFP4', 'Calibrated 3-bit W3 overlay'],
            ['Trunk projections', 'FP8 at load', 'FP8 + W3 decode/verify copies'],
            ['Attention KV cache', 'FP8 (545K pages)', 'NVFP4 (1.85M pages)'],
            ['GDN recurrent state', 'FP32 (9.26 GiB)', 'FP32 (12.06 GiB)'],
            ['MTP draft depth', 'Cap of ×4', 'Adaptive up to ×8'],
            ['Sampled / Greedy accept', 'Exact (soft=0) / Top-1', 'Relaxed (soft=0.5) / Top-3 ≤2 logits'],
          ],
        },
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine & Speculative Decode',
        heading: 'How Hibana 0.1.0 breaks the 100 tok/s ceiling on GB10',
        paragraphs: [
          'Hibana combines FlashInfer sparse attention kernels, CuTe Gated DeltaNet kernels, captured CUDA graphs, and host-prefetched mmap lookups for the 51B n-gram table. During prefill it chunks inputs at 4,096 tokens (8,192 solo), writing both KV pages and QSA index keys on GPU.',
          'The biggest single-stream multiplier is Fast’s speculative loop. Instead of capping Multi-Token Prediction at 4 drafts with strict rejection sampling, Fast adapts draft depth up to ×8 based on recent acceptance, applies an expert-read budget per verify step, and permits a relaxed acceptance threshold (accept_soft = 0.5 on sampled decode; top-3 within 2.0 logits on greedy).',
          'That speed is not free — and measuring the trade-off honestly is the whole point of a recipe. In our five Traditional Chinese exact-match probes and 32K-budget multi-file coding task, Hibana Exact scored 5/5 Chinese and 10/10 coding feature checks in 10m 12s, while Hibana Fast finished in 4m 31s (more than 2× faster wall time) with 3/5 strict Chinese matches (one clock arithmetic error and one valid Traditional Chinese synonym) and 7/10 coding checks.',
        ],
        callout: {
          label: 'Engineering takeaway',
          text: 'Use Hibana Fast (101.7 tok/s) when interactive responsiveness dominates — brainstorming, drafting, rapid exploration. Switch to Hibana Exact (50.8 tok/s) or TensorFold NVFP4 when exact coding patches, arithmetic, or strict schema fidelity matter more than raw decode velocity.',
        },
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: 'Throughput scaling, prefill latency, and coding quality ledger',
        paragraphs: [
          'All decode waves ran directly over loopback on one ARM64 DGX Spark using thinking-on prose prompts (400 output tokens, T = 0.7, top-k = 20). Hibana Fast peaked at 101.7 tok/s for 1 stream (67 ms TTFT), climbed to 220.9 tok/s aggregate at 4 streams, and held 213.8 tok/s at 5 streams — roughly doubling the same-session TensorFold control (44.5 → 111.4 tok/s) and Hibana Exact (50.8 → 116.6 tok/s).',
          'Cold prefill stayed remarkably flat across a 4× jump in prompt size thanks to linear GDN layers and bounded 2,048-token QSA attention: 3,796 tok/s at 32K (8.64 s TTFT) and 3,536 tok/s at 128K (37.07 s TTFT), passing 3/3 exact audit-code retrievals at both lengths.',
        ],
        table: {
          caption: 'Matched 1–5 stream decode comparison (thinking on, 400 output tokens)',
          headers: ['Streams', 'TensorFold Control', 'Hibana Exact', 'Hibana Fast', 'Fast TTFT'],
          rows: [
            ['1 stream', '44.5 tok/s', '50.8 tok/s', '101.7 tok/s', '67 ms'],
            ['2 streams', '76.4 tok/s', '73.8 tok/s', '147.3 tok/s', '522 ms'],
            ['3 streams', '99.4 tok/s', '88.4 tok/s', '172.2 tok/s', '178 ms'],
            ['4 streams', '108.9 tok/s', '104.8 tok/s', '220.9 tok/s', '124 ms'],
            ['5 streams', '111.4 tok/s', '116.6 tok/s', '213.8 tok/s', '403 ms'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana.git',
      'cd qwen38-flash-next-single-dgx-spark-hibana',
      './bin/recipe.sh build && ./bin/recipe.sh fetch fast',
      './bin/recipe.sh serve fast',
    ],
    smokeCommand: './bin/recipe.sh smoke fast',
    references: [
      { label: 'GitHub Recipe & Raw JSONs', href: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana' },
      { label: 'Hibana v0.1.0 (d474b74)', href: 'https://github.com/sharar-project/hibana/releases/tag/v0.1.0' },
      { label: 'RadixArk NVFP4 Base', href: 'https://huggingface.co/RadixArk/Qwen3.8-Flash-Next-NVFP4' },
      { label: 'Calibrated W3 Overlay', href: 'https://huggingface.co/yemara/Qwen3.8-Flash-Next-NVFP4-sharar-w3-qad' },
    ],
  },
  {
    slug: 'qwen38-flash-next-magnitude',
    repoName: 'qwen38-flash-next-single-dgx-spark-magnitude',
    repoUrl: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-magnitude',
    date: '2026-11-25',
    title: 'Qwen3.8 Flash Next in 50 GiB RAM with Magnitude & Q2_0',
    subtitle:
      'Fitting all 512 routed experts of a 180B model resident in half a DGX Spark using ISTA-DASLab GSQ-RCO Q2_0 GGUF, a Q8_0 MTP head, and Magnitude CUDA.',
    summary:
      'Running Qwen3.8 Flash Next natively without Docker via Magnitude CUDA: 81.99 tok/s single-user decode at 64K cold context, 84.7% speculative draft acceptance, zero disk-paged expert bytes, and only 50.25 GiB peak RSS.',
    modelName: 'Qwen3.8 Flash Next',
    modelFamily: 'Qwen3.8 Flash Next',
    modelScale: '180B total · 6B active',
    engine: 'Magnitude CUDA',
    quant: 'GSQ-RCO Q2_0 + Q8_0 MTP',
    speculative: 'Shared Q8_0 MTP (84.7% accept)',
    contextLimit: '64,768 tokens',
    decode1u: 81.99,
    decode1uLabel: '81.99 tok/s',
    multiLabel: 'Median 2-pass decode',
    multiValue: '72.94 tok/s (63.88–81.99)',
    prefillLabel: '64K cold prefill',
    prefillValue: '739.0 tok/s (87.18 s TTFT)',
    memoryPeakGib: 50.25,
    memoryPeakLabel: '50.25 GiB peak RSS',
    diskFootprint: '~100 GB free SSD',
    endpointPort: 10100,
    modelId: 'qwen3.8-flash-next:gguf:q2',
    posterImage: '/images/recipes/qwen38-flash-next-magnitude.jpg',
    posterWidth: 1600,
    posterHeight: 1200,
    posterAlt:
      'Qwen3.8 Flash Next on Magnitude CUDA over Pieter Bruegel the Elder Tower of Babel: 81.99 tok/s decode, 739.0 tok/s 64K cold prefill, 50.25 GiB peak RSS.',
    artworkCredit: 'Pieter Bruegel the Elder, The Tower of Babel (1563)',
    artworkSourceUrl:
      'https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_The_Tower_of_Babel_(Vienna)_-_Google_Art_Project.jpg',
    highlights: [
      { label: '81.99 tok/s 1u', tone: 'accent' },
      { label: '50.25 GiB Peak RSS', tone: 'accent' },
      { label: 'GSQ-RCO Q2_0', tone: 'accent' },
      { label: '84.7% MTP Accept', tone: 'neutral' },
      { label: '512/512 Resident Experts', tone: 'neutral' },
    ],
    archKind: 'qwen38',
    benchKind: 'qwen38-magnitude-compare',
    memoryLedger: {
      caption: 'Peak process-tree RSS vs total 128 GB GB10 unified memory (zero disk-resident experts)',
      totalGib: 121.69,
      note: 'At 50.25 GiB peak RSS, Magnitude holds all 512/512 routed expert slots fully resident in memory with zero disk-backed expert bytes — leaving over 70 GiB free on the same Spark for co-located tools or models.',
      segments: [
        { label: 'Process Tree RSS (Q2_0 + Q8_0 MTP + 64K state)', gib: 50.25, tone: 'accent' },
        { label: 'OS & Page Cache Headroom', gib: 14.0, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'Same 180B hybrid trunk, stripped down to pure text inference',
        paragraphs: [
          'This recipe serves the exact same Qwen3.8 Flash Next 48-layer hybrid topology (12 groups of 3 Gated DeltaNet + 1 Qwen Sparse Attention layers, 10/512 routed MoE + 1 shared expert, 4 gated residual streams, and the 51B n-gram embedding table), launched with --no-projector to disable the vision encoder and focus purely on text throughput.',
          'Because only ~6B language parameters fire on any individual token, compressing the full 512-expert bank down to ~2 bits per weight changes the memory economics completely: instead of crowding 83–101 GiB of unified memory like FP4/W3 containers, the entire model fits comfortably in half a DGX Spark.',
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization Strategy',
        heading: 'Why ISTA-DASLab GSQ-RCO Q2_0 pairs with a Q8_0 MTP drafter',
        paragraphs: [
          'Naive 2-bit round-to-nearest quantization destroys sparse MoE models because outlier channels in attention and routing projections collapse. ISTA-DASLab’s GGUF checkpoint solves this with two complementary optimization stages:',
          'First, GSQ (Grouped Scale Quantization) jointly fits quantized values and per-group scales to minimize layer-wise reconstruction error under extreme compression. Second, RCO (Rate-Constrained Optimization) allocates precision non-uniformly under a fixed bit budget, automatically spending extra bits on sensitive projections while pushing bulk expert matrices down to ~2 bits.',
          'Crucially, the separate shared Multi-Token Prediction (MTP) drafter is kept at high-precision Q8_0. Keeping the tiny drafter sharp while running the massive target at Q2_0 delivered an extraordinary 425 accepted proposals out of 502 timed drafts (84.7% acceptance) on the 64K repeat workload.',
        ],
        bullets: [
          {
            label: 'GSQ-RCO Q2_0 target',
            text: 'Split GGUF checkpoint pinned at revision ed59f920; non-uniform bit allocation keeps routers, norms, and sensitive layers accurate.',
          },
          {
            label: 'Q8_0 shared MTP head',
            text: 'High-precision lightweight proposer verified in parallel by the Q2_0 target, amortizing memory-bandwidth reads across multi-token steps.',
          },
        ],
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine',
        heading: 'Magnitude CUDA, NVRTC runtime compilation, and resident expert placement',
        paragraphs: [
          'Magnitude is a native Rust/CUDA inference engine that builds from pinned commit 78c92e4f and stages NVIDIA NVRTC 12.9 locally to JIT-compile hardware-tuned CUDA kernels directly for GB10 — with no Docker image required.',
          'Its scheduler exposes an elastic expert bank capable of keeping hot experts resident in GPU-accessible unified memory while paging cold experts from SSD when memory tightens. On this Q2_0 Qwen run, allocation snapshots confirmed all 512/512 expert slots stayed resident with 0 bytes of disk-backed expert weights throughout the 64K cold-context run.',
        ],
        callout: {
          label: 'Honest trade-off vs Hibana & TensorFold',
          text: 'Magnitude’s Q2_0 beats TensorFold NVFP4 on single-user decode (81.99 vs 56.0 tok/s) at 40% less RAM (50.25 vs 83.5 GiB), while Hibana Fast leads on both decode (101.7 tok/s) and prefill (3,796 vs 739 tok/s). Note that Magnitude’s 64K cold-repeat benchmark uses greedy decoding with thinking off, whereas Hibana/TensorFold measured thinking-on prose — throughput figures are workload-specific and not a quality score.',
        },
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: '64K cold-context timings and three-engine Spark comparison',
        paragraphs: [
          'Measured November 25, 2026 on a cold 64,354-token repeat prompt (zero cached input tokens, 256 output tokens, greedy, thinking off). Pass 1 hit 81.99 tok/s decode and 739.0 tok/s prefill (87.18 s TTFT); Pass 2 hit 63.88 tok/s decode and 743.6 tok/s prefill (86.65 s TTFT), for a median of 72.94 tok/s decode and 741.3 tok/s prefill.',
        ],
        table: {
          caption: 'Cold 64K repeat benchmark passes (64,354 input → 256 output tokens)',
          headers: ['Pass', 'Decode tok/s', 'Prefill tok/s', 'TTFT', 'Peak RSS'],
          rows: [
            ['Pass 1 (headline)', '81.99 tok/s', '739.0 tok/s', '87.18 s', '50.25 GiB'],
            ['Pass 2', '63.88 tok/s', '743.6 tok/s', '86.65 s', '50.25 GiB'],
            ['Median', '72.94 tok/s', '741.3 tok/s', '86.92 s', '50.25 GiB'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-magnitude.git',
      'cd qwen38-flash-next-single-dgx-spark-magnitude',
      './scripts/recipe.py doctor && ./scripts/recipe.py prepare',
      './scripts/recipe.py serve',
    ],
    smokeCommand: './scripts/recipe.py smoke',
    references: [
      { label: 'GitHub Recipe & Raw Traces', href: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-magnitude' },
      { label: 'ISTA-DASLab GSQ-RCO GGUF', href: 'https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF' },
      { label: 'GSQ Paper (arXiv:2604.18556)', href: 'https://arxiv.org/abs/2604.18556' },
      { label: 'RCO Paper (arXiv:2605.00649)', href: 'https://arxiv.org/abs/2605.00649' },
    ],
  },
  {
    slug: 'glm-5-3-flash-magnitude',
    repoName: 'glm-5-3-flash-single-dgx-spark-magnitude',
    repoUrl: 'https://github.com/outsmartchad/glm-5-3-flash-single-dgx-spark-magnitude',
    date: '2026-11-25',
    title: 'Fitting 321B GLM 5.3 Flash onto One 128 GB DGX Spark',
    subtitle:
      'Running a 321-billion-parameter hybrid Kimi Delta Attention + Sparse MLA model on a single desktop node using Unsloth UD-IQ2_XXS and Magnitude’s elastic expert bank.',
    summary:
      'How a 321B total / 18B active frontier MoE model survives on one 128 GB GB10 Spark: 14.27 tok/s decode, 639.6 tok/s 64K cold prefill, 98.30 GiB peak process-tree RSS, and dynamic 247–287/288 resident expert banking.',
    modelName: 'GLM 5.3 Flash',
    modelFamily: 'GLM 5.3 Flash',
    modelScale: '321B total · 18B active',
    engine: 'Magnitude CUDA',
    quant: 'Unsloth UD-IQ2_XXS GGUF',
    speculative: 'Embedded MTP head',
    contextLimit: '64,768 tokens',
    decode1u: 14.27,
    decode1uLabel: '14.27 tok/s',
    multiLabel: 'Median 2-pass decode',
    multiValue: '14.05 tok/s (13.83–14.27)',
    prefillLabel: '64K cold prefill',
    prefillValue: '639.6 tok/s (100.89 s TTFT)',
    memoryPeakGib: 98.3,
    memoryPeakLabel: '98.30 GiB peak RSS',
    diskFootprint: '~145 GB free SSD (102 GB ckpt)',
    endpointPort: 10100,
    modelId: 'glm-5.3-flash:gguf:iq2',
    posterImage: '/images/recipes/glm-5-3-flash-magnitude.jpg',
    posterWidth: 1600,
    posterHeight: 1200,
    posterAlt:
      'GLM 5.3 Flash on Magnitude CUDA over John Martin Belshazzar Feast (1820): 14.27 tok/s decode, 639.6 tok/s 64K cold prefill, 98.30 GiB peak RSS.',
    artworkCredit: 'John Martin, Belshazzar’s Feast (1820)',
    artworkSourceUrl: 'https://collections.britishart.yale.edu/catalog/tms:924',
    highlights: [
      { label: '321B on 1 Desk', tone: 'accent' },
      { label: '14.27 tok/s 1u', tone: 'accent' },
      { label: 'UD-IQ2_XXS GGUF', tone: 'accent' },
      { label: 'Elastic Expert Bank', tone: 'neutral' },
      { label: '98.30 GiB RSS', tone: 'neutral' },
    ],
    archKind: 'glm53',
    benchKind: 'glm53-compression',
    memoryLedger: {
      caption: '102 GB GGUF checkpoint inside 121.69 GiB Linux-visible unified memory (98.30 GiB process peak)',
      totalGib: 121.69,
      note: 'Even at ~2.5 bits average, the 321B checkpoint weighs ~102 GB on SSD. Magnitude dynamically adjusts its elastic expert bank between 247 and 287 resident slots out of 288 and stages overflow experts from disk as prompt buffers grow.',
      segments: [
        { label: 'Magnitude Process Tree Peak RSS (247–287/288 slots)', gib: 98.3, tone: 'accent' },
        { label: 'OS, Page Cache & Kernel Overhead', gib: 23.39, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'Inside Z.ai’s 45-block GLM 5.3 Flash architecture',
        paragraphs: [
          'GLM 5.3 Flash is a massive 321B-parameter sparse model with roughly 18B parameters active per generated token. In full BF16 precision its weights alone exceed 640 GB — five times the physical RAM of a DGX Spark. Making it viable on a single desktop node begins with its block layout.',
          'The published configuration stacks 45 main decoder blocks: 34 blocks use Kimi Delta Attention (a recurrent linear-attention mixer with local convolutions and learned decay gates) and 11 blocks use Sparse Multi-Head Latent Attention (MLA) with a 512-wide compressed KV latent vector.',
          'The first three feed-forward sublayers are dense; the remaining 42 route each token into 8 of 288 routed experts plus an always-on shared expert. Four parallel residual streams (Hyper-Connections) shuttle representations across depth via learned read/write mixing.',
        ],
        bullets: [
          {
            label: '34 Kimi Delta Attention blocks',
            text: 'Maintain fixed-size recurrent prefix summaries with learned decay gates for O(1) decode steps.',
          },
          {
            label: '11 Sparse MLA blocks + pooled indexer',
            text: 'Compress KV history into 512-dim latents; a pooled indexer scores 4-token groups and selects up to 2,048 tokens plus a recent tail path for attention.',
          },
          {
            label: '8 / 288 MoE + 4-stream Hyper-Connections',
            text: 'Keeps active compute near 18B/token while distributing total knowledge across 288 routed expert networks per MoE layer.',
          },
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization Strategy',
        heading: 'Unsloth Dynamic UD-IQ2_XXS: squeezing 640 GB down to 102 GB',
        paragraphs: [
          'This recipe pins Unsloth’s four-shard UD-IQ2_XXS GGUF checkpoint (revision a38483c8). Although casually called "2-bit", Unsloth Dynamic quantization assigns mixed bit-widths selectively across tensors — keeping normalization, routers, attention projections, and sensitive early dense blocks at higher precision while compressing the 288-expert FFN banks aggressively with importance-weighted IQ2_XXS codebooks.',
          'The catalog checkpoint also includes an embedded trailing Multi-Token Prediction (MTP) block that fuses target hidden features with a candidate token embedding to draft lookahead tokens. Note: while warmup logs recorded draft counters from the embedded head, the timed benchmark passes did not emit separate acceptance counters, so the published 14.27 tok/s represents end-to-end configured throughput without claiming an isolated MTP speedup.',
        ],
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine & Memory Management',
        heading: 'Magnitude’s elastic expert bank — and why 1M context failed',
        paragraphs: [
          'Loading a 102 GB checkpoint into 121.69 GiB of Linux-visible unified memory leaves razor-thin headroom once CUDA workspaces, KV latents, recurrent state, and OS pages enter the pool. An earlier stock CLI attempt that selected the model’s 1,048,576-token advertised ceiling crashed during local generation.',
          'Capping served context at 64,768 tokens (text-only, vision projector disabled) lets Magnitude’s elastic expert bank operate cleanly. Shared layers and hot experts remain resident in GPU-visible memory; whenever prompt buffers expand, the bank dynamically contracts (observed sampling between 247 and 287 resident slots out of 288) and stages cold expert weights from NVMe storage on demand.',
        ],
        callout: {
          label: 'Why active params set the speed ceiling',
          text: 'GLM 5.3 Flash touches ~18B active parameters per token — 3× the active footprint of Qwen3.8 Flash Next (~6B). On a ~273 GB/s unified memory bus, reading ~18B quantized weights plus occasional disk-backed expert spills naturally lands in the 14 tok/s regime: remarkably usable for a 321B model running completely offline on one desk.',
        },
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: '64K cold prefill and single-user decode timings',
        paragraphs: [
          'Measured November 25, 2026 with zero input cache hits on a 64,363-token repeat prompt, 256 output tokens, greedy sampling, and thinking off. Pass 1 decoded at 14.27 tok/s with 639.6 tok/s prefill (100.89 s TTFT); Pass 2 decoded at 13.83 tok/s with 643.5 tok/s prefill (100.29 s TTFT).',
        ],
        table: {
          caption: 'GLM 5.3 Flash cold 64K repeat passes on 1× DGX Spark',
          headers: ['Pass', 'Decode tok/s', 'Prefill tok/s', 'TTFT', 'Resident Expert Slots'],
          rows: [
            ['Pass 1 (headline)', '14.27 tok/s', '639.6 tok/s', '100.89 s', '247–287 / 288'],
            ['Pass 2', '13.83 tok/s', '643.5 tok/s', '100.29 s', '247–287 / 288'],
            ['Median', '14.05 tok/s', '641.5 tok/s', '100.59 s', '98.30 GiB peak RSS'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/glm-5-3-flash-single-dgx-spark-magnitude.git',
      'cd glm-5-3-flash-single-dgx-spark-magnitude',
      './scripts/recipe.py doctor && ./scripts/recipe.py prepare',
      './scripts/recipe.py serve',
    ],
    smokeCommand: './scripts/recipe.py smoke',
    references: [
      { label: 'GitHub Recipe & Raw Artifacts', href: 'https://github.com/outsmartchad/glm-5-3-flash-single-dgx-spark-magnitude' },
      { label: 'Z.ai GLM 5.3 Flash Card', href: 'https://huggingface.co/zai-org/GLM-5.3-Flash' },
      { label: 'Unsloth UD-IQ2_XXS GGUF', href: 'https://huggingface.co/unsloth/GLM-5.3-Flash-GGUF' },
      { label: 'Magnitude Engine (78c92e4f)', href: 'https://github.com/magnitudedev/magnitude/tree/78c92e4f21e38f9528f21e09c5e43936a04b6b0d' },
    ],
  },
  {
    slug: 'qwen38-flash-next-tensorfold',
    repoName: 'qwen38-flash-next-single-dgx-spark-tensorfold',
    repoUrl: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-tensorfold',
    date: '2026-11-20',
    title: 'Qwen3.8 Flash Next Multimodal with TensorFold & NVFP4 QAD',
    subtitle:
      'The daily-driver multimodal Spark recipe: native images, inline MP4 video, 1.3M-token FP8 KV pool, 81.5 tok/s code decode, and 2,099 tok/s prefill at 200K context.',
    summary:
      'Serving NVIDIA’s official NVFP4 quantization-aware distillation checkpoint with TensorFold 1.2.7 on one DGX Spark: 56.0 tok/s thinking-on prose, 81.5–174.5 tok/s code, flat prefill from 4K to 200K tokens, and native vision + video.',
    modelName: 'Qwen3.8 Flash Next',
    modelFamily: 'Qwen3.8 Flash Next',
    modelScale: '180B total · 6B active · Vision+Video',
    engine: 'TensorFold 1.2.7',
    quant: 'NVIDIA NVFP4 QAD + FP8 KV',
    speculative: 'MTP ×6 (prob-chain -0.4)',
    contextLimit: '262K × 5 slots (1.3M KV)',
    decode1u: 56.0,
    decode1uLabel: '56.0 tok/s prose (81.5 code)',
    multiLabel: '5-stream aggregate',
    multiValue: '125.6 prose / 174.5 code',
    prefillLabel: '32K / 200K fresh prefill',
    prefillValue: '2,343 / 2,099 tok/s',
    memoryPeakGib: 83.5,
    memoryPeakLabel: '83.5 GiB GPU decode peak',
    diskFootprint: '~160 GiB free (~96 GiB ckpt)',
    endpointPort: 18889,
    modelId: 'Qwen3.8-Flash-Next',
    posterImage: '/images/recipes/qwen38-flash-next-tensorfold.jpg',
    posterWidth: 1536,
    posterHeight: 1024,
    posterAlt:
      'Qwen3.8 Flash Next on TensorFold 1.2.7 monochrome poster showing 56.0 tok/s 1-stream, 125.6 tok/s 5-stream, 2,343 tok/s 32K prefill, and 2,099 tok/s 200K prefill.',
    artworkCredit: 'Blade Runner 2049 — Monochrome Studio Frame',
    highlights: [
      { label: '56.0 Prose / 81.5 Code', tone: 'accent' },
      { label: 'NVFP4 QAD + FP8 KV', tone: 'accent' },
      { label: '200K Prefill @ 2,099 tok/s', tone: 'accent' },
      { label: 'Native Vision & Video', tone: 'neutral' },
      { label: '1.3M Token KV Pool', tone: 'neutral' },
    ],
    archKind: 'qwen38',
    benchKind: 'tensorfold-curves',
    memoryLedger: {
      caption: 'TensorFold 1.2.7 resident allocation on 121.69 GiB GB10 (83.5 GiB decode peak, 9 GiB reserve)',
      totalGib: 121.69,
      note: 'Five full 262,144-token slots consume 24.2 GiB total in FP8 KV (4.83 GiB/slot with MTP enabled) alongside the ~59 GiB resident NVFP4 trunk, while the ~26.8 GiB NVFP4 n-gram PLE table reads from disk via Linux page cache.',
      segments: [
        { label: 'NVFP4 Trunk, Vision Tower & Buffers', gib: 59.3, tone: 'ink' },
        { label: 'FP8 KV Pool (5 × 262K = 1.3M tok)', gib: 24.2, tone: 'accent' },
        { label: 'Reserved Host Floor', gib: 9.0, tone: 'muted' },
        { label: 'Linux Page Cache (PLE) & OS Free', gib: 29.19, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture & Native Media',
        heading: 'The full multimodal Qwen3.8 Flash Next stack (text, images, and MP4 video)',
        paragraphs: [
          'Unlike text-only builds that strip the vision projector, this TensorFold recipe serves the complete multimodal Qwen3.8 Flash Next checkpoint. Text flows through the 48-layer hybrid trunk (36 Gated DeltaNet + 12 Qwen Sparse Attention layers, 4 gated residual streams, 10/512 MoE, and the 51B n-gram PLE table at layer 2).',
          'For visual input, a 27-layer vision transformer (width 1,152, 16 attention heads) ingests 16×16 pixel patches, merges 2×2 spatial neighborhoods, and groups two temporal slices per video patch before projecting into the 2,560-wide language space. Both image_url and inline MP4 video_url payloads share a 16,384-token media budget inside the same local OpenAI endpoint.',
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization Strategy',
        heading: 'NVIDIA NVFP4 Quantization-Aware Distillation + FP8 KV cache',
        paragraphs: [
          'The checkpoint is NVIDIA’s official Qwen3.8-Flash-Next-FP4-Local (~96 GiB on disk), produced via Quantization-Aware Distillation (QAD) — training the reduced-precision student directly against a higher-precision teacher rather than relying solely on post-training calibration.',
          'Routed MoE experts use 4-bit NVFP4 with compressed per-16-element block scales, while sensitive attention and shared-expert projections retain microscaled 8-bit formats. Separate from weights, TensorFold’s patched KV cache stores attention history in FP8 (only 4.83 GiB per full 262K slot), letting five full-context slots coexist in 24.2 GiB while the ~26.8 GiB NVFP4 n-gram PLE table lives in Linux’s file-backed page cache.',
        ],
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine',
        heading: 'TensorFold 1.2.7 with Mia’s patches, probability-gated MTP, and 99.3% prefix reuse',
        paragraphs: [
          'Built from TensorFold 1.2.7 (commit 93a2e93e) with MiaAI-Lab’s Spark patches (including 0003-kv-cache-fp8.patch and patched CUDA graph decode), the server runs five concurrent slots with exact greedy parity verified across serial vs 5-way batched execution.',
          'Speculative decoding chains up to 6 MTP proposals per verify round using a running-product probability cutoff (-0.4 threshold) with shared_drafts=0 so confidence termination stays accurate even under multi-stream batching. On code generation — where syntax is far more predictable than open prose — MTP drives single-stream decode from 50.1 tok/s all the way to 81.5 tok/s (85.7 tok/s engine rate) and 174.5 tok/s aggregate across five streams.',
          'In multi-turn validation on a 30K conversation, prefix caching resumed at least 99.3% of every follow-up prompt. In quality testing it achieved 5/5 Traditional Chinese exact matches, 4/4 strict tool-call checks, and 7/8 on paired OCR/visual reasoning PNGs (matching Qwen3-VL 8B on every upright image and identifying red → blue → green across a 12-second MP4 in 1.007 s).',
        ],
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: 'Why prefill stays almost flat from 4,084 tokens to 200,007 tokens',
        paragraphs: [
          'A textbook transformer’s prefill throughput collapses as context grows because quadratic attention overtakes linear projections. Qwen3.8 Flash Next’s 3:1 GDN-to-QSA ratio flips that curve on its head: across a 50× jump in fresh prompt length from 4K to 200K tokens, engine prefill only drifted from 2,387 tok/s (peak at 8K) to 2,099 tok/s at 200,007 tokens — passing 7/7 exact retrieval markers.',
        ],
        table: {
          caption: 'Fresh cold-prefill sweep from 4K to 200K tokens (7/7 exact retrieval)',
          headers: ['Prompt Tokens', 'Engine Prefill', 'TTFT', 'Retrieval'],
          rows: [
            ['4,084', '2,292 tok/s', '1.79 s', 'Pass'],
            ['8,177', '2,387 tok/s', '3.43 s', 'Pass'],
            ['16,366', '2,351 tok/s', '6.97 s', 'Pass'],
            ['32,767', '2,343 tok/s', '14.00 s', 'Pass'],
            ['65,544', '2,283 tok/s', '28.73 s', 'Pass'],
            ['131,056', '2,195 tok/s', '59.76 s', 'Pass'],
            ['200,007', '2,099 tok/s', '95.34 s', 'Pass'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-tensorfold.git',
      'cd qwen38-flash-next-single-dgx-spark-tensorfold',
      'python3 bin/recipe.py preflight && python3 bin/recipe.py fetch && python3 bin/recipe.py prepare',
      'python3 bin/recipe.py start && python3 bin/recipe.py smoke',
    ],
    smokeCommand: 'python3 tools/multimodal_smoke.py',
    references: [
      { label: 'GitHub Recipe & 45 Historical Runs', href: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-tensorfold' },
      { label: 'NVIDIA NVFP4 QAD Checkpoint', href: 'https://huggingface.co/nvidia/Qwen3.8-Flash-Next-FP4-Local' },
      { label: 'MiaAI-Lab Upstream Patches', href: 'https://github.com/MiaAI-Lab/Qwen3.8-Flash-Next-Single-DGX-Spark-TensorFold' },
      { label: 'Qwen3.8 Architecture Report', href: 'https://arxiv.org/html/2608.30320v1' },
    ],
  },
  {
    slug: 'inkling-2-mini-strata',
    repoName: 'inkling-2-mini-single-dgx-spark-strata',
    repoUrl: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-strata',
    date: '2026-11-23',
    title: 'Inkling 2 Mini on Strata: SQ-10 vs SQ-20 in 35.8 GiB',
    subtitle:
      'Cutting GPU memory by more than half vs vLLM while beating single-user decode speed on Thinking Machines’ looped 24→48-layer Inkling 2 Mini.',
    summary:
      'A head-to-head study of Strata 0.2.20 SQ-10 (10.47 GB, 44.43 tok/s, 35.8 GiB peak) and SQ-20 (19.35 GB, 36.40 tok/s, 100% top-1 agreement) against vLLM NVFP4 on one DGX Spark.',
    modelName: 'Inkling 2 Mini',
    modelFamily: 'Inkling 2 Mini',
    modelScale: '26.4B total · 3.4B active (5.4B looped)',
    engine: 'Strata 0.2.20',
    quant: 'SQ-10 (10.5 GB) / SQ-20 (19.4 GB)',
    speculative: 'Native DSpark draft',
    contextLimit: '262,144 tokens · FP16 KV',
    decode1u: 44.43,
    decode1uLabel: '44.43 tok/s (SQ-10)',
    multiLabel: '5-user aggregate',
    multiValue: '96.47 SQ-10 / 80.16 SQ-20',
    prefillLabel: '32K / 128K cold prefill',
    prefillValue: '1,152 / 632 tok/s',
    memoryPeakGib: 35.8,
    memoryPeakLabel: '35.8 GiB SQ-10 / 43.7 SQ-20',
    diskFootprint: '25 GB (SQ-20) / 35 GB (both)',
    endpointPort: 18911,
    modelId: 'inkling-2-mini-sq-10',
    posterImage: '/images/recipes/inkling-2-mini-strata.jpg',
    posterWidth: 1536,
    posterHeight: 1024,
    posterAlt:
      'Inkling 2 Mini Strata benchmark poster over Herbert James Draper Ulysses and the Sirens (1909): 44.43 tok/s 1-user decode, 96.47 tok/s 5-user aggregate, 35.8 GiB peak.',
    artworkCredit: 'Herbert James Draper, Ulysses and the Sirens (1909)',
    highlights: [
      { label: '44.43 tok/s SQ-10', tone: 'accent' },
      { label: '35.8 GiB GPU Peak', tone: 'accent' },
      { label: '100% Top-1 (SQ-20)', tone: 'accent' },
      { label: 'Looped 24→48 Depth', tone: 'neutral' },
      { label: 'Native DSpark', tone: 'neutral' },
    ],
    archKind: 'inkling2',
    benchKind: 'inkling-strata-compare',
    memoryLedger: {
      caption: 'Strata SQ-10 (35.8 GiB) & SQ-20 (43.7 GiB) vs vLLM (81.7 GiB) on 121.69 GiB GB10',
      totalGib: 121.69,
      note: 'SQ-10 leaves over 85 GiB of unified memory untouched on a DGX Spark — small enough to co-host alongside another model, embeddings, or a local coding stack.',
      segments: [
        { label: 'SQ-10 Packed Weights (~10.5 GB)', gib: 10.5, tone: 'accent' },
        { label: 'FP16 KV, DSpark & Runtime Peak Delta', gib: 25.3, tone: 'ink' },
        { label: 'SQ-20 Extra Peak Headroom (+7.9 GiB)', gib: 7.9, tone: 'blue' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'How Inkling 2 Mini gets 48 layers of reasoning out of 24 stored layers',
        paragraphs: [
          'Thinking Machines Lab’s Inkling 2 Mini (26.4B total parameters, ~3.4B base active / ~5.4B effective active per token) uses a looped-depth transformer design. Instead of storing 48 distinct layer weight sets, the checkpoint stores only 24 physical layers split into three zones: a 6-layer Prelude (0–5), a 12-layer recurrent Core (6–17), and a 6-layer Coda (18–23).',
          'Every token executes the Core three times (6 + 3×12 + 6 = 48 logical layer visits). On passes 2 and 3, each core layer runs four rank-64 cross-pass message readers — independently modulating Q, K, V, and MoE inputs using block summaries from the previous pass. Because the same weights produce distinct hidden representations on each pass, the runtime maintains 48 separate logical KV and short-convolution (kernel size 4) caches.',
          'Within every 6-layer block, 5 layers use 1,024-token sliding-window GQA (24 Q / 8 KV heads with learned sinks and gates) and the 6th performs full global attention. Each layer routes into 8 of 128 MoE experts with zero shared experts.',
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization Trade-off',
        heading: 'SQ-10 vs SQ-20: trading 7.65% top-1 agreement for +22% decode speed',
        paragraphs: [
          'Strata ships two packed `.strata` checkpoints whose labels reflect download size in gigabytes: SQ-10 (10.47 GB) and SQ-20 (19.35 GB). On Strata’s published verification vectors against the original checkpoint, SQ-20 preserves 100% held-out and WikiText-2 top-1 agreement (0.0 KL divergence), while SQ-10 compresses nearly 2× further at 92.35% held-out top-1 agreement (0.05017 KL).',
          'On GB10 unified memory, halving weight bytes moves single-user uncached decode from 36.40 tok/s (SQ-20) up to 44.43 tok/s (SQ-10) — slightly beating even vLLM’s 42.68 tok/s — while dropping sampled GPU peak from 43.7 GiB down to 35.8 GiB (less than half of vLLM’s 81.7 GiB).',
        ],
        table: {
          caption: 'Strata SQ-10 vs SQ-20 vs vLLM on one DGX Spark',
          headers: ['Profile', 'Download', '1u Uncached', '5u Aggregate', '32K Prefill', 'GPU Peak', 'Top-1 Match'],
          rows: [
            ['Strata SQ-10', '10.47 GB', '44.43 tok/s', '96.47 tok/s', '1,152 tok/s', '35.8 GiB', '92.35%'],
            ['Strata SQ-20', '19.35 GB', '36.40 tok/s', '80.16 tok/s', '1,118 tok/s', '43.7 GiB', '100.0%'],
            ['vLLM NVFP4/MXFP8', '18.8 GiB', '42.68 tok/s', '107.81 tok/s', '3,149 tok/s', '81.7 GiB', 'Official'],
          ],
        },
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine',
        heading: 'Strata 0.2.20 ARM64 CUDA 13 worker, DSpark drafting, and our reasoning adapter',
        paragraphs: [
          'Strata installs a self-contained ARM64 CUDA 13 `strata-inkling` binary verified by SHA-256 checksums — no Docker container needed. Both profiles run with `--kv fp16`, `--max-context 262144`, five slots, and `--draft dspark` native speculative drafting.',
          'One subtle engineering catch we discovered during benchmarking: Strata 0.2.20’s stock HTTP frontend emitted zero reasoning events on high-effort requests. Our recipe includes a lightweight local benchmark adapter (`bin/bench-adapter.py`) that applies the official Thinking Machines chat template and exposes tagged reasoning blocks so high-reasoning decode rates compare apples-to-apples against vLLM.',
        ],
        callout: {
          label: 'When to pick Strata vs vLLM',
          text: 'Pick Strata SQ-10 when you want fast single-user chat (44.43 tok/s) in a tiny 35.8 GiB footprint alongside other local services, or SQ-20 when you want zero-Docker exact fidelity in 43.7 GiB. Pick vLLM when you ingest massive 32K–128K cold prompts (vLLM prefills 2.7–3.9× faster: 3,149 vs 1,152 tok/s at 32K).',
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-strata.git',
      'cd inkling-2-mini-single-dgx-spark-strata',
      './bin/recipe.sh prepare sq-10',
      './bin/recipe.sh serve sq-10',
    ],
    smokeCommand: 'curl -fsS http://127.0.0.1:18911/health',
    references: [
      { label: 'GitHub Recipe & Raw Results', href: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-strata' },
      { label: 'Strata v0.2.20 Release', href: 'https://github.com/Niko1221/Strata/releases/tag/v0.2.20' },
      { label: 'Strata Inkling Model Card', href: 'https://huggingface.co/strata-engine/Inkling-2-Mini-Strata' },
      { label: 'Thinking Machines Announcement', href: 'https://thinkingmachines.ai/news/inkling-2-mini/' },
    ],
  },
  {
    slug: 'inkling-2-mini-vllm',
    repoName: 'inkling-2-mini-single-dgx-spark-vllm',
    repoUrl: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-vllm',
    date: '2026-11-21',
    title: 'Inkling 2 Mini on vLLM: Mixed NVFP4/MXFP8 & Native DSpark ×7',
    subtitle:
      'Running the official Thinking Machines checkpoint with 3,149 tok/s cold prefill, 107.8 tok/s five-user throughput, and 48-layer looped KV caches in ARM64 vLLM.',
    summary:
      'Deep dive into serving Thinking Machines’ looped 26.4B Inkling 2 Mini on vLLM: mixed layer-wise NVFP4/MXFP8 quantization, fused rank-64 loop-message reads, native 4-tap DSpark ×7 speculative decoding, and Auto vs FP8 KV cache tuning.',
    modelName: 'Inkling 2 Mini',
    modelFamily: 'Inkling 2 Mini',
    modelScale: '26.4B total · 5.4B looped active',
    engine: 'vLLM (CUDA 13 ARM64)',
    quant: 'NVFP4 (L0–19) + MXFP8 (L20–23)',
    speculative: 'Native DSpark ×7 (probabilistic)',
    contextLimit: '262K / req · 599K KV pool',
    decode1u: 42.7,
    decode1uLabel: '42.7 tok/s (219 ms TTFT)',
    multiLabel: '5-user aggregate',
    multiValue: '107.8 tok/s (1.73 s TTFT)',
    prefillLabel: '32K / 128K cold prefill',
    prefillValue: '3,149 / 2,464 tok/s',
    memoryPeakGib: 81.7,
    memoryPeakLabel: '81.7 GiB GPU peak',
    diskFootprint: '~18.8 GiB ckpt + Docker',
    endpointPort: 18905,
    modelId: 'thinkingmachines/Inkling-2-Mini',
    posterImage: '/images/recipes/inkling-2-mini-vllm.jpg',
    posterWidth: 1536,
    posterHeight: 1152,
    posterAlt:
      'Inkling 2 Mini on vLLM over John Martin Joshua Commanding the Sun to Stand Still upon Gibeon (1816): 42.7 tok/s 1-user, 107.8 tok/s 5-user, 3,149 tok/s 32K prefill.',
    artworkCredit: 'John Martin, Joshua Commanding the Sun to Stand Still upon Gibeon (1816)',
    artworkSourceUrl:
      'https://www.nga.gov/artworks/129865-joshua-commanding-sun-stand-still-upon-gibeon',
    highlights: [
      { label: '3,149 tok/s 32K Prefill', tone: 'accent' },
      { label: '107.8 tok/s 5u Agg', tone: 'accent' },
      { label: 'NVFP4 / MXFP8 Mixed', tone: 'accent' },
      { label: 'Native DSpark ×7', tone: 'neutral' },
      { label: '599K–836K KV Pool', tone: 'neutral' },
    ],
    archKind: 'inkling2',
    benchKind: 'inkling-vllm-compare',
    memoryLedger: {
      caption: 'vLLM 0.70 utilization budget on 121.69 GiB GB10 (81.7 GiB sampled GPU peak)',
      totalGib: 121.69,
      note: 'Weights take only 18.8 GiB; vLLM pre-allocates the remaining budget up to 0.70 utilization into a 599,083-token shared KV pool (expanding +40% to 836,176 tokens if FP8 E4M3 KV is enabled).',
      segments: [
        { label: 'Mixed NVFP4/MXFP8 Checkpoint + DSpark', gib: 18.8, tone: 'ink' },
        { label: '599K Shared KV Pool (48 logical layers) & Graphs', gib: 62.9, tone: 'accent' },
        { label: 'Host & OS Headroom', gib: 39.99, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'Three looped passes through 12 core layers, plus 48 distinct caches',
        paragraphs: [
          'Inkling 2 Mini stores 24 physical layers — Prelude (0–5), Core (6–17), and Coda (18–23) — and loops the 12 core layers three times for 48 logical layer visits per token. On passes 2 and 3, each core layer executes 48 total rank-64 cross-pass message reads per pass (four per layer, separately steering Q, K, V, and MoE inputs).',
          'Because a token’s hidden state evolves between pass 1, pass 2, and pass 3, vLLM cannot overwrite a single layer-6 KV cache; instead, it instantiates 48 distinct logical KV and conv-4 state slots. vLLM fuses the four message reads and batches their rank-64 controller projections so the loop overhead stays tiny.',
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Layer-Wise Mixed Quantization',
        heading: 'Why layers 0–19 use NVFP4 while the final Coda (20–23) stays in MXFP8',
        paragraphs: [
          'The official 18.8 GiB Thinking Machines snapshot (`ed40e7da`) applies asymmetric precision across depth: routed experts in stored layers 0–19 are quantized to 4-bit NVFP4, while the last four Coda layers (20–23) — directly upstream of the 201,024-entry logit head (soft-capped at 30) — stay in higher-precision 8-bit MXFP8.',
          'Keeping the final Coda experts in 8-bit protects output logit calibration at negligible disk cost, while the three-pass looped core (layers 6–17) gets the full bandwidth benefit of 4-bit NVFP4 across all three visits.',
        ],
      },
      {
        id: 'engine',
        kicker: '03 / Inference Engine & DSpark ×7',
        heading: 'Four-depth DSpark speculative decoding and Auto vs FP8 KV tuning',
        paragraphs: [
          'Bundled directly inside the checkpoint, the native DSpark drafter taps four target hidden states at logical visit IDs {5, 23, 41, 48} — sampling the prelude, passes two and three, and the final coda. A 3-layer network with a rank-256 recurrent correction head proposes 7 speculative continuation tokens (block size 8 = 1 committed anchor + 7 drafts) under probabilistic sampling.',
          'Our controlled ablations quantified every knob: turning DSpark off dropped single-stream median decode from ~40 to 37.84 tok/s (instrumentation measured 6,263 accepted out of 31,612 drafted positions, or 19.8% acceptance across the 7-token horizon). Switching KV cache explicitly to FP8 E4M3 boosted shared KV pool capacity by +40% (from 599,083 to 836,176 tokens), at the cost of a small dip in 5-user decode and 2–3 extra seconds on 128K prefill — which is why the default recipe preserves automatic KV dtype.',
        ],
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: 'High-throughput cold prefill and 5-stream concurrency',
        paragraphs: [
          'vLLM’s chunked prefill (8,192-token batch budget) and breakable CUDA graphs shine on long context: fresh retrieval prompts prefilled at 3,149 tok/s at 32K (10.40 s TTFT) and held 2,464 tok/s at 128K (53.19 s TTFT) — nearly 4× faster than Strata at 128K. Five simultaneous high-reasoning streams reached 107.8 tok/s aggregate (22.4 tok/s median per reader).',
        ],
        table: {
          caption: 'Measured vLLM baseline on 1× DGX Spark (November 21, 2026)',
          headers: ['Workload', 'Throughput', 'Median TTFT', 'Notes'],
          rows: [
            ['Prose decode, 1 user', '42.7 tok/s', '219 ms', 'High reasoning, 400 out'],
            ['Prose decode, 5 users', '107.8 tok/s agg', '1.73 s', '22.4 tok/s median/req'],
            ['32K cold prefill', '3,149 tok/s', '10.40 s', 'Median of 3 fresh prompts'],
            ['128K cold prefill', '2,464 tok/s', '53.19 s', '3/3 exact key retrieval'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-vllm.git',
      'cd inkling-2-mini-single-dgx-spark-vllm',
      './bin/recipe.sh doctor && ./bin/recipe.sh fetch',
      './bin/recipe.sh serve',
    ],
    smokeCommand: './bin/recipe.sh smoke',
    references: [
      { label: 'GitHub Recipe & Tuning Traces', href: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-vllm' },
      { label: 'vLLM Inkling 2 Mini Architecture Blog', href: 'https://vllm.ai/blog/2026-11-20-inkling2-mini' },
      { label: 'DSpark Paper (arXiv:2607.05147)', href: 'https://arxiv.org/abs/2607.05147' },
      { label: 'Official Checkpoint (ed40e7da)', href: 'https://huggingface.co/thinkingmachines/Inkling-2-Mini' },
    ],
  },
  {
    slug: 'hy4-flash-llamacpp',
    repoName: 'hy4-flash-single-dgx-spark-llamacpp',
    repoUrl: 'https://github.com/outsmartchad/hy4-flash-single-dgx-spark-llamacpp',
    date: '2026-11-22',
    title: 'HY4 Flash on Patched llama.cpp: SSD-Mapped Engrams & MTP Tuning',
    subtitle:
      'Serving a 148.65 GiB Tencent HY4 Flash checkpoint on a 128 GB Spark by memory-mapping its 64B Engram table from NVMe — and proving why MTP ×2 wins at 1 user while MTP off wins at 5.',
    summary:
      'An end-to-end systems study of Tencent’s ~220B HY4 Flash on AngelSlim’s sm_121a llama.cpp patch: 34.72 tok/s single-user peak with probabilistic MTP ×2, 61.15 tok/s 5-user aggregate with MTP off, and 695–702 tok/s 32K cold prefill.',
    modelName: 'HY4 Flash',
    modelFamily: 'HY4 Flash',
    modelScale: '~220B total · 11.3B active (+64B Engram)',
    engine: 'Patched llama.cpp (sm_121a)',
    quant: 'Spark-4Bit-Fast GGUF + F16 KV',
    speculative: 'Probabilistic MTP ×2 (1u) / Off (5u)',
    contextLimit: '196,608 tokens · F16 KV',
    decode1u: 34.72,
    decode1uLabel: '34.72 tok/s peak (32.76 med)',
    multiLabel: '5-user aggregate (MTP off)',
    multiValue: '61.15 tok/s peak (202 ms TTFT)',
    prefillLabel: '32K / 128K cold prefill',
    prefillValue: '702 / 592 tok/s (695 / 594 card)',
    memoryPeakGib: 92.7,
    memoryPeakLabel: '92.7 GiB GPU peak (148.65 GiB disk)',
    diskFootprint: '~160 GB free SSD (148.65 GiB ckpt)',
    endpointPort: 18911,
    modelId: 'hy4-flash',
    posterImage: '/images/recipes/hy4-flash-llamacpp.jpg',
    posterWidth: 1536,
    posterHeight: 1024,
    posterAlt:
      'HY4 Flash on patched llama.cpp over monochrome Blade Runner 2049 cityscape: 34.72 tok/s 1-user decode, 61.15 tok/s 5-user aggregate, 92.7 GiB peak, SSD-mapped Engram table.',
    artworkCredit: 'Blade Runner 2049 — Monochrome Cityscape Plate',
    highlights: [
      { label: '148.65 GiB on 128 GB', tone: 'accent' },
      { label: '34.72 tok/s 1u Peak', tone: 'accent' },
      { label: 'SSD-Mapped Engram', tone: 'accent' },
      { label: '61.15 tok/s 5u (MTP Off)', tone: 'neutral' },
      { label: 'Probabilistic MTP ×2', tone: 'neutral' },
    ],
    archKind: 'hy4',
    benchKind: 'hy4-mtp-inversion',
    memoryLedger: {
      caption: 'How a 148.65 GiB GGUF fits in 121.69 GiB physical RAM (92.7 GiB GPU peak, 22.3 GiB min MemAvailable)',
      totalGib: 121.69,
      note: 'Because the ~64B Engram table (`per_layer_token_embd.weight`) is mmap’d to CPU and paged selectively from NVMe, GPU allocation peaks at 92.7 GiB while the OS retains at least 22.3 GiB MemAvailable.',
      segments: [
        { label: 'GPU Backbone (42 MLA + 512-Expert MoE + F16 KV)', gib: 92.7, tone: 'accent' },
        { label: 'Min Linux MemAvailable & Hot Engram Pages', gib: 22.3, tone: 'blue' },
        { label: 'Kernel & System', gib: 6.69, tone: 'soft' },
      ],
    },
    sections: [
      {
        id: 'base-model',
        kicker: '01 / Base Architecture',
        heading: 'MLA rank-512, bottlenecked MoE, and 64B Engram phrase tables',
        paragraphs: [
          'Tencent’s HY4 Flash packs ~220B total parameters: a 155.5B language backbone (11.3B text-active per token) plus roughly 64B parameters stored inside four Engram phrase-lookup tables injected at layer indices {1, 11, 21, 31}.',
          'Its 42 decoder blocks open with 2 sparse-attention blocks followed by 10 repeating groups of 3 sliding-window blocks (512-token window) and 1 IndexPool sparse-attention block (selecting up to 2,048 positions from wider history). All attention blocks use Multi-Head Latent Attention (MLA) with a compressed KV latent rank of 512.',
          'Layers 1–41 use a bottlenecked Mixture-of-Experts design: a router inspects the full 3,072-wide vector, picks 16 of 512 routed experts alongside a shared expert, and compresses inputs 3,072 → 1,536 inside the routed branch before projecting back. Four Identity Hyper-Connection residual streams carry features across depth.',
        ],
        bullets: [
          {
            label: 'Engram hash lookups (layers 1, 11, 21, 31)',
            text: '8 bigram + 8 trigram hashes per injection point read only a few learned phrase vectors per token — ideal for CPU mmap paging directly off NVMe SSD.',
          },
          {
            label: '30 sliding + 12 IndexPool sparse MLA blocks',
            text: 'Combines local 512-token syntactic windows with compressed rank-512 latent long-range retrieval up to 196,608 configured positions.',
          },
        ],
      },
      {
        id: 'quantization',
        kicker: '02 / Quantization & Placement',
        heading: 'Running a 148.65 GiB mixed 4-bit GGUF without exhausting 128 GB RAM',
        paragraphs: [
          'AngelSlim’s Spark-4Bit-Fast GGUF weighs 148.65 GiB on disk — 27 GiB larger than the entire Linux-visible physical memory of a DGX Spark (121.69 GiB). Like other modern GGUF profiles, "4-bit" is mixed-precision rather than uniform 4 bits everywhere, saving ~2.7 GiB compared to the standard Spark-4Bit build while keeping F16 KV cache for 196,608-token context.',
          'The secret to booting without OOM is surgical placement: AngelSlim’s llama.cpp patch compiles specifically for CUDA architecture sm_121a (Blackwell GB10), pins the core compute weights on the GPU path, and directs `per_layer_token_embd.weight` (the Engram tables) to memory-mapped CPU pages. Linux simply faults in the few requested phrase pages from SSD and reclaims cold pages automatically, capping GPU allocation at 92.7 GiB with 22.3 GiB minimum `MemAvailable`.',
        ],
      },
      {
        id: 'engine',
        kicker: '03 / Speculative Decoding Inversion',
        heading: 'Why probabilistic MTP ×2 wins at 1 user — and MTP off wins at 5 users',
        paragraphs: [
          'One of the clearest empirical lessons across all seven Spark recipes came from systematically sweeping HY4 Flash’s `draft-mtp` speculative depth under controlled A/B/A brackets.',
          'At 1 user (purely memory-bandwidth bound), greedy MTP ×3 beat MTP off by +9% (28.12 vs 25.78 tok/s median, 41% draft acceptance), while over-drafting at MTP ×5 collapsed acceptance to 26% and dropped below baseline (22.00 tok/s). Switching to probabilistic MTP ×2 unlocked another jump to 32.76 tok/s median and 34.72 tok/s peak (134 ms TTFT).',
          'At 5 concurrent users, the exact opposite happened! Batching 5 streams already saturates GPU arithmetic and KV traffic; verifying speculative suffixes multiplies wasted work across streams. Turning MTP completely off jumped aggregate throughput from 56.09 (MTP ×3) and 59.21 (MTP ×1) to 61.15 tok/s — and slashed TTFT from 707 ms down to 202 ms.',
        ],
        callout: {
          label: 'Rule of thumb on GB10',
          text: 'Speculative decoding trades idle compute for bandwidth savings. At batch = 1, probabilistic MTP ×2 gives a +27% median boost (25.78 → 32.76 tok/s). At batch = 5, turn MTP off for +9% higher aggregate throughput and 3.5× lower TTFT.',
        },
      },
      {
        id: 'benchmarks',
        kicker: '04 / Measured Results',
        heading: 'Full MTP sweep, 5-user inversion, and 128K cold prefill',
        paragraphs: [
          'Cold prefill on probabilistic MTP ×2 (thinking off, zero cached prompt tokens) measured 702.4 tok/s engine / 701.8 tok/s client at 32,762 tokens (46.68 s TTFT) and 591.8 tok/s engine / 591.0 tok/s client at 131,073 tokens (221.77 s TTFT), passing exact retrieval at both lengths along with Traditional Chinese exact copy and synthetic tool-call round trips.',
        ],
        table: {
          caption: 'Controlled single-user and five-user MTP sweep on 1× DGX Spark',
          headers: ['Concurrency & Preset', 'Median', 'Fastest', 'Median TTFT'],
          rows: [
            ['1 user · MTP off', '25.78 tok/s', '26.00 tok/s', '131 ms'],
            ['1 user · MTP ×5 (26% acc)', '22.00 tok/s', '23.49 tok/s', '136 ms'],
            ['1 user · MTP ×3 (41% acc)', '28.12 tok/s', '30.49 tok/s', '135 ms'],
            ['1 user · Greedy MTP ×2', '30.75 tok/s', '32.34 tok/s', '134 ms'],
            ['1 user · Probabilistic MTP ×2', '32.76 tok/s', '34.72 tok/s', '134 ms'],
            ['5 users · MTP ×3 agg', '54.22 tok/s', '56.09 tok/s', '707 ms'],
            ['5 users · MTP ×1 agg', '57.81 tok/s', '59.21 tok/s', '211 ms'],
            ['5 users · MTP off agg', '60.29 tok/s', '61.15 tok/s', '202 ms'],
          ],
        },
      },
    ],
    quickstart: [
      'git clone https://github.com/outsmartchad/hy4-flash-single-dgx-spark-llamacpp.git',
      'cd hy4-flash-single-dgx-spark-llamacpp',
      './bin/recipe.sh doctor && ./bin/recipe.sh build fast && ./bin/recipe.sh fetch fast',
      './bin/recipe.sh serve fast',
    ],
    smokeCommand:
      "curl -fsS http://127.0.0.1:18911/v1/chat/completions -H 'Content-Type: application/json' -d '{\"model\":\"hy4-flash\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with HY4_OK\"}],\"max_tokens\":32}'",
    references: [
      { label: 'GitHub Recipe & Raw Tuning JSONs', href: 'https://github.com/outsmartchad/hy4-flash-single-dgx-spark-llamacpp' },
      { label: 'Tencent HY4 Flash Model Card', href: 'https://huggingface.co/tencent/Hy4-flash' },
      { label: 'AngelSlim Spark GGUF & sm_121a Patch', href: 'https://huggingface.co/AngelSlim/Hy4-flash-GGUF' },
      { label: 'Engram Research (arXiv:2601.07372)', href: 'https://arxiv.org/abs/2601.07372' },
    ],
  },
];

// Sort newest first while keeping consistent tie-breaking by decode speed
export const RECIPES_SORTED: Recipe[] = [...RECIPES].sort((a, b) =>
  b.date !== a.date ? b.date.localeCompare(a.date) : b.decode1u - a.decode1u
);

export const RECIPE_FAMILIES: RecipeModelFamily[] = [
  'Qwen3.8 Flash Next',
  'Inkling 2 Mini',
  'GLM 5.3 Flash',
  'HY4 Flash',
];
