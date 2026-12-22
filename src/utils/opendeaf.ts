export type OpenDeafLang = 'en' | 'zh-HK' | 'zh-CN';

export const studyPath = '/writing/2026-12-15-opendeaf/';
export const chinesePath = studyPath + 'zh-hk/';
export const simplifiedPath = studyPath + 'zh-cn/';
export const studyImage = '/images/opendeaf/cover.jpg';

export const part2Path = '/writing/2026-12-19-opendeaf1-two-tier-sign-language/';
export const part2TraditionalPath = part2Path + 'zh-hk/';
export const part2SimplifiedPath = part2Path + 'zh-cn/';

export const part3Path = '/writing/2026-12-22-one-body-many-languages/';
export const part3TraditionalPath = part3Path + 'zh-hk/';
export const part3SimplifiedPath = part3Path + 'zh-cn/';

export function normalizeLang(lang?: OpenDeafLang, chinese?: boolean): OpenDeafLang {
  if (lang) return lang;
  return chinese ? 'zh-HK' : 'en';
}

// Short labels keep the dated journal scannable, including notes inside disclosures.
export function journalHeadings(langOrZh: OpenDeafLang | boolean = 'en') {
  const lang: OpenDeafLang =
    typeof langOrZh === 'boolean' ? (langOrZh ? 'zh-HK' : 'en') : langOrZh;
  const isZh = lang !== 'en';
  const wristSlug =
    lang === 'zh-HK'
      ? '左手腕偏了-128-厘米'
      : lang === 'zh-CN'
        ? '左手腕偏了-128-厘米'
        : 'the-left-wrist-was-128-cm-off';
  const pauseSlug =
    lang === 'zh-HK'
      ? '三萬段轉寫為甚麼停了標註'
      : lang === 'zh-CN'
        ? '三万段转写为什么停了标注'
        : 'why-i-paused-labelling';

  const rows: [string, string, string, string, number?][] = [
    ['demos', 'Three demos', '三段示範', '三段示范', 0],
    ['stack', 'How OpenDeaf works', '模型架構', '模型架构', 0],
    ['dinner-reading', 'Dinner plans', '晚飯幾點？', '晚饭几点？', 15],
    ['dinner-probes', '13 ways to say it', '晚飯的 13 種說法', '晚饭的 13 种说法'],
    ['train-language', 'Cantonese pretraining', '粵語預訓練', '粤语预训练'],
    ['sense-test', 'Word senses', '詞義測試', '词义测试'],
    ['train-tagger', 'LoRA and news', 'LoRA 與新聞', 'LoRA 与新闻'],
    ['source-test', 'Who said it?', '誰說活動延期？', '谁说活动延期？'],
    [wristSlug, 'Wrist position', '手腕位置', '手腕位置'],
    ['hand-measurements', '61 frames of hand error', '雙手誤差的 61 幀', '双手误差的 61 帧'],
    ['news-test', 'TVB news', 'TVB 新聞', 'TVB 新闻'],
    ['sync', 'Audio and subtitle timing', '聲畫與字幕對齊', '声画与字幕对齐'],
    [pauseSlug, 'The labelling pause', '暫停標註的原因', '暂停标注的原因'],
    ['review-cost', 'Cost of a second read', '覆核費用', '复核费用'],
    ['split-test', 'Joined sentences', '連句測試', '连句测试'],
    ['speech', 'Whisper errors', '語音轉寫', '语音转写', 14],
    ['corpus', 'Duplicate captions', '重複字幕', '重复字幕', 13],
    ['paired-data', 'Caption pairs', '雙語字幕數目', '双语字幕数目'],
    ['scoring', 'Correcting the score', '修正評分', '修正评分', 12],
    ['shortcut', 'Mask leakage', '遮罩洩漏', '遮罩泄漏'],
    ['teacher-test', 'Teacher vs Shortcut', '兩個模型的比較', '两个模型的比较'],
    ['time-bug', 'A timing bug', '時間錯配', '时间错配'],
    ['planning', 'Reading the sentence', '理解句子', '理解句子', 11],
    ['bridge', 'Skipping the 4B model', '省去 4B 模型', '省去 4B 模型'],
    ['generator', 'Motion training', '動作訓練', '动作训练', 10],
    ['training-hardware', 'GPU hours and cost', 'GPU 時數與費用', 'GPU 时数与费用'],
    ['training-data', 'Datasets by stage', '各階段資料集', '各阶段数据集'],
    ['train-cfm', 'Training CFM DiT', '訓練 CFM DiT', '训练 CFM DiT'],
    ['flow-matching', 'From noise to motion', '從雜訊到動作', '从噪声到动作'],
    ['caption-pool', '18,435 training clips', '18,435 段訓練片', '18,435 段训练片'],
    ['sampling', 'Sampling ratios', '抽樣比例', '抽样比例'],
    ['phone-log', 'On the phone', '手機示範', '手机示范', 9],
    ['outtake-notes', 'What went wrong', '失敗片段', '失败片段'],
    ['vae-training', 'MotionVAE', '動作重建', '动作重建', 8],
    ['train-vae', 'Six branches', '六個分支', '六个分支'],
    ['codec-pool', '30,000 training steps', '三萬步訓練', '三万步训练'],
    ['long-sequence', 'Drifting arms', '手臂漂移', '手臂漂移'],
    ['rig', 'The avatar rig', '角色骨架', '角色骨架', 7],
    ['rig-build', 'Building in Blender', 'Blender 建模', 'Blender 建模'],
    ['rotations', 'Finger rotation', '手指旋轉', '手指旋转'],
    ['wrists', 'Sideways fingers', '手指側彎', '手指侧弯', 6],
    ['pilot', 'Four early renders', '四張早期渲染圖', '四张早期渲染图'],
    ['finger-tests', 'iOS finger tests', 'iOS 手指測試', 'iOS 手指测试'],
    ['first-day', 'The first dinner', '第一頓飯', '第一顿饭', 5],
    ['next', 'What comes next', '下一步', '下一步', 0],
    ['build-log', 'Training timeline', '訓練時間表', '训练时间表', 0],
    ['check-results', 'Reproduce the results', '重算結果', '重算结果', 0],
    ['sources', 'Sources and images', '資料來源與圖片', '数据来源与图片', 0],
  ];

  return rows.map(([slug, english, zhHk, zhCn, day]) => ({
    slug,
    text: lang === 'zh-CN' ? zhCn : lang === 'zh-HK' ? zhHk : english,
    depth: day === undefined ? 3 : 2,
    expanded: slug === 'generator',
    date: day ? (isZh ? `12月${day}日` : `${day} Dec`) : undefined,
  }));
}
