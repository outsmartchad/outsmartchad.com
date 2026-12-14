---
title: "Thirty Thousand Spinning Tops"
subtitle: "Notes on shipping 321GoShoot to real playgrounds across Hong Kong and Taiwan — and what joy teaches a systems builder."
date: "2026-08-28"
summary: "Before you know it, a weekend obsession with Beyblade X turns into SwiftUI, Kotlin, Core Bluetooth RPM telemetry, 190 Cloud Functions, seven languages, and thirty thousand real players meeting face to face."
category: "craft"
tags: ["321GoShoot", "Product", "iOS", "Android", "Hardware", "Hong Kong"]
epigraph: "Software earns its soul the moment it convinces two strangers to put their phones down and look across the same table."
epigraphSource: "After watching a 64-player bracket finish in Kowloon"
featured: true
---

If you spend too much time around crypto terminals and AI benchmarks, it is easy to forget what software looks like when ordinary people use it purely because it makes their Saturday afternoon brighter.

**321GoShoot** cured me of that amnesia.

It began with something wonderfully unpretentious: Beyblade X battles in Hong Kong and Taiwan. Real machined steel tops, real stadiums, real neighborhood shops, and players who cared deeply about launch torque, blade balance, and finding someone nearby for three rounds after work.

## Engineering for laughter, not applause

Consumer craft looks soft from afar until you actually try to build an entire community platform from bare metal to App Store review without cutting corners.

To make the arena feel worthy of the players, we built the whole spine end-to-end:

- **Core Bluetooth BeyPass hardware instrumentation** — reading real launch RPM curves (initial, peak, final), launch heatmaps, stability ratings, and asynchronous Ghost Battles settled by true sensor telemetry.
- **Native iOS (SwiftUI) and Android (Kotlin / Jetpack Compose)** sharing one strict Firebase contract — over **190 TypeScript Cloud Functions**, roughly 2,900 lines of Firestore security rules, and byte-aligned wire enums across both clients.
- **A living civic layer** — real-time local battle maps across Hong Kong and Taiwan, 64-player single/double-elimination and Swiss tournaments with QR check-in, certified referee directories, an encyclopedia of 1,200+ parts, tier lists computed from real match outcomes, and a peer-to-peer parts marketplace with frozen trade rooms.
- **Seven full languages** — English, Cantonese (廣東話), Traditional Chinese, Simplified Chinese, Japanese, Thai, and Filipino.

And somewhere between fixing a map clustering edge case and rewriting a tournament bracket lock, the app hit **Top 5 in the App Store Social Networking chart in April**, stayed in the **Top 20 downloads across all apps during its first three months (April–June)**, earned an invitation onto [TVB Sunday Report](https://youtu.be/sEOFJ-X5xcw) in July, and crossed **30,000+ users** across the App Store and Google Play.

## What real people teach you that benchmarks never will

In a trading bot, the adversary is milliseconds and liquidity depth. In a local inference engine, the adversary is memory bandwidth.

In a community app, your responsibility is warmer and heavier: **trust**. A teenager saving allowance to buy a rare blade on the marketplace needs escrow clarity and symmetric blocking. A tournament organizer running sixty-four matches in a noisy shopping mall needs QR check-in that never stalls when cellular reception drops to one bar. A player speaking Cantonese wants an app that sounds like their friends talk — not stiff machine-translated Mandarin.

Building 321GoShoot reminded me of my favorite quiet rule: **never look down on playful things.** Joy is one of the hardest engineering specifications on earth. If you can build something rigorous enough for 190 cloud functions and Bluetooth packets — and gentle enough that thirty thousand people use it to meet in real life and shout *"3, 2, 1, Go Shoot!"* — you have made something worth keeping in your bones.
