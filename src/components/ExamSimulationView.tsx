import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Send,
  Shuffle,
  Square,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AudioSettings,
  DisplayToggles,
  ExamSectionId,
  ExamSimulationRecord,
  UiLang,
} from '../data/types';
import { getStrings } from '../i18n/strings';
import { speakChinese, speakDialogue, stopAudio } from '../utils/audio';
import { alignHanziToTones } from '../utils/pinyin';
import {
  createEmptyExamAnswers,
  EXAM_DURATION_SEC,
  EXAM_POOL_COUNTS,
  EXAM_SECTION_ORDER,
  generateExamSimulation,
  getSectionAnsweredCount,
  getTotalAnsweredCount,
  gradeExamSimulation,
  LISTENING_SECTIONS,
  RW_SECTIONS,
  SECTION_CN_NUM,
  type ExamAnswers,
  type ExamGradingResult,
  type GeneratedExamSimulation,
} from '../utils/examSimulation';
import { PinyinInput } from './PinyinInput';
import { InteractiveSentence } from './InteractiveSentence';
import { TonePinyin } from './ToneText';
import { FluidSheet } from './FluidSheet';

interface ExamSimulationViewProps {
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  isActive: boolean;
  history: ExamSimulationRecord[];
  onSaveSimulation: (record: ExamSimulationRecord) => void;
  onLogError: (key: string, label: string) => void;
  onModalVisibilityChange?: (open: boolean) => void;
}

type SimPhase = 'lobby' | 'running' | 'results';

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
}

function formatDate(ts: number, lang: UiLang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

/** Non-interactive underlined sentence renderer for live exam (no dictionary popover / spoilers). */
const ExamUnderlinedSentence: React.FC<{
  zh: string;
  pinyin: string;
  underlined?: string;
  toggles: DisplayToggles;
}> = ({ zh, pinyin, underlined, toggles }) => {
  const showPy = toggles.showPinyin || !toggles.showHanzi;
  const aligned = useMemo(() => alignHanziToTones(zh, pinyin), [zh, pinyin]);
  const ulStart = underlined ? zh.indexOf(underlined) : -1;
  const ulEnd = ulStart >= 0 && underlined ? ulStart + underlined.length : -1;

  return (
    <div className="space-y-1.5">
      {toggles.showHanzi && (
        <div className="font-hanzi text-xl sm:text-2xl font-medium flex flex-wrap items-baseline gap-y-1 leading-snug">
          {aligned.map((item, idx) => {
            const isUl = ulStart >= 0 && idx >= ulStart && idx < ulEnd;
            return (
              <span
                key={idx}
                className={`${toggles.colorTones && item.isHanzi ? `tone-${item.tone}` : ''} ${
                  isUl ? 'underline decoration-2 underline-offset-4 font-bold' : ''
                }`}
              >
                {item.char}
              </span>
            );
          })}
        </div>
      )}
      {showPy && (
        <div className="text-base sm:text-lg font-medium flex flex-wrap items-baseline gap-x-1 gap-y-0.5 leading-snug">
          {!toggles.showHanzi && ulStart >= 0 ? (
            aligned.map((item, idx) => {
              const isUl = ulStart >= 0 && idx >= ulStart && idx < ulEnd;
              if (!item.isHanzi) {
                return (
                  <span key={idx} className={isUl ? 'underline decoration-2 underline-offset-4' : ''}>
                    {item.char}
                  </span>
                );
              }
              return (
                <span
                  key={idx}
                  className={`${toggles.colorTones ? `tone-${item.tone}` : ''} ${
                    isUl ? 'underline decoration-2 underline-offset-4 font-bold' : ''
                  }`}
                >
                  {item.syllable || item.char}
                </span>
              );
            })
          ) : (
            <TonePinyin pinyin={pinyin} colorTones={toggles.colorTones} />
          )}
        </div>
      )}
    </div>
  );
};

export const ExamSimulationView: React.FC<ExamSimulationViewProps> = ({
  toggles,
  audioSettings,
  uiLang,
  isActive,
  history,
  onSaveSimulation,
  onLogError,
  onModalVisibilityChange,
}) => {
  const s = getStrings(uiLang);
  const es = s.examSim;
  const showPy = toggles.showPinyin || !toggles.showHanzi;

  const [phase, setPhase] = useState<SimPhase>('lobby');
  const [timedOption, setTimedOption] = useState(true);

  const [exam, setExam] = useState<GeneratedExamSimulation | null>(null);
  const [answers, setAnswers] = useState<ExamAnswers>(() => createEmptyExamAnswers());
  const [activeSection, setActiveSection] = useState<ExamSectionId>('I');
  const [activeMatchQ, setActiveMatchQ] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Timer state
  const [isTimed, setIsTimed] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);

  // Audio playback state (single source of truth across all items)
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const dialogueCancelRef = useRef<(() => void) | null>(null);

  // Results state
  const [grading, setGrading] = useState<ExamGradingResult | null>(null);
  const [reviewSection, setReviewSection] = useState<ExamSectionId>('I');
  const [wrongOnly, setWrongOnly] = useState(false);

  const stopAllAudio = () => {
    if (dialogueCancelRef.current) {
      dialogueCancelRef.current();
      dialogueCancelRef.current = null;
    } else {
      stopAudio();
    }
    setPlayingKey(null);
  };

  // Notify App.tsx when confirm modal opens/closes (for depth push-back)
  useEffect(() => {
    onModalVisibilityChange?.(confirmOpen);
  }, [confirmOpen, onModalVisibilityChange]);

  // Pause audio & timer when switching away from exam-sim tab
  useEffect(() => {
    if (!isActive) {
      stopAllAudio();
      if (phase === 'running' && isTimed) {
        setPaused(true);
      }
      setConfirmOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (dialogueCancelRef.current) {
        dialogueCancelRef.current();
        dialogueCancelRef.current = null;
      }
      stopAudio();
    };
  }, []);

  // Tick elapsed time while running, active, and not paused
  useEffect(() => {
    if (phase !== 'running' || !isActive || paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isActive, paused]);

  const startNewSimulation = () => {
    stopAllAudio();
    const nextExam = generateExamSimulation();
    setExam(nextExam);
    setAnswers(createEmptyExamAnswers());
    setActiveSection('I');
    setActiveMatchQ(null);
    setConfirmOpen(false);
    setIsTimed(timedOption);
    setElapsedSec(0);
    setPaused(false);
    setPlayCounts({});
    setGrading(null);
    setReviewSection('I');
    setWrongOnly(false);
    setPhase('running');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeSubmit = () => {
    if (!exam) return;
    stopAllAudio();
    setConfirmOpen(false);
    const result = gradeExamSimulation(exam, answers);
    setGrading(result);
    for (const w of result.wrongItems) {
      onLogError(w.key, w.label);
    }
    onSaveSimulation({
      id: exam.id,
      completedAt: Date.now(),
      durationSec: elapsedSec,
      timed: isTimed,
      totalCorrect: result.totalCorrect,
      totalQuestions: result.totalQuestions,
      listeningCorrect: result.listeningCorrect,
      listeningTotal: result.listeningTotal,
      rwCorrect: result.rwCorrect,
      rwTotal: result.rwTotal,
      sectionScores: result.sectionScores,
    });
    setReviewSection('I');
    setWrongOnly(false);
    setPhase('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitClick = () => {
    if (!exam) return;
    const answeredCount = getTotalAnsweredCount(exam, answers);
    if (answeredCount < exam.totalQuestions) {
      setConfirmOpen(true);
    } else {
      finalizeSubmit();
    }
  };

  const handlePlayWordOrSentence = (key: string, text: string) => {
    if (playingKey === key) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    setPlayCounts((c) => ({ ...c, [key]: (c[key] ?? 0) + 1 }));
    speakChinese({
      text,
      settings: audioSettings,
      onEnd: () => {
        setPlayingKey((cur) => (cur === key ? null : cur));
      },
    });
  };

  const handlePlayDialogueWithQuestion = (
    key: string,
    lines: Array<{ text: string; gender: 'male' | 'female' }>,
  ) => {
    if (playingKey === key) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    setPlayCounts((c) => ({ ...c, [key]: (c[key] ?? 0) + 1 }));
    dialogueCancelRef.current = speakDialogue(
      lines,
      audioSettings,
      () => {},
      () => {
        dialogueCancelRef.current = null;
        setPlayingKey((cur) => (cur === key ? null : cur));
      },
    );
  };

  const goSection = (sec: ExamSectionId) => {
    stopAllAudio();
    setActiveMatchQ(null);
    setActiveSection(sec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================================================
  // PHASE 1: LOBBY
  // =========================================================================
  if (phase === 'lobby') {
    const drawText = (id: ExamSectionId) => {
      const unit =
        id === 'II' || id === 'IV' || id === 'VI'
          ? uiLang === 'it'
            ? 'set'
            : 'sets'
          : 'items';
      return `${es.sections[id].drawLabel} · ${es.poolLabel}: ${EXAM_POOL_COUNTS[id]} ${unit}`;
    };

    return (
      <div className="space-y-8">
        {/* Hero Header */}
        <section className="surface-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono-ui text-[11px] font-medium">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {es.metaDate}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-ui text-[11px] text-[var(--ink-muted)]">
                  {es.metaCoverage}
                </span>
              </div>
              <h1 className="type-display text-2xl sm:text-3xl font-bold">{es.title}</h1>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{es.subtitle}</p>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-[280px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-mono-ui text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">
                {es.timerOptionLabel}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimedOption(true)}
                  className={`pressable inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    timedOption
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {es.timerOn}
                </button>
                <button
                  type="button"
                  onClick={() => setTimedOption(false)}
                  className={`pressable inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    !timedOption
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {es.timerOff}
                </button>
              </div>
              <button
                type="button"
                onClick={startNewSimulation}
                className="btn-primary inline-flex items-center justify-center gap-2 px-5 text-sm"
              >
                <Shuffle className="h-4 w-4" />
                {es.startBtn}
              </button>
            </div>
          </div>
        </section>

        {/* Official Exam Blueprint (Sections 一–八) */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Part 1: Listening (I–III) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--bg)]">
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <h2 className="type-title text-base font-bold">{es.partListening}</h2>
                <p className="text-xs text-[var(--ink-muted)]">{es.partListeningSub}</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {LISTENING_SECTIONS.map((id) => (
                <div key={id} className="surface-card p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-hanzi text-sm font-bold leading-snug">
                      {es.sections[id].titleZh}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {es.sections[id].desc}
                  </p>
                  <div className="pt-1 font-mono-ui text-[11px] text-[var(--accent)] font-medium">
                    {drawText(id)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Part 2: Reading & Writing (IV–VIII) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)]">
                <PenLine className="h-4 w-4" />
              </div>
              <div>
                <h2 className="type-title text-base font-bold">{es.partRW}</h2>
                <p className="text-xs text-[var(--ink-muted)]">{es.partRWSub}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {RW_SECTIONS.map((id) => (
                <div
                  key={id}
                  className={`surface-card p-4 space-y-1.5 ${id === 'IV' ? 'sm:col-span-2' : ''}`}
                >
                  <div className="font-hanzi text-sm font-bold leading-snug">
                    {es.sections[id].titleZh}
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {es.sections[id].desc}
                  </p>
                  <div className="pt-1 font-mono-ui text-[11px] text-[var(--accent)] font-medium">
                    {drawText(id)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* History */}
        <section className="space-y-3">
          <h2 className="type-title text-lg font-bold">{es.historyTitle}</h2>
          {history.length === 0 ? (
            <div className="surface-subtle p-6 text-center text-sm text-[var(--ink-muted)]">
              {es.historyEmpty}
            </div>
          ) : (
            <div className="surface-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] bg-[var(--surface)]/70 font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">{es.historyColDate}</th>
                      <th className="px-4 py-2.5 font-medium">{es.historyColScore}</th>
                      <th className="px-4 py-2.5 font-medium">{es.historyColListening}</th>
                      <th className="px-4 py-2.5 font-medium">{es.historyColRW}</th>
                      <th className="px-4 py-2.5 font-medium">{es.historyColTime}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {history.map((rec) => {
                      const pct =
                        rec.totalQuestions > 0
                          ? Math.round((rec.totalCorrect / rec.totalQuestions) * 100)
                          : 0;
                      const grade30 =
                        rec.totalQuestions > 0
                          ? Math.round((rec.totalCorrect / rec.totalQuestions) * 30)
                          : 0;
                      const passed = pct >= 60;
                      return (
                        <tr key={rec.id} className="hover:bg-[var(--surface)]/50">
                          <td className="px-4 py-3 font-mono-ui text-xs text-[var(--ink-muted)] whitespace-nowrap">
                            {formatDate(rec.completedAt, uiLang)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="font-mono-ui font-bold tabular-nums">
                              {rec.totalCorrect}/{rec.totalQuestions}
                            </span>
                            <span
                              className={`ml-2 rounded-md px-1.5 py-0.5 font-mono-ui text-[11px] font-semibold ${
                                passed
                                  ? 'bg-[var(--status-known-bg)] text-[var(--status-known)]'
                                  : 'bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
                              }`}
                            >
                              {pct}% · {grade30}/30
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono-ui text-xs tabular-nums whitespace-nowrap">
                            {rec.listeningCorrect}/{rec.listeningTotal}
                          </td>
                          <td className="px-4 py-3 font-mono-ui text-xs tabular-nums whitespace-nowrap">
                            {rec.rwCorrect}/{rec.rwTotal}
                          </td>
                          <td className="px-4 py-3 font-mono-ui text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                            {formatClock(rec.durationSec)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // PHASE 2: ACTIVE EXAM RUNNER (deferred grading, no spoilers)
  // =========================================================================
  if (phase === 'running' && exam) {
    const totalAnswered = getTotalAnsweredCount(exam, answers);
    const remainingSec = EXAM_DURATION_SEC - elapsedSec;
    const isTimeUp = isTimed && remainingSec <= 0;
    const secIdx = EXAM_SECTION_ORDER.indexOf(activeSection);
    const prevSec = secIdx > 0 ? EXAM_SECTION_ORDER[secIdx - 1] : null;
    const nextSec = secIdx < EXAM_SECTION_ORDER.length - 1 ? EXAM_SECTION_ORDER[secIdx + 1] : null;

    const renderPlayBtn = (
      key: string,
      label: string,
      onClick: () => void,
      compact = false,
    ) => {
      const isPlaying = playingKey === key;
      const count = playCounts[key] ?? 0;
      return (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={onClick}
            className={`pressable inline-flex items-center gap-1.5 rounded-xl border font-medium cursor-pointer transition-colors ${
              compact ? 'h-9 px-3 text-xs' : 'min-h-[42px] px-4 text-sm'
            } ${
              isPlaying
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]'
            }`}
          >
            {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? es.playing : label}</span>
          </button>
          {count > 0 && (
            <span className="font-mono-ui text-[11px] text-[var(--ink-muted)] tabular-nums">
              {count}×
            </span>
          )}
        </div>
      );
    };

    const renderSectionBody = () => {
      if (activeSection === 'I') {
        return (
          <div className="space-y-4">
            {exam.sec1.map((it, idx) => {
              const selected = answers.sec1[it.id] ?? '';
              return (
                <div key={it.id} className="surface-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono-ui flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold">
                        {idx + 1}
                      </span>
                      {renderPlayBtn(`s1-${it.id}`, es.playAudio, () =>
                        handlePlayWordOrSentence(`s1-${it.id}`, it.audioZh),
                      )}
                    </div>
                    {selected && (
                      <span className="font-mono-ui rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                        {selected}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {it.options.map((opt) => {
                      const active = selected === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              sec1: { ...prev.sec1, [it.id]: opt.key },
                            }))
                          }
                          className={`pressable flex flex-col items-center gap-2 rounded-xl border p-2.5 cursor-pointer transition-all ${
                            active
                              ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/35 bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-white hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-white">
                            <img
                              src={opt.image}
                              alt={`Option ${opt.key}`}
                              className="h-full w-full object-contain p-1"
                            />
                          </div>
                          <span
                            className={`font-mono-ui text-xs font-bold ${
                              active ? 'text-[var(--accent)]' : 'text-[#57534e]'
                            }`}
                          >
                            {opt.key}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (activeSection === 'II') {
        return (
          <div className="space-y-4">
            <div className="surface-card p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {exam.sec2.pictures.map((pic) => (
                  <div
                    key={pic.key}
                    className="rounded-xl border border-[var(--border)] bg-white p-1.5 text-center"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                      <img
                        src={pic.image}
                        alt={`Picture ${pic.key}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="mt-1 font-mono-ui text-xs font-bold text-[#141413]">
                      {pic.key}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {exam.sec2.items.map((it, idx) => {
                const val = answers.sec2[it.id] ?? '';
                return (
                  <div
                    key={it.id}
                    className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-ui flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold">
                        {idx + 1}
                      </span>
                      {renderPlayBtn(
                        `s2-${it.id}`,
                        es.playAudio,
                        () => handlePlayWordOrSentence(`s2-${it.id}`, it.audioZh),
                        true,
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {['A', 'B', 'C', 'D', 'E'].map((k) => {
                        const active = val === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                sec2: { ...prev.sec2, [it.id]: k },
                              }))
                            }
                            className={`pressable h-9 w-9 rounded-lg border font-mono-ui text-xs font-bold cursor-pointer ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {k}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      if (activeSection === 'III') {
        return (
          <div className="space-y-4">
            {exam.sec3.map((it, idx) => {
              const selected = answers.sec3[it.id] ?? '';
              const playSeq = () => {
                const seq = [
                  ...it.lines.map((l) => ({ text: l.zh, gender: l.gender })),
                  { text: it.questionZh, gender: 'female' as const },
                ];
                handlePlayDialogueWithQuestion(`s3-${it.id}`, seq);
              };
              return (
                <div key={it.id} className="surface-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono-ui flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold">
                        {idx + 1}
                      </span>
                      {renderPlayBtn(`s3-${it.id}`, es.playDialogue, playSeq)}
                    </div>
                    {selected && (
                      <span className="font-mono-ui rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                        {selected}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {it.options.map((opt) => {
                      const active = selected === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              sec3: { ...prev.sec3, [it.id]: opt.key },
                            }))
                          }
                          className={`pressable flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                              : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span className="font-mono-ui text-xs font-bold text-[var(--ink-muted)]">
                            {opt.key}
                          </span>
                          {showPy && (
                            <span className="text-base font-bold">
                              <TonePinyin pinyin={opt.pinyin} colorTones={toggles.colorTones} />
                            </span>
                          )}
                          {toggles.showHanzi && (
                            <span className="font-hanzi text-sm text-[var(--ink-muted)]">
                              {opt.zh}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (activeSection === 'IV') {
        return (
          <div className="space-y-6">
            {exam.sec4.map((group, gIdx) => (
              <div key={group.id} className="surface-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                  <div className="text-sm font-bold">
                    {gIdx === 0 ? es.group1 : es.group2}
                  </div>
                  <span className="font-mono-ui text-[11px] text-[var(--ink-muted)]">
                    {group.items.length} items
                  </span>
                </div>

                {/* Word Bank */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2">
                  <div className="font-mono-ui text-[10px] uppercase tracking-wide text-[var(--ink-muted)]">
                    {es.wordBankLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.wordBank.map((wb) => (
                      <span
                        key={wb.key}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-sm font-semibold"
                      >
                        <span className="font-mono-ui text-xs text-[var(--accent)]">{wb.key}.</span>
                        {showPy && (
                          <TonePinyin pinyin={wb.pinyin} colorTones={toggles.colorTones} />
                        )}
                        {toggles.showHanzi && (
                          <span className="font-hanzi text-[var(--ink-muted)]">{wb.zh}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Blank items */}
                <div className="space-y-2.5">
                  {group.items.map((it, iIdx) => {
                    const selected = answers.sec4[it.id] ?? '';
                    return (
                      <div
                        key={it.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/65 p-3.5 space-y-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-mono-ui mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--surface-elevated)] border border-[var(--border)] text-[11px] font-bold">
                            {iIdx + 1}
                          </span>
                          <div className="space-y-1 min-w-0">
                            {showPy && (
                              <div className="text-base font-bold leading-snug">
                                <TonePinyin pinyin={it.pinyin} colorTones={toggles.colorTones} />
                              </div>
                            )}
                            {toggles.showHanzi && (
                              <div className="font-hanzi text-base text-[var(--ink-muted)] leading-snug">
                                {it.zh}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pl-8">
                          {group.wordBank.map((wb) => {
                            const active = selected === wb.key;
                            return (
                              <button
                                key={wb.key}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    sec4: { ...prev.sec4, [it.id]: wb.key },
                                  }))
                                }
                                className={`pressable h-8 min-w-[34px] rounded-lg border px-2 font-mono-ui text-xs font-bold cursor-pointer ${
                                  active
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                    : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                {wb.key}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        );
      }

      if (activeSection === 'V') {
        return (
          <div className="space-y-4">
            {exam.sec5.map((it, idx) => {
              const selectedSlot = answers.sec5[it.id];
              return (
                <div key={it.id} className="surface-card p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-ui flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 text-sm font-bold">
                      {showPy && it.targetWordPinyin && (
                        <TonePinyin pinyin={it.targetWordPinyin} colorTones={toggles.colorTones} />
                      )}
                      {toggles.showHanzi && it.targetWord && (
                        <span className="font-hanzi">{it.targetWord}</span>
                      )}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-lg">
                    {it.sentenceParts?.map((part, pIdx) => (
                      <React.Fragment key={pIdx}>
                        {part && (
                          <span className="font-medium">
                            {showPy && it.sentencePartsPinyin?.[pIdx] && (
                              <span className="mr-1 font-semibold">
                                <TonePinyin
                                  pinyin={it.sentencePartsPinyin[pIdx]}
                                  colorTones={toggles.colorTones}
                                />
                              </span>
                            )}
                            {toggles.showHanzi && (
                              <span className="font-hanzi text-[var(--ink-muted)]">{part}</span>
                            )}
                          </span>
                        )}
                        {pIdx < 3 && (
                          <button
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                sec5: { ...prev.sec5, [it.id]: pIdx },
                              }))
                            }
                            className={`pressable h-10 min-w-[44px] rounded-lg border px-2 font-mono-ui text-xs font-bold cursor-pointer ${
                              selectedSlot === pIdx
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
              );
            })}
          </div>
        );
      }

      if (activeSection === 'VI') {
        const usedBy = new Map<string, string[]>();
        for (const q of exam.sec6.questions) {
          const ansKey = answers.sec6[q.key];
          if (ansKey) {
            const list = usedBy.get(ansKey) ?? [];
            list.push(q.key);
            usedBy.set(ansKey, list);
          }
        }

        return (
          <div className="surface-card p-4 sm:p-5 space-y-4">
            <p className="text-xs text-[var(--ink-muted)]">{es.pickMatchQuestion}</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2.5">
                {exam.sec6.questions.map((q) => {
                  const assigned = answers.sec6[q.key];
                  const isSelected = activeMatchQ === q.key;
                  return (
                    <div
                      key={q.key}
                      onClick={() => setActiveMatchQ(isSelected ? null : q.key)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveMatchQ(isSelected ? null : q.key);
                        }
                      }}
                      className={`pressable flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left cursor-pointer ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">
                          <span className="font-mono-ui mr-1.5">{q.key}.</span>
                          {showPy && (
                            <TonePinyin pinyin={q.pinyin} colorTones={toggles.colorTones} />
                          )}
                        </div>
                        {toggles.showHanzi && (
                          <div className="font-hanzi text-sm text-[var(--ink-muted)] mt-0.5">
                            {q.zh}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-mono-ui rounded-md border px-2 py-0.5 text-xs font-bold ${
                            assigned
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)]'
                          }`}
                        >
                          {assigned || '—'}
                        </span>
                        {assigned && (
                          <button
                            type="button"
                            aria-label={es.clearMatch}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAnswers((prev) => {
                                const nextSec6 = { ...prev.sec6 };
                                delete nextSec6[q.key];
                                return { ...prev, sec6: nextSec6 };
                              });
                            }}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {exam.sec6.answers.map((a) => {
                  const assignedQs = usedBy.get(a.key) ?? [];
                  return (
                    <button
                      key={a.key}
                      type="button"
                      disabled={!activeMatchQ}
                      onClick={() => {
                        if (!activeMatchQ) return;
                        setAnswers((prev) => ({
                          ...prev,
                          sec6: { ...prev.sec6, [activeMatchQ]: a.key },
                        }));
                        setActiveMatchQ(null);
                      }}
                      className={`pressable flex w-full items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                        activeMatchQ
                          ? 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 cursor-pointer'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)] opacity-75 cursor-default'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">
                          <span className="font-mono-ui mr-1.5">{a.key}.</span>
                          {showPy && (
                            <TonePinyin pinyin={a.pinyin} colorTones={toggles.colorTones} />
                          )}
                        </div>
                        {toggles.showHanzi && (
                          <div className="font-hanzi text-sm text-[var(--ink-muted)] mt-0.5">
                            {a.zh}
                          </div>
                        )}
                      </div>
                      {assignedQs.length > 0 && (
                        <span className="font-mono-ui shrink-0 rounded-md bg-[var(--surface)] border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                          ← {assignedQs.join(',')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      if (activeSection === 'VII') {
        return (
          <div className="space-y-4">
            {exam.sec7.map((it, idx) => (
              <div key={it.id} className="surface-card p-4 sm:p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="font-mono-ui mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold">
                    {idx + 1}
                  </span>
                  <ExamUnderlinedSentence
                    zh={it.zh ?? ''}
                    pinyin={it.pinyin ?? ''}
                    underlined={it.underlined}
                    toggles={toggles}
                  />
                </div>
                <PinyinInput
                  value={answers.sec7[it.id] ?? ''}
                  onChange={(val) =>
                    setAnswers((prev) => ({
                      ...prev,
                      sec7: { ...prev.sec7, [it.id]: val },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        );
      }

      // Section VIII
      return (
        <div className="space-y-4">
          {exam.sec8.map((it, idx) => (
            <div key={it.id} className="surface-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-52 aspect-[4/3] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-white p-2">
                  <span className="font-mono-ui absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-md bg-[#141413]/85 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <img
                    src={it.image}
                    alt={`Picture ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                    {es.requiredWordsLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {it.requiredWords.map((w, wIdx) => (
                      <span
                        key={wIdx}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold"
                      >
                        {showPy && (
                          <TonePinyin pinyin={w.pinyin} colorTones={toggles.colorTones} />
                        )}
                        {toggles.showHanzi && (
                          <span className="font-hanzi text-xs text-[var(--ink-muted)]">
                            {w.zh}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <PinyinInput
                value={answers.sec8[it.id] ?? ''}
                onChange={(val) =>
                  setAnswers((prev) => ({
                    ...prev,
                    sec8: { ...prev.sec8, [it.id]: val },
                  }))
                }
              />
            </div>
          ))}
        </div>
      );
    };

    return (
      <div className="space-y-5">
        {/* Sticky exam bar */}
        <div className="surface-card sticky top-[110px] z-20 p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-2.5 py-1 text-xs font-semibold text-[var(--bg)]">
                <GraduationCap className="h-3.5 w-3.5" />
                {es.answered}: <span className="font-mono-ui tabular-nums">{totalAnswered}/{exam.totalQuestions}</span>
              </span>

              {isTimed ? (
                <div className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-ui text-xs font-bold tabular-nums ${
                      isTimeUp
                        ? 'border-[var(--status-learning)] bg-[var(--status-learning-bg)] text-[var(--status-learning)]'
                        : paused
                        ? 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {isTimeUp ? '00:00' : formatClock(remainingSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="pressable inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-medium hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                    <span className="hidden sm:inline">{paused ? es.resume : es.pause}</span>
                  </button>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-ui text-xs text-[var(--ink-muted)] tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {formatClock(elapsedSec)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSubmitClick}
              className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-4 text-xs sm:text-sm"
            >
              <Send className="h-3.5 w-3.5" />
              {es.submitExam}
            </button>
          </div>

          {/* 8 section pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {EXAM_SECTION_ORDER.map((id, i) => {
              const ansCount = getSectionAnsweredCount(exam, answers, id);
              const tot = exam.sectionTotals[id];
              const complete = ansCount === tot && tot > 0;
              const isCur = activeSection === id;
              return (
                <React.Fragment key={id}>
                  {i === 3 && (
                    <span
                      aria-hidden="true"
                      className="mx-1 h-5 w-px shrink-0 bg-[var(--border-strong)]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => goSection(id)}
                    className={`pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer ${
                      isCur
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : complete
                        ? 'border-[var(--status-known)]/45 bg-[var(--status-known-bg)] text-[var(--status-known)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="font-hanzi text-sm">{SECTION_CN_NUM[id]}</span>
                    <span className="font-mono-ui text-[10px] tabular-nums opacity-90">
                      {ansCount}/{tot}
                    </span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Status banners */}
        {isTimeUp && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--status-learning)] bg-[var(--status-learning-bg)] px-4 py-2.5 text-xs font-medium text-[var(--status-learning)]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{es.timeUpBanner}</span>
          </div>
        )}
        {!isTimeUp && paused && isTimed && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-xs font-medium text-[var(--ink-muted)]">
            <span>{es.pausedBanner}</span>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="font-semibold text-[var(--accent)] cursor-pointer"
            >
              {es.resume}
            </button>
          </div>
        )}

        {/* Section header */}
        <div className="space-y-1">
          <div className="font-mono-ui text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">
            {LISTENING_SECTIONS.includes(activeSection) ? es.partListening : es.partRW}
          </div>
          <h2 className="font-hanzi text-lg sm:text-xl font-bold leading-snug">
            {es.sections[activeSection].titleZh}
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">{es.sections[activeSection].desc}</p>
          <p className="text-[11px] font-mono-ui text-[var(--ink-muted)] pt-0.5">
            {es.noTranslationHint}
          </p>
        </div>

        {/* Active section content */}
        {renderSectionBody()}

        {/* Bottom navigation */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {prevSec ? (
            <button
              type="button"
              onClick={() => goSection(prevSec)}
              className="btn-secondary inline-flex items-center gap-2 px-4 text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>
                {es.prevSection} ({SECTION_CN_NUM[prevSec]})
              </span>
            </button>
          ) : (
            <span />
          )}

          {nextSec ? (
            <button
              type="button"
              onClick={() => goSection(nextSec)}
              className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
            >
              <span>
                {es.nextSection} ({SECTION_CN_NUM[nextSec]})
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitClick}
              className="btn-primary inline-flex items-center gap-2 px-6 text-sm"
            >
              <Send className="h-4 w-4" />
              <span>{es.submitExam}</span>
            </button>
          )}
        </div>

        {/* Confirm submit sheet when unanswered items remain */}
        {confirmOpen && (
          <FluidSheet
            ariaLabel={es.confirmSubmitTitle}
            onClose={() => setConfirmOpen(false)}
            maxWidthClass="max-w-md"
          >
            <div className="px-6 pb-6 pt-3 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-[var(--status-learning)]" />
                  <h3 className="type-title text-lg font-bold">{es.confirmSubmitTitle}</h3>
                </div>
                <button
                  type="button"
                  aria-label={s.data.close}
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                {es.confirmSubmitBody}
              </p>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-mono-ui text-sm font-semibold tabular-nums">
                {es.answered}: {totalAnswered} / {exam.totalQuestions} (
                {exam.totalQuestions - totalAnswered}{' '}
                {uiLang === 'it' ? 'mancanti' : 'remaining'})
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="btn-secondary px-4 text-sm"
                >
                  {es.backToExam}
                </button>
                <button
                  type="button"
                  onClick={finalizeSubmit}
                  className="btn-primary px-4 text-sm"
                >
                  {es.confirmSubmitAnyway}
                </button>
              </div>
            </div>
          </FluidSheet>
        )}
      </div>
    );
  }

  // =========================================================================
  // PHASE 3: RESULTS & REVIEW
  // =========================================================================
  if (phase === 'results' && exam && grading) {
    const renderReplayBtn = (key: string, onClick: () => void) => {
      const isPlaying = playingKey === key;
      return (
        <button
          type="button"
          onClick={onClick}
          className={`pressable inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer ${
            isPlaying
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]'
          }`}
        >
          {isPlaying ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3" />}
          {es.playAudio}
        </button>
      );
    };

    const renderReviewSection = () => {
      if (reviewSection === 'I') {
        const list = exam.sec1.filter((it) => !wrongOnly || !grading.sec1[it.id]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            {list.map((it, i) => {
              const g = grading.sec1[it.id];
              return (
                <div
                  key={it.id}
                  className={`surface-card p-4 space-y-3 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      <span className="font-mono-ui text-xs font-semibold">#{i + 1}</span>
                      {renderReplayBtn(`rev-s1-${it.id}`, () =>
                        handlePlayWordOrSentence(`rev-s1-${it.id}`, it.audioZh),
                      )}
                    </div>
                    <div className="font-mono-ui text-xs">
                      {es.yourAnswer}: <strong>{g.userAnswer ?? es.unanswered}</strong> ·{' '}
                      {es.correctAnswer}: <strong className="text-[var(--status-known)]">{g.correctAnswer}</strong>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {showPy && (
                      <div className="text-base font-bold">
                        <TonePinyin pinyin={it.audioPinyin} colorTones={toggles.colorTones} />
                      </div>
                    )}
                    <InteractiveSentence
                      zh={it.audioZh}
                      pinyin={it.audioPinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {it.options.map((opt) => (
                      <div
                        key={opt.key}
                        className={`rounded-xl border p-2 text-center ${
                          opt.correct
                            ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/45'
                            : g.userAnswer === opt.key
                            ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/45'
                            : 'border-[var(--border)] bg-white/70 opacity-65'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-white">
                          <img src={opt.image} alt={opt.labelEn} className="h-full w-full object-contain p-1" />
                        </div>
                        <div className="mt-1 text-[11px] font-medium">
                          <span className="font-mono-ui font-bold mr-1">{opt.key}</span>
                          {uiLang === 'it' ? opt.labelIt : opt.labelEn}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'II') {
        const list = exam.sec2.items.filter((it) => !wrongOnly || !grading.sec2[it.id]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            <div className="surface-card p-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {exam.sec2.pictures.map((p) => (
                <div key={p.key} className="rounded-lg border border-[var(--border)] bg-white p-1.5 text-center">
                  <div className="aspect-[4/3] overflow-hidden rounded">
                    <img src={p.image} alt={p.altEn} className="h-full w-full object-contain" />
                  </div>
                  <div className="mt-1 text-[11px] text-[#141413]">
                    <span className="font-mono-ui font-bold mr-1">{p.key}</span>
                    {uiLang === 'it' ? p.altIt : p.altEn}
                  </div>
                </div>
              ))}
            </div>
            {list.map((it, i) => {
              const g = grading.sec2[it.id];
              return (
                <div
                  key={it.id}
                  className={`surface-card p-4 space-y-2 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      <span className="font-mono-ui text-xs font-semibold">#{i + 1}</span>
                      {renderReplayBtn(`rev-s2-${it.id}`, () =>
                        handlePlayWordOrSentence(`rev-s2-${it.id}`, it.audioZh),
                      )}
                    </div>
                    <div className="font-mono-ui text-xs">
                      {es.yourAnswer}: <strong>{g.userAnswer ?? es.unanswered}</strong> ·{' '}
                      {es.correctAnswer}: <strong className="text-[var(--status-known)]">{g.correctAnswer}</strong>
                    </div>
                  </div>
                  {showPy && (
                    <div className="text-sm font-bold">
                      <TonePinyin pinyin={it.audioPinyin} colorTones={toggles.colorTones} />
                    </div>
                  )}
                  <InteractiveSentence
                    zh={it.audioZh}
                    pinyin={it.audioPinyin}
                    toggles={toggles}
                    audioSettings={audioSettings}
                    uiLang={uiLang}
                    size="sm"
                  />
                  <div className="text-xs text-[var(--ink-muted)]">
                    {it.meaningIt} · {it.meaningEn}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'III') {
        const list = exam.sec3.filter((it) => !wrongOnly || !grading.sec3[it.id]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            {list.map((it, i) => {
              const g = grading.sec3[it.id];
              const playSeq = () =>
                handlePlayDialogueWithQuestion(`rev-s3-${it.id}`, [
                  ...it.lines.map((l) => ({ text: l.zh, gender: l.gender })),
                  { text: it.questionZh, gender: 'female' as const },
                ]);
              return (
                <div
                  key={it.id}
                  className={`surface-card p-4 space-y-3 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      <span className="font-mono-ui text-xs font-semibold">#{i + 1}</span>
                      {renderReplayBtn(`rev-s3-${it.id}`, playSeq)}
                    </div>
                    <div className="font-mono-ui text-xs">
                      {es.yourAnswer}: <strong>{g.userAnswer ?? es.unanswered}</strong> ·{' '}
                      {es.correctAnswer}: <strong className="text-[var(--status-known)]">{g.correctAnswer}</strong>
                    </div>
                  </div>
                  <div className="space-y-1.5 rounded-xl bg-[var(--surface)] p-3 text-sm">
                    {it.lines.map((l, lIdx) => (
                      <div key={lIdx} className="space-y-0.5">
                        <span className="font-mono-ui text-xs font-semibold text-[var(--ink-muted)] mr-1.5">
                          {l.speaker}:
                        </span>
                        {showPy && (
                          <span className="font-semibold">
                            <TonePinyin pinyin={l.pinyin} colorTones={toggles.colorTones} />
                          </span>
                        )}
                        <span className="ml-2 text-xs text-[var(--ink-muted)]">
                          ({uiLang === 'it' ? l.it : l.en})
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-[var(--border)] pt-1.5 font-bold">
                      Q: <TonePinyin pinyin={it.questionPinyin} colorTones={toggles.colorTones} />
                      <span className="ml-2 font-normal text-xs text-[var(--ink-muted)]">
                        ({uiLang === 'it' ? it.questionIt : it.questionEn})
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {it.options.map((opt) => (
                      <div
                        key={opt.key}
                        className={`rounded-xl border p-2.5 text-xs ${
                          opt.correct
                            ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]/45'
                            : g.userAnswer === opt.key
                            ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]/45'
                            : 'border-[var(--border)] opacity-65'
                        }`}
                      >
                        <div className="font-mono-ui font-bold">{opt.key}</div>
                        <div className="text-sm font-bold">
                          <TonePinyin pinyin={opt.pinyin} colorTones={toggles.colorTones} />
                        </div>
                        <div className="text-[var(--ink-muted)]">
                          {opt.zh} · {uiLang === 'it' ? opt.it : opt.en}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'IV') {
        const hasAny = exam.sec4.some((grp) =>
          grp.items.some((it) => !wrongOnly || !grading.sec4[it.id]?.correct),
        );
        if (!hasAny) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-4">
            {exam.sec4.map((group, gIdx) => {
              const items = group.items.filter((it) => !wrongOnly || !grading.sec4[it.id]?.correct);
              if (items.length === 0) return null;
              return (
                <div key={group.id} className="space-y-2.5">
                  <h3 className="text-sm font-bold">{gIdx === 0 ? es.group1 : es.group2}</h3>
                  {items.map((it) => {
                    const g = grading.sec4[it.id];
                    const correctWord = group.wordBank.find((w) => w.key === g.correctAnswer);
                    const userWord = g.userAnswer
                      ? group.wordBank.find((w) => w.key === g.userAnswer)
                      : undefined;
                    return (
                      <div
                        key={it.id}
                        className={`surface-card p-4 space-y-1.5 border-l-4 ${
                          g.correct
                            ? 'border-l-[var(--status-known)]'
                            : 'border-l-[var(--status-forget)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            {g.correct ? (
                              <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                            ) : (
                              <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                            )}
                            <span className="font-mono-ui">{es.yourAnswer}:</span>{' '}
                            {userWord ? `${userWord.key} (${userWord.pinyin})` : es.unanswered}
                          </span>
                          <span className="font-mono-ui text-[var(--status-known)] font-semibold">
                            {es.correctAnswer}: {correctWord?.key} ({correctWord?.pinyin}{' '}
                            {correctWord?.zh})
                          </span>
                        </div>
                        <div className="text-sm font-bold">
                          <TonePinyin pinyin={it.pinyin} colorTones={toggles.colorTones} />
                        </div>
                        {toggles.showHanzi && (
                          <div className="font-hanzi text-sm text-[var(--ink-muted)]">{it.zh}</div>
                        )}
                        <div className="text-xs text-[var(--ink-muted)]">
                          {it.promptIt} · {it.promptEn}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'V') {
        const list = exam.sec5.filter((it) => !wrongOnly || !grading.sec5[it.id]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            {list.map((it) => {
              const g = grading.sec5[it.id];
              const uaLabel =
                g.userAnswer === null ? es.unanswered : ['A', 'B', 'C'][Number(g.userAnswer)];
              const caLabel = ['A', 'B', 'C'][Number(g.correctAnswer)];
              return (
                <div
                  key={it.id}
                  className={`surface-card p-4 space-y-2 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      {es.yourAnswer}: <strong className="font-mono-ui">{uaLabel}</strong>
                    </span>
                    <span className="font-mono-ui text-[var(--status-known)] font-semibold">
                      {es.correctAnswer}: {caLabel} ({it.targetWordPinyin} {it.targetWord})
                    </span>
                  </div>
                  {it.displayAnswerPinyin && (
                    <div className="text-sm font-bold">
                      <TonePinyin pinyin={it.displayAnswerPinyin} colorTones={toggles.colorTones} />
                    </div>
                  )}
                  {it.displayAnswerZh && it.displayAnswerPinyin && (
                    <InteractiveSentence
                      zh={it.displayAnswerZh}
                      pinyin={it.displayAnswerPinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                  )}
                  <div className="text-xs text-[var(--ink-muted)]">
                    {it.promptIt} · {it.promptEn}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'VI') {
        const list = exam.sec6.questions.filter((q) => !wrongOnly || !grading.sec6[q.key]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            {list.map((q) => {
              const g = grading.sec6[q.key];
              const correctAns = exam.sec6.answers.find((a) => a.key === g.correctAnswer);
              return (
                <div
                  key={q.key}
                  className={`surface-card p-4 space-y-2 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      {es.questionLabel} {q.key} · {es.yourAnswer}:{' '}
                      <strong className="font-mono-ui">{g.userAnswer ?? es.unanswered}</strong>
                    </span>
                    <span className="font-mono-ui text-[var(--status-known)] font-semibold">
                      {es.correctAnswer}: {g.correctAnswer}
                    </span>
                  </div>
                  <div className="text-sm font-bold">
                    <TonePinyin pinyin={q.pinyin} colorTones={toggles.colorTones} />
                    <span className="ml-2 text-xs font-normal text-[var(--ink-muted)]">
                      ({uiLang === 'it' ? q.it : q.en})
                    </span>
                  </div>
                  {correctAns && (
                    <div className="rounded-lg bg-[var(--surface)] px-3 py-2 text-xs">
                      <span className="font-mono-ui font-bold mr-1.5">→ {correctAns.key}.</span>
                      <span className="font-semibold">
                        <TonePinyin pinyin={correctAns.pinyin} colorTones={toggles.colorTones} />
                      </span>
                      <span className="ml-2 text-[var(--ink-muted)]">
                        {correctAns.zh} · {uiLang === 'it' ? correctAns.it : correctAns.en}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      if (reviewSection === 'VII') {
        const list = exam.sec7.filter((it) => !wrongOnly || !grading.sec7[it.id]?.correct);
        if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
        return (
          <div className="space-y-3">
            {list.map((it) => {
              const g = grading.sec7[it.id];
              const hint =
                uiLang === 'it'
                  ? g.validation?.sandhiHintIt || it.sandhiNoteIt
                  : g.validation?.sandhiHintEn || it.sandhiNoteEn;
              return (
                <div
                  key={it.id}
                  className={`surface-card p-4 space-y-2 border-l-4 ${
                    g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {g.correct ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                    )}
                    <span>
                      {g.correct
                        ? s.exercises.correct
                        : g.toneMismatch
                        ? s.exercises.toneMismatch
                        : s.exercises.wrong}
                    </span>
                  </div>
                  {it.zh && it.pinyin && (
                    <InteractiveSentence
                      zh={it.zh}
                      pinyin={it.pinyin}
                      underlined={it.underlined}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                  )}
                  <div className="text-xs text-[var(--ink-muted)]">
                    {it.promptIt} · {it.promptEn}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg bg-[var(--surface)] px-3 py-2">
                      <div className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)]">
                        {es.yourAnswer}
                      </div>
                      <div className="font-semibold mt-0.5">{g.userAnswer || es.unanswered}</div>
                    </div>
                    <div className="rounded-lg bg-[var(--status-known-bg)]/55 px-3 py-2">
                      <div className="font-mono-ui text-[10px] uppercase text-[var(--status-known)]">
                        {es.correctAnswer}
                      </div>
                      <div className="font-bold mt-0.5">
                        <TonePinyin
                          pinyin={it.displayAnswerPinyin ?? it.acceptedPinyin?.[0] ?? ''}
                          colorTones={toggles.colorTones}
                        />
                      </div>
                    </div>
                  </div>
                  {hint && <div className="text-xs font-medium text-[var(--status-learning)]">{hint}</div>}
                </div>
              );
            })}
          </div>
        );
      }

      // Section VIII
      const list = exam.sec8.filter((it) => !wrongOnly || !grading.sec8[it.id]?.correct);
      if (list.length === 0) return <EmptyReview text={es.noWrongInFilter} />;
      return (
        <div className="space-y-3">
          {list.map((it) => {
            const g = grading.sec8[it.id];
            const hint =
              uiLang === 'it'
                ? g.validation?.sandhiHintIt || it.sandhiNoteIt
                : g.validation?.sandhiHintEn || it.sandhiNoteEn;
            return (
              <div
                key={it.id}
                className={`surface-card p-4 space-y-3 border-l-4 ${
                  g.correct ? 'border-l-[var(--status-known)]' : 'border-l-[var(--status-forget)]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="w-full sm:w-36 aspect-[4/3] shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-white p-1.5">
                    <img src={it.image} alt={it.displayAnswerEn} className="h-full w-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {g.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-known)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-forget)]" />
                      )}
                      <span>
                        {g.correct
                          ? s.exercises.correct
                          : g.toneMismatch
                          ? s.exercises.toneMismatch
                          : s.exercises.wrong}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                      <div className="rounded-lg bg-[var(--surface)] px-3 py-2">
                        <div className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)]">
                          {es.yourAnswer}
                        </div>
                        <div className="font-semibold mt-0.5">{g.userAnswer || es.unanswered}</div>
                      </div>
                      <div className="rounded-lg bg-[var(--status-known-bg)]/55 px-3 py-2">
                        <div className="font-mono-ui text-[10px] uppercase text-[var(--status-known)]">
                          {es.correctAnswer}
                        </div>
                        <div className="font-bold mt-0.5">
                          <TonePinyin pinyin={it.displayAnswerPinyin} colorTones={toggles.colorTones} />
                        </div>
                      </div>
                    </div>
                    <InteractiveSentence
                      zh={it.displayAnswerZh}
                      pinyin={it.displayAnswerPinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="sm"
                    />
                    <div className="text-xs text-[var(--ink-muted)]">
                      {it.displayAnswerIt} · {it.displayAnswerEn}
                    </div>
                    {hint && <div className="text-xs font-medium text-[var(--status-learning)]">{hint}</div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    };

    const totalWrong = grading.totalQuestions - grading.totalCorrect;

    return (
      <div className="space-y-6">
        {/* Scorecard */}
        <section className="surface-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-md px-2.5 py-0.5 font-mono-ui text-xs font-bold uppercase ${
                    grading.passed
                      ? 'bg-[var(--status-known-bg)] text-[var(--status-known)]'
                      : 'bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
                  }`}
                >
                  {grading.passed ? es.passed : es.notPassed}
                </span>
                <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
                  {es.elapsedTime}: {formatClock(elapsedSec)}
                </span>
              </div>
              <h1 className="type-display text-2xl sm:text-3xl font-bold">{es.resultsTitle}</h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={startNewSimulation}
                className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                {es.newSimBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setPhase('lobby');
                }}
                className="btn-secondary px-4 text-sm"
              >
                {es.backToOverview}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                {es.historyColScore}
              </div>
              <div className="font-mono-ui text-2xl sm:text-3xl font-bold tabular-nums mt-1">
                {grading.totalCorrect}/{grading.totalQuestions}
              </div>
              <div className="font-mono-ui text-xs text-[var(--accent)] font-semibold">
                {grading.percentage}%
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                {es.gradeEstimate}
              </div>
              <div className="font-mono-ui text-2xl sm:text-3xl font-bold tabular-nums mt-1">
                {grading.grade30}/30
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">≥ 60% = pass</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                {es.partListening}
              </div>
              <div className="font-mono-ui text-2xl sm:text-3xl font-bold tabular-nums mt-1">
                {grading.listeningCorrect}/{grading.listeningTotal}
              </div>
              <div className="font-mono-ui text-xs text-[var(--ink-muted)]">一–三</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                {es.partRW}
              </div>
              <div className="font-mono-ui text-2xl sm:text-3xl font-bold tabular-nums mt-1">
                {grading.rwCorrect}/{grading.rwTotal}
              </div>
              <div className="font-mono-ui text-xs text-[var(--ink-muted)]">四–八</div>
            </div>
          </div>
        </section>

        {/* Section filter chips + Wrong-only toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {EXAM_SECTION_ORDER.map((id) => {
              const sc = grading.sectionScores[id];
              const isCur = reviewSection === id;
              const perfect = sc.correct === sc.total;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setReviewSection(id);
                  }}
                  className={`pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer ${
                    isCur
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : perfect
                      ? 'border-[var(--status-known)]/40 bg-[var(--status-known-bg)] text-[var(--status-known)]'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="font-hanzi text-sm">{SECTION_CN_NUM[id]}</span>
                  <span className="font-mono-ui text-[10px] tabular-nums">
                    {sc.correct}/{sc.total}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shrink-0 w-fit">
            <button
              type="button"
              onClick={() => setWrongOnly(false)}
              className={`h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                !wrongOnly
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {es.filterAll}
            </button>
            <button
              type="button"
              onClick={() => setWrongOnly(true)}
              className={`h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                wrongOnly
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {es.filterWrong} ({totalWrong})
            </button>
          </div>
        </div>

        {/* Review details */}
        {renderReviewSection()}
      </div>
    );
  }

  return null;
};

const EmptyReview: React.FC<{ text: string }> = ({ text }) => (
  <div className="surface-subtle p-6 text-center text-sm text-[var(--ink-muted)]">
    <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-[var(--status-known)]" />
    {text}
  </div>
);
