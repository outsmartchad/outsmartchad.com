---
title: "Grammar Without a Radio"
subtitle: "What Hong Kong Sign Language and two silent robots taught me about attention, space, and echoed truth."
date: "2026-12-13"
summary: "When you strip away speech, cloud relays, and shared object IDs, communication stops being a transport layer and reveals itself as an act of mutual witness."
category: "research"
tags: ["OpenDeaf", "Robotics", "Sign Language", "Protocols", "Cantonese"]
epigraph: "My left may be your right. Between us sit only three containers, two pairs of eyes, and whatever care we take not to misunderstand."
epigraphSource: "Studio notebook, December 2026"
featured: false
draft: true
---

Almost all modern software assumes an invisible wire. Two machines want to agree on a fact, so they whisper through Wi-Fi, negotiate a JSON schema over TLS, and trust a cloud broker sitting in another hemisphere. Even our human interfaces assume sound — voice notes, spoken wake words, audio streams treated as the default currency of presence.

Lately I have been spending my days in the exact opposite country: **communication that must survive in silence, through visible bodies alone.**

Two projects have been sitting side by side on my desk this December. One is deeply human (**OpenDeaf**, a pose-centric 3D Hong Kong Sign Language engine). The other is stark and mechanical (**Universal Robot Sign Language**, a network-independent visual gesture protocol for autonomous robots). I did not plan for them to mirror each other. They simply refused to stay apart.

## Space is not a subtitle track

Working on Hong Kong Sign Language (HKSL) and Cantonese colloquial meaning humbles you fast. Hearing engineers often imagine sign language as spoken words swapped one-for-one for hand shapes. It is nothing like that.

A sign is architecture in four dimensions:

1. **Hand configuration and orientation** carry lexical shape.
2. **Spatial loci** hold people, places, and verbs suspended in the air around the signer's torso, remembered across clauses.
3. **Non-manual markers** — a lifted brow for a yes/no question, a furrowed brow for a *wh-* question, a slight headshake for negation — bend the grammar of the entire sentence without moving a finger.
4. **Tempo and hold** carry emphasis the way ink pressure carries feeling in calligraphy.

To respect that inside software, you cannot hand-wave a messy animation blob. In OpenDeaf, we froze an immutable binary motion contract — `opendeaf.motion.v3` — exactly **800 bytes per frame at 30 Hz**, byte-identical across Python, TypeScript, and Swift, driving a clean-room 55-bone articulated human rig. We also learned to run blind Cantonese annotation panels so our datasets actually hear how Hong Kong speaks — who gave what to whom, which location is literal and which is a metaphor, where everyday colloquial syntax bends.

```text
Spoken Cantonese / Intent
   └─► Clause-scoped grammar + spatial loci (LocusLedger)
        └─► opendeaf.motion.v3 (800 B/frame · 30 Hz · Python / TS / Swift)
             └─► 55-bone articulated rig (RealityKit iOS + Web PWA)
```

Strict geometry in service of human dignity. If the avatar blurs a brow or drops a locus, the sentence breaks — not as a cosmetic glitch, but as a broken promise to the person reading it.

## When two strangers meet without a link

Then a second question crept onto the same bench: *what happens when two autonomous robots from different manufacturers meet in a room with no shared radio, no cloud service, no common map, and no shared object IDs?*

Imagine three nearly identical sample containers resting between two cameras. Only Robot A knows which container needs a second inspection. A's left is B's right.

| Turn | Visible Motion | Meaning |
| --- | --- | --- |
| `A → B` | Marks start of utterance, points toward container | *"Can you inspect this one?"* |
| `B → A` | Points back at its own chosen candidate | *"This one?"* |
| `A → B` | Confirms the match, or sweeps cancel | *"Yes"* or *"Wrong one — stop here"* |

Notice the quiet beauty of Turn 2. A naive radio protocol sends `ACK`. In physical space, a blind `ACK` is dangerous — B can honestly believe it understood while pointing at the wrong container. **Echoing the choice visually forces alignment in shared geometry before anyone touches the world.** And just as important: B is explicitly allowed to sign *"unclear"* and abstain.

## The discipline of abstention

Both projects — one built for Deaf families in Hong Kong, the other a private research plan for silent machines — converge on the same quiet ethic: **never pretend you understood when the evidence is thin.**

False fluency is the original sin of modern AI. A signing avatar that hallucinates confident hands over an uncertain gloss hurts trust. A robot that acts on an ambiguous gesture breaks glassware. Sometimes the most intelligent gesture any body can make is a clear, honest pause — holding its hands still until the world comes back into focus.
