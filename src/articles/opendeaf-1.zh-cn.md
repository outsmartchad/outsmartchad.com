---
title: "OpenDeaf：将文字与语音转换为 3D 手语的基础模型"
subtitle: "结合语义语言规划与 4 步 3D 流匹配的两级开源架构——可在 Apple Silicon 设备上以 588 MB 全离线运行，并扩展至单台桌面工作站纯 BF16 训练的 35B-A3B 旗舰模型。"
date: "2026-12-19"
summary: "正式介绍 OpenDeaf1 模型家族：一套为香港手语打造的“语义规划＋3D 流匹配”解耦架构，最小版本仅 588 MB 即可在 Apple Silicon 完全离线运行（端到端约 85 ms），旗舰 35B-A3B Pro 版本在粤语 6 态基准取得 360/360 满分、60 语种达 356/360，有向事件 F1 达 0.8059。"
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "DGX Spark", "iOS", "Open Source"]
---

**OpenDeaf** 是一个开源权重的基础模型家族，目标是将文字、语音与真实世界文档转换为富有表现力的 **3D 手语**——首先从**香港手语（HKSL）**与粤语出发。

过去大多数自动手语系统把打手语当成“会动的字幕”：拿到一句口语，逐词查词典，再把单词视频首尾相接。这种做法在现实生活中很快就会失效，因为手语是完整的视觉语言，拥有独立的空间语法、面部表情语法与体貌节奏。

看两句日常香港粤语，彼此只差一个字：

- **“醫生仲未打電話嚟。”**——*医生还没打电话来。*（仍在等待，未来还会发生。）
- **“醫生冇打電話嚟。”**——*医生没有打电话。*（已发生的否定事实。）

在真正的香港手语（Sze, 2022）里，这两句话不只是换一个手势词汇而已——它们对应不同的手动词汇、不同的非手部面部语法（皱眉、头部微仰、口型），以及不同的动作节奏。特别是与美式手语（ASL）教科书不同，香港手语的纯手动否定并**不**默认西式左右摇头。如果 AI 系统混淆“尚未发生”与“没有发生”，或套用外国手语习惯，就可能彻底反转一则医疗通知或家庭消息的原意。

为了同时满足日常移动沟通与高风险机构文档的需求，我们推出 **OpenDeaf1** 模型家族——将**语义规划器（Thinker）**与 **4 步流匹配 3D 动作生成器（Talker）**解耦设计，并在单台桌面级 **NVIDIA DGX Spark** 上完成端到端训练与验证。

> **官方网站与开源权重（Apache-2.0）：** 访问 **[opendeaf.ai](https://opendeaf.ai/zh-cn/)** 体验交互式 3D 演示、查阅 [数据与伦理宪章](https://opendeaf.ai/charter/) 与 [聋人盲测入口](https://opendeaf.ai/eval/) · 在 **[Hugging Face（`OpenDeaf`）](https://huggingface.co/OpenDeaf)** 下载全系列 5 个开源模型 · 关注 **[GitHub（`OpenDeaf`）](https://github.com/OpenDeaf)**。

### 核心亮点

- **同一词表、两级部署的开源家族：** 三个尺寸的语义规划器（`0.8B`、`4B`、`35B-A3B`）共享完全一致的 **248,077 词表**，让单台工作站旗舰模型可以直接无缝蒸馏到飞行模式手机模型。
- **588 MB 100% 离线 Apple Silicon 引擎：** `OpenDeaf1-0.8B` 原生运行于 Apple Metal（`MLX 4-bit`）与 `CoreML`（`4 步 CFM` ＋ `55 骨／52 面部 VAE`），端到端耗时仅 **约 85 ms**，在完全离线环境下对香港粤语六大语法状态达到 **6/6** 满分准确率。
- **速度提升 3.6 倍、精度全面反超的 3D 手语生成：** 将 32M 参数的条件流匹配（CFM）DiT 原生对接语言特征与 128 维语篇状态向量，再蒸馏为 4 步 Shortcut 模型后，身体关节误差下降 **8.0%**（`91.42 → 84.11 mm`）、单词检索 R@1 由 **34.6% 提升至 42.3%**、身体穿模保持 **0.0 mm**，生成延迟从 **131.8 ms 降至 36.5 ms**。
- **单台桌面机纯 BF16 训练 106 GB 旗舰模型：** 通过磁盘直读 n-gram 查表（`os.pread`），我们在单台 128 GB 统一内存工作站上以无量化纯 BF16 在 **77 分钟**内完成 `OpenDeaf1-35B-A3B` Pro 后训练（零 NaN），在粤语状态基准拿下 **360/360（100%）**、60 语种达 **356/360（98.9%）**、日常粤语达 **170/178（95.5%）**，有向事件抽取达到 **0.8059 F1**。
- **真实政府官方 PDF 与 Fail-Closed 安全护栏：** Apache-2.0 文档翻译引擎可在 **20.6 ms** 内解析真实 4 页香港卫生署《长者医疗券》官方 PDF，拆出 **190 条分句**与 **129 个精确有理数数量承诺**（金额、日期、年龄），每条分句都具备不可变原文位置溯源。

### 模型家族总览

| 模型 | 定位 | 活跃／总参数量 | 目标硬件 | 封装体积 | 实测延迟 | 主要应用场景 |
| --- | --- | --- | --- | ---: | ---: | --- |
| **[`OpenDeaf1-0.8B`](https://huggingface.co/OpenDeaf/OpenDeaf1-0.8B)** *(v1 / v2)* | 端侧全离线一体版 | 0.8B + 42M 动作 | iPhone / Mac（MLX + CoreML） | **588 MB** | **约 85 ms**（离线） | 地铁／飞行模式日常沟通 |
| **[`OpenDeaf1-4B`](https://huggingface.co/OpenDeaf/OpenDeaf1-4B)** | 在线实时流版本 | 4.0B + 42M 动作 | 消费级 GPU / DGX Spark | **约 2.5 GB** *(Q4)* | **59 ms** 连接 · **110 ms** 首帧 | 实时语音与手机端流式翻译 |
| **[`OpenDeaf1-35B-A3B` Pro](https://huggingface.co/OpenDeaf/OpenDeaf1-35B-A3B-Pro)** | 旗舰语篇翻译引擎 | 3B 活跃 / 35B MoE + 42M | 单台 DGX Spark / 工作站 | **约 20 GB** *(Q4)* · **106 GB** *(BF16)* | **36.5 ms** 动作生成 | 官方 PDF、新闻室、医院、蒸馏教师 |

*（独立 Apache-2.0 3D 动作权重：[`OpenDeaf1-Motion-32M-Fast`](https://huggingface.co/OpenDeaf/OpenDeaf1-Motion-32M-Fast) · [`OpenDeaf1-VAE-10M`](https://huggingface.co/OpenDeaf/OpenDeaf1-VAE-10M)。如果想查看早期 3D 示范视频、骨架建模过程与按日整理的实验记录，请参阅配套的 [OpenDeaf 开发日志](/writing/2026-12-15-opendeaf/zh-cn/)。）*

---

## 一、系统架构：将语义规划与连续 3D 动作解耦

多模态 AI 里常见的捷径，是把 3D 手势离散化为整数 token，再交给单一大型语言模型以自回归方式同时预测文字与动作。在实践中，这会带来两难：动作 token 太粗糙会让细致的手指形状抖动或失真；动作 token 太精细又会让序列长度暴增并拖累语言推理能力。

借鉴 Qwen *Thinker–Talker* 等解耦多模态架构的设计思路，OpenDeaf 将**“句子真正表达什么意思”**与**“双手、躯干与面部如何在 3D 空间移动”**清晰切分：

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 232" width="100%" role="img" aria-label="OpenDeaf 解耦系统架构图：从文字、语音与官方 PDF 输入，经过语义规划器、4 步流匹配 3D 动作生成器与 6 分组 MotionVAE，输出 55 骨与 52 面部表情 3D 手语" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="od-arr-cn" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--muted)" />
    </marker>
    <marker id="od-arr-cn-accent" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.04em">OPENDEAF1 架构 · 语义规划器（THINKER）→ 连续 3D 动作生成（TALKER）</text>
  <rect x="20" y="56" width="118" height="118" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="79" y="84" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">多模态输入</text>
  <text x="79" y="106" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">粤语／中文文字</text>
  <text x="79" y="123" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">实时语音（ASR）</text>
  <text x="79" y="140" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">官方 PDF / HTML</text>
  <text x="79" y="160" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-family="var(--mono)">＋精确有理数解析</text>
  <line x1="138" y1="115" x2="164" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr-cn)" />
  <rect x="168" y="44" width="168" height="142" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="252" y="66" text-anchor="middle" fill="var(--link)" font-size="10" font-weight="600" font-family="var(--mono)">1. 语义规划层</text>
  <text x="252" y="86" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">OpenDeaf Thinker</text>
  <text x="252" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">0.8B · 4B · 35B-A3B</text>
  <line x1="184" y1="116" x2="320" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="252" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">6 类语法状态与极性</text>
  <text x="252" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">施事 → 受事方向角色</text>
  <text x="252" y="167" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">香港手语非手部语法</text>
  <line x1="336" y1="88" x2="394" y2="88" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-cn-accent)" />
  <text x="366" y="79" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--sans)">第 24 层特征</text>
  <line x1="336" y1="142" x2="394" y2="142" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-cn-accent)" />
  <text x="366" y="133" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--sans)">128 维状态</text>
  <rect x="398" y="44" width="142" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="469" y="66" text-anchor="middle" fill="var(--accent)" font-size="10" font-weight="600" font-family="var(--mono)">2. 3D 动作生成</text>
  <text x="469" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">Shortcut CFM DiT</text>
  <text x="469" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">32M · 仅 4 步 ODE</text>
  <line x1="412" y1="116" x2="526" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="469" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">冻结时长预测头</text>
  <text x="469" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">112 维连续动作潜空间</text>
  <text x="469" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">36.5 ms · 17 ms (Mac)</text>
  <line x1="540" y1="115" x2="564" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr-cn)" />
  <rect x="568" y="44" width="132" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="634" y="66" text-anchor="middle" fill="var(--muted)" font-size="10" font-weight="600" font-family="var(--mono)">3. 3D 解码器</text>
  <text x="634" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">6 分组 MotionVAE</text>
  <text x="634" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">10M · 30 FPS</text>
  <line x1="582" y1="116" x2="686" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="634" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">55 骨躯干与手指</text>
  <text x="634" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">52 维 ARKit 面部</text>
  <text x="634" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">6.2 ms · 0.0 mm 穿模</text>
  <text x="20" y="212" fill="var(--muted)" font-size="10" font-family="var(--sans)">所有组件封装为单一 .opendeaf 文件包（SHA-256 校验），并内置确定性数字与高风险安全核验。</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>图 1.</strong> OpenDeaf1 解耦管线。语义理解与语篇规划由移除视觉塔的 Qwen 主干负责，同时向 4 步流匹配 DiT 与 6 分组 MotionVAE 注入第 24 层语义表征与显式 128 维语篇状态向量。</figcaption>
</figure>

### 为什么三模块协作优于单一巨石模型

1. **语义规划器（Thinker）** 在双手开始动作之前，先把所有手语语法信息解析清楚：六类事件状态（肯定 `AFFIRMED`、否定 `NEGATED`、尚未 `NOT_YET`、禁止 `PROHIBITED`、疑问／未定 `UNSPECIFIED`、无须 `NOT_REQUIRED`）、施事与受事角色（例如将粤语被动句“病人畀醫生轉介”准确还原为 `医生 → 病人`），以及每个分句对应的空间定位与非手部标记。放弃脆弱的正则分句规则后，连日常手机里不带标点的长句（如“我今日仲未食午飯唔使等我”）也能稳定处理。
2. **128 维语篇接口** 将显式语法状态直接注入动作生成器：包含 6 维硬状态标签、6 维校准概率、5 项地道香港手语非手部标志、7 槽 3D 空间定位（`SIGNER`、`ADDRESSEE`、`L1`、`R1`、`L2`、`R2`、`CENTER`）以及 8 类语义关系。动作生成器无需依赖后置表情叠加，而是从底层学会语法如何自然塑造姿态、眼神、眉宇与节奏。
3. **3D 动作栈（`32M` CFM DiT ＋ `10M` MotionVAE）** 完全在连续的 112 维潜空间中运行，再以 30 FPS 解码为 55 根骨骼的 6D 旋转（`rot6d`）与 52 维 ARKit 面部权重——既保证手指关节流畅且符合人体工学，又精简到两者合计仅 **约 79 MB**，能够在手机端毫秒级执行。

---

## 二、后训练与对齐：攻克粤语语法的三个关键发现

在改造 3D 动作模型之前，我们先用未微调的开源语言模型测试香港粤语手语规划诊断题，立刻发现了一个令人意外的盲点。

原生 `Qwen3.5-4B` 在日常口语粤语上大幅领先 `Qwen3-4B`（**161/178** 对比 **148/178**），但在跨 60 种语言区分 **“尚未发生（NOT_YET）”** 与 **“没有发生（NEGATED）”** 时，竟然暴跌至 **15/60（25%）**——把 **60 题中的 42 题“尚未发生”误判为普通否定**。

填平这道悬崖的过程，带来了贯穿 OpenDeaf1 全系列的三条后训练经验：

### 发现 1：精准低秩微调胜过大规模重训
仅用 **3,904 条** 严格零重叠、六态平衡的训练样本进行外科手术式 MLP LoRA 适配，就将 `Qwen3.5-4B` 在粤语状态基准上从 **323 拉升至 357 / 360（99.2%）**（“未”类别 **60/60** 满分）、双问法一致交集从 **291 跃升至 353 / 360**、60 语种“尚未”从 **15 修复至 56 / 60**，结构化事件抽取 F1 则从 **0.000 升至 0.7634**——同时完整保留了日常粤语流畅度（**162/178**）。

### 发现 2：反事实陷阱应该放进偏好优化（SimPO），而不是直接混进 SFT
真实香港粤语布满极性陷阱：字面含否定字但语义肯定的成语（**不斷進步**、**無問題**、**唔該晒**、**不妨**）、双重否定（**唔係唔食藥**）、条件句（**除非…否則…**）、粤语被动反转，以及容易幻觉的手语金额最小对照（`HK$12,500` vs `HK$250,000`）。

我们编写了确定性反事实生成器，产出覆盖上述五类陷阱的 **744 对** 零重叠对照数据，并进行了直接消融实验：

| 训练策略（4B 主干） | 留出真实口语 F1 | 有向事件 F1（`833` 句） | 空句幻觉误报 | 60 语种状态（`/360`） |
| --- | ---: | ---: | ---: | ---: |
| 平衡 SFT 基线 *(4B 冠军)* | **0.7356** | **0.7634** | 49 | **327** |
| 直接将 744 条反事实混入 SFT *(负面消融)* | 0.6753 *(-0.060)* | 0.7429 | **20** *(-59%)* | 317 *(-10)* |

**为何 SFT 在此失效：** 将 744 条单字母分类陷阱直接混入 SFT 虽然让空句误报直接腰斩，却把结构化事件抽取的训练比例**从 63.1% 稀释到了 53.0%**，导致真实口语 F1 下滑了整整 6 个百分点。

把完全相同的 744 对样本移出 SFT、改放入 **SimPO（Simple Preference Optimization）**——让每一组反事实只针对 `chosen` 与 `rejected` 施加对比边界（margin），不破坏结构化输出的先验分布——立刻兼得两者优势。在蒸馏后的 0.8B 模型上，加入 SimPO 后的**状态误判（29 vs 33）、无中生有（7 vs 11）与空句幻觉（24 vs 49，减半）竟然全部少于 4B 纯 SFT 冠军**。

### 发现 3：跨模板稀疏 Top-32 蒸馏与 44 倍容量鸿沟
由于 `Qwen3.5-0.8B`、`Qwen3.5-4B` 与 `Qwen4-35B-A3B` 共享 **100% 逐比特一致的 248,077 词表**，我们可以将教师模型在目标位置上的稀疏 **Top-32 Logits**（`16,514` 个位置仅占 `5.58 MB`）直接蒸馏给 0.8B 端侧学生模型，目标函数结合 **Teacher-Aligned On-Policy Distillation（`0.25 CE + 0.25 FwdKL + 0.50 RevKL`）与 `0.20` 反事实 SimPO**。即使 35B 教师与 0.8B 学生使用不同的系统对话模板，只要两边各自套用原生提示模板、并在完全一致的 `答案 + EOS` token 区间逐位对齐即可零损迁移。

对比 4B 蒸馏版（`v1`）与 35B 蒸馏版（`v2`），我们观察到一项极具启发性的缩放现象：
- 换上 35B Pro 教师后，0.8B 学生在双问法一致粤语状态上大涨 **+20 分（294 → 314 / 360**，同时战胜三款 4B 模型！）、60 语种状态进步 **+9 分（297 → 306 / 360）**、施事方向提升 **+7**，833 句有向事件 F1 也上升至 **0.7383**（追回 4B 冠军 **96.7%**）。
- **诚实的权衡观察：** 直接跨越 **44 倍总参数量差距**（`35B → 0.8B`）令 `v2` 在简短口语事件上偏向保守（留出口语 F1 为 `0.5833`，低于 `v1` 的 `0.6575`，不过整句全对仍保持 `85/107` 且空句误报仅 `4`）。这与文献中的 Teacher-Student Capacity Gap 高度吻合，也清晰指明下一阶段应采用 `35B → 4B → 0.8B` 渐进式助教蒸馏。

---

## 三、实时 3D 动作生成：4 步 Shortcut 流匹配

再聪明的语义大脑，如果 3D 动作生成器无法忠实呈现，用户依然看不见差异。相比耗时的 20–50 步扩散采样或生硬的后置表情外挂，我们采用直线最优传输路径的 **32M 条件流匹配（CFM）DiT**，在 112 维连续潜空间中直接从高斯噪声演化为流畅 3D 动作，并引入四项关键改进：

1. **原生语义与语篇双条件注入：** 通过交叉注意力直接读取适配后规划器的第 24 层特征，同时以零初始化残差支路注入 128 维 `discourse_state`（配合 20% classifier-free dropout）。
2. **正反状态对比负样本：** 在每个训练批次内刻意配对语义最小对照组（`NEGATED ↔ NOT_YET`、`PROHIBITED ↔ NOT_REQUIRED`），强化生成器对关键语法差异的区分度。
3. **1.5× 面部损失加权：** 将训练焦点集中在承载香港手语语法的眉、眼与口部细节。
4. **冻结时长预测器的 4 步 Shortcut 蒸馏：** 将 10 步教师压缩至 **4 步 ODE** 时，完全冻结时长预测器的全部 9 个张量（参数漂移为精确的 `0.0`），彻底避免加速后动作节奏变形。

在 **96 段留出 3D 验证片段**（采用模型自行预测的时长，绝不使用标准答案时长）以及 **24 对香港粤语“冇”vs“仲未”对照组**（完全关闭任何后置面部叠加）的盲测结果如下：

| 3D 动作实测指标（96 段留出片段 · 自测时长） | 旧版 `Qwen3-4B`（10 步） | 适配 `OpenDeaf-4B`（10 步教师） | **`OpenDeaf-Motion-32M`（4 步 Shortcut）** |
| --- | ---: | ---: | ---: |
| 身体关节误差 MPJPE *（毫米，越低越好）* | 91.42 | 85.15 | **84.11** *(-8.0%)* |
| 双手关节误差 MPJPE *（毫米）* | 91.39 | 87.31 | **86.26** *(-5.6%)* |
| 指尖误差 MPJPE *（毫米）* | 114.09 | 109.10 | **107.59** *(-5.7%)* |
| 连续长句身体误差 *（毫米）* | 92.77 | 84.12 | **82.85** *(-10.7%)* |
| 单词手语检索准确率 R@1 *（越高越好）* | 34.6% | 38.5% | **42.3%** *(+7.7 pt)* |
| 身体自穿模距离 *（毫米）* | 0.0 | 0.0 | **0.0** |
| 原生“冇”vs“仲未”面部 L2 对比 *（无后置叠加）* | — | 0.3180 | **0.2981** *(保留 94%)* |
| 单段生成延迟 *（DGX Spark）* | 131.8 ms | 131.8 ms | **36.5 ms** *(快 3.61 倍)* |

4 步 Shortcut 学生在**每一项几何精度与检索指标上都反超了自己的 10 步教师**，同时加速 **3.61 倍**——在 DGX Spark 上仅需 **36.5 ms**，在 Apple Silicon CoreML 上生成 90 帧（3.0 秒 3D 手语）更只需 **17.25 ms**。

---

## 四、评测协议与完整基准成绩

为杜绝数据污染与挑题偏误，OpenDeaf1 全家族所有模型均在**完全相同、冷冻且经核验 0% 字符串与模板重叠的评测集**上统一跑分：

| 基准套件 | 题数 | 评测内容 |
| --- | ---: | --- |
| **粤语语法状态一致性** | 360 × 2 种问法 | 以两种截然不同的指令问法测试六类语法状态（肯定、否定、尚未、禁止、疑问／未定、无须），同时报告单问法准确率与严格双问法一致交集。 |
| **60 语种语法状态** | 360 题 | 检验相同六态区分跨 60 种语言的泛化能力（每语种 6 题平衡对照），特别追踪 `尚未 → 否定` 误判。 |
| **日常粤语理解** | 178 题 | 涵盖日常对话、香港电台语料与长多子句文本，确认微调后未损伤通用粤语理解力。 |
| **60 语种施事方向** | 360 题 | 测试主动、被动与角色对调句型中“谁对谁执行动作”的辨识能力。 |
| **留出真实口语事件抽取** | 107 句 | 真实香港粤语口语的严格结构化事件抽取 F1（内含 70 句无事件负样本，专门揪出无中生有）。 |
| **大规模有向事件基准** | 833 句 | 横跨 HKCanCor、UD 粤语、平行语料与语法最小对照的大规模严格抽取 F1。 |

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 332" width="100%" role="img" aria-label="OpenDeaf1 全家族模型与原版 Qwen 底座于粤语双问法状态、60 语种状态与 833 句有向事件 F1 的水平条形对比图" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <text x="18" y="24" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">OpenDeaf1 全家族成绩——冷冻零重叠基准总览</text>
  <rect x="18" y="34" width="9" height="9" rx="2" fill="var(--link)" />
  <text x="32" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">粤语状态双一致 (/360)</text>
  <rect x="168" y="34" width="9" height="9" rx="2" fill="#188c7c" />
  <text x="182" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">60 语种状态 (/360)</text>
  <rect x="305" y="34" width="9" height="9" rx="2" fill="var(--accent)" />
  <text x="319" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">有向事件 F1（833 句）</text>
  <text x="18" y="76" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen3.5-0.8B（原版）</text>
  <rect x="192" y="60" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="60" width="144" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="67" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">118/360</text>
  <rect x="192" y="70" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="70" width="155" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="77" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">127/360</text>
  <rect x="192" y="80" width="440" height="7" rx="3.5" fill="var(--foam)" />
  <text x="642" y="87" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">0.0000</text>
  <text x="18" y="114" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-0.8B v1（4B 教师）</text>
  <rect x="192" y="98" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="98" width="359" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="105" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">294/360</text>
  <rect x="192" y="108" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="108" width="363" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="115" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">297/360</text>
  <rect x="192" y="118" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="118" width="320" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="125" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">0.7273</text>
  <text x="18" y="152" fill="#188c7c" font-size="11" font-weight="650" font-family="var(--sans)">OpenDeaf1-0.8B v2（35B 教师）</text>
  <rect x="192" y="136" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="136" width="384" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="143" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">314/360</text>
  <rect x="192" y="146" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="146" width="374" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="153" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">306/360</text>
  <rect x="192" y="156" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="156" width="325" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="163" fill="var(--ink)" font-size="9.5" font-weight="650" font-family="var(--mono)">0.7383</text>
  <text x="18" y="190" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen3.5-4B（原版）</text>
  <rect x="192" y="174" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="174" width="356" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="181" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">291/360</text>
  <rect x="192" y="184" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="184" width="336" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="191" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">275/360</text>
  <rect x="192" y="194" width="440" height="7" rx="3.5" fill="var(--foam)" />
  <text x="642" y="201" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">—</text>
  <text x="18" y="228" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-4B（在线实时版）</text>
  <rect x="192" y="212" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="212" width="431" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="219" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">353/360</text>
  <rect x="192" y="222" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="222" width="400" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="229" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">327/360</text>
  <rect x="192" y="232" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="232" width="336" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="239" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">0.7634</text>
  <text x="18" y="266" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen4-35B-A3B（原版）</text>
  <rect x="192" y="250" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="250" width="429" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="257" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">351/360</text>
  <rect x="192" y="260" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="260" width="418" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="267" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">342/360</text>
  <rect x="192" y="270" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="270" width="154" height="7" rx="3.5" fill="var(--accent)" opacity="0.65" />
  <text x="642" y="277" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">0.3506</text>
  <text x="18" y="304" fill="var(--link)" font-size="11.2" font-weight="700" font-family="var(--sans)">OpenDeaf1-35B-A3B Pro</text>
  <rect x="192" y="288" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="288" width="439" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="295" fill="var(--link)" font-size="9.5" font-weight="700" font-family="var(--mono)">359/360</text>
  <rect x="192" y="298" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="298" width="435" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="305" fill="#188c7c" font-size="9.5" font-weight="700" font-family="var(--mono)">356/360</text>
  <rect x="192" y="308" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="308" width="355" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="315" fill="var(--accent)" font-size="9.5" font-weight="700" font-family="var(--mono)">0.8059</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>图 2.</strong> OpenDeaf1 全家族在相同冷冻零重叠评测集上的缩放表现。蒸馏后的 <code>0.8B v2</code> 手机模型在粤语双问法状态与 60 语种状态均胜过 5 倍大的原版 <code>Qwen3.5-4B</code>；旗舰 <code>OpenDeaf1-35B-A3B Pro</code> 则逼近状态满分（99.7% / 98.9%）并首度突破 0.80 F1。</figcaption>
</figure>

### 完整密封实测成绩表

| 模型 | 粤语状态原问 `/360` | 粤语状态粤问 `/360` | 粤语状态双一致 `/360` | 60 语种状态 `/360`（`尚未`） | 日常粤语 `/178` | 留出口语 F1（`107`） | 有向事件 F1（`833`） |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Qwen3.5-0.8B` *(原版)* | 137 | 133 | 118 | 127（`11`） | 123 | 0.0000 | 0.0000 |
| **`OpenDeaf1-0.8B` v1** *(4B 教师)* | 316 | 306 | 294 | 297（`50`） | 136 | **0.6575** | 0.7273 |
| **`OpenDeaf1-0.8B` v2** *(35B 教师)* | **324** | **322** | **314** | **306**（`54`） | **139** | 0.5833 | **0.7383** |
| `Qwen3-4B` *(原版)* | 308 | 284 | 260 | 310（`57`） | 148 | 0.0000 | — |
| `Qwen3.5-4B` *(原版)* | 323 | 327 | 291 | 275（`15`） | 161 | 0.0000 | — |
| **`OpenDeaf1-4B`** *(在线实时版)* | 357 | 356 | 353 | 327（`56`） | 162 | 0.7356 | 0.7634 |
| `Qwen4-35B-A3B` *(原版)* | 357 | 353 | 351 | 342（`57`） | 169 | 0.2083 | 0.3506 |
| **`OpenDeaf1-35B-A3B` Pro** | **359** | **360** | **359** | **356**（`58`） | **170** | **0.7470** | **0.8059** |

旗舰 **`OpenDeaf1-35B-A3B` Pro** 在粤语问法取得 **360/360（100%）** 满分，双问法一致交集达 **359/360（99.7%、0 条共错、“冇”vs“仲未”60/60 满分、六态全对 59/60）**；60 语种六类各得 `[60, 59, 58, 59, 60, 60]`（**98.9%**）；60 语种施事方向达 **344/360（95.6%）**；日常粤语甚至反超未微调底座（**170/178**）；833 句有向事件基准则首度突破 0.80（**0.8059 F1**、**723/833** 全对、语法子集达 **0.9738 F1**，全集 833 句仅 **2** 条角色反转错误）。

---

## 五、系统工程实战：从飞行模式 iPhone 到政府官方 PDF

基础模型唯有真正落到生活现场才有意义——包括没有网络的地铁车厢、单台桌面工作站，以及不容出错的公共医疗文件。

### 1. 100% 离线 Apple Silicon（`588 MB`，端到端约 `85 ms`）
我们将移除视觉塔并合并 LoRA 的 0.8B 规划器（`MLX 4-bit`，**423.5 MB**）、4 步 `MotionCFMStep.mlpackage`（`CoreML FP16`，**59.0 MB**）、55 骨＋52 面部 `MotionVAEDecode.mlpackage`（`CoreML FP32` 精确几何，**20.5 MB**）与 4,234 词香港手语词库（**63.2 MB**）打包为单一经 SHA-256 校验的 **`588.11 MB`** Apple 原生套件（`OpenDeaf1-0.8B-v2-Apple.opendeaf`）。

在 Apple Silicon Metal + CoreML 完全离线实测（零网络连接）：
- **语义规划器：** `0.81 秒`完成加载，稳态推理耗时约 **`77 ms`**，对香港粤语官方六类状态取得 **`6/6`（100%）** 满分——成功破解假否定成语“公司不斷進步”（`→ 肯定`），并精准区分“仲未食飯”（`→ 尚未`）、“冇去過醫院”（`→ 否定`）与“你食咗飯未呀？”（`→ 疑问／未定`）。
- **3D 动作合成：** **17.25 ms**（4 步 CFM）＋ **6.17 ms**（VAE 解码，`0` NaN、精确 `(1, 90, 52)` 表情张量）＝ 仅需 **23.4 ms** 即可生成 3.0 秒 30 FPS 的 3D 手语。
- **iOS 运行层：** `OfflineBundleManager.swift` 以 `CryptoKit.SHA256` 流式校验 `MANIFEST.sha256`，通过 CoreML 调度至 Apple Neural Engine 与 GPU，并在 App 设置页提供飞行模式开关。

### 2. 在单台桌面机用纯 BF16 训练 106 GB MoE 模型
如何在单台 121.7 GiB 统一内存的 **DGX Spark** 上，不停掉在线 iPhone 服务、又能以**无量化纯 BF16** 完成 `105.84 GiB` 旗舰模型后训练？

分析 33 个 safetensors 分片后，我们发现其中 **`38.15 GiB`** 是只读的 PLE n-gram 哈希查表，另有 **`2.43 GiB`** 是纯文本规划阶段用不到的视觉编码器与 MTP 预测头——整个 35B 语言神经网络本体（256 路由专家、40 共享专家、40 层混合注意力与词嵌入）其实只需 **`65.26 GiB`**。通过 `os.pread` 仅从 NVMe 直接读取每批去重后的 PLE 查表行（**0.00 GiB 内存占用**），并在每片加载后调用 `posix_fadvise(POSIX_FADV_DONTNEED)` 释放 Linux 页缓存，我们在 **122.85 秒**内完成加载（`峰值显存 71.91 GB`、保留 `19 GiB` 余量），用 **77 分钟**跑完 488 步 SFT + SimPO（`0` NaN，`loss 0.8901 → 0.00257`），并以 **13.25 秒**完成零拷贝 Shadow Merge（仅重写 8 个改动分片、符号链接其余 25 个未动分片）。

### 3. 高风险政府官方 PDF 文档翻译（`20.6 ms`）
日常对话只是无障碍的一半。聋人市民同样需要阅读出院单、长者医疗券宣传单、公屋通告与立法会文件——里面满是精确金额（`HK$2,000`、`HK$12,500`）、日期、服务热线与条件法律条款（`除非…否則…`）。

我们以 Apache-2.0 协议打造的清白文档翻译引擎结合了三道确定性护栏：
1. **零浮点精确有理数数量引擎：** 将金额、日期、年龄与剂量分解为香港手语万进制双射动作单元，杜绝语言模型把 `HK$12,500` 幻觉成 `HK$25,000`。
2. **不可变原文位置溯源：** 每条翻译分句绑定原文精确的 Unicode `[lo, hi)` 码点区间，并内置非破坏性香港个人资料私隐条例（PCPD）个资索引。
3. **Fail-Closed 高风险验证（`V1–V6`）：** 涉及剂量、法律责任或指代模糊的高风险句子会自动弹出警示，或暂停转交合格真人传译员确认。

直接将**真实 4 页香港卫生署《长者医疗券奖赏先导计划》官方繁体 PDF（853 KB）**上传至线上 Spark 桥接服务后，端到端仅耗时 **20.6 ms**，完整拆出 **11 个结构区块 → 190 条分句 → 129 个已验证数量承诺**（`2023 年 11 月 13 日`、`65 歲`、`11 個`、`一年`），全部通过安全核验。

---

## 六、为什么坚持开源权重——以及尚未证明的最后一关

闭源云端虚拟人固然可以做出极为逼真的宣传视频，但公共无障碍基础设施会直接撞上两道高墙：

1. **隐私：** 公立医院、银行与政府部门绝不能把市民病历或机密通告上传至不透明的外部闭源云端。能 100% 离线部署在机构内网服务器或聋人手机本地的开源权重，才是架构级的根本解法。
2. **公共问责：** 当辅助系统反转了一句否定或少掉药物剂量里的一个零，聋人社群有权查阅分句规划、原文溯源与冷冻基准失误记录，而不是被迫信任黑盒。

这也是 **[opendeaf.ai](https://opendeaf.ai/zh-cn/)** 的核心原则：个人／家庭离线 App 与 **[Hugging Face](https://huggingface.co/OpenDeaf)** 开源权重**永久免费**；由工作站托管 **`OpenDeaf1-35B-A3B` Pro** 提供开发者与媒体自助 API；并与医院、学校及广播机构合作推进完全离线的内网部署。

### 诚实局限：我们还*没有*证明的事

代码库中每一份评测收据都明文保留着这行标记：

```json
"human_or_deaf_validation": false
```

自动化关节误差（MPJPE）、检索 R@1 与冷冻语义 F1 证明我们的工程闭环真实有效且正在快速迭代。**但它们绝不等同于香港原生聋人手语使用者在没有字幕的情况下，觉得动作自然、文化地道且清晰易读。** 在获得香港聋人手语使用者与注册香港手语传译员正式盲测、批评与共同设计之前，**OpenDeaf 将始终清楚标示为研究与辅助预览，在医疗、法律与紧急场合永远不能取代合格真人传译员。**

如果你是香港聋人朋友、注册香港手语传译员、聋人组织、无障碍研究者或机器学习工程师，欢迎访问 **[opendeaf.ai](https://opendeaf.ai/zh-cn/)**、查阅我们的 [数据与伦理宪章](https://opendeaf.ai/charter/)，或直接参与 [聋人盲测评估](https://opendeaf.ai/eval/)，坦诚指出哪里还做得不够好——开源无障碍基础设施唯有与真正使用它的人一同打磨，才真正有意义。

---

<details>
<summary><strong>技术附录：可复现性、内部实验编号与 CoreML 编译笔记</strong></summary>

供 AI 研究者核对审计收据或复现实验的完整对照表：

- **语义规划器检查点对照：**
  - `OpenDeaf1-4B` → `r30m17`（`Qwen3.5-4B` MLP LoRA，训练于 `3,904` 条平衡 `status30.json`；未采纳的反事实 SFT 消融为 `r31m17`）。
  - `OpenDeaf1-0.8B` v1 → `taopd08b`（`5.31M` LoRA 参数、976 步、`0` NaN、Loss `3.9161 → 0.00945`，自 4B `r30m17` Top-32 Logits ＋ 744 对 SimPO 蒸馏）。
  - `OpenDeaf1-0.8B` v2 → `taopd08bv2`（`5.31M` LoRA 参数、976 步、`0` NaN、Loss `3.9385 → 0.0755`、SHA-256 `ca5bdc1f…`，自 `od1pro35` 跨模板蒸馏）。
  - `OpenDeaf1-35B-A3B` Pro → `od1pro35`（`16.22M` FP32 LoRA 覆盖全部 220 个 `shared_expert` 与注意力投影，488 步耗时 `4,625.2 s`、`0` NaN、SHA-256 `ca8eabbf…`，原生 vLLM 评测 `645.1 s`）。
- **冷冻评测套件对照：** 粤语语法状态一致性 → `status-26`（360 × 2）；60 语种状态／施事／日常粤语／留出口语 → `app-24` ＋ `spoken-20-held`；大规模有向事件 833 句 → `transfer-18-extra`。
- **清白版权香港公共语料防火墙：** 实时采集 `42/42` 篇 `info.gov.hk` 中英全文新闻公报（以秒级时间戳配对相邻中英编号）、`75` 套 `DATA.GOV.HK` 数据集（`620` 条资源）与 `40` 条立法会 Hansard／质询记录——通过授权防火墙核验 **155/155 Tier-A、0 条违规**。
- **三项 Apple CoreML（`coremltools 9.0` ＋ PyTorch 2.16）真机修复：**
  1. 以 `torch.export.export()` 搭配 `core_aten_decompositions()` 取代已移除的 `torch.jit.trace`，并在 FX 图中改写 `aten.__and__ → logical_and`、展开 `logit(x) → log(x / (1 - x))`。
  2. 将 `MotionCFMStep.mlpackage` 保持 `FLOAT16`，而 20 MB 的 `MotionVAEDecode.mlpackage` 采用 `FLOAT32` 精度，避免 Rodrigues／Gram-Schmidt `rot6d` 手部归一化下溢为 `NaN`（`root_xyz` 最大误差 `5.8e-5`、`rot6d` `0.0080`）。
  3. 在 FX 阶段剔除 `aten.cat` 中的零长度 `(1, 90, 0)` 切片输入，修复 CoreML MIL `slice_by_index` 将 52 维 ARKit 面部误膨胀为 53 维的问题（`face_weights` 精确 `(1, 90, 52)`、最大误差 `3.9e-4`）。
- **早期按日开发笔记与示范视频：** [OpenDeaf 开发日志（2026 年 12 月 15 日）](/writing/2026-12-15-opendeaf/zh-cn/)。

</details>
