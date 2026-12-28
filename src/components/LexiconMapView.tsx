import React, { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type {
  AudioSettings,
  CustomCategory,
  DisplayToggles,
  SrsRating,
  SrsRecord,
  UiLang,
  VocabItem,
} from '../data/types';
import { LESSONS } from '../data/lessons';
import { BUILTIN_CATEGORIES } from '../data/categories';
import { deriveMapStatus, isDifficult } from '../utils/srs';
import { stripTones } from '../utils/pinyin';
import { getStrings } from '../i18n/strings';
import { ToneHanzi, TonePinyin } from './ToneText';
import { WordDetailModal } from './WordDetailModal';

interface LexiconMapViewProps {
  allVocab: VocabItem[];
  srs: Record<string, SrsRecord>;
  customCategories: CustomCategory[];
  strokeOverrides: Record<string, number>;
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  onRate: (id: string, rating: SrsRating) => void;
  onSetStrokeOverride: (key: string, strokeIdx: number | null) => void;
  onModalVisibilityChange?: (open: boolean) => void;
}

type StatusFilter = 'all' | 'known' | 'learning' | 'unmarked' | 'difficult';

export const LexiconMapView: React.FC<LexiconMapViewProps> = ({
  allVocab,
  srs,
  customCategories,
  strokeOverrides,
  toggles,
  audioSettings,
  uiLang,
  onRate,
  onSetStrokeOverride,
  onModalVisibilityChange,
}) => {
  const s = getStrings(uiLang);
  const [query, setQuery] = useState('');
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<VocabItem | null>(null);

  const selectWord = (v: VocabItem | null) => {
    setSelected(v);
    onModalVisibilityChange?.(v !== null);
  };

  const stats = useMemo(() => {
    let known = 0;
    let learning = 0;
    let unmarked = 0;
    let difficult = 0;
    for (const v of allVocab) {
      const rec = srs[v.id];
      const st = deriveMapStatus(rec);
      if (st === 'known') known++;
      else if (st === 'learning') learning++;
      else unmarked++;
      if (isDifficult(rec)) difficult++;
    }
    return { known, learning, unmarked, difficult };
  }, [allVocab, srs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qPlain = stripTones(q);
    return allVocab.filter((v) => {
      if (lessonFilter !== 'all' && v.lesson !== lessonFilter) return false;
      if (catFilter !== 'all' && v.category !== catFilter) return false;
      const rec = srs[v.id];
      const st = deriveMapStatus(rec);
      if (statusFilter === 'known' && st !== 'known') return false;
      if (statusFilter === 'learning' && st !== 'learning') return false;
      if (statusFilter === 'unmarked' && st !== 'unmarked') return false;
      if (statusFilter === 'difficult' && !isDifficult(rec)) return false;
      if (!q) return true;
      return (
        v.hanzi.includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        stripTones(v.pinyin.toLowerCase()).includes(qPlain) ||
        v.meaningEn.toLowerCase().includes(q) ||
        v.meaningIt.toLowerCase().includes(q)
      );
    });
  }, [allVocab, query, lessonFilter, catFilter, statusFilter, srs]);

  // Group filtered items by lesson
  const grouped = useMemo(() => {
    const map = new Map<number, VocabItem[]>();
    for (const v of filtered) {
      const arr = map.get(v.lesson) ?? [];
      arr.push(v);
      map.set(v.lesson, arr);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const allCategories = [
    ...BUILTIN_CATEGORIES.map((c) => ({ id: c.id, label: uiLang === 'it' ? c.labelIt : c.labelEn })),
    ...customCategories.map((c) => ({ id: c.id, label: uiLang === 'it' ? c.labelIt : c.labelEn })),
  ];

  const resetAllFilters = () => {
    setQuery('');
    setLessonFilter('all');
    setCatFilter('all');
    setStatusFilter('all');
  };

  const hasFilters = query || lessonFilter !== 'all' || catFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Top heading + HSKMAP-style progress counters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="type-display text-2xl sm:text-3xl font-bold">
            {s.tabs.map}
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">{s.appSubtitle}</p>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
          {[
            { label: s.stats.known, value: stats.known, color: 'text-[var(--status-known)]' },
            { label: s.stats.learning, value: stats.learning, color: 'text-[var(--status-learning)]' },
            { label: s.stats.unmarked, value: stats.unmarked, color: 'text-[var(--ink-muted)]' },
            { label: s.stats.difficult, value: stats.difficult, color: 'text-[var(--status-forget)]' },
          ].map((stat) => (
            <div key={stat.label} className="surface-card px-3 py-2.5 text-center">
              <div className={`font-mono-ui tabular-nums text-lg sm:text-xl font-semibold leading-none ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1 truncate">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="surface-card p-3 sm:p-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={s.map.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm"
            />
          </label>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label={s.map.allCategories}
            className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          >
            <option value="all">{s.map.allCategories}</option>
            {allCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Status filter"
            className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          >
            <option value="all">{s.map.allStatus}</option>
            <option value="known">{s.map.statusKnown}</option>
            <option value="learning">{s.map.statusLearning}</option>
            <option value="unmarked">{s.map.statusUnmarked}</option>
            <option value="difficult">{s.map.statusDifficult}</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 text-xs whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {s.map.resetFilters}
            </button>
          )}
        </div>

        {/* Lesson chips (L0..L14) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLessonFilter('all')}
            className={`h-8 shrink-0 rounded-lg border px-2.5 text-xs font-medium cursor-pointer ${
              lessonFilter === 'all'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {s.map.allLessons} ({allVocab.length})
          </button>
          {LESSONS.map((l) => {
            const active = lessonFilter === l.number;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setLessonFilter(l.number)}
                className={`h-8 shrink-0 rounded-lg border px-2.5 font-mono-ui text-xs font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {l.number === 0 ? s.map.phoneticsExtra : `L${l.number}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Lesson Tile Maps */}
      {grouped.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="text-sm text-[var(--ink-muted)]">{s.map.empty}</p>
          <button type="button" onClick={resetAllFilters} className="btn-secondary px-4 text-sm">
            {s.map.resetFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map(([lessonNum, items]) => {
            const meta = LESSONS.find((l) => l.number === lessonNum);
            const lessonKnown = items.filter((i) => deriveMapStatus(srs[i.id]) === 'known').length;
            const lessonLearning = items.filter((i) => deriveMapStatus(srs[i.id]) === 'learning').length;
            const knownPct = Math.round((lessonKnown / items.length) * 100);
            const learningPct = Math.round((lessonLearning / items.length) * 100);

            return (
              <section key={lessonNum} className="surface-card overflow-hidden">
                <div className="flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono-ui rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-xs font-semibold">
                      {lessonNum === 0 ? 'Slide' : `L${lessonNum}`}
                    </span>
                    <h2 className="text-base font-semibold tracking-tight">
                      {meta ? (uiLang === 'it' ? meta.titleIt : meta.titleEn) : `Lesson ${lessonNum}`}
                    </h2>
                    {meta && toggles.showPinyin && (
                      <span className="text-xs text-[var(--ink-muted)]">{meta.titlePinyin}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-[var(--border)] flex">
                      <div style={{ width: `${knownPct}%` }} className="bg-[var(--status-known)]" />
                      <div style={{ width: `${learningPct}%` }} className="bg-[var(--status-learning)]" />
                    </div>
                    <span className="font-mono-ui text-xs text-[var(--ink-muted)]">
                      {lessonKnown}/{items.length}
                    </span>
                  </div>
                </div>

                {/* Compact word tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 p-3.5 sm:p-4">
                  {items.map((v) => {
                    const st = deriveMapStatus(srs[v.id]);
                    const diff = isDifficult(srs[v.id]);
                    const dotColor =
                      st === 'known'
                        ? 'bg-[var(--status-known)]'
                        : st === 'learning'
                        ? 'bg-[var(--status-learning)]'
                        : 'bg-[var(--border-strong)]';
                    const cardTint =
                      st === 'known'
                        ? 'border-[var(--status-known)]/35 bg-[var(--status-known-bg)]/45'
                        : st === 'learning'
                        ? 'border-[var(--status-learning)]/35 bg-[var(--status-learning-bg)]/45'
                        : 'border-[var(--border)] bg-[var(--surface-elevated)]';

                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => selectWord(v)}
                        className={`card-interactive relative flex min-h-[96px] flex-col items-start justify-between rounded-xl border p-3 text-left cursor-pointer ${cardTint}`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                          {diff && (
                            <span className="font-mono-ui text-[10px] font-semibold text-[var(--status-forget)]">!</span>
                          )}
                          {v.isCustom && (
                            <span className="font-mono-ui text-[10px] text-[var(--ink-muted)]">★</span>
                          )}
                        </div>

                        <div className="my-1 space-y-0.5 min-w-0 w-full">
                          {toggles.showPinyin && (
                            <div className="text-base sm:text-[17px] font-bold leading-snug truncate">
                              <TonePinyin pinyin={v.pinyin} colorTones={toggles.colorTones} />
                            </div>
                          )}
                          {toggles.showHanzi && (
                            <div className="text-lg font-medium leading-tight truncate">
                              <ToneHanzi hanzi={v.hanzi} pinyin={v.pinyin} colorTones={toggles.colorTones} />
                            </div>
                          )}
                        </div>

                        {toggles.showTranslation && (
                          <div className="w-full truncate text-xs text-[var(--ink-muted)]">
                            {uiLang === 'it' ? v.meaningIt : v.meaningEn}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selected && (
        <WordDetailModal
          item={selected}
          srsRecord={srs[selected.id]}
          strokeOverrides={strokeOverrides}
          toggles={toggles}
          audioSettings={audioSettings}
          uiLang={uiLang}
          onRate={onRate}
          onSetStrokeOverride={onSetStrokeOverride}
          onClose={() => selectWord(null)}
        />
      )}
    </div>
  );
};
