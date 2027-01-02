export type UiLang = 'it' | 'en';
export type ThemeMode = 'light' | 'dark';
export type ActiveTab = 'map' | 'flashcards' | 'exercises' | 'exam-sim' | 'tone-gym' | 'grammar';
export type VoiceMode = 'alternating' | 'female' | 'male' | 'specific';
export type SrsRating = 'forget' | 'hard' | 'recalled' | 'easy';
export type MapStatus = 'unmarked' | 'learning' | 'known';
export type ExamSectionId = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII';

export type SemanticCategoryId =
  | 'greetings'
  | 'pronouns'
  | 'family'
  | 'professions'
  | 'nationalities'
  | 'hobbies'
  | 'objects'
  | 'home_location'
  | 'verbs'
  | 'adjectives'
  | 'grammar_numbers';

export interface DisplayToggles {
  showHanzi: boolean;
  showPinyin: boolean;
  colorTones: boolean;
  showTranslation: boolean;
}

export interface AudioSettings {
  mode: VoiceMode;
  specificVoiceUri: string | null;
  rate: 0.75 | 1.0;
}

export interface VocabExample {
  zh: string;
  pinyin: string;
  en: string;
  it: string;
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  pos?: string;
  meaningEn: string;
  meaningIt: string;
  category: string; // SemanticCategoryId or custom category id
  lesson: number; // 0 = Phonetics/Slides Extra, 1..14 = NCC1 Lessons
  image?: string; // relative path e.g. ./photo/textbook/driver.jpg
  sandhiNoteIt?: string;
  sandhiNoteEn?: string;
  mnemonicHintIt?: string;
  mnemonicHintEn?: string;
  examples?: VocabExample[];
  isCustom?: boolean;
}

export interface DialogueLine {
  speaker: string;
  speakerGender?: 'male' | 'female';
  zh: string;
  pinyin: string;
  en: string;
  it: string;
}

export interface Dialogue {
  id: string;
  titleEn: string;
  titleIt: string;
  contextEn?: string;
  contextIt?: string;
  lines: DialogueLine[];
}

export interface GrammarExample {
  zh: string;
  pinyin: string;
  en: string;
  it: string;
  highlight?: string;
}

export interface GrammarPoint {
  id: string;
  lesson: number;
  titleEn: string;
  titleIt: string;
  formula?: string;
  explanationEn: string;
  explanationIt: string;
  examples: GrammarExample[];
  slideRefs?: string[];
  sandhiRule?: boolean;
  degreeScale?: boolean;
}

export type ExerciseKind =
  | 'fill_blank'
  | 'word_position'
  | 'unscramble'
  | 'transform'
  | 'ask_underlined'
  | 'translate_pinyin'
  | 'matching'
  | 'categorize'
  | 'pinyin_from_hanzi'
  | 'multi_collocation'
  | 'dialogue_complete'
  | 'picture_describe';

export interface ExerciseItem {
  id: string;
  promptEn: string;
  promptIt: string;
  zh?: string;
  pinyin?: string;
  underlined?: string;
  /** For word_position: sentence tokens with slots placed at slotIndices */
  sentenceBefore?: string;
  sentenceParts?: string[];
  sentencePartsPinyin?: string[];
  targetWord?: string;
  targetWordPinyin?: string;
  correctSlot?: number; // 0=A, 1=B, 2=C
  /** For fill_blank / transform / ask_underlined / translate_pinyin */
  acceptedPinyin?: string[];
  displayAnswerZh?: string;
  displayAnswerPinyin?: string;
  displayAnswerEn?: string;
  displayAnswerIt?: string;
  hintWord?: string;
  sandhiNoteIt?: string;
  sandhiNoteEn?: string;
  /** For unscramble */
  tokens?: { zh: string; pinyin: string }[];
  correctOrder?: number[];
  /** For fill_blank word bank option index */
  blankAnswer?: string;
  /** For matching / categorize */
  left?: string;
  right?: string;
  correctCategory?: string;
  /** Optional illustration path (e.g. ./photo/workbook/wb08_g1_1.jpg or ./photo/textbook/driver.jpg) */
  image?: string;
  /** For picture_describe: required prompt words */
  requiredWords?: { zh: string; pinyin: string }[];
  /** For multi_collocation: valid wordBank keys (compared as set) */
  acceptedCollocations?: string[];
  /** For dialogue_complete: conversation turns with blank turn(s) marked isBlank: true */
  dialogueTurns?: {
    speaker: string;
    gender?: 'male' | 'female';
    zh: string;
    pinyin: string;
    en: string;
    it: string;
    isBlank?: boolean;
  }[];
  /** For pinyin_from_hanzi: prompt display mode ('hanzi' | 'meaning' | 'image') */
  promptMode?: 'hanzi' | 'meaning' | 'image';
}

export interface Exercise {
  id: string;
  lesson: number;
  source: 'textbook' | 'workbook' | 'slides';
  kind: ExerciseKind;
  titleEn: string;
  titleIt: string;
  instructionsEn: string;
  instructionsIt: string;
  grammarRefId?: string;
  wordBank?: { key: string; zh: string; pinyin: string; meaningEn?: string }[];
  categories?: { id: string; labelEn: string; labelIt: string }[];
  items: ExerciseItem[];
}

export interface LessonData {
  id: string;
  number: number; // 0..14
  unit: number; // 0..7
  titleZh: string;
  titlePinyin: string;
  titleEn: string;
  titleIt: string;
  summaryIt: string;
  summaryEn: string;
  slideRefs: string[];
  vocab: VocabItem[];
  dialogues: Dialogue[];
  grammar: GrammarPoint[];
  exercises: Exercise[];
}

export interface ExamItemListeningWord3Img {
  id: string;
  lesson: number;
  audioZh: string;
  audioPinyin: string;
  options: { image: string; labelEn: string; labelIt: string; correct: boolean }[];
}

export interface ExamItemListeningSent5Img {
  id: string;
  lesson: number;
  audioZh: string;
  audioPinyin: string;
  meaningEn: string;
  meaningIt: string;
  answerKey: string; // 'A'..'E'
}

export interface ExamListeningSent5Set {
  id: string;
  titleEn: string;
  titleIt: string;
  pictures: { key: string; image: string; altEn: string; altIt: string }[];
  items: ExamItemListeningSent5Img[];
}

export interface ExamItemListeningDialogueMC {
  id: string;
  lesson: number;
  lines: { speaker: 'A' | 'B'; gender: 'male' | 'female'; zh: string; pinyin: string; en: string; it: string }[];
  questionZh: string;
  questionPinyin: string;
  questionEn: string;
  questionIt: string;
  options: { key: string; zh: string; pinyin: string; en: string; it: string; correct: boolean }[];
}

export interface ExamItemPictureSentence {
  id: string;
  lesson: number;
  image: string;
  requiredWords: { zh: string; pinyin: string }[];
  promptEn: string;
  promptIt: string;
  acceptedPinyin: string[];
  displayAnswerZh: string;
  displayAnswerPinyin: string;
  displayAnswerEn: string;
  displayAnswerIt: string;
  sandhiNoteIt?: string;
  sandhiNoteEn?: string;
}

export interface ExamDialogueMatchSet {
  id: string;
  titleEn: string;
  titleIt: string;
  lesson: number;
  questions: { key: string; zh: string; pinyin: string; en: string; it: string; correctAnswerKey: string }[];
  answers: { key: string; zh: string; pinyin: string; en: string; it: string }[];
}

export interface ThreeWordListeningItem {
  id: string;
  lesson: number;
  sentenceZh: string;
  sentencePinyin: string;
  sentenceEn: string;
  sentenceIt: string;
  correctWords: { zh: string; pinyin: string; meaningEn: string; meaningIt: string }[]; // exactly 3
  distractorWords: { zh: string; pinyin: string; meaningEn: string; meaningIt: string }[]; // 3..5
}

// 听力.pdf Part 1–4 Listening Practice Types
export interface ListeningTrueFalseItem {
  id: string;
  lesson: number;
  image: string;
  imageAltEn: string;
  imageAltIt: string;
  audioZh: string;
  audioPinyin: string;
  meaningEn: string;
  meaningIt: string;
  isMatch: boolean;
}

export interface ListeningNumberToneItem {
  id: string;
  lesson: number;
  kind: 'number' | 'tone';
  audioZh: string;
  audioPinyin: string;
  hintEn: string;
  hintIt: string;
  options: { key: 'A' | 'B' | 'C'; display: string; sub?: string; correct: boolean }[];
}

export interface ListeningDialogue5ImgSet {
  id: string;
  titleEn: string;
  titleIt: string;
  pictures: { key: string; image: string; altEn: string; altIt: string }[];
  items: {
    id: string;
    lesson: number;
    lines: { speaker: '女' | '男'; gender: 'female' | 'male'; zh: string; pinyin: string; en: string; it: string }[];
    answerKey: string;
  }[];
}

export interface ListeningSentenceQItem {
  id: string;
  lesson: number;
  speakerGender: 'female' | 'male';
  sentenceZh: string;
  sentencePinyin: string;
  sentenceEn: string;
  sentenceIt: string;
  questionZh: string;
  questionPinyin: string;
  questionEn: string;
  questionIt: string;
  options: { key: 'A' | 'B' | 'C'; zh: string; pinyin: string; en: string; it: string; correct: boolean }[];
}

export type TextbookAudioKind = 'dialogue' | 'qa_hints' | 'pattern_qa' | 'numbers';

export interface TextbookAudioLine {
  speaker: string;
  gender: 'female' | 'male';
  role: 'question' | 'answer' | 'narration';
  zh: string;
  pinyin: string;
  en: string;
  it: string;
}

export interface TextbookAudioItem {
  id: string;
  label: string; // e.g. '1', '(1)', '1–10 & 0'
  hints?: { zh: string; pinyin: string }[];
  image?: string;
  lines: TextbookAudioLine[];
}

export interface TextbookListeningTrack {
  id: string; // e.g. 'book-02-2'
  trackCode: string; // e.g. '02-1 / 02-2', '02-4', '01-1', '12-4'
  lesson: number; // 1..14
  page: number; // textbook page number
  kind: TextbookAudioKind;
  supportsQuestionOnly?: boolean; // true for XX-1/XX-2 and XX-4 tracks
  titleZh: string;
  titleEn: string;
  titleIt: string;
  instructionsEn: string;
  instructionsIt: string;
  comprehensionQ?: {
    zh: string;
    pinyin: string;
    en: string;
    it: string;
    answerZh: string;
    answerPinyin: string;
    answerEn: string;
    answerIt: string;
  };
  items: TextbookAudioItem[];
}

export interface CharEntry {
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  meaningEn: string;
  meaningIt: string;
  pos?: string;
}

export interface StrokeDataEntry {
  strokes: string[];
  /** Auto-chosen mnemonic stroke index per tone 1..5 */
  defaults: Record<'1' | '2' | '3' | '4' | '5', number>;
}

export interface SrsRecord {
  id: string;
  reps: number;
  intervalDays: number;
  ease: number;
  lapses: number;
  dueAt: number; // timestamp ms
  lastRating: SrsRating;
  lastReviewedAt: number;
  errorCount: number;
  lastErrorAt?: number;
}

export interface CustomCategory {
  id: string;
  labelIt: string;
  labelEn: string;
}

export interface SlideRefInfo {
  file: string;
  titleIt: string;
  titleEn: string;
  lesson: number;
}

export type FlashcardDeckMode = 'ebbinghaus' | 'category' | 'lesson' | 'special';

export interface FlashcardPrefs {
  deckMode: FlashcardDeckMode;
  specialDeck: 'due' | 'difficult' | 'custom';
  selectedLesson: number;
  selectedCategory: string;
  promptDir: 'zh_to_en' | 'en_to_zh';
  skipMastered: boolean;
}

export interface ExamSimulationRecord {
  id: string;
  completedAt: number;
  durationSec: number;
  timed: boolean;
  totalCorrect: number;
  totalQuestions: number;
  listeningCorrect: number;
  listeningTotal: number;
  rwCorrect: number;
  rwTotal: number;
  sectionScores: Record<ExamSectionId, { correct: number; total: number }>;
}

export interface AppState {
  version: number;
  srs: Record<string, SrsRecord>;
  completedExercises: Record<string, { score: number; total: number; completedAt: number }>;
  examSimulations: ExamSimulationRecord[];
  customCards: VocabItem[];
  customCategories: CustomCategory[];
  /** Override mnemonic stroke index per `${char}:${tone}` */
  strokeOverrides: Record<string, number>;
  toggles: DisplayToggles;
  audio: AudioSettings;
  flashcardPrefs: FlashcardPrefs;
  theme: ThemeMode;
  uiLang: UiLang;
  /** Tracks total error hits on items inside exercises */
  errorLog: Record<string, { count: number; lastAt: number; label: string }>;
}
