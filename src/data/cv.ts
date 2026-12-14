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
  headline: 'Independent Systems Builder · Local AI Silicon, Consumer Products & Onchain Infrastructure',
  statement:
    'I build end-to-end systems that survive contact with the real world — from mobile communities used by tens of thousands of people, to deterministic local AI inference recipes, zero-backpressure trading engines, and silent gesture-based communication protocols.',
  practice: [
    {
      role: 'Independent Researcher & Systems Builder',
      org: 'Personal Studio · Hong Kong',
      period: '2025 — Present',
      summary:
        'Designing and shipping software across four frontiers: Deaf-first 3D Hong Kong Sign Language synthesis (OpenDeaf), network-independent visual gesture protocols for autonomous robots (Universal Robot Sign Language), single-node 128 GB DGX Spark frontier LLM inference optimization (16+ published reproducible recipes), and multi-chain market execution & microstructure infrastructure.',
    },
    {
      role: 'Founder & Sole End-to-End Engineer',
      org: '321GoShoot (iOS & Android)',
      period: '2026 — Present',
      summary:
        'Built and shipped the Beyblade X battle, hardware-telemetry, and tournament app for Hong Kong & Taiwan on iOS and Android. Grown organically to 35,000+ users — reaching Top 5 in App Store Social Networking (Apr 2026), Top 20 overall downloads across all apps in its first 3 months (Apr–Jun 2026), and featured on TVB Sunday Report (Jul 2026). Built with SwiftUI, Kotlin/Jetpack Compose, Core Bluetooth BeyBattle Pass RPM telemetry, 190+ TypeScript Cloud Functions, live maps, marketplace, and 7 languages.',
      href: 'https://apps.apple.com/us/app/321goshoot/id6762259024',
      pressHref: 'https://youtu.be/sEOFJ-X5xcw',
      pressLabel: 'Watch TVB Sunday Report feature',
    },
    {
      role: 'Creator & Open-Source Maintainer',
      org: 'solana-dex-cli',
      period: '2024 — 2026',
      summary:
        'Built an open-source Solana DEX trading CLI and Node.js library (584+ GitHub stars) spanning 18 onchain DEX adapters, 12 concurrent SWQoS transaction landing processors, Yellowstone gRPC event streaming, and automated LP management.',
      href: 'https://github.com/outsmartchad/solana-dex-cli',
    },
  ] as CvEntry[],
  selectedProjects: [
    {
      role: 'DGX Spark Local Inference Lab',
      org: '16 Measured Open-Source Recipes',
      period: 'Nov 2026',
      summary:
        'Published reproducible single-node 128 GB NVIDIA DGX Spark recipes across Hibana, Magnitude CUDA, TensorFold, vLLM, SGLang, Strata, and patched llama.cpp — reaching 101.7 tok/s prose decode on Qwen 3.8 Flash Next and running 321B GLM 5.3 Flash in 98.30 GiB RSS.',
      href: 'https://github.com/outsmartchad/qwen38-flash-next-single-dgx-spark-hibana',
    },
    {
      role: 'Zodiac Liquidity — Solana Privacy Hackathon 2026',
      org: 'Arcium MPC + ZK Mixer Protocol',
      period: 'Jan — Feb 2026',
      summary:
        'Architected a private super-app for Meteora DAMM v2 swaps and liquidity provision combining Arcis MPC circuits with zero-knowledge wallet unlinkability.',
      href: 'https://github.com/outsmartchad/zodiac-liquidity',
    },
    {
      role: 'Open-Source Protocol Contribution',
      org: 'MeteoraAg / damm-v2-sdk',
      period: '2026',
      summary:
        'Contributed Token-2022 transfer hook validation for Meteora DAMM v2 pool creation upstream.',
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
