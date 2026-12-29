import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, X } from 'lucide-react';
import type { AudioSettings, DisplayToggles, UiLang } from '../data/types';
import { lookupChar } from '../data/charDict';
import { alignHanziToTones, getToneLabel } from '../utils/pinyin';
import { speakChinese } from '../utils/audio';
import { getStrings } from '../i18n/strings';

interface InteractiveSentenceProps {
  zh: string;
  pinyin: string;
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  size?: 'sm' | 'md' | 'lg';
  underlined?: string;
  className?: string;
}

interface PopoverState {
  char: string;
  syllable: string;
  tone: 1 | 2 | 3 | 4 | 5;
  left: number;
  top: number;
  above: boolean;
}

export const InteractiveSentence: React.FC<InteractiveSentenceProps> = ({
  zh,
  pinyin,
  toggles,
  audioSettings,
  uiLang,
  size = 'md',
  underlined,
  className = '',
}) => {
  const s = getStrings(uiLang);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [pop, setPop] = useState<PopoverState | null>(null);
  const aligned = alignHanziToTones(zh, pinyin);

  // Locate underlined substring range if provided
  const ulStart = underlined ? zh.indexOf(underlined) : -1;
  const ulEnd = ulStart >= 0 && underlined ? ulStart + underlined.length : -1;

  useEffect(() => {
    if (!pop) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setPop(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPop(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [pop]);

  const handleCharClick = (e: React.MouseEvent<HTMLButtonElement>, item: { char: string; tone: 1 | 2 | 3 | 4 | 5; syllable: string }) => {
    e.stopPropagation();
    const btnRect = e.currentTarget.getBoundingClientRect();
    const popW = 240;
    const popH = 210;
    const half = popW / 2;
    const center = btnRect.left + btnRect.width / 2;
    const clampedLeft = Math.max(half + 12, Math.min(window.innerWidth - half - 12, center));
    const above = btnRect.top >= popH + 16 || btnRect.top > window.innerHeight - btnRect.bottom;
    const top = above
      ? Math.max(popH + 12, btnRect.top - 10)
      : Math.max(12, Math.min(window.innerHeight - popH - 12, btnRect.bottom + 10));
    setPop({
      char: item.char,
      syllable: item.syllable,
      tone: item.tone,
      left: clampedLeft,
      top,
      above,
    });
  };

  useEffect(() => {
    if (!pop) return;
    const onScroll = () => setPop(null);
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
  }, [pop]);

  const sizeClass =
    size === 'lg' ? 'text-2xl sm:text-3xl leading-snug' : size === 'sm' ? 'text-lg leading-snug' : 'text-xl sm:text-2xl leading-snug';

  // When Hanzi is hidden: render underlined pinyin syllables for ask_underlined items,
  // otherwise hide the Hanzi sentence completely.
  if (!toggles.showHanzi) {
    if (!underlined) return null;
    const pySizeClass =
      size === 'lg' ? 'text-xl sm:text-2xl leading-snug' : size === 'sm' ? 'text-base leading-snug' : 'text-lg sm:text-xl leading-snug';
    return (
      <div className={`inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 font-medium ${pySizeClass} ${className}`}>
        {aligned.map((item, idx) => {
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
        })}
      </div>
    );
  }

  const charEntry = pop ? lookupChar(pop.char) : null;
  const effectiveTone = (pop?.tone || charEntry?.tone || 5) as 1 | 2 | 3 | 4 | 5;
  const displayPinyin = pop?.syllable || charEntry?.pinyin || '';

  return (
    <div ref={containerRef} className={`relative inline-block max-w-full ${className}`}>
      <div className={`font-hanzi font-medium flex flex-wrap items-baseline gap-y-1 ${sizeClass}`}>
        {aligned.map((item, idx) => {
          const isUl = ulStart >= 0 && idx >= ulStart && idx < ulEnd;
          if (!item.isHanzi) {
            return (
              <span key={idx} className={isUl ? 'underline decoration-2 underline-offset-4' : ''}>
                {item.char}
              </span>
            );
          }
          const isActive = pop?.char === item.char;
          return (
            <button
              key={idx}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => handleCharClick(e, item)}
              className={`inline-flex items-center justify-center rounded-md px-0.5 transition-colors cursor-pointer hover:bg-[var(--accent-soft)] ${
                toggles.colorTones ? `tone-${item.tone}` : ''
              } ${isUl ? 'underline decoration-2 underline-offset-4' : ''} ${
                isActive ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]' : ''
              }`}
              title={s.map.charTipHint}
            >
              {item.char}
            </button>
          );
        })}
      </div>

      {pop && (() => {
        const popoverEl = (
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={pop.char}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={
              {
                left: `${pop.left}px`,
                top: `${pop.top}px`,
                '--pop-tx': '-50%',
                '--pop-ty': pop.above ? '-100%' : '0',
                transformOrigin: pop.above ? 'bottom center' : 'top center',
              } as React.CSSProperties
            }
            className="glass-popover materialize-in fixed z-[60] w-[240px] rounded-2xl p-3.5 text-left"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className={`font-hanzi text-3xl font-bold leading-none tone-${effectiveTone}`}>
                  {pop.char}
                </span>
                <div>
                  <div className={`text-base font-semibold leading-tight tone-${effectiveTone}`}>
                    {displayPinyin}
                  </div>
                  <span className="font-mono-ui text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">
                    {getToneLabel(effectiveTone, uiLang)}
                    {charEntry?.pos ? ` · ${charEntry.pos}` : ''}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label={s.popover.close}
                onClick={() => setPop(null)}
                className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2 border-t border-[var(--border)] pt-2 text-sm">
              {charEntry ? (
                <>
                  <div className="font-medium text-[var(--ink)]">
                    {uiLang === 'it' ? charEntry.meaningIt : charEntry.meaningEn}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                    {uiLang === 'it' ? charEntry.meaningEn : charEntry.meaningIt}
                  </div>
                </>
              ) : (
                <div className="text-xs text-[var(--ink-muted)]">—</div>
              )}
            </div>

            <button
              type="button"
              onClick={() => speakChinese({ text: pop.char, settings: audioSettings })}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 text-xs font-medium hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {s.popover.listenChar}
            </button>
          </div>
        );
        return typeof document !== 'undefined' ? createPortal(popoverEl, document.body) : popoverEl;
      })()}
    </div>
  );
};
