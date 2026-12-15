---
title: "用 DGX Spark 跑 OpenDeaf"
date: "2026-12-15"
summary: "我輸入「我想食豆腐花」，看看 3D 虛擬人怎樣用香港手語表達。三段示範都在 DGX Spark 本機運行。"
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "Blender"]
pinned: true
draft: false
---

<h2 id="dinner-reading"><time datetime="2026-12-15">12 月 15 日</time><span>晚飯幾點？</span></h2>

> 今晚返屋企食飯，七點，唔係六點。

我們用 [mmBERT-base](https://huggingface.co/jhu-clsp/mmBERT-base) 標記粵語句子。它把**七點**當成原定時間。我把兩個數字對調，它又選了六點。

我翻查了 2,160 句合成訓練例句。當中有 210 句同時標了兩個時間，**每次都是舊時間在前**。整批例句沒有一句用過「唔係」。[看 13 句實測](/images/opendeaf/dinner.json)

### 左手腕偏了 12.8 厘米

我編了一段 61 幀的動作，交給 MotionVAE 壓縮再還原。下圖是用 Blender 畫出的第 30 幀。這個測試姿勢沒有指定的手語意思。

<div id="replay" class="od-compare" data-od-compare>
<div class="od-choices" data-od-choices role="group" aria-label="選擇重建角度" hidden><button type="button" value="side" aria-controls="view-side">側面</button><button type="button" value="body" aria-controls="view-body">身體</button><button type="button" value="face" aria-controls="view-face">面部</button><button type="button" value="left" aria-controls="view-left">左手</button><button type="button" value="right" aria-controls="view-right">右手</button></div>
<figure data-od-view="side" id="view-side">
<div class="od-grid " style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-side.webp"><span class="od-label">側面・輸入</span><img src="/images/opendeaf/input-side-read.webp" alt="側面看，左手指尖貼近面頰，頭部抬起。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-side.webp"><span class="od-label">側面・重建</span><img src="/images/opendeaf/output-side-read.webp" alt="重建後頭部向下，左手腕遠離面部。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>留意指尖和面頰之間的空隙。手腕的偏移量以骨架根部為基準。</figcaption>
</figure>
<figure data-od-view="body" id="view-body">
<div class="od-grid " style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-body.webp"><span class="od-label">身體・輸入</span><img src="/images/opendeaf/input-body-read.webp" alt="正面看，雙臂舉起，頭部向前。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-body.webp"><span class="od-label">身體・重建</span><img src="/images/opendeaf/output-body-read.webp" alt="雙手仍然舉起，頭部降低，手肘伸得更直。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>對齊髖部後，22 個身體關節平均偏差 34.1 毫米。</figcaption>
</figure>
<figure data-od-view="face" id="view-face">
<div class="od-grid " style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-face.webp"><span class="od-label">面部・輸入</span><img src="/images/opendeaf/input-face-read.webp" alt="輸入姿勢提眉、張口、平視。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-face.webp"><span class="od-label">面部・重建</span><img src="/images/opendeaf/output-face-read.webp" alt="解碼後仍然提眉，頭部和目光卻向下。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>內眉上提的權重由 0.750 降至 0.668，取值範圍是 0 至 1。</figcaption>
</figure>
<figure data-od-view="left" id="view-left">
<div class="od-grid " style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-left.webp"><span class="od-label">左手・輸入</span><img src="/images/opendeaf/input-left-read.webp" alt="左手食指、中指伸出，無名指屈曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-left.webp"><span class="od-label">左手・重建</span><img src="/images/opendeaf/output-left-read.webp" alt="重建後左手無名指橫向伸出掌前。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>留意向外伸的無名指。對齊手腕後，20 個量度點平均偏差 39.8 毫米。</figcaption>
</figure>
<figure data-od-view="right" id="view-right">
<div class="od-grid " style="--cols:2">
<a class="od-photo" href="/images/opendeaf/input-right.webp"><span class="od-label">右手・輸入</span><img src="/images/opendeaf/input-right-read.webp" alt="右手食指伸出，其他手指分別屈曲。" width="1120" height="960" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/output-right.webp"><span class="od-label">右手・重建</span><img src="/images/opendeaf/output-right-read.webp" alt="重建後右手食指仍向上，其他手指彎曲程度有變。" width="1120" height="960" loading="lazy" decoding="async"></a>
</div>
<figcaption>對齊手腕後，右手這一幀平均偏差 18.9 毫米。</figcaption>
</figure>
</div>

<details>
<summary>看完整 61 幀的左右手誤差</summary>
<figure class="od-chart od-board od-trace" id="hand-trace">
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
</details>

**聽到聲音，能否猜準下一個動作？** 我用 12 段 TVB 新聞，預測傳譯員雙腕在未來 0.4 秒會移動多遠。最後三集用來測試，單看之前的動作，比加上聲音和字幕稍準。

### 三萬段轉寫，為甚麼停了標註？

有一段 [WenetSpeech-Yue](https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Yue) 轉寫講了三件事。表格問「邊個做？」，卻只留一格。

三萬段裏試標了 500 段，有 496 份完整的機器草稿，還沒有正式標記。下一輪先分開事件，再標清楚哪個時間被否定。家人約食飯、診所改期、新聞更正都用得着。

<h2 id="speech"><time datetime="2026-12-14">12 月 14 日</time><span>句首多了幾個英文字母</span></h2>

試了 112 段[粵語錄音](https://huggingface.co/datasets/ASLP-lab/WSYue-ASR-eval)，Whisper 有 107 次在句首多打了英文字母。關掉時間碼預測再跑，英文字母全消失了，字錯率由 41.69% 降到 15.00%。這批錄音刻意多選了「唔好」、「未」這類字眼。

<h2 id="corpus"><time datetime="2026-12-13">12 月 13 日</time><span>兩欄字幕，原來一樣</span></h2>

我以為「粵語」和「繁體中文」兩欄，能讓模型學到同一段手語的兩種說法。逐段數過，6,153 段連續手語訓練片中，撇除標點和字形等差異，只有 **3 段**有不同寫法。有個匯入程式直接把整欄抄了過去。

<h2 id="scoring"><time datetime="2026-12-12">12 月 12 日</time><span>我多計了 35 次命中</span></h2>

72 個詞，每個詞生成三次，再由電腦看動作猜是哪個詞。我發現評分程式偷看了答案。它借用了正確示範的片長，甚至知道哪一幀看不見哪一隻手指。

<figure class="od-chart" id="score-bars">
<span class="od-unit">電腦猜中詞語的次數，共 216 次</span>
<div class="od-row" data-series="b"><span>知道片長和遮擋位置</span><span class="od-rail" aria-hidden="true"><i style="--length:29.630%"></i></span><strong>64 / 216</strong></div>
<div class="od-row" data-series=""><span>只知道片長</span><span class="od-rail" aria-hidden="true"><i style="--length:14.352%"></i></span><strong>31 / 216</strong></div>
<div class="od-row" data-series="a"><span>兩項都不知道</span><span class="od-rail" aria-hidden="true"><i style="--length:13.426%"></i></span><strong>29 / 216</strong></div>
<figcaption>三次評分都用同一批生成動作。這是電腦配對測試，沒有量度觀眾的理解程度。</figcaption>
</figure>

拿走兩個提示，同樣只准運算四次，原模型中 **47 次**，用來加速的 Shortcut 蒸餾版只中 **29 次**。我後來修正了訓練程式的時間錯配，還未重新訓練。

<h2 id="planning"><time datetime="2026-12-11">12 月 11 日</time><span>先看模型怎樣讀句子</span></h2>

我把句子分析從動畫程式拆出來。以後角色指錯人，可以先查文字模型把誰當成了動作對象。

<h2 id="generator"><time datetime="2026-12-10">12 月 10 日</time><span>第三階段的動作模型</span></h2>

第三階段用了 18,435 段訓練片。[Qwen3-4B](https://huggingface.co/Qwen/Qwen3-4B) 讀文字，約 3,100 萬參數的 CFM DiT 生成動作，再由 MotionVAE 解碼成關節旋轉和表情。

<h2 id="phone-log"><time datetime="2026-12-09">12 月 9 日</time><span>我在手機打了「食飯」</span></h2>

虛擬人一舉手，半隻手掌就出了畫面。另一次，字幕變成了「食飯屋企屋企」。

<figure id="phone-tests">
<div class="od-grid" style="--cols:3">
<a class="od-photo" href="/images/opendeaf/supper.webp"><span class="od-label">食飯</span><img src="/images/opendeaf/supper-read.webp" alt="手機上顯示「食飯」。虛擬人抬起左臂，手掌在畫面頂部被截去。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/meal.webp"><span class="od-label">屋企屋企</span><img src="/images/opendeaf/meal-read.webp" alt="虛擬人兩隻手指向自己，字幕寫着「食飯屋企屋企」，進度是 0.8／0.9 秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/water.webp"><span class="od-label">飲水</span><img src="/images/opendeaf/water-read.webp" alt="手機顯示「飲水」和 4.6 秒的進度條，一隻手在胸前。" width="924" height="2000" loading="lazy" decoding="async"></a>
</div>
</figure>

<h2 id="vae-training"><time datetime="2026-12-08">12 月 8 日</time><span>手部誤差 8.58 毫米</span></h2>

MotionVAE 用了 [LC-HKSLT](https://huggingface.co/datasets/fletcherjiang/LC-HKSLT)、[ASL Citizen](https://www.microsoft.com/en-us/research/project/asl-citizen/) 和 [How2Sign](https://how2sign.github.io/) 合共 7,061 段訓練片。跑完 30,000 步，驗證集的手部平均誤差是 **8.58 毫米**。計算前會先把兩個手腕對齊，所以整隻手離開了面頰，分數也可以很好。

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

<h2 id="wrists"><time datetime="2026-12-06">12 月 6 日</time><span>手指向旁邊屈</span></h2>

把同一幀在 RealityKit 播兩次。兩套骨架的手指在靜止時朝向不同，直接套用角度，手指就會向旁邊屈。按每根骨骼的原始方向換算，手指就彎對了。

<figure id="retarget">
<div class="od-grid" style="--cols:2">
<a class="od-photo" href="/images/opendeaf/before.webp"><span class="od-label">修正前</span><img src="/images/opendeaf/before-read.webp" alt="雙手在肩旁，手指向兩邊歪折、互相交疊。" width="640" height="640" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/after.webp"><span class="od-label">同一幀，修正後</span><img src="/images/opendeaf/after-read.webp" alt="同一對舉起的手，經靜止骨架座標轉換後重畫。" width="640" height="640" loading="lazy" decoding="async"></a>
</div>
</figure>

<h2 id="first-day"><time datetime="2026-12-05">12 月 5 日</time><span>第一頓飯</span></h2>

我打了「we eat dinner at home」。當時找不到配對的手語錄影，右邊的播放區一片空白。整個示範就只有左邊那格黃色字幕。

<figure id="dinner">
<div class="od-grid" style="--cols:1">
<a class="od-photo" href="/images/opendeaf/chat.webp"><img src="/images/opendeaf/chat-read.webp" alt="Family Chat 把「we eat dinner at home」顯示為字幕，旁邊提示沒有相符的錄影片段。" width="1494" height="1082" loading="lazy" decoding="async"></a>
</div>
</figure>

<details class="od-archive">
<summary>其餘開發截圖 (20)</summary>
<div class="od-collection">
<a class="od-photo" id="full-rig" href="/images/opendeaf/full.webp"><img src="/images/opendeaf/full-read.webp" alt="第二代虛擬人正面全身 T 字姿勢，深藍上衣、牛仔褲和鞋。" width="1240" height="1152" loading="lazy" decoding="async"></a>
<a class="od-photo" id="last-frame" href="/images/opendeaf/cover.webp"><img src="/images/opendeaf/cover-read.webp" alt="合成動作重建後的正面全景。角色低頭，兩手舉起，左右手形不同。" width="1920" height="1080" loading="lazy" decoding="async"></a>
<a class="od-photo" id="long-clip" href="/images/opendeaf/long.webp"><img src="/images/opendeaf/long-read.webp" alt="畫面停在第 11.8 秒，兩行字幕說我們會繼續改善長句手語。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" id="outtakes" href="/images/opendeaf/speechless.webp"><img src="/images/opendeaf/speechless-read.webp" alt="字幕叫角色舉起雙手，畫面底部的字幕後面只露出頭頂。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/fallback.webp"><img src="/images/opendeaf/fallback-read.webp" alt="早期的圓形角色再次出現，舉起雙手，進度條顯示零秒。" width="924" height="2000" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/stabilized.webp"><img src="/images/opendeaf/stabilized-read.webp" alt="後期兩排骨架中，雙手留在上半身附近。" width="1950" height="832" loading="lazy" decoding="async"></a>
<a class="od-photo" id="studio-archive" href="/images/opendeaf/blender.webp"><img src="/images/opendeaf/blender-read.webp" alt="上排是舊角色的骨架轉換、重建和生成。下排依次是第二代角色、面部、下顎、指腹捏合，右下方是舊版手機畫面。" width="2970" height="1408" loading="lazy" decoding="async"></a>
<a class="od-photo" id="curve" href="/images/opendeaf/curve.webp"><img src="/images/opendeaf/curve-read.webp" alt="原來的訓練曲線，身體和手部誤差逐步下降，接觸判定 F1 波動較大。" width="3613" height="1302" loading="lazy" decoding="async"></a>
<a class="od-photo" id="fingers-11k" href="/images/opendeaf/digits.webp"><img src="/images/opendeaf/digits-read.webp" alt="三排右手骨架，以手掌對齊，用五種顏色標出手指。" width="2475" height="1380" loading="lazy" decoding="async"></a>
<a class="od-photo" id="drift" href="/images/opendeaf/collapse.webp"><img src="/images/opendeaf/collapse-read.webp" alt="早期長句測試，下排手臂逐漸扭成不合理的姿勢。" width="1950" height="832" loading="lazy" decoding="async"></a>
<a class="od-photo" id="pilot-vae" href="/images/opendeaf/original-30.webp"><img src="/images/opendeaf/original-30-read.webp" alt="早期角色呈現參考姿勢，雙手在胸前交疊。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/recovered-30.webp"><img src="/images/opendeaf/recovered-30-read.webp" alt="經 6,000 步訓練的先導模型重建同一姿勢，雙手位置略有改動。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" id="pilot-cfm" href="/images/opendeaf/flow-20.webp"><img src="/images/opendeaf/flow-20-read.webp" alt="早期 CFM 生成的第 20 幀，雙手在胸前分開。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/flow-60.webp"><img src="/images/opendeaf/flow-60-read.webp" alt="同一段生成動作的第 60 幀，其中一邊手掌橫過胸前。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/pinch.webp"><img src="/images/opendeaf/pinch-read.webp" alt="雙手拇指和食指相對，測試捏合。" width="640" height="640" loading="lazy" decoding="async"></a>
<a class="od-photo" id="controls" href="/images/opendeaf/open.webp"><img src="/images/opendeaf/open-read.webp" alt="雙手打開，檢查掌心。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/bend.webp"><img src="/images/opendeaf/bend-read.webp" alt="命令食指的近端指間關節屈曲 100 度。" width="512" height="512" loading="lazy" decoding="async"></a>
<a class="od-photo" id="finger-traces" href="/images/opendeaf/joints.webp"><img src="/images/opendeaf/joints.webp" alt="兩排不同視角的彩色手部關節軌跡。" width="1500" height="600" loading="lazy" decoding="async"></a>
<a class="od-photo" href="/images/opendeaf/ios-human.webp"><img src="/images/opendeaf/ios-human-read.webp" alt="同一句字幕配上初代人形角色，畫面有播放、重播和速度鍵。" width="1206" height="2622" loading="lazy" decoding="async"></a>
<a class="od-photo" id="phone" href="/images/opendeaf/ios-starter.webp"><img src="/images/opendeaf/ios-starter-read.webp" alt="深色 iOS 模擬器內，綠色簡化人偶下方顯示「屋企食飯」。" width="1206" height="2622" loading="lazy" decoding="async"></a>
</div>
<p>按圖放大。舊圖的 247 毫秒來自伺服器協助的測試。「Family → Dad」是示範介面的固定欄名。</p>
</details>

我想讓香港聾人和家人用手機免費雙向溝通。目前這三段示範用的是 Spark。手機離線雙向傳譯仍在研究，權重也未公開。

<details id="credits">
<summary>實驗數據及圖像出處</summary>

[訓練紀錄及成績](/images/opendeaf/evidence.json) · [晚飯測試原始輸出](/images/opendeaf/dinner.json) · [TVB-HKSL-News 論文](https://aclanthology.org/2024.lrec-main.55.pdf)

影片和早期手機畫面使用中佛羅里達大學與 Google 的 [VALID 角色](https://github.com/google/valid-avatar-library)（© 2022 Tiffany Do，[MIT](https://github.com/google/valid-avatar-library/blob/main/LICENSE)），由 [TLTMedia](https://github.com/TLTMedia/valid-vrm-avatars) 轉檔（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。我們調整了貼圖、表情和姿勢。新渲染的 Blender 對照圖使用第二代骨架和 MakeHuman 的 CC0 素材。

</details>
