---
title: "OpenDeaf 开发日志：早期 3D 动作模型、角色骨架与粤语探针"
date: "2026-12-15"
summary: "“我想食豆腐花”用香港手语怎样表达？我用 DGX Spark 和 RunPod 训练动作模型，再在 Spark 本地跑这三段示范。"
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "Blender"]
pinned: false
draft: false
---

> **最新版本：** 访问 **[opendeaf.ai](https://opendeaf.ai/zh-cn/)**、在 **[Hugging Face（`OpenDeaf`）](https://huggingface.co/OpenDeaf)** 下载开源 **OpenDeaf1** 模型家族，或阅读 [12 月 19 日 OpenDeaf1 旗舰发布文章](/writing/2026-12-19-opendeaf1-two-tier-sign-language/zh-cn/)。

<h2 id="dinner-reading"><time datetime="2026-12-15">12 月 15 日</time><span>晚饭几点？</span></h2>

我把两句约吃饭的话交给粤语模型。第一句叫我七点回家。留意它在“**七點**”上面写了什么。

<figure class="od-board od-dinner" id="dinner-output">
<span class="od-kicker">模型标记的片段 · mmBERT-base + LoRA · 种子 42</span>
<section>
<p lang="yue-Hant-HK">今晚返屋企食飯，七點，唔係六點。</p>
<dl><div><dt>时间</dt><dd>今晚</dd></div><div class="od-prior"><dt>原定时间</dt><dd>七點</dd></div><div><dt>提示词</dt><dd>唔係</dd></div><div><dt>时间</dt><dd>六點</dd></div></dl>
</section>
<section>
<p lang="yue-Hant-HK">食飯時間由六點改到七點呀。</p>
<dl><div class="od-prior"><dt>原定时间</dt><dd>六點</dd></div><div><dt>动作</dt><dd>改到</dd></div><div><dt>时间</dt><dd>七點</dd></div></dl>
</section>
<figcaption>按原文次序列出模型抽到的全部片段，栏名已译成中文。第一句否定六点，没有交代六点是否曾是原定时间。第二句则明确说时间改了。</figcaption>
</figure>

我把六点和七点对调。模型仍然把先出现的时间当成原定时间。翻查训练数据，**210 句同时标了两种时间的例句，全部都是旧时间在前**。至于它答对的第二句，我用同一个句式教过它 30 次。

<details class="od-notes" id="dinner-probes">
<summary>十三句晚饭测试，换一个字会怎样？</summary>

2,160 句训练例句中，没有一句用过“唔係”。模型把它圈成提示词，看似读对了，但“已经”也属于同一类。标了“时间”只代表有人提过这个时间，无法交代哪个时间被否定。

开头那句拿走标点后，模型只标出三个时间，漏掉“唔係”。再对调数字，这次它把“六點”拆成“六”（原定时间）和“點”（时间）。问“今晚幾點返嚟食飯？”时，它只标出“今晚”和单独一个“點”字。即使时间标得完整，也无法表达这是一个问题。我们没给抽取器这个字段。

看完前七句，我再试六个变体。删去句尾的“呀”，两个时间的标记没变。“食飯時間”缩成“晚飯”，时间仍然标对了，却把“飯”单独标成物品。说“唔係六點，係七點”，模型把“唔係”圈成提示词。只换两个数字，说“唔係七點，係六點”，提示词就只剩下“係”。那个足以把意思倒转的字，刚好掉了。

[查看全部十三句、标记和字符位置](/images/opendeaf/dinner.json)。整批跑和逐句跑，结果一致。规范化后，十三句都没有跟合成训练、开发或测试集逐字相同，但上面的例子说明了句式可以完全相同。这些试句没有计入正式分数，也没有用来驱动虚拟人。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="train-language">
<summary>mmBERT-base 怎样学粤语？</summary>

我用 [mmBERT-base](https://huggingface.co/jhu-clsp/mmBERT-base) 做了一道填空题。先把部分词元遮起来，让模型读上下文，猜出原来的词元。这个编码器有 306,939,648 个参数。续训 5,000 步，连重复读取共看过 **138,612,588 个词元**，其中 39,258,135 个是预测目标。

口语文字池来自 [WenetSpeech-Yue](https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Yue)。筛选后有 **1,489,013** 段训练转写，上游标记为香港的有 366,584 段，广东的有 1,122,429 段，另有 35,155 段验证记录。

另一批来自粤语维基百科、立法会记录、词典和语言任务，包括粤语、书面中文和英文。清理后共 **848,708 段**，其中 **543,851 段**有标点。314,645 对例句也从这批来源配对而成，不能把两个数字相加。实际抽样按训练安排而定。

遮词预测的验证困惑度由 **63.11 降至 17.08**。在六栏文字测试中，书面语组由 62.80% 升至 68.04%，[香港粤语语料库 HKCanCor](https://github.com/fcbond/hkcancor) 对话组却由 69.23% 跌至 67.56%。以下的事实抽取实验用的是第一阶段第 5,000 步。

<h3 id="sense-test">词义测试有多少内容以前见过？</h3>

另一轮加入投影层的 350 步续训，在 [CantoNLU](https://arxiv.org/abs/2510.20670) 词义测试（数据版本 [`e640137f`](https://github.com/Aatlantise/canto-nlu/tree/e640137f05d4f2cd6b7a04b62fa5f26e253d505b/data/wsd)）取得 81.98%，原版有 79.77%。这是要求两边都配对正确，再按 109 个词取平均的分数。差距的 95% 区间由负 3.01 至正 7.52 个百分点。604 段语境中，有 213 段和过去选过或翻译过的材料重叠。这不代表某一个模型见过每一段。剔除涉及重叠及连续七字相同的词后，只余 16 个词。两个模型在这个小组都得到 **68.75%**。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="train-tagger">
<summary>LoRA 改了哪一层？新闻测试漏掉了什么？</summary>

我们设计了 2,160 句合成训练句，家庭、公共服务、新闻各占三分之一，另备 288 句验证句。模型要在原文中标出十一类事实，包括把“原定时间”从一般“时间”中分开标示。每一个片段的角色、起点和终点都要对，不能多也不能少，全句才算通过。

逐字标记器读取粤语编码器第 16 层和最后一层的特征，用两层卷积处理相邻的字。第一组只训练标记器的 205,932 个参数。第二组在最后一层前馈网络的输出投影加上秩为 8 的 LoRA，多了 15,360 个参数，**合共训练 221,292 个参数**。每组都跑 300 步，每步 32 句。

<figure id="text-scores" class="od-chart od-board">
<h4>大模型在验证集领先，留出测试又如何？</h4>
<span class="od-unit">整句完全正确 · 三个随机种子平均 · 刻度 0 至 100%</span>
<div class="od-row" data-series=""><span>小模型 · 验证</span><span class="od-rail" aria-hidden="true"><i style="--length:37.500%"></i></span><strong>37.50%</strong></div>
<div class="od-row" data-series="a"><span>大模型 · 验证</span><span class="od-rail" aria-hidden="true"><i style="--length:51.270%"></i></span><strong>51.27%</strong></div>
<div class="od-row" data-series="b"><span>大模型加 LoRA · 验证</span><span class="od-rail" aria-hidden="true"><i style="--length:51.620%"></i></span><strong>51.62%</strong></div>
<div class="od-row" data-series=""><span>小模型 · 留出测试</span><span class="od-rail" aria-hidden="true"><i style="--length:33.330%"></i></span><strong>33.33%</strong></div>
<div class="od-row" data-series="a"><span>大模型 · 留出测试</span><span class="od-rail" aria-hidden="true"><i style="--length:38.890%"></i></span><strong>38.89%</strong></div>
<div class="od-row" data-series="b"><span>大模型加 LoRA · 留出测试</span><span class="od-rail" aria-hidden="true"><i style="--length:38.540%"></i></span><strong>38.54%</strong></div>
<figcaption>三个场景合共有 96 句留出合成测试句。秩为 8 的 LoRA 只改动最后一层的一个投影矩阵。抽取层每批用 32 句，更新 300 步，种子为 42、73、101。小模型的词表、量化和预训练也有差异。LoRA 原本的微弱优势消失了。</figcaption>
</figure>

<h3 id="source-test">到底是谁说活动延期？</h3>

> 主办方表示活动将会延期。
>
> 场地方表示活动将会延期。

这两句是我们自己写的测试句。事件和延期的状态相同，只有消息来源改了。选定的模型在十对已知例句中，有九对能正确分辨指定差异。失手的就是这一对。做新闻时，**谁说的**可能恰恰是整段报道最重要的事。

选定的 LoRA 配置，家庭组平均 56.25%，公共服务组 40.63%，**新闻组只有 18.75%**。另有 32 句训练时未见过的校园场景，平均 13.54%。每个模型同样用 720 句训练（共用版每个场景各用 240 句），共用模型平均 39.24%，分场景模型为 28.47%。配对区间由 −0.7 至 +21.9 个百分点，仍跨过零。我仍想做共用阅读器，但还不能确定这种能力会不会迁移到其他场景。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

### 左手腕偏了 12.8 厘米

我编了一段 61 帧的动作，交给 MotionVAE 压缩再还原。下图是用 Blender 画出的第 30 帧。这个测试姿势没有指定的手语意思。

<div id="replay" class="od-compare" data-od-compare>
<span class="od-kicker">第 30 帧（0 至 60）· 左右手以角色本身为准</span>
<div class="od-choices" data-od-choices role="group" aria-label="选择重建角度" hidden><button type="button" value="side" aria-controls="view-side">侧面</button><button type="button" value="body" aria-controls="view-body">身体</button><button type="button" value="face" aria-controls="view-face">面部</button><button type="button" value="left" aria-controls="view-left">左手</button><button type="button" value="right" aria-controls="view-right">右手</button></div>
<figure data-od-view="side" id="view-side">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-side.webp"><span class="od-label">侧面 · 输入</span><img src="/images/opendeaf/input-side-read.webp" alt="侧面看，左手指尖贴近脸颊，头部抬起。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-side.webp"><span class="od-label">侧面 · 重建</span><img src="/images/opendeaf/output-side-read.webp" alt="重建后头部向下，左手腕远离面部。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>留意手指和脸颊之间的空隙。相对躯干根节点，左手腕偏了 128.25 毫米。从正面看，这段距离很容易被忽略。</figcaption>
</figure>
<figure data-od-view="body" id="view-body">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-body.webp"><span class="od-label">身体 · 输入</span><img src="/images/opendeaf/input-body-read.webp" alt="正面看，双臂举起，头部向前。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-body.webp"><span class="od-label">身体 · 重建</span><img src="/images/opendeaf/output-body-read.webp" alt="双手仍然举起，头部降低，手肘伸得更直。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>对齐髋部后，22 个身体关节的平均误差为 34.12 毫米。腿、躯干和手臂一起取平均，会掩盖个别手腕的大幅偏移。</figcaption>
</figure>
<figure data-od-view="face" id="view-face">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-face.webp"><span class="od-label">面部 · 输入</span><img src="/images/opendeaf/input-face-read.webp" alt="输入姿势提眉、张口、平视。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-face.webp"><span class="od-label">面部 · 重建</span><img src="/images/opendeaf/output-face-read.webp" alt="解码后仍然提眉，头部和目光却向下。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>内眉上提的权重由 0.750 变成 0.668。52 个表情权重以 0 至 1 计算，平均绝对误差为 0.0569。头部转动另计。</figcaption>
</figure>
<figure data-od-view="left" id="view-left">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-left.webp"><span class="od-label">左手 · 输入</span><img src="/images/opendeaf/input-left-read.webp" alt="左手食指、中指伸出，无名指弯曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-left.webp"><span class="od-label">左手 · 重建</span><img src="/images/opendeaf/output-left-read.webp" alt="重建后左手无名指横向伸出掌前。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>扣除手腕位置后，15 个手指关节和 5 个指尖仍平均偏差 39.81 毫米。可以留意无名指。</figcaption>
</figure>
<figure data-od-view="right" id="view-right">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-right.webp"><span class="od-label">右手 · 输入</span><img src="/images/opendeaf/input-right-read.webp" alt="右手食指伸出，其他手指分别弯曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-right.webp"><span class="od-label">右手 · 重建</span><img src="/images/opendeaf/output-right-read.webp" alt="重建后右手食指仍向上，其他手指弯曲程度有变。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>右手同一项测量为 18.91 毫米。不过，合计全段 61 帧，右手的平均误差反而比左手大。只凭这一帧，会把次序倒转。</figcaption>
</figure>
</div>

<details class="od-notes" id="hand-measurements">
<summary>只看一帧和看整段 61 帧，结果有什么不同？</summary>

全段计算，左、右手相对手腕的平均误差分别是 **21.37 和 24.17 毫米**。数字量自模型的标准骨架。图片则把相同旋转套用在身体比例不同的角色上。特写镜头跟随头部或手掌，正面和侧面镜头则固定。我套用了关节旋转和表情，没有移动根节点。右手腕的折痕在输入图也看得到。

<figure class="od-chart od-board od-trace" id="hand-trace">
<h4>只看第 30 帧，左右手的排名就倒转了</h4>
<span class="od-unit">每手 20 点相对手腕的平均误差 · 毫米 · 越低越好</span>
<div class="od-trace-key">
<strong>第 <span data-frame-now>30</span> 帧</strong>
<span data-hand="left">左手 <b data-value="left">39.81</b> 毫米</span>
<span data-hand="right">右手 <b data-value="right">18.91</b> 毫米</span>
</div>
<div class="od-plot">
<span aria-hidden="true">40</span><span aria-hidden="true">30</span><span aria-hidden="true">20</span><span aria-hidden="true">10</span><span aria-hidden="true">0</span>
<svg viewBox="0 0 60 40" preserveAspectRatio="none" role="img" aria-label="第 30 帧左手误差最高，达 39.81 毫米，右手低于 19 毫米。开始和结束时，右手误差较大。">
<g transform="translate(0 40) scale(1 -1)">
<polyline data-hand="left" stroke="#16796c" fill="none" vector-effect="non-scaling-stroke" stroke-width="2.4" stroke-linejoin="round" points="0,5.3465 1,5.242 2,5.0583 3,4.3481 4,4.2296 5,4.4755 6,5.3305 7,6.6689 8,8.482 9,9.6783 10,11.884 11,14.1527 12,16.3716 13,18.6535 14,21.0832 15,22.5902 16,24.7893 17,26.8835 18,28.8226 19,30.4783 20,32.0483 21,33.5639 22,34.9313 23,36.1132 24,37.05 25,37.7647 26,38.3896 27,39.0104 28,39.4229 29,39.6965 30,39.8081 31,39.5995 32,39.2088 33,38.7612 34,38.2161 35,37.5386 36,36.7321 37,35.8165 38,34.714 39,33.3615 40,31.9991 41,30.5138 42,28.8815 43,26.9744 44,24.6461 45,22.5693 46,20.2993 47,17.9317 48,15.5183 49,13.1201 50,10.7815 51,9.0217 52,7.0494 53,5.2094 54,3.623 55,2.6543 56,2.7329 57,2.855 58,3.3273 59,3.679 60,3.8213"></polyline>
<polyline data-hand="right" stroke="#ac4936" stroke-dasharray="7 4" fill="none" vector-effect="non-scaling-stroke" stroke-width="2.4" stroke-linejoin="round" points="0,33.2353 1,33.1923 2,33.0804 3,32.7549 4,32.3897 5,31.8659 6,31.2187 7,30.4977 8,29.7528 9,28.3164 10,27.0956 11,25.8061 12,24.7252 13,23.7851 14,23.1155 15,21.8659 16,21.1068 17,20.4228 18,19.9122 19,19.647 20,19.5138 21,19.2222 22,18.9837 23,18.8237 24,18.7537 25,18.7418 26,18.7366 27,18.8491 28,18.8618 29,18.8853 30,18.907 31,18.9665 32,18.9952 33,19.0388 34,19.021 35,19.0144 36,19.037 37,19.1519 38,19.3235 39,19.3972 40,19.5136 41,19.6322 42,19.7798 43,20.1786 44,21.0148 45,21.4203 46,21.9028 47,22.5879 48,23.5212 49,24.6691 50,25.8845 51,27.4609 52,28.7201 53,29.8549 54,30.7757 55,31.3966 56,31.6054 57,32.2854 58,32.5538 59,32.6947 60,32.6788"></polyline>
<line x1="30" x2="30" y1="0" y2="40" stroke="currentColor" vector-effect="non-scaling-stroke"></line>
</g>
</svg>
</div>
<div class="od-axis" aria-hidden="true"><span>0</span><span>15</span><span>30</span><span>45</span><span>60</span></div>
<div class="od-scrub" hidden>
<label for="od-frame">帧号</label>
<input type="range" id="od-frame" min="0" max="60" step="1" value="30" aria-describedby="od-trace-help">
</div>
<figcaption id="od-trace-help">横轴是第 0 至 60 帧。第 30 帧的左手（实线）误差较大，整段平均则是右手（虚线）较大。两只手做的动作不同。上方的图片固定在第 30 帧。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

**听到声音，能否猜准下一个动作？** 我用 12 段 TVB 新闻，预测传译员双腕在未来 0.4 秒会移动多远。最后三集用来测试，单看之前的动作，比加上声音和字幕稍准。

<details class="od-notes" id="news-test">
<summary>TVB 新闻的动作、声音和字幕如何对齐时间？</summary>

一行字幕消失，传译员还在打手语。虚拟人应该跟哪一个节奏？

[TVB-HKSL-News 的研究团队](https://aclanthology.org/2024.lrec-main.55.pdf)也要处理这个问题。他们收录了两位传译员共 7,160 段、16.07 小时的手语，用动态时间规整法配对字幕和手语片段的时间中点，允许几段字幕对应同一段手语。他们研究从香港手语识别词汇、翻译成中文。我还想试试反方向。如果字幕每换一行，虚拟人就忘记前文，会丢掉什么？

我先在现有的 LC-HKSLT 训练集试了一个很便宜的方法。假设逗号在句子三分之一的位置，就去片段三分之一的位置，看看手臂有没有慢下来。956 段可以比较的片段中，按标点推算的位置有 24.6% 落在低活动范围，片段内的一般位置则有 25.6%。我不会靠这条规则切分视频。

我再按本地研究授权，从 TVB 公开节目页取了 **12 段近期新闻**，另外做了一次实验，没有使用论文的语料库。裁剪后余下 46 分 48 秒。这次先问一个小问题。看完过去两秒，能否预测传译员的双腕在未来 0.4 秒会移动多远？

<figure id="wrist-forecast" class="od-chart od-board">
<h4>最后三集新闻的预测误差</h4>
<span class="od-unit">平均绝对误差 · 每帧移动的像素数 · 越低越好 · 0 至 3</span>
<div class="od-row" data-series=""><span>沿用上段速度</span><span class="od-rail" aria-hidden="true"><i style="--length:85.981%"></i></span><strong>2.579</strong></div>
<div class="od-row" data-series=""><span>训练集中位数</span><span class="od-rail" aria-hidden="true"><i style="--length:81.817%"></i></span><strong>2.455</strong></div>
<div class="od-row" data-series=""><span>声音及字幕时序</span><span class="od-rail" aria-hidden="true"><i style="--length:81.707%"></i></span><strong>2.451</strong></div>
<div class="od-row" data-series="a"><span>近期动作</span><span class="od-rail" aria-hidden="true"><i style="--length:70.208%"></i></span><strong>2.106</strong></div>
<div class="od-row" data-series=""><span>动作、声音及时序</span><span class="od-rail" aria-hidden="true"><i style="--length:70.579%"></i></span><strong>2.117</strong></div>
<div class="od-row" data-series="b"><span>三者加字幕文字</span><span class="od-rail" aria-hidden="true"><i style="--length:70.653%"></i></span><strong>2.120</strong></div>
<figcaption>在开发集加入粤语模型读到的字幕内容有少许帮助，换到未看过的三集就没有了。最后三行的差距很小。</figcaption>
</figure>

这次最有用的是刚才怎么动。可是传译员可以把手停在原地，靠面部表情改变意思。对手腕追踪器来说，那一刻只有一个很小的数字。

<h3 id="sync">时间和数据怎样对齐</h3>

LC-HKSLT 的 8,502 段训练片中，8,084 段可以计算手臂旋转的变化。我们以每秒 30 帧、每次六帧的范围，取每段活动量最低的四分之一为低活动，再逐段计算比例及平均值。这项测试没有人工标注的分界。

TVB 样本取自 2026 年 12 月 1 至 11 日及 13 日。每集略过片头 18 秒，最迟到第五分钟，或在已加载的声画重叠范围完结时停下。我们先校准音视频时间。约 80 毫秒的差距来自两条流的时间戳，不能用来推算传译员慢了多久。

Apple Vision 以每秒 25 帧处理 70,200 帧画面，另以每秒四次读取 11,232 个字幕画面。连续两次读到相同文字才采用，而且只用预测前已读到的数据。在 284 × 398 像素的画面中，每只手腕取九次相邻帧的移动距离，再求平均。过去和未来的整个时段，双腕追踪置信度都要达到 0.15。遮挡严重的动作较容易被排除。

按日期先后，七集提供 2,948 个训练样本，两集提供 1,153 个开发样本，三集提供 1,756 个测试样本。相邻样本共用部分历史。我们用岭回归，在开发集选择正则化强度，比较动作（包括手部检测及面部测量）、声音和字幕时序。加入文字时，固定已经粤语续训的 mmBERT-base（第一阶段第 5,000 步），只用训练集 390 段相异字幕学习 24 个主成分。

这次只在本地做离线预测。这批新闻没有用来更新 MotionVAE、DiT 或 mmBERT。本文只列汇总结果，视频、转写、动作轨迹及拟合权重均不公开。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

### 三万段转写，为什么停了标注？

有一段 [WenetSpeech-Yue](https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Yue) 转写讲了三件事。表格问“谁做的？”，却只留了一格。

三万段里试标了 500 段，有 496 份完整的机器草稿，还没有正式标记。下一轮先分开事件，再标清楚哪个时间被否定。家人约吃饭、诊所改期、新闻更正都用得上。

<details class="od-notes" id="review-cost">
<summary>500 段试标的开销和复核结果</summary>

我现在叫它们**三万段语音转写**。它们来自 WenetSpeech-Yue 香港部分的 12,768 段录音，所选片段合计 97.09 小时，当中有评论、娱乐节目等。我们刻意多选了一些想测试的句式，一般抽样组只占 3,031 段。这批文字本身没有配对的手语示范。

我们尝试用较低成本标出六件事：谁做、对谁做、事情发生了还是否定了、说话者想做什么、有没有转述、是否涉及实际位置。这跟前面抽取的十一类原文片段是两项不同的工作。

<figure id="review" class="od-chart od-board">
<h4>付费复核帮了多少</h4>
<span class="od-unit">六栏全部吻合 · 两个 AI 阅读者在六栏都有共识的同一批 233 段</span>
<div class="od-row" data-series=""><span>早期混合方案</span><span class="od-rail" aria-hidden="true"><i style="--length:65.236%"></i></span><strong>152 / 233</strong></div>
<div class="od-row" data-series=""><span>366 段全交 Flash</span><span class="od-rail" aria-hidden="true"><i style="--length:72.103%"></i></span><strong>168 / 233</strong></div>
<div class="od-row" data-series=""><span>同一流程，送审前</span><span class="od-rail" aria-hidden="true"><i style="--length:73.820%"></i></span><strong>172 / 233</strong></div>
<div class="od-row" data-series="a"><span>本地加 62 段 Flash 复核</span><span class="od-rail" aria-hidden="true"><i style="--length:78.970%"></i></span><strong>184 / 233</strong></div>
<div class="od-row" data-series="b"><span>目标</span><span class="od-rail" aria-hidden="true"><i style="--length:90.129%"></i></span><strong>210 / 233</strong></div>
<figcaption>在同一批 366 段开发数据上反复比较。目标那行是希望达到的水平。其余数字衡量与机器标记的一致程度，真人判定的准确率仍然未知。</figcaption>
</figure>

同一套流程送出 62 段复核，改对了 13 段，也把原本正确的一段改错了。这就是 172 变成 184 的过程。

我本来希望靠调整送审阈值追到 210。清点后才发现，名单外仍有 **34 段错误**。选中的每一段就算全部改对，也只能到 199。要到 210，就必须找出目前漏掉的另一批错误。

还有代价。复核 62 段的方案让更多句子六栏全对，但在有标记、非默认值的字段，命中反而由全部交给 Flash 的 **338/386 降至 321/386**。一个方法可以在常见情况取得漂亮分数，同时漏掉家人最在意的细节。

从正式队列抽 **500 段试标**，本地推理连重试约 59 分钟。只把筛查后的 85 段文字交给 DeepSeek Flash 复核，没有附上录音、编号或草稿答案。按当次记录的费率，有用量的请求合计 0.12645 美元。连同一次中断请求的最高预留额，估算为 0.14534 美元。以相同工作量和当时繁忙费率直接推算，三万段约需 7.59 至 8.72 美元，未计人工、电费和其他失败。

结果有 496 份完整机器草稿，3 段隔离，1 段待人工复核。**三万段正式队列已写入的最终标记仍是零。** 另外一批来自 500 段独立录音的盲测，已封存 499 份完整预测，1 段隔离。99.8% 是填写率。仍要等真人独立判读才能算准确率。上面的事实抽取模型用的是合成文字。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="split-test">
<summary>把四句话接起来读，会漏掉什么？</summary>

三万段转写中，**7,170 段长达 80 个字符或以上**。送到复核界面的文字全部没有常见句读标点。上游另有机器加标点的字段。长段当中，只有 552 段在规范化后文字仍然相符，并且句中有标点。即使逗号加对了，也无法告诉我手语者会选在哪里停顿。

我想知道，还没触及模型 80 个字符的上限，少了一个分界已经可以造成多大影响。我取出刚才事实测试的 128 句合成句，包括校园组，固定模型权重，拿走这批句子里的逗号、句号和问号，再把同一场景的句子逐组连起来。

<figure id="joined" class="od-chart od-board">
<h4>同一批子句，逐步拿走分界提示</h4>
<span class="od-unit">所有事实都抽对的子句数，分母 128 · 固定同一模型 · 刻度 0 至 50</span>
<div class="od-row" data-series="a"><span>已知分界</span><span class="od-rail" aria-hidden="true"><i style="--length:84.000%"></i></span><strong>42 / 128</strong></div>
<div class="od-row" data-series=""><span>每两句连起来</span><span class="od-rail" aria-hidden="true"><i style="--length:70.000%"></i></span><strong>35 / 128</strong></div>
<div class="od-row" data-series=""><span>每四句连起来</span><span class="od-rail" aria-hidden="true"><i style="--length:60.000%"></i></span><strong>30 / 128</strong></div>
<div class="od-row" data-series="b"><span>每八句连起，逢 80 字截开</span><span class="od-rail" aria-hidden="true"><i style="--length:54.000%"></i></span><strong>27 / 128</strong></div>
<figcaption>每四句一段时，最长只有 66 个字符，全部成功送入模型，但 32 段都未能整段答对。每八句一段时，16 段全部超长，最后一行另外加入硬性切割。</figcaption>
</figure>

有一句以“**社工**”结尾，下一句以“**风纪队长**”开头。阅读器把“**社工风纪**”当成了一个消息来源。如果只看平均 F1，我永远不会知道自己发明了一个新职位。

标记方法还有一个更基本的限制。两个时间紧接出现，即使模型把每个字都标成“时间”，解码器仍会把它们合并。因为目前没有“另一个时间开始”的标记。除了保留分界，我们还要记得哪个时间属于哪件事。每 80 字直接切一刀，甚至会把“**大围**”这个地名从中斩开。

放回原本标点，逐句送入是 41/128。只按句末标点切开，总分相同。连逗号也切开，就降至 37/128。有些同场景、保留标点的句子，放在一起反而答得更好。这是固定第 42 号种子存档后再做的测试，重用了合成例句，没有模拟真实对话中的犹豫、识别错误和话题转换。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="speech"><time datetime="2026-12-14">12 月 14 日</time><span>句首多了几个英文字母</span></h2>

本地的粤语 Whisper small 解码器经常在句首多打几个英文字母。初步检查后，我们固定模型和输出格式，只改一个解码选项。在另外挑选的 112 段 [WSYue-ASR-eval](https://huggingface.co/datasets/ASLP-lab/WSYue-ASR-eval) 录音中，关闭时间戳预测后，多出英文字母的个案由 107 减至零，字错率由 41.69% 降至 15.00%。但整段完全正确的只有 13 段。这批刻意多选“唔好”“未”等字符串，无法代表一般语音识别表现。

<h2 id="corpus"><time datetime="2026-12-13">12 月 13 日</time><span>两栏字幕，原来一样</span></h2>

我以为“粤语”和“繁体中文”两栏，能让模型学到同一段手语的两种说法。逐段数过，6,153 段连续手语训练片中，撇除标点和字形等差异，只有 **3 段**有不同写法。有个导入程序直接把整栏抄了过去。

<details class="od-notes" id="paired-data">
<summary>有多少段手语真的配了两种说法？</summary>

数据里有两栏文字。对于同一段动作，加载程序可以随机选繁体中文栏，也可以选粤语栏。乍听之下，这是个很便宜的办法，能让模型学习正式公告和家中口语的差异。前提是两栏真的有不同写法。

<figure id="caption-counts" class="od-chart od-board">
<h4>同一段动作，有两种文字吗？</h4>
<span class="od-unit">第三阶段连续句子记录 · 每条以 6,153 段为分母</span>
<div class="od-row" data-series=""><span>连续句子</span><span class="od-rail" aria-hidden="true"><i style="--length:100.000%"></i></span><strong>6,153</strong></div>
<div class="od-row" data-series="a"><span>两栏都有文字</span><span class="od-rail" aria-hidden="true"><i style="--length:9.881%"></i></span><strong>608</strong></div>
<div class="od-row" data-series="b"><span>规范化后有差异</span><span class="od-rail" aria-hidden="true"><i style="--length:0.049%"></i></span><strong>3</strong></div>
<figcaption>统一字符和大小写，忽略标点及空格。只有三段不同。按比例绘制，最后一条在一般屏幕上不足一个像素。</figcaption>
</figure>

其中一个数据准备程序直接把繁体中文栏复制到第二栏。粤语本来就可以用繁体字写，两栏相同完全可能合理。我们缺的是**与同一段连续动作配对的另一种表达方式**。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="scoring"><time datetime="2026-12-12">12 月 12 日</time><span>我多计了 35 次命中</span></h2>

72 个词，每个词生成三次，再由电脑看动作猜是哪个词。我发现评分程序偷看了答案。它借用了正确示范的时长，甚至知道哪一帧看不见哪一只手指。

<figure id="score-bars" class="od-chart od-board">
<h4>同一批 216 段生成动作，五种评分方法</h4>
<span class="od-unit">首选命中次数，分母为 216 · 横轴 0 至 216 次</span>
<div class="od-row" data-series="a"><span>独立评分</span><span class="od-rail" aria-hidden="true"><i style="--length:13.426%"></i></span><strong>29 / 216</strong></div>
<div class="od-row" data-series=""><span>只提供正确时长</span><span class="od-rail" aria-hidden="true"><i style="--length:14.352%"></i></span><strong>31 / 216</strong></div>
<div class="od-row" data-series=""><span>只提供正确遮罩</span><span class="od-rail" aria-hidden="true"><i style="--length:27.778%"></i></span><strong>60 / 216</strong></div>
<div class="od-row" data-series="b"><span>时长和遮罩都有</span><span class="od-rail" aria-hidden="true"><i style="--length:29.630%"></i></span><strong>64 / 216</strong></div>
<div class="od-row" data-series=""><span>遮罩错移一个词</span><span class="od-rail" aria-hidden="true"><i style="--length:12.963%"></i></span><strong>28 / 216</strong></div>
<figcaption><b>输出不变，噪声不变。</b> 同时提供两个提示，多中 35 次，相差 16.2 个百分点。按词重抽样，探索性 95% 区间为 +9.3 至 +24.1 个百分点。数字只衡量这个词库内的检索。</figcaption>
</figure>

拿走两个提示，同样只准运算四次，原模型中 **47 次**，用来加速的 Shortcut 蒸馏版只中 **29 次**。我后来修正了训练程序的时间错配，还没重新训练。

<details class="od-notes" id="shortcut">
<summary>如果换上另一个词的遮罩呢？再看 Shortcut 蒸馏实验</summary>

我们有一组由三位手语者示范的 **72 个独立词**。每个词用同一段文字、不同随机噪声生成三次。程序把每段生成动作编码，再从参考动作中找出最接近的一个。每次只取首选，共 **216** 次。

我最在意最后一行。每段动作仍有一个真实的遮罩，只是改用下一个词的。成绩立即回到 28 次。真正有用的线索，在于那是**谁的**遮罩。

现在，生成动作按自己的时间线计算关节和表情。参考动作只用本身有观测的部分。两边各自在时间轴上重采样到 64 个位置。即使如此，评分的仍是另一个模型。哪一个潜向量最近，和聋人实际看懂哪个词，两者的关系还没有确立。

<h3 id="teacher-test">两个模型各算四次</h3>

为了减少生成步数，我训练了名叫 **Shortcut** 的学生模型，一共更新了 1,200 步。后来我们才认真试一个很直接的对照：原来的老师模型也只准算四次，会怎样？

<figure id="teacher" class="od-chart od-board">
<h4>各算四次，使用相同的字幕特征</h4>
<span class="od-unit">首选命中 · 无额外引导的 Euler 四步采样 · 刻度 0 至 216</span>
<div class="od-row" data-series="a"><span>第三阶段老师模型</span><span class="od-rail" aria-hidden="true"><i style="--length:21.759%"></i></span><strong>47 / 216</strong></div>
<div class="od-row" data-series="b"><span>Shortcut 学生模型</span><span class="od-rail" aria-hidden="true"><i style="--length:13.426%"></i></span><strong>29 / 216</strong></div>
<figcaption>每次前向运算处理一列样本。学生落后 8.33 个百分点，配对 95% 区间为 −15.28 至 −2.31。相同的运算次数，不保证手机上的延迟相同。</figcaption>
</figure>

其实还有另一个警示。我们把生成结果与正确动作之间的距离，除以它和错配动作之间的距离。比值接近 1，代表正确动作的优势很小。我们定下的阈值是低于 0.90。第三阶段最后一份存档，在 32 段训练监控测试录得 **0.9424**，另一项按参考时长计算的 96 段测试录得 **0.9140**。两项都未达标。

<h3 id="time-bug">时间是零，输入却已经走了八成。</h3>

我检查的蒸馏程序会改变送入模型的时间，却没有重建那个时刻对应的含噪声状态。假设一条路径由 0 通往 4，在时间 0.8，位置为 3.2。若一次跨完整段，起步时间只能是 0。旧程序却可能在位置 3.2，告诉模型现在是时间 0。没有观测到的坐标也可能把信息带进中间状态。

我已在本地修正训练程序。用速度函数 `4 + (x − 4t)` 做一项小型 CPU 测试，旧算法在这个例子的一致性损失是 0.64。按实际输入的时间重建状态后，损失回到零。我们也验证过，改动被遮去的目标值不会改变可见部分的结果。学生模型尚未重训。

旧训练没有保存完整的程序快照，无法断言这就是检索退步的原因，更不能说修正后一定能追回 18 题。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="planning"><time datetime="2026-12-11">12 月 11 日</time><span>先看模型怎样读句子</span></h2>

我把句子分析从动画程序拆出来。以后角色指错人，可以先查文字模型把谁当成了动作对象。

<details class="od-notes" id="bridge">
<summary>可以不用 4B 模型吗？</summary>

我想先有一个带得走的版本，所以从小型模型开始。把词表缩至 64,000 个词元后，mmBERT-small 剩下 **6,677 万个参数**。我们做了 Mac 本地阅读器，离线重播 1,088 个话轮。另一个衔接实验不加载 4B 模型也能产生动作，但在词库检索只中 **28/216**，较大模型的路线有 **47/216**。能跑完只是起点。

在 Mac 离线重播对话，能验证读取文字的程序在本地跑得通。要知道观众能否看懂动作，仍要在不透露答案的情况下请人看一次。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="generator"><time datetime="2026-12-10">12 月 10 日</time><span>第三阶段的动作模型</span></h2>

第三阶段用了 18,435 段训练片。[Qwen3-4B](https://huggingface.co/Qwen/Qwen3-4B) 读文字，约 3,100 万参数的 CFM DiT 生成动作，再由 MotionVAE 解码成关节旋转和表情。

<h3 id="training-hardware">GPU 时数、费用与训练数据</h3>

我先用家里的 **NVIDIA DGX Spark（GB10）** 训练 MotionVAE，再用同一批片训练 1C 动作生成器。这 7,061 段训练片来自 LC-HKSLT、ASL Citizen 和 How2Sign。

到 2A，我在 **RunPod** 租了一张 **[NVIDIA RTX PRO 6000 Blackwell Server Edition](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/)（96 GB）**，固定 MotionVAE 的权重，从头训练新的 CFM DiT。到第三阶段，训练集增至 **18,435 段香港手语视频，来自八个来源**。

<dl class="od-compute">
<div><dt>DGX Spark · 两个阶段</dt><dd><strong>18 小时 32 分</strong>额外租机费 US$0</dd></div>
<div><dt>RunPod · 五次租机</dt><dd><strong>13 小时 18 分</strong>租机合共约 US$62.37</dd></div>
</dl>

<div class="od-scroll od-runs" tabindex="0" role="region" aria-label="按先后排列的训练记录。时间以时、分、秒表示，费用以美元计。">
<table>
<thead><tr><th scope="col">阶段<small>步数 × 每批</small></th><th scope="col">来源数</th><th scope="col">训练片段</th><th scope="col">步数 × 每批样本</th><th scope="col">时:分:秒</th><th scope="col"><span>费用（美元）</span><small>美元</small></th></tr></thead>
<tbody aria-label="DGX Spark · GB10">
<tr><th scope="row">1C · VAE<small>30,000 × 32</small></th><td>3</td><td>7,061<small>3 个来源</small></td><td>30,000 × 32</td><td>1:18:14</td><td>0.00</td></tr>
<tr><th scope="row">1C · CFM<small>40,000 × 32</small></th><td>3</td><td>7,061<small>3 个来源</small></td><td>40,000 × 32</td><td>17:13:32</td><td>0.00</td></tr>
</tbody>
<tbody aria-label="RunPod · RTX PRO 6000">
<tr><th scope="row">2A<small>35,000 × 64</small></th><td>4</td><td>10,427<small>4 个来源</small></td><td>35,000 × 64</td><td>5:31:08</td><td>26.70</td></tr>
<tr><th scope="row">2B<small>15,000 × 64<br>6,500 × 256</small></th><td>6</td><td>14,001<small>6 个来源</small></td><td>15,000 × 64<br>6,500 × 256</td><td>4:48:03</td><td>21.09</td></tr>
<tr><th scope="row">P2 · 词汇<small>8,000 × 128</small></th><td>6</td><td>14,416<small>6 个来源</small></td><td>8,000 × 128</td><td>0:58:35</td><td>5.37</td></tr>
<tr><th scope="row">P1 · 姿势<small>5,000 × 128</small></th><td>6</td><td>14,416<small>6 个来源</small></td><td>5,000 × 128</td><td>0:30:49</td><td>2.67</td></tr>
<tr><th scope="row">3 · HKSL<small>10,000 × 128</small></th><td>8</td><td>18,435<small>8 个来源</small></td><td>10,000 × 128</td><td>1:28:57</td><td>6.54</td></tr>
</tbody>
</table>
</div>

时数按训练日志计算，包含中途验证和保存模型的时间。**US$62.37** 是根据五次租机前后的账户差额估算，已包括租机期间的配置、数据处理、评测和传文件。以第三阶段为例，整次租机约 **US$6.54**。按当时每小时 US$2.69 计算，其中 **1 小时 29 分钟**的训练约占 **US$3.99**。

这里只计以上七个阶段。Spark 的购机费和电费、另租机器处理视频的开销、早期试跑、Shortcut 蒸馏和粤语文字模型训练均另计。

<details class="od-notes" id="training-data">
<summary>每个阶段用了哪些数据集？</summary>

我按保存下来的数据文件，逐一清点每个阶段的训练片段。每一栏代表一组数据，同一段片可以在几个阶段重用。P2 和 P1 共用同一组数据，抽样比例不同。第三阶段已不再抽取两个美国手语数据集的片段。

<div class="od-scroll od-pools" tabindex="0" role="region" aria-label="各阶段按来源划分的训练片段数目">
<table>
<thead><tr><th scope="col">数据集</th><th scope="col">1C</th><th scope="col">2A</th><th scope="col">2B</th><th scope="col">P2/P1</th><th scope="col">3</th></tr></thead>
<tbody>
<tr><th scope="row">LC-HKSLT</th><td>3,928</td><td>3,928</td><td>3,928</td><td>3,928</td><td>8,502</td></tr>
<tr><th scope="row">ASL-Citizen</th><td>2,274</td><td>2,274</td><td>2,274</td><td>2,274</td><td>—</td></tr>
<tr><th scope="row">How2Sign</th><td>859</td><td>859</td><td>859</td><td>859</td><td>—</td></tr>
<tr><th scope="row">HKU-HKSLLEX</th><td>—</td><td>3,366</td><td>3,366</td><td>3,366</td><td>3,366</td></tr>
<tr><th scope="row">YouTube-SL-25 (hks)</th><td>—</td><td>—</td><td>3,536</td><td>3,536</td><td>3,536</td></tr>
<tr><th scope="row">CUHK-SLCO (words)</th><td>—</td><td>—</td><td>38</td><td>453</td><td>453</td></tr>
<tr><th scope="row">HKSD Daily</th><td>—</td><td>—</td><td>—</td><td>—</td><td>2,349</td></tr>
<tr><th scope="row">CUHK-SLCO (sentences)</th><td>—</td><td>—</td><td>—</td><td>—</td><td>108</td></tr>
<tr><th scope="row">Silence Daily</th><td>—</td><td>—</td><td>—</td><td>—</td><td>74</td></tr>
<tr><th scope="row">WeTV AngelHKSL</th><td>—</td><td>—</td><td>—</td><td>—</td><td>47</td></tr>
</tbody>
<tfoot>
<tr><th scope="row">训练</th><td>7,061</td><td>10,427</td><td>14,001</td><td>14,416</td><td>18,435</td></tr>
<tr><th scope="row">验证</th><td>857</td><td>1,023</td><td>1,386</td><td>1,453</td><td>1,800</td></tr>
<tr><th scope="row">测试</th><td>230</td><td>363</td><td>880</td><td>920</td><td>1,107</td></tr>
<tr><th scope="row">合计</th><td>8,148</td><td>11,813</td><td>16,267</td><td>16,789</td><td>21,342</td></tr>
</tfoot>
</table>
</div>

上表列出可供抽样的片段数目，训练时会重复抽取。2B 第一轮跑了 16,483 步，我从第 15,000 步接续训练。表中步数只列保留的部分，时数则包括舍弃的 1,483 步和中途重启。

[下载片段数目、训练时数与费用估算（JSON）](/images/opendeaf/training.json) · [查看各轮抽样比例](#sampling)

</details>

<details class="od-notes" id="train-cfm">
<summary>动作生成器怎样训练？Qwen3-4B 和 CFM DiT</summary>

我先把每段动作和配对字幕分开处理。Qwen3-4B 每个词元输出 2,560 个数值。MotionVAE 编码器则把参考动作压成每帧 112 个数值。**两个模型都固定权重**，生成器每次看到的动作坐标系统才会一致。

<h3 id="flow-matching">从噪声走到动作，中间那一步怎样学？</h3>

假设某个可见的动作坐标，起始噪声是 0，标准化后的目标是 4。取直线中点，我把 2、当前时间和字幕特征交给模型，要它预测沿这条路径的速度 4。换个时刻、换段动作，再试一次。

<div class="od-math">
<code>z(t) = (1 − t) z₀ + t z₁</code>
<code>v = z₁ − z₀</code>
<div id="flow-example" hidden>
<label for="flow-time">训练路径上的时间 <b>t = <span data-time>0.50</span></b></label>
<input type="range" min="0" max="1" step="0.05" value="0.5" id="flow-time" aria-describedby="flow-hint">
<div aria-hidden="true"><span>噪声 · 0</span><span>目标 · 4</span></div>
<div><span>位置 <b>z(t) = <span data-state>2.00</span></b></span><span>目标速度 <b>v = 4</b></span></div>
<small id="flow-hint">试把时间拉到 0.80，位置就会到 3.20。<a href="#time-bug">这跟 Shortcut 的错误有什么关系？</a></small>
</div>
<small>可见坐标上，z₀ 是噪声，z₁ 是动作编码。训练时计算速度的平方误差。看不见的坐标保留 z₀，不计入流匹配损失。</small>
</div>

这就是条件流匹配（CFM）。我们的 DiT 有八层 Transformer，宽度 384，合共 **31,258,226 个参数**。推理时手上只有字幕和新抽的噪声，没有参考片段。数值求解器逐步跟着预测速度走，再交给固定了权重的解码器，还原成关节旋转和表情。

训练期间另计姿势几何、时长误差和字幕错配损失。部分批次会提供目标动作中的局部姿势，并关掉错配项。第三阶段抽中这类批次的概率为 0.55。独立检索测试中，生成器没有参考姿势可用。

之后我另行蒸馏 Shortcut，更新了 1,200 步。[两个模型都只准走四步，结果如何？](#shortcut)

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="caption-pool">
<summary>18,435 段训练片的来源和抽样方法</summary>

后期集中香港手语的阶段，我在 141 个已整理的数据文件中数到 21,342 个不同片段编号。当中**训练 18,435 段、验证 1,800 段、测试 1,107 段**。总数与当时的字幕缓存吻合。今天仍可重建数据清单，但无法逐一证实当时每一步抽中了哪一段。

<div class="od-scroll" tabindex="0" role="region" aria-label="各来源的训练片段数目">

| 整理后的来源 | 训练段数 | 粤语栏有文字 |
| --- | ---: | ---: |
| LC-HKSLT | 8,502 | 0 |
| [YouTube-SL-25](https://arxiv.org/abs/2407.11144) · hks | 3,536 | 48 |
| [HKU-HKSLLEX](https://github.com/ldlhku/HKU-HKSLLEX) | 3,366 | 3,011 |
| HKSD Daily | 2,349 | 416 |
| CUHK-SLCO · 单词 | 453 | 453 |
| CUHK-SLCO · 句子 | 108 | 104 |
| Silence Daily | 74 | 1 |
| WeTV AngelHKSL | 47 | 0 |
| **总计** | **18,435** | **4,033** |

</div>

4,033 段有填粤语栏，其中 374 段规范化后两栏有别。**371 段是独立词**。训练日志有 1,280,000 次抽样，一段片可以抽很多次。我们没有收集一百多万段对话。

八组数据都按研究用途管理。表内的 SLCO 是现有数据中的来源标签。我向香港中文大学查询的词典授权是另一件事，仍在申请。列出机构名称或曾经作研究训练，均不代表对方认可这个计划，或准许公开模型。

<h3 id="sampling">六段训练的抽样比例</h3>

2A 阶段跑了 35,000 步。到 2B，我从第 15,000 步的存档接续，把每批例子由 **64 个增至 256 个**，再跑 6,500 步。这六段训练沿用同一个 1C 版 MotionVAE，权重一直固定。

以下是日志内的抽样百分比，已四舍五入。2B 首段只计至后来接续使用的第 15,000 步。

<div class="od-scroll od-wide" tabindex="0" role="region" aria-label="各阶段的抽样百分比">

| 阶段 | 词汇 | 日常 | 广播 | 多语辅助 |
| --- | ---: | ---: | ---: | ---: |
| 2A | 49.7 | 5.0 | 24.6 | 20.8 |
| 2B · 1 | 34.2 | 26.1 | 15.0 | 24.7 |
| 2B · 2 | 25.0 | 43.6 | 13.2 | 18.2 |
| P2 | 78.3 | 11.8 | 4.9 | 5.0 |
| P1 | 55.0 | 25.0 | 10.1 | 10.0 |
| 3 | 34.3 | 42.1 | 23.6 | 0.0 |

</div>

较早的多语训练仍会影响第三阶段继承的权重。部分视频以来源代码代替真实手语者编号，姿势预处理也有差异。不能假设所有组别都做到手语者互斥，或已统一修正手臂几何。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="phone-log"><time datetime="2026-12-09">12 月 9 日</time><span>我在手机打了“食飯”</span></h2>

虚拟人一举手，半只手掌就出了画面。另一次，字幕变成了“食飯屋企屋企”。

<figure id="phone-tests">
<div class="od-grid" style="--cols:3">
<a class="od-photo" href="/images/opendeaf/supper.webp"><span class="od-label">食飯</span><img src="/images/opendeaf/supper-read.webp" alt="手机上显示“食飯”。虚拟人抬起左臂，手掌在画面顶部被截去。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/meal.webp"><span class="od-label">屋企屋企</span><img src="/images/opendeaf/meal-read.webp" alt="虚拟人两只手指向自己，字幕写着“食飯屋企屋企”，进度是 0.8／0.9 秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/water.webp"><span class="od-label">飲水</span><img src="/images/opendeaf/water-read.webp" alt="手机显示“飲水”和 4.6 秒的进度条，一只手在胸前。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
</figure>

<details class="od-notes" id="outtake-notes">
<summary>画面外的双手，还有一句长达 11.8 秒的字幕</summary>

<figure id="outtakes">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/fallback.webp"><span class="od-label">12 月 8 日 23:10</span><img src="/images/opendeaf/fallback-read.webp" alt="早期的圆形角色再次出现，举起双手，进度条显示零秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/speechless.webp"><span class="od-label">12 月 9 日 18:09</span><img src="/images/opendeaf/speechless-read.webp" alt="字幕叫角色举起双手，画面底部的字幕后面只露出头顶。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
<figcaption>左图是圆形角色重现。右图叫他举高双手，过了 2.8 秒，字幕后方只见他的头顶。截图只记录现象，这两张都没有留下足以追查成因的记录。</figcaption>
</figure>

“飲水”的进度条有 4.6 秒。到 12 月 10 日，一整句话播了 11.8 秒。当时我很高兴角色终于能动得久一点，但看的人能不能跟上，还没测过。

<figure id="long-clip">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/long.webp"><span class="od-label">12 月 10 日 · 11.8 秒</span><img src="/images/opendeaf/long-read.webp" alt="画面停在第 11.8 秒，两行字幕说我们会继续改善长句手语。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="vae-training"><time datetime="2026-12-08">12 月 8 日</time><span>手部误差 8.58 毫米</span></h2>

12 月 8 日凌晨 1 时 39 分，六分支 MotionVAE 写下第 **30,000** 步的存档。验证记录上，身体关节误差 **4.93 毫米**，手部 **8.58 毫米**，接触判定 F1 为 **0.617**。这几个数字漂亮到让我想回头看一次测量程序。

量身体时，程序扣掉髋部的位置。量每只手时，则扣掉**那只手的手腕位置**。这代表手形即使重建得很漂亮，整只手也可以放错地方。

<figure id="curve">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/curve.webp"><span class="od-label">12 月 8 日 · 验证记录</span><img src="/images/opendeaf/curve-read.webp" alt="原来的训练曲线，身体和手部误差逐步下降，接触判定 F1 波动较大。" width="3613" height="1302" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>当日的训练图。</b> 距离按可见、经估算的关节计算。穿模抽查录得零，只代表指定检查点的结果，无法排除所有网格相交。</figcaption>
</figure>

<details class="od-notes" id="train-vae">
<summary>MotionVAE 怎样训练？每帧由 385 个数值压到 112 个</summary>

编码器读入从视频估算的姿势。解码器只能看压缩后的表示，任务是把同一段动作还原。我们保留每帧的时间位置，所以三秒钟、每秒 30 帧的动作，压缩后还有 90 帧。

根节点有三个坐标，55 根骨骼各用六个数值表示旋转，另有 52 个表情权重，合共 385 个输入。每帧仍然保留一个潜向量。六个分支各有可见度遮罩，避免把没有量到的姿势当成静止。

<div class="od-scroll" tabindex="0" role="region" aria-label="MotionVAE 各分支的维度">

| 分支 | 输入 | 潜向量 |
| --- | ---: | ---: |
| 身体和根节点 | 135 | 32 |
| 左手指 | 90 | 32 |
| 右手指 | 90 | 32 |
| 面部和下颌 | 49 | 12 |
| 视线 | 20 | 3 |
| 舌头 | 1 | 1 |
| **总计** | **385** | **112** |

</div>

每个分支有四层编码器、四层解码器，模型合共 9,695,577 个参数。第一块有三帧，之后每块六帧，注意力窗口为 64 帧。单目面部采集器没有提供伸舌标记。Blender 能控制舌头，只能证明角色有这个功能。解码后的伸舌数值还没有经过语言学验证。

我们把重建的关节位置、旋转和表情逐项跟观测值比较，另外检查接触和穿模，并以 KL 散度约束潜在分布。手指方向可以很接近，指尖却碰不到脸颊。[看固定镜头的对照图。](#view-side)

<h3 id="codec-pool">三万步用了哪些动作？</h3>

1C 阶段的数据池有 **8,148** 段。训练用 **7,061** 段，验证 857 段，测试留出 230 段。训练部分有 3,928 段来自 [LC-HKSLT](https://huggingface.co/datasets/fletcherjiang/LC-HKSLT)，2,274 段来自 [ASL Citizen](https://www.microsoft.com/en-us/research/project/asl-citizen/)，859 段来自 [How2Sign](https://how2sign.github.io/)。后两者属美国手语。不同语言的肩臂动作可以帮助训练编解码器，但不能拿美国手语词条为香港手语用词作准。

我们从视频估算三维骨架。镜头可能看漏一只手指，把左右手认反，或者判错深度。即使重建完全准确，这些估算误差也会原封不动留下来。

<figure id="fingers-11k">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/digits.webp"><span class="od-label">1C · 右手 · 约 11,000 步的测试</span><img src="/images/opendeaf/digits-read.webp" alt="三排右手骨架，以手掌对齐，用五种颜色标出手指。" width="2475" height="1380" loading="lazy" decoding="async"></a>
</div>
<figcaption>保留下来的手指诊断图。对齐掌心容易看清手指相对动作，同时会丢掉手掌所在位置。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="long-sequence">
<summary>长句的手臂失控后，怎样改训练？</summary>

我第一次试长句，约一秒半就播完，连自己也追不上。我们找到了 64 个词元的输入上限，还有一个未能按句长调节的时长预测器。于是开始试按分句安排播放节奏。

这又暴露了另一个问题。给生成器多一点时间，手臂反而可能慢慢失控。可以看看第一组右下角的骨架。

<figure id="drift">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/collapse.webp"><span class="od-label">12 月 8 日 00:35 · 1B v2.1 第 25,000 步</span><img src="/images/opendeaf/collapse-read.webp" alt="早期长句测试，下排手臂逐渐扭成不合理的姿势。" width="1950" height="832" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/stabilized.webp"><span class="od-label">12 月 8 日 19:52 · 1C 第 40,000 步</span><img src="/images/opendeaf/stabilized-read.webp" alt="后期两排骨架中，双手留在上半身附近。" width="1950" height="832" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>当日长句测试的连续截图。</b> 上排是香港手语任务，下排是美国手语任务，各自按播放时间采样。末段动作相近，也可能表示动得太少。</figcaption>
</figure>

到了 1C 阶段，我们让各段动作带有不同程度的噪声，让网络练习接续不完美的前文。同时也换了手部模型、遮罩和数据处理方式。下列三次测量显示问题缩小了，无法单独归功于其中一项改动。

<figure id="speed" class="od-chart od-board">
<h4>手腕到底移动得有多快？</h4>
<span class="od-unit">长句测试中，整段平均腕速最高的一段 · 米／秒 · 刻度 0 至 14</span>
<div class="od-row" data-series="b"><span>1B v2.1 · 25,000</span><span class="od-rail" aria-hidden="true"><i style="--length:95.893%"></i></span><strong>13.425</strong></div>
<div class="od-row" data-series=""><span>1C · 15,870</span><span class="od-rail" aria-hidden="true"><i style="--length:2.971%"></i></span><strong>0.416</strong></div>
<div class="od-row" data-series="a"><span>1C · 40,000</span><span class="od-rail" aria-hidden="true"><i style="--length:4.357%"></i></span><strong>0.610</strong></div>
<figcaption>每段先算两手腕的平均速度，再取各段之中最高的平均值。早期报告用的是中途读数，最后一行才是完成训练后的结果。这项检查能找出失控动作，无法判断用词是否正确。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="rig"><time datetime="2026-12-07">12 月 7 日</time><span>给角色加一个下颌关节</span></h2>

初版角色的下排牙齿跟着头骨走。我用 [Blender MCP](https://github.com/ahujasid/mcp-for-blender) 试做第二版，加了独立下颌关节，全身共有 55 根骨骼、52 个表情控制项。头发剪短，方便看清眉毛。

<figure id="rig-surfaces">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/design.webp"><span class="od-label">面部</span><img src="/images/opendeaf/design-read.webp" alt="第二代角色的斜侧面，短发、深色纯色上衣。" width="1300" height="1150" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/mesh-face.webp"><span class="od-label">面部网格</span><img src="/images/opendeaf/mesh-face-read.webp" alt="同一角色眼、口、下颌和颈部的三角形网格。" width="1300" height="1150" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/arm.webp"><span class="od-label">左手</span><img src="/images/opendeaf/arm-read.webp" alt="左手平伸的静止绑定姿势特写。" width="1280" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/mesh-hand.webp"><span class="od-label">左手网格</span><img src="/images/opendeaf/mesh-hand-read.webp" alt="同一只手每个指关节周围的网格。" width="1280" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>用当日的角色文件，在 12 月 15 日重新渲染。</figcaption>
</figure>

<details class="od-notes" id="rig-build">
<summary>Blender 第二代角色的 55 根骨骼和 52 个表情控制项</summary>

初代人形角色映射了 54 根骨骼。我们需要第 55 根，缺的偏偏是下颌。牙齿跟头骨绑在一起，“鼓起脸颊”和“左边抿嘴”两个控制项，竟然用同一种方式移动同一批顶点。

12 月 7 日，我们做了 **OpenDeaf Rig v2**。我们用 [Blender MCP](https://github.com/ahujasid/mcp-for-blender) 探索设计。能够重现的制作过程记录在 Python 脚本里，由 Blender 5.2 建立骨架和导出模型。制作清单记录了 119 项 CC0 素材，包括 MakeHuman 资产。头发剪短，衣服用纯色，好让人看清眉毛，以及胸前每一只手指。

导出的角色有 55 根人形骨骼、52 个面部控制项，下颌有独立关节，舌头也可独立控制。左右手解码器各有 22 个自由度。第一个想仔细检查的地方很小，就是拇指与食指的指腹。

在预先设定的捏合姿势，几何检查量到两只手各自的指腹间距约 **0.16 毫米**。这个数字只描述该网格在指定姿势下的间距。如果两个手语词只差在有没有接触，观众能否一眼分辨，仍要请人实际看。

<figure id="studio-archive">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/blender.webp"><span class="od-label">12 月 8 日 · 当时的测试拼图</span><img src="/images/opendeaf/blender-read.webp" alt="上排是旧角色的骨架转换、重建和生成。下排依次是第二代角色、面部、下颌、指腹捏合，右下方是旧版手机画面。" width="2970" height="1408" loading="lazy" decoding="async"></a>
</div>
<figcaption>看下排 f 至 i 图，Blender 里的下颌可以张开，拇指也能碰到食指。图中 CC0/MIT 是当时骨架项目的标记。本文没有发布权重。右下角 j 图仍是上一代角色。247 毫秒来自有服务器参与的测试，手机本地生成的速度还没量过。</figcaption>
</figure>

<figure id="full-rig">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/full.webp"><span class="od-label">第二代 · 全身静止姿势</span><img src="/images/opendeaf/full-read.webp" alt="第二代虚拟人正面全身 T 字姿势，深蓝上衣、牛仔裤和鞋。" width="1240" height="1152" loading="lazy" decoding="async"></a>
</div>
<figcaption>使用当时的导出文件重新渲染。VRM 文件为 3,829,132 字节。文件变小了，手机实时表现还要另外测量。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="rotations">
<summary>让静止关节动起来的两行程序</summary>

在训练**之前**，我们会把估算所得的 3D 动作平滑化。若连续两帧的姿势完全相同，相对旋转应该是零。当时的程序，却可以把原地不动的关节变成两倍角度。

第一行已经算出 Rᵀ。旧写法的 `ji` 把它再转置一次。两帧同为 R，算出来便是 R²，原本要求的则是 RᵀR。两帧同为 30°，竟会读成变了 60°。

```python
rots_t = np.swapaxes(dense_rots, -1, -2)
# Before
rel = np.einsum("tbji,tbjk->tbik", rots_t, dense_rots[nb])
# After
rel = np.matmul(rots_t, dense_rots[nb])
```

12 月 7 日 10:11 修正，重新处理动作数据。8,500 段估算结果中，8,148 段通过下一版数据检查。训练程序可以非常认真地学会我们预先犯下的错。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="wrists"><time datetime="2026-12-06">12 月 6 日</time><span>手指向旁边弯</span></h2>

我们用 OD3M 格式把动作传到 iOS 应用。我把同一帧交给 RealityKit 播两次。两套骨架的手指在静止时朝向不同，直接套用角度，手指就会向旁边弯。按每根骨骼的原始方向换算，手指就弯对了。

<figure id="retarget">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/before.webp"><span class="od-label">修正前</span><img src="/images/opendeaf/before-read.webp" alt="双手在肩旁，手指向两边歪折、互相交叠。" width="640" height="640" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/after.webp"><span class="od-label">同一帧，修正后</span><img src="/images/opendeaf/after-read.webp" alt="同一对举起的手，经静止骨架坐标转换后重画。" width="640" height="640" loading="lazy" decoding="async"></a>
</div>
</figure>

<details class="od-notes" id="pilot">
<summary>重播、重建、生成有什么不同？四张先导实验原图</summary>

当晚七时四十八分，我存了四张图。它们看来那么相似，如果我拿第一对图来介绍第二对的能力，恐怕很容易令人信服。这样做会完全搞错实验。

第一对图中，模型已经看过整个动作。我们从留出的片段估算出一串姿势，交给变分自编码器 **MotionVAE**。它要把每一帧压缩成较短的一串数值，再把动作还原。以下是第 30 帧。

<figure id="pilot-vae">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/original-30.webp"><span class="od-label">输入 · 第 30 帧</span><img src="/images/opendeaf/original-30-read.webp" alt="早期角色呈现参考姿势，双手在胸前交叠。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/recovered-30.webp"><span class="od-label">MotionVAE · 第 30 帧</span><img src="/images/opendeaf/recovered-30-read.webp" alt="经 6,000 步训练的先导模型重建同一姿势，双手位置略有改动。" width="512" height="512" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>早期四分支 MotionVAE。</b> 两张都是虚拟人画面。左图呈现估算所得的姿势，估算本身也会有误差。原来的镜头截去了额头。</figcaption>
</figure>

第二对图来自另一个模型。起点是一段文字和随机噪声。Transformer 学习每一步应往哪个方向走，逐渐把噪声变成压缩后的姿势序列。我们用**条件流匹配**（CFM）来训练它。**DiT** 指所用的 Transformer 架构。最后由训练好的 VAE 解码器把结果转成关节和表情。

<figure id="pilot-cfm">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/flow-20.webp"><span class="od-label">生成 · 第 20 帧</span><img src="/images/opendeaf/flow-20-read.webp" alt="早期 CFM 生成的第 20 帧，双手在胸前分开。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/flow-60.webp"><span class="od-label">生成 · 第 60 帧</span><img src="/images/opendeaf/flow-60-read.webp" alt="同一段生成动作的第 60 帧，其中一边手掌横过胸前。" width="512" height="512" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>早期 CFM，同一段生成动作的两个时刻。</b> 这是 12 月 6 日的先导实验。单看静止画面，无法确定观众能否看懂原意。</figcaption>
</figure>

程序还有第三种做法。有经过复核的录像，或者预先设计好的姿势，就可以直接播放。示范时应当让观众知道正在用哪一条路。一次漂亮的重播，很难预告输入下一句会怎样。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="finger-tests">
<summary>第一版 iOS 画面和手指实验室</summary>

12 月 6 日，我在 iOS 模拟器试跑 SwiftUI 应用。家里的 DGX Spark 负责运算，通过本地服务流式传输动作。最初的角色像几件桌上玩具拼在一起。到十一时多，他有了头发、衬衫和手指。画面下面仍是同一句“屋企食飯”。

<figure id="phone">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/ios-starter.webp"><span class="od-label">07:35</span><img src="/images/opendeaf/ios-starter-read.webp" alt="深色 iOS 模拟器内，绿色简化人偶下方显示“屋企食飯”。" width="1206" height="2622" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/ios-human.webp"><span class="od-label">11:09</span><img src="/images/opendeaf/ios-human-read.webp" alt="同一句字幕配上初代人形角色，画面有播放、重播和速度键。" width="1206" height="2622" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>同一句字幕，两个版本。</b> 旧界面显示的是单次测试时间，神经网络运算在手机以外进行。早期人形角色改自 UCF／Google VALID，<a href="#credits">出处见文末</a>。</figcaption>
</figure>

于是程序里多了一间小小的手指实验室。“食指中间那一节弯曲 100 度”比“正确地打出吃饭”容易调试得多。至少我知道其余哪些关节应该保持不动。

<figure id="controls">
<div class="od-grid" style="--cols:3">
<a class="od-photo" href="/images/opendeaf/open.webp"><span class="od-label">张开</span><img src="/images/opendeaf/open-read.webp" alt="双手打开，检查掌心。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/bend.webp"><span class="od-label">食指 100°</span><img src="/images/opendeaf/bend-read.webp" alt="命令食指的近端指间关节弯曲 100 度。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/pinch.webp"><span class="od-label">捏合</span><img src="/images/opendeaf/pinch-read.webp" alt="双手拇指和食指相对，测试捏合。" width="640" height="640" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>三个手动设定的测试姿势。</b> 100° 是输入指令，实际显示的角度要另行测量。</figcaption>
</figure>

<figure id="finger-traces">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/joints.webp"><span class="od-label">12 月 6 日 16:43</span><img src="/images/opendeaf/joints.webp" alt="两排不同视角的彩色手部关节轨迹。" width="1500" height="600" loading="lazy" decoding="async"></a>
</div>
<figcaption>把关节画成彩色线条，比单看有光影的皮肤容易找出侧向弯曲。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<h2 id="first-day"><time datetime="2026-12-05">12 月 5 日</time><span>第一顿饭</span></h2>

我打了“we eat dinner at home”。当时找不到配对的手语录像，右边的播放区一片空白。整个示范就只有左边那格黄色字幕。

<figure id="dinner">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/chat.webp"><img src="/images/opendeaf/chat-read.webp" alt="Family Chat 把“we eat dinner at home”显示为字幕，旁边提示没有相符的录像片段。" width="1494" height="1082" loading="lazy" decoding="async"></a>
</div>
</figure>

初版网页有一个意外的优点。找不到对应的录像，播放栏便会留空。我知道程序在哪里失败。换成 3D 角色后，即使系统早已不知道下一句怎样表达，角色还是可以继续动。

我在香港做 OpenDeaf，希望家中用香港手语的人回复时，可以先看看程序怎样理解，自己决定何时让手机读出。目标是免费、离线、双向沟通。这三段示范用的是 Spark，模型权重尚未公开。

<details class="od-notes" id="next">
<summary>下一步想和聋人手语使用者一起测试什么？</summary>

我想让同一个粤语模型服务三种场合。每一种，都要有自己的验收方法。

**在家里**，先征得同意，试少量来回对话。换一个人回家，说到一半改时间，让家人决定是否在设备上保存惯用手势。轮到使用手语的人回复时，先把程序理解的内容交给本人，可以修改、重播，确认才读出。

**公共服务**，先做经人工复核的预录公告。“预约改到星期五”和“星期五的预约取消了”，两段动画都可以很流畅。看的人要能够分清是哪一件事。实际服务应保留原文，只在参与者同意的理解测试中暂时遮去字幕。

**新闻**，先跟传译员离线研究更正数字、交代消息来源和转换话题的时刻。逐项记下语音何时提供足够信息，手语又何时把意思交代清楚。测试时预留整集未见过的新闻，条件许可也预留未在训练中出现的传译员。有了这些证据，才谈直播。

下一轮我想先训练文字模型。保留 3.07 亿参数的编码器，让标记器可以明确标出新词段的起点，再把每项事实连到所属事件。用另一批经独立标注的说话，跟现有模型直接比较，三个场景分开报告。三万段转写先留着，等我们对“一个例子”应该包含什么有共识才继续。

<figure id="last-frame">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/cover.webp"><span class="od-label">12 月 15 日 · MotionVAE 重建</span><img src="/images/opendeaf/cover-read.webp" alt="合成动作重建后的正面全景。角色低头，两手举起，左右手形不同。" width="1920" height="1080" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>回到第 30 帧。</b> 这是前面那组合成测试的重建结果。将来，我想在这样的画面下，放一道真正有意思的问题。</figcaption>
</figure>

动作方面，我希望取得授权，先从 50 至 100 个现有词条开始，选一些只差手形、掌向、位置、动作或双手配合的词对。原片和虚拟人分开看，不显示答案。请以香港手语沟通的聋人说说看到了什么，允许回答“看不清楚”，记下哪两个词最容易混淆。单词只是起点。句子还牵涉语法、空间、表情和节奏。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="build-log">
<summary>训练存档和开发时间线 · 12 月 15 日至 5 日，香港时间</summary>

<p class="od-note">香港时间（UTC+8），精确至分钟。程序用提交时间，画面用存入记录的时间，可能跟手机时钟略有不同。测试报告的时间也可能比保存图片早一分钟。训练取模型存档的时间戳，报告取写文件时间，两者都无法精确指出显卡何时停机。每轮训练各自计步。</p>

<ol class="od-log">
<li><time datetime="2026-12-15">12 月 15 日<small>19:02–19:10</small></time><span><b>回到晚饭那句。</b>19:02 保存前七句的结果。19:10 加测六个变体，核对训练数据中时间标记的次序。全程没有改动模型。</span></li>
<li><time datetime="2026-12-15">12 月 15 日<small>17:31–18:24</small></time><span><b>本文的对照实验。</b>事实抽取报告 17:31，标点对照 17:34，重新以 Blender 渲染 18:14 至 18:16，新闻动作预测报告 18:17，连句测试报告 18:24。</span></li>
<li><time datetime="2026-12-15">12 月 15 日<small>03:59–15:55</small></time><span><b>固定标注名单。</b>5,000 步的 base 编码器文件时间是 03:59，迁移测试报告 05:11，三万段清单 11:06，试标草稿报告 14:39，盲测预测封存报告 15:55。</span></li>
<li><time datetime="2026-12-14">12 月 14 日<small>01:55–21:40</small></time><span><b>重整粤语语料。</b>01:55 写出第一版语料报告，13:55 保存 Whisper 测试，21:40 保存香港文字清单。</span></li>
<li><time datetime="2026-12-13">12 月 13 日<small>01:57–23:48</small></time><span><b>试小型文字模型。</b>01:57 提交首批轻量模型衔接结果，20:15 提交第三阶段数据盘点，23:48 保存 Mac 离线重播报告。</span></li>
<li><time datetime="2026-12-12">12 月 12 日<small>17:34–23:33</small></time><span><b>重算成绩。</b>17:34 提交训练履历。21:25 和 23:33 分别提交评分检查和相同运算次数的比较（<code>2d7bf35</code>、<code>f2c8b64</code>）。</span></li>
<li><time datetime="2026-12-11">12 月 11 日<small>15:29–15:39</small></time><span><b>抽出句子规划。</b>提交 Qwen3 规划适配器，以及第一份保留集与动作测试（<code>273ca24</code>、<code>82b86be</code>）。有了这一步，未渲染也能先检查句意。</span></li>
<li><time datetime="2026-12-10">12 月 10 日<small>07:24–13:39</small></time><span><b>老师与学生。</b>第三阶段于 07:24 存下第 10,000 步，Shortcut 学生模型于 13:39 存下第 1,200 步。相关蒸馏程序迟三分钟才提交，不能只靠提交时间推算训练时间。</span></li>
<li><time datetime="2026-12-09">12 月 9 日<small>09:58–19:32</small></time><span><b>四轮训练。</b>2B 加入日常手语。10:12 日志去到第 16,483 步，我们选回 09:58 的第 15,000 步续训，12:25 再存下 6,500 步。先做词汇 P2（16:47，8,000 步），再做姿势锚点 P1（19:32，5,000 步）。</span></li>
<li><time datetime="2026-12-08">12 月 8 日<small>01:39–22:25</small></time><span><b>冻结动作编解码器。</b>1C 的 VAE 于 01:39 完成 30,000 步，CFM 在 18:52 存下第 40,000 步。2A 用 11,813 段素材重新训练生成器，包括 3,665 段 HKU-HKSLLEX。计划是 60,000 步，实际在 22:25 存下第 35,000 步。</span></li>
<li><time datetime="2026-12-07">12 月 7 日<small>08:23–23:43</small></time><span><b>重来。</b>1B 的 VAE 和 CFM 于 08:23、09:40 存档。10:11 修正旋转平滑（<code>2f97f92</code>），18:36 提交第二代骨架检查（<code>331de03</code>）。重做的 1B v2.1 在 22:22 和 23:43 存档。两轮各有 20,000 步 VAE 和 25,000 步 CFM。</span></li>
<li><time datetime="2026-12-06">12 月 6 日<small>07:35–19:48</small></time><span><b>手机与初试。</b>07:35 有模拟器画面。16:16 提交每秒 30 帧、55 根骨骼的新路线。第一轮 VAE 和 CFM 各跑 6,000 步，分别于 19:34 和 19:45 存档，19:48 有四张测试图。</span></li>
<li><time datetime="2026-12-05">12 月 5 日<small>11:52–17:35</small></time><span><b>家庭对话。</b>11:52 首次提交（<code>657a1a2</code>），12:58 改名 OpenDeaf。17:35 留下黄色晚饭字幕。首个原型采用每秒 24 帧的姿势格式。</span></li>
</ol>

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<p class="od-note" id="credits"><a href="/images/opendeaf/evidence.json">实验记录 · JSON</a>。内含 15 个动作模型存档的时间及 SHA-256 摘要、训练数量、评估表、61 帧测量值、<a href="/images/opendeaf/dinner.json">十三句晚饭试例</a>的文件摘要和图片索引。当中 11 个权重文件已重新核对，另外四个沿用上次审核的摘要。读者可以查算数字、辨认版本。文件不含训练素材，也不足以重跑非公开模型。</p>

<details class="od-notes" id="check-results">
<summary>用 Python 核对三个结果</summary>

将上面两份文件以 `evidence.json` 和 `dinner.json` 的文件名放在同一个文件夹，用 Python 3 在该处执行以下程序。它先按实验记录里的摘要核对晚饭文件，再打印出例句数量（13）、多计的命中次数（35），以及两只手在第 30 帧和整段 61 帧的平均误差，单位是毫米。

```python
import hashlib, json
from pathlib import Path
from statistics import mean

record = json.loads(Path("evidence.json").read_bytes())
raw = Path("dinner.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == record["language"]["dinner"]["sha256"]
print(len(json.loads(raw)["samples"]))

motion = record["motion"]
scores = motion["word_gallery"]["shortcut_scoring"]
print(scores["resized_matched"]["top1"] - scores["native_all"]["top1"])

frames = motion["synthetic_1c_exercise"]
for hand in ("left", "right"):
    errors = frames[hand + "_wrist_relative_20_mm"]
    print(hand, round(errors[30], 2), round(mean(errors), 2))
```

预期依次看到 `13`、`35`、`left 39.81 21.37` 和 `right 18.91 24.17`。这段程序可以核对计算，观众是否看懂仍要另外测试。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>

<details class="od-notes" id="sources">
<summary>数据来源、两代虚拟人和 40 张图片</summary>

24 张旧图包括程序画面、骨架测试、训练曲线和连续动作图。放大后是移除文件元数据的无损 WebP 版本。其余 16 张是 12 月 15 日从第二代角色的导出文件，用 Blender 命令行重新渲染。双手练习是我设计的。截图展示测试句，文中没有任何私人对话的画面。

片头三段示范和早期手机画面的角色 `Asian_M_1_Casual` 来自中佛罗里达大学和 Google 的 [VALID](https://github.com/google/valid-avatar-library)。原角色由 Tiffany D. Do 建模，详见 [Do 等人 2023 年的论文](https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1248915/full)。原始库的 [MIT 许可证](https://github.com/google/valid-avatar-library/blob/main/LICENSE) 标示 © 2022 Tiffany Do。[TLTMedia](https://github.com/TLTMedia/valid-vrm-avatars) 提供 VRM 格式转换及 ARKit 表情形变，其发布页列明 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。我们缩小贴图、移除未用的形变目标，并为角色摆姿势。12 月 6 至 10 日的 iOS 截图中，人形角色仍是这一版。12 月 15 日重做的对照图才用第二代骨架。VRM 内嵌条款与源代码库的说明有差异，所以这里只展示历史静态画面，不提供模型文件。

第二代角色的制作素材采用 CC0，包括 MakeHuman 素材。文字实验使用上文链接的语料，包括 K. K. Luke 及 May L. Y. Wong 的 HKCanCor（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。粤语语料各自有使用条款，个别来源的研究授权不涵盖整个数据集。

<p class="od-return"><a href="#stack">↑ 回到模型流程图</a></p>
</details>
