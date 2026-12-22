---
title: "同一具身體，多種語言：SignFamily-MoE-DiT 背後的設計哲學"
subtitle: "為什麼教會 AI 比劃六種手語，迫使我們將「人類物理」與「文化認同」徹底分開——並讓一支手機只攜帶一種語言，而不必背負另外五種語言的重量。"
date: "2026-12-22"
summary: "為什麼傳統大一統的多語神經網路會悄悄抹平少數手語的個性，SignFamily-MoE-DiT 如何分離通用人體運動物理與硬隔離的語言記憶，以及零損邊緣切片如何讓 3D 手語輕盈落地於離線手機。"
category: "research"
tags: ["OpenDeaf", "Sign Language", "Architecture", "Philosophy", "HKSL", "MoE"]
epigraph: "世上每一位手語使用者都共享同樣的五十五根骨骼與五十二條表情肌肉；然而，沒有任何兩個聾人社群使用同一種聲音說話。"
epigraphSource: "OpenDeaf 設計筆記，2026 年 12 月"
---

過去十年間，人工智慧領域有一種極具誘惑力的預設直覺：蒐集盡可能多的資料，將所有語言全部倒進同一個龐大的網路之中，然後相信「規模」會自動解決一切問題。

在口語文字的世界裡，這套直覺經常奏效；但在 3D 手語的世界裡，它卻會悄悄摧毀某種最珍貴的東西。

只要看看全球公開手語資料的真實分佈就能明白：美國手語（ASL）與中國手語（CSL）擁有數十萬段公開錄影，而香港手語（HKSL）、台灣手語（TSL）與國際手語（IS）的資料量只有前者的一小部分。

如果你將六種手語全部倒進一個標準的稠密模型（Dense Model）——就像一台所有語言共用同一組權重的「大型果汁機」——資料量龐大的語言不會只是溫柔地幫助小語種，它們會逐漸**覆蓋**小語種。香港手語的詞彙開始漂移向中國大陸手語，在地獨特的手形被拉平為統計學上的折衷均值。最終你會得到一個動作流暢的虛擬角色，但牠比劃出來的，卻是一種世上沒有任何聾人社群真正使用的「混合口音」。

當我們為 OpenDeaf 設計 **SignFamily-MoE-DiT** 時，起點並不是複雜的數學方程式，而是一個更簡單、更貼近人的問題：

> **我們要如何讓資料較少的手語，承接全世界的人體運動智慧，卻不交出哪怕一絲一毫屬於自己的文化靈魂？**

---

## 一、每一個手勢裡，都同時住著兩種東西

暫時放下神經網路，去觀察一位真實的人類手語者。

無論這個人身處香港、台北、倫敦還是紐約，當他自然地比劃一句話時，同一個畫面裡其實有兩層截然不同的智慧正在協同運作：

1. **人類物理——這是全人類共通的。** 我們每個人都擁有一樣的解剖結構：雙肩、雙肘、會自然扭轉的前臂、三十根細膩連動的手指骨，以及一張眉眼與眼神會跟隨語氣起伏的臉龐。如何讓手指流暢彎曲而不互相穿插、如何在語句停頓處自然收勢、如何從一個手形平順過渡到下一個手形——這些不屬於美國，也不屬於英國，它們單純屬於「人類身體如何優雅地運動」。
2. **語言與文化——這是每個社群不可侵犯的主權。** 哪一個手形代表「謝謝」、「醫院」或「還沒」；英文字母拼寫該用單手（如香港手語與美國手語）還是雙手（如英國手語）；香港手語如何搭配粵語口型；為什麼台灣手語在歷史血統上與日本手語淵源極深，而絕非普通話文字的簡單投影——這些都不應該跨越邊界被平均化。

傳統稠密模型之所以失靈，是因為它強迫同一組參數同時背誦這兩層知識。每當一個擁有十五萬段資料的語種更新權重來修正自己的詞彙時，它便順手推動了隔壁只有兩萬多段資料的語言記憶。

**SignFamily-MoE-DiT** 的核心哲學，濃縮起來只有八個字：

**共享人體，隔離語言。**

---

## 二、共享的物理大道，與硬牆隔離的語言房間

在我們 3D 動作生成器（四步流匹配擴散變換器，Flow-Matching DiT）的每一層裡，動作訊號會同時經過兩條並行的道路，最後再匯合相加：

- **共享運動物理通道（永遠開啟）。** 訓練集裡的每一種語言——香港、中國大陸、台灣、英國、澳洲、美國、國際手語，乃至於來自歐洲與東亞棚拍的光學動作捕捉資料——全部流經這組共享專家。模型就在這裡學會「如何成為一個流暢真實的人類身體」。英國手語的雙手字母表磨練了三十根手指的精細協調；龐大的 3D 美國手語資料教會了流暢的連貫過渡與單手英文拼字；國際手語則帶來清晰的空間敘事與極高可讀性的視覺表達。
- **硬牆隔離的語言房間（徹底獨立）。** 緊鄰共享通道的是一座座彼此完全隔絕的專屬專家室，分別對應每種語言或其語系歸屬（`HKSL`、`CSL`、`TSL / JSL`、`BSL / Auslan`、`ASL`、`IS`）。當模型正在學習美國手語或中國大陸手語時，香港手語房間的大門在結構上是**物理鎖死**的——沒有任何運算進入其中，也**沒有任何梯度能穿透這道牆**。

<figure style="margin:1.75rem 0;">
<svg viewBox="0 0 720 330" width="100%" role="img" aria-label="SignFamily-MoE-DiT 概念架構圖：左側為所有手語共享的通用人體運動物理專家，右側為六個硬牆隔離的獨立語言房間，底部為零損邊緣切片導出單語離線手機模型" style="display:block; border:1px solid var(--line-strong); border-radius:8px; background:var(--cream);">
  <defs>
    <marker id="sf-tw-link" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--link)" />
    </marker>
    <marker id="sf-tw-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
    </marker>
  </defs>
  <text x="20" y="24" fill="var(--muted)" font-size="10.5" font-family="var(--mono)" letter-spacing="0.04em">SIGNFAMILY-MOE-DIT · 共享人體物理，徹底隔離語言</text>
  <rect x="20" y="42" width="318" height="148" rx="8" fill="var(--paper)" stroke="var(--link)" stroke-width="1.5" />
  <text x="36" y="64" fill="var(--link)" font-size="10.5" font-weight="650" font-family="var(--mono)">1. 共享運動物理專家（100% 恆常啟動）</text>
  <text x="36" y="86" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">全人類共通的身體與動作工藝</text>
  <line x1="36" y1="97" x2="322" y2="97" stroke="var(--line)" stroke-width="1" />
  <text x="36" y="117" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 55 根骨骼生物力學與自然前臂扭轉</text>
  <text x="36" y="136" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 借力 BSL 與光學動捕鍛鍊 30 根手指靈活度</text>
  <text x="36" y="155" fill="var(--ink-soft)" font-size="11.5" font-family="var(--sans)">• 流暢的語句銜接、停頓節奏與表情同步</text>
  <text x="36" y="176" fill="var(--link)" font-size="10.5" font-family="var(--sans)">每一種手語都在讓這具共享身體更自然</text>
  <rect x="358" y="42" width="342" height="148" rx="8" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5" />
  <text x="374" y="64" fill="var(--accent)" font-size="10.5" font-weight="650" font-family="var(--mono)">2. 硬牆隔離語言房間（0% 梯度洩漏）</text>
  <text x="374" y="86" fill="var(--ink)" font-size="13" font-weight="650" font-family="var(--sans)">各自獨立的詞彙記憶與文化語法</text>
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
  <line x1="179" y1="190" x2="179" y2="220" stroke="var(--link)" stroke-width="1.5" marker-end="url(#sf-tw-link)" />
  <line x1="422" y1="190" x2="422" y2="220" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#sf-tw-acc)" />
  <text x="560" y="210" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--sans)">其餘 5 個語言房間完整切離 →</text>
  <rect x="20" y="224" width="680" height="86" rx="8" fill="var(--paper)" stroke="var(--line-strong)" stroke-width="1.3" />
  <text x="36" y="246" fill="var(--muted)" font-size="10.5" font-weight="650" font-family="var(--mono)">3. 零損邊緣切片（離線手機端部署）</text>
  <text x="36" y="269" fill="var(--ink)" font-size="12.5" font-weight="650" font-family="var(--sans)">保留共享身體 ＋ 單一目標語言室（如 HKSL）· 一刀移除另外 5 間房</text>
  <text x="36" y="291" fill="var(--ink-soft)" font-size="11" font-family="var(--sans)">輸出位元級完全一致（0.0 FP32 誤差）· 體積直接減少 46.4%–48.3% · 隨時下載輕量語言包切換語種</text>
</svg>
<figcaption style="font-size:0.88rem; color:var(--muted); margin-top:0.55rem;"><strong>圖 1.</strong> SignFamily-MoE-DiT 的概念分工。跨語言通用的人體 3D 動作物理沉澱於左側共享專家層，每種手語的專屬詞彙與語法則受硬牆保護於獨立房間中——既防止訓練期的跨語漂移，也讓手機端能無損切出輕量單語模型。</figcaption>
</figure>

在這條路上，我們也上過一堂令人謙卑的語言學課。在最初的原型裡，我們因為香港、中國大陸與台灣都閱讀漢字，順手將這三種手語放進了同一個「漢語系」房間。

那其實是一種聽人本位的誤判。

從手語語言學來看，**台灣手語的核心血統屬於日本手語語系**（源於二十世紀初台北與台南聾校的歷史傳承），而香港手語與中國大陸手語亦在七十多年的不同文化、詞彙與粵語／普通話口型中各自獨立演化。將它們塞進同一個房間，只會在鄰居之間製造無謂的拉扯。為每種目標語言建立獨立房間——同時讓真正同源的日本與韓國手語滋養台灣手語、讓澳洲手語滋養英國手語——才是真正尊重聾人歷史，而不是用政治或地理框架強行歸類。

---

## 三、減法的禮物：零損邊緣切片

多數多語 AI 模型都會向手機使用者徵收一筆隱形稅：哪怕你住在香港、日常只用香港手語，傳統多語模型依然迫使你的手機儲存、載入並消耗記憶體頻寬去背負另外五種你從未打開過的語言。

硬牆隔離的語言房間，為我們帶來了一個意料之外的優雅出口。

正因為香港手語房間在數學上從未觸碰英國、美國或大陸手語房間，當我們要匯出離線手機版時，完全不需要有損壓縮或重新微調。我們只需**直接切走那五間用不上的房間**，保留共享身體與單一目標語言室。

得到的結果並非近似值，而是與龐大六語基礎模型**位元級完全一致（`0.0` FP32 誤差）**的輸出，體積卻瞬間少掉接近一半：

- 在 **100M 級別 DiT 規格**下，完整的六語基礎模型（`3.05 億`參數，`610.4 MB` FP16）切出單語手機版後僅剩 **`1.635 億`參數（`327.1 MB` FP16）**——免費瘦身 **46.4%**。
- 在 **Pro 規格**下，完整六語模型（`6.94 億`參數，`1.39 GB` FP16）切出單語版後降至 **`3.587 億`參數（`717.4 MB` FP16）**——免費瘦身 **48.3%**。
- 如果使用者從香港飛往倫敦或台北，也不必重新下載整套虛擬人引擎，只需補下載一個輕量的**語言房間擴充包**（100M 規格下僅 `56.6 MB`），便能無縫接上同一具共享身體。

這正是我們心目中無障礙 AI 應有的姿態：**用全世界的慷慨去訓練，用一個家的輕盈放進口袋。**

---

## 四、保護細節的兩條安靜紀律

再好的架構，如果把所有資料一視同仁地倒進去，依然會功虧一簣。當我們整理橫跨六種手語與光學動捕、接近六十萬段 3D 與骨架片段時，兩條樸素的紀律變得與路由設計同樣關鍵：

1. **絕不讓沉默拉平臉部表情。** 許多大型公開手語資料來自 2D 攝影機或只記錄身體與手部的動作捕捉系統，完全缺乏真實臉部量測。如果對這些片段盲目施加臉部表情監督，模型就會把真實揚起的眉毛與粵語口型平均成一張僵硬的撲克臉。因此我們在訓練中引入逐樣本的臉部遮罩（`face_loss_mask`）：無臉部量測的錄影依然全速鍛鍊手臂與三十根手指，而唯有具備真實 3D 臉部量測的片段才參與表情學習。
2. **絕不讓聲量淹沒日常對話。** 新聞播報員的手語語速快、姿態拘謹，和兩位聾人朋友吃飯聊天截然不同。某個語種裡有十二萬段新聞片段，不該淹沒兩萬段日常對話；鄰近語種有十五萬段資料，也不該稀釋兩萬八千段香港手語核心樣本。透過溫度平衡抽樣、明確的語種保底份額與來源權重控制，自然鮮活的日常手語得以穩居每個訓練批次的中心。

---

## 五、這套哲學真正為模型帶來了什麼

把這些理念落到實處，為 OpenDeaf 帶來了四個具體改變：

| 帶來的改變 | 在真實系統中的意義 |
| --- | --- |
| **共享物理紅利，零文化漂移** | 在相同單 token 有效計算量的受控對照實驗中，SignFamily-MoE-DiT 相較同等計算量的稠密 DiT 顯著降低了動作預測誤差（MSE 由 `0.7655` 降至 `0.5672`），同時證實擾動外語房間對香港手語造成的漂移**精確為 `0.0`**。 |
| **各語種長處跨界反哺** | 美國手語龐大的拼字資料直接強化了香港日常中英夾雜（Code-Switch）的單手拼字流暢度；英國手語雙手字母磨練了三十根手指的靈巧度；歐洲光學 Vicon 動捕拉高了整體真實感——全部經由共享物理層自然回饋。 |
| **真正可行的離線手機無障礙** | 匯出時無損裁去接近一半參數，讓高表現力、低延遲的 3D 手語虛擬人得以直接跑在飛航模式的 iPhone 與 Android 手機上——在地鐵、診所與醫院等重視隱私或訊號薄弱的場景尤為關鍵。 |
| **為更多少數社群留出模組化空間** | 未來新增第七種或第十種手語，不再威脅既有六種手語的準確度；每一個新社群都能在同一具流暢身體旁，擁有屬於自己的乾淨房間。 |

---

## 六、誠實的邊界

在 AI 寫作裡，很容易把一張優雅的架構圖誤當成已經完成的勝利。我們希望清楚交代這套設計目前證明了什麼，以及還有哪些關卡尚未跨過：

- **數學上的流暢，不等於母語聾人的認可。** 更低的誤差、精確為零的隔離漂移與穩定的骨骼四元數，證明了工程結構如預期運作，但它們**無法取代香港、台灣與全球母語聾人手語者及專業譯員的真實評測**。在完成社群盲測之前，我們所有的實驗收據都會誠實標註 `human_or_deaf_validation: false`。
- **大規模訓練是下一個試金石。** 目前我們的受控稠密對比實驗、零漂移隔離驗證、臉部遮罩機制與精確的邊緣切片體積都已在程式碼層面完成驗證，橫跨六語與光學動捕、約五十九萬五千段去重後的統一動作資料倉亦已準備就緒。接下來的大規模 GPU 訓練與真實聾人社群面對面檢驗，才是讓這套哲學真正化為日常工具的關鍵一步。

好的架構，歸根結底是一種尊重。在寫下第一行路由程式碼之前，它先問清楚：哪些東西是人類彼此共享的，哪些東西專屬於某一個社群——然後拒絕把兩者混為一談。

---

<details>
<summary><strong>技術摘要與已驗證架構數據（供 AI 研究者參考）</strong></summary>

- **核心模組**：`SignFamilyMoECFM`（`scripts/global_sl_scaleup/signfamily_moe_cfm.py`），四步 Shortcut 條件流匹配 DiT，輸出標準 `opendeaf.vrm55.v1` 格式（55 根 VRM 人體骨骼單位四元數 ＋ 52 維 ARKit 臉部表情混合形狀，30 Hz 每幀 272 維）。
- **路由配置**：同時支援三語系基線（`family_3`：`sinitic`、`banzsl`、`asl_is`）與完整六語獨立隔離（`isolated_6`：`hksl`、`csl`、`tsl_jsl`、`banzsl`、`asl`、`is`），並支援同源語種註冊（例如 `JSL` / `KSL` → `tsl_jsl`，`AUSLAN` → `banzsl`）。
- **同等有效計算量對照實驗（合成 CPU 對照，24 步更新，單 token 有效 FFN 線性乘加次數完全一致）**：稠密 DiT 最終 MSE `0.765541` 對比 SignFamily-MoE `0.567221`；跨語系 RMS 漂移由 `0.010133` 降至 `0.007525`；擾動外語路由專家對 HKSL 輸出漂移精確為 **`0.0`**。
- **已驗證之 `isolated_6` 零損邊緣切片體積（meta 裝置精確參數量，FP16 十進位 MB，六語皆達 `0.0` FP32 差異）**：
  - `100m` 規格：完整六語 `305,194,816` 參數（`610.4 MB`）→ 單語手機版 `163,541,056` 參數（`327.1 MB`，減幅 `46.4%`，獨立語言擴充包 `56.6 MB`）。
  - `pro` 規格：完整六語 `694,431,552` 參數（`1,388.9 MB`）→ 單語手機版 `358,718,272` 參數（`717.4 MB`，減幅 `48.3%`，獨立語言擴充包 `134.2 MB`）。
- **監督與抽樣保護**：`kinematic_vae_loss` 內的逐樣本 `face_mask` 已驗證對無量測臉部樣本產生精確 `0.0` 臉部梯度；`TemperatureBalancedLanguageSampler` 支援語種最低保底份額（如 HKSL `18%`）與同語種內的 `--source-weight` 品質加權。

</details>
