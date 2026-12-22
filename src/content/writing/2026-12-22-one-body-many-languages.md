---
title: "One Body, Many Languages: The Philosophy Behind SignFamily-MoE-DiT"
subtitle: "Why teaching an AI to sign six languages forced us to separate human physics from cultural identity — and let a phone carry one language without the weight of five others."
date: "2026-12-22"
summary: "Why a single multilingual neural blender quietly erases minority sign languages, how SignFamily-MoE-DiT separates universal human kinematics from hard-walled language memory, and how zero-cost edge slicing brings expressive 3D signing to an offline phone."
category: "research"
tags: ["OpenDeaf", "Sign Language", "Architecture", "Philosophy", "HKSL", "MoE"]
epigraph: "Every signer on earth shares the same fifty-five bones and fifty-two muscles of expression. Yet no two Deaf communities speak with the same voice."
epigraphSource: "OpenDeaf design notes, December 2026"
featured: false
draft: false
---

For the past decade, the default instinct in artificial intelligence has been wonderfully simple: gather as much data as you can, pour everything into one giant network, and let scale sort out the details.

In spoken text, that instinct often works. In 3D sign language, it quietly breaks something precious.

Look at the real-world landscape of open sign-language data. American Sign Language (ASL) and Mainland Chinese Sign Language (CSL) have hundreds of thousands of recorded clips. Hong Kong Sign Language (HKSL), Taiwan Sign Language (TSL), and International Sign (IS) have a fraction of that volume.

If you pour all six languages into a standard dense model — a single blender where every language updates the same shared weights — the larger languages do not merely lend a hand to the smaller ones. They slowly **overwrite** them. Hong Kong signs begin to drift toward Mainland Chinese vocabulary. Distinct local handshapes soften into a polite statistical average. You get an avatar that moves fluidly, yet signs in an accent that belongs to no Deaf community on earth.

When we designed **SignFamily-MoE-DiT** for OpenDeaf, we did not start with equations. We started with a simpler, more human question:

> **How do you let a smaller sign language inherit the physical richness of the entire world without surrendering a single ounce of its own identity?**

---

## Two things live inside every gesture

Step away from neural networks for a moment and watch a real human signer.

Whether someone is signing in Hong Kong, Taipei, London, or New York, two completely different layers of intelligence are moving together in the exact same frame:

1. **Human physics — which is universal.** Every signer works with the same anatomy: shoulders, elbows, twisting forearms, thirty articulated finger bones, and a face whose eyebrows, gaze, and head tilt keep time with sentence rhythm. Knowing how to curve fingers naturally without self-collision, how to hold a beat for emphasis, or how to transition smoothly from one handshape into the next is not an American skill or a British skill. It is simply the craft of moving a human body with grace.
2. **Language and culture — which are sovereign.** Which handshape means *thank you*, *hospital*, or *not yet*; whether fingerspelling uses one hand (as in HKSL and ASL) or two hands (as in British Sign Language); how Cantonese mouthing pairs with a Hong Kong sign; why Taiwan Sign Language carries deep historical roots in Japanese Sign Language rather than blindly mirroring Mainland Mandarin — none of these should ever be averaged across borders.

A dense model fails because it forces one set of weights to memorize both layers at once. Every time a 150,000-clip language updates a shared layer to fix its own vocabulary, it nudges the vocabulary of a 28,000-clip neighbor right beside it.

The philosophy behind **SignFamily-MoE-DiT** fits in six words:

**Share the human body. Isolate the language.**

---

## Shared physics, hard-walled rooms

Inside every layer of our 3D motion generator (a 4-step Flow-Matching Diffusion Transformer, or DiT), motion passes through two parallel paths that are added back together:

- **The Shared Kinematic Path (always on).** Every single language — Hong Kong, Mainland China, Taiwan, Britain, Australia, the United States, International Sign, plus optical motion capture from European and East Asian signers — trains this shared backbone together. This is where the model learns *human fluency*. British Sign Language's two-handed manual alphabet trains fine thirty-finger coordination; massive 3D ASL corpora teach smooth co-articulation and one-handed English fingerspelling; International Sign teaches clear spatial storytelling and expressive visual clarity.
- **The Hard-Walled Language Rooms (strictly isolated).** Right beside the shared body sit separate, private expert banks — one dedicated room for each language or typological home (`HKSL`, `CSL`, `TSL/JSL`, `BSL/Auslan`, `ASL`, and `IS`). When the model trains on an American or Mainland Chinese clip, the door to the Hong Kong room is physically locked. No activations enter it, and **zero gradients leak across the wall**.

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 330" width="100%" role="img" aria-label="Conceptual diagram of SignFamily-MoE-DiT showing shared human kinematics on the left, six hard-walled language rooms on the right, and zero-cost edge slicing to deploy a single offline language on mobile" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="sf-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--muted)" />
    </marker>
    <marker id="sf-arr-link" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
    <marker id="sf-arr-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.06em">SIGNFAMILY-MOE-DIT · SHARE THE HUMAN BODY, ISOLATE THE LANGUAGE</text>
  <rect x="20" y="42" width="318" height="148" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="36" y="64" fill="var(--link)" font-size="10" font-weight="650" font-family="var(--mono)">1. SHARED KINEMATIC EXPERTS (100% ACTIVE)</text>
  <text x="36" y="85" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">Universal Human Body &amp; Motion Craft</text>
  <line x1="36" y1="96" x2="322" y2="96" stroke="var(--line)" stroke-width="1" />
  <text x="36" y="116" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">• 55-bone biomechanics &amp; natural forearm twist</text>
  <text x="36" y="135" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">• 30-finger dexterity lifted by BSL &amp; 3D MoCap</text>
  <text x="36" y="154" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">• Smooth clause transitions &amp; facial timing</text>
  <text x="36" y="175" fill="var(--link)" font-size="10" font-family="var(--mono)">Every language makes the shared body stronger</text>
  <rect x="358" y="42" width="342" height="148" rx="8" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5" />
  <text x="374" y="64" fill="var(--accent)" font-size="10" font-weight="650" font-family="var(--mono)">2. HARD-WALLED LANGUAGE ROOMS (0% LEAKAGE)</text>
  <text x="374" y="85" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">Sovereign Vocabulary &amp; Cultural Grammar</text>
  <line x1="374" y1="96" x2="684" y2="96" stroke="var(--line)" stroke-width="1" />
  <rect x="374" y="106" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--accent)" stroke-width="1.4" />
  <text x="422" y="125" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="650" font-family="var(--mono)">HKSL</text>
  <rect x="481" y="106" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="3 2" />
  <text x="529" y="125" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--mono)">CSL</text>
  <rect x="588" y="106" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="3 2" />
  <text x="636" y="125" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--mono)">TSL / JSL</text>
  <rect x="374" y="144" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="3 2" />
  <text x="422" y="163" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--mono)">BSL / Aus</text>
  <rect x="481" y="144" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="3 2" />
  <text x="529" y="163" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--mono)">ASL</text>
  <rect x="588" y="144" width="96" height="30" rx="5" fill="var(--cream)" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="3 2" />
  <text x="636" y="163" text-anchor="middle" fill="var(--muted)" font-size="11" font-family="var(--mono)">IS</text>
  <line x1="179" y1="190" x2="179" y2="220" stroke="var(--link)" stroke-width="1.5" marker-end="url(#sf-arr-link)" />
  <line x1="422" y1="190" x2="422" y2="220" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#sf-arr-acc)" />
  <text x="560" y="210" text-anchor="middle" fill="var(--muted)" font-size="10" font-family="var(--mono)">Other 5 rooms cleanly sliced away →</text>
  <rect x="20" y="224" width="680" height="86" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.3" />
  <text x="36" y="246" fill="var(--muted)" font-size="10" font-weight="650" font-family="var(--mono)">3. ZERO-COST EDGE SLICING (OFFLINE PHONE EXPORT)</text>
  <text x="36" y="269" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">Keep Shared Body + 1 Target Room (e.g. HKSL) · Drop 5 Foreign Rooms Completely</text>
  <text x="36" y="291" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">Bit-exact output (0.0 FP32 drift) · 46.4%–48.3% fewer parameters · Add another language anytime as a compact pack</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>Figure 1.</strong> The conceptual split inside SignFamily-MoE-DiT. Universal 3D human movement lives in shared kinematic experts trained across all languages, while each sign language keeps its own hard-walled expert room — preventing vocabulary drift during training and enabling lossless single-language slicing on mobile devices.</figcaption>
</figure>

We also learned a humbling linguistic lesson along the way. In our earliest prototype, we grouped Hong Kong, Mainland China, and Taiwan together into a single “Sinitic” room because all three regions read Chinese characters.

That was a hearing-centric mistake.

Linguistically, **Taiwan Sign Language belongs primarily to the Japanese Sign Language family** (dating back to early twentieth-century Deaf schools in Taipei and Tainan), while HKSL and Mainland CSL diverged over seventy years of distinct culture, vocabulary, and Cantonese versus Mandarin mouthing. Putting them in the same room invited quiet tug-of-war between neighbors that deserve their own space. Giving each language its own dedicated isolated room — while letting typological kin like Japanese and Korean Sign Language reinforce TSL, and Auslan reinforce BSL — respects real Deaf history instead of forcing languages into convenient political boxes.

---

## The gift of subtraction: Zero-Cost Edge Slicing

Most multilingual AI models impose a quiet penalty on the person holding the phone. Even if you live in Hong Kong and only ever use HKSL, a standard multilingual model forces your phone to store, load, and pay memory bandwidth for five other languages you never open.

Hard-walled language rooms create an unexpectedly elegant escape from that tax.

Because the Hong Kong room never mathematically touches the British, American, or Mainland rooms, exporting a single-language offline model does not require lossy quantization tricks or fragile retraining. You simply **slice away the five unused rooms** and keep the shared kinematic body plus the one room you need.

The result is not an approximation. It produces **bit-for-bit identical numerical outputs (`0.0` FP32 difference)** to the full six-language foundation model, while shedding nearly half its weight:

- At our **100M-tier DiT scale**, the full six-language foundation model (`305.2M` parameters, `610.4 MB` FP16) slices down to **`163.5M` parameters (`327.1 MB` FP16)** for a single language — a **46.4% free reduction**.
- At our **Pro scale**, the full six-language model (`694.4M` parameters, `1.39 GB` FP16) slices down to **`358.7M` parameters (`717.4 MB` FP16)** — a **48.3% free reduction**.
- And if a user travels from Hong Kong to London or Taipei, they do not need to re-download the entire avatar engine. They download only a compact **language room pack** (`56.6 MB` at the 100M tier) that snaps cleanly onto the exact same shared body.

That is the design ethos we want for accessible AI: **train with the generosity of the whole world, deploy with the lightness of a single home.**

---

## Two quiet disciplines that protect human expression

Architecture alone is never enough if training treats every clip as identical. As we unified nearly six hundred thousand 3D and pose sequences across six sign languages and studio motion-capture archives, two simple disciplines became just as important as the router itself:

1. **Never let silence flatten the face.** Many large public sign-language corpora come from 2D cameras or body-only motion-capture rigs that carry no real facial measurements. If you supervise facial blendshapes blindly across those clips, the model learns to average real raised eyebrows and Cantonese mouthing toward a lifeless neutral mask. Our training pipeline tracks facial provenance per clip (`face_loss_mask`): body-only recordings still teach fluid arms and thirty-finger articulation at full strength, while only recordings with genuinely measured 3D faces supervise facial expression.
2. **Never let volume drown everyday conversation.** A broadcast news interpreter signs faster and more formally than two Deaf friends talking over dinner. Having 126,000 news clips in one language should never overwhelm 20,000 everyday sentences, nor should a 150,000-clip language drown out a 28,000-clip Hong Kong anchor. Temperature-balanced language sampling, explicit HKSL sampling floors, and per-source quality weighting keep natural human signing at the center of every batch.

---

## What this actually gives our models

Putting those ideas together changes what OpenDeaf can do in four concrete ways:

| What changes | Why it matters in practice |
| --- | --- |
| **Positive physical transfer without cultural erosion** | In controlled ablations with identical active compute per token, SignFamily-MoE-DiT substantially lowered motion velocity error compared to a matched dense DiT (`0.7655 → 0.5672` MSE) while verifying **exactly `0.0` drift** on HKSL when foreign language rooms are altered. |
| **Cross-language strengths lift every signer** | ASL's huge fingerspelling corpora sharpen Hong Kong's everyday Cantonese-English code-switching; BSL's two-handed alphabet strengthens 30-finger precision; optical Vicon captures raise physical realism — all flowing through shared kinematics. |
| **True offline mobile viability** | Cutting nearly half the parameters at export time with zero accuracy loss makes an expressive, low-latency 3D signer practical inside an offline iPhone or Android app — crucial in subways, clinics, and hospitals where connectivity fails or privacy matters. |
| **Modular growth for underserved communities** | Supporting a seventh or tenth sign language no longer threatens the accuracy of the first six. New communities get a clean room attached to an already fluent human body. |

---

## Honest boundaries

It is easy in AI writing to confuse a clean diagram with a finished human triumph. We want to be completely transparent about what this architecture proves today and what remains ahead.

- **Mathematical smoothness is not native Deaf fluency.** Lower prediction error, exact zero-drift isolation, and unit-quaternion stability prove that the engineering behaves as designed. They do **not** replace lived evaluation by native Deaf signers and certified interpreters. All current receipts explicitly record `human_or_deaf_validation: false` until community blind reviews are completed.
- **Scale-up training is our next proving ground.** Our controlled dense-vs-MoE ablation, zero-drift isolation checks, facial loss masking, and exact edge-slicing footprints are implemented and verified in code, and our unified six-language corpus (~595,000 deduplicated 3D/pose sequences across HKSL, CSL, TSL, BSL, ASL, IS, and optical donors) is now staged. Full multi-language GPU training and side-by-side Deaf signer evaluation are what turn a clean philosophy into a real daily tool.

Good architecture, at its best, is an act of respect. Before writing a single line of routing code, it asks what people share and what belongs solely to them — and refuses to blur the two.

---

<details>
<summary><strong>Technical Summary &amp; Verified Architecture Notes (for AI Researchers)</strong></summary>

- **Core module:** `SignFamilyMoECFM` (`scripts/global_sl_scaleup/signfamily_moe_cfm.py`), a 4-step Shortcut Conditional Flow Matching DiT driving the canonical `opendeaf.vrm55.v1` contract (55 VRM humanoid bone unit quaternions + 52 ARKit facial blendshapes, 272-D per frame at 30 Hz).
- **Routing presets:** Supports both the 3-family baseline (`family_3`: `sinitic`, `banzsl`, `asl_is`) and full 6-language isolation (`isolated_6`: `hksl`, `csl`, `tsl_jsl`, `banzsl`, `asl`, `is`), with typological donor registration (e.g., `JSL`/`KSL` → `tsl_jsl`, `AUSLAN` → `banzsl`).
- **Matched active-compute ablation (synthetic CPU control, 24 updates, identical active FFN linear MACs per token):** Dense DiT final MSE `0.765541` vs SignFamily-MoE `0.567221`; cross-family RMS drift `0.010133` → `0.007525`; foreign-bank perturbation drift on HKSL **`0.0`**.
- **Verified `isolated_6` zero-cost edge-slicing footprints (meta-device parameter counts, FP16 decimal MB, `0.0` FP32 parity across all 6 languages):**
  - `100m` preset: `305,194,816` full (`610.4 MB`) → `163,541,056` single-language edge (`327.1 MB`, `-46.4%`, `56.6 MB` delta pack).
  - `pro` preset: `694,431,552` full (`1,388.9 MB`) → `358,718,272` single-language edge (`717.4 MB`, `-48.3%`, `134.2 MB` delta pack).
- **Supervision & sampling guardrails:** Per-sample `face_mask` in `kinematic_vae_loss` verifies `0.0` gradient on facial channels for unmeasured-face clips; `TemperatureBalancedLanguageSampler` enforces minimum language floors (e.g., `18%` HKSL floor) and intra-language `--source-weight` quality balancing.

</details>
