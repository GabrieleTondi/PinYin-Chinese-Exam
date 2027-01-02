import type { TextbookListeningTrack } from './types';

// Official listening audio tracks from New Concept Chinese 1 (Libro.pdf, Lessons 1–14 inclusive),
// transcribed verbatim from the lesson pages and Listening Scripts (录音文本, pp. 87–90).
export const TEXTBOOK_LISTENING_TRACKS: TextbookListeningTrack[] = [
  // =========================================================================
  // LESSON 1 (p. 2) — Track 01-1
  // =========================================================================
  {
    id: 'book-01-1',
    trackCode: '01-1',
    lesson: 1,
    page: 2,
    kind: 'dialogue',
    titleZh: '你叫什么名字',
    titleEn: 'What are their names?',
    titleIt: 'Come si chiamano?',
    instructionsEn: 'Listen to the recording and answer the question: What are their names?',
    instructionsIt: 'Ascolta la registrazione e rispondi alla domanda: come si chiamano?',
    comprehensionQ: {
      zh: '他们叫什么？',
      pinyin: 'Tāmen jiào shénme?',
      en: 'What are their names?',
      it: 'Come si chiamano?',
      answerZh: '王方方、林木、刘大双、刘小双。',
      answerPinyin: 'Wáng Fāngfāng, Lín Mù, Liú Dàshuāng, Liú Xiǎoshuāng.',
      answerEn: 'Wang Fangfang, Lin Mu, Liu Dashuang, and Liu Xiaoshuang.',
      answerIt: 'Wang Fangfang, Lin Mu, Liu Dashuang e Liu Xiaoshuang.',
    },
    items: [
      {
        id: 'b01-1-1',
        label: '1',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '你好！', pinyin: 'Nǐ hǎo!', en: 'Hello!', it: 'Ciao!' },
          { speaker: '林木', gender: 'male', role: 'narration', zh: '你好！', pinyin: 'Nǐ hǎo!', en: 'Hello!', it: 'Ciao!' },
        ],
      },
      {
        id: 'b01-1-2',
        label: '2',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'question', zh: '我叫王方方。你叫什么名字？', pinyin: 'Wǒ jiào Wáng Fāngfāng. Nǐ jiào shénme míngzi?', en: 'My name is Wang Fangfang. What is your name?', it: 'Mi chiamo Wang Fangfang. Come ti chiami?' },
          { speaker: '林木', gender: 'male', role: 'answer', zh: '我姓林，叫林木。', pinyin: 'Wǒ xìng Lín, jiào Lín Mù.', en: 'My surname is Lin, my name is Lin Mu.', it: 'Il mio cognome è Lin, mi chiamo Lin Mu.' },
        ],
      },
      {
        id: 'b01-1-3',
        label: '3',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama lui?' },
          { speaker: '林木', gender: 'male', role: 'answer', zh: '他叫刘大双。', pinyin: 'Tā jiào Liú Dàshuāng.', en: 'His name is Liu Dashuang.', it: 'Si chiama Liu Dashuang.' },
        ],
      },
      {
        id: 'b01-1-4',
        label: '4',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama lui?' },
          { speaker: '林木', gender: 'male', role: 'answer', zh: '他叫刘小双。', pinyin: 'Tā jiào Liú Xiǎoshuāng.', en: 'His name is Liu Xiaoshuang.', it: 'Si chiama Liu Xiaoshuang.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 2 (p. 4–5) — Tracks 02-1 / 02-2 & 02-4
  // =========================================================================
  {
    id: 'book-02-2',
    trackCode: '02-1 / 02-2',
    lesson: 2,
    page: 4,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '他叫姚明 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (names)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (nomi)',
    instructionsEn: 'Listen to the recording and answer based on the name hints.',
    instructionsIt: 'Ascolta la registrazione e rispondi usando i nomi suggeriti.',
    items: [
      {
        id: 'b02-2-1',
        label: '1',
        hints: [{ zh: '王方方', pinyin: 'Wáng Fāngfāng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你叫什么名字？', pinyin: 'Nǐ jiào shénme míngzi?', en: 'What is your name?', it: 'Come ti chiami?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我叫王方方。', pinyin: 'Wǒ jiào Wáng Fāngfāng.', en: 'My name is Wang Fangfang.', it: 'Mi chiamo Wang Fangfang.' },
        ],
      },
      {
        id: 'b02-2-2',
        label: '2',
        hints: [{ zh: '王玉英', pinyin: 'Wáng Yùyīng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is her name?', it: 'Come si chiama lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她叫王玉英。', pinyin: 'Tā jiào Wáng Yùyīng.', en: 'Her name is Wang Yuying.', it: 'Si chiama Wang Yuying.' },
        ],
      },
      {
        id: 'b02-2-3',
        label: '3',
        hints: [{ zh: '丁山', pinyin: 'Dīng Shān' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is he called?', it: 'Come si chiama lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他叫丁山。', pinyin: 'Tā jiào Dīng Shān.', en: 'His name is Ding Shan.', it: 'Si chiama Ding Shan.' },
        ],
      },
      {
        id: 'b02-2-4',
        label: '4',
        hints: [{ zh: '马华', pinyin: 'Mǎ Huá' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is he called?', it: 'Come si chiama lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他叫马华。', pinyin: 'Tā jiào Mǎ Huá.', en: 'His name is Ma Hua.', it: 'Si chiama Ma Hua.' },
        ],
      },
      {
        id: 'b02-2-5',
        label: '5',
        hints: [{ zh: '孙中平', pinyin: 'Sūn Zhōngpíng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is he called?', it: 'Come si chiama lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他叫孙中平。', pinyin: 'Tā jiào Sūn Zhōngpíng.', en: 'His name is Sun Zhongping.', it: 'Si chiama Sun Zhongping.' },
        ],
      },
      {
        id: 'b02-2-6',
        label: '6',
        hints: [{ zh: '于文乐', pinyin: 'Yú Wénlè' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is she called?', it: 'Come si chiama lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她叫于文乐。', pinyin: 'Tā jiào Yú Wénlè.', en: 'Her name is Yu Wenle.', it: 'Si chiama Yu Wenle.' },
        ],
      },
      {
        id: 'b02-2-7',
        label: '7',
        hints: [{ zh: '吴明玉', pinyin: 'Wú Míngyù' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is she called?', it: 'Come si chiama lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她叫吴明玉。', pinyin: 'Tā jiào Wú Míngyù.', en: 'Her name is Wu Mingyu.', it: 'Si chiama Wu Mingyu.' },
        ],
      },
      {
        id: 'b02-2-8',
        label: '8',
        hints: [{ zh: '邓丽君', pinyin: 'Dèng Lìjūn' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is she called?', it: 'Come si chiama lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她叫邓丽君。', pinyin: 'Tā jiào Dèng Lìjūn.', en: 'Her name is Teresa Teng (Deng Lijun).', it: 'Si chiama Deng Lijun (Teresa Teng).' },
        ],
      },
      {
        id: 'b02-2-9',
        label: '9',
        hints: [{ zh: '李小龙', pinyin: 'Lǐ Xiǎolóng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is he called?', it: 'Come si chiama lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他叫李小龙。', pinyin: 'Tā jiào Lǐ Xiǎolóng.', en: 'His name is Bruce Lee (Li Xiaolong).', it: 'Si chiama Li Xiaolong (Bruce Lee).' },
        ],
      },
      {
        id: 'b02-2-10',
        label: '10',
        hints: [{ zh: '姚明', pinyin: 'Yáo Míng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么？', pinyin: 'Tā jiào shénme?', en: 'What is he called?', it: 'Come si chiama lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他叫姚明。', pinyin: 'Tā jiào Yáo Míng.', en: 'His name is Yao Ming.', it: 'Si chiama Yao Ming.' },
        ],
      },
    ],
  },
  {
    id: 'book-02-4',
    trackCode: '02-4',
    lesson: 2,
    page: 5,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer following the example (surname & name)',
    titleIt: 'Chiedi e rispondi seguendo l’esempio (cognome e nome)',
    instructionsEn: 'Listen to the pattern drill and practice saying surname and full name.',
    instructionsIt: 'Ascolta l’esercizio guidato e pratica cognome e nome completo.',
    items: [
      {
        id: 'b02-4-1',
        label: '(1)',
        hints: [{ zh: '他', pinyin: 'tā' }, { zh: '林木', pinyin: 'Lín Mù' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他姓林，叫林木。', pinyin: 'Tā xìng Lín, jiào Lín Mù.', en: 'His surname is Lin, his name is Lin Mu.', it: 'Fa di cognome Lin, si chiama Lin Mu.' },
        ],
      },
      {
        id: 'b02-4-2',
        label: '(2)',
        hints: [{ zh: '他', pinyin: 'tā' }, { zh: '李小龙', pinyin: 'Lǐ Xiǎolóng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他姓李，叫李小龙。', pinyin: 'Tā xìng Lǐ, jiào Lǐ Xiǎolóng.', en: 'His surname is Li, his name is Li Xiaolong.', it: 'Fa di cognome Li, si chiama Li Xiaolong.' },
        ],
      },
      {
        id: 'b02-4-3',
        label: '(3)',
        hints: [{ zh: '他', pinyin: 'tā' }, { zh: '姚明', pinyin: 'Yáo Míng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他姓姚，叫姚明。', pinyin: 'Tā xìng Yáo, jiào Yáo Míng.', en: 'His surname is Yao, his name is Yao Ming.', it: 'Fa di cognome Yao, si chiama Yao Ming.' },
        ],
      },
      {
        id: 'b02-4-4',
        label: '(4)',
        hints: [{ zh: '她', pinyin: 'tā' }, { zh: '王玉英', pinyin: 'Wáng Yùyīng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is her name?', it: 'Come si chiama lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她姓王，叫王玉英。', pinyin: 'Tā xìng Wáng, jiào Wáng Yùyīng.', en: 'Her surname is Wang, her name is Wang Yuying.', it: 'Fa di cognome Wang, si chiama Wang Yuying.' },
        ],
      },
      {
        id: 'b02-4-5',
        label: '(5)',
        hints: [{ zh: '他', pinyin: 'tā' }, { zh: '丁山', pinyin: 'Dīng Shān' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他叫什么名字？', pinyin: 'Tā jiào shénme míngzi?', en: 'What is his name?', it: 'Come si chiama?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他姓丁，叫丁山。', pinyin: 'Tā xìng Dīng, jiào Dīng Shān.', en: 'His surname is Ding, his name is Ding Shan.', it: 'Fa di cognome Ding, si chiama Ding Shan.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 3 (p. 6) — Track 03-1
  // =========================================================================
  {
    id: 'book-03-1',
    trackCode: '03-1',
    lesson: 3,
    page: 6,
    kind: 'dialogue',
    titleZh: '他是中国人',
    titleEn: 'What are their nationalities?',
    titleIt: 'Di che nazionalità sono?',
    instructionsEn: 'Listen to the recording and answer: What are their nationalities?',
    instructionsIt: 'Ascolta la registrazione e rispondi: di che nazionalità sono?',
    comprehensionQ: {
      zh: '他们是哪国人？',
      pinyin: 'Tāmen shì nǎ guó rén?',
      en: 'What are their nationalities?',
      it: 'Di che nazionalità sono?',
      answerZh: '林木和刘大双是中国人，大卫是法国人。',
      answerPinyin: 'Lín Mù hé Liú Dàshuāng shì Zhōngguórén, Dàwèi shì Fǎguórén.',
      answerEn: 'Lin Mu and Liu Dashuang are Chinese; David is French.',
      answerIt: 'Lin Mu e Liu Dashuang sono cinesi; David è francese.',
    },
    items: [
      {
        id: 'b03-1-1',
        label: '1',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '这是林木，他是中国人。', pinyin: 'Zhè shì Lín Mù, tā shì Zhōngguórén.', en: 'This is Lin Mu, he is Chinese.', it: 'Questo è Lin Mu, è cinese.' },
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '这是大卫，他是法国人。', pinyin: 'Zhè shì Dàwèi, tā shì Fǎguórén.', en: 'This is David, he is French.', it: 'Questo è David, è francese.' },
        ],
      },
      {
        id: 'b03-1-2',
        label: '2',
        lines: [
          { speaker: '大卫', gender: 'male', role: 'narration', zh: '您好！认识您很高兴。', pinyin: 'Nín hǎo! Rènshi nín hěn gāoxìng.', en: 'Hello! Nice to meet you.', it: 'Salve! Piacere di conoscerLa.' },
          { speaker: '林木', gender: 'male', role: 'narration', zh: '您好！认识您我也很高兴。', pinyin: 'Nín hǎo! Rènshi nín wǒ yě hěn gāoxìng.', en: 'Hello! Nice to meet you too.', it: 'Salve! Piacere anche per me.' },
        ],
      },
      {
        id: 'b03-1-3',
        label: '3',
        lines: [
          { speaker: '大卫', gender: 'male', role: 'question', zh: '那是谁？', pinyin: 'Nà shì shéi?', en: 'Who is that?', it: 'Chi è quello?' },
          { speaker: '王方方', gender: 'female', role: 'answer', zh: '他是刘大双。', pinyin: 'Tā shì Liú Dàshuāng.', en: 'He is Liu Dashuang.', it: 'È Liu Dashuang.' },
        ],
      },
      {
        id: 'b03-1-4',
        label: '4',
        lines: [
          { speaker: '大卫', gender: 'male', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '王方方', gender: 'female', role: 'answer', zh: '他是中国人。', pinyin: 'Tā shì Zhōngguórén.', en: 'He is Chinese.', it: 'È cinese.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 4 (p. 8–9) — Tracks 04-1 / 04-2 & 04-4
  // =========================================================================
  {
    id: 'book-04-2',
    trackCode: '04-1 / 04-2',
    lesson: 4,
    page: 8,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '他是哪国人 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (nationalities)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (nazionalità)',
    instructionsEn: 'Listen to the recording and identify each person and nationality.',
    instructionsIt: 'Ascolta la registrazione e identifica persona e nazionalità.',
    items: [
      {
        id: 'b04-2-1',
        label: '1',
        hints: [{ zh: '大卫', pinyin: 'Dàwèi' }, { zh: '法国人', pinyin: 'Fǎguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是谁？', pinyin: 'Tā shì shéi?', en: 'Who is he?', it: 'Chi è lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是大卫。', pinyin: 'Tā shì Dàwèi.', en: 'He is David.', it: 'È David.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是法国人。', pinyin: 'Tā shì Fǎguórén.', en: 'He is French.', it: 'È francese.' },
        ],
      },
      {
        id: 'b04-2-2',
        label: '2',
        hints: [{ zh: '孔子', pinyin: 'Kǒngzǐ' }, { zh: '中国人', pinyin: 'Zhōngguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是谁？', pinyin: 'Tā shì shéi?', en: 'Who is he?', it: 'Chi è lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是孔子。', pinyin: 'Tā shì Kǒngzǐ.', en: 'He is Confucius.', it: 'È Confucio.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是中国人。', pinyin: 'Tā shì Zhōngguórén.', en: 'He is Chinese.', it: 'È cinese.' },
        ],
      },
      {
        id: 'b04-2-3',
        label: '3',
        hints: [{ zh: '贝多芬', pinyin: 'Bèiduōfēn' }, { zh: '德国人', pinyin: 'Déguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是谁？', pinyin: 'Tā shì shéi?', en: 'Who is he?', it: 'Chi è lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是贝多芬。', pinyin: 'Tā shì Bèiduōfēn.', en: 'He is Beethoven.', it: 'È Beethoven.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是德国人。', pinyin: 'Tā shì Déguórén.', en: 'He is German.', it: 'È tedesco.' },
        ],
      },
      {
        id: 'b04-2-4',
        label: '4',
        hints: [{ zh: '毕加索', pinyin: 'Bìjiāsuǒ' }, { zh: '西班牙人', pinyin: 'Xībānyárén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是谁？', pinyin: 'Tā shì shéi?', en: 'Who is he?', it: 'Chi è lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是毕加索。', pinyin: 'Tā shì Bìjiāsuǒ.', en: 'He is Picasso.', it: 'È Picasso.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是西班牙人。', pinyin: 'Tā shì Xībānyárén.', en: 'He is Spanish.', it: 'È spagnolo.' },
        ],
      },
      {
        id: 'b04-2-5',
        label: '5',
        hints: [{ zh: '曼德拉', pinyin: 'Màndélā' }, { zh: '南非人', pinyin: 'Nánfēirén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是谁？', pinyin: 'Tā shì shéi?', en: 'Who is he?', it: 'Chi è lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是曼德拉。', pinyin: 'Tā shì Màndélā.', en: 'He is Mandela.', it: 'È Mandela.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is he?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是南非人。', pinyin: 'Tā shì Nánfēirén.', en: 'He is South African.', it: 'È sudafricano.' },
        ],
      },
      {
        id: 'b04-2-6',
        label: '6',
        hints: [{ zh: '梦露', pinyin: 'Mènglù' }, { zh: '美国人', pinyin: 'Měiguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她是谁？', pinyin: 'Tā shì shéi?', en: 'Who is she?', it: 'Chi è lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是梦露。', pinyin: 'Tā shì Mènglù.', en: 'She is Marilyn Monroe.', it: 'È Marilyn Monroe.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is she?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是美国人。', pinyin: 'Tā shì Měiguórén.', en: 'She is American.', it: 'È americana.' },
        ],
      },
      {
        id: 'b04-2-7',
        label: '7',
        hints: [{ zh: '巩俐', pinyin: 'Gǒng Lì' }, { zh: '中国人', pinyin: 'Zhōngguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她是谁？', pinyin: 'Tā shì shéi?', en: 'Who is she?', it: 'Chi è lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是巩俐。', pinyin: 'Tā shì Gǒng Lì.', en: 'She is Gong Li.', it: 'È Gong Li.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她是哪国人？', pinyin: 'Tā shì nǎ guó rén?', en: 'What nationality is she?', it: 'Di che nazionalità è?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是中国人。', pinyin: 'Tā shì Zhōngguórén.', en: 'She is Chinese.', it: 'È cinese.' },
        ],
      },
    ],
  },
  {
    id: 'book-04-4',
    trackCode: '04-4',
    lesson: 4,
    page: 9,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer following the example (yě · also)',
    titleIt: 'Chiedi e rispondi seguendo l’esempio (yě · anche)',
    instructionsEn: 'Practice asking nationalities in pairs using 也 (also).',
    instructionsIt: 'Esercitati a chiedere le nazionalità in coppia usando 也 (anche).',
    items: [
      {
        id: 'b04-4-1',
        label: '(1)',
        hints: [{ zh: '刘大双', pinyin: 'Liú Dàshuāng' }, { zh: '王方方', pinyin: 'Wáng Fāngfāng' }, { zh: '中国人', pinyin: 'Zhōngguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '刘大双是哪国人？', pinyin: 'Liú Dàshuāng shì nǎ guó rén?', en: 'What nationality is Liu Dashuang?', it: 'Di che nazionalità è Liu Dashuang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '刘大双是中国人。', pinyin: 'Liú Dàshuāng shì Zhōngguórén.', en: 'Liu Dashuang is Chinese.', it: 'Liu Dashuang è cinese.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '王方方是哪国人？', pinyin: 'Wáng Fāngfāng shì nǎ guó rén?', en: 'What nationality is Wang Fangfang?', it: 'Di che nazionalità è Wang Fangfang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '王方方也是中国人。', pinyin: 'Wáng Fāngfāng yě shì Zhōngguórén.', en: 'Wang Fangfang is also Chinese.', it: 'Anche Wang Fangfang è cinese.' },
        ],
      },
      {
        id: 'b04-4-2',
        label: '(2)',
        hints: [{ zh: '孔子', pinyin: 'Kǒngzǐ' }, { zh: '老子', pinyin: 'Lǎozǐ' }, { zh: '中国人', pinyin: 'Zhōngguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '孔子是哪国人？', pinyin: 'Kǒngzǐ shì nǎ guó rén?', en: 'What nationality is Confucius?', it: 'Di che nazionalità è Confucio?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '孔子是中国人。', pinyin: 'Kǒngzǐ shì Zhōngguórén.', en: 'Confucius is Chinese.', it: 'Confucio è cinese.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '老子是哪国人？', pinyin: 'Lǎozǐ shì nǎ guó rén?', en: 'What nationality is Laozi?', it: 'Di che nazionalità è Laozi?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '老子也是中国人。', pinyin: 'Lǎozǐ yě shì Zhōngguórén.', en: 'Laozi is also Chinese.', it: 'Anche Laozi è cinese.' },
        ],
      },
      {
        id: 'b04-4-3',
        label: '(3)',
        hints: [{ zh: '歌德', pinyin: 'Gēdé' }, { zh: '贝多芬', pinyin: 'Bèiduōfēn' }, { zh: '德国人', pinyin: 'Déguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '歌德是哪国人？', pinyin: 'Gēdé shì nǎ guó rén?', en: 'What nationality is Goethe?', it: 'Di che nazionalità è Goethe?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '歌德是德国人。', pinyin: 'Gēdé shì Déguórén.', en: 'Goethe is German.', it: 'Goethe è tedesco.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '贝多芬是哪国人？', pinyin: 'Bèiduōfēn shì nǎ guó rén?', en: 'What nationality is Beethoven?', it: 'Di che nazionalità è Beethoven?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '贝多芬也是德国人。', pinyin: 'Bèiduōfēn yě shì Déguórén.', en: 'Beethoven is also German.', it: 'Anche Beethoven è tedesco.' },
        ],
      },
      {
        id: 'b04-4-4',
        label: '(4)',
        hints: [{ zh: '雨果', pinyin: 'Yǔguǒ' }, { zh: '罗丹', pinyin: 'Luódān' }, { zh: '法国人', pinyin: 'Fǎguórén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '雨果是哪国人？', pinyin: 'Yǔguǒ shì nǎ guó rén?', en: 'What nationality is Hugo?', it: 'Di che nazionalità è Hugo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '雨果是法国人。', pinyin: 'Yǔguǒ shì Fǎguórén.', en: 'Hugo is French.', it: 'Hugo è francese.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '罗丹是哪国人？', pinyin: 'Luódān shì nǎ guó rén?', en: 'What nationality is Rodin?', it: 'Di che nazionalità è Rodin?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '罗丹也是法国人。', pinyin: 'Luódān yě shì Fǎguórén.', en: 'Rodin is also French.', it: 'Anche Rodin è francese.' },
        ],
      },
      {
        id: 'b04-4-5',
        label: '(5)',
        hints: [{ zh: '毕加索', pinyin: 'Bìjiāsuǒ' }, { zh: '塞万提斯', pinyin: 'Sàiwàntísī' }, { zh: '西班牙人', pinyin: 'Xībānyárén' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '毕加索是哪国人？', pinyin: 'Bìjiāsuǒ shì nǎ guó rén?', en: 'What nationality is Picasso?', it: 'Di che nazionalità è Picasso?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '毕加索是西班牙人。', pinyin: 'Bìjiāsuǒ shì Xībānyárén.', en: 'Picasso is Spanish.', it: 'Picasso è spagnolo.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '塞万提斯是哪国人？', pinyin: 'Sàiwàntísī shì nǎ guó rén?', en: 'What nationality is Cervantes?', it: 'Di che nazionalità è Cervantes?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '塞万提斯也是西班牙人。', pinyin: 'Sàiwàntísī yě shì Xībānyárén.', en: 'Cervantes is also Spanish.', it: 'Anche Cervantes è spagnolo.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 5 (p. 10) — Track 05-1
  // =========================================================================
  {
    id: 'book-05-1',
    trackCode: '05-1',
    lesson: 5,
    page: 10,
    kind: 'dialogue',
    titleZh: '您是木先生吗',
    titleEn: 'Whose express mail is it?',
    titleIt: 'Di chi è il pacco espresso?',
    instructionsEn: 'Listen to the recording and answer: Whose express mail is it?',
    instructionsIt: 'Ascolta la registrazione e rispondi: di chi è il pacco espresso?',
    comprehensionQ: {
      zh: '这是谁的快递？',
      pinyin: 'Zhè shì shéi de kuàidì?',
      en: 'Whose express mail is this?',
      it: 'Di chi è questo pacco espresso?',
      answerZh: '这是林木的快递。',
      answerPinyin: 'Zhè shì Lín Mù de kuàidì.',
      answerEn: "It is Lin Mu's express mail.",
      answerIt: 'È il pacco espresso di Lin Mu.',
    },
    items: [
      {
        id: 'b05-1-1',
        label: '1',
        lines: [
          { speaker: '邮递员', gender: 'female', role: 'question', zh: '请问，您是木先生吗？', pinyin: 'Qǐngwèn, nín shì Mù xiānsheng ma?', en: 'Excuse me, are you Mr. Mu?', it: 'Scusi, Lei è il signor Mu?' },
          { speaker: '林木', gender: 'male', role: 'answer', zh: '我不是。他姓木。', pinyin: 'Wǒ bú shì. Tā xìng Mù.', en: 'I am not. His surname is Mu.', it: 'Io no. Il suo cognome è Mu.' },
        ],
      },
      {
        id: 'b05-1-2',
        label: '2',
        lines: [
          { speaker: '邮递员', gender: 'female', role: 'narration', zh: '木先生，这是您的快递。', pinyin: 'Mù xiānsheng, zhè shì nín de kuàidì.', en: 'Mr. Mu, this is your express mail.', it: 'Signor Mu, questo è il Suo pacco.' },
          { speaker: '木先生', gender: 'male', role: 'narration', zh: '对不起，这不是我的快递。', pinyin: 'Duìbuqǐ, zhè bú shì wǒ de kuàidì.', en: 'Sorry, this is not my express mail.', it: 'Mi scusi, questo non è il mio pacco.' },
        ],
      },
      {
        id: 'b05-1-3',
        label: '3',
        lines: [
          { speaker: '邮递员', gender: 'female', role: 'question', zh: '请问，谁是木林？', pinyin: 'Qǐngwèn, shéi shì Mù Lín?', en: 'Excuse me, who is Mu Lin?', it: 'Scusi, chi è Mu Lin?' },
          { speaker: '林木', gender: 'male', role: 'answer', zh: '我叫林木，不叫木林。这是我的快递。', pinyin: 'Wǒ jiào Lín Mù, bú jiào Mù Lín. Zhè shì wǒ de kuàidì.', en: 'My name is Lin Mu, not Mu Lin. This is my express mail.', it: 'Mi chiamo Lin Mu, non Mu Lin. Questo è il mio pacco.' },
        ],
      },
      {
        id: 'b05-1-4',
        label: '4',
        lines: [
          { speaker: '邮递员', gender: 'female', role: 'narration', zh: '对不起，林先生。', pinyin: 'Duìbuqǐ, Lín xiānsheng.', en: 'Sorry, Mr. Lin.', it: 'Mi scusi, signor Lin.' },
          { speaker: '林木', gender: 'male', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
      {
        id: 'b05-1-5',
        label: '5',
        lines: [
          { speaker: '邮递员', gender: 'female', role: 'narration', zh: '再见。', pinyin: 'Zàijiàn.', en: 'Goodbye.', it: 'Arrivederci.' },
          { speaker: '林木', gender: 'male', role: 'narration', zh: '再见。', pinyin: 'Zàijiàn.', en: 'Goodbye.', it: 'Arrivederci.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 6 (p. 12–13) — Tracks 06-1 / 06-2 & 06-4
  // =========================================================================
  {
    id: 'book-06-2',
    trackCode: '06-1 / 06-2',
    lesson: 6,
    page: 12,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '他是王经理 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (forms of address)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (titoli)',
    instructionsEn: 'Listen and correct the surname/title using 不是…是…',
    instructionsIt: 'Ascolta e correggi cognome e titolo usando 不是…是…',
    items: [
      {
        id: 'b06-2-1',
        label: '1',
        hints: [{ zh: '木先生', pinyin: 'Mù xiānsheng' }, { zh: '林先生', pinyin: 'Lín xiānsheng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是木先生吗？', pinyin: 'Tā shì Mù xiānsheng ma?', en: 'Is he Mr. Mu?', it: 'È il signor Mu?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不是木先生，他是林先生。', pinyin: 'Tā bú shì Mù xiānsheng, tā shì Lín xiānsheng.', en: 'He is not Mr. Mu, he is Mr. Lin.', it: 'Non è il signor Mu, è il signor Lin.' },
        ],
      },
      {
        id: 'b06-2-2',
        label: '2',
        hints: [{ zh: '王先生', pinyin: 'Wáng xiānsheng' }, { zh: '李先生', pinyin: 'Lǐ xiānsheng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是王先生吗？', pinyin: 'Tā shì Wáng xiānsheng ma?', en: 'Is he Mr. Wang?', it: 'È il signor Wang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不是王先生，他是李先生。', pinyin: 'Tā bú shì Wáng xiānsheng, tā shì Lǐ xiānsheng.', en: 'He is not Mr. Wang, he is Mr. Li.', it: 'Non è il signor Wang, è il signor Li.' },
        ],
      },
      {
        id: 'b06-2-3',
        label: '3',
        hints: [{ zh: '于小姐', pinyin: 'Yú xiǎojie' }, { zh: '刘小姐', pinyin: 'Liú xiǎojie' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她是于小姐吗？', pinyin: 'Tā shì Yú xiǎojie ma?', en: 'Is she Miss Yu?', it: 'È la signorina Yu?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她不是于小姐，她是刘小姐。', pinyin: 'Tā bú shì Yú xiǎojie, tā shì Liú xiǎojie.', en: 'She is not Miss Yu, she is Miss Liu.', it: 'Non è la signorina Yu, è la signorina Liu.' },
        ],
      },
      {
        id: 'b06-2-4',
        label: '4',
        hints: [{ zh: '孙女士', pinyin: 'Sūn nǚshì' }, { zh: '李女士', pinyin: 'Lǐ nǚshì' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她是孙女士吗？', pinyin: 'Tā shì Sūn nǚshì ma?', en: 'Is she Ms. Sun?', it: 'È la signora Sun?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她不是孙女士，她是李女士。', pinyin: 'Tā bú shì Sūn nǚshì, tā shì Lǐ nǚshì.', en: 'She is not Ms. Sun, she is Ms. Li.', it: 'Non è la signora Sun, è la signora Li.' },
        ],
      },
      {
        id: 'b06-2-5',
        label: '5',
        hints: [{ zh: '张老师', pinyin: 'Zhāng lǎoshī' }, { zh: '刘老师', pinyin: 'Liú lǎoshī' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是张老师吗？', pinyin: 'Tā shì Zhāng lǎoshī ma?', en: 'Is he Teacher Zhang?', it: 'È il professor Zhang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不是张老师，他是刘老师。', pinyin: 'Tā bú shì Zhāng lǎoshī, tā shì Liú lǎoshī.', en: 'He is not Teacher Zhang, he is Teacher Liu.', it: 'Non è il professor Zhang, è il professor Liu.' },
        ],
      },
      {
        id: 'b06-2-6',
        label: '6',
        hints: [{ zh: '马经理', pinyin: 'Mǎ jīnglǐ' }, { zh: '王经理', pinyin: 'Wáng jīnglǐ' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是马经理吗？', pinyin: 'Tā shì Mǎ jīnglǐ ma?', en: 'Is he Manager Ma?', it: 'È il direttore Ma?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不是马经理，他是王经理。', pinyin: 'Tā bú shì Mǎ jīnglǐ, tā shì Wáng jīnglǐ.', en: 'He is not Manager Ma, he is Manager Wang.', it: 'Non è il direttore Ma, è il direttore Wang.' },
        ],
      },
      {
        id: 'b06-2-7',
        label: '7',
        hints: [{ zh: '丁大夫', pinyin: 'Dīng dàifu' }, { zh: '于大夫', pinyin: 'Yú dàifu' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他是丁大夫吗？', pinyin: 'Tā shì Dīng dàifu ma?', en: 'Is he Dr. Ding?', it: 'È il dottor Ding?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不是丁大夫，他是于大夫。', pinyin: 'Tā bú shì Dīng dàifu, tā shì Yú dàifu.', en: 'He is not Dr. Ding, he is Dr. Yu.', it: 'Non è il dottor Ding, è il dottor Yu.' },
        ],
      },
    ],
  },
  {
    id: 'book-06-4',
    trackCode: '06-4',
    lesson: 6,
    page: 13,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Polite correction & apology drill',
    titleIt: 'Esercizio di correzione cortese e scuse',
    instructionsEn: 'Listen and practice polite corrections using 对不起 / 没关系.',
    instructionsIt: 'Ascolta e pratica le correzioni cortesi con 对不起 / 没关系.',
    items: [
      {
        id: 'b06-4-1',
        label: '(1)',
        hints: [{ zh: '王先生', pinyin: 'Wáng xiānsheng' }, { zh: '李先生', pinyin: 'Lǐ xiānsheng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '您是王先生吗？', pinyin: 'Nín shì Wáng xiānsheng ma?', en: 'Are you Mr. Wang?', it: 'Lei è il signor Wang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不是，我姓李。', pinyin: 'Bú shì, wǒ xìng Lǐ.', en: 'No, my surname is Li.', it: 'No, il mio cognome è Li.' },
          { speaker: '女', gender: 'female', role: 'narration', zh: '对不起。', pinyin: 'Duìbuqǐ.', en: 'Sorry.', it: 'Mi scusi.' },
          { speaker: '男', gender: 'male', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
      {
        id: 'b06-4-2',
        label: '(2)',
        hints: [{ zh: '孙经理', pinyin: 'Sūn jīnglǐ' }, { zh: '刘经理', pinyin: 'Liú jīnglǐ' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '您是孙经理吗？', pinyin: 'Nín shì Sūn jīnglǐ ma?', en: 'Are you Manager Sun?', it: 'Lei è il direttore Sun?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不是，我姓刘。', pinyin: 'Bú shì, wǒ xìng Liú.', en: 'No, my surname is Liu.', it: 'No, il mio cognome è Liu.' },
          { speaker: '女', gender: 'female', role: 'narration', zh: '对不起。', pinyin: 'Duìbuqǐ.', en: 'Sorry.', it: 'Mi scusi.' },
          { speaker: '男', gender: 'male', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
      {
        id: 'b06-4-3',
        label: '(3)',
        hints: [{ zh: '丁老师', pinyin: 'Dīng lǎoshī' }, { zh: '张老师', pinyin: 'Zhāng lǎoshī' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '您是丁老师吗？', pinyin: 'Nín shì Dīng lǎoshī ma?', en: 'Are you Teacher Ding?', it: 'Lei è il professor Ding?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不是，我姓张。', pinyin: 'Bú shì, wǒ xìng Zhāng.', en: 'No, my surname is Zhang.', it: 'No, il mio cognome è Zhang.' },
          { speaker: '女', gender: 'female', role: 'narration', zh: '对不起。', pinyin: 'Duìbuqǐ.', en: 'Sorry.', it: 'Mi scusi.' },
          { speaker: '男', gender: 'male', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
      {
        id: 'b06-4-4',
        label: '(4)',
        hints: [{ zh: '王大夫', pinyin: 'Wáng dàifu' }, { zh: '于大夫', pinyin: 'Yú dàifu' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '您是王大夫吗？', pinyin: 'Nín shì Wáng dàifu ma?', en: 'Are you Dr. Wang?', it: 'Lei è il dottor Wang?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不是，我姓于。', pinyin: 'Bú shì, wǒ xìng Yú.', en: 'No, my surname is Yu.', it: 'No, il mio cognome è Yu.' },
          { speaker: '女', gender: 'female', role: 'narration', zh: '对不起。', pinyin: 'Duìbuqǐ.', en: 'Sorry.', it: 'Mi scusi.' },
          { speaker: '男', gender: 'male', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
      {
        id: 'b06-4-5',
        label: '(5)',
        hints: [{ zh: '李小姐', pinyin: 'Lǐ xiǎojie' }, { zh: '林小姐', pinyin: 'Lín xiǎojie' }],
        lines: [
          { speaker: '男', gender: 'male', role: 'question', zh: '您是李小姐吗？', pinyin: 'Nín shì Lǐ xiǎojie ma?', en: 'Are you Miss Li?', it: 'Lei è la signorina Li?' },
          { speaker: '女', gender: 'female', role: 'answer', zh: '不是，我姓林。', pinyin: 'Bú shì, wǒ xìng Lín.', en: 'No, my surname is Lin.', it: 'No, il mio cognome è Lin.' },
          { speaker: '男', gender: 'male', role: 'narration', zh: '对不起。', pinyin: 'Duìbuqǐ.', en: 'Sorry.', it: 'Mi scusi.' },
          { speaker: '女', gender: 'female', role: 'narration', zh: '没关系。', pinyin: 'Méi guānxi.', en: "It doesn't matter.", it: 'Non importa.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 7 (p. 14) — Track 07-1
  // =========================================================================
  {
    id: 'book-07-1',
    trackCode: '07-1',
    lesson: 7,
    page: 14,
    kind: 'dialogue',
    titleZh: '他做什么工作',
    titleEn: 'Who is the busiest?',
    titleIt: 'Chi è il più occupato?',
    instructionsEn: 'Listen to the recording and answer: Who is the busiest?',
    instructionsIt: 'Ascolta la registrazione e rispondi: chi è il più occupato?',
    comprehensionQ: {
      zh: '谁最忙？',
      pinyin: 'Shéi zuì máng?',
      en: 'Who is the busiest?',
      it: 'Chi è il più occupato?',
      answerZh: '家庭主妇最忙。',
      answerPinyin: 'Jiātíng zhǔfù zuì máng.',
      answerEn: 'The housewife is the busiest.',
      answerIt: 'La casalinga è la più occupata.',
    },
    items: [
      {
        id: 'b07-1-1',
        label: '1',
        image: './photo/textbook/driver.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他是司机。他很忙。', pinyin: 'Tā shì sījī. Tā hěn máng.', en: 'He is a driver. He is very busy.', it: 'È autista. È molto occupato.' },
        ],
      },
      {
        id: 'b07-1-2',
        label: '2',
        image: './photo/textbook/reporter.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '她做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does she do?', it: 'Che lavoro fa lei?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '她是记者。她很忙。', pinyin: 'Tā shì jìzhě. Tā hěn máng.', en: 'She is a reporter. She is very busy.', it: 'È giornalista. È molto occupata.' },
        ],
      },
      {
        id: 'b07-1-3',
        label: '3',
        image: './photo/textbook/doctor.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他是医生。他也很忙。', pinyin: 'Tā shì yīshēng. Tā yě hěn máng.', en: 'He is a doctor. He is also very busy.', it: 'È medico. Anche lui è molto occupato.' },
        ],
      },
      {
        id: 'b07-1-4',
        label: '4',
        image: './photo/textbook/manager.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他是经理。他非常忙。', pinyin: 'Tā shì jīnglǐ. Tā fēicháng máng.', en: 'He is a manager. He is extremely busy.', it: 'È direttore. È estremamente occupato.' },
        ],
      },
      {
        id: 'b07-1-5',
        label: '5',
        image: './photo/textbook/housewife.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '她做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does she do?', it: 'Che lavoro fa lei?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '她是家庭主妇。', pinyin: 'Tā shì jiātíng zhǔfù.', en: 'She is a housewife.', it: 'È casalinga.' },
        ],
      },
      {
        id: 'b07-1-6',
        label: '6',
        image: './photo/textbook/housewife_busy.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '她忙不忙？', pinyin: 'Tā máng bu máng?', en: 'Is she busy?', it: 'È occupata?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '她最忙。', pinyin: 'Tā zuì máng.', en: 'She is the busiest.', it: 'È la più occupata.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 8 (p. 16–17) — Tracks 08-1 / 08-2 & 08-4
  // =========================================================================
  {
    id: 'book-08-2',
    trackCode: '08-1 / 08-2',
    lesson: 8,
    page: 16,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '她很忙 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (jobs & states)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (lavori e stati)',
    instructionsEn: 'Listen and answer about each profession and how busy/tired/happy they are.',
    instructionsIt: 'Ascolta e rispondi su ogni professione e sul relativo stato.',
    items: [
      {
        id: 'b08-2-1',
        label: '1',
        image: './photo/textbook/housewife_busy.jpg',
        hints: [{ zh: '家庭主妇', pinyin: 'jiātíng zhǔfù' }, { zh: '很忙', pinyin: 'hěn máng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does she do?', it: 'Che lavoro fa lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是家庭主妇。', pinyin: 'Tā shì jiātíng zhǔfù.', en: 'She is a housewife.', it: 'È casalinga.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她忙不忙？', pinyin: 'Tā máng bu máng?', en: 'Is she busy?', it: 'È occupata?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她很忙。', pinyin: 'Tā hěn máng.', en: 'She is very busy.', it: 'È molto occupata.' },
        ],
      },
      {
        id: 'b08-2-2',
        label: '2',
        image: './photo/textbook/waiter.jpg',
        hints: [{ zh: '服务员', pinyin: 'fúwùyuán' }, { zh: '很忙', pinyin: 'hěn máng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是服务员。', pinyin: 'Tā shì fúwùyuán.', en: 'He is a waiter.', it: 'È cameriere.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他忙不忙？', pinyin: 'Tā máng bu máng?', en: 'Is he busy?', it: 'È occupato?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他很忙。', pinyin: 'Tā hěn máng.', en: 'He is very busy.', it: 'È molto occupato.' },
        ],
      },
      {
        id: 'b08-2-3',
        label: '3',
        image: './photo/textbook/secretary.jpg',
        hints: [{ zh: '秘书', pinyin: 'mìshū' }, { zh: '不忙', pinyin: 'bù máng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does she do?', it: 'Che lavoro fa lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是秘书。', pinyin: 'Tā shì mìshū.', en: 'She is a secretary.', it: 'È segretaria.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她忙不忙？', pinyin: 'Tā máng bu máng?', en: 'Is she busy?', it: 'È occupata?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她不忙。', pinyin: 'Tā bù máng.', en: 'She is not busy.', it: 'Non è occupata.' },
        ],
      },
      {
        id: 'b08-2-4',
        label: '4',
        image: './photo/textbook/chef.jpg',
        hints: [{ zh: '厨师', pinyin: 'chúshī' }, { zh: '非常累', pinyin: 'fēicháng lèi' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是厨师。', pinyin: 'Tā shì chúshī.', en: 'He is a chef.', it: 'È cuoco.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他累不累？', pinyin: 'Tā lèi bu lèi?', en: 'Is he tired?', it: 'È stanco?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他非常累。', pinyin: 'Tā fēicháng lèi.', en: 'He is extremely tired.', it: 'È estremamente stanco.' },
        ],
      },
      {
        id: 'b08-2-5',
        label: '5',
        image: './photo/textbook/lawyer.jpg',
        hints: [{ zh: '律师', pinyin: 'lǜshī' }, { zh: '很辛苦', pinyin: 'hěn xīnkǔ' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does she do?', it: 'Che lavoro fa lei?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是律师。', pinyin: 'Tā shì lǜshī.', en: 'She is a lawyer.', it: 'È avvocato.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她辛苦不辛苦？', pinyin: 'Tā xīnkǔ bu xīnkǔ?', en: 'Is her work hard?', it: 'È faticoso il suo lavoro?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她很辛苦。', pinyin: 'Tā hěn xīnkǔ.', en: 'She works very hard.', it: 'È molto faticoso.' },
        ],
      },
      {
        id: 'b08-2-6',
        label: '6',
        image: './photo/textbook/athlete.jpg',
        hints: [{ zh: '运动员', pinyin: 'yùndòngyuán' }, { zh: '非常累', pinyin: 'fēicháng lèi' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是运动员。', pinyin: 'Tā shì yùndòngyuán.', en: 'He is an athlete.', it: 'È atleta.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他累不累？', pinyin: 'Tā lèi bu lèi?', en: 'Is he tired?', it: 'È stanco?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他非常累。', pinyin: 'Tā fēicháng lèi.', en: 'He is extremely tired.', it: 'È estremamente stanco.' },
        ],
      },
      {
        id: 'b08-2-7',
        label: '7',
        image: './photo/textbook/student.jpg',
        hints: [{ zh: '学生', pinyin: 'xuésheng' }, { zh: '不快乐', pinyin: 'bú kuàilè' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他做什么工作？', pinyin: 'Tā zuò shénme gōngzuò?', en: 'What does he do?', it: 'Che lavoro fa lui?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是学生。', pinyin: 'Tā shì xuésheng.', en: 'He is a student.', it: 'È studente.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他快乐不快乐？', pinyin: 'Tā kuàilè bu kuàilè?', en: 'Is he happy?', it: 'È felice?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他不快乐。', pinyin: 'Tā bú kuàilè.', en: 'He is not happy.', it: 'Non è felice.' },
        ],
      },
    ],
  },
  {
    id: 'book-08-4',
    trackCode: '08-4',
    lesson: 8,
    page: 17,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer about jobs & feelings',
    titleIt: 'Chiedi e rispondi su lavoro e stati d’animo',
    instructionsEn: 'Listen to the pattern Q&A with A-not-A questions (忙不忙, 累不累, 辛苦不辛苦, 快乐不快乐).',
    instructionsIt: 'Ascolta il botta e risposta con domande A-non-A.',
    items: [
      {
        id: 'b08-4-1',
        label: '(1)',
        hints: [{ zh: '林木', pinyin: 'Lín Mù' }, { zh: '律师', pinyin: 'lǜshī' }, { zh: '辛苦', pinyin: 'xīnkǔ' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '林木做什么工作？', pinyin: 'Lín Mù zuò shénme gōngzuò?', en: 'What does Lin Mu do?', it: 'Che lavoro fa Lin Mu?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是律师。', pinyin: 'Tā shì lǜshī.', en: 'He is a lawyer.', it: 'È avvocato.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他辛苦不辛苦？', pinyin: 'Tā xīnkǔ bu xīnkǔ?', en: 'Is his work hard?', it: 'È faticoso?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他很辛苦。', pinyin: 'Tā hěn xīnkǔ.', en: 'Yes, very hard.', it: 'Sì, molto.' },
        ],
      },
      {
        id: 'b08-4-2',
        label: '(2)',
        hints: [{ zh: '孙中平', pinyin: 'Sūn Zhōngpíng' }, { zh: '医生', pinyin: 'yīshēng' }, { zh: '忙', pinyin: 'máng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '孙中平做什么工作？', pinyin: 'Sūn Zhōngpíng zuò shénme gōngzuò?', en: 'What does Sun Zhongping do?', it: 'Che lavoro fa Sun Zhongping?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是医生。', pinyin: 'Tā shì yīshēng.', en: 'He is a doctor.', it: 'È medico.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他忙不忙？', pinyin: 'Tā máng bu máng?', en: 'Is he busy?', it: 'È occupato?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他很忙。', pinyin: 'Tā hěn máng.', en: 'He is very busy.', it: 'È molto occupato.' },
        ],
      },
      {
        id: 'b08-4-3',
        label: '(3)',
        hints: [{ zh: '王玉英', pinyin: 'Wáng Yùyīng' }, { zh: '家庭主妇', pinyin: 'jiātíng zhǔfù' }, { zh: '累', pinyin: 'lèi' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '王玉英做什么工作？', pinyin: 'Wáng Yùyīng zuò shénme gōngzuò?', en: 'What does Wang Yuying do?', it: 'Che lavoro fa Wang Yuying?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是家庭主妇。', pinyin: 'Tā shì jiātíng zhǔfù.', en: 'She is a housewife.', it: 'È casalinga.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她累不累？', pinyin: 'Tā lèi bu lèi?', en: 'Is she tired?', it: 'È stanca?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她很累。', pinyin: 'Tā hěn lèi.', en: 'She is very tired.', it: 'È molto stanca.' },
        ],
      },
      {
        id: 'b08-4-4',
        label: '(4)',
        hints: [{ zh: '大卫', pinyin: 'Dàwèi' }, { zh: '学生', pinyin: 'xuésheng' }, { zh: '快乐', pinyin: 'kuàilè' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '大卫做什么工作？', pinyin: 'Dàwèi zuò shénme gōngzuò?', en: 'What does David do?', it: 'Che lavoro fa David?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他是学生。', pinyin: 'Tā shì xuésheng.', en: 'He is a student.', it: 'È studente.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他快乐不快乐？', pinyin: 'Tā kuàilè bu kuàilè?', en: 'Is he happy?', it: 'È felice?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他很快乐。', pinyin: 'Tā hěn kuàilè.', en: 'He is very happy.', it: 'È molto felice.' },
        ],
      },
      {
        id: 'b08-4-5',
        label: '(5)',
        hints: [{ zh: '于文乐', pinyin: 'Yú Wénlè' }, { zh: '服务员', pinyin: 'fúwùyuán' }, { zh: '辛苦', pinyin: 'xīnkǔ' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '于文乐做什么工作？', pinyin: 'Yú Wénlè zuò shénme gōngzuò?', en: 'What does Yu Wenle do?', it: 'Che lavoro fa Yu Wenle?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她是服务员。', pinyin: 'Tā shì fúwùyuán.', en: 'She is a waitress.', it: 'È cameriera.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她辛苦不辛苦？', pinyin: 'Tā xīnkǔ bu xīnkǔ?', en: 'Is her work hard?', it: 'È faticoso?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她很辛苦。', pinyin: 'Tā hěn xīnkǔ.', en: 'Yes, very hard.', it: 'Sì, molto.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 9 (p. 18) — Track 09-1
  // =========================================================================
  {
    id: 'book-09-1',
    trackCode: '09-1',
    lesson: 9,
    page: 18,
    kind: 'dialogue',
    titleZh: '他们喜欢做什么',
    titleEn: 'Who likes singing?',
    titleIt: 'A chi piace cantare?',
    instructionsEn: 'Listen to the recording and answer: Who likes singing?',
    instructionsIt: 'Ascolta la registrazione e rispondi: a chi piace cantare?',
    comprehensionQ: {
      zh: '谁喜欢唱歌？',
      pinyin: 'Shéi xǐhuan chàng gē?',
      en: 'Who likes singing?',
      it: 'A chi piace cantare?',
      answerZh: '王方方喜欢唱歌。',
      answerPinyin: 'Wáng Fāngfāng xǐhuan chàng gē.',
      answerEn: 'Wang Fangfang likes singing.',
      answerIt: 'A Wang Fangfang piace cantare.',
    },
    items: [
      {
        id: 'b09-1-1',
        label: '1',
        image: './photo/textbook/basketball.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '林木喜欢做什么？', pinyin: 'Lín Mù xǐhuan zuò shénme?', en: 'What does Lin Mu like doing?', it: 'Cosa piace fare a Lin Mu?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他喜欢打篮球。', pinyin: 'Tā xǐhuan dǎ lánqiú.', en: 'He likes playing basketball.', it: 'Gli piace giocare a basket.' },
        ],
      },
      {
        id: 'b09-1-2',
        label: '2',
        image: './photo/textbook/singing.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '王方方喜欢做什么？', pinyin: 'Wáng Fāngfāng xǐhuan zuò shénme?', en: 'What does Wang Fangfang like doing?', it: 'Cosa piace fare a Wang Fangfang?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '她喜欢唱歌。', pinyin: 'Tā xǐhuan chàng gē.', en: 'She likes singing.', it: 'Le piace cantare.' },
        ],
      },
      {
        id: 'b09-1-3',
        label: '3',
        image: './photo/textbook/taijiquan.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '刘大双喜欢做什么？', pinyin: 'Liú Dàshuāng xǐhuan zuò shénme?', en: 'What does Liu Dashuang like doing?', it: 'Cosa piace fare a Liu Dashuang?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他喜欢打太极拳。', pinyin: 'Tā xǐhuan dǎ tàijíquán.', en: 'He likes doing taijiquan.', it: 'Gli piace fare taijiquan.' },
        ],
      },
      {
        id: 'b09-1-4',
        label: '4',
        image: './photo/textbook/internet.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '她喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does she like doing?', it: 'Cosa le piace fare?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '她喜欢上网。', pinyin: 'Tā xǐhuan shàng wǎng.', en: 'She likes surfing the Internet.', it: 'Le piace navigare online.' },
        ],
      },
      {
        id: 'b09-1-5',
        label: '5',
        image: './photo/textbook/chinese_food.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '他们喜欢做什么？', pinyin: 'Tāmen xǐhuan zuò shénme?', en: 'What do they like doing?', it: 'Cosa piace fare a loro?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '他们都喜欢吃中国菜。', pinyin: 'Tāmen dōu xǐhuan chī zhōngguócài.', en: 'They all like eating Chinese food.', it: 'A tutti piace mangiare cibo cinese.' },
        ],
      },
      {
        id: 'b09-1-6',
        label: '6',
        image: './photo/textbook/sleeping.jpg',
        lines: [
          { speaker: 'A', gender: 'female', role: 'question', zh: '你呢？', pinyin: 'Nǐ ne?', en: 'And you?', it: 'E tu?' },
          { speaker: 'B', gender: 'male', role: 'answer', zh: '我喜欢睡觉。', pinyin: 'Wǒ xǐhuan shuì jiào.', en: 'I like sleeping.', it: 'Mi piace dormire.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 10 (p. 20–21) — Tracks 10-1 / 10-2 & 10-4
  // =========================================================================
  {
    id: 'book-10-2',
    trackCode: '10-1 / 10-2',
    lesson: 10,
    page: 20,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '我喜欢上网 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (hobbies)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (hobby)',
    instructionsEn: 'Listen and answer about hobbies using 喜欢 / 不喜欢 / 也喜欢.',
    instructionsIt: 'Ascolta e rispondi sugli hobby usando 喜欢 / 不喜欢 / 也喜欢.',
    items: [
      {
        id: 'b10-2-1',
        label: '1',
        image: './photo/textbook/music.jpg',
        hints: [{ zh: '喜欢', pinyin: 'xǐhuan' }, { zh: '听音乐', pinyin: 'tīng yīnyuè' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢做什么？', pinyin: 'Nǐ xǐhuan zuò shénme?', en: 'What do you like doing?', it: 'Cosa ti piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我喜欢听音乐。', pinyin: 'Wǒ xǐhuan tīng yīnyuè.', en: 'I like listening to music.', it: 'Mi piace ascoltare musica.' },
        ],
      },
      {
        id: 'b10-2-2',
        label: '2',
        image: './photo/textbook/fitness.jpg',
        hints: [{ zh: '喜欢', pinyin: 'xǐhuan' }, { zh: '健身', pinyin: 'jiànshēn' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢做什么？', pinyin: 'Nǐ xǐhuan zuò shénme?', en: 'What do you like doing?', it: 'Cosa ti piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我喜欢健身。', pinyin: 'Wǒ xǐhuan jiànshēn.', en: 'I like working out.', it: 'Mi piace fare fitness.' },
        ],
      },
      {
        id: 'b10-2-3',
        label: '3',
        image: './photo/textbook/no_tea.jpg',
        hints: [{ zh: '不喜欢', pinyin: 'bù xǐhuan' }, { zh: '喝茶', pinyin: 'hē chá' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢喝茶吗？', pinyin: 'Nǐ xǐhuan hē chá ma?', en: 'Do you like drinking tea?', it: 'Ti piace bere il tè?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我不喜欢喝茶。', pinyin: 'Wǒ bù xǐhuan hē chá.', en: "I don't like drinking tea.", it: 'Non mi piace bere il tè.' },
        ],
      },
      {
        id: 'b10-2-4',
        label: '4',
        image: './photo/textbook/movie.jpg',
        hints: [{ zh: '不喜欢看电视', pinyin: 'bù xǐhuan kàn diànshì' }, { zh: '喜欢看电影', pinyin: 'xǐhuan kàn diànyǐng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢看电视吗？', pinyin: 'Nǐ xǐhuan kàn diànshì ma?', en: 'Do you like watching TV?', it: 'Ti piace guardare la TV?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我不喜欢看电视，我喜欢看电影。', pinyin: 'Wǒ bù xǐhuan kàn diànshì, wǒ xǐhuan kàn diànyǐng.', en: "I don't like watching TV; I like watching movies.", it: 'Non mi piace guardare la TV, mi piace guardare i film.' },
        ],
      },
      {
        id: 'b10-2-5',
        label: '5',
        image: './photo/textbook/reading.jpg',
        hints: [{ zh: '不喜欢看报纸', pinyin: 'bù xǐhuan kàn bàozhǐ' }, { zh: '喜欢读书', pinyin: 'xǐhuan dú shū' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢看报纸吗？', pinyin: 'Nǐ xǐhuan kàn bàozhǐ ma?', en: 'Do you like reading newspapers?', it: 'Ti piace leggere il giornale?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我不喜欢看报纸，我喜欢读书。', pinyin: 'Wǒ bù xǐhuan kàn bàozhǐ, wǒ xǐhuan dú shū.', en: "I don't like reading newspapers; I like reading books.", it: 'Non mi piace leggere il giornale, mi piace leggere libri.' },
        ],
      },
      {
        id: 'b10-2-6',
        label: '6',
        image: './photo/textbook/weibo.jpg',
        hints: [{ zh: '喜欢上网', pinyin: 'xǐhuan shàng wǎng' }, { zh: '喜欢写微博', pinyin: 'xǐhuan xiě wēibó' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢不喜欢上网？', pinyin: 'Nǐ xǐhuan bu xǐhuan shàng wǎng?', en: 'Do you like surfing the Internet?', it: 'Ti piace navigare online?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我喜欢上网，我喜欢写微博。', pinyin: 'Wǒ xǐhuan shàng wǎng, wǒ xǐhuan xiě wēibó.', en: 'I like surfing the net, I like writing on Weibo.', it: 'Mi piace navigare online, mi piace scrivere su Weibo.' },
        ],
      },
      {
        id: 'b10-2-7',
        label: '7',
        image: './photo/textbook/opera.jpg',
        hints: [{ zh: '喜欢看电影', pinyin: 'xǐhuan kàn diànyǐng' }, { zh: '也喜欢看京剧', pinyin: 'yě xǐhuan kàn jīngjù' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你喜欢做什么？', pinyin: 'Nǐ xǐhuan zuò shénme?', en: 'What do you like doing?', it: 'Cosa ti piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我喜欢看电影，也喜欢看京剧。', pinyin: 'Wǒ xǐhuan kàn diànyǐng, yě xǐhuan kàn jīngjù.', en: 'I like watching movies, and I also like Beijing opera.', it: 'Mi piace guardare film e anche l’opera di Pechino.' },
        ],
      },
    ],
  },
  {
    id: 'book-10-4',
    trackCode: '10-4',
    lesson: 10,
    page: 21,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer about preferences',
    titleIt: 'Chiedi e rispondi sulle preferenze',
    instructionsEn: 'Listen to the short negative answer followed by what each person likes doing.',
    instructionsIt: 'Ascolta la risposta negativa seguita da ciò che la persona preferisce fare.',
    items: [
      {
        id: 'b10-4-1',
        label: '(1)',
        hints: [{ zh: '看电影', pinyin: 'kàn diànyǐng' }, { zh: '写微博', pinyin: 'xiě wēibó' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢看电影吗？', pinyin: 'Tā xǐhuan kàn diànyǐng ma?', en: 'Does he like watching movies?', it: 'Gli piace guardare film?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不喜欢。', pinyin: 'Bù xǐhuan.', en: 'No.', it: 'No.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does he like doing?', it: 'Cosa gli piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他喜欢写微博。', pinyin: 'Tā xǐhuan xiě wēibó.', en: 'He likes writing on Weibo.', it: 'Gli piace scrivere su Weibo.' },
        ],
      },
      {
        id: 'b10-4-2',
        label: '(2)',
        hints: [{ zh: '看报纸', pinyin: 'kàn bàozhǐ' }, { zh: '读书', pinyin: 'dú shū' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢看报纸吗？', pinyin: 'Tā xǐhuan kàn bàozhǐ ma?', en: 'Does he like reading newspapers?', it: 'Gli piace leggere il giornale?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不喜欢。', pinyin: 'Bù xǐhuan.', en: 'No.', it: 'No.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does he like doing?', it: 'Cosa gli piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他喜欢读书。', pinyin: 'Tā xǐhuan dú shū.', en: 'He likes reading books.', it: 'Gli piace leggere libri.' },
        ],
      },
      {
        id: 'b10-4-3',
        label: '(3)',
        hints: [{ zh: '看电视', pinyin: 'kàn diànshì' }, { zh: '看电影', pinyin: 'kàn diànyǐng' }],
        lines: [
          { speaker: '男', gender: 'male', role: 'question', zh: '她喜欢看电视吗？', pinyin: 'Tā xǐhuan kàn diànshì ma?', en: 'Does she like watching TV?', it: 'Le piace guardare la TV?' },
          { speaker: '女', gender: 'female', role: 'answer', zh: '不喜欢。', pinyin: 'Bù xǐhuan.', en: 'No.', it: 'No.' },
          { speaker: '男', gender: 'male', role: 'question', zh: '她喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does she like doing?', it: 'Cosa le piace fare?' },
          { speaker: '女', gender: 'female', role: 'answer', zh: '她喜欢看电影。', pinyin: 'Tā xǐhuan kàn diànyǐng.', en: 'She likes watching movies.', it: 'Le piace guardare film.' },
        ],
      },
      {
        id: 'b10-4-4',
        label: '(4)',
        hints: [{ zh: '健身', pinyin: 'jiànshēn' }, { zh: '上网', pinyin: 'shàng wǎng' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢健身吗？', pinyin: 'Tā xǐhuan jiànshēn ma?', en: 'Does he like working out?', it: 'Gli piace fare fitness?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '不喜欢。', pinyin: 'Bù xǐhuan.', en: 'No.', it: 'No.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does he like doing?', it: 'Cosa gli piace fare?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他喜欢上网。', pinyin: 'Tā xǐhuan shàng wǎng.', en: 'He likes surfing the net.', it: 'Gli piace navigare online.' },
        ],
      },
      {
        id: 'b10-4-5',
        label: '(5)',
        hints: [{ zh: '唱歌', pinyin: 'chàng gē' }, { zh: '听音乐', pinyin: 'tīng yīnyuè' }],
        lines: [
          { speaker: '男', gender: 'male', role: 'question', zh: '她喜欢唱歌吗？', pinyin: 'Tā xǐhuan chàng gē ma?', en: 'Does she like singing?', it: 'Le piace cantare?' },
          { speaker: '女', gender: 'female', role: 'answer', zh: '不喜欢。', pinyin: 'Bù xǐhuan.', en: 'No.', it: 'No.' },
          { speaker: '男', gender: 'male', role: 'question', zh: '她喜欢做什么？', pinyin: 'Tā xǐhuan zuò shénme?', en: 'What does she like doing?', it: 'Cosa le piace fare?' },
          { speaker: '女', gender: 'female', role: 'answer', zh: '她喜欢听音乐。', pinyin: 'Tā xǐhuan tīng yīnyuè.', en: 'She likes listening to music.', it: 'Le piace ascoltare musica.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 11 (p. 22) — Track 11-1
  // =========================================================================
  {
    id: 'book-11-1',
    trackCode: '11-1',
    lesson: 11,
    page: 22,
    kind: 'dialogue',
    titleZh: '我有一个姐姐',
    titleEn: 'Does Wang Fangfang have a boyfriend?',
    titleIt: 'Wang Fangfang ha un fidanzato?',
    instructionsEn: 'Listen to the monologue and answer: Does Wang Fangfang have a boyfriend?',
    instructionsIt: 'Ascolta il monologo e rispondi: Wang Fangfang ha un fidanzato?',
    comprehensionQ: {
      zh: '王方方有没有男朋友？',
      pinyin: 'Wáng Fāngfāng yǒu méiyǒu nánpéngyou?',
      en: 'Does Wang Fangfang have a boyfriend?',
      it: 'Wang Fangfang ha un fidanzato?',
      answerZh: '她没有男朋友。',
      answerPinyin: 'Tā méiyǒu nánpéngyou.',
      answerEn: 'She does not have a boyfriend.',
      answerIt: 'Non ha un fidanzato.',
    },
    items: [
      {
        id: 'b11-1-1',
        label: '1',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我叫王方方。', pinyin: 'Wǒ jiào Wáng Fāngfāng.', en: 'My name is Wang Fangfang.', it: 'Mi chiamo Wang Fangfang.' },
        ],
      },
      {
        id: 'b11-1-2',
        label: '2',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我爸爸是经理，他很忙。', pinyin: 'Wǒ bàba shì jīnglǐ, tā hěn máng.', en: 'My dad is a manager; he is very busy.', it: 'Mio papà è direttore, è molto occupato.' },
        ],
      },
      {
        id: 'b11-1-3',
        label: '3',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我妈妈是家庭主妇，她很漂亮。', pinyin: 'Wǒ māma shì jiātíng zhǔfù, tā hěn piàoliang.', en: 'My mom is a housewife; she is very pretty.', it: 'Mia mamma è casalinga, è molto bella.' },
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '她有很多漂亮的衣服。', pinyin: 'Tā yǒu hěn duō piàoliang de yīfu.', en: 'She has many pretty clothes.', it: 'Ha molti vestiti belli.' },
        ],
      },
      {
        id: 'b11-1-4',
        label: '4',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我没有哥哥，有一个姐姐。', pinyin: 'Wǒ méiyǒu gēge, yǒu yí ge jiějie.', en: "I don't have an elder brother; I have one elder sister.", it: 'Non ho un fratello maggiore, ho una sorella maggiore.' },
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我姐姐有男朋友，她喜欢约会。', pinyin: 'Wǒ jiějie yǒu nánpéngyou, tā xǐhuan yuēhuì.', en: 'My elder sister has a boyfriend; she likes dating.', it: 'Mia sorella maggiore ha un fidanzato, le piace uscire in coppia.' },
        ],
      },
      {
        id: 'b11-1-5',
        label: '5',
        image: './photo/textbook/no_boyfriend.jpg',
        lines: [
          { speaker: '王方方', gender: 'female', role: 'narration', zh: '我没有男朋友，我喜欢上网。', pinyin: 'Wǒ méiyǒu nánpéngyou, wǒ xǐhuan shàng wǎng.', en: "I don't have a boyfriend; I like surfing the Internet.", it: 'Non ho un fidanzato, mi piace navigare online.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 12 (p. 24–25) — Tracks 12-1 / 12-2, 12-4 (numbers) & 12-5
  // =========================================================================
  {
    id: 'book-12-2',
    trackCode: '12-1 / 12-2',
    lesson: 12,
    page: 24,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '他家有几口人 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (family & numbers)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (famiglia)',
    instructionsEn: 'Listen and answer about siblings and family size.',
    instructionsIt: 'Ascolta e rispondi su fratelli, sorelle e numero di familiari.',
    items: [
      {
        id: 'b12-2-1',
        label: '1',
        image: './photo/textbook/elder_sister.jpg',
        hints: [{ zh: '一个', pinyin: 'yí ge' }, { zh: '姐姐', pinyin: 'jiějie' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她有姐姐吗？', pinyin: 'Tā yǒu jiějie ma?', en: 'Does she have an elder sister?', it: 'Ha una sorella maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她有姐姐。', pinyin: 'Tā yǒu jiějie.', en: 'She has an elder sister.', it: 'Sì, ha una sorella maggiore.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '她有几个姐姐？', pinyin: 'Tā yǒu jǐ ge jiějie?', en: 'How many elder sisters does she have?', it: 'Quante sorelle maggiori ha?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她有一个姐姐。', pinyin: 'Tā yǒu yí ge jiějie.', en: 'She has one elder sister.', it: 'Ha una sorella maggiore.' },
        ],
      },
      {
        id: 'b12-2-2',
        label: '2',
        image: './photo/textbook/younger_brother.jpg',
        hints: [{ zh: '一个', pinyin: 'yí ge' }, { zh: '弟弟', pinyin: 'dìdi' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他有弟弟吗？', pinyin: 'Tā yǒu dìdi ma?', en: 'Does he have a younger brother?', it: 'Ha un fratello minore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他有弟弟。', pinyin: 'Tā yǒu dìdi.', en: 'He has a younger brother.', it: 'Sì, ha un fratello minore.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他有几个弟弟？', pinyin: 'Tā yǒu jǐ ge dìdi?', en: 'How many younger brothers does he have?', it: 'Quanti fratelli minori ha?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他有一个弟弟。', pinyin: 'Tā yǒu yí ge dìdi.', en: 'He has one younger brother.', it: 'Ha un fratello minore.' },
        ],
      },
      {
        id: 'b12-2-3',
        label: '3',
        image: './photo/textbook/two_sisters.jpg',
        hints: [{ zh: '两个', pinyin: 'liǎng ge' }, { zh: '妹妹', pinyin: 'mèimei' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他有没有妹妹？', pinyin: 'Tā yǒu méiyǒu mèimei?', en: 'Does he have a younger sister?', it: 'Ha sorelle minori?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他有妹妹。', pinyin: 'Tā yǒu mèimei.', en: 'He has a younger sister.', it: 'Sì, ha sorelle minori.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '他有几个妹妹？', pinyin: 'Tā yǒu jǐ ge mèimei?', en: 'How many younger sisters does he have?', it: 'Quante sorelle minori ha?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他有两个妹妹。', pinyin: 'Tā yǒu liǎng ge mèimei.', en: 'He has two younger sisters.', it: 'Ha due sorelle minori.' },
        ],
      },
      {
        id: 'b12-2-4',
        label: '4',
        image: './photo/textbook/no_brother.jpg',
        hints: [{ zh: '没有', pinyin: 'méiyǒu' }, { zh: '哥哥', pinyin: 'gēge' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他有没有哥哥？', pinyin: 'Tā yǒu méiyǒu gēge?', en: 'Does he have an elder brother?', it: 'Ha un fratello maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他没有哥哥。', pinyin: 'Tā méiyǒu gēge.', en: 'He does not have an elder brother.', it: 'Non ha fratelli maggiori.' },
        ],
      },
      {
        id: 'b12-2-5',
        label: '5',
        image: './photo/textbook/no_boyfriend.jpg',
        hints: [{ zh: '没有', pinyin: 'méiyǒu' }, { zh: '男朋友', pinyin: 'nánpéngyou' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她姐姐有没有男朋友？', pinyin: 'Tā jiějie yǒu méiyǒu nánpéngyou?', en: 'Does her elder sister have a boyfriend?', it: 'Sua sorella maggiore ha un fidanzato?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她姐姐没有男朋友。', pinyin: 'Tā jiějie méiyǒu nánpéngyou.', en: 'Her elder sister does not have a boyfriend.', it: 'Sua sorella maggiore non ha un fidanzato.' },
        ],
      },
      {
        id: 'b12-2-6',
        label: '6',
        image: './photo/textbook/family_5.jpg',
        hints: [{ zh: '他家', pinyin: 'tā jiā' }, { zh: '五口', pinyin: 'wǔ kǒu' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '他家有几口人？', pinyin: 'Tā jiā yǒu jǐ kǒu rén?', en: 'How many people are in his family?', it: 'Quante persone ci sono nella sua famiglia?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '他家有五口人。', pinyin: 'Tā jiā yǒu wǔ kǒu rén.', en: 'There are five people in his family.', it: 'Nella sua famiglia ci sono cinque persone.' },
        ],
      },
      {
        id: 'b12-2-7',
        label: '7',
        image: './photo/textbook/family_3.jpg',
        hints: [{ zh: '她家', pinyin: 'tā jiā' }, { zh: '三口', pinyin: 'sān kǒu' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她家有几口人？', pinyin: 'Tā jiā yǒu jǐ kǒu rén?', en: 'How many people are in her family?', it: 'Quante persone ci sono nella sua famiglia?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她家有三口人。', pinyin: 'Tā jiā yǒu sān kǒu rén.', en: 'There are three people in her family.', it: 'Nella sua famiglia ci sono tre persone.' },
        ],
      },
    ],
  },
  {
    id: 'book-12-4',
    trackCode: '12-4',
    lesson: 12,
    page: 25,
    kind: 'numbers',
    titleZh: '听录音，跟读数字',
    titleEn: 'Listen and repeat numbers (0–99)',
    titleIt: 'Ascolta e ripeti i numeri (0–99)',
    instructionsEn: 'Listen to the recording and repeat each number sequence.',
    instructionsIt: 'Ascolta la registrazione e ripeti ad alta voce le sequenze numeriche.',
    items: [
      {
        id: 'b12-4-1',
        label: '1–10 & 0',
        lines: [
          {
            speaker: '播音',
            gender: 'female',
            role: 'narration',
            zh: '一、二、三、四、五、六、七、八、九、十、零。',
            pinyin: 'yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí, líng.',
            en: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0.',
            it: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0.',
          },
        ],
      },
      {
        id: 'b12-4-2',
        label: '11–20',
        lines: [
          {
            speaker: '播音',
            gender: 'male',
            role: 'narration',
            zh: '十一、十二、十三、十四、十五、十六、十七、十八、十九、二十。',
            pinyin: 'shíyī, shí’èr, shísān, shísì, shíwǔ, shíliù, shíqī, shíbā, shíjiǔ, èrshí.',
            en: '11, 12, 13, 14, 15, 16, 17, 18, 19, 20.',
            it: '11, 12, 13, 14, 15, 16, 17, 18, 19, 20.',
          },
        ],
      },
      {
        id: 'b12-4-3',
        label: '21–30',
        lines: [
          {
            speaker: '播音',
            gender: 'female',
            role: 'narration',
            zh: '二十一、二十二、二十三、二十四、二十五、二十六、二十七、二十八、二十九、三十。',
            pinyin: 'èrshíyī, èrshí’èr, èrshísān, èrshísì, èrshíwǔ, èrshíliù, èrshíqī, èrshíbā, èrshíjiǔ, sānshí.',
            en: '21, 22, 23, 24, 25, 26, 27, 28, 29, 30.',
            it: '21, 22, 23, 24, 25, 26, 27, 28, 29, 30.',
          },
        ],
      },
      {
        id: 'b12-4-4',
        label: '51–60',
        lines: [
          {
            speaker: '播音',
            gender: 'male',
            role: 'narration',
            zh: '五十一、五十二、五十三、五十四、五十五、五十六、五十七、五十八、五十九、六十。',
            pinyin: 'wǔshíyī, wǔshí’èr, wǔshísān, wǔshísì, wǔshíwǔ, wǔshíliù, wǔshíqī, wǔshíbā, wǔshíjiǔ, liùshí.',
            en: '51, 52, 53, 54, 55, 56, 57, 58, 59, 60.',
            it: '51, 52, 53, 54, 55, 56, 57, 58, 59, 60.',
          },
        ],
      },
      {
        id: 'b12-4-5',
        label: '91–99',
        lines: [
          {
            speaker: '播音',
            gender: 'female',
            role: 'narration',
            zh: '九十一、九十二、九十三、九十四、九十五、九十六、九十七、九十八、九十九。',
            pinyin: 'jiǔshíyī, jiǔshí’èr, jiǔshísān, jiǔshísì, jiǔshíwǔ, jiǔshíliù, jiǔshíqī, jiǔshíbā, jiǔshíjiǔ.',
            en: '91, 92, 93, 94, 95, 96, 97, 98, 99.',
            it: '91, 92, 93, 94, 95, 96, 97, 98, 99.',
          },
        ],
      },
    ],
  },
  {
    id: 'book-12-5',
    trackCode: '12-5',
    lesson: 12,
    page: 25,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer with yǒu méiyǒu / yǒu…ma',
    titleIt: 'Chiedi e rispondi con yǒu méiyǒu / yǒu…ma',
    instructionsEn: 'Listen to the pattern drill contrasting negative 有没有 and positive 有…吗.',
    instructionsIt: 'Ascolta il drill che alterna domande 有没有 (negativo) e 有…吗 (positivo).',
    items: [
      {
        id: 'b12-5-1',
        label: '(1)',
        hints: [{ zh: '你', pinyin: 'nǐ' }, { zh: '哥哥', pinyin: 'gēge' }, { zh: '姐姐', pinyin: 'jiějie' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '你有没有哥哥？', pinyin: 'Nǐ yǒu méiyǒu gēge?', en: 'Do you have an elder brother?', it: 'Hai un fratello maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我没有哥哥。', pinyin: 'Wǒ méiyǒu gēge.', en: "I don't have an elder brother.", it: 'Non ho fratelli maggiori.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '你有姐姐吗？', pinyin: 'Nǐ yǒu jiějie ma?', en: 'Do you have an elder sister?', it: 'Hai una sorella maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '我有姐姐。', pinyin: 'Wǒ yǒu jiějie.', en: 'I have an elder sister.', it: 'Sì, ho una sorella maggiore.' },
        ],
      },
      {
        id: 'b12-5-2',
        label: '(2)',
        hints: [{ zh: '刘大双', pinyin: 'Liú Dàshuāng' }, { zh: '姐姐', pinyin: 'jiějie' }, { zh: '弟弟', pinyin: 'dìdi' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '刘大双有没有姐姐？', pinyin: 'Liú Dàshuāng yǒu méiyǒu jiějie?', en: 'Does Liu Dashuang have an elder sister?', it: 'Liu Dashuang ha una sorella maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '刘大双没有姐姐。', pinyin: 'Liú Dàshuāng méiyǒu jiějie.', en: 'Liu Dashuang does not have an elder sister.', it: 'Liu Dashuang non ha sorelle maggiori.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '刘大双有弟弟吗？', pinyin: 'Liú Dàshuāng yǒu dìdi ma?', en: 'Does Liu Dashuang have a younger brother?', it: 'Liu Dashuang ha un fratello minore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '刘大双有弟弟。', pinyin: 'Liú Dàshuāng yǒu dìdi.', en: 'Liu Dashuang has a younger brother.', it: 'Sì, ha un fratello minore.' },
        ],
      },
      {
        id: 'b12-5-3',
        label: '(3)',
        hints: [{ zh: '张老师', pinyin: 'Zhāng lǎoshī' }, { zh: '哥哥', pinyin: 'gēge' }, { zh: '妹妹', pinyin: 'mèimei' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '张老师有没有哥哥？', pinyin: 'Zhāng lǎoshī yǒu méiyǒu gēge?', en: 'Does Teacher Zhang have an elder brother?', it: 'Il prof. Zhang ha un fratello maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '张老师没有哥哥。', pinyin: 'Zhāng lǎoshī méiyǒu gēge.', en: 'Teacher Zhang does not have an elder brother.', it: 'Il prof. Zhang non ha fratelli maggiori.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '张老师有妹妹吗？', pinyin: 'Zhāng lǎoshī yǒu mèimei ma?', en: 'Does Teacher Zhang have a younger sister?', it: 'Il prof. Zhang ha una sorella minore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '张老师有妹妹。', pinyin: 'Zhāng lǎoshī yǒu mèimei.', en: 'Teacher Zhang has a younger sister.', it: 'Sì, ha una sorella minore.' },
        ],
      },
      {
        id: 'b12-5-4',
        label: '(4)',
        hints: [{ zh: '王方方', pinyin: 'Wáng Fāngfāng' }, { zh: '男朋友', pinyin: 'nánpéngyou' }, { zh: '姐姐', pinyin: 'jiějie' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '王方方有没有男朋友？', pinyin: 'Wáng Fāngfāng yǒu méiyǒu nánpéngyou?', en: 'Does Wang Fangfang have a boyfriend?', it: 'Wang Fangfang ha un fidanzato?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '王方方没有男朋友。', pinyin: 'Wáng Fāngfāng méiyǒu nánpéngyou.', en: 'Wang Fangfang does not have a boyfriend.', it: 'Wang Fangfang non ha un fidanzato.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '王方方有姐姐吗？', pinyin: 'Wáng Fāngfāng yǒu jiějie ma?', en: 'Does Wang Fangfang have an elder sister?', it: 'Wang Fangfang ha una sorella maggiore?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '王方方有姐姐。', pinyin: 'Wáng Fāngfāng yǒu jiějie.', en: 'Wang Fangfang has an elder sister.', it: 'Sì, ha una sorella maggiore.' },
        ],
      },
      {
        id: 'b12-5-5',
        label: '(5)',
        hints: [{ zh: '大卫', pinyin: 'Dàwèi' }, { zh: '报纸', pinyin: 'bàozhǐ' }, { zh: '书', pinyin: 'shū' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '大卫有没有报纸？', pinyin: 'Dàwèi yǒu méiyǒu bàozhǐ?', en: 'Does David have a newspaper?', it: 'David ha un giornale?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '大卫没有报纸。', pinyin: 'Dàwèi méiyǒu bàozhǐ.', en: 'David does not have a newspaper.', it: 'David non ha un giornale.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '大卫有书吗？', pinyin: 'Dàwèi yǒu shū ma?', en: 'Does David have a book?', it: 'David ha un libro?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '大卫有书。', pinyin: 'Dàwèi yǒu shū.', en: 'David has a book.', it: 'Sì, David ha un libro.' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 13 (p. 26) — Track 13-1
  // =========================================================================
  {
    id: 'book-13-1',
    trackCode: '13-1',
    lesson: 13,
    page: 26,
    kind: 'dialogue',
    titleZh: '我的钥匙在哪儿',
    titleEn: "Where is the husband's key?",
    titleIt: 'Dov’è la chiave del marito?',
    instructionsEn: "Listen to the recording and answer: Where is the husband's key?",
    instructionsIt: 'Ascolta la registrazione e rispondi: dov’è la chiave del marito?',
    comprehensionQ: {
      zh: '丈夫的钥匙在哪儿？',
      pinyin: 'Zhàngfu de yàoshi zài nǎr?',
      en: "Where is the husband's key?",
      it: 'Dov’è la chiave del marito?',
      answerZh: '钥匙在他手里。',
      answerPinyin: 'Yàoshi zài tā shǒu li.',
      answerEn: 'The key is in his hand.',
      answerIt: 'La chiave è nella sua mano.',
    },
    items: [
      {
        id: 'b13-1-1',
        label: '1',
        lines: [
          { speaker: '丈夫', gender: 'male', role: 'question', zh: '我的钥匙在哪儿？', pinyin: 'Wǒ de yàoshi zài nǎr?', en: 'Where is my key?', it: 'Dov’è la mia chiave?' },
          { speaker: '妻子', gender: 'female', role: 'answer', zh: '钥匙在桌子上。', pinyin: 'Yàoshi zài zhuōzi shang.', en: 'The key is on the table.', it: 'La chiave è sul tavolo.' },
        ],
      },
      {
        id: 'b13-1-2',
        label: '2',
        lines: [
          { speaker: '丈夫', gender: 'male', role: 'narration', zh: '钥匙不在桌子上。', pinyin: 'Yàoshi bú zài zhuōzi shang.', en: 'The key is not on the table.', it: 'La chiave non è sul tavolo.' },
        ],
      },
      {
        id: 'b13-1-3',
        label: '3',
        lines: [
          { speaker: '妻子', gender: 'female', role: 'question', zh: '钥匙在不在沙发上？', pinyin: 'Yàoshi zài bu zài shāfā shang?', en: 'Is the key on the sofa?', it: 'La chiave è sul divano?' },
          { speaker: '丈夫', gender: 'male', role: 'answer', zh: '不在沙发上。', pinyin: 'Bú zài shāfā shang.', en: 'Not on the sofa.', it: 'Non è sul divano.' },
        ],
      },
      {
        id: 'b13-1-4',
        label: '4',
        lines: [
          { speaker: '妻子', gender: 'female', role: 'question', zh: '在不在沙发下边？', pinyin: 'Zài bu zài shāfā xiàbian?', en: 'Is it under the sofa?', it: 'È sotto il divano?' },
          { speaker: '丈夫', gender: 'male', role: 'answer', zh: '也不在沙发下边。', pinyin: 'Yě bú zài shāfā xiàbian.', en: 'Not under the sofa either.', it: 'Non è nemmeno sotto il divano.' },
        ],
      },
      {
        id: 'b13-1-5',
        label: '5',
        lines: [
          { speaker: '妻子', gender: 'female', role: 'question', zh: '在不在电话旁边？', pinyin: 'Zài bu zài diànhuà pángbiān?', en: 'Is it beside the telephone?', it: 'È accanto al telefono?' },
          { speaker: '丈夫', gender: 'male', role: 'answer', zh: '不在电话旁边。', pinyin: 'Bú zài diànhuà pángbiān.', en: 'Not beside the telephone.', it: 'Non è accanto al telefono.' },
        ],
      },
      {
        id: 'b13-1-6',
        label: '6',
        image: './photo/textbook/key_in_hand.jpg',
        lines: [
          { speaker: '妻子', gender: 'female', role: 'question', zh: '你手里是什么？', pinyin: 'Nǐ shǒu li shì shénme?', en: 'What is that in your hand?', it: 'Cos’hai in mano?' },
        ],
      },
    ],
  },

  // =========================================================================
  // LESSON 14 (p. 28–29) — Tracks 14-1 / 14-2 & 14-4
  // =========================================================================
  {
    id: 'book-14-2',
    trackCode: '14-1 / 14-2',
    lesson: 14,
    page: 28,
    kind: 'qa_hints',
    supportsQuestionOnly: true,
    titleZh: '报纸在电脑旁边 · 听录音回答问题',
    titleEn: 'Answer the questions based on the hints (locations)',
    titleIt: 'Rispondi alle domande in base ai suggerimenti (posizioni)',
    instructionsEn: 'Listen and answer where each object or piece of furniture is located.',
    instructionsIt: 'Ascolta e rispondi indicando la posizione di ogni oggetto.',
    items: [
      {
        id: 'b14-2-1',
        label: '1',
        image: './photo/textbook/key_in_hand.jpg',
        hints: [{ zh: '钥匙', pinyin: 'yàoshi' }, { zh: '他', pinyin: 'tā' }, { zh: '手里', pinyin: 'shǒu li' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '钥匙在哪儿？', pinyin: 'Yàoshi zài nǎr?', en: 'Where is the key?', it: 'Dov’è la chiave?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '钥匙在他手里。', pinyin: 'Yàoshi zài tā shǒu li.', en: 'The key is in his hand.', it: 'La chiave è nella sua mano.' },
        ],
      },
      {
        id: 'b14-2-2',
        label: '2',
        image: './photo/textbook/table_front_sofa.jpg',
        hints: [{ zh: '餐桌', pinyin: 'cānzhuō' }, { zh: '沙发', pinyin: 'shāfā' }, { zh: '前边', pinyin: 'qiánbian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '餐桌在哪儿？', pinyin: 'Cānzhuō zài nǎr?', en: 'Where is the dining table?', it: 'Dov’è il tavolo da pranzo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '餐桌在沙发前边。', pinyin: 'Cānzhuō zài shāfā qiánbian.', en: 'The dining table is in front of the sofa.', it: 'Il tavolo da pranzo è davanti al divano.' },
        ],
      },
      {
        id: 'b14-2-3',
        label: '3',
        image: './photo/textbook/bookcase_behind_sofa.jpg',
        hints: [{ zh: '书柜', pinyin: 'shūguì' }, { zh: '沙发', pinyin: 'shāfā' }, { zh: '后边', pinyin: 'hòubian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '书柜在哪儿？', pinyin: 'Shūguì zài nǎr?', en: 'Where is the bookcase?', it: 'Dov’è la libreria?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '书柜在沙发后边。', pinyin: 'Shūguì zài shāfā hòubian.', en: 'The bookcase is behind the sofa.', it: 'La libreria è dietro al divano.' },
        ],
      },
      {
        id: 'b14-2-4',
        label: '4',
        image: './photo/textbook/desk_left_bookcase.jpg',
        hints: [{ zh: '桌子', pinyin: 'zhuōzi' }, { zh: '书柜', pinyin: 'shūguì' }, { zh: '左边', pinyin: 'zuǒbian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '桌子在哪儿？', pinyin: 'Zhuōzi zài nǎr?', en: 'Where is the table?', it: 'Dov’è il tavolo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '桌子在书柜左边。', pinyin: 'Zhuōzi zài shūguì zuǒbian.', en: 'The table is to the left of the bookcase.', it: 'Il tavolo è a sinistra della libreria.' },
        ],
      },
      {
        id: 'b14-2-5',
        label: '5',
        image: './photo/textbook/phone_right_pc.jpg',
        hints: [{ zh: '电话', pinyin: 'diànhuà' }, { zh: '电脑', pinyin: 'diànnǎo' }, { zh: '右边', pinyin: 'yòubian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '电话在哪儿？', pinyin: 'Diànhuà zài nǎr?', en: 'Where is the telephone?', it: 'Dov’è il telefono?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '电话在电脑右边。', pinyin: 'Diànhuà zài diànnǎo yòubian.', en: 'The telephone is to the right of the computer.', it: 'Il telefono è a destra del computer.' },
        ],
      },
      {
        id: 'b14-2-6',
        label: '6',
        image: './photo/textbook/tea_on_table.jpg',
        hints: [{ zh: '茶', pinyin: 'chá' }, { zh: '桌子', pinyin: 'zhuōzi' }, { zh: '上', pinyin: 'shang' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '茶在桌子上吗？', pinyin: 'Chá zài zhuōzi shang ma?', en: 'Is the tea on the table?', it: 'Il tè è sul tavolo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '茶在桌子上。', pinyin: 'Chá zài zhuōzi shang.', en: 'The tea is on the table.', it: 'Il tè è sul tavolo.' },
        ],
      },
      {
        id: 'b14-2-7',
        label: '7',
        image: './photo/textbook/ball_under_chair.jpg',
        hints: [{ zh: '篮球', pinyin: 'lánqiú' }, { zh: '椅子', pinyin: 'yǐzi' }, { zh: '下边', pinyin: 'xiàbian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '篮球在椅子下边吗？', pinyin: 'Lánqiú zài yǐzi xiàbian ma?', en: 'Is the basketball under the chair?', it: 'Il pallone da basket è sotto la sedia?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '篮球在椅子下边。', pinyin: 'Lánqiú zài yǐzi xiàbian.', en: 'The basketball is under the chair.', it: 'Il pallone da basket è sotto la sedia.' },
        ],
      },
      {
        id: 'b14-2-8',
        label: '8',
        image: './photo/textbook/clothes_in_wardrobe.jpg',
        hints: [{ zh: '妈妈的衣服', pinyin: 'māma de yīfu' }, { zh: '衣柜', pinyin: 'yīguì' }, { zh: '里', pinyin: 'li' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '妈妈的衣服在衣柜里吗？', pinyin: 'Māma de yīfu zài yīguì li ma?', en: "Are mom's clothes in the wardrobe?", it: "I vestiti della mamma sono nell'armadio?" },
          { speaker: '男', gender: 'male', role: 'answer', zh: '妈妈的衣服在衣柜里。', pinyin: 'Māma de yīfu zài yīguì li.', en: "Mom's clothes are in the wardrobe.", it: "I vestiti della mamma sono nell'armadio." },
        ],
      },
      {
        id: 'b14-2-9',
        label: '9',
        image: './photo/textbook/newspaper_beside_pc.jpg',
        hints: [{ zh: '报纸', pinyin: 'bàozhǐ' }, { zh: '电脑', pinyin: 'diànnǎo' }, { zh: '旁边', pinyin: 'pángbiān' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '报纸在不在电脑旁边？', pinyin: 'Bàozhǐ zài bu zài diànnǎo pángbiān?', en: 'Is the newspaper beside the computer?', it: 'Il giornale è accanto al computer?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '报纸在电脑旁边。', pinyin: 'Bàozhǐ zài diànnǎo pángbiān.', en: 'The newspaper is beside the computer.', it: 'Il giornale è accanto al computer.' },
        ],
      },
      {
        id: 'b14-2-10',
        label: '10',
        image: './photo/textbook/book_on_table.jpg',
        hints: [{ zh: '她的书', pinyin: 'tā de shū' }, { zh: '桌子', pinyin: 'zhuōzi' }, { zh: '上', pinyin: 'shang' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '她的书在不在桌子上？', pinyin: 'Tā de shū zài bu zài zhuōzi shang?', en: 'Is her book on the table?', it: 'Il suo libro è sul tavolo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '她的书在桌子上。', pinyin: 'Tā de shū zài zhuōzi shang.', en: 'Her book is on the table.', it: 'Il suo libro è sul tavolo.' },
        ],
      },
    ],
  },
  {
    id: 'book-14-4',
    trackCode: '14-4',
    lesson: 14,
    page: 29,
    kind: 'pattern_qa',
    supportsQuestionOnly: true,
    titleZh: '模仿例子，提问并回答',
    titleEn: 'Ask and answer about locations (zài bú zài…? zài nǎr?)',
    titleIt: 'Chiedi e rispondi sulle posizioni (zài bú zài…? zài nǎr?)',
    instructionsEn: 'Listen to the negation + actual location Q&A drill.',
    instructionsIt: 'Ascolta il drill con negazione e posizione effettiva.',
    items: [
      {
        id: 'b14-4-1',
        label: '(1)',
        hints: [{ zh: '钥匙', pinyin: 'yàoshi' }, { zh: '桌子上', pinyin: 'zhuōzi shang' }, { zh: '椅子上', pinyin: 'yǐzi shang' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '钥匙在不在桌子上？', pinyin: 'Yàoshi zài bu zài zhuōzi shang?', en: 'Is the key on the table?', it: 'La chiave è sul tavolo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '钥匙不在桌子上。', pinyin: 'Yàoshi bú zài zhuōzi shang.', en: 'The key is not on the table.', it: 'La chiave non è sul tavolo.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '钥匙在哪儿？', pinyin: 'Yàoshi zài nǎr?', en: 'Where is the key?', it: 'Dov’è la chiave?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '钥匙在椅子上。', pinyin: 'Yàoshi zài yǐzi shang.', en: 'The key is on the chair.', it: 'La chiave è sulla sedia.' },
        ],
      },
      {
        id: 'b14-4-2',
        label: '(2)',
        hints: [{ zh: '丈夫的书', pinyin: 'zhàngfu de shū' }, { zh: '桌子上', pinyin: 'zhuōzi shang' }, { zh: '沙发上', pinyin: 'shāfā shang' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '丈夫的书在不在桌子上？', pinyin: 'Zhàngfu de shū zài bu zài zhuōzi shang?', en: "Is the husband's book on the table?", it: 'Il libro del marito è sul tavolo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '丈夫的书不在桌子上。', pinyin: 'Zhàngfu de shū bú zài zhuōzi shang.', en: "The husband's book is not on the table.", it: 'Il libro del marito non è sul tavolo.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '丈夫的书在哪儿？', pinyin: 'Zhàngfu de shū zài nǎr?', en: "Where is the husband's book?", it: 'Dov’è il libro del marito?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '丈夫的书在沙发上。', pinyin: 'Zhàngfu de shū zài shāfā shang.', en: "The husband's book is on the sofa.", it: 'Il libro del marito è sul divano.' },
        ],
      },
      {
        id: 'b14-4-3',
        label: '(3)',
        hints: [{ zh: '报纸', pinyin: 'bàozhǐ' }, { zh: '餐桌上', pinyin: 'cānzhuō shang' }, { zh: '电脑旁边', pinyin: 'diànnǎo pángbiān' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '报纸在不在餐桌上？', pinyin: 'Bàozhǐ zài bu zài cānzhuō shang?', en: 'Is the newspaper on the dining table?', it: 'Il giornale è sul tavolo da pranzo?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '报纸不在餐桌上。', pinyin: 'Bàozhǐ bú zài cānzhuō shang.', en: 'The newspaper is not on the dining table.', it: 'Il giornale non è sul tavolo da pranzo.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '报纸在哪儿？', pinyin: 'Bàozhǐ zài nǎr?', en: 'Where is the newspaper?', it: 'Dov’è il giornale?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '报纸在电脑旁边。', pinyin: 'Bàozhǐ zài diànnǎo pángbiān.', en: 'The newspaper is beside the computer.', it: 'Il giornale è accanto al computer.' },
        ],
      },
      {
        id: 'b14-4-4',
        label: '(4)',
        hints: [{ zh: '爸爸的茶', pinyin: 'bàba de chá' }, { zh: '电视旁边', pinyin: 'diànshì pángbiān' }, { zh: '电话旁边', pinyin: 'diànhuà pángbiān' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '爸爸的茶在不在电视旁边？', pinyin: 'Bàba de chá zài bu zài diànshì pángbiān?', en: "Is dad's tea beside the TV?", it: 'Il tè di papà è accanto alla TV?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '爸爸的茶不在电视旁边。', pinyin: 'Bàba de chá bú zài diànshì pángbiān.', en: "Dad's tea is not beside the TV.", it: 'Il tè di papà non è accanto alla TV.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '爸爸的茶在哪儿？', pinyin: 'Bàba de chá zài nǎr?', en: "Where is dad's tea?", it: 'Dov’è il tè di papà?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '爸爸的茶在电话旁边。', pinyin: 'Bàba de chá zài diànhuà pángbiān.', en: "Dad's tea is beside the telephone.", it: 'Il tè di papà è accanto al telefono.' },
        ],
      },
      {
        id: 'b14-4-5',
        label: '(5)',
        hints: [{ zh: '妻子的衣服', pinyin: 'qīzi de yīfu' }, { zh: '沙发上', pinyin: 'shāfā shang' }, { zh: '衣柜里', pinyin: 'yīguì li' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '妻子的衣服在不在沙发上？', pinyin: 'Qīzi de yīfu zài bu zài shāfā shang?', en: "Are the wife's clothes on the sofa?", it: 'I vestiti della moglie sono sul divano?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '妻子的衣服不在沙发上。', pinyin: 'Qīzi de yīfu bú zài shāfā shang.', en: "The wife's clothes are not on the sofa.", it: 'I vestiti della moglie non sono sul divano.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '妻子的衣服在哪儿？', pinyin: 'Qīzi de yīfu zài nǎr?', en: "Where are the wife's clothes?", it: 'Dove sono i vestiti della moglie?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '妻子的衣服在衣柜里。', pinyin: 'Qīzi de yīfu zài yīguì li.', en: "The wife's clothes are in the wardrobe.", it: "I vestiti della moglie sono nell'armadio." },
        ],
      },
      {
        id: 'b14-4-6',
        label: '(6)',
        hints: [{ zh: '电话', pinyin: 'diànhuà' }, { zh: '电脑左边', pinyin: 'diànnǎo zuǒbian' }, { zh: '电脑右边', pinyin: 'diànnǎo yòubian' }],
        lines: [
          { speaker: '女', gender: 'female', role: 'question', zh: '电话在不在电脑左边？', pinyin: 'Diànhuà zài bu zài diànnǎo zuǒbian?', en: 'Is the telephone to the left of the computer?', it: 'Il telefono è a sinistra del computer?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '电话不在电脑左边。', pinyin: 'Diànhuà bú zài diànnǎo zuǒbian.', en: 'The telephone is not to the left of the computer.', it: 'Il telefono non è a sinistra del computer.' },
          { speaker: '女', gender: 'female', role: 'question', zh: '电话在哪儿？', pinyin: 'Diànhuà zài nǎr?', en: 'Where is the telephone?', it: 'Dov’è il telefono?' },
          { speaker: '男', gender: 'male', role: 'answer', zh: '电话在电脑右边。', pinyin: 'Diànhuà zài diànnǎo yòubian.', en: 'The telephone is to the right of the computer.', it: 'Il telefono è a destra del computer.' },
        ],
      },
    ],
  },
];
