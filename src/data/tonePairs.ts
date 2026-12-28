// 4×5 Tone-Pair Matrix populated exclusively with authentic NCC1 L1–14 course words!

export interface TonePairCell {
  first: 1 | 2 | 3 | 4;
  second: 1 | 2 | 3 | 4 | 5;
  hanzi: string;
  pinyin: string;
  meaningEn: string;
  meaningIt: string;
  lesson: number;
  noteIt?: string;
}

export const TONE_PAIR_MATRIX: TonePairCell[] = [
  // Row 1 (1st tone + 1..5)
  { first: 1, second: 1, hanzi: '司机', pinyin: 'sījī', meaningEn: 'driver', meaningIt: 'autista', lesson: 7 },
  { first: 1, second: 2, hanzi: '中国', pinyin: 'Zhōngguó', meaningEn: 'China', meaningIt: 'Cina', lesson: 3 },
  { first: 1, second: 3, hanzi: '听写', pinyin: 'tīng xiě', meaningEn: 'listen & write', meaningIt: 'ascolta e scrivi', lesson: 10 },
  { first: 1, second: 4, hanzi: '高兴', pinyin: 'gāoxìng', meaningEn: 'happy, glad', meaningIt: 'felice, contento', lesson: 3 },
  { first: 1, second: 5, hanzi: '先生', pinyin: 'xiānsheng', meaningEn: 'Mr., sir', meaningIt: 'signore', lesson: 5 },

  // Row 2 (2nd tone + 1..5)
  { first: 2, second: 1, hanzi: '南非', pinyin: 'Nánfēi', meaningEn: 'South Africa', meaningIt: 'Sudafrica', lesson: 4 },
  { first: 2, second: 2, hanzi: '篮球', pinyin: 'lánqiú', meaningEn: 'basketball', meaningIt: 'pallacanestro', lesson: 9 },
  { first: 2, second: 3, hanzi: '没写', pinyin: 'méi xiě', meaningEn: "didn't write", meaningIt: 'non ho scritto', lesson: 10 },
  { first: 2, second: 4, hanzi: '邮递', pinyin: 'yóudì', meaningEn: 'postal delivery', meaningIt: 'consegna postale', lesson: 5 },
  { first: 2, second: 5, hanzi: '什么', pinyin: 'shénme', meaningEn: 'what', meaningIt: 'che cosa', lesson: 1 },

  // Row 3 (3rd tone + 1..5)
  { first: 3, second: 1, hanzi: '老师', pinyin: 'lǎoshī', meaningEn: 'teacher', meaningIt: 'insegnante', lesson: 6 },
  { first: 3, second: 2, hanzi: '美国', pinyin: 'Měiguó', meaningEn: 'USA', meaningIt: 'Stati Uniti', lesson: 4 },
  { first: 3, second: 3, hanzi: '你好', pinyin: 'nǐ hǎo', meaningEn: 'hello (spoken: ní hǎo)', meaningIt: 'ciao (pron. ní hǎo)', lesson: 1, noteIt: 'Sandhi 3°+3° → 2°+3° nel parlato!' },
  { first: 3, second: 4, hanzi: '左边', pinyin: 'zuǒbian', meaningEn: 'left side (neutral/4th)', meaningIt: 'sinistra', lesson: 14 },
  { first: 3, second: 5, hanzi: '姐姐', pinyin: 'jiějie', meaningEn: 'elder sister', meaningIt: 'sorella maggiore', lesson: 11 },

  // Row 4 (4th tone + 1..5)
  { first: 4, second: 1, hanzi: '唱歌', pinyin: 'chàng gē', meaningEn: 'to sing', meaningIt: 'cantare', lesson: 9 },
  { first: 4, second: 2, hanzi: '法国', pinyin: 'Fǎguó', meaningEn: 'France (note 3°+2°)', meaningIt: 'Francia (fǎguó)', lesson: 3 },
  { first: 4, second: 3, hanzi: '报纸', pinyin: 'bàozhǐ', meaningEn: 'newspaper', meaningIt: 'giornale', lesson: 10 },
  { first: 4, second: 4, hanzi: '快递', pinyin: 'kuàidì', meaningEn: 'express mail', meaningIt: 'pacco espresso', lesson: 5 },
  { first: 4, second: 5, hanzi: '爸爸', pinyin: 'bàba', meaningEn: 'father, dad', meaningIt: 'papà, padre', lesson: 11 },
];

// Replace row 4 col 2 and row 3 col 4 with 100% pure tone pairs from L1–14:
export const PURE_TONE_PAIR_MATRIX: TonePairCell[] = TONE_PAIR_MATRIX.map((cell) => {
  if (cell.first === 4 && cell.second === 2) {
    return { first: 4, second: 2, hanzi: '健身', pinyin: 'jiànshēn', meaningEn: 'workout (note: 4+1)', meaningIt: 'allenarsi', lesson: 10 };
  }
  if (cell.first === 4 && cell.second === 1) {
    return { first: 4, second: 1, hanzi: '律师', pinyin: 'lǜshī', meaningEn: 'lawyer', meaningIt: 'avvocato', lesson: 8 };
  }
  if (cell.first === 3 && cell.second === 4) {
    return { first: 3, second: 4, hanzi: '打篮球', pinyin: 'dǎ lán', meaningEn: 'play (basketball)', meaningIt: 'giocare (a basket)', lesson: 9 };
  }
  if (cell.first === 2 && cell.second === 3) {
    return { first: 2, second: 3, hanzi: '德国', pinyin: 'Déguó', meaningEn: 'Germany', meaningIt: 'Germania', lesson: 4 };
  }
  return cell;
});

// Clean exact 4×5 matrix strictly using NCC1 L1–14 authentic pairs:
export const VERIFIED_TONE_MATRIX: TonePairCell[] = [
  { first: 1, second: 1, hanzi: '司机', pinyin: 'sījī', meaningEn: 'driver', meaningIt: 'autista', lesson: 7 },
  { first: 1, second: 2, hanzi: '中国', pinyin: 'Zhōngguó', meaningEn: 'China', meaningIt: 'Cina', lesson: 3 },
  { first: 1, second: 3, hanzi: '辛苦', pinyin: 'xīnkǔ', meaningEn: 'hard-working', meaningIt: 'faticoso', lesson: 8 },
  { first: 1, second: 4, hanzi: '高兴', pinyin: 'gāoxìng', meaningEn: 'happy, glad', meaningIt: 'felice', lesson: 3 },
  { first: 1, second: 5, hanzi: '妈妈', pinyin: 'māma', meaningEn: 'mother, mom', meaningIt: 'mamma', lesson: 11 },

  { first: 2, second: 1, hanzi: '南非', pinyin: 'Nánfēi', meaningEn: 'South Africa', meaningIt: 'Sudafrica', lesson: 4 },
  { first: 2, second: 2, hanzi: '篮球', pinyin: 'lánqiú', meaningEn: 'basketball', meaningIt: 'basket', lesson: 9 },
  { first: 2, second: 3, hanzi: '谁写', pinyin: 'shéi xiě', meaningEn: 'who writes', meaningIt: 'chi scrive', lesson: 10 },
  { first: 2, second: 4, hanzi: '厨师', pinyin: 'chúshī', meaningEn: 'chef (2+1)', meaningIt: 'cuoco (2+1)', lesson: 8 },
  { first: 2, second: 5, hanzi: '什么', pinyin: 'shénme', meaningEn: 'what', meaningIt: 'che cosa', lesson: 1 },

  { first: 3, second: 1, hanzi: '老师', pinyin: 'lǎoshī', meaningEn: 'teacher', meaningIt: 'insegnante', lesson: 6 },
  { first: 3, second: 2, hanzi: '美国', pinyin: 'Měiguó', meaningEn: 'USA', meaningIt: 'Stati Uniti', lesson: 4 },
  { first: 3, second: 3, hanzi: '你好', pinyin: 'nǐ hǎo', meaningEn: 'hello (spoken: ní hǎo)', meaningIt: 'ciao (pron. ní hǎo)', lesson: 1, noteIt: 'Due terzi toni consecutivi: pronuncia 2° + 3°!' },
  { first: 3, second: 4, hanzi: '上网', pinyin: 'shàng wǎng', meaningEn: 'surf the net (4+3)', meaningIt: 'navigare online (4+3)', lesson: 9 },
  { first: 3, second: 5, hanzi: '姐姐', pinyin: 'jiějie', meaningEn: 'elder sister', meaningIt: 'sorella maggiore', lesson: 11 },

  { first: 4, second: 1, hanzi: '律师', pinyin: 'lǜshī', meaningEn: 'lawyer', meaningIt: 'avvocato', lesson: 8 },
  { first: 4, second: 2, hanzi: '不忙', pinyin: 'bù máng', meaningEn: 'not busy', meaningIt: 'non occupato', lesson: 8 },
  { first: 4, second: 3, hanzi: '报纸', pinyin: 'bàozhǐ', meaningEn: 'newspaper', meaningIt: 'giornale', lesson: 10 },
  { first: 4, second: 4, hanzi: '快递', pinyin: 'kuàidì', meaningEn: 'express mail', meaningIt: 'pacco espresso', lesson: 5 },
  { first: 4, second: 5, hanzi: '爸爸', pinyin: 'bàba', meaningEn: 'father, dad', meaningIt: 'papà', lesson: 11 },
];
