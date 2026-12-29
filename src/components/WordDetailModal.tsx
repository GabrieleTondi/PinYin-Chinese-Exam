import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { AudioSettings, DisplayToggles, SrsRating, SrsRecord, UiLang, VocabItem } from '../data/types';
import { CATEGORY_MAP } from '../data/categories';
import { alignHanziToTones } from '../utils/pinyin';
import { previewIntervalLabel } from '../utils/srs';
import { speakChinese } from '../utils/audio';
import { getStrings } from '../i18n/strings';
import { HanziStrokeCard } from './HanziStrokeCard';
import { InteractiveSentence } from './InteractiveSentence';
import { AudioButton } from './AudioButton';
import { TonePinyin } from './ToneText';
import { FluidSheet } from './FluidSheet';

interface WordDetailModalProps {
  item: VocabItem;
  srsRecord?: SrsRecord;
  strokeOverrides: Record<string, number>;
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  onRate: (id: string, rating: SrsRating) => void;
  onSetStrokeOverride: (key: string, strokeIdx: number | null) => void;
  onClose: () => void;
}

export const WordDetailModal: React.FC<WordDetailModalProps> = ({
  item,
  srsRecord,
  strokeOverrides,
  toggles,
  audioSettings,
  uiLang,
  onRate,
  onSetStrokeOverride,
  onClose,
}) => {
  const s = getStrings(uiLang);
  const aligned = alignHanziToTones(item.hanzi, item.pinyin).filter((x) => x.isHanzi);
  const catMeta = CATEGORY_MAP[item.category];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key.toLowerCase() === 'r') speakChinese({ text: item.hanzi || item.pinyin, settings: audioSettings });
      else if (e.key === '1') onRate(item.id, 'forget');
      else if (e.key === '2') onRate(item.id, 'hard');
      else if (e.key === '3') onRate(item.id, 'recalled');
      else if (e.key === '4') onRate(item.id, 'easy');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, audioSettings, onClose, onRate]);

  const ratings: Array<{ key: SrsRating; label: string; hotkey: string; cls: string }> = [
    { key: 'forget', label: s.srs.forget, hotkey: '1', cls: 'bg-[var(--status-forget-bg)] text-[var(--status-forget)] border-[var(--status-forget)]/35' },
    { key: 'hard', label: s.srs.hard, hotkey: '2', cls: 'bg-[var(--status-learning-bg)] text-[var(--status-learning)] border-[var(--status-learning)]/35' },
    { key: 'recalled', label: s.srs.recalled, hotkey: '3', cls: 'bg-[var(--status-known-bg)] text-[var(--status-known)] border-[var(--status-known)]/35' },
    { key: 'easy', label: s.srs.easy, hotkey: '4', cls: 'bg-[var(--status-easy-bg)] text-[var(--status-easy)] border-[var(--status-easy)]/35' },
  ];

  return (
    <FluidSheet ariaLabel={item.pinyin} onClose={onClose} maxWidthClass="max-w-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono-ui rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-medium">
              {item.lesson === 0 ? s.map.phoneticsExtra : `L${item.lesson}`}
            </span>
            {catMeta && (
              <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[var(--ink-muted)]">
                {uiLang === 'it' ? catMeta.labelIt : catMeta.labelEn}
              </span>
            )}
            {item.pos && <span className="font-mono-ui text-[var(--ink-muted)]">{item.pos}</span>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.data.close}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Hero pinyin + meaning + audio */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                <TonePinyin pinyin={item.pinyin} colorTones={toggles.colorTones} />
              </div>
              <div className="text-lg font-semibold text-[var(--ink)]">{item.meaningEn}</div>
              <div className="text-sm text-[var(--ink-muted)]">{item.meaningIt}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <AudioButton text={item.hanzi || item.pinyin} settings={audioSettings} uiLang={uiLang} />
              {item.image && (
                <img
                  src={item.image}
                  alt={item.meaningEn}
                  className="h-16 w-20 rounded-xl border border-[var(--border)] bg-white object-contain p-1"
                />
              )}
            </div>
          </div>

          {/* Interactive Hanzi Mnemonic Stroke Cards */}
          {aligned.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{s.map.clickStrokeTip}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {aligned.map((ch, idx) => {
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
                      size={104}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Sandhi or Mnemonic notes */}
          {(item.sandhiNoteIt || item.sandhiNoteEn || item.mnemonicHintIt || item.mnemonicHintEn) && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(item.sandhiNoteIt || item.sandhiNoteEn) && (
                <div className="rounded-xl border border-[var(--status-learning)]/30 bg-[var(--status-learning-bg)] p-3 text-xs leading-relaxed">
                  <div className="font-mono-ui font-semibold uppercase tracking-wide text-[var(--status-learning)] mb-1">
                    {s.map.sandhiLabel}
                  </div>
                  <p className="text-[var(--ink)]">{uiLang === 'it' ? item.sandhiNoteIt : item.sandhiNoteEn}</p>
                </div>
              )}
              {(item.mnemonicHintIt || item.mnemonicHintEn) && (
                <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 text-xs leading-relaxed">
                  <div className="font-mono-ui font-semibold uppercase tracking-wide text-[var(--ink)] mb-1">
                    {s.map.mnemonicLabel}
                  </div>
                  <p className="text-[var(--ink)]">{uiLang === 'it' ? item.mnemonicHintIt : item.mnemonicHintEn}</p>
                </div>
              )}
            </div>
          )}

          {/* Example sentences with clickable char popover */}
          {item.examples && item.examples.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {s.map.examples}
                </h3>
                <span className="text-[11px] text-[var(--ink-muted)]">{s.map.charTipHint}</span>
              </div>
              <div className="space-y-2">
                {item.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <InteractiveSentence
                        zh={ex.zh}
                        pinyin={ex.pinyin}
                        toggles={toggles}
                        audioSettings={audioSettings}
                        uiLang={uiLang}
                        size="md"
                      />
                      <AudioButton text={ex.zh} settings={audioSettings} uiLang={uiLang} compact />
                    </div>
                    {toggles.showPinyin && (
                      <div className="text-sm font-medium">
                        <TonePinyin pinyin={ex.pinyin} colorTones={toggles.colorTones} />
                      </div>
                    )}
                    {toggles.showTranslation && (
                      <>
                        <div className="text-sm text-[var(--ink)]">{ex.en}</div>
                        <div className="text-xs text-[var(--ink-muted)]">{ex.it}</div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky 4-button SRS footer (Hanly style) */}
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ratings.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => onRate(item.id, r.key)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-transform hover:-translate-y-0.5 cursor-pointer ${r.cls}`}
              >
                <span className="text-xs font-semibold">
                  {r.label} <span className="font-mono-ui opacity-70">[{r.hotkey}]</span>
                </span>
                <span className="font-mono-ui text-[10px] opacity-85">
                  {previewIntervalLabel(srsRecord, r.key, uiLang)}
                </span>
              </button>
            ))}
          </div>
        </div>
    </FluidSheet>
  );
};
