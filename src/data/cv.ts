export interface CvEntry {
  role: string;
  org: string;
  period: string;
  summary: string;
  href?: string;
  pressHref?: string;
  pressLabel?: string;
}

export interface CvSkillGroup {
  label: string;
  items: string;
}

export const CV = {
  name: 'Vincent So',
  handle: 'outsmartchad',
  location: 'Hong Kong',
  headline: 'Independent Software Engineer & Builder · Consumer Apps, Local AI & Onchain Tools',
  statement:
    'I build fast, practical software end-to-end — from mobile communities used by tens of thousands of people to local AI benchmarks, onchain tools, and sign-language systems.',
  practice: [
    {
      role: 'Independent Researcher & Builder',
      org: 'Personal Studio · Hong Kong',
      period: '2025 — Present',
      summary:
        'Building across four areas: OpenDeaf and the OpenSign open-weights sign language model (starting with Hong Kong Sign Language and built to scale across all languages), visual gesture communication for autonomous robots (Universal Robot Sign Language), local LLM benchmarks on a single 128 GB DGX Spark, and multi-chain trading tools.',
    },
    {
      role: 'Founder & Sole Engineer',
      org: '321GoShoot (iOS & Android)',
      period: '2026 — Present',
      summary:
        'Built and shipped the Beyblade X companion app for Hong Kong & Taiwan on iOS and Android. Grown organically to 35,000+ users — reaching Top 5 in App Store Social Networking (Apr 2026), Top 20 overall downloads across all apps in its first 3 months (Apr–Jun 2026), and featured on TVB Sunday Report (Jul 2026). Includes Bluetooth launcher telemetry, tournaments, live battle maps, clubs, a parts catalog, and a marketplace in 7 languages.',
      href: 'https://321goshoot.app/',
      pressHref: 'https://youtu.be/sEOFJ-X5xcw',
      pressLabel: 'Watch TVB Sunday Report feature',
    },
    {
      role: 'Creator & Open-Source Maintainer',
      org: 'solana-dex-cli',
      period: '2024 — 2026',
      summary:
        'Built an open-source Solana trading CLI and Node.js library (584+ GitHub stars) covering 18 exchanges, live market streams, and automated liquidity management.',
      href: 'https://github.com/outsmartchad/solana-dex-cli',
    },
  ] as CvEntry[],
  selectedProjects: [
    {
      role: 'DGX Spark Local AI Benchmarks',
      org: '16 Reproducible Open-Source Repos',
      period: 'Nov 2026',
      summary:
        'Published 16 reproducible setups and benchmarks for running large open-weight AI models locally on a single 128 GB NVIDIA DGX Spark — from 100+ tok/s fast models to 300B+ parameter models on one machine.',
      href: 'https://github.com/outsmartchad?tab=repositories&q=dgx-spark',
    },
    {
      role: 'Zodiac Liquidity — Solana Privacy Hackathon 2026',
      org: 'Private Swaps & Liquidity on Solana',
      period: 'Jan — Feb 2026',
      summary:
        'Built a privacy-focused app for swapping tokens and providing liquidity on Solana without exposing wallet links or position sizes.',
      href: 'https://github.com/outsmartchad/zodiac-liquidity',
    },
    {
      role: 'Open-Source Protocol Contribution',
      org: 'MeteoraAg / damm-v2-sdk',
      period: '2026',
      summary:
        'Contributed upstream token safety checks for pool creation in Meteora’s liquidity SDK.',
      href: 'https://github.com/MeteoraAg/damm-v2-sdk',
    },
  ] as CvEntry[],
  skills: [
    {
      label: 'Systems & Languages',
      items: 'TypeScript, Python, Swift (SwiftUI / RealityKit / Core Bluetooth), Rust, Kotlin (Jetpack Compose), Go, C / C++, SQL',
    },
    {
      label: 'AI & Local Silicon',
      items: 'NVIDIA DGX Spark (GB10), CUDA, vLLM, SGLang, TensorFold, Magnitude, Hibana, llama.cpp, NVFP4 / GGUF quantization, speculative decoding (MTP / DSpark), MCP & multi-agent harnesses',
    },
    {
      label: 'Onchain & Markets',
      items: 'Solana (Anchor, Yellowstone gRPC, SWQoS / Jito, Token-2022, Meteora, Raydium, Orca, PumpSwap), Arcium MPC / Arcis circuits, EVM / Sui / TON / Hyperliquid execution, TimescaleDB microstructure',
    },
    {
      label: 'Product & Engineering',
      items: 'End-to-end iOS & Android shipping, Firebase (Cloud Functions, Firestore rules, Auth), Astro, Next.js, multi-language localization (English, Cantonese, Chinese)',
    },
  ] as CvSkillGroup[],
  languages: 'English · Cantonese (native) · Chinese',
  note: 'Open to collaborations in local AI, robotics, and software engineering.',
};
