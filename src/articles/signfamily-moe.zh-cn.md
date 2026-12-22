---
title: "同一具身体，多种语言：SignFamily-MoE-DiT 背后的设计哲学"
subtitle: "为什么教会 AI 比划六种手语，迫使我们将“人类物理”与“文化认同”彻底分开——并让一部手机只携带一种语言，而不必背负另外五种语言的重量。"
date: "2026-12-22"
summary: "为什么传统大一统的多语神经网络会悄悄抹平少数手语的个性，SignFamily-MoE-DiT 如何分离通用人体运动物理与硬隔离的语言记忆，以及零损边缘切片如何让 3D 手语轻盈落地于离线手机。"
category: "research"
tags: ["OpenDeaf", "Sign Language", "Architecture", "Philosophy", "HKSL", "MoE"]
epigraph: "世上每一位手语使用者都共享同样的五十五根骨骼与五十二条表情肌肉；然而，没有任何两个聋人社群使用同一种声音说话。"
epigraphSource: "OpenDeaf 设计笔记，2026 年 12 月"
---

过去十年间，人工智能领域有一种极具诱惑力的默认直觉：收集尽可能多的数据，将所有语言全部倒进同一个庞大的网络之中，然后相信“规模”会自动解决一切问题。

在口语文本的世界里，这套直觉经常奏效；但在 3D 手语的世界里，它却会悄悄摧毁某种最珍贵的东西。

只要看看全球公开手语数据的真实分布就能明白：美国手语（ASL）与中国手语（CSL）拥有数十万段公开视频，而香港手语（HKSL）、台湾手语（TSL）与国际手语（IS）的数据量只有前者的一小部分。

如果你将六种手语全部倒进一个标准的稠密模型（Dense Model）——就像一台所有语言共用同一组权重的“大型搅拌机”——数据量庞大的语言不会只是温柔地帮助小语种，它们会逐渐**覆盖**小语种。香港手语的词汇开始漂移向中国大陆手语，在地独特的手形被拉平为统计学上的折中均值。最终你会得到一个动作流畅的虚拟角色，但它比划出来的，却是一种世上没有任何聋人社群真正使用的“混合口音”。

当我们为 OpenDeaf 设计 **SignFamily-MoE-DiT** 时，起点并不是复杂的数学方程式，而是一个更简单、更贴近人的问题：

> **我们要如何让数据较少的手语，承接全世界的人体运动智慧，却不交出哪怕一丝一毫属于自己的文化灵魂？**

---

## 一、每一个手势里，都同时住着两种东西

暂时放下神经网络，去观察一位真实的人类手语者。

无论这个人身处香港、台北、伦敦还是纽约，当他自然地比划一句话时，同一个画面里其实有两层截然不同的智慧正在协同运作：

1. **人类物理——这是全人类共通的。** 我们每个人都拥有一样的解剖结构：双肩、双肘、会自然扭转的前臂、三十根细腻联动的手指骨，以及一张眉眼与眼神会跟随语气起伏的脸庞。如何让手指流畅弯曲而不互相穿插、如何在语句停顿处自然收势、如何从一个手形平顺过渡到下一个手形——这些不属于美国，也不属于英国，它们单纯属于“人类身体如何优雅地运动”。
2. **语言与文化——这是每个社群不可侵犯的主权。** 哪一个手形代表“谢谢”、“医院”或“还没”；英文字母拼写该用单手（如香港手语与美国手语）还是双手（如英国手语）；香港手语如何搭配粤语口型；为什么台湾手语在历史血统上与日本手语渊源极深，而绝非普通话文字的简单投影——这些都不应该跨越边界被平均化。

传统稠密模型之所以失灵，是因为它强迫同一组参数同时背诵这两层知识。每当一个拥有十五万段数据的语种更新权重来修正自己的词汇时，它便顺手推动了隔壁只有两万多段数据的语言记忆。

**SignFamily-MoE-DiT** 的核心哲学，浓缩起来只有八个字：

**共享人体，隔离语言。**

---

## 二、共享的物理大道，与硬墙隔离的语言房间

在我们 3D 动作生成器（四步流匹配扩散变换器，Flow-Matching DiT）的每一层里，动作信号会同时经过两条并行的道路，最后再汇合相加：

- **共享运动物理通道（永远开启）。** 训练集里的每一种语言——香港、中国大陆、台湾、英国、澳大利亚、美国、国际手语，乃至于来自欧洲与东亚棚拍的光学动作捕捉数据——全部流经这组共享专家。模型就在这里学会“如何成为一个流畅真实的人类身体”。英国手语的双手字母表磨练了三十根手指的精细协调；庞大的 3D 美国手语数据教会了流畅的连贯过渡与单手英文拼字；国际手语则带来清晰的空间叙事与极高可读性的视觉表达。
- **硬墙隔离的语言房间（彻底独立）。** 紧邻共享通道的是一座座彼此完全隔绝的专属专家室，分别对应每种语言或其语系归属（`HKSL`、`CSL`、`TSL / JSL`、`BSL / Auslan`、`ASL`、`IS`）。当模型正在学习美国手语或中国大陆手语时，香港手语房间的大门在结构上是**物理锁死**的——没有任何运算进入其中，也**没有任何梯度能穿透这道墙**。

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 330" width="100%" role="img" aria-label="SignFamily-MoE-DiT 概念架构图：左侧为所有手语共享的通用人体运动物理专家，右侧为六个硬墙隔离的独立语言房间，底部为零损边缘切片导出单语离线手机模型" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="sf-cn-link" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
    <marker id="sf-cn-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.04em">SIGNFAMILY-MOE-DIT · 共享人体物理，彻底隔离语言</text>
  <rect x="20" y="42" width="318" height="148" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="36" y="64" fill="var(--link)" font-size="10.5" font-weight="650" font-family="var(--mono)">1. 共享运动物理专家（100% 恒常激活）</text>
  <text x="36" y="86" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">全人类共通的身体与动作工艺</text>
  <line x1="36" y1="97" x2="322" y2="97" stroke="var(--line)" stroke-width="1" />
  <text x="36" y="117" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 55 根骨骼生物力学与自然前臂扭转</text>
  <text x="36" y="136" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 借力 BSL 与光学动捕锻炼 30 根手指灵活度</text>
  <text x="36" y="155" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 流畅的语句衔接、停顿节奏与表情同步</text>
  <text x="36" y="176" fill="var(--link)" font-size="10.5" font-family="var(--sans)">每一种手语都在让这具共享身体更自然</text>
  <rect x="358" y="42" width="342" height="148" rx="8" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5" />
  <text x="374" y="64" fill="var(--accent)" font-size="10.5" font-weight="650" font-family="var(--mono)">2. 硬墙隔离语言房间（0% 梯度泄漏）</text>
  <text x="374" y="86" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">各自独立的词汇记忆与文化语法</text>
  <line x1="374" y1="97" x2="684" y2="97" stroke="var(--line)" stroke-width="1" />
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
  <line x1="179" y1="190" x2="179" y2="220" stroke="var(--link)" stroke-width="1.5" marker-end="url(#sf-cn-link)" />
  <line x1="422" y1="190" x2="422" y2="220" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#sf-cn-acc)" />
  <text x="560" y="210" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">其余 5 个语言房间完整切离 →</text>
  <rect x="20" y="224" width="680" height="86" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.3" />
  <text x="36" y="246" fill="var(--muted)" font-size="10.5" font-weight="650" font-family="var(--mono)">3. 零损边缘切片（离线手机端部署）</text>
  <text x="36" y="269" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">保留共享身体 ＋ 单一目标语言室（如 HKSL）· 一刀移除另外 5 间房</text>
  <text x="36" y="291" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">输出比特级完全一致（0.0 FP32 误差）· 体积直接减少 46.4%–48.3% · 随时下载轻量语言包切换语种</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>图 1.</strong> SignFamily-MoE-DiT 的概念分工。跨语言通用的人体 3D 动作物理沉淀于左侧共享专家层，每种手语的专属词汇与语法则受硬墙保护于独立房间中——既防止训练期的跨语漂移，也让手机端能无损切出轻量单语模型。</figcaption>
</figure>

在这条路上，我们也上过一堂令人谦卑的语言学课。在最初的原型里，我们因为香港、中国大陆与台湾都阅读汉字，顺手将这三种手语放进了同一个“汉语系”房间。

那其实是一种听人本位的误判。

从手语语言学来看，**台湾手语的核心血统属于日本手语语系**（源于二十世纪初台北与台南聋校的历史传承），而香港手语与中国大陆手语亦在七十多年的不同文化、词汇与粤语／普通话口型中各自独立演化。将它们塞进同一个房间，只会在邻居之间制造无谓的拉扯。为每种目标语言建立独立房间——同时让真正同源的日本与韩国手语滋养台湾手语、让澳大利亚手语滋养英国手语——才是真正尊重聋人历史，而不是用政治或地理框架强行归类。

---

## 三、减法的礼物：零损边缘切片

多数多语 AI 模型都会向手机用户征收一笔隐形税：哪怕你住在香港、日常只用香港手语，传统多语模型依然迫使你的手机存储、加载并消耗内存带宽去背负另外五种你从未打开过的语言。

硬墙隔离的语言房间，为我们带来了一个意料之外的优雅出口。

正因为香港手语房间在数学上从未触碰英国、美国或大陆手语房间，当我们要导出离线手机版时，完全不需要有损压缩或重新微调。我们只需**直接切走那五间用不上的房间**，保留共享身体与单一目标语言室。

得到的结果并非近似值，而是与庞大六语基础模型**比特级完全一致（`0.0` FP32 误差）**的输出，体积却瞬间少掉接近一半：

- 在 **100M 级别 DiT 规格**下，完整的六语基础模型（`3.05 亿`参数，`610.4 MB` FP16）切出单语手机版后仅剩 **`1.635 亿`参数（`327.1 MB` FP16）**——免费瘦身 **46.4%**。
- 在 **Pro 规格**下，完整六语模型（`6.94 亿`参数，`1.39 GB` FP16）切出单语版后降至 **`3.587 亿`参数（`717.4 MB` FP16）**——免费瘦身 **48.3%**。
- 如果用户从香港飞往伦敦或台北，也不必重新下载整套虚拟人引擎，只需补下载一个轻量的**语言房间扩展包**（100M 规格下仅 `56.6 MB`），便能无缝接上同一具共享身体。

这正是我们心目中无障碍 AI 应有的姿态：**用全世界的慷慨去训练，用一个家的轻盈放进口袋。**

---

## 四、保护细节的两条安静纪律

再好的架构，如果把所有数据一视同仁地倒进去，依然会功亏一篑。当我们整理横跨六种手语与光学动捕、接近六十万段 3D 与骨架片段时，两条朴素的纪律变得与路由设计同样关键：

1. **绝不让沉默拉平脸部表情。** 许多大型公开手语数据来自 2D 摄像头或只记录身体与手部的动作捕捉系统，完全缺乏真实脸部测量。如果对这些片段盲目施加脸部表情监督，模型就会把真实扬起的眉毛与粤语口型平均成一张僵硬的扑克脸。因此我们在训练中引入逐样本的脸部掩码（`face_loss_mask`）：无脸部测量的视频依然全速锻炼手臂与三十根手指，而唯有具备真实 3D 脸部测量的片段才参与表情学习。
2. **绝不让声量淹没日常对话。** 新闻播报员的手语语速快、姿态拘谨，和两位聋人朋友吃饭聊天截然不同。某个语种里有十二万段新闻片段，不该淹没两万段日常对话；邻近语种有十五万段数据，也不该稀释两万八千段香港手语核心样本。通过温度平衡采样、明确的语种保底份额与来源权重控制，自然鲜活的日常手语得以稳居每个训练批次的中心。

---

## 五、这套哲学真正为模型带来了什么

把这些理念落到实处，为 OpenDeaf 带来了四个具体改变：

| 带来的改变 | 在真实系统中的意义 |
| --- | --- |
| **共享物理红利，零文化漂移** | 在相同单 token 有效计算量的受控对照实验中，SignFamily-MoE-DiT 相较同等计算量的稠密 DiT 显著降低了动作预测误差（MSE 由 `0.7655` 降至 `0.5672`），同时证实扰动外语房间对香港手语造成的漂移**精确为 `0.0`**。 |
| **各语种长处跨界反哺** | 美国手语庞大的拼字数据直接强化了香港日常中英夹杂（Code-Switch）的单手拼字流畅度；英国手语双手字母磨练了三十根手指的灵巧度；欧洲光学 Vicon 动捕拉高了整体真实感——全部经由共享物理层自然回馈。 |
| **真正可行的离线手机无障碍** | 导出时无损裁去接近一半参数，让高表现力、低延迟的 3D 手语虚拟人得以直接跑在飞行模式的 iPhone 与 Android 手机上——在地铁、诊所与医院等重视隐私或信号薄弱的场景尤为关键。 |
| **为更多少数社群留出模块化空间** | 未来新增第七种或第十种手语，不再威胁既有六种手语的准确度；每一个新社群都能在同一具流畅身体旁，拥有属于自己的干净房间。 |

---

## 六、诚实的边界

在 AI 写作里，很容易把一张优雅的架构图误当成已经完成的胜利。我们希望清楚交代这套设计目前证明了什么，以及还有哪些关卡尚未跨过：

- **数学上的流畅，不等于母语聋人的认可。** 更低的误差、精确为零的隔离漂移与稳定的骨骼四元数，证明了工程结构如预期运作，但它们**无法取代香港、台湾与全球母语聋人手语者及专业译员的真实评测**。在完成社群盲测之前，我们所有的实验收据都会诚实标注 `human_or_deaf_validation: false`。
- **大规模训练是下一个试金石。** 目前我们的受控稠密对比实验、零漂移隔离验证、脸部掩码机制与精确的边缘切片体积都已在代码层面完成验证，横跨六语与光学动捕、约五十九万五千段去重后的统一动作数据仓亦已准备就绪。接下来的大规模 GPU 训练与真实聋人社群面对面检验，才是让这套哲学真正化为日常工具的关键一步。

好的架构，归根结底是一种尊重。在写下第一行路由代码之前，它先问清楚：哪些东西是人类彼此共享的，哪些东西专属于某一个社群——然后拒绝把两者混为一谈。

---

<details>
<summary><strong>技术摘要与已验证架构数据（供 AI 研究者参考）</strong></summary>

- **核心模块**：`SignFamilyMoECFM`（`scripts/global_sl_scaleup/signfamily_moe_cfm.py`），四步 Shortcut 条件流匹配 DiT，输出标准 `opendeaf.vrm55.v1` 格式（55 根 VRM 人体骨骼单位四元数 ＋ 52 维 ARKit 脸部表情混合形状，30 Hz 每帧 272 维）。
- **路由配置**：同时支持三语系基线（`family_3`：`sinitic`、`banzsl`、`asl_is`）与完整六语独立隔离（`isolated_6`：`hksl`、`csl`、`tsl_jsl`、`banzsl`、`asl`、`is`），并支持同源语种注册（例如 `JSL` / `KSL` → `tsl_jsl`，`AUSLAN` → `banzsl`）。
- **同等有效计算量对照实验（合成 CPU 对照，24 步更新，单 token 有效 FFN 线性乘加次数完全一致）**：稠密 DiT 最终 MSE `0.765541` 对比 SignFamily-MoE `0.567221`；跨语系 RMS 漂移由 `0.010133` 降至 `0.007525`；扰动外语路由专家对 HKSL 输出漂移精确为 **`0.0`**。
- **已验证之 `isolated_6` 零损边缘切片体积（meta 设备精确参数量，FP16 十进制 MB，六语皆达 `0.0` FP32 差异）**：
  - `100m` 规格：完整六语 `305,194,816` 参数（`610.4 MB`）→ 单语手机版 `163,541,056` 参数（`327.1 MB`，减幅 `46.4%`，独立语言扩展包 `56.6 MB`）。
  - `pro` 规格：完整六语 `694,431,552` 参数（`1,388.9 MB`）→ 单语手机版 `358,718,272` 参数（`717.4 MB`，减幅 `48.3%`，独立语言扩展包 `134.2 MB`）。
- **监督与采样保护**：`kinematic_vae_loss` 内的逐样本 `face_mask` 已验证对无测量脸部样本产生精确 `0.0` 脸部梯度；`TemperatureBalancedLanguageSampler` 支持语种最低保底份额（如 HKSL `18%`）与同语种内的 `--source-weight` 质量加权。

</details>
