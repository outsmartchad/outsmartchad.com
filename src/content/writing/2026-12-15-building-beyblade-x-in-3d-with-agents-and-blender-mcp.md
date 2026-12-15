---
title: "Building Beyblade X in 3D with Agents and Blender MCP"
subtitle: "I want the next person making a Beyblade game to start with the match."
date: "2026-12-15"
summary: "I asked a coding agent to fix one blunt tooth. Here’s how we made 783 Beyblade X part editions free to download, and why I’d love to see them in an online PvP game."
category: "craft"
tags: ["321GoShoot", "Beyblade X", "3D", "Blender", "MCP", "Open Source"]
draft: false
---

While writing this, I had a coding agent rebuild four Beyblade X ratchets from our [321GoShoot](https://github.com/outsmartchad/beyblade-x-open-3d) source code. Blender took **3.53 seconds** to write all eight files, one GLB and one USDZ for each part.

It took considerably longer to explain what I meant by “sharp.”

## A design review in Cantonese

I told my agent the [1-60](https://321goshoot.app/3d/?model=ratchet-1-60&lang=en) and [1-70](https://321goshoot.app/3d/?model=ratchet-1-70&lang=en) were “not sharp at all.” It asked me where.

> 突出位太圓，要尖啲、切面分明啲。
>
> The tooth is too round. Make it sharper. I want to see where one face ends and the next begins.

A ratchet is the little ring between the blade of a Beyblade X and the bit it spins on. The 1-60 has a single tooth sticking out of its side.

Open the model and turn it slowly. Watch the light on that tooth. On a round edge, the highlight rolls all the way across. I wanted that instant when one face goes dark and its neighbour lights up.

The useful part of my reply was _切面分明啲_. In the [profile we wrote](https://github.com/outsmartchad/beyblade-x-open-3d/blob/3e61453143d547eca17d6f9950a8d97c383d3dfb/generators/detail/single.py#L5-L16), the two long faces stop just short of meeting. A flat **1.46 mm** wide joins them.

<figure style="margin:2em 0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 264" role="img" aria-label="Top outline of the 1-60 ratchet, and a detail showing a 1.46 mm flat between the two sloping faces." style="display:block;width:100%;height:auto;color:var(--ink,#1f2328);background:var(--cream,#f6f7f8)">
<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
<polygon points="123.00,224.86 110.51,224.87 100.56,224.27 84.70,218.04 71.52,209.57 61.39,199.56 51.37,185.71 44.71,171.44 41.46,164.83 40.13,157.65 41.25,151.72 41.97,136.05 45.51,120.82 50.35,108.99 55.87,98.99 61.20,90.36 65.16,86.10 74.33,73.84 91.04,58.19 106.73,43.28 119.16,35.92 126.84,35.92 139.27,43.28 153.66,56.95 170.61,72.69 182.29,86.71 185.52,91.65 188.92,98.11 196.85,111.57 202.16,126.26 204.69,143.15 204.24,154.54 205.05,160.47 202.68,170.36 198.78,178.16 190.13,193.01 179.82,204.84 165.05,215.98 149.61,223.29 138.31,224.75 123.00,224.86" fill="currentColor" fill-opacity=".035"/>
<path d="M113 146h20M123 136v20M262 32v200" stroke-opacity=".32" stroke-width="1.1"/>
<polyline points="91.04,58.19 106.73,43.28 119.16,35.92 126.84,35.92 139.27,43.28 153.66,56.95" stroke="var(--accent,#b03e26)" stroke-width="3.4"/>
<polyline points="337.24,175.47 397.02,118.68 444.36,90.66 473.64,90.66 520.98,118.68 575.81,170.75" stroke-width="2.5"/>
<path d="M444.36 48v57M473.64 48v57M402 59h114M440 63l8-8M470 63l8-8" stroke-width="1.2" stroke-opacity=".6"/>
<polyline points="444.36,90.66 473.64,90.66" stroke="var(--accent,#b03e26)" stroke-width="4.5"/>
</g>
<g fill="currentColor" text-anchor="middle" style="font:19px var(--mono,monospace)">
<text x="123" y="248">1-60</text>
<text x="459" y="36" fill="var(--accent,#b03e26)">1.46 mm</text>
<text x="459" y="224">Tooth detail</text>
</g>
</svg>
<figcaption style="margin-top:.6em;font-size:.82em;line-height:1.5;color:var(--muted,#57606a)">Outer profile redrawn from my <a href="https://github.com/outsmartchad/beyblade-x-open-3d">321GoShoot Open 3D</a> model (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). The dimension is from the digital model. The detail is enlarged.</figcaption>
</figure>

Each end of the flat is a point in our Python script. Then I asked for the same change on every 1-X0. The agent could change one profile and rebuild the 1-50, 1-60, 1-70 and 1-80 together. I only had to explain the shape once.

## Nineteen photographs of a shark

I took nineteen photos of [Shark Scale, UX-15-01](https://321goshoot.app/3d/?model=ux-15-01-studio&lang=en). In photo five, you can make out a tiny silver lip beside a larger tooth. We kept both and removed a few extra teeth along the rim that we couldn't find in any of the photographs.

Later we tried to save ourselves the photography by feeding a single 200 × 200 image of each blade into a 3D generator. From above, I could recognise the blades. Turn a few of them sideways and they looked like mushrooms.

The part I like about **Blender MCP** is how little Blender vocabulary I need to give useful feedback. MCP stands for Model Context Protocol. It lets a coding agent work inside Blender while I keep talking about the silver lip in photo five.

For example, I can ask for a check before we change anything.

> Keep the diameter fixed. Show me the underside in plain grey. Turn it a quarter turn at a time. Leave the top alone.

On the Blender MCP setup I use, the agent has three useful tools for this. `get_scene_info` tells it which objects are in the scene and how big they are. `look` gives it views I can compare with my photographs. Once we agree on a change, `execute_blender_code` lets it run Python inside Blender.

I check the outline from above, the thickness from the side and the openings underneath. If the lip is too proud, I can ask the agent to lower just that piece and show me the same four views again. Keeping the camera still makes a small change very easy to judge.

## What we taught the agent to repeat

That single overhead photo still tells us exactly where to start. Follow the outside edge.

For the larger catalogue, we used that outline to build the metal and plastic layers separately. Our [Blender scripts](https://github.com/outsmartchad/beyblade-x-open-3d/tree/main/generators) give them depth, cut bevels along the edges and export the result. With ratchets and bits we can go further and describe whole families in code.

Here's the command for those four ratchets. Run it from the [repository](https://github.com/outsmartchad/beyblade-x-open-3d) with Blender on your path and a fresh output directory.

```sh
blender -b --factory-startup --disable-autoexec --threads 1 \
  --python-exit-code 1 -P generators/detail/generate.py -- \
  --out ./out/ratchets --code 1-50 --code 1-60 --code 1-70 --code 1-80
```

I timed one background run of Blender 5.2 on my Mac. The clock started after we'd agreed on the shape. All four USDZ files passed the ARKit checks. Only I could hold the part up to the screen and say the tooth was still too round.

## Try it with your own agent

Blender MCP lets my agent edit a scene. We built [321GoShoot MCP](https://github.com/outsmartchad/beyblade-x-open-3d/tree/main/mcp) to give your agent access to the finished parts. Once it's installed, try this.

> Build me a Wizard Rod 9-60 Ball. Show me the 3D view and save the assembled GLB.

[Here's the build](https://321goshoot.app/3d/studio/?blade=blade-bx-35-04-wizardrod-d4eee0-clean&ratchet=ratchet-9-60&bit=bit-b&lang=en). Our `build_combo` tool returns the preview link. `download_combo` checks each part against its published checksum and packs the three into one file. When I opened it in Blender, I could select the blade, ratchet and bit separately.

Now open [CX-13 in Combo Studio](https://321goshoot.app/3d/studio/?stock=CX-13&lang=en), choose **Side** and tap **Explode**. Six pieces come apart. The second one from the bottom is the 1-50. There's our little flat again.

## Why give it away?

Say you're building an online Beyblade X game. It's Friday night. You've got two players in a room and you're trying to work out how late someone can change their launch angle before the countdown ends.

I'd hate for you to spend that evening counting the screw recesses on a blade we already modelled.

So we made **783 part editions free to download** on [GitHub](https://github.com/outsmartchad/beyblade-x-open-3d) and [Hugging Face](https://huggingface.co/datasets/Vincentso/beyblade-x-open-3d). Some editions share a mould. The eleven models we made from personal photographs, including that Shark Scale, are [preview only](https://321goshoot.app/3d/). The downloadable collection uses neutral centres and leaves out the printed artwork.

We released the generators, viewer and assembly code under [MIT](https://github.com/outsmartchad/beyblade-x-open-3d/blob/main/LICENSE). You can use and adapt the geometry under [CC BY 4.0](https://github.com/outsmartchad/beyblade-x-open-3d/blob/main/LICENSE-ASSETS). Credit the project, link the licence and say what you changed.

I also wanted the work to travel in both directions. A player who has never used Blender can spot a missing notch, tell us the part code and [show us the angle we missed](https://github.com/outsmartchad/beyblade-x-open-3d/blob/main/CONTRIBUTING.md). We can fix it once. A tournament organiser building an overlay and a kid writing their first combo picker can both use the correction.

The one I keep thinking about is online PvP. Imagine sending a friend a combo from 321GoShoot, meeting in a browser and launching together. When my Wizard Rod bursts, the game could send the blade, ratchet and bit flying in three different directions. Then we could wind the replay back, drop the camera to stadium level and argue over which tooth caught first.

The models are visual reconstructions. To make that collision feel right, we'd still need to measure how real tops lose spin, how the tips grip the stadium and what happens when two edges meet. That's the part I'd love to see somebody spend their Friday night on.

If you build it, send me a room code.
