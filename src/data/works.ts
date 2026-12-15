import { chinesePath, studyPath } from '@/utils/opendeaf';

export type WorkChapter = 'Sign Language' | 'Local AI' | 'Consumer Apps' | 'Onchain';

export interface WorkHighlight {
  label: string;
  tone?: 'accent' | 'neutral';
  href?: string;
}

export interface WorkItem {
  id: string;
  name: string;
  date: string; // YYYY-MM or YYYY-MM-DD
  chapter: WorkChapter;
  status: 'Shipped' | 'Open Source' | 'In Progress' | 'Contribution';
  featured?: boolean;
  summary: string;
  metric: string;
  highlights: WorkHighlight[];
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
    name: 'OpenDeaf & OpenSign',
    date: '2026-12',
    chapter: 'Sign Language',
    status: 'In Progress',
    featured: true,
    summary:
      'An independent research prototype for Cantonese and Hong Kong Sign Language. I’m testing how a 3D avatar reproduces handshape and facial expression, and where a Cantonese model loses the meaning of a sentence.',
    metric: 'OpenSign · Research prototype',
    highlights: [
      { label: '3D avatar', tone: 'accent' },
      { label: 'Cantonese', tone: 'accent' },
      { label: 'HKSL', tone: 'neutral' },
    ],
    stack: ['OpenSign', 'MotionVAE', 'mmBERT'],
    href: studyPath,
    hrefLabel: 'Research log',
    secondaryHref: chinesePath,
    secondaryLabel: '繁體中文',
  },
  {
    id: '321goshoot',
    name: '321GoShoot',
    date: '2026-04',
    chapter: 'Consumer Apps',
    status: 'Shipped',
    featured: true,
    summary:
      'Beyblade X companion app for players in Hong Kong and Taiwan on iOS and Android. Includes Bluetooth launcher telemetry, tournaments, live battle maps, clubs, a full parts catalog, and a community marketplace.',
    metric: '35k+ users · App Store Top 5',
    highlights: [
      { label: '35k+ Users', tone: 'accent' },
      { label: 'App Store Top 5', tone: 'accent' },
      { label: 'Top 20 Overall', tone: 'accent' },
      { label: 'TVB Sunday Report', tone: 'accent', href: 'https://youtu.be/sEOFJ-X5xcw' },
      { label: '7 Languages', tone: 'neutral' },
    ],
    stack: ['iOS', 'Android', 'Bluetooth'],
    href: 'https://321goshoot.app/',
    hrefLabel: '321goshoot.app',
    secondaryHref: 'https://apps.apple.com/us/app/321goshoot/id6762259024',
    secondaryLabel: 'App Store',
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
      'Seventeen reproducible guides and benchmarks for running large open-weight AI models locally on a single 128 GB NVIDIA DGX Spark — from fast everyday models to 300B+ parameter models on one desk.',
    metric: 'Up to 101.7 tok/s · 17 repos',
    highlights: [
      { label: 'Open-Weight LLMs', tone: 'accent' },
      { label: '101.7 tok/s', tone: 'accent' },
      { label: '300B+ Models', tone: 'neutral' },
      { label: '17 Repos', tone: 'neutral' },
      { label: '128 GB DGX Spark', tone: 'neutral' },
    ],
    stack: ['DGX Spark', 'Local AI'],
    href: 'https://github.com/outsmartchad',
    hrefLabel: 'GitHub',
  },
  {
    id: 'solana-dex-cli',
    name: 'solana-dex-cli',
    date: '2026-03',
    chapter: 'Onchain',
    status: 'Open Source',
    featured: true,
    summary:
      'Open-source command-line tool and developer library for trading, streaming live market data, and managing liquidity across major Solana exchanges.',
    metric: '584+ stars · 18 DEXs',
    highlights: [
      { label: '584+ Stars', tone: 'accent' },
      { label: '18 DEXs', tone: 'accent' },
      { label: 'CLI & SDK', tone: 'neutral' },
    ],
    stack: ['TypeScript', 'Solana', 'DeFi'],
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
      'Privacy-focused app for swapping tokens and providing liquidity on Solana without exposing wallet links or position sizes.',
    metric: 'Solana Privacy Hackathon 2026',
    highlights: [
      { label: 'Solana Privacy Hackathon 2026', tone: 'accent' },
      { label: 'Private Swaps & LP', tone: 'neutral' },
    ],
    stack: ['Rust', 'Privacy', 'Solana'],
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
      'Real-time trading system and continuous market data recorder running across seven blockchains, built for 24/7 reliability.',
    metric: '7 chains · 157-day uptime',
    highlights: [
      { label: '157-Day Uptime', tone: 'accent' },
      { label: '7 Chains', tone: 'neutral' },
    ],
    stack: ['Trading', 'Market Data', 'Multi-chain'],
  },
  {
    id: 'meteora-contribution',
    name: 'MeteoraAg / damm-v2-sdk',
    date: '2025-11',
    chapter: 'Onchain',
    status: 'Contribution',
    summary:
      'Open-source contribution adding token safety checks for pool creation in Meteora’s liquidity SDK.',
    metric: 'Merged upstream',
    highlights: [
      { label: 'Merged Upstream', tone: 'accent' },
      { label: 'Open Source', tone: 'neutral' },
    ],
    stack: ['TypeScript', 'Solana'],
    href: 'https://github.com/MeteoraAg/damm-v2-sdk/pull/83',
    hrefLabel: 'GitHub',
  },
];

export const SPARK_BENCHMARKS: SparkBenchmarkRow[] = [
  {
    model: 'Qwen 3.8 Flash Next',
    engine: 'Hibana (fast)',
    quant: '3-bit W3 + NVFP4 KV',
    decode1u: '101.7 tok/s',
    prefill: '3,796 tok/s @ 32K',
    date: '2026-11-21',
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
