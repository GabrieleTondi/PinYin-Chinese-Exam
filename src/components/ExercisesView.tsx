import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Play,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AudioSettings,
  DisplayToggles,
  Exercise,
  TextbookListeningTrack,
  UiLang,
} from '../data/types';
import { ALL_EXERCISES, getGrammarById } from '../data/lessons';
import { TEXTBOOK_LISTENING_TRACKS } from '../data/textbookListening';
import {
  EXAM_SEC_1_WORD_3IMG,
  EXAM_SEC_2_SENT_5IMG,
  EXAM_SEC_3_DIALOGUE_MC,
  EXAM_SEC_4_FILL_SETS,
  EXAM_SEC_5_WORD_POS,
  EXAM_SEC_6_DIALOGUE_MATCH,
  EXAM_SEC_7_ASK_UNDERLINED,
  EXAM_SEC_8_PICTURE_SENTENCE,
  LISTENING_PDF_PART1_TF,
  LISTENING_PDF_PART2_NUM_TONE,
  LISTENING_PDF_PART3_DIAL_5IMG,
  LISTENING_PDF_PART4_SENT_Q,
} from '../data/examSets';
import { speakDialogue, stopAudio } from '../utils/audio';
import { validatePinyinAnswer } from '../utils/pinyin';
import { getStrings } from '../i18n/strings';
import { PinyinInput } from './PinyinInput';
import { InteractiveSentence } from './InteractiveSentence';
import { AudioButton } from './AudioButton';
import { TonePinyin } from './ToneText';

interface ExercisesViewProps {
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  completedExercises: Record<string, { score: number; total: number; completedAt: number }>;
  onComplete: (exerciseId: string, score: number, total: number) => void;
  onLogError: (key: string, label: string) => void;
}

type RunnerMode =
  | { kind: 'hub' }
  | { kind: 'exam1' }
  | { kind: 'exam2'; setIdx: number }
  | { kind: 'exam3' }
  | { kind: 'exam4'; setIdx: number }
  | { kind: 'exam6'; setIdx: number }
  | { kind: 'exam8' }
  | { kind: 'listen1' }
  | { kind: 'listen2' }
  | { kind: 'listen3'; setIdx: number }
  | { kind: 'listen4' }
  | { kind: 'bookAudio'; track: TextbookListeningTrack }
  | { kind: 'course'; exercise: Exercise };

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  toggles,
  audioSettings,
  uiLang,
  completedExercises,
  onComplete,
  onLogError,
}) => {
  const s = getStrings(uiLang);
  const showPy = toggles.showPinyin || !toggles.showHanzi;
  const [runner, setRunner] = useState<RunnerMode>({ kind: 'hub' });
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [showRule, setShowRule] = useState(false);

  // Common step state
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [toneMismatch, setToneMismatch] = useState(false);

  // Mechanics state
  const [pinyinAns, setPinyinAns] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedBankKey, setSelectedBankKey] = useState<string | null>(null);
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [matchMap, setMatchMap] = useState<Record<string, string>>({});
  const [activeMatchLeft, setActiveMatchLeft] = useState<string | null>(null);
  const [catSelections, setCatSelections] = useState<Record<string, string>>({});
  const [collocSelections, setCollocSelections] = useState<Record<string, string[]>>({});
  const [playingLine, setPlayingLine] = useState(-1);

  // Textbook listening audio player state (L1–L14)
  const [bookLessonFilter, setBookLessonFilter] = useState<number | 'all'>('all');
  const [bookQuestionOnly, setBookQuestionOnly] = useState(false);
  const [bookShowAllText, setBookShowAllText] = useState(false);
  const [bookRevealed, setBookRevealed] = useState<Record<string, boolean>>({});
  const [bookShowCompAnswer, setBookShowCompAnswer] = useState(false);
  const [bookActiveItemIdx, setBookActiveItemIdx] = useState(-1);
  const [bookActiveLineIdx, setBookActiveLineIdx] = useState(-1);
  const [bookPlayScope, setBookPlayScope] = useState<'none' | 'all' | 'item' | 'line'>('none');
  const bookCancelRef = useRef<(() => void) | null>(null);

  const stopBookAudio = () => {
    if (bookCancelRef.current) {
      bookCancelRef.current();
      bookCancelRef.current = null;
    } else {
      stopAudio();
    }
    setBookActiveItemIdx(-1);
    setBookActiveLineIdx(-1);
    setBookPlayScope('none');
  };

  useEffect(() => {
    return () => {
      if (bookCancelRef.current) {
        bookCancelRef.current();
        bookCancelRef.current = null;
      }
      stopAudio();
    };
  }, []);

  const resetItemState = () => {
    stopBookAudio();
    setPlayingLine(-1);
    setChecked(false);
    setIsCorrect(false);
    setToneMismatch(false);
    setFeedbackNote('');
    setPinyinAns('');
    setSelectedSlot(null);
    setSelectedOption(null);
    setSelectedBankKey(null);
    setPickedOrder([]);
    setShowRule(false);
  };

  const launch = (mode: RunnerMode) => {
    resetItemState();
    setIdx(0);
    setScore(0);
    setDone(false);
    setMatchMap({});
    setActiveMatchLeft(null);
    setCatSelections({});
    setCollocSelections({});
    setBookQuestionOnly(false);
    setBookShowAllText(false);
    setBookRevealed({});
    setBookShowCompAnswer(false);
    setRunner(mode);
  };

  const finishRun = (id: string, finalScore: number, total: number) => {
    setDone(true);
    onComplete(id, finalScore, total);
  };

  const filteredBookTracks = useMemo(
    () =>
      bookLessonFilter === 'all'
        ? TEXTBOOK_LISTENING_TRACKS
        : TEXTBOOK_LISTENING_TRACKS.filter((t) => t.lesson === bookLessonFilter),
    [bookLessonFilter],
  );

  const filteredCourseEx = useMemo(
    () =>
      lessonFilter === 'all'
        ? ALL_EXERCISES
        : ALL_EXERCISES.filter((ex) => ex.lesson === lessonFilter),
    [lessonFilter],
  );

  // Helper to count completed sets for multi-set exam sections
  const countCompletedSets = (prefix: string, totalSets: number) => {
    let n = 0;
    for (let i = 0; i < totalSets; i++) {
      if (completedExercises[`${prefix}-${i}`]) n++;
    }
    return n;
  };

  // Hub view
  if (runner.kind === 'hub') {
    const sec2Total = EXAM_SEC_2_SENT_5IMG.reduce((sum, s) => sum + s.items.length, 0);
    const sec4Total = EXAM_SEC_4_FILL_SETS.reduce((sum, s) => sum + s.items.length, 0);
    const sec6Total = EXAM_SEC_6_DIALOGUE_MATCH.reduce((sum, s) => sum + s.questions.length, 0);

    const examCards = [
      {
        id: 'exam-sec-1',
        num: 'I',
        area: 'Listening',
        titleIt: 'Ascolta la parola → scegli 1 di 3 immagini',
        titleEn: 'Listen to word → choose 1 of 3 pictures',
        meta: `${EXAM_SEC_1_WORD_3IMG.length} items`,
        badge: completedExercises['exam-sec-1']
          ? `${completedExercises['exam-sec-1'].score}/${completedExercises['exam-sec-1'].total}`
          : null,
        onClick: () => launch({ kind: 'exam1' }),
      },
      {
        id: 'exam-sec-2',
        num: 'II',
        area: 'Listening',
        titleIt: 'Ascolta 5 frasi → abbina 5 immagini',
        titleEn: 'Match 5 sentences to 5 pictures',
        meta: `${sec2Total} items · ${EXAM_SEC_2_SENT_5IMG.length} set`,
        badge: (() => {
          const doneSets = countCompletedSets('exam-sec-2', EXAM_SEC_2_SENT_5IMG.length);
          return doneSets > 0 ? `${doneSets}/${EXAM_SEC_2_SENT_5IMG.length} set` : null;
        })(),
        onClick: () => launch({ kind: 'exam2', setIdx: 0 }),
      },
      {
        id: 'exam-sec-3',
        num: 'III',
        area: 'Listening',
        titleIt: 'Ascolta dialogo (M/F) e domanda → scelta multipla',
        titleEn: 'Listen to dialogue & question → MC',
        meta: `${EXAM_SEC_3_DIALOGUE_MC.length} items`,
        badge: completedExercises['exam-sec-3']
          ? `${completedExercises['exam-sec-3'].score}/${completedExercises['exam-sec-3'].total}`
          : null,
        onClick: () => launch({ kind: 'exam3' }),
      },
      {
        id: 'exam-sec-4',
        num: 'IV',
        area: 'R & W',
        titleIt: 'Riempimento spazi da banca parole (L1–14)',
        titleEn: 'Choose right word for blanks (L1–14)',
        meta: `${sec4Total} items · ${EXAM_SEC_4_FILL_SETS.length} set`,
        badge: (() => {
          const doneSets = countCompletedSets('exam-sec-4', EXAM_SEC_4_FILL_SETS.length);
          return doneSets > 0 ? `${doneSets}/${EXAM_SEC_4_FILL_SETS.length} set` : null;
        })(),
        onClick: () => launch({ kind: 'exam4', setIdx: 0 }),
      },
      {
        id: 'exam-sec-5',
        num: 'V',
        area: 'R & W',
        titleIt: 'Posizione della parola A / B / C (L1–14)',
        titleEn: 'Choose where word in brackets belongs',
        meta: `${EXAM_SEC_5_WORD_POS.items.length} items`,
        badge: completedExercises['exam-sec-5']
          ? `${completedExercises['exam-sec-5'].score}/${completedExercises['exam-sec-5'].total}`
          : null,
        onClick: () => launch({ kind: 'course', exercise: EXAM_SEC_5_WORD_POS }),
      },
      {
        id: 'exam-sec-6',
        num: 'VI',
        area: 'R & W',
        titleIt: 'Abbina 5 domande alle 5 risposte (dialoghi)',
        titleEn: 'Match 5 questions to 5 answers',
        meta: `${sec6Total} items · ${EXAM_SEC_6_DIALOGUE_MATCH.length} set`,
        badge: (() => {
          const doneSets = countCompletedSets('exam-sec-6', EXAM_SEC_6_DIALOGUE_MATCH.length);
          return doneSets > 0 ? `${doneSets}/${EXAM_SEC_6_DIALOGUE_MATCH.length} set` : null;
        })(),
        onClick: () => launch({ kind: 'exam6', setIdx: 0 }),
      },
      {
        id: 'exam-sec-7',
        num: 'VII',
        area: 'R & W',
        titleIt: 'Domanda sulla parte sottolineata (Pinyin)',
        titleEn: 'Write question for underlined part (L1–14)',
        meta: `${EXAM_SEC_7_ASK_UNDERLINED.items.length} items`,
        badge: completedExercises['exam-sec-7']
          ? `${completedExercises['exam-sec-7'].score}/${completedExercises['exam-sec-7'].total}`
          : null,
        onClick: () => launch({ kind: 'course', exercise: EXAM_SEC_7_ASK_UNDERLINED }),
      },
      {
        id: 'exam-sec-8',
        num: 'VIII',
        area: 'R & W',
        titleIt: 'Scrivi una frase per l’immagine in Pinyin',
        titleEn: 'Write a sentence from picture & words',
        meta: `${EXAM_SEC_8_PICTURE_SENTENCE.length} items`,
        badge: completedExercises['exam-sec-8']
          ? `${completedExercises['exam-sec-8'].score}/${completedExercises['exam-sec-8'].total}`
          : null,
        onClick: () => launch({ kind: 'exam8' }),
      },
    ];

    return (
      <div className="space-y-8">
        {/* Section 1: Official Exam Format */}
        <section className="space-y-4">
          <div className="flex flex-col gap-1">
            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono-ui text-[11px] font-medium">
              {s.examBadge}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {s.exercises.examHeader}
            </h1>
            <p className="text-sm text-[var(--ink-muted)] max-w-2xl">{s.exercises.examSub}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {examCards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={c.onClick}
                className="surface-card card-interactive flex flex-col items-start justify-between gap-3 p-4 text-left cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-ui flex h-8 min-w-8 px-2 text-xs items-center justify-center rounded-lg bg-[var(--ink)] font-bold text-[var(--bg)]">
                      {c.num}
                    </span>
                    <span className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                      {c.area === 'Listening' && <Headphones className="mr-1 inline h-3 w-3" />}
                      {c.area}
                    </span>
                  </div>
                  {c.badge && (
                    <span className="font-mono-ui rounded-md bg-[var(--status-known-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-known)]">
                      {c.badge}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold leading-snug">
                    {uiLang === 'it' ? c.titleIt : c.titleEn}
                  </div>
                </div>
                <div className="flex w-full items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                  <span className="font-mono-ui tabular-nums text-[var(--ink-muted)]">{c.meta}</span>
                  <span className="font-semibold text-[var(--accent)]">
                    {c.badge ? s.exercises.retry : s.exercises.start} →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Section 1B: Professor's Listening Packet (PDF · Parts 1–4) */}
        <section className="space-y-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {uiLang === 'it'
                ? 'Esercitazione Listening (PDF · Parti 1–4)'
                : 'Listening Practice Packet (PDF · Parts 1–4)'}
            </h2>
            <p className="text-sm text-[var(--ink-muted)] max-w-2xl">
              {uiLang === 'it'
                ? 'Tutte le 4 tipologie del PDF della professoressa: Vero/Falso su immagine, numeri e toni (es. 44/14/40, zhì/zhí/zhī), abbinamento 5 dialoghi e frasi con opzione bù zhīdào ("non si sa").'
                : 'All 4 formats from the professor’s listening PDF: picture True/False, numbers & tone triplets, 5-dialogue matching, and sentence Q&A including bù zhīdào ("don’t know").'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {([
              {
                id: 'listen-pdf-1',
                num: 'P1',
                titleEn: 'Part 1 · Picture + Audio → √ / ×',
                titleIt: 'Parte 1 · Immagine + Audio → Vero o Falso',
                meta: `${LISTENING_PDF_PART1_TF.length} items`,
                badge: completedExercises['listen-pdf-1']
                  ? `${completedExercises['listen-pdf-1'].score}/${completedExercises['listen-pdf-1'].total}`
                  : null,
                onClick: () => launch({ kind: 'listen1' }),
              },
              {
                id: 'listen-pdf-2',
                num: 'P2',
                titleEn: 'Part 2 · Numbers & Tone Triplets',
                titleIt: 'Parte 2 · Numeri (44/14/40) e Toni (zhì/zhí/zhī)',
                meta: `${LISTENING_PDF_PART2_NUM_TONE.length} items`,
                badge: completedExercises['listen-pdf-2']
                  ? `${completedExercises['listen-pdf-2'].score}/${completedExercises['listen-pdf-2'].total}`
                  : null,
                onClick: () => launch({ kind: 'listen2' }),
              },
              {
                id: 'listen-pdf-3',
                num: 'P3',
                titleEn: 'Part 3 · 5 Dialogues (M/F) → 5 Pictures',
                titleIt: 'Parte 3 · 5 dialoghi (F/M) → 5 immagini',
                meta: `${LISTENING_PDF_PART3_DIAL_5IMG.reduce((acc, sItem) => acc + sItem.items.length, 0)} items · ${LISTENING_PDF_PART3_DIAL_5IMG.length} set`,
                badge: (() => {
                  const doneSets = countCompletedSets('listen-pdf-3', LISTENING_PDF_PART3_DIAL_5IMG.length);
                  return doneSets > 0 ? `${doneSets}/${LISTENING_PDF_PART3_DIAL_5IMG.length} set` : null;
                })(),
                onClick: () => launch({ kind: 'listen3', setIdx: 0 }),
              },
              {
                id: 'listen-pdf-4',
                num: 'P4',
                titleEn: 'Part 4 · Sentence + Q → A / B / C (incl. "don’t know")',
                titleIt: 'Parte 4 · Frase + domanda (incl. "non si sa")',
                meta: `${LISTENING_PDF_PART4_SENT_Q.length} items`,
                badge: completedExercises['listen-pdf-4']
                  ? `${completedExercises['listen-pdf-4'].score}/${completedExercises['listen-pdf-4'].total}`
                  : null,
                onClick: () => launch({ kind: 'listen4' }),
              },
            ]).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={c.onClick}
                className="surface-card card-interactive flex flex-col items-start justify-between gap-3 p-4 text-left cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-ui flex h-8 min-w-[2.25rem] items-center justify-center rounded-lg bg-[var(--accent)] px-1.5 text-xs font-bold text-[var(--accent-ink)]">
                      {c.num}
                    </span>
                    <span className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                      <Headphones className="mr-1 inline h-3 w-3" />
                      Listening
                    </span>
                  </div>
                  {c.badge && (
                    <span className="font-mono-ui rounded-md bg-[var(--status-known-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-known)]">
                      {c.badge}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold leading-snug">
                    {uiLang === 'it' ? c.titleIt : c.titleEn}
                  </div>
                </div>
                <div className="flex w-full items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                  <span className="font-mono-ui tabular-nums text-[var(--ink-muted)]">{c.meta}</span>
                  <span className="font-semibold text-[var(--accent)]">
                    {c.badge ? s.exercises.retry : s.exercises.start} →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Section 1C: Official Textbook Listening Audio Tracks (L1–L14) */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {uiLang === 'it'
                  ? 'Audio degli Esercizi di Ascolto del Libro (L1–L14)'
                  : 'Textbook Listening Exercises Audio (L1–L14)'}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] mt-0.5 max-w-2xl">
                {uiLang === 'it'
                  ? 'Tutte le 22 tracce audio di New Concept Chinese 1 (capitoli 1–14, incluse 01-1…14-4 e i numeri 12-4) con voci F/M offline, modalità solo domande e trascrizione a scomparsa.'
                  : 'All 22 official audio tracks from New Concept Chinese 1 (Lessons 1–14, including 01-1…14-4 and numbers 12-4) with offline M/F voices, question-only practice, and toggleable transcripts.'}
              </p>
            </div>
            <select
              value={bookLessonFilter}
              onChange={(e) =>
                setBookLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-sm"
            >
              <option value="all">{uiLang === 'it' ? 'Tutte (L1–14)' : 'All (L1–14)'}</option>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {uiLang === 'it' ? `Lezione ${n}` : `Lesson ${n}`}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBookTracks.map((track) => {
              const comp = completedExercises[track.id];
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => launch({ kind: 'bookAudio', track })}
                  className="surface-card card-interactive flex flex-col items-start justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono-ui rounded-md bg-[var(--ink)] px-2 py-0.5 text-[11px] font-bold text-[var(--bg)]">
                        {track.trackCode}
                      </span>
                      <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] font-medium">
                        L{track.lesson}
                      </span>
                      <span className="font-mono-ui text-[10px] text-[var(--ink-muted)]">
                        p. {track.page}
                      </span>
                    </div>
                    {comp && (
                      <span className="font-mono-ui rounded-md bg-[var(--status-known-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-known)]">
                        ✓
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold leading-snug">
                      {uiLang === 'it' ? track.titleIt : track.titleEn}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] leading-snug line-clamp-2">
                      {uiLang === 'it' ? track.instructionsIt : track.instructionsEn}
                    </div>
                  </div>
                  <div className="flex w-full items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                    <span className="font-mono-ui tabular-nums text-[var(--ink-muted)] inline-flex items-center gap-1">
                      <Headphones className="h-3 w-3" />
                      {track.items.length} {track.kind === 'numbers' ? 'seq.' : 'items'}
                    </span>
                    <span className="font-semibold text-[var(--accent)]">
                      {uiLang === 'it' ? 'Ascolta →' : 'Listen →'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Textbook & Workbook exercises */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {s.exercises.courseHeader}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] mt-0.5">{s.exercises.courseSub}</p>
            </div>
            <select
              value={lessonFilter}
              onChange={(e) => setLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-sm"
            >
              <option value="all">{s.exercises.allLessons}</option>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {uiLang === 'it' ? `Lezione ${n}` : `Lesson ${n}`}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourseEx.map((ex) => {
              const comp = completedExercises[ex.id];
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => launch({ kind: 'course', exercise: ex })}
                  className="surface-card card-interactive flex flex-col items-start justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium">
                        L{ex.lesson}
                      </span>
                      <span className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)]">
                        {ex.source}
                      </span>
                    </div>
                    {comp && (
                      <span className="font-mono-ui rounded-md bg-[var(--status-known-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-known)]">
                        {comp.score}/{comp.total}
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold leading-snug">
                      {uiLang === 'it' ? ex.titleIt : ex.titleEn}
                    </div>
                  </div>
                  <div className="flex w-full items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                    <span className="font-mono-ui text-[var(--ink-muted)]">
                      {ex.items.length} items ·{' '}
                      {({
                        fill_blank: uiLang === 'it' ? 'Spazi vuoti' : 'Fill blank',
                        word_position: uiLang === 'it' ? 'Posizione' : 'Word position',
                        unscramble: uiLang === 'it' ? 'Riordino' : 'Unscramble',
                        transform: uiLang === 'it' ? 'Trasformazione' : 'Transform',
                        ask_underlined: uiLang === 'it' ? 'Domanda' : 'Ask underlined',
                        translate_pinyin: uiLang === 'it' ? 'Traduzione' : 'Translate',
                        matching: uiLang === 'it' ? 'Abbinamento' : 'Matching',
                        categorize: uiLang === 'it' ? 'Classifica' : 'Categorize',
                        pinyin_from_hanzi: uiLang === 'it' ? 'Scrivi Pinyin' : 'Write Pinyin',
                        multi_collocation: uiLang === 'it' ? 'Collocazioni' : 'Collocations',
                        dialogue_complete: uiLang === 'it' ? 'Completa dialogo' : 'Complete dialogue',
                        picture_describe: uiLang === 'it' ? 'Descrivi immagine' : 'Describe picture',
                      } as Record<string, string>)[ex.kind] ?? ex.kind.replace('_', ' ')}
                    </span>
                    <span className="font-semibold text-[var(--accent)]">
                      {comp ? s.exercises.retry : s.exercises.start} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // TEXTBOOK LISTENING AUDIO PLAYER (L1–L14)
  if (runner.kind === 'bookAudio') {
    const { track } = runner;
    const isCompleted = Boolean(completedExercises[track.id]);
    const isPlayingAll = bookPlayScope === 'all';

    const getVisibleLines = (item: TextbookListeningTrack['items'][number]) => {
      if (bookQuestionOnly && track.supportsQuestionOnly) {
        const qs = item.lines.filter((l) => l.role === 'question');
        return qs.length > 0 ? qs : item.lines;
      }
      return item.lines;
    };

    const playFullTrack = () => {
      if (isPlayingAll) {
        stopBookAudio();
        return;
      }
      stopBookAudio();
      const seq: Array<{
        text: string;
        gender: 'male' | 'female';
        pauseAfterMs?: number;
        itemIdx: number;
        lineIdx: number;
      }> = [];
      track.items.forEach((it, itIdx) => {
        const lines = getVisibleLines(it);
        lines.forEach((l, lIdx) => {
          const isLastOfItem = lIdx === lines.length - 1;
          seq.push({
            text: l.zh,
            gender: l.gender,
            pauseAfterMs: isLastOfItem ? (bookQuestionOnly ? 1500 : 800) : 280,
            itemIdx: itIdx,
            lineIdx: lIdx,
          });
        });
      });
      if (seq.length === 0) return;
      setBookPlayScope('all');
      bookCancelRef.current = speakDialogue(
        seq,
        audioSettings,
        (idxNow) => {
          if (idxNow >= 0 && seq[idxNow]) {
            setBookActiveItemIdx(seq[idxNow].itemIdx);
            setBookActiveLineIdx(seq[idxNow].lineIdx);
          } else {
            setBookActiveItemIdx(-1);
            setBookActiveLineIdx(-1);
          }
        },
        () => {
          bookCancelRef.current = null;
          setBookActiveItemIdx(-1);
          setBookActiveLineIdx(-1);
          setBookPlayScope('none');
        },
      );
    };

    const playSingleItem = (itIdx: number) => {
      if (bookPlayScope === 'item' && bookActiveItemIdx === itIdx) {
        stopBookAudio();
        return;
      }
      stopBookAudio();
      const lines = getVisibleLines(track.items[itIdx]);
      const seq = lines.map((l, lIdx) => ({
        text: l.zh,
        gender: l.gender,
        pauseAfterMs: lIdx === lines.length - 1 ? 0 : bookQuestionOnly ? 1000 : 280,
      }));
      setBookPlayScope('item');
      setBookActiveItemIdx(itIdx);
      bookCancelRef.current = speakDialogue(
        seq,
        audioSettings,
        (lIdx) => setBookActiveLineIdx(lIdx),
        () => {
          bookCancelRef.current = null;
          setBookActiveItemIdx(-1);
          setBookActiveLineIdx(-1);
          setBookPlayScope('none');
        },
      );
    };

    const playSingleLine = (itIdx: number, lIdx: number, zh: string, gender: 'male' | 'female') => {
      if (bookPlayScope === 'line' && bookActiveItemIdx === itIdx && bookActiveLineIdx === lIdx) {
        stopBookAudio();
        return;
      }
      stopBookAudio();
      setBookPlayScope('line');
      setBookActiveItemIdx(itIdx);
      setBookActiveLineIdx(lIdx);
      bookCancelRef.current = speakDialogue(
        [{ text: zh, gender, pauseAfterMs: 0 }],
        audioSettings,
        () => {},
        () => {
          bookCancelRef.current = null;
          setBookActiveItemIdx(-1);
          setBookActiveLineIdx(-1);
          setBookPlayScope('none');
        },
      );
    };

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => launch({ kind: 'hub' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {s.exercises.backToHub}
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono-ui rounded-md bg-[var(--ink)] px-2 py-0.5 text-xs font-bold text-[var(--bg)]">
              {track.trackCode}
            </span>
            <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs">
              L{track.lesson} · p. {track.page}
            </span>
            {isCompleted && (
              <span className="font-mono-ui rounded-md bg-[var(--status-known-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--status-known)]">
                ✓ {s.exercises.completed}
              </span>
            )}
          </div>
        </div>

        {/* Track header & master controls */}
        <div className="surface-card p-5 space-y-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold">
              {uiLang === 'it' ? track.titleIt : track.titleEn}
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              {uiLang === 'it' ? track.instructionsIt : track.instructionsEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={playFullTrack}
              className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
            >
              {isPlayingAll ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4" />}
              {isPlayingAll
                ? uiLang === 'it'
                  ? 'Ferma traccia'
                  : 'Stop track'
                : uiLang === 'it'
                ? 'Riproduci tutta la traccia'
                : 'Play full track'}
            </button>

            <button
              type="button"
              onClick={() => setBookShowAllText((v) => !v)}
              className={`btn-secondary inline-flex items-center gap-1.5 px-3.5 text-xs sm:text-sm ${
                bookShowAllText ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : ''
              }`}
            >
              {bookShowAllText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {bookShowAllText
                ? uiLang === 'it'
                  ? 'Nascondi testo (solo ascolto)'
                  : 'Hide text (audio only)'
                : uiLang === 'it'
                ? 'Mostra trascrizione'
                : 'Show transcript'}
            </button>
          </div>

          {track.supportsQuestionOnly && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  stopBookAudio();
                  setBookQuestionOnly(false);
                }}
                className={`pressable h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  !bookQuestionOnly
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {uiLang === 'it' ? 'Domanda + Risposta (M/F)' : 'Question + Answer (M/F)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopBookAudio();
                  setBookQuestionOnly(true);
                }}
                className={`pressable h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  bookQuestionOnly
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {uiLang === 'it' ? 'Solo domande (pratica)' : 'Questions only (practice)'}
              </button>
            </div>
          )}

          {track.comprehensionQ && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3.5 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)]">
                    {uiLang === 'it' ? 'Domanda di comprensione' : 'Comprehension question'}
                  </div>
                  <div className="text-sm font-bold">
                    {toggles.showHanzi && (
                      <span className="font-hanzi mr-2">{track.comprehensionQ.zh}</span>
                    )}
                    {showPy && (
                      <TonePinyin
                        pinyin={track.comprehensionQ.pinyin}
                        colorTones={toggles.colorTones}
                      />
                    )}
                  </div>
                  {toggles.showTranslation && (
                    <div className="text-xs text-[var(--ink-muted)]">
                      {uiLang === 'it' ? track.comprehensionQ.it : track.comprehensionQ.en}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setBookShowCompAnswer((v) => !v)}
                  className="btn-secondary inline-flex min-h-[34px] items-center gap-1.5 px-3 text-xs"
                >
                  {bookShowCompAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {bookShowCompAnswer
                    ? uiLang === 'it'
                      ? 'Nascondi risposta'
                      : 'Hide answer'
                    : uiLang === 'it'
                    ? 'Vedi risposta'
                    : 'Show answer'}
                </button>
              </div>
              {bookShowCompAnswer && (
                <div className="border-t border-[var(--border)] pt-2 space-y-0.5 text-sm">
                  {toggles.showHanzi && (
                    <div className="font-hanzi font-semibold">{track.comprehensionQ.answerZh}</div>
                  )}
                  {showPy && (
                    <div className="font-semibold">
                      <TonePinyin
                        pinyin={track.comprehensionQ.answerPinyin}
                        colorTones={toggles.colorTones}
                      />
                    </div>
                  )}
                  {toggles.showTranslation && (
                    <div className="text-xs text-[var(--ink-muted)]">
                      {uiLang === 'it'
                        ? track.comprehensionQ.answerIt
                        : track.comprehensionQ.answerEn}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Track items */}
        <div className="space-y-3">
          {track.items.map((it, itIdx) => {
            const visibleLines = getVisibleLines(it);
            const isItemActive = bookActiveItemIdx === itIdx;
            const isRevealed = bookShowAllText || Boolean(bookRevealed[it.id]);

            return (
              <div
                key={it.id}
                className={`surface-card p-4 space-y-3 transition-colors ${
                  isItemActive ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/40' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-ui flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 text-xs font-bold">
                      {it.label}
                    </span>
                    {it.image && (
                      <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-white p-0.5">
                        <img
                          src={it.image}
                          alt={it.label}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                    {it.hints && it.hints.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {it.hints.map((h, hIdx) => (
                          <span
                            key={hIdx}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold"
                          >
                            {showPy && (
                              <TonePinyin pinyin={h.pinyin} colorTones={toggles.colorTones} />
                            )}
                            {toggles.showHanzi && (
                              <span className="font-hanzi text-[var(--ink-muted)]">{h.zh}</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => playSingleItem(itIdx)}
                      className={`pressable inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                        bookPlayScope === 'item' && isItemActive
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      {bookPlayScope === 'item' && isItemActive ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                      {bookPlayScope === 'item' && isItemActive
                        ? uiLang === 'it'
                          ? 'Stop'
                          : 'Stop'
                        : s.audio.listen}
                    </button>
                    <button
                      type="button"
                      aria-label={isRevealed ? 'Nascondi testo' : 'Mostra testo'}
                      onClick={() =>
                        setBookRevealed((prev) => ({ ...prev, [it.id]: !prev[it.id] }))
                      }
                      className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      {isRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isRevealed && (
                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    {visibleLines.map((line, lIdx) => {
                      const isLineActive = isItemActive && bookActiveLineIdx === lIdx;
                      return (
                        <div
                          key={lIdx}
                          className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                            isLineActive
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-[var(--surface)]/70'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-ui text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                                {line.speaker} · {line.gender === 'female' ? 'F' : 'M'}
                              </span>
                              {line.role === 'question' && (
                                <span className="font-mono-ui rounded bg-[var(--surface-elevated)] border border-[var(--border)] px-1.5 text-[10px] text-[var(--accent)] font-semibold">
                                  Q
                                </span>
                              )}
                              {line.role === 'answer' && (
                                <span className="font-mono-ui rounded bg-[var(--status-known-bg)] px-1.5 text-[10px] text-[var(--status-known)] font-semibold">
                                  A
                                </span>
                              )}
                            </div>
                            {showPy && (
                              <div className="text-sm font-bold leading-snug">
                                <TonePinyin
                                  pinyin={line.pinyin}
                                  colorTones={toggles.colorTones}
                                />
                              </div>
                            )}
                            <InteractiveSentence
                              zh={line.zh}
                              pinyin={line.pinyin}
                              toggles={toggles}
                              audioSettings={audioSettings}
                              uiLang={uiLang}
                              size="sm"
                            />
                            {toggles.showTranslation && (
                              <div className="text-xs text-[var(--ink-muted)]">
                                {uiLang === 'it' ? line.it : line.en}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label={s.audio.listen}
                            onClick={() => playSingleLine(itIdx, lIdx, line.zh, line.gender)}
                            className={`pressable mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border cursor-pointer ${
                              isLineActive && bookPlayScope === 'line'
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {isLineActive && bookPlayScope === 'line' ? (
                              <Square className="h-3 w-3 fill-current" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom completion CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => launch({ kind: 'hub' })}
            className="btn-secondary px-5 text-sm"
          >
            {s.exercises.backToHub}
          </button>
          <button
            type="button"
            onClick={() => {
              onComplete(track.id, track.items.length, track.items.length);
            }}
            className="btn-primary inline-flex items-center gap-2 px-6 text-sm"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted
              ? uiLang === 'it'
                ? 'Traccia già completata ✓'
                : 'Track completed ✓'
              : uiLang === 'it'
              ? 'Segna traccia come completata'
              : 'Mark track as completed'}
          </button>
        </div>
      </div>
    );
  }

  // Helper header for active runner
  const renderRunnerShell = (
    title: string,
    total: number,
    currentIdx: number,
    body: React.ReactNode,
    exerciseIdForDone: string,
    grammarRefId?: string,
  ) => {
    const grammar = grammarRefId ? getGrammarById(grammarRefId) : undefined;
    if (done) {
      return (
        <div className="mx-auto max-w-xl space-y-4">
          <div className="surface-card p-8 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--status-known)]" />
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            <div className="font-mono-ui text-4xl font-bold text-[var(--accent)]">
              {score} / {total}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button type="button" onClick={() => launch(runner)} className="btn-primary inline-flex items-center gap-2 px-5 text-sm">
                <RotateCcw className="h-4 w-4" />
                {s.exercises.retry}
              </button>
              <button type="button" onClick={() => launch({ kind: 'hub' })} className="btn-secondary px-5 text-sm">
                {s.exercises.backToHub}
              </button>
            </div>
          </div>
        </div>
      );
    }
    void exerciseIdForDone;
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {/* Clean Ninchanese-style runner top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => launch({ kind: 'hub' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {s.exercises.backToHub}
          </button>

          <div className="flex items-center gap-3">
            {grammar && (
              <button
                type="button"
                onClick={() => setShowRule((r) => !r)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-medium cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {showRule ? s.exercises.hideRule : s.exercises.showRule}
              </button>
            )}
            <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
              {s.exercises.score}: <strong className="text-[var(--ink)]">{score}</strong>
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              style={{ width: `${Math.round(((currentIdx + (checked ? 1 : 0)) / Math.max(1, total)) * 100)}%` }}
              className="h-full bg-[var(--accent)] transition-all duration-200"
            />
          </div>
          <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
            {Math.min(currentIdx + 1, total)} / {total}
          </span>
        </div>

        {/* Contextual grammar drawer */}
        {showRule && grammar && (
          <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4 space-y-2 text-sm">
            <div className="font-bold">{uiLang === 'it' ? grammar.titleIt : grammar.titleEn}</div>
            {grammar.formula && (
              <div className="font-mono-ui text-xs rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-1.5 w-fit">
                {grammar.formula}
              </div>
            )}
            <p className="text-xs leading-relaxed text-[var(--ink)]">
              {uiLang === 'it' ? grammar.explanationIt : grammar.explanationEn}
            </p>
          </div>
        )}

        <div className="surface-card p-5 sm:p-6 space-y-5">
          <div className="text-xs font-mono-ui uppercase tracking-wide text-[var(--ink-muted)]">{title}</div>
          {body}
        </div>
      </div>
    );
  };

  // EXAM SECTION 1: Listening word -> 3 pictures
  if (runner.kind === 'exam1') {
    const items = EXAM_SEC_1_WORD_3IMG;
    const item = items[idx];
    const handlePick = (optIdx: number) => {
      if (checked) return;
      const opt = item.options[optIdx];
      setSelectedOption(String(optIdx));
      setChecked(true);
      if (opt.correct) {
        setIsCorrect(true);
        setScore((sc) => sc + 1);
      } else {
        setIsCorrect(false);
        onLogError(item.id, item.audioPinyin);
      }
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? 'Sezione I · Ascolto (1 parola → 3 immagini)'
        : 'Section I · Listening (1 word → 3 pictures)',
      items.length,
      idx,
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--ink-muted)]">Listen to the word and choose the matching picture.</p>
          <AudioButton text={item.audioZh} settings={audioSettings} uiLang={uiLang} />
          {checked && (
            <div className="mt-1 text-center space-y-1">
              {showPy && (
                <div className="text-xl font-bold">
                  <TonePinyin pinyin={item.audioPinyin} colorTones={toggles.colorTones} />
                </div>
              )}
              <InteractiveSentence zh={item.audioZh} pinyin={item.audioPinyin} toggles={toggles} audioSettings={audioSettings} uiLang={uiLang} size="sm" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {item.options.map((opt, oIdx) => {
            const chosen = selectedOption === String(oIdx);
            const ring = checked
              ? opt.correct
                ? 'border-[var(--status-known)] ring-2 ring-[var(--status-known)]/40 bg-[var(--status-known-bg)]/40'
                : chosen
                ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/40'
                : 'opacity-50 border-[var(--border)]'
              : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-white';
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => handlePick(oIdx)}
                className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 transition-all cursor-pointer ${ring}`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-white">
                  <img src={opt.image} alt={opt.labelEn} className="h-full w-full object-contain p-1" />
                </div>
                <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
                  {String.fromCharCode(65 + oIdx)}
                  {checked && toggles.showTranslation ? ` · ${opt.labelEn}` : ''}
                </span>
              </button>
            );
          })}
        </div>

        {checked && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('exam-sec-1', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          </div>
        )}
      </div>,
      'exam-sec-1',
    );
  }

  // Helper compact Set switcher bar for multi-set sections (exam2, exam4, exam6)
  const renderSetBar = (
    totalSets: number,
    activeSet: number,
    idPrefix: string,
    onSelect: (idx: number) => void,
  ) => (
    <div className="flex flex-wrap items-center gap-1.5 pb-1">
      {Array.from({ length: totalSets }).map((_, i) => {
        const comp = completedExercises[`${idPrefix}-${i}`];
        const isActive = i === activeSet;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            className={`pressable h-8 rounded-lg border px-2.5 font-mono-ui text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              isActive
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <span>Set {i + 1}</span>
            {comp && (
              <span className={`text-[10px] ${isActive ? 'opacity-90' : 'text-[var(--status-known)]'}`}>
                {comp.score}/{comp.total}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  // EXAM SECTION 2: Listening 5 sentences -> 5 pictures (5 sets)
  if (runner.kind === 'exam2') {
    const set = EXAM_SEC_2_SENT_5IMG[runner.setIdx];
    const exId = `exam-sec-2-${runner.setIdx}`;
    const handleCheckAll = () => {
      let ok = 0;
      for (const it of set.items) {
        if (matchMap[it.id] === it.answerKey) ok++;
        else onLogError(it.id, it.audioPinyin);
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? `Sezione II · ${set.titleIt}` : `Section II · ${set.titleEn}`,
      set.items.length,
      checked ? set.items.length : Object.keys(matchMap).length,
      <div className="space-y-5">
        {renderSetBar(EXAM_SEC_2_SENT_5IMG.length, runner.setIdx, 'exam-sec-2', (i) =>
          launch({ kind: 'exam2', setIdx: i }),
        )}
        {/* 5 pictures grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {set.pictures.map((pic) => (
            <div key={pic.key} className="rounded-xl border border-[var(--border)] bg-white p-1.5 text-center">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                <img src={pic.image} alt={pic.altEn} className="h-full w-full object-contain" />
              </div>
              <div className="mt-1 font-mono-ui text-xs font-bold text-[#141413]">{pic.key}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          {set.items.map((it, i) => {
            const val = matchMap[it.id] ?? '';
            const ok = checked && val === it.answerKey;
            const bad = checked && val !== it.answerKey;
            return (
              <div
                key={it.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${
                  ok
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/40'
                    : bad
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/40'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-ui text-xs font-semibold text-[var(--ink-muted)]">{i + 1}.</span>
                  <AudioButton text={it.audioZh} settings={audioSettings} uiLang={uiLang} compact />
                  {checked && (
                    <div className="min-w-0">
                      {showPy && (
                        <div className="text-sm font-semibold">
                          <TonePinyin pinyin={it.audioPinyin} colorTones={toggles.colorTones} />
                        </div>
                      )}
                      {toggles.showTranslation && (
                        <div className="text-xs text-[var(--ink-muted)]">{it.meaningEn} · {it.meaningIt}</div>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {['A', 'B', 'C', 'D', 'E'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      disabled={checked}
                      onClick={() => setMatchMap((m) => ({ ...m, [it.id]: k }))}
                      className={`h-9 w-9 rounded-lg border font-mono-ui text-xs font-semibold cursor-pointer ${
                        val === k
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                  {checked && bad && (
                    <span className="font-mono-ui text-xs font-bold text-[var(--status-known)] ml-1">→ {it.answerKey}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          {!checked ? (
            <button type="button" onClick={handleCheckAll} className="btn-primary px-6 text-sm">
              {s.exercises.check}
            </button>
          ) : (
            <button type="button" onClick={() => finishRun(exId, score, set.items.length)} className="btn-primary px-6 text-sm">
              {s.exercises.finish} →
            </button>
          )}
        </div>
      </div>,
      exId,
    );
  }

  // EXAM SECTION 3: Listening dialogue (M/F voices!) + question -> MC
  if (runner.kind === 'exam3') {
    const items = EXAM_SEC_3_DIALOGUE_MC;
    const item = items[idx];

    const playFullDialogue = () => {
      const seq = [
        ...item.lines.map((l) => ({ text: l.zh, gender: l.gender })),
        { text: item.questionZh, gender: 'female' as const },
      ];
      speakDialogue(seq, audioSettings, (lIdx) => setPlayingLine(lIdx), () => setPlayingLine(-1));
    };

    const handlePick = (key: string, correct: boolean) => {
      if (checked) return;
      setSelectedOption(key);
      setChecked(true);
      if (correct) {
        setIsCorrect(true);
        setScore((sc) => sc + 1);
      } else {
        setIsCorrect(false);
        onLogError(item.id, item.questionPinyin);
      }
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? 'Sezione III · Ascolto dialogo (voci M/F)'
        : 'Section III · Listening Dialogue (M/F voices)',
      items.length,
      idx,
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center space-y-3">
          <p className="text-sm text-[var(--ink-muted)]">Listen to the dialogue and question, then pick the right answer.</p>
          <button
            type="button"
            onClick={playFullDialogue}
            className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
          >
            {playingLine >= 0 ? <Volume2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playingLine >= 0 ? s.audio.playing : 'Play dialogue + question (M/F)'}
          </button>

          {checked && (
            <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-left">
              {item.lines.map((l, i) => (
                <div key={i} className="text-sm">
                  <span className="font-mono-ui text-xs font-semibold text-[var(--ink-muted)] mr-2">{l.speaker}:</span>
                  {showPy && (
                    <span className="font-semibold">
                      <TonePinyin pinyin={l.pinyin} colorTones={toggles.colorTones} />
                    </span>
                  )}
                  {toggles.showTranslation && (
                    <span className="text-xs text-[var(--ink-muted)] ml-2">({l.en})</span>
                  )}
                </div>
              ))}
              <div className="pt-1 text-sm font-bold">
                Q:{' '}
                {showPy && <TonePinyin pinyin={item.questionPinyin} colorTones={toggles.colorTones} />}
                {toggles.showTranslation && (
                  <span className="font-normal text-xs text-[var(--ink-muted)] ml-2">({item.questionEn} · {item.questionIt})</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {item.options.map((opt) => {
            const chosen = selectedOption === opt.key;
            const cls = checked
              ? opt.correct
                ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]'
                : chosen
                ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'
                : 'opacity-55 border-[var(--border)]'
              : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]';
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handlePick(opt.key, opt.correct)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left cursor-pointer ${cls}`}
              >
                <span className="font-mono-ui text-xs text-[var(--ink-muted)]">{opt.key}</span>
                {showPy && (
                  <span className="text-lg font-bold">
                    <TonePinyin pinyin={opt.pinyin} colorTones={toggles.colorTones} />
                  </span>
                )}
                {toggles.showHanzi && <span className="font-hanzi text-sm text-[var(--ink-muted)]">{opt.zh}</span>}
                {checked && toggles.showTranslation && (
                  <span className="text-xs text-[var(--ink-muted)]">{opt.en} · {opt.it}</span>
                )}
              </button>
            );
          })}
        </div>

        {checked && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('exam-sec-3', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          </div>
        )}
      </div>,
      'exam-sec-3',
    );
  }

  // EXAM SECTION 6: Match 5 questions with 5 answers (4 sets)
  if (runner.kind === 'exam6') {
    const set = EXAM_SEC_6_DIALOGUE_MATCH[runner.setIdx];
    const exId = `exam-sec-6-${runner.setIdx}`;
    const checkAll = () => {
      let ok = 0;
      for (const q of set.questions) {
        if (matchMap[q.key] === q.correctAnswerKey) ok++;
        else onLogError(`${exId}-${q.key}`, q.pinyin);
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? `Sezione VI · ${set.titleIt}` : `Section VI · ${set.titleEn}`,
      set.questions.length,
      checked ? set.questions.length : Object.keys(matchMap).length,
      <div className="space-y-4">
        {renderSetBar(EXAM_SEC_6_DIALOGUE_MATCH.length, runner.setIdx, 'exam-sec-6', (i) =>
          launch({ kind: 'exam6', setIdx: i }),
        )}
        <p className="text-sm text-[var(--ink-muted)]">{s.exercises.matchPairs}</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            {set.questions.map((q) => {
              const assigned = matchMap[q.key];
              const ok = checked && assigned === q.correctAnswerKey;
              const bad = checked && assigned !== q.correctAnswerKey;
              return (
                <button
                  key={q.key}
                  type="button"
                  disabled={checked}
                  onClick={() => setActiveMatchLeft(q.key)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left cursor-pointer ${
                    ok
                      ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/45'
                      : bad
                      ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/45'
                      : activeMatchLeft === q.key
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">
                      <span className="font-mono-ui mr-1.5">{q.key}.</span>
                      {showPy && <TonePinyin pinyin={q.pinyin} colorTones={toggles.colorTones} />}
                    </div>
                    {toggles.showHanzi && <div className="font-hanzi text-xs text-[var(--ink-muted)] mt-0.5">{q.zh}</div>}
                    {toggles.showTranslation && <div className="text-[11px] text-[var(--ink-muted)]">{q.en}</div>}
                  </div>
                  <span className="font-mono-ui shrink-0 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-xs font-semibold">
                    {assigned || '—'}
                    {bad ? ` → ${q.correctAnswerKey}` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            {set.answers.map((a) => (
              <button
                key={a.key}
                type="button"
                disabled={checked || !activeMatchLeft}
                onClick={() => {
                  if (!activeMatchLeft) return;
                  setMatchMap((m) => ({ ...m, [activeMatchLeft]: a.key }));
                  setActiveMatchLeft(null);
                }}
                className="flex w-full flex-col items-start rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-left hover:border-[var(--border-strong)] disabled:opacity-60 cursor-pointer"
              >
                <div className="text-sm font-semibold">
                  <span className="font-mono-ui mr-1.5">{a.key}.</span>
                  {showPy && <TonePinyin pinyin={a.pinyin} colorTones={toggles.colorTones} />}
                </div>
                {toggles.showHanzi && <div className="font-hanzi text-xs text-[var(--ink-muted)] mt-0.5">{a.zh}</div>}
                {toggles.showTranslation && <div className="text-[11px] text-[var(--ink-muted)]">{a.en}</div>}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          {!checked ? (
            <button type="button" onClick={checkAll} className="btn-primary px-6 text-sm">
              {s.exercises.check}
            </button>
          ) : (
            <button type="button" onClick={() => finishRun(exId, score, set.questions.length)} className="btn-primary px-6 text-sm">
              {s.exercises.finish} →
            </button>
          )}
        </div>
      </div>,
      exId,
    );
  }

  // EXAM SECTION 8: Picture + Required words -> Pinyin sentence
  if (runner.kind === 'exam8') {
    const items = EXAM_SEC_8_PICTURE_SENTENCE;
    const item = items[idx];

    const verify = () => {
      const res = validatePinyinAnswer(pinyinAns, item.acceptedPinyin);
      setChecked(true);
      setIsCorrect(res.exactMatch);
      setToneMismatch(res.toneMismatch);
      setFeedbackNote(uiLang === 'it' ? (res.sandhiHintIt || '') : (res.sandhiHintEn || ''));
      if (res.exactMatch) setScore((sc) => sc + 1);
      else onLogError(item.id, item.displayAnswerPinyin);
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? 'Sezione VIII · Scrivi una frase dall’immagine (Pinyin)'
        : 'Section VIII · Write a sentence from picture & words (Pinyin)',
      items.length,
      idx,
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full sm:w-56 aspect-[4/3] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
            <img src={item.image} alt={item.displayAnswerEn} className="h-full w-full object-contain" />
          </div>
          <div className="space-y-2.5 flex-1">
            <div className="text-sm font-medium">{item.promptEn}</div>
            <div className="text-xs text-[var(--ink-muted)]">{item.promptIt}</div>
            <div className="text-[11px] font-mono-ui uppercase text-[var(--ink-muted)] pt-1">{s.exercises.requiredWords}:</div>
            <div className="flex flex-wrap gap-2">
              {item.requiredWords.map((w, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold">
                  {showPy && <TonePinyin pinyin={w.pinyin} colorTones={toggles.colorTones} />}
                  {toggles.showHanzi && <span className="font-hanzi text-xs text-[var(--ink-muted)]">{w.zh}</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        <PinyinInput value={pinyinAns} onChange={setPinyinAns} onSubmit={!checked ? verify : undefined} disabled={checked} />

        {checked && (
          <div className={`rounded-xl border p-4 space-y-2 ${isCorrect ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]' : 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'}`}>
            <div className="flex items-center gap-2 text-sm font-semibold">
              {isCorrect ? <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" /> : <XCircle className="h-4 w-4 text-[var(--status-forget)]" />}
              {isCorrect ? s.exercises.correct : toneMismatch ? s.exercises.toneMismatch : s.exercises.wrong}
            </div>
            {feedbackNote && <div className="text-xs font-medium">{feedbackNote}</div>}
            <div className="border-t border-[var(--border)] pt-2 space-y-1">
              {showPy && (
                <div className="text-base font-bold">
                  <TonePinyin pinyin={item.displayAnswerPinyin} colorTones={toggles.colorTones} />
                </div>
              )}
              <InteractiveSentence zh={item.displayAnswerZh} pinyin={item.displayAnswerPinyin} toggles={toggles} audioSettings={audioSettings} uiLang={uiLang} size="sm" />
              {toggles.showTranslation && (
                <div className="text-xs text-[var(--ink-muted)]">{item.displayAnswerEn} · {item.displayAnswerIt}</div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          {!checked ? (
            <button type="button" onClick={verify} disabled={!pinyinAns.trim()} className="btn-primary px-6 text-sm">
              {s.exercises.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('exam-sec-8', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          )}
        </div>
      </div>,
      'exam-sec-8',
    );
  }

  // LISTENING PDF PART 1: Picture + Audio -> True (√) / False (×)
  if (runner.kind === 'listen1') {
    const items = LISTENING_PDF_PART1_TF;
    const item = items[idx];
    const handleTf = (choice: boolean) => {
      if (checked) return;
      setSelectedOption(choice ? 'T' : 'F');
      setChecked(true);
      const ok = choice === item.isMatch;
      setIsCorrect(ok);
      if (ok) setScore((sc) => sc + 1);
      else onLogError(item.id, item.audioPinyin);
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? 'Listening PDF Parte 1 · Immagine + Audio (√ / ×)'
        : 'Listening PDF Part 1 · Picture + Audio (√ / ×)',
      items.length,
      idx,
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="w-56 aspect-[4/3] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
            <img src={item.image} alt={item.imageAltEn} className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col items-center sm:items-start gap-3 text-center sm:text-left">
            <p className="text-sm text-[var(--ink-muted)] max-w-xs">
              {uiLang === 'it'
                ? 'Ascolta e indica se la parola o frase corrisponde all’immagine.'
                : 'Listen and decide whether the word/sentence matches the picture.'}
            </p>
            <AudioButton text={item.audioZh} settings={audioSettings} uiLang={uiLang} />
            {checked && (
              <div className="space-y-1 pt-1">
                {showPy && (
                  <div className="text-lg font-bold">
                    <TonePinyin pinyin={item.audioPinyin} colorTones={toggles.colorTones} />
                  </div>
                )}
                <InteractiveSentence zh={item.audioZh} pinyin={item.audioPinyin} toggles={toggles} audioSettings={audioSettings} uiLang={uiLang} size="sm" />
                {toggles.showTranslation && (
                  <div className="text-xs text-[var(--ink-muted)]">{item.meaningEn} · {item.meaningIt}</div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={checked}
            onClick={() => handleTf(true)}
            className={`pressable flex min-h-[68px] flex-col items-center justify-center rounded-xl border px-4 py-3 text-center font-semibold cursor-pointer ${
              checked
                ? item.isMatch
                  ? 'border-[var(--status-known)] bg-[var(--status-known-bg)] text-[var(--status-known)] ring-2 ring-[var(--status-known)]/35'
                  : selectedOption === 'T'
                  ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
                  : 'border-[var(--border)] opacity-50'
                : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--status-known)] hover:bg-[var(--status-known-bg)]/35'
            }`}
          >
            <span className="text-2xl leading-none">√</span>
            <span className="text-xs mt-1">{uiLang === 'it' ? 'Vero (corrisponde)' : 'True (matches)'}</span>
          </button>
          <button
            type="button"
            disabled={checked}
            onClick={() => handleTf(false)}
            className={`pressable flex min-h-[68px] flex-col items-center justify-center rounded-xl border px-4 py-3 text-center font-semibold cursor-pointer ${
              checked
                ? !item.isMatch
                  ? 'border-[var(--status-known)] bg-[var(--status-known-bg)] text-[var(--status-known)] ring-2 ring-[var(--status-known)]/35'
                  : selectedOption === 'F'
                  ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
                  : 'border-[var(--border)] opacity-50'
                : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--status-forget)] hover:bg-[var(--status-forget-bg)]/35'
            }`}
          >
            <span className="text-2xl leading-none">×</span>
            <span className="text-xs mt-1">{uiLang === 'it' ? 'Falso (non corrisponde)' : 'False (does not match)'}</span>
          </button>
        </div>

        {checked && (
          <div className="flex items-center justify-between gap-3">
            <span className={`text-sm font-semibold ${isCorrect ? 'text-[var(--status-known)]' : 'text-[var(--status-forget)]'}`}>
              {isCorrect ? s.exercises.correct : s.exercises.wrong}
            </span>
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('listen-pdf-1', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          </div>
        )}
      </div>,
      'listen-pdf-1',
    );
  }

  // LISTENING PDF PART 2: Numbers (44/14/40) & Pure Tone Triplets (zhì/zhí/zhī)
  if (runner.kind === 'listen2') {
    const items = LISTENING_PDF_PART2_NUM_TONE;
    const item = items[idx];
    const handlePick = (key: string, correct: boolean) => {
      if (checked) return;
      setSelectedOption(key);
      setChecked(true);
      setIsCorrect(correct);
      if (correct) setScore((sc) => sc + 1);
      else onLogError(item.id, item.audioPinyin);
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? `Listening PDF Parte 2 · ${item.kind === 'number' ? 'Numeri' : 'Triplette tonali'}`
        : `Listening PDF Part 2 · ${item.kind === 'number' ? 'Numbers' : 'Tone Triplets'}`,
      items.length,
      idx,
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
          <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] uppercase text-[var(--ink-muted)]">
            {item.kind === 'number' ? (uiLang === 'it' ? 'Numeri' : 'Numbers') : (uiLang === 'it' ? 'Toni' : 'Tones')}
          </span>
          <p className="text-sm text-[var(--ink-muted)]">{uiLang === 'it' ? item.hintIt : item.hintEn}</p>
          <AudioButton text={item.audioZh} settings={audioSettings} uiLang={uiLang} />
          {checked && (
            <div className="space-y-1 pt-1">
              <div className="text-xl font-bold">
                <TonePinyin pinyin={item.audioPinyin} colorTones={toggles.colorTones} />
              </div>
              {toggles.showHanzi && <span className="font-hanzi text-base text-[var(--ink-muted)]">{item.audioZh}</span>}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {item.options.map((opt) => {
            const chosen = selectedOption === opt.key;
            const ring = checked
              ? opt.correct
                ? 'border-[var(--status-known)] bg-[var(--status-known-bg)] ring-2 ring-[var(--status-known)]/35'
                : chosen
                ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'
                : 'border-[var(--border)] opacity-50'
              : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--accent)]';
            return (
              <button
                key={opt.key}
                type="button"
                disabled={checked}
                onClick={() => handlePick(opt.key, opt.correct)}
                className={`pressable flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-xl border p-4 cursor-pointer ${ring}`}
              >
                <span className="font-mono-ui text-xs text-[var(--ink-muted)]">{opt.key}</span>
                <span className={`${item.kind === 'number' ? 'font-mono-ui tabular-nums text-4xl' : 'text-3xl'} font-bold`}>
                  {item.kind === 'tone' ? (
                    <TonePinyin pinyin={opt.display} colorTones={toggles.colorTones && checked} />
                  ) : (
                    opt.display
                  )}
                </span>
                {checked && opt.sub && <span className="text-[11px] text-[var(--ink-muted)]">{opt.sub}</span>}
              </button>
            );
          })}
        </div>

        {checked && (
          <div className="flex items-center justify-between gap-3">
            <span className={`text-sm font-semibold ${isCorrect ? 'text-[var(--status-known)]' : 'text-[var(--status-forget)]'}`}>
              {isCorrect ? s.exercises.correct : s.exercises.wrong}
            </span>
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('listen-pdf-2', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          </div>
        )}
      </div>,
      'listen-pdf-2',
    );
  }

  // LISTENING PDF PART 3: 5 Short Dialogues (女/男) -> 5 Pictures A–E (3 sets)
  if (runner.kind === 'listen3') {
    const set = LISTENING_PDF_PART3_DIAL_5IMG[runner.setIdx];
    const exId = `listen-pdf-3-${runner.setIdx}`;
    const handleCheckAll = () => {
      let ok = 0;
      for (const it of set.items) {
        if (matchMap[it.id] === it.answerKey) ok++;
        else onLogError(it.id, it.lines.map((l) => l.pinyin).join(' / '));
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? `Listening PDF Parte 3 · ${set.titleIt}` : `Listening PDF Part 3 · ${set.titleEn}`,
      set.items.length,
      checked ? set.items.length : Object.keys(matchMap).length,
      <div className="space-y-5">
        {renderSetBar(LISTENING_PDF_PART3_DIAL_5IMG.length, runner.setIdx, 'listen-pdf-3', (i) =>
          launch({ kind: 'listen3', setIdx: i }),
        )}

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {set.pictures.map((pic) => (
            <div key={pic.key} className="rounded-xl border border-[var(--border)] bg-white p-1.5 text-center">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                <img src={pic.image} alt={pic.altEn} className="h-full w-full object-contain" />
              </div>
              <div className="mt-1 font-mono-ui text-xs font-bold text-[#141413]">{pic.key}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          {set.items.map((it, i) => {
            const val = matchMap[it.id] ?? '';
            const ok = checked && val === it.answerKey;
            const bad = checked && val !== it.answerKey;
            const isPlayingThis = playingLine === i;
            return (
              <div
                key={it.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${
                  ok
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/40'
                    : bad
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/40'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="font-mono-ui text-xs font-semibold text-[var(--ink-muted)] mt-2">{i + 1}.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayingLine(i);
                      speakDialogue(
                        it.lines.map((l) => ({ text: l.zh, gender: l.gender })),
                        audioSettings,
                        () => {},
                        () => setPlayingLine(-1),
                      );
                    }}
                    className="btn-secondary inline-flex h-9 shrink-0 items-center gap-1.5 px-3 text-xs"
                  >
                    {isPlayingThis ? <Volume2 className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlayingThis ? s.audio.playing : (uiLang === 'it' ? 'Dialogo (F/M)' : 'Dialogue (M/F)')}
                  </button>
                  {checked && (
                    <div className="min-w-0 space-y-0.5 text-xs">
                      {it.lines.map((l, lIdx) => (
                        <div key={lIdx}>
                          <span className="font-hanzi font-semibold mr-1">{l.speaker}:</span>
                          {showPy && <TonePinyin pinyin={l.pinyin} colorTones={toggles.colorTones} />}
                          {toggles.showTranslation && (
                            <span className="text-[var(--ink-muted)] ml-1.5">({uiLang === 'it' ? l.it : l.en})</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {['A', 'B', 'C', 'D', 'E'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      disabled={checked}
                      onClick={() => setMatchMap((m) => ({ ...m, [it.id]: k }))}
                      className={`h-9 w-9 rounded-lg border font-mono-ui text-xs font-semibold cursor-pointer ${
                        val === k
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                  {checked && bad && (
                    <span className="font-mono-ui text-xs font-bold text-[var(--status-known)] ml-1">→ {it.answerKey}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          {!checked ? (
            <button type="button" onClick={handleCheckAll} className="btn-primary px-6 text-sm">
              {s.exercises.check}
            </button>
          ) : (
            <button type="button" onClick={() => finishRun(exId, score, set.items.length)} className="btn-primary px-6 text-sm">
              {s.exercises.finish} →
            </button>
          )}
        </div>
      </div>,
      exId,
    );
  }

  // LISTENING PDF PART 4: Single sentence + Question -> A / B / C (incl. 不知道)
  if (runner.kind === 'listen4') {
    const items = LISTENING_PDF_PART4_SENT_Q;
    const item = items[idx];
    const playSentAndQ = () => {
      const qGender = item.speakerGender === 'female' ? 'male' : 'female';
      speakDialogue(
        [
          { text: item.sentenceZh, gender: item.speakerGender },
          { text: item.questionZh, gender: qGender },
        ],
        audioSettings,
        (lIdx) => setPlayingLine(lIdx),
        () => setPlayingLine(-1),
      );
    };
    const handlePick = (key: string, correct: boolean) => {
      if (checked) return;
      setSelectedOption(key);
      setChecked(true);
      setIsCorrect(correct);
      if (correct) setScore((sc) => sc + 1);
      else onLogError(item.id, item.questionPinyin);
    };

    return renderRunnerShell(
      uiLang === 'it'
        ? 'Listening PDF Parte 4 · Ascolta frase e domanda'
        : 'Listening PDF Part 4 · Listen to Sentence & Question',
      items.length,
      idx,
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center space-y-3">
          <p className="text-sm text-[var(--ink-muted)]">
            {uiLang === 'it'
              ? 'Ascolta la frase e la domanda. Attenzione: se l’informazione non è detta, scegli bù zhīdào!'
              : 'Listen to the sentence and question. If not stated, pick bù zhīdào (don’t know)!'}
          </p>
          <button
            type="button"
            onClick={playSentAndQ}
            className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
          >
            {playingLine >= 0 ? <Volume2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playingLine >= 0 ? s.audio.playing : (uiLang === 'it' ? 'Ascolta frase + domanda' : 'Play sentence + question')}
          </button>

          {checked && (
            <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-left">
              <div className="text-sm">
                <span className="font-mono-ui text-xs text-[var(--ink-muted)] mr-2">S:</span>
                {showPy && (
                  <span className="font-semibold">
                    <TonePinyin pinyin={item.sentencePinyin} colorTones={toggles.colorTones} />
                  </span>
                )}
                {toggles.showTranslation && (
                  <span className="text-xs text-[var(--ink-muted)] ml-2">({uiLang === 'it' ? item.sentenceIt : item.sentenceEn})</span>
                )}
              </div>
              <div className="text-sm font-bold">
                <span className="font-mono-ui text-xs text-[var(--ink-muted)] mr-2">Q:</span>
                {showPy && <TonePinyin pinyin={item.questionPinyin} colorTones={toggles.colorTones} />}
                {toggles.showTranslation && (
                  <span className="font-normal text-xs text-[var(--ink-muted)] ml-2">({uiLang === 'it' ? item.questionIt : item.questionEn})</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {item.options.map((opt) => {
            const chosen = selectedOption === opt.key;
            const cls = checked
              ? opt.correct
                ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]'
                : chosen
                ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'
                : 'opacity-55 border-[var(--border)]'
              : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]';
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handlePick(opt.key, opt.correct)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left cursor-pointer ${cls}`}
              >
                <span className="font-mono-ui text-xs text-[var(--ink-muted)]">{opt.key}</span>
                {showPy && (
                  <span className="text-lg font-bold">
                    <TonePinyin pinyin={opt.pinyin} colorTones={toggles.colorTones} />
                  </span>
                )}
                {toggles.showHanzi && <span className="font-hanzi text-sm text-[var(--ink-muted)]">{opt.zh}</span>}
                {toggles.showTranslation && (checked || opt.zh === '不知道') && (
                  <span className="text-xs text-[var(--ink-muted)]">
                    {opt.zh === '不知道' ? "(don't know / non si sa)" : `${opt.en} · ${opt.it}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {checked && (
          <div className="flex items-center justify-between gap-3">
            <span className={`text-sm font-semibold ${isCorrect ? 'text-[var(--status-known)]' : 'text-[var(--status-forget)]'}`}>
              {isCorrect ? s.exercises.correct : s.exercises.wrong}
            </span>
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= items.length) finishRun('listen-pdf-4', score, items.length);
                else {
                  setIdx((i) => i + 1);
                  resetItemState();
                }
              }}
              className="btn-primary px-6 text-sm"
            >
              {idx + 1 >= items.length ? s.exercises.finish : s.exercises.next} →
            </button>
          </div>
        )}
      </div>,
      'listen-pdf-4',
    );
  }

  // COURSE / WORKBOOK / EXAM SECTION 4 EXERCISE RUNNER
  const isExam4 = runner.kind === 'exam4';
  const ex = isExam4 ? EXAM_SEC_4_FILL_SETS[runner.setIdx] : runner.exercise;
  const item = ex.items[idx];

  // Categorize runs all items together
  if (ex.kind === 'categorize' && ex.categories) {
    const checkAll = () => {
      let ok = 0;
      for (const it of ex.items) {
        if (catSelections[it.id] === it.correctCategory) ok++;
        else onLogError(it.id, it.pinyin || it.zh || '');
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? ex.titleIt : ex.titleEn,
      ex.items.length,
      checked ? ex.items.length : Object.keys(catSelections).length,
      <div className="space-y-4">
        <p className="text-sm text-[var(--ink-muted)]">
          {uiLang === 'it' ? ex.instructionsIt : ex.instructionsEn}
        </p>
        <div className="space-y-2">
          {ex.items.map((it) => {
            const val = catSelections[it.id];
            const ok = checked && val === it.correctCategory;
            const bad = checked && val !== it.correctCategory;
            return (
              <div
                key={it.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border p-3 ${
                  ok
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/45'
                    : bad
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/45'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-baseline gap-2">
                  {showPy && (
                    <span className="text-base font-bold">
                      <TonePinyin pinyin={it.pinyin || ''} colorTones={toggles.colorTones} />
                    </span>
                  )}
                  {toggles.showHanzi && <span className="font-hanzi text-sm text-[var(--ink-muted)]">{it.zh}</span>}
                  {checked && toggles.showTranslation && <span className="text-xs text-[var(--ink-muted)]">({it.promptEn})</span>}
                </div>
                <div className="flex gap-1.5">
                  {ex.categories!.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={checked}
                      onClick={() => setCatSelections((prev) => ({ ...prev, [it.id]: cat.id }))}
                      className={`h-9 rounded-lg border px-3 text-xs font-medium cursor-pointer ${
                        val === cat.id
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {uiLang === 'it' ? cat.labelIt : cat.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-end">
          {!checked ? (
            <button type="button" onClick={checkAll} className="btn-primary px-6 text-sm">{s.exercises.check}</button>
          ) : (
            <button type="button" onClick={() => finishRun(ex.id, score, ex.items.length)} className="btn-primary px-6 text-sm">{s.exercises.finish} →</button>
          )}
        </div>
      </div>,
      ex.id,
      ex.grammarRefId,
    );
  }

  // Multi-collocation (e.g. L10 V2: verb -> multiple valid objects)
  if (ex.kind === 'multi_collocation' && ex.wordBank) {
    const isSetEqual = (picked: string[], expected: string[]) => {
      if (picked.length !== expected.length) return false;
      const exp = new Set(expected);
      return picked.every((k) => exp.has(k));
    };

    const toggleKey = (itemId: string, key: string) => {
      setCollocSelections((prev) => {
        const cur = prev[itemId] ?? [];
        const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
        return { ...prev, [itemId]: next };
      });
    };

    const checkAll = () => {
      let ok = 0;
      for (const it of ex.items) {
        const picked = collocSelections[it.id] ?? [];
        const expected = it.acceptedCollocations ?? [];
        if (isSetEqual(picked, expected)) ok++;
        else onLogError(it.id, it.pinyin || it.zh || '');
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? ex.titleIt : ex.titleEn,
      ex.items.length,
      checked ? ex.items.length : Object.keys(collocSelections).length,
      <div className="space-y-4">
        <p className="text-sm text-[var(--ink-muted)]">
          {uiLang === 'it' ? ex.instructionsIt : ex.instructionsEn}
        </p>
        <div className="space-y-3">
          {ex.items.map((it) => {
            const picked = collocSelections[it.id] ?? [];
            const expected = it.acceptedCollocations ?? [];
            const ok = checked && isSetEqual(picked, expected);
            const bad = checked && !isSetEqual(picked, expected);
            return (
              <div
                key={it.id}
                className={`rounded-xl border p-4 space-y-3 ${
                  ok
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/35'
                    : bad
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/35'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    {showPy && (
                      <span className="text-lg font-bold">
                        <TonePinyin pinyin={it.pinyin || ''} colorTones={toggles.colorTones} />
                      </span>
                    )}
                    {toggles.showHanzi && (
                      <span className="font-hanzi text-lg font-bold">{it.zh}</span>
                    )}
                    {toggles.showTranslation && (
                      <span className="text-xs text-[var(--ink-muted)]">
                        ({uiLang === 'it' ? it.promptIt : it.promptEn})
                      </span>
                    )}
                  </div>
                  <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
                    {picked.length} {uiLang === 'it' ? 'selez.' : 'selected'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ex.wordBank!.map((wb) => {
                    const isPicked = picked.includes(wb.key);
                    const isExpected = expected.includes(wb.key);
                    let cls =
                      'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--accent)]';
                    if (checked) {
                      if (isPicked && isExpected) {
                        cls =
                          'border-[var(--status-known)] bg-[var(--status-known-bg)] text-[var(--status-known)] font-bold';
                      } else if (isPicked && !isExpected) {
                        cls =
                          'border-[var(--status-forget)] bg-[var(--status-forget-bg)] text-[var(--status-forget)] line-through';
                      } else if (!isPicked && isExpected) {
                        cls =
                          'border-dashed border-[var(--status-known)] bg-[var(--surface-elevated)] text-[var(--status-known)]';
                      } else {
                        cls = 'opacity-45 border-[var(--border)] bg-[var(--surface)]';
                      }
                    } else if (isPicked) {
                      cls = 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]';
                    }
                    return (
                      <button
                        key={wb.key}
                        type="button"
                        disabled={checked}
                        onClick={() => toggleKey(it.id, wb.key)}
                        className={`pressable inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium cursor-pointer ${cls}`}
                      >
                        <span className="font-mono-ui text-[11px] opacity-75">{wb.key}.</span>
                        {showPy && <span>{wb.pinyin}</span>}
                        {toggles.showHanzi && <span className="font-hanzi">{wb.zh}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-end">
          {!checked ? (
            <button type="button" onClick={checkAll} className="btn-primary px-6 text-sm">
              {s.exercises.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => finishRun(ex.id, score, ex.items.length)}
              className="btn-primary px-6 text-sm"
            >
              {s.exercises.finish} →
            </button>
          )}
        </div>
      </div>,
      ex.id,
      ex.grammarRefId,
    );
  }

  // Matching runs all items together
  if (ex.kind === 'matching') {
    const rightOptions = ex.items.map((it) => it.right || '');
    const checkAll = () => {
      let ok = 0;
      for (const it of ex.items) {
        if (matchMap[it.id] === it.right) ok++;
        else onLogError(it.id, it.left || '');
      }
      setScore(ok);
      setChecked(true);
    };

    return renderRunnerShell(
      uiLang === 'it' ? ex.titleIt : ex.titleEn,
      ex.items.length,
      checked ? ex.items.length : Object.keys(matchMap).length,
      <div className="space-y-4">
        <p className="text-sm text-[var(--ink-muted)]">
          {uiLang === 'it' ? ex.instructionsIt : ex.instructionsEn}
        </p>
        <div className="space-y-2">
          {ex.items.map((it) => {
            const val = matchMap[it.id] ?? '';
            const ok = checked && val === it.right;
            const bad = checked && val !== it.right;
            return (
              <div
                key={it.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border p-3 ${
                  ok
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/45'
                    : bad
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/45'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <span className="text-base font-bold font-hanzi">{it.left}</span>
                <select
                  value={val}
                  disabled={checked}
                  onChange={(e) => setMatchMap((m) => ({ ...m, [it.id]: e.target.value }))}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-sm"
                >
                  <option value="">—</option>
                  {rightOptions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                {bad && <span className="text-xs font-semibold text-[var(--status-known)]">→ {it.right}</span>}
              </div>
            );
          })}
        </div>
        <div className="flex justify-end">
          {!checked ? (
            <button type="button" onClick={checkAll} className="btn-primary px-6 text-sm">{s.exercises.check}</button>
          ) : (
            <button type="button" onClick={() => finishRun(ex.id, score, ex.items.length)} className="btn-primary px-6 text-sm">{s.exercises.finish} →</button>
          )}
        </div>
      </div>,
      ex.id,
      ex.grammarRefId,
    );
  }

  // Step-by-step course/workbook mechanics
  const handleCheckStep = () => {
    if (ex.kind === 'fill_blank') {
      const ok = selectedBankKey === item.blankAnswer;
      setChecked(true);
      setIsCorrect(ok);
      if (ok) setScore((sc) => sc + 1);
      else onLogError(item.id, item.pinyin || item.zh || '');
      return;
    }
    if (ex.kind === 'word_position') {
      const ok = selectedSlot === item.correctSlot;
      setChecked(true);
      setIsCorrect(ok);
      if (ok) setScore((sc) => sc + 1);
      else onLogError(item.id, item.displayAnswerPinyin || '');
      return;
    }
    if (ex.kind === 'unscramble') {
      const ok = JSON.stringify(pickedOrder) === JSON.stringify(item.correctOrder);
      setChecked(true);
      setIsCorrect(ok);
      if (ok) setScore((sc) => sc + 1);
      else onLogError(item.id, item.displayAnswerPinyin || '');
      return;
    }
    // transform / ask_underlined / translate_pinyin
    const res = validatePinyinAnswer(pinyinAns, item.acceptedPinyin || []);
    setChecked(true);
    setIsCorrect(res.exactMatch);
    setToneMismatch(res.toneMismatch);
    setFeedbackNote(uiLang === 'it' ? (res.sandhiHintIt || item.sandhiNoteIt || '') : (res.sandhiHintEn || item.sandhiNoteEn || ''));
    if (res.exactMatch) setScore((sc) => sc + 1);
    else onLogError(item.id, item.displayAnswerPinyin || item.promptEn);
  };

  const canCheck =
    ex.kind === 'fill_blank'
      ? !!selectedBankKey
      : ex.kind === 'word_position'
      ? selectedSlot !== null
      : ex.kind === 'unscramble'
      ? pickedOrder.length === (item.tokens?.length ?? 0)
      : !!pinyinAns.trim();

  return renderRunnerShell(
    uiLang === 'it' ? ex.titleIt : ex.titleEn,
    ex.items.length,
    idx,
    <div className="space-y-5">
      {isExam4 &&
        renderSetBar(EXAM_SEC_4_FILL_SETS.length, runner.setIdx, 'exam-sec-4', (i) =>
          launch({ kind: 'exam4', setIdx: i }),
        )}
      {ex.kind === 'pinyin_from_hanzi' ? (
        <p className="text-xs text-[var(--ink-muted)]">
          {uiLang === 'it' ? ex.instructionsIt : ex.instructionsEn}
        </p>
      ) : ex.kind === 'translate_pinyin' ||
        ex.kind === 'dialogue_complete' ||
        ex.kind === 'picture_describe' ||
        toggles.showTranslation ? (
        <div className="space-y-0.5">
          <div className="text-sm font-medium">
            {uiLang === 'it' ? item.promptIt : item.promptEn}
          </div>
        </div>
      ) : (
        <p className="text-xs text-[var(--ink-muted)]">
          {uiLang === 'it' ? ex.instructionsIt : ex.instructionsEn}
        </p>
      )}

      {/* fill_blank */}
      {ex.kind === 'fill_blank' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-1.5">
            {showPy && item.pinyin && (
              <div className="text-xl font-bold">
                <TonePinyin pinyin={item.pinyin} colorTones={toggles.colorTones} />
              </div>
            )}
            {toggles.showHanzi && item.zh && (
              <div className="font-hanzi text-lg text-[var(--ink-muted)]">{item.zh}</div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ex.wordBank?.map((wb) => (
              <button
                key={wb.key}
                type="button"
                disabled={checked}
                onClick={() => setSelectedBankKey(wb.key)}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold cursor-pointer ${
                  selectedBankKey === wb.key
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]'
                }`}
              >
                <span className="font-mono-ui text-xs opacity-75">{wb.key}.</span>
                {showPy && <span>{wb.pinyin}</span>}
                {toggles.showHanzi && <span className="font-hanzi opacity-85">{wb.zh}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* word_position A/B/C */}
      {ex.kind === 'word_position' && item.sentenceParts && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[var(--ink-muted)]">{s.exercises.pickSlot}</span>
            <span className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 font-bold">
              {showPy && item.targetWordPinyin}{' '}
              {toggles.showHanzi && <span className="font-hanzi">{item.targetWord}</span>}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-lg">
            {item.sentenceParts.map((part, pIdx) => (
              <React.Fragment key={pIdx}>
                {part && (
                  <span className="font-medium">
                    {showPy && item.sentencePartsPinyin?.[pIdx] && (
                      <span className="mr-1 font-semibold">
                        <TonePinyin pinyin={item.sentencePartsPinyin[pIdx]} colorTones={toggles.colorTones} />
                      </span>
                    )}
                    {toggles.showHanzi && <span className="font-hanzi text-[var(--ink-muted)]">{part}</span>}
                  </span>
                )}
                {pIdx < 3 && (
                  <button
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedSlot(pIdx)}
                    className={`h-10 min-w-[44px] rounded-lg border px-2 font-mono-ui text-xs font-bold cursor-pointer ${
                      checked && pIdx === item.correctSlot
                        ? 'border-[var(--status-known)] bg-[var(--status-known)] text-white'
                        : selectedSlot === pIdx
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-dashed border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {['A', 'B', 'C'][pIdx]}
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* unscramble */}
      {ex.kind === 'unscramble' && item.tokens && (
        <div className="space-y-4">
          <div className="min-h-[60px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3 flex flex-wrap items-center gap-2">
            {pickedOrder.length === 0 ? (
              <span className="text-xs text-[var(--ink-muted)]">{s.exercises.unscrambleHint}</span>
            ) : (
              pickedOrder.map((tIdx) => {
                const tok = item.tokens![tIdx];
                return (
                  <button
                    key={tIdx}
                    type="button"
                    disabled={checked}
                    onClick={() => setPickedOrder((o) => o.filter((x) => x !== tIdx))}
                    className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-semibold cursor-pointer"
                  >
                    {showPy && <TonePinyin pinyin={tok.pinyin} colorTones={toggles.colorTones} />}
                    {toggles.showHanzi && <span className="font-hanzi ml-1 text-[var(--ink-muted)]">{tok.zh}</span>}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {item.tokens.map((tok, tIdx) => {
              const used = pickedOrder.includes(tIdx);
              return (
                <button
                  key={tIdx}
                  type="button"
                  disabled={checked || used}
                  onClick={() => setPickedOrder((o) => [...o, tIdx])}
                  className={`min-h-[44px] rounded-xl border px-3.5 text-sm font-semibold cursor-pointer ${
                    used
                      ? 'opacity-30 border-[var(--border)] bg-[var(--surface)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {showPy && <TonePinyin pinyin={tok.pinyin} colorTones={toggles.colorTones} />}
                  {toggles.showHanzi && <span className="font-hanzi ml-1 text-xs text-[var(--ink-muted)]">{tok.zh}</span>}
                </button>
              );
            })}
            {pickedOrder.length > 0 && !checked && (
              <button type="button" onClick={() => setPickedOrder([])} className="btn-secondary px-3 text-xs">
                {s.exercises.clearOrder}
              </button>
            )}
          </div>
        </div>
      )}

      {/* pinyin_from_hanzi */}
      {ex.kind === 'pinyin_from_hanzi' && (
        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            {item.promptMode === 'image' && item.image ? (
              <div className="w-56 aspect-[4/3] overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
                <img src={item.image} alt="" className="h-full w-full object-contain" />
              </div>
            ) : item.promptMode === 'meaning' ? (
              <div className="space-y-1">
                <div className="text-2xl font-bold">
                  {uiLang === 'it' ? item.promptIt : item.promptEn}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {uiLang === 'it' ? item.promptEn : item.promptIt}
                </div>
              </div>
            ) : (
              <div className="font-hanzi text-5xl font-bold leading-none py-2">{item.zh}</div>
            )}
            {checked && (item.zh || item.displayAnswerZh) && (
              <AudioButton
                text={item.zh || item.displayAnswerZh || ''}
                settings={audioSettings}
                uiLang={uiLang}
                compact
              />
            )}
          </div>
          <PinyinInput
            value={pinyinAns}
            onChange={setPinyinAns}
            onSubmit={!checked && canCheck ? handleCheckStep : undefined}
            disabled={checked}
          />
        </div>
      )}

      {/* dialogue_complete */}
      {ex.kind === 'dialogue_complete' && (
        <div className="space-y-4">
          {item.image && (
            <div className="mx-auto w-full max-w-[260px] aspect-[4/3] overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
              <img src={item.image} alt="" className="h-full w-full object-contain" />
            </div>
          )}
          <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            {item.dialogueTurns?.map((turn, tIdx) => (
              <div
                key={tIdx}
                className={`rounded-xl border p-3 ${
                  turn.isBlank
                    ? checked
                      ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/35'
                      : 'border-dashed border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface-elevated)]'
                }`}
              >
                <div className="font-mono-ui text-[10px] font-bold uppercase text-[var(--ink-muted)] mb-1">
                  {turn.speaker}
                  {turn.gender ? ` · ${turn.gender === 'female' ? 'F' : 'M'}` : ''}
                </div>
                {turn.isBlank && !checked ? (
                  <div className="font-mono-ui text-sm font-semibold text-[var(--accent)]">
                    ____________________
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {showPy && (
                      <div className="text-sm font-bold">
                        <TonePinyin pinyin={turn.pinyin} colorTones={toggles.colorTones} />
                      </div>
                    )}
                    <InteractiveSentence
                      zh={turn.zh}
                      pinyin={turn.pinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                    {toggles.showTranslation && (
                      <div className="text-xs text-[var(--ink-muted)]">
                        {uiLang === 'it' ? turn.it : turn.en}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {checked && item.dialogueTurns && item.dialogueTurns.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPlayingLine(0);
                speakDialogue(
                  item.dialogueTurns!.map((t) => ({
                    text: t.zh,
                    gender: t.gender ?? 'female',
                  })),
                  audioSettings,
                  () => {},
                  () => setPlayingLine(-1),
                );
              }}
              className="btn-secondary inline-flex items-center gap-2 px-4 text-xs"
            >
              {playingLine >= 0 ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {uiLang === 'it' ? 'Ascolta dialogo completo (M/F)' : 'Play full dialogue (M/F)'}
            </button>
          )}
          <PinyinInput
            value={pinyinAns}
            onChange={setPinyinAns}
            onSubmit={!checked && canCheck ? handleCheckStep : undefined}
            disabled={checked}
          />
        </div>
      )}

      {/* picture_describe */}
      {ex.kind === 'picture_describe' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {item.image && (
              <div className="w-full sm:w-56 aspect-[4/3] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
                <img src={item.image} alt="" className="h-full w-full object-contain" />
              </div>
            )}
            <div className="space-y-2 flex-1">
              {item.requiredWords && item.requiredWords.length > 0 && (
                <>
                  <div className="text-[11px] font-mono-ui uppercase text-[var(--ink-muted)]">
                    {s.exercises.requiredWords}:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.requiredWords.map((w, wIdx) => (
                      <span
                        key={wIdx}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold"
                      >
                        {showPy && (
                          <TonePinyin pinyin={w.pinyin} colorTones={toggles.colorTones} />
                        )}
                        {toggles.showHanzi && (
                          <span className="font-hanzi text-xs text-[var(--ink-muted)]">{w.zh}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          <PinyinInput
            value={pinyinAns}
            onChange={setPinyinAns}
            onSubmit={!checked && canCheck ? handleCheckStep : undefined}
            disabled={checked}
          />
        </div>
      )}

      {/* transform / ask_underlined / translate_pinyin */}
      {(ex.kind === 'transform' || ex.kind === 'ask_underlined' || ex.kind === 'translate_pinyin') && (
        <div className="space-y-4">
          {item.zh && item.pinyin && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-1.5">
              <InteractiveSentence
                zh={item.zh}
                pinyin={item.pinyin}
                toggles={toggles}
                audioSettings={audioSettings}
                uiLang={uiLang}
                underlined={item.underlined}
                size="md"
              />
              {showPy && !(item.underlined && !toggles.showHanzi) && (
                <div className="text-base font-medium">
                  <TonePinyin pinyin={item.pinyin} colorTones={toggles.colorTones} />
                </div>
              )}
            </div>
          )}
          <PinyinInput value={pinyinAns} onChange={setPinyinAns} onSubmit={!checked && canCheck ? handleCheckStep : undefined} disabled={checked} />
        </div>
      )}

      {/* Feedback */}
      {checked && (
        <div className={`rounded-xl border p-4 space-y-2 ${isCorrect ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]' : 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'}`}>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {isCorrect ? <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" /> : <XCircle className="h-4 w-4 text-[var(--status-forget)]" />}
            {isCorrect ? s.exercises.correct : toneMismatch ? s.exercises.toneMismatch : s.exercises.wrong}
          </div>
          {feedbackNote && <div className="text-xs font-medium">{feedbackNote}</div>}
          {(item.displayAnswerPinyin || item.blankAnswer) && (
            <div className="border-t border-[var(--border)] pt-2 text-sm">
              {item.blankAnswer && (
                <div className="font-semibold">
                  Answer: {item.blankAnswer} ·{' '}
                  {showPy && ex.wordBank?.find((w) => w.key === item.blankAnswer)?.pinyin}{' '}
                  {toggles.showHanzi && (
                    <span className="font-hanzi">{ex.wordBank?.find((w) => w.key === item.blankAnswer)?.zh}</span>
                  )}
                </div>
              )}
              {item.displayAnswerPinyin && (
                <div className="space-y-1">
                  {showPy && (
                    <div className="font-bold">
                      <TonePinyin pinyin={item.displayAnswerPinyin} colorTones={toggles.colorTones} />
                    </div>
                  )}
                  {item.displayAnswerZh && (
                    <InteractiveSentence
                      zh={item.displayAnswerZh}
                      pinyin={item.displayAnswerPinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end">
        {!checked ? (
          <button type="button" onClick={handleCheckStep} disabled={!canCheck} className="btn-primary px-6 text-sm">
            {s.exercises.check}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (idx + 1 >= ex.items.length) finishRun(ex.id, score, ex.items.length);
              else {
                setIdx((i) => i + 1);
                resetItemState();
              }
            }}
            className="btn-primary px-6 text-sm"
          >
            {idx + 1 >= ex.items.length ? s.exercises.finish : s.exercises.next} →
          </button>
        )}
      </div>
    </div>,
    ex.id,
    ex.grammarRefId,
  );
};
