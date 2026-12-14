---
title: "Architecture for 35,000 Players"
subtitle: "Reverse-engineered Bluetooth packets, 13.8-million-read cache cliffs, seven Swift↔Kotlin wire traps, and why we are open-sourcing the spine of 321GoShoot."
date: "2026-12-14"
summary: "A full engineering anatomy of 321GoShoot at 35,000+ users, 89,753 owned Beyblades, 190+ Cloud Functions, and 7 languages — paired with four open-source repositories: open-beybattle-pass (Rust), beypass-ble-sdk (Swift/Kotlin), beyblade-x-open-dataset, and swift-kotlin-wire."
category: "engineering"
tags: ["321GoShoot", "Architecture", "BLE", "Rust", "Swift", "Kotlin", "Firebase", "Open Source"]
epigraph: "You never really know a system until a teenager in Mong Kok plugs a plastic launcher into a cheap Android phone over weak mall Wi-Fi and expects the math to be right."
epigraphSource: "Field notes from catalogVersion 39"
featured: true
---

Earlier this year I wrote [*Thirty Thousand Spinning Tops*](/writing/2026-08-28-thirty-thousand-spinning-tops) about why building a Beyblade X community app taught me things trading terminals never could. That essay was about the people. This one is about the wiring underneath — the real numbers, the bills we accidentally triggered, the Bluetooth bytes we pulled off copper traces, and the four parts of the architecture we are releasing as standalone open-source repositories today.

When a consumer app grows from a weekend prototype to **35,000+ players** across Hong Kong and Taiwan, it stops forgiving cleverness. As of this morning (`2026-12-14`), our live production database holds:

| Surface | Live Verified Scale |
|---|---|
| Registered community | **35,000+** players across App Store & Google Play |
| App Store rankings | **Top 5** Social Networking (April 2026) · **Top 20** overall downloads across all apps in first 3 months (April–June 2026) |
| Broadcast press | Invited & featured on [TVB Sunday Report](https://youtu.be/sEOFJ-X5xcw) (July 2026) |
| User-owned Beyblades (`beyblades`) | **89,753** personal records |
| Community combo builds (`combos`) | **2,719** shared setups (including `212` multi-piece CX-shape combos) |
| Structured catalog | **345** `BX / UX / CX` releases · **1,350** parts across 8 categories · **297** tier items · **120** part recipes |
| Backend surface | **190+** TypeScript Cloud Functions · **~2,900** lines of `firestore.rules` |
| Native localization (`L.swift`) | **29,629** lines of compile-time checked Swift across **7** languages |

Nothing here runs on exotic distributed infrastructure. It runs on native SwiftUI, native Kotlin / Jetpack Compose, Firebase, and one quiet habit: **treat every boundary where two runtimes meet as a hostile border until proven otherwise.**

```text
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  iOS Client (SwiftUI)        │        │  Android Client (Compose)    │
│  • BeyPassClient (CoreBT)    │        │  • BeyPassBleClient (GATT)   │
│  • L.swift (29.6k lines, 7L) │        │  • values-*/strings.xml (7L) │
│  • Lenient Codable wire      │        │  • @PropertyName + toMap()   │
└──────────────┬───────────────┘        └──────────────┬───────────────┘
               │   BLE GATT (no bonding)               │   BLE GATT (single-op CCCD)
               ▼                                       ▼
      ┌────────────────────────────────────────────────────────┐
      │     Takara Tomy BeyBattle Pass (BEYBLADE_TOOL01)       │
      │     0x51 → 0x74 · 0xA0 attach/ADC · 0x70..73 curve     │
      └────────────────────────────────────────────────────────┘
               │                                       │
               └───────────────────┬───────────────────┘
                                   ▼
      ┌────────────────────────────────────────────────────────┐
      │       Firebase (190+ Cloud Functions · ~2.9k Rules)    │
      │  • meta/appConfig.catalogVersion (fleet cache gate)    │
      │  • catalogRankCache/ownership (private 24h read wall)  │
      │  • meta/catalogRank (1-read public ranking payload)    │
      └────────────────────────────────────────────────────────┘
```

---

## 1. Listening to a 2×AAA Toy Over Bluetooth Low Energy

The Takara Tomy **Beybattle Pass** (`BX-09`, advertised as `BEYBLADE_TOOL01`) is a deceptively charming piece of consumer hardware. It clips onto a launcher, counts optical rotations while the ripcord screams through the gear teeth, stores the last 50 launches in a hardware ring buffer, and speaks a completely undocumented vendor GATT protocol on service `55c40000-f8eb-11ec-b939-0242ac120002`.

Almost every bug we hit talking to it came from assuming it behaved like a textbook BLE peripheral.

### Two-phase pulls and the inverted curve

First, you **cannot** let iOS or Android trigger OS pairing/bonding — bonding pops a spurious PIN dialog that fails every time. You connect GATT-direct, bind the write and notify characteristics by **property flags** rather than discovery index (different units enumerate them in different orders), and drive a strict two-phase pull. Sending `0x51` (`GET_HEADER`) and `0x74` (`GET_DATA`) back-to-back drops `0x74` silently; you have to wait for the header reply notification first:

```text
Phone (iOS / Android)                             BeyBattle Pass (BEYBLADE_TOOL01)
─────────────────────                             ────────────────────────────────
        │ ────── write 0x51 (GET_HEADER) ───────▶ │
        │ ◀───── notify header reply ──────────── │
        │ ────── write 0x74 (GET_DATA) ─────────▶ │
        │ ◀───── notify 0xB0..0xB6 (50-slot SP) ─ │
        │ ◀───── notify 0xB7 (tail + checksum) ── │
        │ ◀───── notify 0x70..0x73 (32 channels)─ │
```

The first time we decoded `0x70..0x73` — the 32 `uint16_le` channels carrying the most recent launch's velocity curve — the graph looked completely upside down. Strong launches started high, dipped into a valley right when the ripcord peaked, and climbed as the spool slowed down.

Because the firmware was not storing speed. It was storing **period**: each channel `nRefs` is the count of **`8 µs` hardware timer ticks for one launcher rotation**. Once you invert the math, the physics snap into place:

```text
dt_ms(i) = nRefs(i) / 125.0
rpm(i)   = 7_500_000 / nRefs(i)          // 1 rotation / (nRefs * 8µs) * 60s
t_ms(k)  = Σ dt_ms(0..k)                 // non-uniform X-axis!
```

Two subtler consequences followed immediately:

1. **The X-axis is non-uniform.** Fast rotations near peak launch take ~5 ms; slow tail rotations take ~15 ms. Plotting by channel index stretches the peak and compresses the tail; plotting by cumulative `t_ms` gives the true kinematic curve.
2. **Release-edge timing races the Pass's own flash write.** The Pass notifies `0xA0` (`(b[3] & 0x0F)` flipping `0x04 → 0x00`) the instant the Bey leaves the prongs, *before* the launcher spool finishes winding down and writing `0x70..0x73`. Pulling on the release edge alone often returns the *previous* launch's curve. Both our Swift and Kotlin clients schedule follow-up pulls at **`+1.8 s`** and **`+4.3 s`** so the fresh curve overwrites cleanly.

### Finding battery voltage hidden inside `0xA0[4]`

Many retail Passes never expose standard GATT Battery Service `0x180F` / `0x2A19`. Players hated not knowing when their two AAA cells were dying mid-tournament. So we wrote a tiny macOS CoreBluetooth CLI probe (`beypass-probe`) and stared at raw hex frames while swapping fresh batteries for worn ones.

Byte `4` of the `0xA0` attach/detach notification moved downward smoothly with pack voltage: `0xC9` (`201`) on a nearly fresh pair, `0xC1` (`193`) on a used pair. Multiply by **`16 mV / LSB`**:

- `0xC9` → `201 × 16 = 3,216 mV` → **86%** on a linear `2.00 V – 3.40 V` alkaline curve
- `0xC1` → `193 × 16 = 3,088 mV` → **77%**

Measured against a multimeter, both points agreed within a percentage point. For firmware revisions that omit both `0x2A19` and `0xA0[4]`, we added a 5-hit stable voltage probe (`BeyPassHeaderBatteryProbe`) scanning `GET_HEADER` replies inside `1,700..3,400 mV` (`±60 mV` jitter).

### Two Android-only scars

Shipping the exact same protocol on Android uncovered two platform-specific traps that never appear on iOS:

- **Single-op GATT serialization:** Android's `BluetoothGatt` allows only **one** in-flight read, write, or descriptor operation at a time. Issuing `enableNotify(mainChar)` and `readCharacteristic(batteryChar)` back-to-back silently dropped the main CCCD write whenever a unit exposed `0x180F`, leaving the Pass "connected" and completely mute. Chaining `sync()`, polling, keep-alive, and the optional `0x2A19` read strictly inside `onDescriptorWrite` fixed it permanently.
- **Per-account import watermarks:** The Pass's `shootCount` belongs to the **hardware**, not the logged-in user. Early on, we stored the "already imported through shoot #N" watermark in a single device-wide `SharedPreferences` key. The moment two accounts shared one physical Pass on my own phone, Account A shooting to `#407` pushed the watermark to `407` for Account B too — silently dropping every launch Account B fired below `407`. Keying the watermark per UID (`imported_through_count.<uid>`) solved a ghost bug that had quietly swallowed dozens of real launches.

We have extracted the reverse-engineered protocol into two companion open-source repositories: a five-crate **Rust** workspace and cloud-free CLI with local SQLite archiving and terminal RPM plots in **[`outsmartchad/open-beybattle-pass`](https://github.com/outsmartchad/open-beybattle-pass)**, and the native **Swift** (CoreBluetooth + `beypass-probe`) & **Kotlin** (Android `BluetoothGatt`) mobile SDKs in **[`outsmartchad/beypass-ble-sdk`](https://github.com/outsmartchad/beypass-ble-sdk)**.

---

## 2. The Cost of One Integer (`catalogVersion`)

A Beyblade X encyclopedia is deceptively read-heavy: **345** full releases plus **1,350** parts plus tier data plus recipes equals roughly **1,841** Firestore documents. You obviously cannot fetch 1,841 documents on every app cold start.

Instead, every client caches the entire catalog locally and checks a single tiny document on launch: `meta/appConfig.catalogVersion`. One Firestore read. If the integer matches local storage, zero catalog reads fire.

The flip side of a fleet-wide cache gate is what happens when you increment that integer:

```text
1 catalogVersion bump  ×  ~1,841 docs  ×  ~7,500 active clients  ≈  13.8 million Firestore reads
                                                                  ≈  HK$39 per bump
```

One afternoon during an enthusiastic catalog curation session — adding newly released parts, fixing a few images, patching a tier entry — our operator scripts bumped `catalogVersion` **four times in two hours**. That single afternoon burned roughly **54 million reads (~HK$150)** for changes that could have shipped in one atomic wave.

The fix was mechanical, not behavioral — because nobody remembers cost rules at 1:00 AM:

1. Every ingestion or repair script defaults to `DEFER_CATALOG_BUMP=1` when batching work.
2. The shared bumper (`_lib_bumpCatalogVersion.mjs`) enforces a hard **4-hour cooldown** (`CLOSE_BUMP_MS`) by inspecting the last bump timestamp in `meta/appConfig` and refusing to increment unless an operator explicitly passes `--force-close-bump`.
3. Only after verification passes end-to-end (HTTP 200 image checks, 0 schema errors, recipe integrity) does one single bump publish the whole batch to the fleet.

---

## 3. Cutting Ranking Job Reads by 5× Without Touching UX

A similar read-amplification lesson came from our encyclopedia popularity rankings (`catalogRank`). Originally, the scheduled Cloud Function recomputed rankings by scanning:

- Every user-owned Beyblade (`beyblades`: ~72k–89k documents)
- Every community combo (`combos`: ~2.7k documents)
- Recent battle/tier metadata

The `beyblades` collection alone accounted for **~90% of the job's Firestore reads (~638,000 reads/day)**, even though overall ownership distribution barely shifts hour to hour.

Separating the hot signal from the slow signal cut daily ranking reads by **5×** (down to **~133,000 reads/day**) without degrading freshness:

- Raw ownership aggregates refresh once every 24 hours into a **private server-only document** (`catalogRankCache/ownership`, explicitly denied to all clients in `firestore.rules`).
- Fast-moving signals (community combos and active meta) re-score frequently against the cached ownership baseline.
- Clients still fetch the entire public encyclopedia leaderboard in **one single read** (`meta/catalogRank`).

Along the way we also learned a subtle data-modeling scar: `knownBeyblades` (used by user ownership) and `beybladeParts` (used by community combos and `partRecipes`) are **two distinct ID spaces** that happen to look similar — and diverge on roughly 26 entries. Conflating them silently broke our *"How Players Build This"* (`大家點砌`) lookups until we enforced strict separation between whole-release IDs and component-part IDs across both ingestion scripts and validators.

In fact, writing the zero-dependency referential validator for today's **[`outsmartchad/beyblade-x-open-dataset`](https://github.com/outsmartchad/beyblade-x-open-dataset)** immediately caught **4 lingering pre-release placeholder references** on `UX-20` and `BX-50-01` and verified all **999** remaining component links across **345** releases and **1,350** parts.

---

## 4. Seven Silent Wire Traps Between Swift, Kotlin, and Firestore

When you maintain two native codebases (SwiftUI + Jetpack Compose) against one shared NoSQL backend as a solo builder, the bugs that ruin your weekend are almost never algorithmic. They are serialization disagreements.

The worst one happened in a single catalog publish: we introduced a new tag (`"REPRINT"`) and left `type: ""` on a batch of neutral parts. Android rendered all 1,124 parts without blinking. **iOS silently dropped 824 of them.**

Why? Swift's synthesized `Codable` threw a `DecodingError` on any document whose `[PartTag]` contained an unknown string or whose `BeyType?` contained `""` instead of `nil` — and our collection loader used `compactMap { try? doc.data(as: BeybladePart.self) }`.

Over the next six months we catalogued **seven recurring Swift ↔ Kotlin ↔ Firestore parity traps**:

1. **Strict Swift `Codable` drops whole documents** on one unrecognized array tag or empty-string enum.
2. **Kotlin `isX` booleans silently strip `is`** during Firestore JavaBean reflection (`isVerified` serializes as `verified` unless annotated with `@get:PropertyName("isVerified")` and `@set:PropertyName("isVerified")`).
3. **Kotlin nullable POJOs write explicit `null` keys**, tripping strict `firestore.rules` checks (`!(field in request.resource.data)`) that Swift passes because `Codable` omits `nil`.
4. **Firestore boxes integers as `Long` on Android**, so `map["maxPlayers"] as? Int` silently evaluates to `null` instead of `(map["maxPlayers"] as? Number)?.toInt()`.
5. **Enum wire casing drifts** (`"GOLD"` in Kotlin vs `"gold"` in Swift) unless pinned by parity tests (`EnumWireParityTest`).
6. **Legacy slug aliases** (`redBlade` → `crimson_blade`) linger in older production accounts forever.
7. **`.strings` / `.xcstrings` drift across 7 languages** — shipping English, Cantonese (`zh-HK`), Traditional Chinese (`zh-TW`), Simplified Chinese (`zh-CN`), Japanese (`ja`), Thai (`th`), and Filipino (`fil`) in Apple string catalogs made missing placeholders and silent English fallbacks painfully easy to miss.

For localization on iOS, we threw away `.xcstrings` completely and moved to a single compile-time `L.swift` (**29,629 lines** today) built around an exhaustive `switch lang` across all 7 languages. You literally cannot ship an untranslated string or drop a typed parameter without breaking the Swift compiler.

Today we distilled both patterns — the single-source wire contract generator (`skwire`) and the compile-time 7-language `L.swift` + positional Android `res/values*/strings.xml` generator (`l10n`) — into a zero-dependency open-source CLI: **[`outsmartchad/swift-kotlin-wire`](https://github.com/outsmartchad/swift-kotlin-wire)**.

```text
          wire.config.json                     l10n.catalog.json (7 locales)
                 │                                           │
    ┌────────────┼────────────┐                 ┌────────────┴────────────┐
    ▼            ▼            ▼                 ▼                         ▼
WireContract  WireContract  wire-contract    L.swift              values-*/strings.xml
  .swift      .kt + JUnit      .ts      (exhaustive switch,       (positional %1$d,
 (lenient)   (@PropertyName) (guards)    typed Swift args)         %2$s across 7L)
```

---

## 5. What We Are Open-Sourcing Today — and What Stays Private

I thought carefully about whether to open-source the entire `321GoShoot` monorepo. The honest answer is **no** — not out of secrecy, but out of responsibility to the 35,000+ people using it. Publishing anti-cheat heuristics, Ghost Battle validation rules, marketplace abuse guards, and backend cost configurations would make it trivial to clone the app or spoof leaderboards overnight.

Instead, we extracted the **four pieces that give the community maximum leverage** while keeping user safety and business logic untouched:

| Repository | What It Ships | License |
|---|---|---|
| **[`outsmartchad/open-beybattle-pass`](https://github.com/outsmartchad/open-beybattle-pass)** | Five-crate **Rust** reverse-engineering workspace (`beypass-protocol`, `beypass-analysis`, `beypass-link`, `beypass-store`, `beypass-cli`): cloud-free `btleplug` BLE sync, local SQLite archive, offline hex frame decoder, terminal ASCII RPM curve plots, and full hardware docs. | MIT |
| **[`outsmartchad/beypass-ble-sdk`](https://github.com/outsmartchad/beypass-ble-sdk)** | Native **Swift** Package (`BeyPassBLE` + macOS `beypass-probe` CLI), pure **Kotlin**/JVM protocol parser + Android `BluetoothGatt` client, deterministic Swift & Kotlin tests, and full `docs/PROTOCOL.md` byte spec. | MIT |
| **[`outsmartchad/beyblade-x-open-dataset`](https://github.com/outsmartchad/beyblade-x-open-dataset)** | 345 `BX / UX / CX` Beyblade X releases and 1,350 parts across 8 category files in EN, Cantonese, Traditional/Simplified Chinese, and Japanese — zero proprietary URLs or copyrighted images, JSON Schemas, and zero-dep PR CI validator. | CC0-1.0 (data) / MIT (tools) |
| **[`outsmartchad/swift-kotlin-wire`](https://github.com/outsmartchad/swift-kotlin-wire)** | Single-source Swift ↔ Kotlin ↔ TypeScript wire-contract codegen (`skwire`) + compile-time 7-language `L.swift` / Android `strings.xml` generator (`l10n`), CI `--check` drift detection, and `docs/PARITY-TRAPS.md`. | MIT |

If you are a hardware tinkerer building a custom Beyblade X dashboard, a community member who wants to PR next month's `CX` release so every tool stays fresh together, or a mobile engineer tired of chasing silent Swift/Kotlin Firestore mismatches — these four repos are for you.

Good craft shouldn't stay locked inside one private folder once its edges are clean enough to stand alone.
