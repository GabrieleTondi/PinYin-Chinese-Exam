import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, Play, Square, X } from 'lucide-react';
import type { AudioSettings, DisplayToggles, UiLang } from '../data/types';
import { LESSONS } from '../data/lessons';
import { SLIDE_CATALOG } from '../data/slideCatalog';
import { speakDialogue, stopAudio } from '../utils/audio';
import { getStrings } from '../i18n/strings';
import { InteractiveSentence } from './InteractiveSentence';
import { AudioButton } from './AudioButton';
import { TonePinyin } from './ToneText';

interface GrammarViewProps {
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
}

export const GrammarView: React.FC<GrammarViewProps> = ({
  toggles,
  audioSettings,
  uiLang,
}) => {
  const s = getStrings(uiLang);
  const showPy = toggles.showPinyin || !toggles.showHanzi;
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playingLine, setPlayingLine] = useState(-1);
  const [lightbox, setLightbox] = useState<{ file: string; title: string } | null>(null);

  const visibleLessons = useMemo(
    () =>
      lessonFilter === 'all'
        ? LESSONS
        : LESSONS.filter((l) => l.number === lessonFilter),
    [lessonFilter],
  );

  const visibleSlides = useMemo(
    () =>
      lessonFilter === 'all'
        ? SLIDE_CATALOG
        : SLIDE_CATALOG.filter((sl) => sl.lesson === lessonFilter),
    [lessonFilter],
  );

  const togglePlayDialogue = (dId: string, lines: Array<{ zh: string; speakerGender?: 'male' | 'female' }>) => {
    if (playingId === dId) {
      stopAudio();
      setPlayingId(null);
      setPlayingLine(-1);
      return;
    }
    setPlayingId(dId);
    speakDialogue(
      lines.map((l) => ({ text: l.zh, gender: l.speakerGender ?? 'female' })),
      audioSettings,
      (lineIdx) => setPlayingLine(lineIdx),
      () => {
        setPlayingId(null);
        setPlayingLine(-1);
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{s.grammar.title}</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-2xl">{s.grammar.sub}</p>
        </div>
        <select
          value={lessonFilter}
          onChange={(e) => setLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-sm"
        >
          <option value="all">{s.grammar.allLessons}</option>
          {LESSONS.map((l) => (
            <option key={l.id} value={l.number}>
              {l.number === 0 ? 'Slide Extra / Fonetica' : `L${l.number} — ${l.titleEn}`}
            </option>
          ))}
        </select>
      </div>

      {/* Grammar cards & dialogues per lesson */}
      <div className="space-y-6">
        {visibleLessons
          .filter((l) => l.grammar.length > 0 || l.dialogues.length > 0)
          .map((l) => (
            <section key={l.id} className="surface-card overflow-hidden">
              <div className="flex flex-wrap items-baseline gap-2.5 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
                <span className="font-mono-ui rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-xs font-semibold">
                  {l.number === 0 ? 'Slide' : `L${l.number}`}
                </span>
                <h2 className="text-lg font-bold tracking-tight">
                  {uiLang === 'it' ? l.titleIt : l.titleEn}
                </h2>
                {toggles.showPinyin && <span className="text-xs text-[var(--ink-muted)]">{l.titlePinyin}</span>}
              </div>

              <div className="p-5 space-y-5">
                {/* Grammar rules */}
                {l.grammar.map((g) => (
                  <div key={g.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-base font-bold">
                        {uiLang === 'it' ? g.titleIt : g.titleEn}
                      </h3>
                      {g.sandhiRule && (
                        <span className="font-mono-ui rounded-md bg-[var(--status-learning-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-learning)]">
                          Sandhi
                        </span>
                      )}
                    </div>

                    {g.formula && (
                      <div className="font-mono-ui w-fit max-w-full overflow-x-auto rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold">
                        {g.formula}
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-[var(--ink)]">
                      {uiLang === 'it' ? g.explanationIt : g.explanationEn}
                    </p>

                    {/* Interactive degree scale visual (from Slides 37–40) */}
                    {g.degreeScale && (
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 space-y-2">
                        <div className="font-mono-ui text-[11px] uppercase text-[var(--ink-muted)]">
                          {s.grammar.degreeTitle}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {[
                            { lvl: '0', py: 'bù máng', zh: '不忙', en: 'not busy' },
                            { lvl: '1', py: 'máng', zh: '忙', en: 'busy' },
                            { lvl: '2', py: 'hěn máng', zh: '很忙', en: 'very busy' },
                            { lvl: '3', py: 'fēicháng máng', zh: '非常忙', en: 'extremely' },
                            { lvl: 'MAX', py: 'zuì máng', zh: '最忙', en: 'the busiest' },
                          ].map((step) => (
                            <div key={step.lvl} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-center">
                              <div className="font-mono-ui text-[10px] text-[var(--ink-muted)]">{step.lvl}</div>
                              {showPy && (
                                <div className="text-xs font-bold mt-0.5">
                                  <TonePinyin pinyin={step.py} colorTones={toggles.colorTones} />
                                </div>
                              )}
                              {toggles.showHanzi && <div className="font-hanzi text-xs text-[var(--ink-muted)]">{step.zh}</div>}
                              {toggles.showTranslation && <div className="text-[11px] text-[var(--ink-muted)]">{step.en}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Grammar examples with clickable chars */}
                    <div className="space-y-2">
                      {g.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5"
                        >
                          <div className="space-y-0.5">
                            <InteractiveSentence
                              zh={ex.zh}
                              pinyin={ex.pinyin}
                              toggles={toggles}
                              audioSettings={audioSettings}
                              uiLang={uiLang}
                              size="sm"
                            />
                            {toggles.showPinyin && (
                              <div className="text-sm font-medium">
                                <TonePinyin pinyin={ex.pinyin} colorTones={toggles.colorTones} />
                              </div>
                            )}
                            {toggles.showTranslation && (
                              <div className="text-xs text-[var(--ink-muted)]">{ex.en} · {ex.it}</div>
                            )}
                          </div>
                          <AudioButton text={ex.zh} settings={audioSettings} uiLang={uiLang} compact />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Lesson Dialogues */}
                {l.dialogues.map((d) => {
                  const isPlaying = playingId === d.id;
                  return (
                    <div key={d.id} className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                          {s.grammar.dialogues} — {uiLang === 'it' ? d.titleIt : d.titleEn}
                        </h3>
                        <button
                          type="button"
                          onClick={() => togglePlayDialogue(d.id, d.lines)}
                          className="btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs"
                        >
                          {isPlaying ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3" />}
                          {isPlaying ? s.grammar.stopAudio : s.grammar.playDialogue}
                        </button>
                      </div>

                      <div className="space-y-2">
                        {d.lines.map((line, lIdx) => {
                          const highlighted = isPlaying && playingLine === lIdx;
                          return (
                            <div
                              key={lIdx}
                              className={`flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors ${
                                highlighted
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--border)] bg-[var(--surface-elevated)]'
                              }`}
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono-ui text-[11px] font-semibold text-[var(--ink-muted)]">
                                    {line.speaker}
                                  </span>
                                  {line.speakerGender && (
                                    <span className="font-mono-ui text-[10px] text-[var(--ink-muted)]">
                                      ({line.speakerGender === 'male' ? 'M' : 'F'})
                                    </span>
                                  )}
                                </div>
                                <InteractiveSentence
                                  zh={line.zh}
                                  pinyin={line.pinyin}
                                  toggles={toggles}
                                  audioSettings={audioSettings}
                                  uiLang={uiLang}
                                  size="sm"
                                />
                                {toggles.showPinyin && (
                                  <div className="text-sm font-medium">
                                    <TonePinyin pinyin={line.pinyin} colorTones={toggles.colorTones} />
                                  </div>
                                )}
                                {toggles.showTranslation && (
                                  <div className="text-xs text-[var(--ink-muted)]">{line.en} · {line.it}</div>
                                )}
                              </div>
                              <AudioButton
                                text={line.zh}
                                preferredGender={line.speakerGender}
                                settings={audioSettings}
                                uiLang={uiLang}
                                compact
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
      </div>

      {/* Reference Slides Gallery */}
      {visibleSlides.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="text-xl font-bold tracking-tight">{s.grammar.slidesTitle}</h2>
            <span className="font-mono-ui text-xs text-[var(--ink-muted)]">({visibleSlides.length})</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleSlides.map((sl) => (
              <button
                key={sl.file}
                type="button"
                onClick={() => setLightbox({ file: sl.file, title: uiLang === 'it' ? sl.titleIt : sl.titleEn })}
                className="surface-card card-interactive overflow-hidden p-2 text-left cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--surface)]">
                  <img src={sl.file} alt={sl.titleEn} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="mt-2 px-1 space-y-0.5">
                  <div className="font-mono-ui text-[10px] text-[var(--ink-muted)]">
                    {sl.lesson === 0 ? 'Fonetica / Extra' : `L${sl.lesson}`}
                  </div>
                  <div className="text-xs font-medium line-clamp-2">
                    {uiLang === 'it' ? sl.titleIt : sl.titleEn}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Slide Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-5xl rounded-2xl bg-[var(--surface-elevated)] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-3 px-2">
              <span className="text-sm font-semibold">{lightbox.title}</span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={s.data.close}
                className="rounded-lg p-1.5 hover:bg-[var(--surface)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightbox.file}
              alt={lightbox.title}
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
