export type WorkChapter = 'Sign Language' | 'Local AI' | 'Consumer Apps' | 'Onchain';

export interface WorkItem {
  id: string;
  name: string;
  date: string; // YYYY-MM or YYYY-MM-DD
  chapter: WorkChapter;
  status: 'Shipped' | 'Open Source' | 'In Progress' | 'Contribution';
  featured?: boolean;
  summary: string;
  metric: string;
  stack: string[];
  href?: string;
  hrefLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  pressHref?: string;
  pressLabel?: string;
}

export interface SparkBenchmarkRow {
  model: string;
  engine: string;
  quant: string;
  decode1u: string;
  prefill: string;
  date: string;
  repo: string;
}

export const WORK_CHAPTERS: WorkChapter[] = [
  'Sign Language',
  'Local AI',
  'Consumer Apps',
  'Onchain',
];

export const WORKS: WorkItem[] = [
  {
    id: 'opendeaf',
    name: 'OpenDeaf',
    date: '2026-12',
    chapter: 'Sign Language',
    status: 'In Progress',
    featured: true,
    summary:
      'A 3D sign language engine focused on Cantonese and Hong Kong Sign Language (HKSL), alongside CSL, ASL, and custom family signs. Uses a compact 800-byte/frame 30 Hz motion format across Python, TypeScript, and Swift on a 55-bone open rig.',
    metric: '55-bone rig · 800 B/frame',
    stack: ['Python', 'SwiftUI', 'RealityKit', 'TypeScript', 'HKSL'],
  },
  {
    id: 'universal-robot-sign',
    name: 'Universal Robot Sign Language',
    date: '2026-12',
    chapter: 'Sign Language',
    status: 'In Progress',
    featured: true,
    summary:
      'A visual communication protocol that lets two autonomous robots from different makers coordinate using only cameras and gestures — no cloud, radio, or shared network required.',
    metric: 'Zero-radio · Visual handshake',
    stack: ['Vision', 'Robotics', 'Protocol Design', 'Local Runtime'],
  },
  {
    id: '321goshoot',
    name: '321GoShoot',
    date: '2026-04',
    chapter: 'Consumer Apps',
    status: 'Shipped',
    featured: true,
    summary:
      'Beyblade X companion app for players in Hong Kong and Taiwan on iOS and Android. Reached Top 5 on the App Store Social Networking chart in April, Top 20 overall downloads across its first 3 months (Apr–Jun), and was featured on TVB Sunday Report in July. Pairs with BeyBattle Pass over Bluetooth for launch RPM curves, plus 64-player tournaments, live maps, clubs, a 1,350+ parts catalog, and a marketplace in 7 languages.',
    metric: '35,000+ users · App Store Top 5 Social',
    stack: ['SwiftUI', 'Kotlin', 'Core Bluetooth', 'Firebase', '190+ Cloud Functions'],
    href: 'https://apps.apple.com/us/app/321goshoot/id6762259024',
    hrefLabel: 'App Store',
    secondaryHref: 'https://play.google.com/store/apps/details?id=app.goshoot.android',
    secondaryLabel: 'Google Play',
    pressHref: 'https://youtu.be/sEOFJ-X5xcw',
    pressLabel: 'TVB Sunday Report',
  },
  {
    id: 'dgx-spark-recipes',
    name: 'DGX Spark LLM Benchmarks',
    date: '2026-11',
    chapter: 'Local AI',
    status: 'Open Source',
    featured: true,
    summary:
      'Sixteen reproducible setups for running large open-weight LLMs locally on a single 128 GB NVIDIA DGX Spark across Hibana, Magnitude, TensorFold, vLLM, SGLang, Strata, and llama.cpp — each pinned to exact commits and measured throughput.',
    metric: 'Up to 101.7 tok/s · 16 repos',
    stack: ['CUDA', 'NVFP4', 'vLLM', 'TensorFold', 'Magnitude', 'Hibana'],
    href: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana',
    hrefLabel: 'Hibana Repo',
    secondaryHref: 'https://github.com/outsmartchad/glm-5-3-flash-single-dgx-spark-magnitude',
    secondaryLabel: 'GLM 5.3 Repo',
  },
  {
    id: 'solana-dex-cli',
    name: 'solana-dex-cli',
    date: '2026-03',
    chapter: 'Onchain',
    status: 'Open Source',
    featured: true,
    summary:
      'A command-line tool and Node.js library covering 18 Solana DEX adapters, 2 swap aggregators, 12 concurrent SWQoS transaction landing processors, Yellowstone gRPC event streams, and automated LP rebalancing.',
    metric: '584+ GitHub stars · 18 DEX adapters',
    stack: ['TypeScript', 'Solana', 'Yellowstone gRPC', 'SWQoS', 'DeFi'],
    href: 'https://github.com/outsmartchad/solana-dex-cli',
    hrefLabel: 'GitHub',
  },
  {
    id: 'zodiac-liquidity',
    name: 'Zodiac Liquidity',
    date: '2026-02',
    chapter: 'Onchain',
    status: 'Open Source',
    featured: true,
    summary:
      'Privacy protocol for swaps and liquidity positions on Meteora DAMM v2, combining Arcium MPC encrypted state with a zero-knowledge mixer to keep wallet links and position sizes private. Built for the Solana Privacy Hackathon 2026.',
    metric: 'Arcium MPC + ZK · Privacy Hackathon',
    stack: ['Rust', 'Arcis Circuits', 'Arcium MPC', 'TypeScript', 'Solana'],
    href: 'https://github.com/outsmartchad/zodiac-liquidity',
    hrefLabel: 'GitHub',
    secondaryHref: 'https://zodiac-liquidity.app/',
    secondaryLabel: 'Live Site',
  },
  {
    id: 'multichain-execution',
    name: 'Multichain Execution & Market Recorder',
    date: '2026-10',
    chapter: 'Onchain',
    status: 'In Progress',
    summary:
      'A seven-chain real-time trading coordinator paired with a zero-backpressure TimescaleDB candle and market data recorder (onchain-ohlcv), built for 24/7 uptime without blocking the hot path.',
    metric: '7 chains · 157-day uptime',
    stack: ['TypeScript', 'Solana', 'EVM', 'Sui', 'TON', 'TimescaleDB'],
  },
  {
    id: 'meteora-contribution',
    name: 'MeteoraAg / damm-v2-sdk',
    date: '2026-01',
    chapter: 'Onchain',
    status: 'Contribution',
    summary:
      'Open-source pull request adding Token-2022 transfer hook validation for Meteora DAMM v2 pool creation.',
    metric: 'Merged upstream',
    stack: ['TypeScript', 'Solana', 'Token-2022'],
    href: 'https://github.com/MeteoraAg/damm-v2-sdk',
    hrefLabel: 'GitHub',
  },
];

export const SPARK_BENCHMARKS: SparkBenchmarkRow[] = [
  {
    model: 'Qwen 3.8 Flash Next',
    engine: 'Hibana (fast)',
    quant: 'NVFP4',
    decode1u: '101.7 tok/s',
    prefill: '3,796 tok/s @ 32K',
    date: '2026-11-22',
    repo: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana',
  },
  {
    model: 'Qwen 3.8 Flash Next (180B/6B)',
    engine: 'Magnitude CUDA',
    quant: 'Q2_0 + MTP',
    decode1u: '81.99 tok/s',
    prefill: '739.0 tok/s @ 64K',
    date: '2026-11-25',
    repo: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-magnitude',
  },
  {
    model: 'Qwen 3.8 Flash Next',
    engine: 'TensorFold 1.2.7',
    quant: 'NVFP4 QAD',
    decode1u: '56.0 tok/s',
    prefill: '2,343 tok/s @ 32K',
    date: '2026-11-22',
    repo: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-tensorfold',
  },
  {
    model: 'Inkling 2 Mini (26.4B)',
    engine: 'Strata SQ-10',
    quant: 'SQ-10',
    decode1u: '44.43 tok/s',
    prefill: '96.47 agg (5u)',
    date: '2026-11-23',
    repo: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-strata',
  },
  {
    model: 'Inkling 2 Mini (26.4B)',
    engine: 'vLLM + DSpark ×7',
    quant: 'NVFP4/MXFP8',
    decode1u: '42.7 tok/s',
    prefill: '18.8 GiB weights',
    date: '2026-11-23',
    repo: 'https://github.com/outsmartchad/inkling-2-mini-single-dgx-spark-vllm',
  },
  {
    model: 'HY4 Flash',
    engine: 'Patched llama.cpp',
    quant: 'MTP ×2',
    decode1u: '34.72 tok/s',
    prefill: '695 tok/s @ 32K',
    date: '2026-11-23',
    repo: 'https://github.com/outsmartchad/hy4-flash-single-dgx-spark-llamacpp',
  },
  {
    model: 'GLM 5.3 Flash (321B/18B)',
    engine: 'Magnitude CUDA',
    quant: 'UD-IQ2_XXS',
    decode1u: '14.27 tok/s',
    prefill: '639.6 tok/s @ 64K',
    date: '2026-11-25',
    repo: 'https://github.com/outsmartchad/glm-5-3-flash-single-dgx-spark-magnitude',
  },
];
