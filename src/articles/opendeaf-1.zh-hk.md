---
title: "OpenDeaf：將文字與語音轉換為 3D 手語的基礎模型"
subtitle: "結合語義語言規劃與 4 步 3D 流匹配的兩級開源架構——可於 Apple Silicon 裝置以 588 MB 全離線運行，並擴展至單台桌上工作站純 BF16 訓練的 35B-A3B 旗艦模型。"
date: "2026-12-19"
summary: "正式介紹 OpenDeaf1 模型家族：一套為香港手語打造的「語義規劃＋3D 流匹配」解耦架構，最小版本僅 588 MB 即可於 Apple Silicon 完全離線運行（端到端約 85 ms），旗艦 35B-A3B Pro 版本在粵語 6 態基準取得 360/360 滿分、60 語種達 356/360，有向事件 F1 達 0.8059。"
category: "research"
tags: ["OpenDeaf", "HKSL", "Cantonese", "Machine Learning", "DGX Spark", "iOS", "Open Source"]
---

**OpenDeaf** 是一個開源權重的基礎模型家族，目標是將文字、語音與真實世界文件轉換為具表現力的 **3D 手語**——首先從**香港手語（HKSL）**與粵語開始。

過去多數自動手語系統把打手語當成「會動的字幕」：拿到一句口語，逐字查詞典，再把單詞影片首尾相接。這種做法在真實生活中很快就會失效，因為手語是完整的視覺語言，擁有獨立的空間語法、臉部表情語法與體貌節奏。

試看兩句日常香港粵語，彼此只差一個字：

- **「醫生仲未打電話嚟。」**——*醫生還沒打電話來。*（仍在等待，未來仍會發生。）
- **「醫生冇打電話嚟。」**——*醫生沒有打電話。*（已發生的否定事實。）

在真正的香港手語（Sze, 2022）裡，這兩句話不只是換一個手勢詞彙而已——它們對應不同的手動詞彙、不同的非手部臉部語法（皺眉、頭部微仰、口型），以及不同的動作節奏。特別是與美式手語（ASL）教科書不同，香港手語的純手動否定並**不**預設西式左右搖頭。如果 AI 系統混淆「尚未發生」與「沒有發生」，或套用外國手語習慣，就可能徹底反轉一則醫療通知或家庭訊息的原意。

為了同時滿足日常行動通訊與高風險機構文件的需求，我們推出 **OpenDeaf1** 模型家族——將**語義規劃器（Thinker）**與 **4 步流匹配 3D 動作生成器（Talker）**解耦設計，並於單台桌上型 **NVIDIA DGX Spark** 完成端到端訓練與驗證。

> **官方網站與開源權重（Apache-2.0）：** 前往 **[opendeaf.ai](https://opendeaf.ai/zh-tw/)** 體驗互動 3D 示範、查閱 [資料與倫理憲章](https://opendeaf.ai/charter/) 與 [聾人盲測入口](https://opendeaf.ai/eval/) · 於 **[Hugging Face（`OpenDeaf`）](https://huggingface.co/OpenDeaf)** 下載全系列 5 個開源模型 · 追蹤 **[GitHub（`OpenDeaf`）](https://github.com/OpenDeaf)**。

### 核心亮點

- **同一詞表、兩級部署的開源家族：** 三個尺寸的語義規劃器（`0.8B`、`4B`、`35B-A3B`）共享完全一致的 **248,077 詞表**，讓單台工作站旗艦模型可直接無縫蒸餾至飛航模式手機模型。
- **588 MB 100% 離線 Apple Silicon 引擎：** `OpenDeaf1-0.8B` 原生運行於 Apple Metal（`MLX 4-bit`）與 `CoreML`（`4 步 CFM` ＋ `55 骨／52 臉部 VAE`），端到端耗時僅 **約 85 ms**，在完全離線環境下對香港粵語六大語法狀態達到 **6/6** 滿分準確率。
- **速度提升 3.6 倍、精度全面反超的 3D 手語生成：** 將 32M 參數的條件流匹配（CFM）DiT 原生對接語言特徵與 128 維語篇狀態向量，再蒸餾為 4 步 Shortcut 模型後，身體關節誤差下降 **8.0%**（`91.42 → 84.11 mm`）、單詞檢索 R@1 由 **34.6% 提升至 42.3%**、身體穿模維持 **0.0 mm**，生成延遲從 **131.8 ms 降至 36.5 ms**。
- **單台桌上機純 BF16 訓練 106 GB 旗艦模型：** 透過磁碟直讀 n-gram 查表（`os.pread`），我們在單台 128 GB 統一記憶體工作站上以無量化純 BF16 於 **77 分鐘**內完成 `OpenDeaf1-35B-A3B` Pro 後訓練（零 NaN），在粵語狀態基準拿下 **360/360（100%）**、60 語種達 **356/360（98.9%）**、日常粵語達 **170/178（95.5%）**，有向事件抽取達到 **0.8059 F1**。
- **真實政府官方 PDF 與 Fail-Closed 安全護欄：** Apache-2.0 文件翻譯引擎可在 **20.6 ms** 內解析真實 4 頁香港衛生署《長者醫療券》官方 PDF，拆出 **190 條分句**與 **129 個精確有理數數量承諾**（金額、日期、年齡），每條分句皆具不可變原文位置溯源。

### 模型家族總覽

| 模型 | 定位 | 活躍／總參數量 | 目標硬體 | 封裝體積 | 實測延遲 | 主要應用場景 |
| --- | --- | --- | --- | ---: | ---: | --- |
| **[`OpenDeaf1-0.8B`](https://huggingface.co/OpenDeaf/OpenDeaf1-0.8B)** *(v1 / v2)* | 端側全離線一體版 | 0.8B + 42M 動作 | iPhone / Mac（MLX + CoreML） | **588 MB** | **約 85 ms**（離線） | 地鐵／飛航模式日常通訊 |
| **[`OpenDeaf1-4B`](https://huggingface.co/OpenDeaf/OpenDeaf1-4B)** | 線上即時串流版 | 4.0B + 42M 動作 | 消費級 GPU / DGX Spark | **約 2.5 GB** *(Q4)* | **59 ms** 連線 · **110 ms** 首幀 | 即時語音與手機端串流 |
| **[`OpenDeaf1-35B-A3B` Pro](https://huggingface.co/OpenDeaf/OpenDeaf1-35B-A3B-Pro)** | 旗艦語篇翻譯引擎 | 3B 活躍 / 35B MoE + 42M | 單台 DGX Spark / 工作站 | **約 20 GB** *(Q4)* · **106 GB** *(BF16)* | **36.5 ms** 動作生成 | 官方 PDF、新聞室、醫院、蒸餾教師 |

*（獨立 Apache-2.0 3D 動作權重：[`OpenDeaf1-Motion-32M-Fast`](https://huggingface.co/OpenDeaf/OpenDeaf1-Motion-32M-Fast) · [`OpenDeaf1-VAE-10M`](https://huggingface.co/OpenDeaf/OpenDeaf1-VAE-10M)。若想檢視早期 3D 示範影片、骨架建模過程與按日整理的實驗紀錄，請參閱配套的 [OpenDeaf 開發日誌](/writing/2026-12-15-opendeaf/zh-hk/)。）*

---

## 一、系統架構：將語義規劃與連續 3D 動作解耦

多模態 AI 裡常見的捷徑，是把 3D 手勢離散化為整數 token，再交給單一大型語言模型以自回歸方式同時預測文字與動作。在實務上，這會帶來兩難：動作 token 太粗糙會讓細緻手指形狀抖動或失真；動作 token 太精細又會讓序列長度暴增並拖累語言推理能力。

借鏡 Qwen *Thinker–Talker* 等解耦多模態架構的設計思路，OpenDeaf 將**「句子真正表達什麼意思」**與**「雙手、軀幹與臉部如何在 3D 空間移動」**清楚切分：

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 232" width="100%" role="img" aria-label="OpenDeaf 解耦系統架構圖：從文字、語音與官方 PDF 輸入，經過語義規劃器、4 步流匹配 3D 動作生成器與 6 分組 MotionVAE，輸出 55 骨與 52 臉部表情 3D 手語" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="od-arr-tw" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--muted)" />
    </marker>
    <marker id="od-arr-tw-accent" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.04em">OPENDEAF1 架構 · 語義規劃器（THINKER）→ 連續 3D 動作生成（TALKER）</text>
  <rect x="20" y="56" width="118" height="118" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="79" y="84" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">多模態輸入</text>
  <text x="79" y="106" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">粵語／中文文字</text>
  <text x="79" y="123" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">即時語音（ASR）</text>
  <text x="79" y="140" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">官方 PDF / HTML</text>
  <text x="79" y="160" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-family="var(--mono)">＋精確有理數解析</text>
  <line x1="138" y1="115" x2="164" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr-tw)" />
  <rect x="168" y="44" width="168" height="142" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="252" y="66" text-anchor="middle" fill="var(--link)" font-size="10" font-weight="600" font-family="var(--mono)">1. 語義規劃層</text>
  <text x="252" y="86" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">OpenDeaf Thinker</text>
  <text x="252" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">0.8B · 4B · 35B-A3B</text>
  <line x1="184" y1="116" x2="320" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="252" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">6 類語法狀態與極性</text>
  <text x="252" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">施事 → 受事方向角色</text>
  <text x="252" y="167" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">香港手語非手部語法</text>
  <line x1="336" y1="88" x2="394" y2="88" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-tw-accent)" />
  <text x="366" y="79" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--sans)">第 24 層特徵</text>
  <line x1="336" y1="142" x2="394" y2="142" stroke="var(--link)" stroke-width="1.5" marker-end="url(#od-arr-tw-accent)" />
  <text x="366" y="133" text-anchor="middle" fill="var(--link)" font-size="8.5" font-family="var(--sans)">128 維狀態</text>
  <rect x="398" y="44" width="142" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="469" y="66" text-anchor="middle" fill="var(--accent)" font-size="10" font-weight="600" font-family="var(--mono)">2. 3D 動作生成</text>
  <text x="469" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">Shortcut CFM DiT</text>
  <text x="469" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">32M · 僅 4 步 ODE</text>
  <line x1="412" y1="116" x2="526" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="469" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">凍結時長預測頭</text>
  <text x="469" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">112 維連續動作潛空間</text>
  <text x="469" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">36.5 ms · 17 ms (Mac)</text>
  <line x1="540" y1="115" x2="564" y2="115" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#od-arr-tw)" />
  <rect x="568" y="44" width="132" height="142" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.2" />
  <text x="634" y="66" text-anchor="middle" fill="var(--muted)" font-size="10" font-weight="600" font-family="var(--mono)">3. 3D 解碼器</text>
  <text x="634" y="86" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">6 分組 MotionVAE</text>
  <text x="634" y="104" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--mono)">10M · 30 FPS</text>
  <line x1="582" y1="116" x2="686" y2="116" stroke="var(--line)" stroke-width="1" />
  <text x="634" y="135" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">55 骨軀幹與手指</text>
  <text x="634" y="151" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="var(--sans)">52 維 ARKit 臉部</text>
  <text x="634" y="169" text-anchor="middle" fill="var(--link)" font-size="9" font-family="var(--mono)">6.2 ms · 0.0 mm 穿模</text>
  <text x="20" y="212" fill="var(--muted)" font-size="10" font-family="var(--sans)">所有元件封裝為單一 .opendeaf 檔案包（SHA-256 驗證），並內建確定性數字與高風險安全檢核。</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>圖 1.</strong> OpenDeaf1 解耦管線。語義理解與語篇規劃由移除視覺塔的 Qwen 骨幹負責，同時向 4 步流匹配 DiT 與 6 分組 MotionVAE 注入第 24 層語義表徵與顯式 128 維語篇狀態向量。</figcaption>
</figure>

### 為何三模組協作優於單一巨石模型

1. **語義規劃器（Thinker）** 在雙手開始動作之前，先把所有手語語法資訊解析清楚：六類事件狀態（肯定 `AFFIRMED`、否定 `NEGATED`、尚未 `NOT_YET`、禁止 `PROHIBITED`、疑問／未定 `UNSPECIFIED`、無須 `NOT_REQUIRED`）、施事與受事角色（例如將粵語被動句「病人畀醫生轉介」準確還原為 `醫生 → 病人`），以及每個分句對應的空間定位與非手部標記。捨棄脆弱的正則分句規則後，連日常手機裡沒有標點的長句（如「我今日仲未食午飯唔使等我」）也能穩定通過。
2. **128 維語篇介面** 將顯式語法狀態直接注入動作生成器：包含 6 維硬狀態標籤、6 維校準機率、5 項道地香港手語非手部旗標、7 槽 3D 空間定位（`SIGNER`、`ADDRESSEE`、`L1`、`R1`、`L2`、`R2`、`CENTER`）以及 8 類語義關係。動作生成器不必依賴後製表情疊加，而是從底層學會語法如何自然影響姿勢、眼神、眉頭與節奏。
3. **3D 動作堆疊（`32M` CFM DiT ＋ `10M` MotionVAE）** 完全在連續的 112 維潛空間中運作，再以 30 FPS 解碼為 55 根骨骼的 6D 旋轉（`rot6d`）與 52 維 ARKit 臉部權重——既確保手指關節流暢且合乎人體工學，又精簡到兩者合計僅 **約 79 MB**，能在手機端毫秒級執行。

---

## 二、後訓練與對齊：攻克粵語語法的三個關鍵發現

在改造 3D 動作模型之前，我們先以未微調的開源語言模型測試香港粵語手語規劃診斷題，立刻發現一個令人意外的盲點。

原生 `Qwen3.5-4B` 在日常口語粵語上大幅領先 `Qwen3-4B`（**161/178** 對比 **148/178**），但在跨 60 種語言區分 **「尚未發生（NOT_YET）」** 與 **「沒有發生（NEGATED）」** 時，竟然暴跌至 **15/60（25%）**——將 **60 題中的 42 題「尚未發生」誤判為普通否定**。

填平這個斷層的過程，帶來了貫穿 OpenDeaf1 全系列的三條後訓練經驗：

### 發現 1：精準低秩微調勝過大規模重訓
僅以 **3,904 筆** 嚴格零重疊、六態平衡的訓練樣本進行外科手術式 MLP LoRA 適配，便將 `Qwen3.5-4B` 在粵語狀態基準上從 **323 拉升至 357 / 360（99.2%）**（「未」類別 **60/60** 滿分）、雙問法一致交集由 **291 躍升至 353 / 360**、60 語種「尚未」由 **15 修復至 56 / 60**，結構化事件抽取 F1 則從 **0.000 升至 0.7634**——同時完全維持日常粵語流暢度（**162/178**）。

### 發現 2：反事實陷阱應該放進偏好最佳化（SimPO），而不是直接混進 SFT
真實香港粵語充滿極性陷阱：字面含否定字但語意肯定的成語（**不斷進步**、**無問題**、**唔該晒**、**不妨**）、雙重否定（**唔係唔食藥**）、條件句（**除非…否則…**）、粵語被動反轉，以及容易幻覺的手語金額最小對照（`HK$12,500` vs `HK$250,000`）。

我們撰寫了確定性反事實生成器，產出涵蓋上述五類陷阱的 **744 對** 零重疊對照資料，並做了直接消融實驗：

| 訓練策略（4B 骨幹） | 留出真實口語 F1 | 有向事件 F1（`833` 句） | 空句幻覺誤報 | 60 語種狀態（`/360`） |
| --- | ---: | ---: | ---: | ---: |
| 平衡 SFT 基線 *(4B 冠軍)* | **0.7356** | **0.7634** | 49 | **327** |
| 直接將 744 筆反事實混入 SFT *(負面消融)* | 0.6753 *(-0.060)* | 0.7429 | **20** *(-59%)* | 317 *(-10)* |

**為何 SFT 在此失效：** 將 744 筆單字母分類陷阱直接混入 SFT 雖然讓空句誤報直接腰斬，卻將結構化事件抽取的訓練比例**從 63.1% 稀釋到 53.0%**，導致真實口語 F1 掉了整整 6 個百分點。

把完全相同的 744 對樣本移出 SFT、改放入 **SimPO（Simple Preference Optimization）**——讓每一組反事實只針對 `chosen` 與 `rejected` 施加對比邊界（margin），不干擾結構化輸出的先驗分佈——立即兼得兩者優勢。在蒸餾後的 0.8B 模型上，加入 SimPO 後的**狀態誤判（29 vs 33）、無中生有（7 vs 11）與空句幻覺（24 vs 49，減半）竟然全部少於 4B 純 SFT 冠軍**。

### 發現 3：跨模板稀疏 Top-32 蒸餾與 44 倍容量鴻溝
由於 `Qwen3.5-0.8B`、`Qwen3.5-4B` 與 `Qwen4-35B-A3B` 共享 **100% 逐位元一致的 248,077 詞表**，我們可以將教師模型在目標位置上的稀疏 **Top-32 Logits**（`16,514` 個位置僅佔 `5.58 MB`）直接蒸餾給 0.8B 端側學生模型，目標函數結合 **Teacher-Aligned On-Policy Distillation（`0.25 CE + 0.25 FwdKL + 0.50 RevKL`）與 `0.20` 反事實 SimPO**。即使 35B 教師與 0.8B 學生使用不同的系統對話模板，只要兩邊各自套用原生提示模板、並在完全相同的 `答案 + EOS` token 區段逐位對齊即可零損遷移。

對比 4B 蒸餾版（`v1`）與 35B 蒸餾版（`v2`），我們觀察到一項非常有價值的縮放現象：
- 換上 35B Pro 教師後，0.8B 學生在雙問法一致粵語狀態上大漲 **+20 分（294 → 314 / 360**，同時勝過三款 4B 模型！）、60 語種狀態進步 **+9 分（297 → 306 / 360）**、施事方向提升 **+7**，833 句有向事件 F1 亦上升至 **0.7383**（追回 4B 冠軍 **96.7%**）。
- **誠實的權衡觀察：** 直接跨越 **44 倍總參數量差距**（`35B → 0.8B`）使 `v2` 在簡短口語事件上轉趨保守（留出口語 F1 為 `0.5833`，低於 `v1` 的 `0.6575`，不過整句全對仍維持 `85/107` 且空句誤報僅 `4`）。這與文獻中的 Teacher-Student Capacity Gap 高度吻合，也清楚指明下一階段應採用 `35B → 4B → 0.8B` 漸進式助教蒸餾。

---

## 三、即時 3D 動作生成：4 步 Shortcut 流匹配

再聰明的語義大腦，如果 3D 動作生成器無法忠實呈現，使用者依然看不見差異。相較於耗時的 20–50 步擴散採樣或生硬的後製表情外掛，我們採用直線最優傳輸路徑的 **32M 條件流匹配（CFM）DiT**，在 112 維連續潛空間中直接從高斯雜訊演化為流暢 3D 動作，並導入四項關鍵改進：

1. **原生語義與語篇雙條件注入：** 透過交叉注意力直接讀取適配後規劃器的第 24 層特徵，同時以零初始化殘差支路注入 128 維 `discourse_state`（搭配 20% classifier-free dropout）。
2. **正反狀態對比負樣本：** 在每個訓練批次內刻意配對語意最小對照組（`NEGATED ↔ NOT_YET`、`PROHIBITED ↔ NOT_REQUIRED`），強化生成器對關鍵語法差異的區辨力。
3. **1.5× 臉部損失加權：** 將訓練焦點集中在承載香港手語語法的眉、眼與口部細節。
4. **凍結時長預測器的 4 步 Shortcut 蒸餾：** 將 10 步教師壓縮至 **4 步 ODE** 時，完全凍結時長預測器的全部 9 個張量（參數漂移為精確的 `0.0`），徹底避免加速後動作節奏變形。

在 **96 段留出 3D 驗證片段**（採用模型自行預測的時長，絕不使用標準答案時長）以及 **24 對香港粵語「冇」vs「仲未」對照組**（完全關閉任何後製臉部疊加）的盲測結果如下：

| 3D 動作實測指標（96 段留出片段 · 自測時長） | 舊版 `Qwen3-4B`（10 步） | 適配 `OpenDeaf-4B`（10 步教師） | **`OpenDeaf-Motion-32M`（4 步 Shortcut）** |
| --- | ---: | ---: | ---: |
| 身體關節誤差 MPJPE *（毫米，越低越好）* | 91.42 | 85.15 | **84.11** *(-8.0%)* |
| 雙手關節誤差 MPJPE *（毫米）* | 91.39 | 87.31 | **86.26** *(-5.6%)* |
| 指尖誤差 MPJPE *（毫米）* | 114.09 | 109.10 | **107.59** *(-5.7%)* |
| 連續長句身體誤差 *（毫米）* | 92.77 | 84.12 | **82.85** *(-10.7%)* |
| 單詞手語檢索準確率 R@1 *（越高越好）* | 34.6% | 38.5% | **42.3%** *(+7.7 pt)* |
| 身體自穿模距離 *（毫米）* | 0.0 | 0.0 | **0.0** |
| 原生「冇」vs「仲未」臉部 L2 對比 *（無後製疊加）* | — | 0.3180 | **0.2981** *(保留 94%)* |
| 單段生成延遲 *（DGX Spark）* | 131.8 ms | 131.8 ms | **36.5 ms** *(快 3.61 倍)* |

4 步 Shortcut 學生在**每一項幾何精準度與檢索指標上都反超自己的 10 步教師**，同時加速 **3.61 倍**——在 DGX Spark 上僅需 **36.5 ms**，在 Apple Silicon CoreML 上生成 90 幀（3.0 秒 3D 手語）更只需 **17.25 ms**。

---

## 四、評測協議與完整基準成績

為杜絕資料污染與挑題偏誤，OpenDeaf1 全家族所有模型均在**完全相同、冷凍且經檢核 0% 字串與模板重疊的評測集**上統一跑分：

| 基準套件 | 題數 | 評測內容 |
| --- | ---: | --- |
| **粵語語法狀態一致性** | 360 × 2 種問法 | 以兩種截然不同的指令問法測試六類語法狀態（肯定、否定、尚未、禁止、疑問／未定、無須），同時報告單問法準確率與嚴格雙問法一致交集。 |
| **60 語種語法狀態** | 360 題 | 檢驗相同六態區分跨 60 種語言的泛化能力（每語種 6 題平衡對照），特別追蹤 `尚未 → 否定` 誤判。 |
| **日常粵語理解** | 178 題 | 涵蓋日常對話、香港電台語料與長多子句文本，確認微調後未損及通用粵語理解力。 |
| **60 語種施事方向** | 360 題 | 測試主動、被動與角色對調句型中「誰對誰執行動作」的辨識能力。 |
| **留出真實口語事件抽取** | 107 句 | 真實香港粵語口語的嚴格結構化事件抽取 F1（內含 70 句無事件負樣本，專門揪出無中生有）。 |
| **大規模有向事件基準** | 833 句 | 橫跨 HKCanCor、UD 粵語、平行語料與語法最小對照的大規模嚴格抽取 F1。 |

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 332" width="100%" role="img" aria-label="OpenDeaf1 全家族模型與原版 Qwen 底座於粵語雙問法狀態、60 語種狀態與 833 句有向事件 F1 的水平長條對比圖" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <text x="18" y="24" fill="var(--ink)" font-size="12" font-weight="650" font-family="var(--sans)">OpenDeaf1 全家族成績——冷凍零重疊基準總覽</text>
  <rect x="18" y="34" width="9" height="9" rx="2" fill="var(--link)" />
  <text x="32" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">粵語狀態雙一致 (/360)</text>
  <rect x="168" y="34" width="9" height="9" rx="2" fill="#188c7c" />
  <text x="182" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">60 語種狀態 (/360)</text>
  <rect x="305" y="34" width="9" height="9" rx="2" fill="var(--accent)" />
  <text x="319" y="42" fill="var(--muted)" font-size="10" font-family="var(--sans)">有向事件 F1（833 句）</text>
  <text x="18" y="76" fill="var(--muted)" font-size="11" font-family="var(--sans)">Qwen3.5-0.8B（原版）</text>
  <rect x="192" y="60" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="60" width="144" height="7" rx="3.5" fill="var(--link)" opacity="0.65" />
  <text x="642" y="67" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">118/360</text>
  <rect x="192" y="70" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="70" width="155" height="7" rx="3.5" fill="#188c7c" opacity="0.65" />
  <text x="642" y="77" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">127/360</text>
  <rect x="192" y="80" width="440" height="7" rx="3.5" fill="var(--foam)" />
  <text x="642" y="87" fill="var(--muted)" font-size="9.5" font-family="var(--mono)">0.0000</text>
  <text x="18" y="114" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-0.8B v1（4B 教師）</text>
  <rect x="192" y="98" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="98" width="359" height="7" rx="3.5" fill="var(--link)" />
  <text x="642" y="105" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">294/360</text>
  <rect x="192" y="108" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="108" width="363" height="7" rx="3.5" fill="#188c7c" />
  <text x="642" y="115" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">297/360</text>
  <rect x="192" y="118" width="440" height="7" rx="3.5" fill="var(--foam)" /><rect x="192" y="118" width="320" height="7" rx="3.5" fill="var(--accent)" />
  <text x="642" y="125" fill="var(--ink)" font-size="9.5" font-weight="600" font-family="var(--mono)">0.7273</text>
  <text x="18" y="152" fill="#188c7c" font-size="11" font-weight="650" font-family="var(--sans)">OpenDeaf1-0.8B v2（35B 教師）</text>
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
  <text x="18" y="228" fill="var(--ink)" font-size="11" font-weight="600" font-family="var(--sans)">OpenDeaf1-4B（線上即時版）</text>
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
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>圖 2.</strong> OpenDeaf1 全家族在相同冷凍零重疊評測集上的縮放表現。蒸餾後的 <code>0.8B v2</code> 手機模型在粵語雙問法狀態與 60 語種狀態皆勝過 5 倍大的原版 <code>Qwen3.5-4B</code>；旗艦 <code>OpenDeaf1-35B-A3B Pro</code> 則逼近狀態滿分（99.7% / 98.9%）並首度突破 0.80 F1。</figcaption>
</figure>

### 完整密封實測成績表

| 模型 | 粵語狀態原問 `/360` | 粵語狀態粵問 `/360` | 粵語狀態雙一致 `/360` | 60 語種狀態 `/360`（`尚未`） | 日常粵語 `/178` | 留出口語 F1（`107`） | 有向事件 F1（`833`） |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Qwen3.5-0.8B` *(原版)* | 137 | 133 | 118 | 127（`11`） | 123 | 0.0000 | 0.0000 |
| **`OpenDeaf1-0.8B` v1** *(4B 教師)* | 316 | 306 | 294 | 297（`50`） | 136 | **0.6575** | 0.7273 |
| **`OpenDeaf1-0.8B` v2** *(35B 教師)* | **324** | **322** | **314** | **306**（`54`） | **139** | 0.5833 | **0.7383** |
| `Qwen3-4B` *(原版)* | 308 | 284 | 260 | 310（`57`） | 148 | 0.0000 | — |
| `Qwen3.5-4B` *(原版)* | 323 | 327 | 291 | 275（`15`） | 161 | 0.0000 | — |
| **`OpenDeaf1-4B`** *(線上即時版)* | 357 | 356 | 353 | 327（`56`） | 162 | 0.7356 | 0.7634 |
| `Qwen4-35B-A3B` *(原版)* | 357 | 353 | 351 | 342（`57`） | 169 | 0.2083 | 0.3506 |
| **`OpenDeaf1-35B-A3B` Pro** | **359** | **360** | **359** | **356**（`58`） | **170** | **0.7470** | **0.8059** |

旗艦 **`OpenDeaf1-35B-A3B` Pro** 在粵語問法取得 **360/360（100%）** 滿分，雙問法一致交集達 **359/360（99.7%、0 筆共錯、「冇」vs「仲未」60/60 滿分、六態全對 59/60）**；60 語種六類各得 `[60, 59, 58, 59, 60, 60]`（**98.9%**）；60 語種施事方向達 **344/360（95.6%）**；日常粵語甚至反超未微調底座（**170/178**）；833 句有向事件基準則首度突破 0.80（**0.8059 F1**、**723/833** 全對、語法子集達 **0.9738 F1**，全集 833 句僅 **2** 筆角色反轉錯誤）。

---

## 五、系統工程實戰：從飛航模式 iPhone 到政府官方 PDF

基礎模型唯有真正落到生活現場才有意義——包括沒有網路的地鐵車廂、單台桌上型工作站，以及不容出錯的公共醫療文件。

### 1. 100% 離線 Apple Silicon（`588 MB`，端到端約 `85 ms`）
我們將移除視覺塔並合併 LoRA 的 0.8B 規劃器（`MLX 4-bit`，**423.5 MB**）、4 步 `MotionCFMStep.mlpackage`（`CoreML FP16`，**59.0 MB**）、55 骨＋52 臉部 `MotionVAEDecode.mlpackage`（`CoreML FP32` 精確幾何，**20.5 MB**）與 4,234 詞香港手語詞庫（**63.2 MB**）打包為單一經 SHA-256 驗證的 **`588.11 MB`** Apple 原生套件（`OpenDeaf1-0.8B-v2-Apple.opendeaf`）。

於 Apple Silicon Metal + CoreML 完全離線實測（零網路連線）：
- **語義規劃器：** `0.81 秒`完成載入，穩態推論耗時約 **`77 ms`**，對香港粵語官方六類狀態取得 **`6/6`（100%）** 滿分——成功破解假否定成語「公司不斷進步」（`→ 肯定`），並精準區分「仲未食飯」（`→ 尚未`）、「冇去過醫院」（`→ 否定`）與「你食咗飯未呀？」（`→ 疑問／未定`）。
- **3D 動作合成：** **17.25 ms**（4 步 CFM）＋ **6.17 ms**（VAE 解碼，`0` NaN、精確 `(1, 90, 52)` 表情張量）＝ 僅需 **23.4 ms** 即可生成 3.0 秒 30 FPS 的 3D 手語。
- **iOS 執行層：** `OfflineBundleManager.swift` 以 `CryptoKit.SHA256` 串流校驗 `MANIFEST.sha256`，透過 CoreML 排程至 Apple Neural Engine 與 GPU，並在 App 設定頁提供飛航模式開關。

### 2. 在單台桌上機用純 BF16 訓練 106 GB MoE 模型
如何在單台 121.7 GiB 統一記憶體的 **DGX Spark** 上，不停掉線上 iPhone 服務、又能以**無量化純 BF16** 完成 `105.84 GiB` 旗艦模型後訓練？

分析 33 個 safetensors 分片後，我們發現其中 **`38.15 GiB`** 是唯讀的 PLE n-gram 雜湊查表，另有 **`2.43 GiB`** 是純文字規劃階段用不到的視覺編碼器與 MTP 預測頭——整個 35B 語言神經網路本體（256 路由專家、40 共享專家、40 層混合注意力與詞嵌入）其實只需 **`65.26 GiB`**。透過 `os.pread` 僅從 NVMe 直接讀取每批去重後的 PLE 查表列（**0.00 GiB 記憶體占用**），並於每片載入後以 `posix_fadvise(POSIX_FADV_DONTNEED)` 釋放 Linux 頁面快取，我們在 **122.85 秒**內完成載入（`峰值記憶體 71.91 GB`、保留 `19 GiB` 餘量），於 **77 分鐘**跑完 488 步 SFT + SimPO（`0` NaN，`loss 0.8901 → 0.00257`），並以 **13.25 秒**完成零複製 Shadow Merge（僅重寫 8 個改動分片、符號連結其餘 25 個未動分片）。

### 3. 高風險政府官方 PDF 文件翻譯（`20.6 ms`）
日常對話只是無障礙的一半。聾人市民同樣需要閱讀出院摘要、長者醫療券宣導單、公屋通告與立法會文件——其中充滿精確金額（`HK$2,000`、`HK$12,500`）、日期、服務專線與條件法律條款（`除非…否則…`）。

我們以 Apache-2.0 授權打造的清白文件翻譯引擎結合了三道確定性護欄：
1. **零浮點精確有理數數量引擎：** 將金額、日期、年齡與劑量分解為香港手語萬進制雙射動作單元，杜絕語言模型把 `HK$12,500` 幻覺成 `HK$25,000`。
2. **不可變原文位置溯源：** 每條翻譯分句綁定原文精確的 Unicode `[lo, hi)` 碼點區間，並內建非破壞性香港個人資料隱私條例（PCPD）個資索引。
3. **Fail-Closed 高風險驗證（`V1–V6`）：** 涉及劑量、法律責任或指代模糊的高風險句子會自動彈出警示，或暫停轉交合格真人傳譯員確認。

直接將**真實 4 頁香港衛生署《長者醫療券獎賞先導計劃》官方繁體 PDF（853 KB）**上傳至線上 Spark 橋接服務後，端到端僅耗時 **20.6 ms**，完整拆出 **11 個結構區塊 → 190 條分句 → 129 個已驗證數量承諾**（`2023 年 11 月 13 日`、`65 歲`、`11 個`、`一年`），全數通過安全檢核。

---

## 六、為何堅持開源權重——以及尚未證明的最後一關

閉源雲端虛擬人固然可以做出極為逼真的宣傳影片，但公共無障礙基礎建設會直接撞上兩道高牆：

1. **隱私：** 公立醫院、銀行與政府部門絕不能把市民病歷或機密通告送上不透明的外部閉源雲端。能 100% 離線部署在機構內部伺服器或聾人手機本機的開源權重，才是架構級的根本解法。
2. **公共問責：** 當輔助系統反轉了一句否定或少掉藥物劑量裡的一個零，聾人社群有權檢視分句規劃、原文溯源與冷凍基準失誤紀錄，而不是被迫信任黑盒子。

這也是 **[opendeaf.ai](https://opendeaf.ai/zh-tw/)** 的核心原則：個人／家庭離線 App 與 **[Hugging Face](https://huggingface.co/OpenDeaf)** 開源權重**永久免費**；由工作站託管 **`OpenDeaf1-35B-A3B` Pro** 提供開發者與媒體自助 API；並與醫院、學校及廣播機構合作推進完全離線的內網部署。

### 誠實局限：我們還*沒有*證明的事

程式碼庫中每一份評測收據都明文保留這一行標記：

```json
"human_or_deaf_validation": false
```

自動化關節誤差（MPJPE）、檢索 R@1 與冷凍語義 F1 證明我們的工程閉環真實有效且正在快速進步。**但它們絕不等同於香港原生聾人手語使用者在沒有字幕的情況下，覺得動作自然、文化道地且清晰易讀。** 在獲得香港聾人手語使用者與註冊香港手語傳譯員正式盲測、批評與共同設計之前，**OpenDeaf 將始終清楚標示為研究與輔助預覽，在醫療、法律與緊急場合永遠不能取代合格真人傳譯員。**

如果你是香港聾人朋友、註冊香港手語傳譯員、聾人組織、無障礙研究者或機器學習工程師，歡迎前往 **[opendeaf.ai](https://opendeaf.ai/zh-tw/)**、查閱我們的 [資料與倫理憲章](https://opendeaf.ai/charter/)，或直接參與 [聾人盲測評估](https://opendeaf.ai/eval/)，坦白指出哪裡還做得不夠好——開源無障礙基礎建設唯有與真正使用它的人一同打造，才真正有意義。

---

<details>
<summary><strong>技術附錄：可重現性、內部實驗編號與 CoreML 編譯筆記</strong></summary>

供 AI 研究者核對審計收據或重現實驗的完整對照表：

- **語義規劃器檢查點對照：**
  - `OpenDeaf1-4B` → `r30m17`（`Qwen3.5-4B` MLP LoRA，訓練於 `3,904` 筆平衡 `status30.json`；未採納的反事實 SFT 消融為 `r31m17`）。
  - `OpenDeaf1-0.8B` v1 → `taopd08b`（`5.31M` LoRA 參數、976 步、`0` NaN、Loss `3.9161 → 0.00945`，自 4B `r30m17` Top-32 Logits ＋ 744 對 SimPO 蒸餾）。
  - `OpenDeaf1-0.8B` v2 → `taopd08bv2`（`5.31M` LoRA 參數、976 步、`0` NaN、Loss `3.9385 → 0.0755`、SHA-256 `ca5bdc1f…`，自 `od1pro35` 跨模板蒸餾）。
  - `OpenDeaf1-35B-A3B` Pro → `od1pro35`（`16.22M` FP32 LoRA 覆蓋全部 220 個 `shared_expert` 與注意力投影，488 步耗時 `4,625.2 s`、`0` NaN、SHA-256 `ca8eabbf…`，原生 vLLM 評測 `645.1 s`）。
- **冷凍評測套件對照：** 粵語語法狀態一致性 → `status-26`（360 × 2）；60 語種狀態／施事／日常粵語／留出口語 → `app-24` ＋ `spoken-20-held`；大規模有向事件 833 句 → `transfer-18-extra`。
- **清白版權香港公共語料防火牆：** 即時採集 `42/42` 篇 `info.gov.hk` 中英全文新聞公報（以秒級時間戳記配對相鄰中英編號）、`75` 套 `DATA.GOV.HK` 資料集（`620` 筆資源）與 `40` 筆立法會 Hansard／質詢紀錄——通過授權防火牆檢核 **155/155 Tier-A、0 筆違規**。
- **三項 Apple CoreML（`coremltools 9.0` ＋ PyTorch 2.16）實機修復：**
  1. 以 `torch.export.export()` 搭配 `core_aten_decompositions()` 取代已移除的 `torch.jit.trace`，並於 FX 圖中改寫 `aten.__and__ → logical_and`、展開 `logit(x) → log(x / (1 - x))`。
  2. 將 `MotionCFMStep.mlpackage` 維持 `FLOAT16`，而 20 MB 的 `MotionVAEDecode.mlpackage` 採 `FLOAT32` 精度，避免 Rodrigues／Gram-Schmidt `rot6d` 手部正規化下溢為 `NaN`（`root_xyz` 最大誤差 `5.8e-5`、`rot6d` `0.0080`）。
  3. 於 FX 階段剔除 `aten.cat` 中的零長度 `(1, 90, 0)` 切片輸入，修正 CoreML MIL `slice_by_index` 將 52 維 ARKit 臉部誤膨脹為 53 維的問題（`face_weights` 精確 `(1, 90, 52)`、最大誤差 `3.9e-4`）。
- **早期按日開發筆記與示範影片：** [OpenDeaf 開發日誌（2026 年 12 月 15 日）](/writing/2026-12-15-opendeaf/zh-hk/)。

</details>
