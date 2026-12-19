---
title: "OpenDeaf 開發日誌：早期 3D 動作模型、角色骨架與粵語探針"
date: "2026-12-15"
summary: "「我想食豆腐花」用香港手語怎樣表達？我用 DGX Spark 和 RunPod 訓練動作模型，再在 Spark 本機跑這三段示範。"
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "Blender"]
pinned: false
draft: false
---

> **最新版本：** 前往 **[opendeaf.ai](https://opendeaf.ai/zh-tw/)**、於 **[Hugging Face（`OpenDeaf`）](https://huggingface.co/OpenDeaf)** 下載開源 **OpenDeaf1** 模型家族，或閱讀 [12 月 19 日 OpenDeaf1 旗艦發布文章](/writing/2026-12-19-opendeaf1-two-tier-sign-language/zh-hk/)。

<h2 id="dinner-reading"><time datetime="2026-12-15">12 月 15 日</time><span>晚飯幾點？</span></h2>

我把兩句約食飯的說話交給粵語模型。第一句叫我七點返屋企。留意它在「**七點**」上面寫了甚麼。

<figure class="od-board od-dinner" id="dinner-output">
<span class="od-kicker">模型標記的片段・mmBERT-base + LoRA・種子 42</span>
<section>
<p lang="yue-Hant-HK">今晚返屋企食飯，七點，唔係六點。</p>
<dl><div><dt>時間</dt><dd>今晚</dd></div><div class="od-prior"><dt>原定時間</dt><dd>七點</dd></div><div><dt>提示詞</dt><dd>唔係</dd></div><div><dt>時間</dt><dd>六點</dd></div></dl>
</section>
<section>
<p lang="yue-Hant-HK">食飯時間由六點改到七點呀。</p>
<dl><div class="od-prior"><dt>原定時間</dt><dd>六點</dd></div><div><dt>動作</dt><dd>改到</dd></div><div><dt>時間</dt><dd>七點</dd></div></dl>
</section>
<figcaption>按原文次序列出模型抽到的全部片段，欄名已譯成中文。第一句否定六點，沒有交代六點是否曾是原定時間。第二句則明確說時間改了。</figcaption>
</figure>

我把六點和七點對調。模型仍然把先出現的時間當成原定時間。翻查訓練資料，**210 句同時標了兩種時間的例句，全部都是舊時間在前**。至於它答對的第二句，我用同一個句式教過它 30 次。

<details class="od-notes" id="dinner-probes">
<summary>十三句晚飯測試，換一個字會怎樣？</summary>

2,160 句訓練例句中，沒有一句用過「唔係」。模型把它圈成提示詞，看似讀對了，但「已經」也屬於同一類。標了「時間」只代表有人提過這個時間，無法交代哪個時間被否定。

開頭那句拿走標點後，模型只標出三個時間，漏掉「唔係」。再對調數字，這次它把「六點」拆成「六」（原定時間）和「點」（時間）。問「今晚幾點返嚟食飯？」時，它只標出「今晚」和單獨一個「點」字。即使時間標得完整，也無法表達這是一條問題。我們沒給抽取器這個欄位。

看完首七句，我再試六個變體。刪去句尾的「呀」，兩個時間的標記沒變。「食飯時間」縮成「晚飯」，時間仍然標對了，卻把「飯」單獨標成物件。說「唔係六點，係七點」，模型把「唔係」圈成提示詞。只換兩個數字，說「唔係七點，係六點」，提示詞就只剩下「係」。那個足以把意思倒轉的字，剛好掉了。

[查看全部十三句、標記和字元位置](/images/opendeaf/dinner.json)。整批跑和逐句跑，結果一致。正規化後，十三句都沒有跟合成訓練、開發或測試集逐字相同，但上面的例子說明了句式可以完全相同。這些試句沒有計入正式分數，也沒有用來驅動虛擬人。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="train-language">
<summary>mmBERT-base 怎樣學粵語？</summary>

我用 [mmBERT-base](https://huggingface.co/jhu-clsp/mmBERT-base) 做了一道填充題。先把部分詞元遮起來，讓模型讀前後文，猜出原來的詞元。這個編碼器有 306,939,648 個參數。續訓 5,000 步，連重複讀取共看過 **138,612,588 個詞元**，其中 39,258,135 個是預測目標。

口語文字池來自 [WenetSpeech-Yue](https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Yue)。篩選後有 **1,489,013** 段訓練轉寫，上游標記為香港的有 366,584 段，廣東的有 1,122,429 段，另有 35,155 段驗證紀錄。

另一批來自粵語維基百科、立法會紀錄、詞典和語言任務，包括粵語、書面中文和英文。清理後共 **848,708 段**，其中 **543,851 段**有標點。314,645 對例句也從這批來源配對而成，不能把兩個數字相加。實際抽樣按訓練安排而定。

遮詞預測的驗證困惑度由 **63.11 降至 17.08**。在六欄文字測試中，書面語組由 62.80% 升至 68.04%，[香港粵語語料庫 HKCanCor](https://github.com/fcbond/hkcancor) 對話組卻由 69.23% 跌至 67.56%。以下的事實抽取實驗用的是第一階段第 5,000 步。

<h3 id="sense-test">詞義測試有多少內容以前見過？</h3>

另一輪加入投影層的 350 步續訓，在 [CantoNLU](https://arxiv.org/abs/2510.20670) 詞義測試（資料版本 [`e640137f`](https://github.com/Aatlantise/canto-nlu/tree/e640137f05d4f2cd6b7a04b62fa5f26e253d505b/data/wsd)）取得 81.98%，原版有 79.77%。這是要求兩邊都配對正確，再按 109 個詞取平均的分數。差距的 95% 區間由負 3.01 至正 7.52 個百分點。604 段語境中，有 213 段和過去選過或翻譯過的材料重疊。這不代表某一個模型見過每一段。剔除涉及重疊及連續七字相同的詞後，只餘 16 個詞。兩個模型在這個小組都得到 **68.75%**。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="train-tagger">
<summary>LoRA 改了哪一層？新聞測試漏掉了甚麼？</summary>

我們設計了 2,160 句合成訓練句，家庭、公共服務、新聞各佔三分之一，另備 288 句驗證句。模型要在原文中標出十一類事實，包括把「原定時間」從一般「時間」中分開標示。每一個片段的角色、起點和終點都要對，不能多也不能少，全句才算通過。

逐字標記器讀取粵語編碼器第 16 層和最後一層的特徵，用兩層卷積處理相鄰的字。第一組只訓練標記器的 205,932 個參數。第二組在最後一層前饋網絡的輸出投影加上秩為 8 的 LoRA，多了 15,360 個參數，**合共訓練 221,292 個參數**。每組都跑 300 步，每步 32 句。

<figure id="text-scores" class="od-chart od-board">
<h4>大模型在驗證集領先，留起測試又如何？</h4>
<span class="od-unit">整句完全正確・三個隨機種子平均・刻度 0 至 100%</span>
<div class="od-row" data-series=""><span>小模型・驗證</span><span class="od-rail" aria-hidden="true"><i style="--length:37.500%"></i></span><strong>37.50%</strong></div>
<div class="od-row" data-series="a"><span>大模型・驗證</span><span class="od-rail" aria-hidden="true"><i style="--length:51.270%"></i></span><strong>51.27%</strong></div>
<div class="od-row" data-series="b"><span>大模型加 LoRA・驗證</span><span class="od-rail" aria-hidden="true"><i style="--length:51.620%"></i></span><strong>51.62%</strong></div>
<div class="od-row" data-series=""><span>小模型・留起測試</span><span class="od-rail" aria-hidden="true"><i style="--length:33.330%"></i></span><strong>33.33%</strong></div>
<div class="od-row" data-series="a"><span>大模型・留起測試</span><span class="od-rail" aria-hidden="true"><i style="--length:38.890%"></i></span><strong>38.89%</strong></div>
<div class="od-row" data-series="b"><span>大模型加 LoRA・留起測試</span><span class="od-rail" aria-hidden="true"><i style="--length:38.540%"></i></span><strong>38.54%</strong></div>
<figcaption>三個場景合共有 96 句留起合成測試句。秩為 8 的 LoRA 只改動最後一層的一個投影矩陣。抽取層每批用 32 句，更新 300 步，種子為 42、73、101。小模型的詞表、量化和預訓練也有差異。LoRA 原本的微弱優勢消失了。</figcaption>
</figure>

<h3 id="source-test">到底是誰說活動延期？</h3>

> 主辦方表示活動將會延期。
>
> 場地方表示活動將會延期。

這兩句是我們自己寫的測試句。事件和延期的狀態相同，只有消息來源改了。選定的模型在十對已知例句中，有九對能正確分辨指定差異。失手的就是這一對。做新聞時，**誰說的**可能正正是整段報道最重要的事。

選定的 LoRA 配置，家庭組平均 56.25%，公共服務組 40.63%，**新聞組只有 18.75%**。另有 32 句訓練時未見過的校園場景，平均 13.54%。每個模型同樣用 720 句訓練（共用版每個場景各用 240 句），共用模型平均 39.24%，分場景模型為 28.47%。配對區間由 −0.7 至 +21.9 個百分點，仍跨過零。我仍想做共用閱讀器，但未能確定這種能力會否轉移到其他場景。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

### 左手腕偏了 12.8 厘米

我編了一段 61 幀的動作，交給 MotionVAE 壓縮再還原。下圖是用 Blender 畫出的第 30 幀。這個測試姿勢沒有指定的手語意思。

<div id="replay" class="od-compare" data-od-compare>
<span class="od-kicker">第 30 幀（0 至 60）・左右手以角色本身為準</span>
<div class="od-choices" data-od-choices role="group" aria-label="選擇重建角度" hidden><button type="button" value="side" aria-controls="view-side">側面</button><button type="button" value="body" aria-controls="view-body">身體</button><button type="button" value="face" aria-controls="view-face">面部</button><button type="button" value="left" aria-controls="view-left">左手</button><button type="button" value="right" aria-controls="view-right">右手</button></div>
<figure data-od-view="side" id="view-side">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-side.webp"><span class="od-label">側面・輸入</span><img src="/images/opendeaf/input-side-read.webp" alt="側面看，左手指尖貼近面頰，頭部抬起。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-side.webp"><span class="od-label">側面・重建</span><img src="/images/opendeaf/output-side-read.webp" alt="重建後頭部向下，左手腕遠離面部。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>留意手指和面頰之間的空隙。相對軀幹根節點，左手腕偏了 128.25 毫米。從正面看，這段距離很容易被忽略。</figcaption>
</figure>
<figure data-od-view="body" id="view-body">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-body.webp"><span class="od-label">身體・輸入</span><img src="/images/opendeaf/input-body-read.webp" alt="正面看，雙臂舉起，頭部向前。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-body.webp"><span class="od-label">身體・重建</span><img src="/images/opendeaf/output-body-read.webp" alt="雙手仍然舉起，頭部降低，手肘伸得更直。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>對齊髖部後，22 個身體關節的平均誤差為 34.12 毫米。腿、軀幹和手臂一起取平均，會掩蓋個別手腕的大幅偏移。</figcaption>
</figure>
<figure data-od-view="face" id="view-face">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-face.webp"><span class="od-label">面部・輸入</span><img src="/images/opendeaf/input-face-read.webp" alt="輸入姿勢提眉、張口、平視。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-face.webp"><span class="od-label">面部・重建</span><img src="/images/opendeaf/output-face-read.webp" alt="解碼後仍然提眉，頭部和目光卻向下。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>內眉上提的權重由 0.750 變成 0.668。52 個表情權重以 0 至 1 計算，平均絕對誤差為 0.0569。頭部轉動另計。</figcaption>
</figure>
<figure data-od-view="left" id="view-left">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-left.webp"><span class="od-label">左手・輸入</span><img src="/images/opendeaf/input-left-read.webp" alt="左手食指、中指伸出，無名指屈曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-left.webp"><span class="od-label">左手・重建</span><img src="/images/opendeaf/output-left-read.webp" alt="重建後左手無名指橫向伸出掌前。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>扣除手腕位置後，15 個手指關節和 5 個指尖仍平均偏差 39.81 毫米。可以留意無名指。</figcaption>
</figure>
<figure data-od-view="right" id="view-right">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-right.webp"><span class="od-label">右手・輸入</span><img src="/images/opendeaf/input-right-read.webp" alt="右手食指伸出，其他手指分別屈曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-right.webp"><span class="od-label">右手・重建</span><img src="/images/opendeaf/output-right-read.webp" alt="重建後右手食指仍向上，其他手指彎曲程度有變。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>右手同一項量度為 18.91 毫米。不過，合計全段 61 幀，右手的平均誤差反而較左手大。只憑這一幀，會把次序倒轉。</figcaption>
</figure>
</div>

<details class="od-notes" id="hand-measurements">
<summary>只看一幀和看整段 61 幀，結果有甚麼不同？</summary>

全段計算，左、右手相對手腕的平均誤差分別是 **21.37 和 24.17 毫米**。數字量自模型的標準骨架。圖片則把相同旋轉套用在身體比例不同的角色上。特寫鏡頭跟隨頭部或手掌，正面和側面鏡頭則固定。我套用了關節旋轉和表情，沒有移動根節點。右手腕的摺痕在輸入圖也看得到。

<figure class="od-chart od-board od-trace" id="hand-trace">
<h4>只看第 30 幀，左右手的排名就倒轉了</h4>
<span class="od-unit">每手 20 點相對手腕的平均誤差・毫米・愈低愈好</span>
<div class="od-trace-key">
<strong>第 <span data-frame-now>30</span> 幀</strong>
<span data-hand="left">左手 <b data-value="left">39.81</b> 毫米</span>
<span data-hand="right">右手 <b data-value="right">18.91</b> 毫米</span>
</div>
<div class="od-plot">
<span aria-hidden="true">40</span><span aria-hidden="true">30</span><span aria-hidden="true">20</span><span aria-hidden="true">10</span><span aria-hidden="true">0</span>
<svg viewBox="0 0 60 40" preserveAspectRatio="none" role="img" aria-label="第 30 幀左手誤差最高，達 39.81 毫米，右手低於 19 毫米。開始和結束時，右手誤差較大。">
<g transform="translate(0 40) scale(1 -1)">
<polyline data-hand="left" stroke="#16796c" fill="none" vector-effect="non-scaling-stroke" stroke-width="2.4" stroke-linejoin="round" points="0,5.3465 1,5.242 2,5.0583 3,4.3481 4,4.2296 5,4.4755 6,5.3305 7,6.6689 8,8.482 9,9.6783 10,11.884 11,14.1527 12,16.3716 13,18.6535 14,21.0832 15,22.5902 16,24.7893 17,26.8835 18,28.8226 19,30.4783 20,32.0483 21,33.5639 22,34.9313 23,36.1132 24,37.05 25,37.7647 26,38.3896 27,39.0104 28,39.4229 29,39.6965 30,39.8081 31,39.5995 32,39.2088 33,38.7612 34,38.2161 35,37.5386 36,36.7321 37,35.8165 38,34.714 39,33.3615 40,31.9991 41,30.5138 42,28.8815 43,26.9744 44,24.6461 45,22.5693 46,20.2993 47,17.9317 48,15.5183 49,13.1201 50,10.7815 51,9.0217 52,7.0494 53,5.2094 54,3.623 55,2.6543 56,2.7329 57,2.855 58,3.3273 59,3.679 60,3.8213"></polyline>
<polyline data-hand="right" stroke="#ac4936" stroke-dasharray="7 4" fill="none" vector-effect="non-scaling-stroke" stroke-width="2.4" stroke-linejoin="round" points="0,33.2353 1,33.1923 2,33.0804 3,32.7549 4,32.3897 5,31.8659 6,31.2187 7,30.4977 8,29.7528 9,28.3164 10,27.0956 11,25.8061 12,24.7252 13,23.7851 14,23.1155 15,21.8659 16,21.1068 17,20.4228 18,19.9122 19,19.647 20,19.5138 21,19.2222 22,18.9837 23,18.8237 24,18.7537 25,18.7418 26,18.7366 27,18.8491 28,18.8618 29,18.8853 30,18.907 31,18.9665 32,18.9952 33,19.0388 34,19.021 35,19.0144 36,19.037 37,19.1519 38,19.3235 39,19.3972 40,19.5136 41,19.6322 42,19.7798 43,20.1786 44,21.0148 45,21.4203 46,21.9028 47,22.5879 48,23.5212 49,24.6691 50,25.8845 51,27.4609 52,28.7201 53,29.8549 54,30.7757 55,31.3966 56,31.6054 57,32.2854 58,32.5538 59,32.6947 60,32.6788"></polyline>
<line x1="30" x2="30" y1="0" y2="40" stroke="currentColor" vector-effect="non-scaling-stroke"></line>
</g>
</svg>
</div>
<div class="od-axis" aria-hidden="true"><span>0</span><span>15</span><span>30</span><span>45</span><span>60</span></div>
<div class="od-scrub" hidden>
<label for="od-frame">幀號</label>
<input type="range" id="od-frame" min="0" max="60" step="1" value="30" aria-describedby="od-trace-help">
</div>
<figcaption id="od-trace-help">橫軸是第 0 至 60 幀。第 30 幀的左手（實線）誤差較大，整段平均則是右手（虛線）較大。兩隻手做的動作不同。上方的圖片固定在第 30 幀。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

**聽到聲音，能否猜準下一個動作？** 我用 12 段 TVB 新聞，預測傳譯員雙腕在未來 0.4 秒會移動多遠。最後三集用來測試，單看之前的動作，比加上聲音和字幕稍準。

<details class="od-notes" id="news-test">
<summary>TVB 新聞的動作、聲音和字幕如何對時？</summary>

一行字幕消失，傳譯員還在打手語。虛擬人應該跟哪一個節奏？

[TVB-HKSL-News 的研究團隊](https://aclanthology.org/2024.lrec-main.55.pdf)也要處理這個問題。他們收錄了兩位傳譯員共 7,160 段、16.07 小時的手語，以動態時間規整法配對字幕和手語片段的時間中點，容許幾段字幕對應同一段手語。他們研究從香港手語辨識詞彙、翻譯成中文。我還想試試反方向。如果字幕每換一行，虛擬人就忘記前文，會丟了甚麼？

我先在現有的 LC-HKSLT 訓練集試了一個很便宜的方法。假設逗號在句子三分之一的位置，就去片段三分之一的位置，看看手臂有沒有慢下來。956 段可以比較的片段中，按標點推算的位置有 24.6% 落在低活動範圍，片段內的一般位置則有 25.6%。我不會靠這條規則剪片。

我再按本地研究授權，從 TVB 公開節目頁取了 **12 段近期新聞**，另外做了一次實驗，沒有使用論文的語料庫。裁剪後餘下 46 分 48 秒。這次先問一個小問題。看完過去兩秒，能否預測傳譯員的雙腕在未來 0.4 秒會移動多遠？

<figure id="wrist-forecast" class="od-chart od-board">
<h4>最後三集新聞的預測誤差</h4>
<span class="od-unit">平均絕對誤差・每格移動的像素數・愈低愈好・0 至 3</span>
<div class="od-row" data-series=""><span>沿用上段速度</span><span class="od-rail" aria-hidden="true"><i style="--length:85.981%"></i></span><strong>2.579</strong></div>
<div class="od-row" data-series=""><span>訓練集中位數</span><span class="od-rail" aria-hidden="true"><i style="--length:81.817%"></i></span><strong>2.455</strong></div>
<div class="od-row" data-series=""><span>聲音及字幕時序</span><span class="od-rail" aria-hidden="true"><i style="--length:81.707%"></i></span><strong>2.451</strong></div>
<div class="od-row" data-series="a"><span>近期動作</span><span class="od-rail" aria-hidden="true"><i style="--length:70.208%"></i></span><strong>2.106</strong></div>
<div class="od-row" data-series=""><span>動作、聲音及時序</span><span class="od-rail" aria-hidden="true"><i style="--length:70.579%"></i></span><strong>2.117</strong></div>
<div class="od-row" data-series="b"><span>三者加字幕文字</span><span class="od-rail" aria-hidden="true"><i style="--length:70.653%"></i></span><strong>2.120</strong></div>
<figcaption>在開發集加入粵語模型讀到的字幕內容有少許幫助，換到未看過的三集就沒有了。最後三行的差距很小。</figcaption>
</figure>

這次最有用的是剛才怎樣動。可是傳譯員可以把手停在原地，靠面部表情改變意思。對手腕追蹤器來說，那一刻只有一個很小的數字。

<h3 id="sync">時間和資料怎樣對齊</h3>

LC-HKSLT 的 8,502 段訓練片中，8,084 段可以計算手臂旋轉的變化。我們以每秒 30 格、每次六格的範圍，取每段活動量最低的四分之一為低活動，再逐段計算比例及平均值。這項測試沒有人工標註的分界。

TVB 樣本取自 2026 年 12 月 1 至 11 日及 13 日。每集略過片頭 18 秒，最遲到第五分鐘，或在已載入的聲畫重疊範圍完結時停下。我們先校準影音時間。約 80 毫秒的差距來自兩條串流的時間戳，不能用來推算傳譯員慢了多久。

Apple Vision 以每秒 25 格處理 70,200 格影像，另以每秒四次讀取 11,232 個字幕畫面。連續兩次讀到相同文字才採用，而且只用預測前已讀到的資料。在 284 × 398 像素的畫面中，每隻手腕取九次相鄰影格的移動距離，再求平均。過去和未來的整個時段，雙腕追蹤信心值都要達到 0.15。遮擋嚴重的動作較易被排除。

按日期先後，七集提供 2,948 個訓練樣本，兩集提供 1,153 個開發樣本，三集提供 1,756 個測試樣本。相鄰樣本共用部分歷史。我們用嶺迴歸，在開發集選擇正則化強度，比較動作（包括手部偵測及面部量度）、聲音和字幕時序。加入文字時，固定已經粵語續訓的 mmBERT-base（第一階段第 5,000 步），只用訓練集 390 段相異字幕學習 24 個主成分。

這次只在本機做離線預測。這批新聞沒有用來更新 MotionVAE、DiT 或 mmBERT。本文只列匯總結果，影片、轉寫、動作軌跡及擬合權重均不公開。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

### 三萬段轉寫，為甚麼停了標註？

有一段 [WenetSpeech-Yue](https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Yue) 轉寫講了三件事。表格問「邊個做？」，卻只留一格。

三萬段裏試標了 500 段，有 496 份完整的機器草稿，還沒有正式標記。下一輪先分開事件，再標清楚哪個時間被否定。家人約食飯、診所改期、新聞更正都用得着。

<details class="od-notes" id="review-cost">
<summary>500 段試標的開支和覆核結果</summary>

我現在叫它們**三萬段語音轉寫**。它們來自 WenetSpeech-Yue 香港部分的 12,768 段錄音，所選片段合計 97.09 小時，當中有評論、娛樂節目等。我們刻意多選了一些想測試的句式，一般抽樣組只佔 3,031 段。這批文字本身沒有配對的手語示範。

我們嘗試用較低成本標出六件事。誰做、對誰做、事情發生了還是否定了、說話者想做甚麼、有沒有轉述、是否涉及實際位置。這跟前面抽取的十一類原文片段是兩項不同的工作。

<figure id="review" class="od-chart od-board">
<h4>付費覆核幫了多少</h4>
<span class="od-unit">六欄全部吻合・兩個 AI 閱讀者在六欄都有共識的同一批 233 段</span>
<div class="od-row" data-series=""><span>早期混合方案</span><span class="od-rail" aria-hidden="true"><i style="--length:65.236%"></i></span><strong>152 / 233</strong></div>
<div class="od-row" data-series=""><span>366 段全交 Flash</span><span class="od-rail" aria-hidden="true"><i style="--length:72.103%"></i></span><strong>168 / 233</strong></div>
<div class="od-row" data-series=""><span>同一流程，送審前</span><span class="od-rail" aria-hidden="true"><i style="--length:73.820%"></i></span><strong>172 / 233</strong></div>
<div class="od-row" data-series="a"><span>本機加 62 段 Flash 覆核</span><span class="od-rail" aria-hidden="true"><i style="--length:78.970%"></i></span><strong>184 / 233</strong></div>
<div class="od-row" data-series="b"><span>目標</span><span class="od-rail" aria-hidden="true"><i style="--length:90.129%"></i></span><strong>210 / 233</strong></div>
<figcaption>在同一批 366 段開發資料上反覆比較。目標那行是希望達到的水平。其餘數字量度與機器標記的一致程度，真人判定的準確率仍然未知。</figcaption>
</figure>

同一套流程送出 62 段覆核，改對了 13 段，也把原本正確的一段改錯了。這就是 172 變成 184 的過程。

我本來希望靠調整送審門檻追到 210。點算後才發現，名單外仍有 **34 段錯誤**。選中的每一段就算全部改對，也只能到 199。要到 210，就必須找出目前漏掉的另一批錯誤。

還有代價。覆核 62 段的方案令更多句子六欄全對，但在有標記、非預設值的欄位，命中反而由全部交給 Flash 的 **338/386 降至 321/386**。一個方法可以在常見情況取得漂亮分數，同時漏掉家人最在意的細節。

從正式隊列抽 **500 段試標**，本機推理連重試約 59 分鐘。只把篩查後的 85 段文字交給 DeepSeek Flash 覆核，沒有附上錄音、編號或草稿答案。按當次記錄的費率，有用量的請求合計 0.12645 美元。連同一次中斷請求的最高預留額，估算為 0.14534 美元。以相同工作量和當時繁忙費率直接推算，三萬段約需 7.59 至 8.72 美元，未計人手、電費和其他失敗。

結果有 496 份完整機器草稿，3 段隔離，1 段待人手覆核。**三萬段正式隊列已寫入的最終標記仍是零。** 另外一批來自 500 段獨立錄音的盲測，已封存 499 份完整預測，1 段隔離。99.8% 是填寫率。仍要等真人獨立判讀才能計準確率。上面的事實抽取模型用的是合成文字。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="split-test">
<summary>把四句話接起來讀，會漏掉甚麼？</summary>

三萬段轉寫中，**7,170 段長達 80 個字元或以上**。送到覆核介面的文字全部沒有常見句讀標點。上游另有機器加標點的欄位。長段當中，只有 552 段在正規化後文字仍然相符，並且句中有標點。即使逗號加對了，也未能告訴我手語者會選在哪裏停頓。

我想知道，還未觸及模型 80 個字元的上限，少了一個分界已經可以造成多大影響。我取出剛才事實測試的 128 句合成句，包括校園組，固定模型權重，拿走這批句子裏的逗號、句號和問號，再把同一場景的句子逐組連起來。

<figure id="joined" class="od-chart od-board">
<h4>同一批子句，逐步拿走分界提示</h4>
<span class="od-unit">所有事實都抽對的子句數，分母 128・固定同一模型・刻度 0 至 50</span>
<div class="od-row" data-series="a"><span>已知分界</span><span class="od-rail" aria-hidden="true"><i style="--length:84.000%"></i></span><strong>42 / 128</strong></div>
<div class="od-row" data-series=""><span>每兩句連起來</span><span class="od-rail" aria-hidden="true"><i style="--length:70.000%"></i></span><strong>35 / 128</strong></div>
<div class="od-row" data-series=""><span>每四句連起來</span><span class="od-rail" aria-hidden="true"><i style="--length:60.000%"></i></span><strong>30 / 128</strong></div>
<div class="od-row" data-series="b"><span>每八句連起，逢 80 字截開</span><span class="od-rail" aria-hidden="true"><i style="--length:54.000%"></i></span><strong>27 / 128</strong></div>
<figcaption>每四句一段時，最長只有 66 個字元，全部成功送入模型，但 32 段都未能整段答對。每八句一段時，16 段全部超長，最後一行另外加入硬性切割。</figcaption>
</figure>

有一句以「**社工**」結尾，下一句以「**風紀隊長**」開頭。閱讀器把「**社工風紀**」當成了一個消息來源。如果只看平均 F1，我永遠不會知道自己發明了一個新職位。

標記方法還有一個更基本的限制。兩個時間緊接出現，即使模型把每個字都標成「時間」，解碼器仍會把它們合併。因為目前沒有「另一個時間開始」的標記。除了保留分界，我們還要記得哪個時間屬於哪件事。每 80 字直接切一刀，甚至會把「**大圍**」這個地名從中斬開。

放回原本標點，逐句送入是 41/128。只按句末標點切開，總分相同。連逗號也切開，就降至 37/128。有些同場景、保留標點的句子，放在一起反而答得更好。這是固定第 42 號種子存檔後再做的測試，重用了合成例句，沒有模擬真實對話中的猶豫、辨識錯誤和話題轉換。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="speech"><time datetime="2026-12-14">12 月 14 日</time><span>句首多了幾個英文字母</span></h2>

本機的粵語 Whisper small 解碼器經常在句首多打幾個英文字母。初步檢查後，我們固定模型和輸出格式，只改一個解碼選項。在另外挑選的 112 段 [WSYue-ASR-eval](https://huggingface.co/datasets/ASLP-lab/WSYue-ASR-eval) 錄音中，關閉時間碼預測後，多出英文字母的個案由 107 減至零，字錯率由 41.69% 降至 15.00%。但整段完全正確的只有 13 段。這批刻意多選「唔好」「未」等字串，無法代表一般語音辨識表現。

<h2 id="corpus"><time datetime="2026-12-13">12 月 13 日</time><span>兩欄字幕，原來一樣</span></h2>

我以為「粵語」和「繁體中文」兩欄，能讓模型學到同一段手語的兩種說法。逐段數過，6,153 段連續手語訓練片中，撇除標點和字形等差異，只有 **3 段**有不同寫法。有個匯入程式直接把整欄抄了過去。

<details class="od-notes" id="paired-data">
<summary>有多少段手語真的配了兩種說法？</summary>

資料裏有兩欄文字。對於同一段動作，載入程式可以隨機選繁體中文欄，也可以選粵語欄。乍聽之下，這是個很便宜的辦法，能讓模型學習正式公告和家中口語的差異。前提是兩欄真的有不同寫法。

<figure id="caption-counts" class="od-chart od-board">
<h4>同一段動作，有兩種文字嗎？</h4>
<span class="od-unit">第三階段連續句子紀錄・每條以 6,153 段為分母</span>
<div class="od-row" data-series=""><span>連續句子</span><span class="od-rail" aria-hidden="true"><i style="--length:100.000%"></i></span><strong>6,153</strong></div>
<div class="od-row" data-series="a"><span>兩欄都有文字</span><span class="od-rail" aria-hidden="true"><i style="--length:9.881%"></i></span><strong>608</strong></div>
<div class="od-row" data-series="b"><span>正規化後有差異</span><span class="od-rail" aria-hidden="true"><i style="--length:0.049%"></i></span><strong>3</strong></div>
<figcaption>統一字元和大小寫，忽略標點及空格。只有三段不同。按比例繪製，最後一條在一般螢幕上不足一個像素。</figcaption>
</figure>

其中一個資料準備程式直接把繁體中文欄複製到第二欄。粵語本來就可以用繁體字寫，兩欄相同完全可能合理。我們缺的是**與同一段連續動作配對的另一種表達方式**。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="scoring"><time datetime="2026-12-12">12 月 12 日</time><span>我多計了 35 次命中</span></h2>

72 個詞，每個詞生成三次，再由電腦看動作猜是哪個詞。我發現評分程式偷看了答案。它借用了正確示範的片長，甚至知道哪一幀看不見哪一隻手指。

<figure id="score-bars" class="od-chart od-board">
<h4>同一批 216 段生成動作，五種評分方法</h4>
<span class="od-unit">首選命中次數，分母為 216・橫軸 0 至 216 次</span>
<div class="od-row" data-series="a"><span>獨立評分</span><span class="od-rail" aria-hidden="true"><i style="--length:13.426%"></i></span><strong>29 / 216</strong></div>
<div class="od-row" data-series=""><span>只提供正確時長</span><span class="od-rail" aria-hidden="true"><i style="--length:14.352%"></i></span><strong>31 / 216</strong></div>
<div class="od-row" data-series=""><span>只提供正確遮罩</span><span class="od-rail" aria-hidden="true"><i style="--length:27.778%"></i></span><strong>60 / 216</strong></div>
<div class="od-row" data-series="b"><span>時長和遮罩都有</span><span class="od-rail" aria-hidden="true"><i style="--length:29.630%"></i></span><strong>64 / 216</strong></div>
<div class="od-row" data-series=""><span>遮罩錯移一個詞</span><span class="od-rail" aria-hidden="true"><i style="--length:12.963%"></i></span><strong>28 / 216</strong></div>
<figcaption><b>輸出不變，雜訊不變。</b> 同時提供兩個提示，多中 35 次，相差 16.2 個百分點。按詞重抽樣，探索性 95% 區間為 +9.3 至 +24.1 個百分點。數字只衡量這個詞庫內的檢索。</figcaption>
</figure>

拿走兩個提示，同樣只准運算四次，原模型中 **47 次**，用來加速的 Shortcut 蒸餾版只中 **29 次**。我後來修正了訓練程式的時間錯配，還未重新訓練。

<details class="od-notes" id="shortcut">
<summary>如果換上另一個詞的遮罩呢？再看 Shortcut 蒸餾實驗</summary>

我們有一組由三位手語者示範的 **72 個獨立詞**。每個詞用同一段文字、不同隨機雜訊生成三次。程式把每段生成動作編碼，再從參考動作中找出最接近的一個。每次只取首選，共 **216** 次。

我最在意最後一行。每段動作仍有一個真實的遮罩，只是改用下一個詞的。成績立即回到 28 次。真正有用的線索，在於那是**誰的**遮罩。

現在，生成動作按自己的時間線計算關節和表情。參考動作只用本身有觀測的部分。兩邊各自在時間軸上重採樣到 64 個位置。即使如此，評分的仍是另一個模型。哪一個潛向量最近，和聾人實際看懂哪個詞，兩者的關係還沒有確立。

<h3 id="teacher-test">兩個模型各計四次</h3>

為了減少生成步數，我訓練了名叫 **Shortcut** 的學生模型，一共更新了 1,200 步。後來我們才認真試一個很直接的對照。原來的老師模型也只准算四次，會怎樣？

<figure id="teacher" class="od-chart od-board">
<h4>各算四次，使用相同的字幕特徵</h4>
<span class="od-unit">首選命中・無額外引導的 Euler 四步取樣・刻度 0 至 216</span>
<div class="od-row" data-series="a"><span>第三階段老師模型</span><span class="od-rail" aria-hidden="true"><i style="--length:21.759%"></i></span><strong>47 / 216</strong></div>
<div class="od-row" data-series="b"><span>Shortcut 學生模型</span><span class="od-rail" aria-hidden="true"><i style="--length:13.426%"></i></span><strong>29 / 216</strong></div>
<figcaption>每次前向運算處理一列樣本。學生落後 8.33 個百分點，配對 95% 區間為 −15.28 至 −2.31。相同的運算次數，不保證手機上的延遲相同。</figcaption>
</figure>

其實還有另一個警號。我們把生成結果與正確動作之間的距離，除以它和錯配動作之間的距離。比值接近 1，代表正確動作的優勢很小。我們定下的門檻是低於 0.90。第三階段最後一份存檔，在 32 段訓練監察測試錄得 **0.9424**，另一項按參考時長計算的 96 段測試錄得 **0.9140**。兩項都未達標。

<h3 id="time-bug">時間是零，輸入卻已經走了八成。</h3>

我檢查的蒸餾程式會改變送入模型的時間，卻未有重建那個時刻對應的含雜訊狀態。假設一條路徑由 0 通往 4，在時間 0.8，位置為 3.2。若一次跨完整段，起步時間只能是 0。舊程式卻可能在位置 3.2，告訴模型現在是時間 0。沒有觀測到的座標也可能把資訊帶進中間狀態。

我已在本機修正訓練程式。用速度函數 `4 + (x − 4t)` 做一項小型 CPU 測試，舊算法在這個例子的一致性損失是 0.64。按實際輸入的時間重建狀態後，損失回到零。我們也驗證過，改動被遮去的目標值不會改變可見部分的結果。學生模型尚未重訓。

舊訓練沒有保存完整的程式快照，無法斷言這就是檢索退步的原因，更不能說修正後一定能追回 18 題。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="planning"><time datetime="2026-12-11">12 月 11 日</time><span>先看模型怎樣讀句子</span></h2>

我把句子分析從動畫程式拆出來。以後角色指錯人，可以先查文字模型把誰當成了動作對象。

<details class="od-notes" id="bridge">
<summary>可以不用 4B 模型嗎？</summary>

我想先有一個帶得走的版本，所以由小模型開始。把詞表縮至 64,000 個詞元後，mmBERT-small 剩下 **6,677 萬個參數**。我們做了 Mac 本地閱讀器，離線重播 1,088 個話輪。另一個銜接實驗不載入 4B 模型也能產生動作，但在詞庫檢索只中 **28/216**，較大模型的路線有 **47/216**。能跑完只是起點。

在 Mac 離線重播對話，能驗證讀取文字的程式在本機跑得通。要知道觀眾能否看懂動作，仍要在不透露答案的情況下請人看一次。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="generator"><time datetime="2026-12-10">12 月 10 日</time><span>第三階段的動作模型</span></h2>

第三階段用了 18,435 段訓練片。[Qwen3-4B](https://huggingface.co/Qwen/Qwen3-4B) 讀文字，約 3,100 萬參數的 CFM DiT 生成動作，再由 MotionVAE 解碼成關節旋轉和表情。

<h3 id="training-hardware">GPU 時數、費用與訓練資料</h3>

我先用家裏的 **NVIDIA DGX Spark（GB10）** 訓練 MotionVAE，再用同一批片訓練 1C 動作生成器。這 7,061 段訓練片來自 LC-HKSLT、ASL Citizen 和 How2Sign。

到 2A，我在 **RunPod** 租了一張 **[NVIDIA RTX PRO 6000 Blackwell Server Edition](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/)（96 GB）**，固定 MotionVAE 的權重，從頭訓練新的 CFM DiT。到第三階段，訓練集增至 **18,435 段香港手語影片，來自八個來源**。

<dl class="od-compute">
<div><dt>DGX Spark · 兩個階段</dt><dd><strong>18 小時 32 分</strong>額外租機費 US$0</dd></div>
<div><dt>RunPod · 五次租機</dt><dd><strong>13 小時 18 分</strong>租機合共約 US$62.37</dd></div>
</dl>

<div class="od-scroll od-runs" tabindex="0" role="region" aria-label="按先後排列的訓練紀錄。時間以時、分、秒表示，費用以美元計。">
<table>
<thead><tr><th scope="col">階段<small>步數 × 每批</small></th><th scope="col">來源數</th><th scope="col">訓練片段</th><th scope="col">步數 × 每批樣本</th><th scope="col">時:分:秒</th><th scope="col"><span>費用（美元）</span><small>美元</small></th></tr></thead>
<tbody aria-label="DGX Spark · GB10">
<tr><th scope="row">1C · VAE<small>30,000 × 32</small></th><td>3</td><td>7,061<small>3 個來源</small></td><td>30,000 × 32</td><td>1:18:14</td><td>0.00</td></tr>
<tr><th scope="row">1C · CFM<small>40,000 × 32</small></th><td>3</td><td>7,061<small>3 個來源</small></td><td>40,000 × 32</td><td>17:13:32</td><td>0.00</td></tr>
</tbody>
<tbody aria-label="RunPod · RTX PRO 6000">
<tr><th scope="row">2A<small>35,000 × 64</small></th><td>4</td><td>10,427<small>4 個來源</small></td><td>35,000 × 64</td><td>5:31:08</td><td>26.70</td></tr>
<tr><th scope="row">2B<small>15,000 × 64<br>6,500 × 256</small></th><td>6</td><td>14,001<small>6 個來源</small></td><td>15,000 × 64<br>6,500 × 256</td><td>4:48:03</td><td>21.09</td></tr>
<tr><th scope="row">P2 · 詞彙<small>8,000 × 128</small></th><td>6</td><td>14,416<small>6 個來源</small></td><td>8,000 × 128</td><td>0:58:35</td><td>5.37</td></tr>
<tr><th scope="row">P1 · 姿勢<small>5,000 × 128</small></th><td>6</td><td>14,416<small>6 個來源</small></td><td>5,000 × 128</td><td>0:30:49</td><td>2.67</td></tr>
<tr><th scope="row">3 · HKSL<small>10,000 × 128</small></th><td>8</td><td>18,435<small>8 個來源</small></td><td>10,000 × 128</td><td>1:28:57</td><td>6.54</td></tr>
</tbody>
</table>
</div>

時數按訓練日誌計算，包含中途驗證和儲存模型的時間。**US$62.37** 是根據五次租機前後的帳戶差額估算，已包括租機期間的設定、資料處理、評測和傳檔。以第三階段為例，整次租機約 **US$6.54**。按當時每小時 US$2.69 計算，其中 **1 小時 29 分鐘**的訓練約佔 **US$3.99**。

這裏只計以上七個階段。Spark 的機價和電費、另租機器處理影片的開支、早期試跑、Shortcut 蒸餾和粵語文字模型訓練均另計。

<details class="od-notes" id="training-data">
<summary>每個階段用了哪些資料集？</summary>

我按保存下來的資料檔，逐一點算每個階段的訓練片段。每一欄代表一組資料，同一段片可以在幾個階段重用。P2 和 P1 共用同一組資料，抽樣比例不同。第三階段已不再抽取兩個美國手語資料集的片段。

<div class="od-scroll od-pools" tabindex="0" role="region" aria-label="各階段按來源劃分的訓練片段數目">
<table>
<thead><tr><th scope="col">資料集</th><th scope="col">1C</th><th scope="col">2A</th><th scope="col">2B</th><th scope="col">P2/P1</th><th scope="col">3</th></tr></thead>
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
<tr><th scope="row">訓練</th><td>7,061</td><td>10,427</td><td>14,001</td><td>14,416</td><td>18,435</td></tr>
<tr><th scope="row">驗證</th><td>857</td><td>1,023</td><td>1,386</td><td>1,453</td><td>1,800</td></tr>
<tr><th scope="row">測試</th><td>230</td><td>363</td><td>880</td><td>920</td><td>1,107</td></tr>
<tr><th scope="row">合計</th><td>8,148</td><td>11,813</td><td>16,267</td><td>16,789</td><td>21,342</td></tr>
</tfoot>
</table>
</div>

上表列出可供抽樣的片段數目，訓練時會重複抽取。2B 第一輪跑了 16,483 步，我從第 15,000 步接續訓練。表中步數只列保留的部分，時數則包括捨棄的 1,483 步和中途重啟。

[下載片段數目、訓練時數與費用估算（JSON）](/images/opendeaf/training.json) · [查看各輪抽樣比例](#sampling)

</details>

<details class="od-notes" id="train-cfm">
<summary>動作生成器怎樣訓練？Qwen3-4B 和 CFM DiT</summary>

我先把每段動作和配對字幕分開處理。Qwen3-4B 每個詞元輸出 2,560 個數值。MotionVAE 編碼器則把參考動作壓成每幀 112 個數值。**兩個模型都固定權重**，生成器每次看到的動作座標系統才會一致。

<h3 id="flow-matching">從雜訊走到動作，中間那一步怎樣學？</h3>

假設某個可見的動作座標，起始雜訊是 0，標準化後的目標是 4。取直線中點，我把 2、當前時間和字幕特徵交給模型，要它預測沿這條路徑的速度 4。換個時刻、換段動作，再試一次。

<div class="od-math">
<code>z(t) = (1 − t) z₀ + t z₁</code>
<code>v = z₁ − z₀</code>
<div id="flow-example" hidden>
<label for="flow-time">訓練路徑上的時間 <b>t = <span data-time>0.50</span></b></label>
<input type="range" min="0" max="1" step="0.05" value="0.5" id="flow-time" aria-describedby="flow-hint">
<div aria-hidden="true"><span>雜訊 · 0</span><span>目標 · 4</span></div>
<div><span>位置 <b>z(t) = <span data-state>2.00</span></b></span><span>目標速度 <b>v = 4</b></span></div>
<small id="flow-hint">試把時間拉到 0.80，位置就會到 3.20。<a href="#time-bug">這跟 Shortcut 的錯誤有甚麼關係？</a></small>
</div>
<small>可見座標上，z₀ 是雜訊，z₁ 是動作編碼。訓練時計算速度的平方誤差。看不見的座標保留 z₀，不計入流匹配損失。</small>
</div>

這就是條件流匹配（CFM）。我們的 DiT 有八層 Transformer，寬度 384，合共 **31,258,226 個參數**。推理時手上只有字幕和新抽的雜訊，沒有參考片段。數值求解器逐步跟着預測速度走，再交給固定了權重的解碼器，還原成關節旋轉和表情。

訓練期間另計姿勢幾何、時長誤差和字幕錯配損失。部分批次會提供目標動作中的局部姿勢，並關掉錯配項。第三階段抽中這類批次的機率為 0.55。獨立檢索測試中，生成器沒有參考姿勢可用。

之後我另行蒸餾 Shortcut，更新了 1,200 步。[兩個模型都只准走四步，結果如何？](#shortcut)

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="caption-pool">
<summary>18,435 段訓練片的來源和抽樣方法</summary>

後期集中香港手語的階段，我在 141 個已整理的資料檔中數到 21,342 個不同片段編號。當中**訓練 18,435 段、驗證 1,800 段、測試 1,107 段**。總數與當時的字幕快取吻合。今天仍可重建資料清單，但無法逐一證實當時每一步抽中了哪一段。

<div class="od-scroll" tabindex="0" role="region" aria-label="各來源的訓練片段數目">

| 整理後的來源 | 訓練段數 | 粵語欄有文字 |
| --- | ---: | ---: |
| LC-HKSLT | 8,502 | 0 |
| [YouTube-SL-25](https://arxiv.org/abs/2407.11144) · hks | 3,536 | 48 |
| [HKU-HKSLLEX](https://github.com/ldlhku/HKU-HKSLLEX) | 3,366 | 3,011 |
| HKSD Daily | 2,349 | 416 |
| CUHK-SLCO · 單詞 | 453 | 453 |
| CUHK-SLCO · 句子 | 108 | 104 |
| Silence Daily | 74 | 1 |
| WeTV AngelHKSL | 47 | 0 |
| **總計** | **18,435** | **4,033** |

</div>

4,033 段有填粵語欄，其中 374 段正規化後兩欄有別。**371 段是獨立詞**。訓練日誌有 1,280,000 次抽樣，一段片可以抽很多次。我們沒有收集一百多萬段對話。

八組資料都按研究用途管理。表內的 SLCO 是現有資料中的來源標籤。我向中大查詢的詞典授權是另一件事，仍在申請。列出機構名稱或曾經作研究訓練，均不代表對方認可這個計劃，或准許公開模型。

<h3 id="sampling">六段訓練的抽樣比例</h3>

2A 階段跑了 35,000 步。到 2B，我從第 15,000 步的存檔接續，把每批例子由 **64 個增至 256 個**，再跑 6,500 步。這六段訓練沿用同一個 1C 版 MotionVAE，權重一直固定。

以下是日誌內的抽樣百分比，已四捨五入。2B 首段只計至後來接續使用的第 15,000 步。

<div class="od-scroll od-wide" tabindex="0" role="region" aria-label="各階段的抽樣百分比">

| 階段 | 詞彙 | 日常 | 廣播 | 多語輔助 |
| --- | ---: | ---: | ---: | ---: |
| 2A | 49.7 | 5.0 | 24.6 | 20.8 |
| 2B · 1 | 34.2 | 26.1 | 15.0 | 24.7 |
| 2B · 2 | 25.0 | 43.6 | 13.2 | 18.2 |
| P2 | 78.3 | 11.8 | 4.9 | 5.0 |
| P1 | 55.0 | 25.0 | 10.1 | 10.0 |
| 3 | 34.3 | 42.1 | 23.6 | 0.0 |

</div>

較早的多語訓練仍會影響第三階段繼承的權重。部分影片以來源代碼代替真實手語者編號，姿勢預處理也有差異。不能假設所有組別都做到手語者互斥，或已統一修正手臂幾何。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="phone-log"><time datetime="2026-12-09">12 月 9 日</time><span>我在手機打了「食飯」</span></h2>

虛擬人一舉手，半隻手掌就出了畫面。另一次，字幕變成了「食飯屋企屋企」。

<figure id="phone-tests">
<div class="od-grid" style="--cols:3">
<a class="od-photo" href="/images/opendeaf/supper.webp"><span class="od-label">食飯</span><img src="/images/opendeaf/supper-read.webp" alt="手機上顯示「食飯」。虛擬人抬起左臂，手掌在畫面頂部被截去。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/meal.webp"><span class="od-label">屋企屋企</span><img src="/images/opendeaf/meal-read.webp" alt="虛擬人兩隻手指向自己，字幕寫着「食飯屋企屋企」，進度是 0.8／0.9 秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/water.webp"><span class="od-label">飲水</span><img src="/images/opendeaf/water-read.webp" alt="手機顯示「飲水」和 4.6 秒的進度條，一隻手在胸前。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
</figure>

<details class="od-notes" id="outtake-notes">
<summary>畫面外的雙手，還有一句長達 11.8 秒的字幕</summary>

<figure id="outtakes">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/fallback.webp"><span class="od-label">12 月 8 日 23:10</span><img src="/images/opendeaf/fallback-read.webp" alt="早期的圓形角色再次出現，舉起雙手，進度條顯示零秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/speechless.webp"><span class="od-label">12 月 9 日 18:09</span><img src="/images/opendeaf/speechless-read.webp" alt="字幕叫角色舉起雙手，畫面底部的字幕後面只露出頭頂。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
<figcaption>左圖是圓形角色重現。右圖叫他舉高雙手，過了 2.8 秒，字幕後方只見他的頭頂。截圖只記錄現象，這兩格都沒有留下足以追查成因的紀錄。</figcaption>
</figure>

「飲水」的進度條有 4.6 秒。到 12 月 10 日，一整句話播了 11.8 秒。當時我很高興角色終於能動得久一點，但看的人能不能跟上，還沒測過。

<figure id="long-clip">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/long.webp"><span class="od-label">12 月 10 日・11.8 秒</span><img src="/images/opendeaf/long-read.webp" alt="畫面停在第 11.8 秒，兩行字幕說我們會繼續改善長句手語。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="vae-training"><time datetime="2026-12-08">12 月 8 日</time><span>手部誤差 8.58 毫米</span></h2>

12 月 8 日凌晨 1 時 39 分，六分支 MotionVAE 寫下第 **30,000** 步的存檔。驗證紀錄上，身體關節誤差 **4.93 毫米**，手部 **8.58 毫米**，接觸判定 F1 為 **0.617**。這幾個數字漂亮到令我想回頭看一次量度程式。

量身體時，程式扣掉髖部的位置。量每隻手時，則扣掉**那隻手的手腕位置**。這代表手形即使重建得很漂亮，整隻手也可以放錯地方。

<figure id="curve">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/curve.webp"><span class="od-label">12 月 8 日・驗證紀錄</span><img src="/images/opendeaf/curve-read.webp" alt="原來的訓練曲線，身體和手部誤差逐步下降，接觸判定 F1 波動較大。" width="3613" height="1302" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>當日的訓練圖。</b> 距離按可見、經估算的關節計算。穿模抽查錄得零，只代表指定檢查點的結果，無法排除所有網格相交。</figcaption>
</figure>

<details class="od-notes" id="train-vae">
<summary>MotionVAE 怎樣訓練？每幀由 385 個數值壓到 112 個</summary>

編碼器讀入從影片估算的姿勢。解碼器只能看壓縮後的表示，任務是把同一段動作還原。我們保留每幀的時間位置，所以三秒鐘、每秒 30 幀的動作，壓縮後還有 90 幀。

根節點有三個座標，55 根骨骼各用六個數值表示旋轉，另有 52 個表情權重，合共 385 個輸入。每幀仍然保留一個潛向量。六個分支各有可見度遮罩，避免把沒有量到的姿勢當成靜止。

<div class="od-scroll" tabindex="0" role="region" aria-label="MotionVAE 各分支的維度">

| 分支 | 輸入 | 潛向量 |
| --- | ---: | ---: |
| 身體和根節點 | 135 | 32 |
| 左手指 | 90 | 32 |
| 右手指 | 90 | 32 |
| 面部和下顎 | 49 | 12 |
| 視線 | 20 | 3 |
| 舌頭 | 1 | 1 |
| **總計** | **385** | **112** |

</div>

每個分支有四層編碼器、四層解碼器，模型合共 9,695,577 個參數。第一塊有三幀，之後每塊六幀，注意力窗口為 64 幀。單鏡頭面部擷取器沒有提供伸舌標記。Blender 能控制舌頭，只能證明角色有這個功能。解碼後的伸舌數值還沒有經過語言學驗證。

我們把重建的關節位置、旋轉和表情逐項跟觀測值比較，另外檢查接觸和穿模，並以 KL 散度約束潛在分佈。手指方向可以很接近，指尖卻碰不到面頰。[看固定鏡頭的對照圖。](#view-side)

<h3 id="codec-pool">三萬步用了哪些動作？</h3>

1C 階段的資料池有 **8,148** 段。訓練用 **7,061** 段，驗證 857 段，測試留起 230 段。訓練部分有 3,928 段來自 [LC-HKSLT](https://huggingface.co/datasets/fletcherjiang/LC-HKSLT)，2,274 段來自 [ASL Citizen](https://www.microsoft.com/en-us/research/project/asl-citizen/)，859 段來自 [How2Sign](https://how2sign.github.io/)。後兩者屬美國手語。不同語言的肩臂動作可以幫助訓練編解碼器，但不能拿美國手語詞條為香港手語用詞作準。

我們從影片估算三維骨架。鏡頭可以看漏一隻手指，把左右手認反，或者判錯深度。即使重建完全準確，這些估算誤差也會原封不動留下來。

<figure id="fingers-11k">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/digits.webp"><span class="od-label">1C・右手・約 11,000 步的測試</span><img src="/images/opendeaf/digits-read.webp" alt="三排右手骨架，以手掌對齊，用五種顏色標出手指。" width="2475" height="1380" loading="lazy" decoding="async"></a>
</div>
<figcaption>保留下來的手指診斷圖。對齊掌心容易看清手指相對動作，同時會丟掉手掌所在位置。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="long-sequence">
<summary>長句的手臂失控後，怎樣改訓練？</summary>

我第一次試長句，約一秒半就播完，連自己也追不上。我們找到了 64 個詞元的輸入上限，還有一個未能按句長調節的時長預測器。於是開始試按分句安排播放節奏。

這又暴露了另一個問題。給生成器多一點時間，手臂反而可能慢慢失控。可以看看第一組右下角的骨架。

<figure id="drift">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/collapse.webp"><span class="od-label">12 月 8 日 00:35・1B v2.1 第 25,000 步</span><img src="/images/opendeaf/collapse-read.webp" alt="早期長句測試，下排手臂逐漸扭成不合理的姿勢。" width="1950" height="832" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/stabilized.webp"><span class="od-label">12 月 8 日 19:52・1C 第 40,000 步</span><img src="/images/opendeaf/stabilized-read.webp" alt="後期兩排骨架中，雙手留在上半身附近。" width="1950" height="832" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>當日長句測試的連續截圖。</b> 上排是香港手語任務，下排是美國手語任務，各自按播放時間取樣。末段動作相近，也可能表示動得太少。</figcaption>
</figure>

到了 1C 階段，我們讓各段動作帶有不同程度的雜訊，讓網絡練習接續不完美的前文。同時也換了手部模型、遮罩和資料處理方式。下列三次量度顯示問題縮小了，無法單獨歸功於其中一項改動。

<figure id="speed" class="od-chart od-board">
<h4>手腕到底移動得有多快？</h4>
<span class="od-unit">長句測試中，整段平均腕速最高的一段・米／秒・刻度 0 至 14</span>
<div class="od-row" data-series="b"><span>1B v2.1 · 25,000</span><span class="od-rail" aria-hidden="true"><i style="--length:95.893%"></i></span><strong>13.425</strong></div>
<div class="od-row" data-series=""><span>1C · 15,870</span><span class="od-rail" aria-hidden="true"><i style="--length:2.971%"></i></span><strong>0.416</strong></div>
<div class="od-row" data-series="a"><span>1C · 40,000</span><span class="od-rail" aria-hidden="true"><i style="--length:4.357%"></i></span><strong>0.610</strong></div>
<figcaption>每段先算兩手腕的平均速度，再取各段之中最高的平均值。早期報告用的是中途讀數，最後一行才是完成訓練後的結果。這項檢查能找出失控動作，無法判斷用詞是否正確。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="rig"><time datetime="2026-12-07">12 月 7 日</time><span>替角色加一個下顎關節</span></h2>

初版角色的下排牙齒跟着頭骨走。我用 [Blender MCP](https://github.com/ahujasid/mcp-for-blender) 試做第二版，加了獨立下顎關節，全身共有 55 根骨骼、52 個表情控制項。頭髮剪短，方便看清眉毛。

<figure id="rig-surfaces">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/design.webp"><span class="od-label">面部</span><img src="/images/opendeaf/design-read.webp" alt="第二代角色的斜側面，短髮、深色淨色上衣。" width="1300" height="1150" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/mesh-face.webp"><span class="od-label">面部網格</span><img src="/images/opendeaf/mesh-face-read.webp" alt="同一角色眼、口、下顎和頸部的三角形網格。" width="1300" height="1150" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/arm.webp"><span class="od-label">左手</span><img src="/images/opendeaf/arm-read.webp" alt="左手平伸的靜止綁定姿勢特寫。" width="1280" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/mesh-hand.webp"><span class="od-label">左手網格</span><img src="/images/opendeaf/mesh-hand-read.webp" alt="同一隻手每個指關節周圍的網格。" width="1280" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>用當日的角色檔案，在 12 月 15 日重新渲染。</figcaption>
</figure>

<details class="od-notes" id="rig-build">
<summary>Blender 第二代角色的 55 根骨骼和 52 個表情控制項</summary>

初代人形角色映射了 54 根骨骼。我們需要第 55 根，缺的偏偏是下顎。牙齒跟頭骨綁在一起，「鼓起面頰」和「左邊抿嘴」兩個控制項，竟然用同一種方式移動同一批頂點。

12 月 7 日，我們做了 **OpenDeaf Rig v2**。我們用 [Blender MCP](https://github.com/ahujasid/mcp-for-blender) 探索設計。能夠重現的製作過程記錄在 Python 腳本裏，由 Blender 5.2 建立骨架和匯出模型。製作清單記錄了 119 項 CC0 素材，包括 MakeHuman 資產。頭髮剪短，衫用淨色，好讓人看清眉毛，以及胸前每一隻手指。

匯出的角色有 55 根人形骨骼、52 個面部控制項，下顎有獨立關節，舌頭也可獨立控制。左右手解碼器各有 22 個自由度。第一個想仔細檢查的地方很小，就是拇指與食指的指腹。

在預先設定的捏合姿勢，幾何檢查量到兩隻手各自的指腹間距約 **0.16 毫米**。這個數字只描述該網格在指定姿勢下的間距。如果兩個手語詞只差在有沒有接觸，觀眾能否一眼分辨，仍要請人實際看。

<figure id="studio-archive">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/blender.webp"><span class="od-label">12 月 8 日・當時的測試拼圖</span><img src="/images/opendeaf/blender-read.webp" alt="上排是舊角色的骨架轉換、重建和生成。下排依次是第二代角色、面部、下顎、指腹捏合，右下方是舊版手機畫面。" width="2970" height="1408" loading="lazy" decoding="async"></a>
</div>
<figcaption>看下排 f 至 i 圖，Blender 裏的下顎可以張開，拇指也能碰到食指。圖中 CC0/MIT 是當時骨架專案的標記。本文沒有發佈權重。右下角 j 圖仍是上一代角色。247 毫秒來自有伺服器參與的測試，手機本機生成的速度還未量過。</figcaption>
</figure>

<figure id="full-rig">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/full.webp"><span class="od-label">第二代・全身靜止姿勢</span><img src="/images/opendeaf/full-read.webp" alt="第二代虛擬人正面全身 T 字姿勢，深藍上衣、牛仔褲和鞋。" width="1240" height="1152" loading="lazy" decoding="async"></a>
</div>
<figcaption>使用當時的匯出檔重新渲染。VRM 檔為 3,829,132 位元組。檔案細了，手機實時表現還要另外量度。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="rotations">
<summary>讓靜止關節動起來的兩行程式</summary>

在訓練**之前**，我們會把估算所得的 3D 動作平滑化。若連續兩幀的姿勢完全相同，相對旋轉應該是零。當時的程式，卻可以把原地不動的關節變成兩倍角度。

第一行已經計出 Rᵀ。舊寫法的 `ji` 把它再轉置一次。兩幀同為 R，算出來便是 R²，原本要求的則是 RᵀR。兩幀同為 30°，竟會讀成變了 60°。

```python
rots_t = np.swapaxes(dense_rots, -1, -2)
# Before
rel = np.einsum("tbji,tbjk->tbik", rots_t, dense_rots[nb])
# After
rel = np.matmul(rots_t, dense_rots[nb])
```

12 月 7 日 10:11 修正，重新處理動作資料。8,500 段估算結果中，8,148 段通過下一版資料檢查。訓練程式可以非常認真地學懂我們預先犯下的錯。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="wrists"><time datetime="2026-12-06">12 月 6 日</time><span>手指向旁邊屈</span></h2>

我們用 OD3M 格式把動作傳到 iOS 程式。我把同一幀交給 RealityKit 播兩次。兩套骨架的手指在靜止時朝向不同，直接套用角度，手指就會向旁邊屈。按每根骨骼的原始方向換算，手指就彎對了。

<figure id="retarget">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/before.webp"><span class="od-label">修正前</span><img src="/images/opendeaf/before-read.webp" alt="雙手在肩旁，手指向兩邊歪折、互相交疊。" width="640" height="640" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/after.webp"><span class="od-label">同一幀，修正後</span><img src="/images/opendeaf/after-read.webp" alt="同一對舉起的手，經靜止骨架座標轉換後重畫。" width="640" height="640" loading="lazy" decoding="async"></a>
</div>
</figure>

<details class="od-notes" id="pilot">
<summary>重播、重建、生成有甚麼不同？四張先導實驗原圖</summary>

當晚七時四十八分，我存了四張圖。它們看來那麼相似，如果我拿第一對圖來介紹第二對的能力，恐怕很容易令人信服。這樣做會完全搞錯實驗。

第一對圖中，模型已經看過整個動作。我們從留起的片段估算出一串姿勢，交給變分自編碼器 **MotionVAE**。它要把每一幀壓縮成較短的一串數值，再把動作還原。以下是第 30 幀。

<figure id="pilot-vae">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/original-30.webp"><span class="od-label">輸入・第 30 幀</span><img src="/images/opendeaf/original-30-read.webp" alt="早期角色呈現參考姿勢，雙手在胸前交疊。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/recovered-30.webp"><span class="od-label">MotionVAE・第 30 幀</span><img src="/images/opendeaf/recovered-30-read.webp" alt="經 6,000 步訓練的先導模型重建同一姿勢，雙手位置略有改動。" width="512" height="512" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>早期四分支 MotionVAE。</b> 兩張都是虛擬人畫面。左圖呈現估算所得的姿勢，估算本身也會有誤差。原來的鏡頭截去了額頭。</figcaption>
</figure>

第二對圖來自另一個模型。起點是一段文字和隨機雜訊。Transformer 學習每一步應往哪個方向走，逐漸把雜訊變成壓縮後的姿勢序列。我們用**條件流匹配**（CFM）來訓練它。**DiT** 指所用的 Transformer 架構。最後由訓練好的 VAE 解碼器把結果轉成關節和表情。

<figure id="pilot-cfm">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/flow-20.webp"><span class="od-label">生成・第 20 幀</span><img src="/images/opendeaf/flow-20-read.webp" alt="早期 CFM 生成的第 20 幀，雙手在胸前分開。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/flow-60.webp"><span class="od-label">生成・第 60 幀</span><img src="/images/opendeaf/flow-60-read.webp" alt="同一段生成動作的第 60 幀，其中一邊手掌橫過胸前。" width="512" height="512" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>早期 CFM，同一段生成動作的兩個時刻。</b> 這是 12 月 6 日的先導實驗。單看靜止畫面，無法確定觀眾能否看懂原意。</figcaption>
</figure>

程式還有第三種做法。有經過覆核的錄影，或者預先設計好的姿勢，就可以直接播放。示範時應當讓觀眾知道正在用哪一條路。一次漂亮的重播，很難預告輸入下一句會怎樣。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="finger-tests">
<summary>第一版 iOS 畫面和手指實驗室</summary>

12 月 6 日，我在 iOS 模擬器試跑 SwiftUI 應用程式。家裏的 DGX Spark 負責運算，經本地服務串流動作。最初的角色像幾件桌上玩具拼在一起。到十一時多，他有了頭髮、恤衫和手指。畫面下面仍是同一句「屋企食飯」。

<figure id="phone">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/ios-starter.webp"><span class="od-label">07:35</span><img src="/images/opendeaf/ios-starter-read.webp" alt="深色 iOS 模擬器內，綠色簡化人偶下方顯示「屋企食飯」。" width="1206" height="2622" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/ios-human.webp"><span class="od-label">11:09</span><img src="/images/opendeaf/ios-human-read.webp" alt="同一句字幕配上初代人形角色，畫面有播放、重播和速度鍵。" width="1206" height="2622" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>同一句字幕，兩個版本。</b> 舊介面顯示的是單次測試時間，神經網絡運算在手機以外進行。早期人形角色改自 UCF／Google VALID，<a href="#credits">出處見文末</a>。</figcaption>
</figure>

於是程式裏多了一間小小的手指實驗室。「食指中間那一節屈曲 100 度」比「正確地打出食飯」容易除錯得多。至少我知道其餘哪些關節應該保持不動。

<figure id="controls">
<div class="od-grid" style="--cols:3">
<a class="od-photo" href="/images/opendeaf/open.webp"><span class="od-label">張開</span><img src="/images/opendeaf/open-read.webp" alt="雙手打開，檢查掌心。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/bend.webp"><span class="od-label">食指 100°</span><img src="/images/opendeaf/bend-read.webp" alt="命令食指的近端指間關節屈曲 100 度。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/pinch.webp"><span class="od-label">捏合</span><img src="/images/opendeaf/pinch-read.webp" alt="雙手拇指和食指相對，測試捏合。" width="640" height="640" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>三個人手設定的測試姿勢。</b> 100° 是輸入指令，實際顯示的角度要另行量度。</figcaption>
</figure>

<figure id="finger-traces">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/joints.webp"><span class="od-label">12 月 6 日 16:43</span><img src="/images/opendeaf/joints.webp" alt="兩排不同視角的彩色手部關節軌跡。" width="1500" height="600" loading="lazy" decoding="async"></a>
</div>
<figcaption>把關節畫成彩色線條，比單看有光影的皮膚容易找出側向彎曲。</figcaption>
</figure>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<h2 id="first-day"><time datetime="2026-12-05">12 月 5 日</time><span>第一頓飯</span></h2>

我打了「we eat dinner at home」。當時找不到配對的手語錄影，右邊的播放區一片空白。整個示範就只有左邊那格黃色字幕。

<figure id="dinner">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/chat.webp"><img src="/images/opendeaf/chat-read.webp" alt="Family Chat 把「we eat dinner at home」顯示為字幕，旁邊提示沒有相符的錄影片段。" width="1494" height="1082" loading="lazy" decoding="async"></a>
</div>
</figure>

初版網頁有一個意外的優點。找不到對應的錄影，播放欄便會留空。我知道程式在哪裏失敗。換成 3D 角色後，即使系統早已不知道下一句怎樣表達，角色還是可以繼續動。

我在香港做 OpenDeaf，希望家中用香港手語的人回覆時，可以先看看程式怎樣理解，自己決定何時讓手機讀出。目標是免費、離線、雙向溝通。這三段示範用的是 Spark，模型權重尚未公開。

<details class="od-notes" id="next">
<summary>下一步想和聾人手語使用者一起測試甚麼？</summary>

我想讓同一個粵語模型服務三種場合。每一種，都要有自己的驗收方法。

**在家裏**，先徵得同意，試少量來回對話。換一個人回家，說到一半改時間，讓家人決定是否在裝置上保存慣用手勢。輪到使用手語的人回覆時，先把程式理解的內容交給本人，可以修改、重播，確認才讀出。

**公共服務**，先做經人手覆核的預錄公告。「預約改到星期五」和「星期五的預約取消了」，兩段動畫都可以很流暢。看的人要能夠分清是哪一件事。實際服務應保留原文，只在參與者同意的理解測試中暫時遮去字幕。

**新聞**，先跟傳譯員離線研究更正數字、交代消息來源和轉換話題的時刻。逐項記下語音何時提供足夠資訊，手語又何時把意思交代清楚。測試時預留整集未見過的新聞，條件許可亦預留未在訓練中出現的傳譯員。有了這些證據，才談直播。

下一輪我想先訓練文字模型。保留 3.07 億參數的編碼器，讓標記器可以明確標出新詞段的起點，再把每項事實連到所屬事件。用另一批經獨立標註的說話，跟現有模型直接比較，三個場景分開報告。三萬段轉寫先留着，等我們對「一個例子」應該包含甚麼有共識才繼續。

<figure id="last-frame">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/cover.webp"><span class="od-label">12 月 15 日・MotionVAE 重建</span><img src="/images/opendeaf/cover-read.webp" alt="合成動作重建後的正面全景。角色低頭，兩手舉起，左右手形不同。" width="1920" height="1080" loading="lazy" decoding="async"></a>
</div>
<figcaption><b>回到第 30 格。</b> 這是前面那組合成測試的重建結果。將來，我想在這樣的畫面下，放一道真正有意思的問題。</figcaption>
</figure>

動作方面，我希望取得授權，先從 50 至 100 個現有詞條開始，選一些只差手形、掌向、位置、動作或雙手配合的詞對。原片和虛擬人分開看，不顯示答案。請以香港手語溝通的聾人說說看到了甚麼，容許回答「看不清楚」，記下哪兩個詞最容易混淆。單詞只是起點。句子還牽涉語法、空間、表情和節奏。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="build-log">
<summary>訓練存檔和開發時間線・12 月 15 日至 5 日，香港時間</summary>

<p class="od-note">香港時間（UTC+8），精確至分鐘。程式用提交時間，畫面用存入紀錄的時間，可能跟手機時鐘略有不同。測試報告的時間也可能比儲存圖片早一分鐘。訓練取模型存檔的時間戳，報告取寫檔時間，兩者都無法精確指出顯示卡何時停機。每輪訓練各自計步。</p>

<ol class="od-log">
<li><time datetime="2026-12-15">12 月 15 日<small>19:02–19:10</small></time><span><b>回到晚飯那句。</b>19:02 儲存首七句的結果。19:10 加測六個變體，核對訓練資料中時間標記的次序。全程沒有改動模型。</span></li>
<li><time datetime="2026-12-15">12 月 15 日<small>17:31–18:24</small></time><span><b>本文的對照實驗。</b>事實抽取報告 17:31，標點對照 17:34，重新以 Blender 渲染 18:14 至 18:16，新聞動作預測報告 18:17，連句測試報告 18:24。</span></li>
<li><time datetime="2026-12-15">12 月 15 日<small>03:59–15:55</small></time><span><b>固定標註名單。</b>5,000 步的 base 編碼器檔案時間是 03:59，遷移測試報告 05:11，三萬段清單 11:06，試標草稿報告 14:39，盲測預測封存報告 15:55。</span></li>
<li><time datetime="2026-12-14">12 月 14 日<small>01:55–21:40</small></time><span><b>重整粵語語料。</b>01:55 寫出第一版語料報告，13:55 儲存 Whisper 測試，21:40 儲存香港文字清單。</span></li>
<li><time datetime="2026-12-13">12 月 13 日<small>01:57–23:48</small></time><span><b>試小型文字模型。</b>01:57 提交首批輕量模型接駁結果，20:15 提交第三階段資料盤點，23:48 儲存 Mac 離線重播報告。</span></li>
<li><time datetime="2026-12-12">12 月 12 日<small>17:34–23:33</small></time><span><b>重算成績。</b>17:34 提交訓練履歷。21:25 和 23:33 分別提交評分檢查和相同運算次數的比較（<code>2d7bf35</code>、<code>f2c8b64</code>）。</span></li>
<li><time datetime="2026-12-11">12 月 11 日<small>15:29–15:39</small></time><span><b>抽出句子規劃。</b>提交 Qwen3 規劃轉接器，以及第一份保留集與動作測試（<code>273ca24</code>、<code>82b86be</code>）。有了這一步，未渲染也能先檢查句意。</span></li>
<li><time datetime="2026-12-10">12 月 10 日<small>07:24–13:39</small></time><span><b>老師與學生。</b>第三階段於 07:24 存下第 10,000 步，Shortcut 學生模型於 13:39 存下第 1,200 步。相關蒸餾程式遲三分鐘才提交，不能只靠提交時間推算訓練時間。</span></li>
<li><time datetime="2026-12-09">12 月 9 日<small>09:58–19:32</small></time><span><b>四輪訓練。</b>2B 加入日常手語。10:12 日誌去到第 16,483 步，我們選回 09:58 的第 15,000 步續訓，12:25 再存下 6,500 步。先做詞彙 P2（16:47，8,000 步），再做姿勢錨點 P1（19:32，5,000 步）。</span></li>
<li><time datetime="2026-12-08">12 月 8 日<small>01:39–22:25</small></time><span><b>凍結動作編解碼器。</b>1C 的 VAE 於 01:39 完成 30,000 步，CFM 在 18:52 存下第 40,000 步。2A 用 11,813 段素材重新訓練生成器，包括 3,665 段 HKU-HKSLLEX。計劃是 60,000 步，實際在 22:25 存下第 35,000 步。</span></li>
<li><time datetime="2026-12-07">12 月 7 日<small>08:23–23:43</small></time><span><b>重來。</b>1B 的 VAE 和 CFM 於 08:23、09:40 存檔。10:11 修正旋轉平滑（<code>2f97f92</code>），18:36 提交第二代骨架檢查（<code>331de03</code>）。重做的 1B v2.1 在 22:22 和 23:43 存檔。兩輪各有 20,000 步 VAE 和 25,000 步 CFM。</span></li>
<li><time datetime="2026-12-06">12 月 6 日<small>07:35–19:48</small></time><span><b>手機與初試。</b>07:35 有模擬器畫面。16:16 提交每秒 30 幀、55 根骨骼的新路線。第一輪 VAE 和 CFM 各跑 6,000 步，分別於 19:34 和 19:45 存檔，19:48 有四張測試圖。</span></li>
<li><time datetime="2026-12-05">12 月 5 日<small>11:52–17:35</small></time><span><b>家庭對話。</b>11:52 首次提交（<code>657a1a2</code>），12:58 改名 OpenDeaf。17:35 留下黃色晚飯字幕。首個原型採用每秒 24 幀的姿勢格式。</span></li>
</ol>

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<p class="od-note" id="credits"><a href="/images/opendeaf/evidence.json">實驗紀錄・JSON</a>。內含 15 個動作模型存檔的時間及 SHA-256 摘要、訓練數量、評估表、61 幀量度值、<a href="/images/opendeaf/dinner.json">十三句晚飯試例</a>的檔案摘要和圖片索引。當中 11 個權重檔案已重新核對，另外四個沿用上次審核的摘要。讀者可以查算數字、辨認版本。檔案不含訓練素材，亦不足以重跑非公開模型。</p>

<details class="od-notes" id="check-results">
<summary>用 Python 核對三個結果</summary>

將上面兩份檔案以 `evidence.json` 和 `dinner.json` 的檔名放在同一個資料夾，用 Python 3 在該處執行以下程式。它先按實驗紀錄裏的摘要核對晚飯檔案，再印出例句數量（13）、多計的命中次數（35），以及兩隻手在第 30 幀和整段 61 幀的平均誤差，單位是毫米。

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

預期依次看到 `13`、`35`、`left 39.81 21.37` 和 `right 18.91 24.17`。這段程式可以核對計算，觀眾是否看懂仍要另外測試。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>

<details class="od-notes" id="sources">
<summary>資料來源、兩代虛擬人和 40 張圖片</summary>

24 張舊圖包括程式畫面、骨架測試、訓練曲線和連續動作圖。放大後是移除檔案元資料的無損 WebP 版本。其餘 16 張是 12 月 15 日從第二代角色的匯出檔，用 Blender 命令列重新渲染。雙手練習是我設計的。截圖展示測試句，文中沒有任何私人對話的畫面。

片頭三段示範和早期手機畫面的角色 `Asian_M_1_Casual` 來自中佛羅里達大學和 Google 的 [VALID](https://github.com/google/valid-avatar-library)。原角色由 Tiffany D. Do 建模，詳見 [Do 等人 2023 年的論文](https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1248915/full)。原始庫的 [MIT 授權](https://github.com/google/valid-avatar-library/blob/main/LICENSE) 標示 © 2022 Tiffany Do。[TLTMedia](https://github.com/TLTMedia/valid-vrm-avatars) 提供 VRM 轉檔及 ARKit 表情形變，其發佈頁列明 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。我們縮小貼圖、移除未用的形變目標，並為角色擺姿勢。12 月 6 至 10 日的 iOS 截圖中，人形角色仍是這一版。12 月 15 日重做的對照圖才用第二代骨架。VRM 內嵌條款與原始碼庫的說明有差異，所以這裏只展示歷史靜態畫面，不提供模型檔。

第二代角色的製作素材採用 CC0，包括 MakeHuman 素材。文字實驗使用上文連結的語料，包括 K. K. Luke 及 May L. Y. Wong 的 HKCanCor（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。粵語語料各自有使用條款，個別來源的研究授權不涵蓋整個資料集。

<p class="od-return"><a href="#stack">↑ 回到模型流程圖</a></p>
</details>
