import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2, TrendingDown, Undo2 } from 'lucide-react';
import type {
  AudioSettings,
  CustomCategory,
  DisplayToggles,
  FlashcardDeckMode,
  FlashcardPrefs,
  SrsRating,
  SrsRecord,
  UiLang,
  VocabItem,
} from '../data/types';
import { BUILTIN_CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';
import {
  buildEbbinghausQueue,
  classifyEbbinghaus,
  formatNextReviewEta,
  isDifficult,
  isDue,
  isMasteredInMemory,
  previewIntervalLabel,
} from '../utils/srs';
import { alignHanziToTones } from '../utils/pinyin';
import { speakChinese } from '../utils/audio';
import {
  createSpringController,
  project,
  triggerSubtleHaptic,
  VelocityTracker,
  type SpringController,
} from '../utils/spring';
import { getStrings } from '../i18n/strings';
import { AudioButton } from './AudioButton';
import { HanziStrokeCard } from './HanziStrokeCard';
import { InteractiveSentence } from './InteractiveSentence';
import { ToneHanzi, TonePinyin } from './ToneText';
import { CustomCardModal } from './CustomCardModal';

interface FlashcardsViewProps {
  allVocab: VocabItem[];
  srs: Record<string, SrsRecord>;
  prefs: FlashcardPrefs;
  onPrefsChange: (patch: Partial<FlashcardPrefs>) => void;
  customCategories: CustomCategory[];
  strokeOverrides: Record<string, number>;
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  onRate: (id: string, rating: SrsRating) => void;
  onRestoreSrs: (id: string, prev: SrsRecord | undefined) => void;
  onSetStrokeOverride: (key: string, strokeIdx: number | null) => void;
  onSaveCustomCard: (card: VocabItem, newCat?: CustomCategory, newOverrides?: Record<string, number>) => void;
  onDeleteCustomCard: (id: string) => void;
  onModalVisibilityChange?: (open: boolean) => void;
}

interface UndoEntry {
  id: string;
  label: string;
  rating: SrsRating;
  prevRecord: SrsRecord | undefined;
  prevQueue: string[];
  prevCursor: number;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  allVocab,
  srs,
  prefs,
  onPrefsChange,
  customCategories,
  strokeOverrides,
  toggles,
  audioSettings,
  uiLang,
  onRate,
  onRestoreSrs,
  onSetStrokeOverride,
  onSaveCustomCard,
  onDeleteCustomCard,
  onModalVisibilityChange,
}) => {
  const s = getStrings(uiLang);
  const { deckMode, specialDeck, selectedLesson, selectedCategory, promptDir, skipMastered } = prefs;

  const [queue, setQueue] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<VocabItem | undefined>(undefined);
  const [undoEntry, setUndoEntry] = useState<UndoEntry | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const srsRef = useRef(srs);
  srsRef.current = srs;

  // Direct manipulation 1:1 horizontal swipe state (Apple Fluid Interfaces)
  const dragWrapRef = useRef<HTMLDivElement>(null);
  const hintRightRef = useRef<HTMLDivElement>(null);
  const hintLeftRef = useRef<HTMLDivElement>(null);
  const xSpringRef = useRef<SpringController | null>(null);
  const pointerDownRef = useRef(false);
  const hasCommittedDragRef = useRef(false);
  const suppressClickRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const cardStartXRef = useRef(0);
  const velRef = useRef(new VelocityTracker());
  const committingRef = useRef(false);

  const setModal = (open: boolean, card?: VocabItem) => {
    setEditingCard(card);
    setModalOpen(open);
    onModalVisibilityChange?.(open);
  };

  const applyCardTransform = (x: number) => {
    if (dragWrapRef.current) {
      const rot = Math.max(-8.5, Math.min(8.5, x / 28));
      dragWrapRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) rotate(${rot.toFixed(2)}deg)`;
    }
    if (hintRightRef.current) {
      const p = Math.max(0, Math.min(1, x / 110));
      hintRightRef.current.style.opacity = String(p);
      hintRightRef.current.style.transform = `scale(${(0.9 + p * 0.1).toFixed(3)})`;
    }
    if (hintLeftRef.current) {
      const p = Math.max(0, Math.min(1, -x / 110));
      hintLeftRef.current.style.opacity = String(p);
      hintLeftRef.current.style.transform = `scale(${(0.9 + p * 0.1).toFixed(3)})`;
    }
  };

  useEffect(() => {
    const ctrl = createSpringController(0, applyCardTransform);
    xSpringRef.current = ctrl;
    return () => {
      ctrl.stop();
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const scopeItems = useMemo(() => {
    if (deckMode === 'ebbinghaus') return allVocab;
    if (deckMode === 'lesson') return allVocab.filter((v) => v.lesson === selectedLesson);
    if (deckMode === 'category') {
      return selectedCategory === 'all'
        ? allVocab
        : allVocab.filter((v) => v.category === selectedCategory);
    }
    if (specialDeck === 'due') return allVocab;
    if (specialDeck === 'difficult') return allVocab.filter((v) => isDifficult(srs[v.id]));
    return allVocab.filter((v) => v.isCustom);
  }, [allVocab, deckMode, selectedLesson, selectedCategory, specialDeck, srs]);

  const effectiveSkipMastered = deckMode === 'special' && specialDeck === 'due' ? true : skipMastered;

  const queueMeta = useMemo(
    () => buildEbbinghausQueue(scopeItems, srs, { skipMastered: effectiveSkipMastered }),
    [scopeItems, srs, effectiveSkipMastered],
  );

  const rebuildQueue = () => {
    const built = buildEbbinghausQueue(scopeItems, srsRef.current, { skipMastered: effectiveSkipMastered });
    setQueue(built.queueIds);
    setCursor(0);
    setFlipped(false);
    xSpringRef.current?.setImmediate(0);
  };

  // Rebuild queue only when deck selection, filter, skipMastered, or custom card count changes
  // (NOT on every individual card rating, so cursor advances smoothly and Undo stays valid).
  useEffect(() => {
    rebuildQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckMode, selectedLesson, selectedCategory, specialDeck, effectiveSkipMastered, allVocab.length]);

  const currentItem = useMemo(() => {
    const id = queue[cursor];
    return id ? allVocab.find((v) => v.id === id) : undefined;
  }, [queue, cursor, allVocab]);

  const pushUndo = (entry: UndoEntry) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoEntry(entry);
    undoTimerRef.current = window.setTimeout(() => {
      setUndoEntry(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleUndo = () => {
    if (!undoEntry) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    onRestoreSrs(undoEntry.id, undoEntry.prevRecord);
    setQueue(undoEntry.prevQueue);
    setCursor(undoEntry.prevCursor);
    setFlipped(true);
    setUndoEntry(null);
    committingRef.current = false;
    xSpringRef.current?.setImmediate(0);
    triggerSubtleHaptic(6);
  };

  const handleRate = (rating: SrsRating) => {
    if (!currentItem) return;
    pushUndo({
      id: currentItem.id,
      label: currentItem.pinyin,
      rating,
      prevRecord: srs[currentItem.id],
      prevQueue: queue,
      prevCursor: cursor,
    });
    onRate(currentItem.id, rating);
    triggerSubtleHaptic(rating === 'forget' ? 12 : 7);
    setFlipped(false);
    if (rating === 'forget' && cursor < queue.length - 1) {
      setQueue((prev) => [...prev, currentItem.id]);
    }
    window.setTimeout(() => {
      setCursor((c) => c + 1);
      committingRef.current = false;
      xSpringRef.current?.setImmediate(0);
    }, 110);
  };

  // Pointer Events 1:1 Swipe Gesture on the card stage
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Never hijack taps on child buttons, audio controls, or clickable Hanzi characters
    if (target.closest('button, a, input, select, textarea, [role="dialog"]')) return;
    if (!currentItem) return;

    committingRef.current = false;
    pointerDownRef.current = true;
    hasCommittedDragRef.current = false;
    suppressClickRef.current = false;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    cardStartXRef.current = xSpringRef.current?.getValue() ?? 0;
    xSpringRef.current?.stop();
    velRef.current.reset(e.clientX, e.clientY);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (!hasCommittedDragRef.current) {
      // 10px hysteresis + horizontal intent check so vertical scroll & taps stay clean
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        pointerDownRef.current = false;
        return;
      }
      hasCommittedDragRef.current = true;
      suppressClickRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    velRef.current.add(e.clientX, e.clientY);
    xSpringRef.current?.setImmediate(cardStartXRef.current + dx);
  };

  const handleCardPointerUp = () => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    if (!hasCommittedDragRef.current) return;

    const currentX = xSpringRef.current?.getValue() ?? 0;
    const { vx } = velRef.current.getVelocity();
    const projectedX = currentX + project(vx, 0.992);

    if (projectedX > 150 && currentItem) {
      committingRef.current = true;
      xSpringRef.current?.animateTo(window.innerWidth * 0.8, {
        dampingRatio: 1.0,
        response: 0.28,
        velocity: Math.max(vx, 500),
        onRest: () => handleRate('recalled'),
      });
    } else if (projectedX < -150 && currentItem) {
      committingRef.current = true;
      xSpringRef.current?.animateTo(-window.innerWidth * 0.8, {
        dampingRatio: 1.0,
        response: 0.28,
        velocity: Math.min(vx, -500),
        onRest: () => handleRate('forget'),
      });
    } else {
      // Elastic settle only when release carried momentum
      xSpringRef.current?.animateTo(0, {
        dampingRatio: Math.abs(vx) > 120 ? 0.82 : 1.0,
        response: 0.36,
        velocity: vx,
      });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key.toLowerCase() === 'z' && undoEntry) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (!currentItem) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 'r') {
        speakChinese({ text: currentItem.hanzi || currentItem.pinyin, settings: audioSettings });
      } else if (flipped) {
        if (e.key === '1') handleRate('forget');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('recalled');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentItem, flipped, modalOpen, audioSettings, undoEntry]);

  const allCategories = [
    { id: 'all', label: s.flashcards.allCards },
    ...BUILTIN_CATEGORIES.map((c) => ({ id: c.id, label: uiLang === 'it' ? c.labelIt : c.labelEn })),
    ...customCategories.map((c) => ({ id: c.id, label: uiLang === 'it' ? c.labelIt : c.labelEn })),
  ];

  const alignedChars = currentItem ? alignHanziToTones(currentItem.hanzi, currentItem.pinyin).filter((x) => x.isHanzi) : [];
  const isDone = queue.length > 0 && cursor >= queue.length;

  const dueCount = allVocab.filter((v) => isDue(srs[v.id])).length;
  const diffCount = allVocab.filter((v) => isDifficult(srs[v.id])).length;
  const customCount = allVocab.filter((v) => v.isCustom).length;

  const currentEbbinghaus = useMemo(() => {
    if (!currentItem) return null;
    const rec = srs[currentItem.id];
    const info = classifyEbbinghaus(rec);
    const pct = info.retention !== null ? Math.round(info.retention * 100) : null;
    return { rec, info, pct };
  }, [currentItem, srs]);

  const ratingLabels: Record<SrsRating, string> = {
    forget: s.srs.forget,
    hard: s.srs.hard,
    recalled: s.srs.recalled,
    easy: s.srs.easy,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-display text-2xl sm:text-3xl font-bold">{s.tabs.flashcards}</h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1 font-mono-ui">
            {s.flashcards.shortcuts} · {uiLang === 'it' ? 'Z annulla · Swipe ↔ valuta' : 'Z undo · Swipe ↔ rate'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPrefsChange({ promptDir: promptDir === 'zh_to_en' ? 'en_to_zh' : 'zh_to_en' })}
            className="btn-secondary px-3 text-xs whitespace-nowrap"
          >
            {promptDir === 'zh_to_en' ? s.flashcards.promptChinese : s.flashcards.promptMeaning}
          </button>
          <button
            type="button"
            onClick={() => setModal(true)}
            className="btn-primary inline-flex items-center gap-1.5 px-3.5 text-sm whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {s.flashcards.newCard}
          </button>
        </div>
      </div>

      {/* Deck selector card */}
      <div className="surface-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {([
              ['ebbinghaus', `${s.flashcards.deckEbbinghaus} (${dueCount})`],
              ['category', s.flashcards.deckByCategory],
              ['lesson', s.flashcards.deckByLesson],
              ['special', s.flashcards.deckSpecial],
            ] as [FlashcardDeckMode, string][]).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onPrefsChange({ deckMode: mode })}
                className={`pressable h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                  deckMode === mode
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {mode === 'ebbinghaus' && <TrendingDown className="h-3.5 w-3.5" />}
                {label}
              </button>
            ))}
          </div>

          {/* Toggle skip already-done (solid in Ebbinghaus memory) */}
          <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)] select-none cursor-pointer">
            <input
              type="checkbox"
              checked={effectiveSkipMastered}
              disabled={deckMode === 'special' && specialDeck === 'due'}
              onChange={(e) => onPrefsChange({ skipMastered: e.target.checked })}
              className="h-3.5 w-3.5 accent-[var(--accent)] cursor-pointer disabled:opacity-50"
            />
            <span className="font-medium">{s.flashcards.skipDone}</span>
          </label>
        </div>

        {/* Compact Ebbinghaus memory status pills */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-learning)]/30 bg-[var(--status-learning-bg)] px-2.5 py-1 text-[var(--status-learning)]">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {s.flashcards.ebbinghausUrgent}: <strong className="font-mono-ui tabular-nums">{queueMeta.urgentCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--ink-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {s.flashcards.ebbinghausNew}: <strong className="font-mono-ui tabular-nums text-[var(--ink)]">{queueMeta.newCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-known)]/30 bg-[var(--status-known-bg)] px-2.5 py-1 text-[var(--status-known)]">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {s.flashcards.ebbinghausSolid}: <strong className="font-mono-ui tabular-nums">{queueMeta.solidCount}</strong>
          </span>
        </div>

        {deckMode === 'special' && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'due' as const, label: `${s.flashcards.dueToday} (${dueCount})` },
              { id: 'difficult' as const, label: `${s.flashcards.difficultOnly} (${diffCount})` },
              { id: 'custom' as const, label: `${s.flashcards.customOnly} (${customCount})` },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onPrefsChange({ specialDeck: d.id })}
                className={`pressable h-9 rounded-lg border px-3 text-xs font-medium cursor-pointer ${
                  specialDeck === d.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink-muted)]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {deckMode === 'lesson' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {LESSONS.map((l) => {
              const itemsInLesson = allVocab.filter((v) => v.lesson === l.number);
              const doneInLesson = itemsInLesson.filter((v) => isMasteredInMemory(srs[v.id])).length;
              const allDone = itemsInLesson.length > 0 && doneInLesson === itemsInLesson.length;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onPrefsChange({ selectedLesson: l.number })}
                  className={`pressable h-9 shrink-0 rounded-lg border px-2.5 font-mono-ui text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
                    selectedLesson === l.number
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {allDone && <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-known)]" />}
                  <span>{l.number === 0 ? 'Slide' : `L${l.number}`}</span>
                  <span className="tabular-nums opacity-75 text-[10px]">
                    {doneInLesson}/{itemsInLesson.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {deckMode === 'category' && (
          <div className="flex flex-wrap gap-1.5">
            {allCategories.map((c) => {
              const itemsInCat = c.id === 'all' ? allVocab : allVocab.filter((v) => v.category === c.id);
              const doneInCat = itemsInCat.filter((v) => isMasteredInMemory(srs[v.id])).length;
              const allDone = itemsInCat.length > 0 && doneInCat === itemsInCat.length;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onPrefsChange({ selectedCategory: c.id })}
                  className={`pressable h-9 rounded-lg border px-3 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
                    selectedCategory === c.id
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {allDone && <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-known)]" />}
                  <span>{c.label}</span>
                  <span className="font-mono-ui tabular-nums opacity-75">
                    ({doneInCat}/{itemsInCat.length})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Study Stage */}
      {queue.length === 0 ? (
        queueMeta.solidCount > 0 ? (
          <div className="surface-card mx-auto max-w-xl p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-known-bg)] text-[var(--status-known)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="type-title text-2xl font-bold">{s.flashcards.allCaughtUpTitle}</h2>
              <p className="text-sm text-[var(--ink-muted)]">
                <strong className="font-mono-ui tabular-nums text-[var(--ink)]">
                  {queueMeta.solidCount} / {scopeItems.length}
                </strong>{' '}
                {s.flashcards.ebbinghausSolid.toLowerCase()}.
                {queueMeta.nextDueAt && (
                  <>
                    {' '}
                    {s.flashcards.nextReviewLabel}:{' '}
                    <strong className="text-[var(--ink)]">
                      {formatNextReviewEta(queueMeta.nextDueAt, Date.now(), uiLang)}
                    </strong>
                    .
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (deckMode === 'special' && specialDeck === 'due') {
                    onPrefsChange({ deckMode: 'ebbinghaus', skipMastered: false });
                  } else {
                    onPrefsChange({ skipMastered: false });
                  }
                }}
                className="btn-secondary inline-flex items-center gap-1.5 px-4 text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                {s.flashcards.reviewAhead}
              </button>
              {deckMode !== 'ebbinghaus' && (
                <button
                  type="button"
                  onClick={() => onPrefsChange({ deckMode: 'ebbinghaus', skipMastered: true })}
                  className="btn-primary inline-flex items-center gap-1.5 px-4 text-sm"
                >
                  <TrendingDown className="h-4 w-4" />
                  {s.flashcards.goToEbbinghaus}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-3">
            <p className="text-sm text-[var(--ink-muted)]">{s.flashcards.emptyDeck}</p>
            {deckMode === 'special' && specialDeck === 'custom' && (
              <button
                type="button"
                onClick={() => setModal(true)}
                className="btn-primary inline-flex items-center gap-1.5 px-4 text-sm"
              >
                <Plus className="h-4 w-4" />
                {s.flashcards.newCard}
              </button>
            )}
          </div>
        )
      ) : isDone ? (
        <div className="surface-card mx-auto max-w-xl p-10 text-center space-y-4">
          <h2 className="type-title text-2xl font-bold">{s.flashcards.sessionDoneTitle}</h2>
          <p className="text-sm text-[var(--ink-muted)]">{s.flashcards.sessionDoneDesc}</p>
          <button
            type="button"
            onClick={rebuildQueue}
            className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            {uiLang === 'it' ? 'Aggiorna coda Ebbinghaus' : 'Refresh Ebbinghaus queue'}
          </button>
        </div>
      ) : currentItem ? (
        <div className="mx-auto max-w-2xl space-y-4">
          {/* Progress */}
          <div className="flex items-center justify-between gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
              <div
                style={{ width: `${Math.round((cursor / queue.length) * 100)}%` }}
                className="h-full bg-[var(--accent)] transition-all duration-200"
              />
            </div>
            <span className="font-mono-ui tabular-nums text-xs text-[var(--ink-muted)]">
              {cursor + 1} / {queue.length}
            </span>
          </div>

          {/* Direct-Manipulation Swipe Wrapper */}
          <div className="relative overflow-hidden py-1 -my-1">
            {/* Progressive Gesture Direction Hints (§8) */}
            <div
              ref={hintLeftRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute left-3 top-4 z-20 rounded-full border border-[var(--status-forget)]/40 bg-[var(--status-forget-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-forget)]"
            >
              ← {s.srs.forget}
            </div>
            <div
              ref={hintRightRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute right-3 top-4 z-20 rounded-full border border-[var(--status-known)]/40 bg-[var(--status-known-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-known)]"
            >
              {s.srs.recalled} →
            </div>

            <div
              ref={dragWrapRef}
              onPointerDown={handleCardPointerDown}
              onPointerMove={handleCardPointerMove}
              onPointerUp={handleCardPointerUp}
              onPointerCancel={handleCardPointerUp}
              className="touch-pan-y select-none"
            >
              <div className="flip-stage">
                <div
                  className={`flip-inner ${flipped ? 'is-flipped' : ''}`}
                  onClick={() => {
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false;
                      return;
                    }
                    setFlipped((f) => !f);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setFlipped((f) => !f);
                  }}
                  aria-label={s.flashcards.tapToFlip}
                >
                  {/* FRONT */}
                  <div className="flip-face surface-card flex min-h-[300px] flex-col justify-between p-6 sm:p-8 cursor-grab active:cursor-grabbing">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--ink-muted)]">
                          {currentItem.lesson === 0 ? 'Slide' : `L${currentItem.lesson}`}
                          {currentItem.isCustom ? ' · ★' : ''}
                        </span>
                        {currentEbbinghaus && (() => {
                          const { rec, info, pct } = currentEbbinghaus;
                          if (info.bucket === 'new') {
                            return (
                              <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                                {uiLang === 'it' ? 'Nuova' : 'New'}
                              </span>
                            );
                          }
                          if (info.bucket === 'urgent') {
                            if (rec?.lastRating === 'forget') {
                              return (
                                <span className="rounded-md border border-[var(--status-forget)]/35 bg-[var(--status-forget-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-forget)]">
                                  {uiLang === 'it' ? 'Dimenticata · Riprendi' : 'Forgotten · Retry'}
                                </span>
                              );
                            }
                            return (
                              <span className="rounded-md border border-[var(--status-learning)]/35 bg-[var(--status-learning-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-learning)] font-mono-ui tabular-nums">
                                {uiLang === 'it'
                                  ? `Memoria ${pct ?? 0}% · Ripassa ora`
                                  : `Memory ${pct ?? 0}% · Review now`}
                              </span>
                            );
                          }
                          return (
                            <span className="rounded-md border border-[var(--status-known)]/35 bg-[var(--status-known-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-known)] font-mono-ui tabular-nums">
                              {uiLang === 'it'
                                ? `Memoria ${pct ?? 100}% · ${formatNextReviewEta(rec!.dueAt, Date.now(), uiLang)}`
                                : `Memory ${pct ?? 100}% · ${formatNextReviewEta(rec!.dueAt, Date.now(), uiLang)}`}
                            </span>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <AudioButton text={currentItem.hanzi || currentItem.pinyin} settings={audioSettings} uiLang={uiLang} compact />
                        {currentItem.isCustom && (
                          <>
                            <button
                              type="button"
                              onClick={() => setModal(true, currentItem)}
                              aria-label={s.flashcards.editCard}
                              className="pressable rounded-lg border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCustomCard(currentItem.id);
                                setQueue((q) => q.filter((id) => id !== currentItem.id));
                                setFlipped(false);
                              }}
                              aria-label={s.flashcards.deleteCard}
                              className="pressable rounded-lg border border-[var(--border)] p-2 text-[var(--status-forget)] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="my-6 flex flex-col items-center justify-center text-center gap-3">
                      {promptDir === 'zh_to_en' ? (
                        <>
                          {toggles.showPinyin && (
                            <div className="type-display text-4xl sm:text-5xl font-bold">
                              <TonePinyin pinyin={currentItem.pinyin} colorTones={toggles.colorTones} />
                            </div>
                          )}
                          {toggles.showHanzi && (
                            <div className="text-3xl sm:text-4xl font-medium">
                              <ToneHanzi hanzi={currentItem.hanzi} pinyin={currentItem.pinyin} colorTones={toggles.colorTones} />
                            </div>
                          )}
                          {!toggles.showPinyin && !toggles.showHanzi && (
                            <div className="text-lg text-[var(--ink-muted)]">{s.audio.listen}</div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="type-display text-3xl sm:text-4xl font-bold">{currentItem.meaningEn}</div>
                          <div className="text-base text-[var(--ink-muted)]">{currentItem.meaningIt}</div>
                        </>
                      )}
                    </div>

                    <div className="text-center text-xs text-[var(--ink-muted)]">{s.flashcards.tapToFlip}</div>
                  </div>

                  {/* BACK */}
                  <div
                    className="flip-face flip-back surface-card flex min-h-[300px] flex-col justify-between p-5 sm:p-7 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="type-title text-3xl font-bold">
                          <TonePinyin pinyin={currentItem.pinyin} colorTones={toggles.colorTones} />
                        </div>
                        <div className="text-lg font-semibold">{currentItem.meaningEn}</div>
                        <div className="text-sm text-[var(--ink-muted)]">{currentItem.meaningIt}</div>
                      </div>
                      <AudioButton text={currentItem.hanzi || currentItem.pinyin} settings={audioSettings} uiLang={uiLang} />
                    </div>

                    {alignedChars.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {alignedChars.map((ch, idx) => {
                          const key = `${ch.char}:${ch.tone}`;
                          return (
                            <HanziStrokeCard
                              key={`${ch.char}-${idx}`}
                              char={ch.char}
                              syllable={ch.syllable}
                              tone={ch.tone}
                              overrideIndex={strokeOverrides[key]}
                              onSelectStroke={(sIdx) => onSetStrokeOverride(key, sIdx)}
                              onResetStroke={() => onSetStrokeOverride(key, null)}
                              uiLang={uiLang}
                              size={82}
                            />
                          );
                        })}
                      </div>
                    )}

                    {(currentItem.sandhiNoteIt || currentItem.mnemonicHintIt) && (
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]">
                        {uiLang === 'it'
                          ? currentItem.sandhiNoteIt || currentItem.mnemonicHintIt
                          : currentItem.sandhiNoteEn || currentItem.mnemonicHintEn}
                      </div>
                    )}

                    {currentItem.examples && currentItem.examples[0] && (
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                        <InteractiveSentence
                          zh={currentItem.examples[0].zh}
                          pinyin={currentItem.examples[0].pinyin}
                          toggles={toggles}
                          audioSettings={audioSettings}
                          uiLang={uiLang}
                          size="sm"
                        />
                        {toggles.showPinyin && (
                          <div className="text-sm font-medium">
                            <TonePinyin pinyin={currentItem.examples[0].pinyin} colorTones={toggles.colorTones} />
                          </div>
                        )}
                        {toggles.showTranslation && (
                          <div className="text-xs text-[var(--ink-muted)]">
                            {currentItem.examples[0].en} · {currentItem.examples[0].it}
                          </div>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setFlipped(false)}
                      className="pressable self-center text-xs text-[var(--ink-muted)] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {s.flashcards.tapToFlip}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 SRS buttons */}
          {!flipped ? (
            <button type="button" onClick={() => setFlipped(true)} className="btn-primary w-full text-sm">
              {s.flashcards.showAnswer}
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { key: 'forget' as const, label: s.srs.forget, hotkey: '1', cls: 'bg-[var(--status-forget-bg)] text-[var(--status-forget)] border-[var(--status-forget)]/35' },
                { key: 'hard' as const, label: s.srs.hard, hotkey: '2', cls: 'bg-[var(--status-learning-bg)] text-[var(--status-learning)] border-[var(--status-learning)]/35' },
                { key: 'recalled' as const, label: s.srs.recalled, hotkey: '3', cls: 'bg-[var(--status-known-bg)] text-[var(--status-known)] border-[var(--status-known)]/35' },
                { key: 'easy' as const, label: s.srs.easy, hotkey: '4', cls: 'bg-[var(--status-easy-bg)] text-[var(--status-easy)] border-[var(--status-easy)]/35' },
              ]).map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => handleRate(r.key)}
                  className={`pressable flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center cursor-pointer ${r.cls}`}
                >
                  <span className="text-xs font-semibold">
                    {r.label} <span className="font-mono-ui opacity-70">[{r.hotkey}]</span>
                  </span>
                  <span className="font-mono-ui tabular-nums text-[10px] opacity-85">
                    {previewIntervalLabel(srs[currentItem.id], r.key, uiLang)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Floating Apple-style Undo Toast (§16.2 Agency & Forgiveness) */}
      {undoEntry && typeof document !== 'undefined' && createPortal(
        <div
          role="status"
          aria-live="polite"
          className="glass-popover toast-rise fixed bottom-5 left-1/2 z-50 flex items-center gap-3 rounded-full px-4 py-2.5 text-xs font-medium whitespace-nowrap"
        >
          <span>
            <strong className="font-semibold">{undoEntry.label}</strong> → {ratingLabels[undoEntry.rating]}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="pressable inline-flex items-center gap-1 rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-semibold text-[var(--bg)] cursor-pointer"
          >
            <Undo2 className="h-3 w-3" />
            {uiLang === 'it' ? 'Annulla [Z]' : 'Undo [Z]'}
          </button>
        </div>,
        document.body,
      )}

      {modalOpen && (
        <CustomCardModal
          initialCard={editingCard}
          customCategories={customCategories}
          strokeOverrides={strokeOverrides}
          uiLang={uiLang}
          onSave={onSaveCustomCard}
          onClose={() => setModal(false)}
        />
      )}
    </div>
  );
};
