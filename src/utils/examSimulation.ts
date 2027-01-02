import type {
  ExamDialogueMatchSet,
  ExamItemListeningDialogueMC,
  ExamItemListeningWord3Img,
  ExamItemPictureSentence,
  ExamListeningSent5Set,
  ExamSectionId,
  Exercise,
  ExerciseItem,
} from '../data/types';
import {
  EXAM_SEC_1_WORD_3IMG,
  EXAM_SEC_2_SENT_5IMG,
  EXAM_SEC_3_DIALOGUE_MC,
  EXAM_SEC_4_FILL_SETS,
  EXAM_SEC_5_WORD_POS,
  EXAM_SEC_6_DIALOGUE_MATCH,
  EXAM_SEC_7_ASK_UNDERLINED,
  EXAM_SEC_8_PICTURE_SENTENCE,
} from '../data/examSets';
import { ALL_EXERCISES } from '../data/lessons';
import { validatePinyinAnswer, type PinyinValidationResult } from './pinyin';

export const EXAM_SECTION_ORDER: ExamSectionId[] = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
export const LISTENING_SECTIONS: ExamSectionId[] = ['I', 'II', 'III'];
export const RW_SECTIONS: ExamSectionId[] = ['IV', 'V', 'VI', 'VII', 'VIII'];
export const EXAM_DURATION_SEC = 120 * 60; // 14:30–16:30 (120 minutes)

export const SECTION_CN_NUM: Record<ExamSectionId, string> = {
  I: '一',
  II: '二',
  III: '三',
  IV: '四',
  V: '五',
  VI: '六',
  VII: '七',
  VIII: '八',
};

const ALPHA_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

/** Unbiased Fisher-Yates shuffle returning a new array. */
export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/** Sample `count` distinct items without replacement from `arr`. */
export function sample<T>(arr: readonly T[], count: number): T[] {
  return shuffle(arr).slice(0, Math.min(count, arr.length));
}

function normalizeZhKey(s: string | undefined): string {
  return (s ?? '').replace(/[\s，。？！、；：,.?!;:（）()[\]]+/g, '').trim();
}

// ---------------------------------------------------------------------------
// Deduplicated existing exercise pools (computed once at module load)
// ---------------------------------------------------------------------------

const SEC1_POOL: ExamItemListeningWord3Img[] = [...EXAM_SEC_1_WORD_3IMG];
const SEC2_POOL: ExamListeningSent5Set[] = [...EXAM_SEC_2_SENT_5IMG];
const SEC3_POOL: ExamItemListeningDialogueMC[] = [...EXAM_SEC_3_DIALOGUE_MC];

// Sec IV: 3 sets from examSets.ts + unique fill_blank exercises from lessons (excluding wb05-fill which duplicates exam-sec-4-0)
const SEC4_POOL: Exercise[] = [
  ...EXAM_SEC_4_FILL_SETS,
  ...ALL_EXERCISES.filter(
    (ex) =>
      ex.kind === 'fill_blank' &&
      Array.isArray(ex.wordBank) &&
      ex.wordBank.length > 0 &&
      ex.id !== 'wb05-fill',
  ),
];

// Sec V: EXAM_SEC_5_WORD_POS + ALL_EXERCISES word_position items, deduplicated by normalized displayAnswerZh
const SEC5_POOL: ExerciseItem[] = (() => {
  const seen = new Set<string>();
  const out: ExerciseItem[] = [];
  const all = [
    ...EXAM_SEC_5_WORD_POS.items,
    ...ALL_EXERCISES.filter((ex) => ex.kind === 'word_position').flatMap((ex) => ex.items),
  ];
  for (const item of all) {
    if (!item.sentenceParts || item.sentenceParts.length < 4 || item.correctSlot === undefined) continue;
    const key = normalizeZhKey(item.displayAnswerZh || item.sentenceParts.join(''));
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
})();

const SEC6_POOL: ExamDialogueMatchSet[] = [...EXAM_SEC_6_DIALOGUE_MATCH];

// Sec VII: EXAM_SEC_7_ASK_UNDERLINED + ALL_EXERCISES ask_underlined items, deduplicated by normalized zh
const SEC7_POOL: ExerciseItem[] = (() => {
  const seen = new Set<string>();
  const out: ExerciseItem[] = [];
  const all = [
    ...EXAM_SEC_7_ASK_UNDERLINED.items,
    ...ALL_EXERCISES.filter((ex) => ex.kind === 'ask_underlined').flatMap((ex) => ex.items),
  ];
  for (const item of all) {
    if (!item.zh || !item.acceptedPinyin || item.acceptedPinyin.length === 0) continue;
    const key = normalizeZhKey(item.zh);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
})();

const SEC8_POOL: ExamItemPictureSentence[] = (() => {
  const seen = new Set<string>();
  const out: ExamItemPictureSentence[] = [];
  for (const item of EXAM_SEC_8_PICTURE_SENTENCE) {
    const key = normalizeZhKey(item.displayAnswerZh);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  for (const ex of ALL_EXERCISES) {
    if (ex.kind !== 'picture_describe') continue;
    for (const it of ex.items) {
      if (
        !it.image ||
        !it.requiredWords ||
        it.requiredWords.length === 0 ||
        !it.acceptedPinyin ||
        it.acceptedPinyin.length === 0 ||
        !it.displayAnswerZh ||
        !it.displayAnswerPinyin
      ) {
        continue;
      }
      const key = normalizeZhKey(it.displayAnswerZh);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: it.id,
        lesson: ex.lesson,
        image: it.image,
        requiredWords: it.requiredWords,
        promptEn: it.promptEn,
        promptIt: it.promptIt,
        acceptedPinyin: it.acceptedPinyin,
        displayAnswerZh: it.displayAnswerZh,
        displayAnswerPinyin: it.displayAnswerPinyin,
        displayAnswerEn: it.displayAnswerEn ?? it.promptEn,
        displayAnswerIt: it.displayAnswerIt ?? it.promptIt,
        sandhiNoteIt: it.sandhiNoteIt,
        sandhiNoteEn: it.sandhiNoteEn,
      });
    }
  }
  return out;
})();

export const EXAM_POOL_COUNTS: Record<ExamSectionId, number> = {
  I: SEC1_POOL.length,
  II: SEC2_POOL.length,
  III: SEC3_POOL.length,
  IV: SEC4_POOL.length,
  V: SEC5_POOL.length,
  VI: SEC6_POOL.length,
  VII: SEC7_POOL.length,
  VIII: SEC8_POOL.length,
};

// ---------------------------------------------------------------------------
// Generated exam types
// ---------------------------------------------------------------------------

export interface SimSec1Option {
  key: 'A' | 'B' | 'C';
  image: string;
  labelEn: string;
  labelIt: string;
  correct: boolean;
}

export interface SimSec1Item {
  id: string;
  lesson: number;
  audioZh: string;
  audioPinyin: string;
  options: SimSec1Option[];
  correctKey: 'A' | 'B' | 'C';
}

export interface SimSec2Set {
  id: string;
  titleEn: string;
  titleIt: string;
  pictures: { key: string; image: string; altEn: string; altIt: string }[];
  items: {
    id: string;
    lesson: number;
    audioZh: string;
    audioPinyin: string;
    meaningEn: string;
    meaningIt: string;
    answerKey: string;
  }[];
}

export interface SimSec3Item {
  id: string;
  lesson: number;
  lines: { speaker: 'A' | 'B'; gender: 'male' | 'female'; zh: string; pinyin: string; en: string; it: string }[];
  questionZh: string;
  questionPinyin: string;
  questionEn: string;
  questionIt: string;
  options: { key: 'A' | 'B' | 'C'; zh: string; pinyin: string; en: string; it: string; correct: boolean }[];
  correctKey: 'A' | 'B' | 'C';
}

export interface SimSec4WordBankEntry {
  key: string; // 'A', 'B', ...
  zh: string;
  pinyin: string;
  meaningEn?: string;
}

export interface SimSec4Group {
  id: string;
  sourceId: string;
  lesson: number;
  titleEn: string;
  titleIt: string;
  wordBank: SimSec4WordBankEntry[];
  items: {
    id: string;
    zh: string;
    pinyin: string;
    promptEn: string;
    promptIt: string;
    blankAnswer: string; // remapped uppercase key matching wordBank
  }[];
}

export interface SimSec6Set {
  id: string;
  titleEn: string;
  titleIt: string;
  lesson: number;
  questions: {
    key: string; // '1'..'5'
    sourceKey: string;
    zh: string;
    pinyin: string;
    en: string;
    it: string;
    correctAnswerKey: string; // remapped 'A'..'E'
  }[];
  answers: {
    key: string; // 'A'..'E'
    zh: string;
    pinyin: string;
    en: string;
    it: string;
  }[];
}

export interface GeneratedExamSimulation {
  id: string;
  createdAt: number;
  sec1: SimSec1Item[];
  sec2: SimSec2Set;
  sec3: SimSec3Item[];
  sec4: [SimSec4Group, SimSec4Group];
  sec5: ExerciseItem[];
  sec6: SimSec6Set;
  sec7: ExerciseItem[];
  sec8: ExamItemPictureSentence[];
  sectionTotals: Record<ExamSectionId, number>;
  totalQuestions: number;
}

export interface ExamAnswers {
  sec1: Record<string, string>;
  sec2: Record<string, string>;
  sec3: Record<string, string>;
  sec4: Record<string, string>;
  sec5: Record<string, number>;
  sec6: Record<string, string>;
  sec7: Record<string, string>;
  sec8: Record<string, string>;
}

export function createEmptyExamAnswers(): ExamAnswers {
  return {
    sec1: {},
    sec2: {},
    sec3: {},
    sec4: {},
    sec5: {},
    sec6: {},
    sec7: {},
    sec8: {},
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function buildSec4Group(ex: Exercise, groupIdx: number): SimSec4Group {
  const rawBank = shuffle(ex.wordBank ?? []);
  const keyMap = new Map<string, string>();
  const wordBank: SimSec4WordBankEntry[] = rawBank.map((wb, i) => {
    const newKey = ALPHA_KEYS[i] ?? String(i + 1);
    keyMap.set(wb.key, newKey);
    return {
      key: newKey,
      zh: wb.zh,
      pinyin: wb.pinyin,
      meaningEn: wb.meaningEn,
    };
  });

  const items = shuffle(ex.items)
    .filter((it) => it.blankAnswer && keyMap.has(it.blankAnswer))
    .map((it) => ({
      id: `sim-s4-${groupIdx}-${it.id}`,
      zh: it.zh ?? '',
      pinyin: it.pinyin ?? '',
      promptEn: it.promptEn,
      promptIt: it.promptIt,
      blankAnswer: keyMap.get(it.blankAnswer!)!,
    }));

  return {
    id: `sim-s4-group-${groupIdx}`,
    sourceId: ex.id,
    lesson: ex.lesson,
    titleEn: ex.titleEn,
    titleIt: ex.titleIt,
    wordBank,
    items,
  };
}

export function generateExamSimulation(): GeneratedExamSimulation {
  // Sec I: 5 random words, shuffle 3 picture options and re-key A/B/C
  const sec1: SimSec1Item[] = sample(SEC1_POOL, 5).map((item) => {
    const shuffledOpts = shuffle(item.options);
    const options: SimSec1Option[] = shuffledOpts.map((opt, idx) => ({
      key: (['A', 'B', 'C'] as const)[idx],
      image: opt.image,
      labelEn: opt.labelEn,
      labelIt: opt.labelIt,
      correct: opt.correct,
    }));
    const correctKey = options.find((o) => o.correct)?.key ?? 'A';
    return {
      id: item.id,
      lesson: item.lesson,
      audioZh: item.audioZh,
      audioPinyin: item.audioPinyin,
      options,
      correctKey,
    };
  });

  // Sec II: 1 random set, shuffle 5 pictures (re-key A..E) and remap sentence answerKeys, shuffle 5 sentences
  const rawSec2 = sample(SEC2_POOL, 1)[0];
  const shuffledPics2 = shuffle(rawSec2.pictures);
  const picKeyMap = new Map<string, string>();
  const sec2Pictures = shuffledPics2.map((p, idx) => {
    const newKey = ALPHA_KEYS[idx];
    picKeyMap.set(p.key, newKey);
    return { ...p, key: newKey };
  });
  const sec2: SimSec2Set = {
    id: rawSec2.id,
    titleEn: rawSec2.titleEn,
    titleIt: rawSec2.titleIt,
    pictures: sec2Pictures,
    items: shuffle(rawSec2.items).map((it) => ({
      ...it,
      answerKey: picKeyMap.get(it.answerKey) ?? it.answerKey,
    })),
  };

  // Sec III: 5 random dialogues, shuffle 3 options and re-key A/B/C
  const sec3: SimSec3Item[] = sample(SEC3_POOL, 5).map((item) => {
    const shuffledOpts = shuffle(item.options);
    const options = shuffledOpts.map((opt, idx) => ({
      key: (['A', 'B', 'C'] as const)[idx],
      zh: opt.zh,
      pinyin: opt.pinyin,
      en: opt.en,
      it: opt.it,
      correct: opt.correct,
    }));
    const correctKey = options.find((o) => o.correct)?.key ?? 'A';
    return {
      id: item.id,
      lesson: item.lesson,
      lines: item.lines,
      questionZh: item.questionZh,
      questionPinyin: item.questionPinyin,
      questionEn: item.questionEn,
      questionIt: item.questionIt,
      options,
      correctKey,
    };
  });

  // Sec IV: EXACTLY 2 distinct random sets from the deduplicated fill_blank pool
  const pickedSec4 = sample(SEC4_POOL, 2);
  const sec4: [SimSec4Group, SimSec4Group] = [
    buildSec4Group(pickedSec4[0], 0),
    buildSec4Group(pickedSec4[1], 1),
  ];

  // Sec V: 5 random word position items
  const sec5: ExerciseItem[] = sample(SEC5_POOL, 5);

  // Sec VI: 1 random dialogue match set, shuffle answers (re-key A..E) and questions (re-number 1..5)
  const rawSec6 = sample(SEC6_POOL, 1)[0];
  const shuffledAns6 = shuffle(rawSec6.answers);
  const ansKeyMap = new Map<string, string>();
  const sec6Answers = shuffledAns6.map((a, idx) => {
    const newKey = ALPHA_KEYS[idx];
    ansKeyMap.set(a.key, newKey);
    return { ...a, key: newKey };
  });
  const sec6: SimSec6Set = {
    id: rawSec6.id,
    titleEn: rawSec6.titleEn,
    titleIt: rawSec6.titleIt,
    lesson: rawSec6.lesson,
    questions: shuffle(rawSec6.questions).map((q, idx) => ({
      key: String(idx + 1),
      sourceKey: q.key,
      zh: q.zh,
      pinyin: q.pinyin,
      en: q.en,
      it: q.it,
      correctAnswerKey: ansKeyMap.get(q.correctAnswerKey) ?? q.correctAnswerKey,
    })),
    answers: sec6Answers,
  };

  // Sec VII: 5 random ask-underlined items
  const sec7: ExerciseItem[] = sample(SEC7_POOL, 5);

  // Sec VIII: 5 random picture-sentence items
  const sec8: ExamItemPictureSentence[] = sample(SEC8_POOL, 5);

  const sectionTotals: Record<ExamSectionId, number> = {
    I: sec1.length,
    II: sec2.items.length,
    III: sec3.length,
    IV: sec4[0].items.length + sec4[1].items.length,
    V: sec5.length,
    VI: sec6.questions.length,
    VII: sec7.length,
    VIII: sec8.length,
  };

  const totalQuestions = EXAM_SECTION_ORDER.reduce((sum, id) => sum + sectionTotals[id], 0);

  return {
    id: `sim-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    createdAt: Date.now(),
    sec1,
    sec2,
    sec3,
    sec4,
    sec5,
    sec6,
    sec7,
    sec8,
    sectionTotals,
    totalQuestions,
  };
}

// ---------------------------------------------------------------------------
// Grader & answer counting helpers
// ---------------------------------------------------------------------------

export function getSectionAnsweredCount(
  exam: GeneratedExamSimulation,
  answers: ExamAnswers,
  sectionId: ExamSectionId,
): number {
  switch (sectionId) {
    case 'I':
      return exam.sec1.filter((it) => Boolean(answers.sec1[it.id])).length;
    case 'II':
      return exam.sec2.items.filter((it) => Boolean(answers.sec2[it.id])).length;
    case 'III':
      return exam.sec3.filter((it) => Boolean(answers.sec3[it.id])).length;
    case 'IV':
      return (
        exam.sec4[0].items.filter((it) => Boolean(answers.sec4[it.id])).length +
        exam.sec4[1].items.filter((it) => Boolean(answers.sec4[it.id])).length
      );
    case 'V':
      return exam.sec5.filter((it) => answers.sec5[it.id] !== undefined).length;
    case 'VI':
      return exam.sec6.questions.filter((q) => Boolean(answers.sec6[q.key])).length;
    case 'VII':
      return exam.sec7.filter((it) => (answers.sec7[it.id] ?? '').trim().length > 0).length;
    case 'VIII':
      return exam.sec8.filter((it) => (answers.sec8[it.id] ?? '').trim().length > 0).length;
  }
}

export function getTotalAnsweredCount(exam: GeneratedExamSimulation, answers: ExamAnswers): number {
  return EXAM_SECTION_ORDER.reduce((sum, id) => sum + getSectionAnsweredCount(exam, answers, id), 0);
}

export interface SimpleItemGrade {
  id: string;
  userAnswer: string | number | null;
  correctAnswer: string | number;
  correct: boolean;
}

export interface PinyinItemGrade {
  id: string;
  userAnswer: string;
  correct: boolean;
  toneMismatch: boolean;
  validation: PinyinValidationResult | null;
}

export interface ExamGradingResult {
  sec1: Record<string, SimpleItemGrade>;
  sec2: Record<string, SimpleItemGrade>;
  sec3: Record<string, SimpleItemGrade>;
  sec4: Record<string, SimpleItemGrade>;
  sec5: Record<string, SimpleItemGrade>;
  sec6: Record<string, SimpleItemGrade>;
  sec7: Record<string, PinyinItemGrade>;
  sec8: Record<string, PinyinItemGrade>;
  sectionScores: Record<ExamSectionId, { correct: number; total: number }>;
  listeningCorrect: number;
  listeningTotal: number;
  rwCorrect: number;
  rwTotal: number;
  totalCorrect: number;
  totalQuestions: number;
  percentage: number;
  grade30: number;
  passed: boolean;
  wrongItems: Array<{ key: string; label: string }>;
}

export function gradeExamSimulation(
  exam: GeneratedExamSimulation,
  answers: ExamAnswers,
): ExamGradingResult {
  const wrongItems: Array<{ key: string; label: string }> = [];

  const sec1: Record<string, SimpleItemGrade> = {};
  let s1Correct = 0;
  for (const it of exam.sec1) {
    const ua = answers.sec1[it.id] ?? null;
    const correct = ua === it.correctKey;
    sec1[it.id] = { id: it.id, userAnswer: ua, correctAnswer: it.correctKey, correct };
    if (correct) s1Correct++;
    else wrongItems.push({ key: it.id, label: it.audioPinyin });
  }

  const sec2: Record<string, SimpleItemGrade> = {};
  let s2Correct = 0;
  for (const it of exam.sec2.items) {
    const ua = answers.sec2[it.id] ?? null;
    const correct = ua === it.answerKey;
    sec2[it.id] = { id: it.id, userAnswer: ua, correctAnswer: it.answerKey, correct };
    if (correct) s2Correct++;
    else wrongItems.push({ key: it.id, label: it.audioPinyin });
  }

  const sec3: Record<string, SimpleItemGrade> = {};
  let s3Correct = 0;
  for (const it of exam.sec3) {
    const ua = answers.sec3[it.id] ?? null;
    const correct = ua === it.correctKey;
    sec3[it.id] = { id: it.id, userAnswer: ua, correctAnswer: it.correctKey, correct };
    if (correct) s3Correct++;
    else wrongItems.push({ key: it.id, label: it.questionPinyin });
  }

  const sec4: Record<string, SimpleItemGrade> = {};
  let s4Correct = 0;
  for (const group of exam.sec4) {
    for (const it of group.items) {
      const ua = answers.sec4[it.id] ?? null;
      const correct = ua === it.blankAnswer;
      sec4[it.id] = { id: it.id, userAnswer: ua, correctAnswer: it.blankAnswer, correct };
      if (correct) s4Correct++;
      else wrongItems.push({ key: `${group.sourceId}-${it.id}`, label: it.pinyin || it.zh });
    }
  }

  const sec5: Record<string, SimpleItemGrade> = {};
  let s5Correct = 0;
  for (const it of exam.sec5) {
    const ua = answers.sec5[it.id] ?? null;
    const ca = it.correctSlot ?? 0;
    const correct = ua === ca;
    sec5[it.id] = { id: it.id, userAnswer: ua, correctAnswer: ca, correct };
    if (correct) s5Correct++;
    else wrongItems.push({ key: it.id, label: it.displayAnswerPinyin || it.targetWordPinyin || '' });
  }

  const sec6: Record<string, SimpleItemGrade> = {};
  let s6Correct = 0;
  for (const q of exam.sec6.questions) {
    const ua = answers.sec6[q.key] ?? null;
    const correct = ua === q.correctAnswerKey;
    sec6[q.key] = { id: q.key, userAnswer: ua, correctAnswer: q.correctAnswerKey, correct };
    if (correct) s6Correct++;
    else wrongItems.push({ key: `${exam.sec6.id}-${q.sourceKey}`, label: q.pinyin });
  }

  const sec7: Record<string, PinyinItemGrade> = {};
  let s7Correct = 0;
  for (const it of exam.sec7) {
    const ua = (answers.sec7[it.id] ?? '').trim();
    const validation = ua ? validatePinyinAnswer(ua, it.acceptedPinyin ?? []) : null;
    const correct = Boolean(validation?.exactMatch);
    sec7[it.id] = {
      id: it.id,
      userAnswer: ua,
      correct,
      toneMismatch: Boolean(validation?.toneMismatch),
      validation,
    };
    if (correct) s7Correct++;
    else wrongItems.push({ key: it.id, label: it.displayAnswerPinyin || it.pinyin || '' });
  }

  const sec8: Record<string, PinyinItemGrade> = {};
  let s8Correct = 0;
  for (const it of exam.sec8) {
    const ua = (answers.sec8[it.id] ?? '').trim();
    const validation = ua ? validatePinyinAnswer(ua, it.acceptedPinyin) : null;
    const correct = Boolean(validation?.exactMatch);
    sec8[it.id] = {
      id: it.id,
      userAnswer: ua,
      correct,
      toneMismatch: Boolean(validation?.toneMismatch),
      validation,
    };
    if (correct) s8Correct++;
    else wrongItems.push({ key: it.id, label: it.displayAnswerPinyin });
  }

  const sectionScores: Record<ExamSectionId, { correct: number; total: number }> = {
    I: { correct: s1Correct, total: exam.sectionTotals.I },
    II: { correct: s2Correct, total: exam.sectionTotals.II },
    III: { correct: s3Correct, total: exam.sectionTotals.III },
    IV: { correct: s4Correct, total: exam.sectionTotals.IV },
    V: { correct: s5Correct, total: exam.sectionTotals.V },
    VI: { correct: s6Correct, total: exam.sectionTotals.VI },
    VII: { correct: s7Correct, total: exam.sectionTotals.VII },
    VIII: { correct: s8Correct, total: exam.sectionTotals.VIII },
  };

  const listeningCorrect = s1Correct + s2Correct + s3Correct;
  const listeningTotal = exam.sectionTotals.I + exam.sectionTotals.II + exam.sectionTotals.III;
  const rwCorrect = s4Correct + s5Correct + s6Correct + s7Correct + s8Correct;
  const rwTotal =
    exam.sectionTotals.IV +
    exam.sectionTotals.V +
    exam.sectionTotals.VI +
    exam.sectionTotals.VII +
    exam.sectionTotals.VIII;

  const totalCorrect = listeningCorrect + rwCorrect;
  const totalQuestions = listeningTotal + rwTotal;
  const percentage = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const grade30 = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 30) : 0;

  return {
    sec1,
    sec2,
    sec3,
    sec4,
    sec5,
    sec6,
    sec7,
    sec8,
    sectionScores,
    listeningCorrect,
    listeningTotal,
    rwCorrect,
    rwTotal,
    totalCorrect,
    totalQuestions,
    percentage,
    grade30,
    passed: percentage >= 60,
    wrongItems,
  };
}
