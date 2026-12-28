import React, { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import strokesRaw from '../data/strokes.json';
import type { StrokeDataEntry, UiLang } from '../data/types';
import { getToneLabel, getToneSymbol } from '../utils/pinyin';
import { getStrings } from '../i18n/strings';

const STROKES_DB = strokesRaw as Record<string, StrokeDataEntry>;

interface HanziStrokeCardProps {
  char: string;
  syllable: string;
  tone: 1 | 2 | 3 | 4 | 5;
  overrideIndex?: number;
  onSelectStroke?: (strokeIdx: number) => void;
  onResetStroke?: () => void;
  uiLang: UiLang;
  size?: number;
  interactive?: boolean;
}

export const HanziStrokeCard: React.FC<HanziStrokeCardProps> = ({
  char,
  syllable,
  tone,
  overrideIndex,
  onSelectStroke,
  onResetStroke,
  uiLang,
  size = 112,
  interactive = true,
}) => {
  const s = getStrings(uiLang);
  const [pulseKey, setPulseKey] = useState(0);
  const entry = STROKES_DB[char];
  const toneKey = String(tone) as '1' | '2' | '3' | '4' | '5';
  const toneVar = `var(--tone-${tone})`;

  if (!entry || entry.strokes.length === 0) {
    return (
      <div className="inline-flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
        <div
          style={{ width: size, height: size, fontSize: size * 0.62 }}
          className={`flex items-center justify-center font-hanzi font-bold leading-none tone-${tone}`}
        >
          {char}
        </div>
        <div className="text-center leading-tight">
          <div className={`text-sm font-semibold tone-${tone}`}>{syllable}</div>
          <div className="font-mono-ui text-[11px] text-[var(--ink-muted)]">
            {getToneSymbol(tone)} {getToneLabel(tone, uiLang)}
          </div>
        </div>
      </div>
    );
  }

  const defaultIdx = entry.defaults[toneKey] ?? 0;
  const activeIdx =
    overrideIndex !== undefined && overrideIndex >= 0 && overrideIndex < entry.strokes.length
      ? overrideIndex
      : defaultIdx;

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5">
      <div
        className="relative rounded-lg border border-[var(--border)] bg-[var(--surface)]"
        style={{ width: size, height: size }}
      >
        {/* Subtle cross hairlines — visual balance only, NOT a writing grid */}
        <svg
          key={pulseKey}
          viewBox="0 0 1024 1024"
          width={size}
          height={size}
          role="img"
          aria-label={`${char} (${syllable})`}
          className="block select-none"
        >
          <g transform="scale(1, -1) translate(0, -900)">
            {entry.strokes.map((d, idx) => {
              const isHighlighted = idx === activeIdx;
              return (
                <path
                  key={idx}
                  d={d}
                  fill={isHighlighted ? toneVar : 'var(--ink)'}
                  fillOpacity={isHighlighted ? 1 : 0.24}
                  stroke={isHighlighted ? toneVar : 'transparent'}
                  strokeWidth={isHighlighted ? 12 : 0}
                  className={`${interactive && onSelectStroke ? 'cursor-pointer transition-opacity hover:opacity-85' : ''} ${
                    isHighlighted && pulseKey > 0 ? 'stroke-mnemonic-pulse' : ''
                  }`}
                  onClick={interactive && onSelectStroke ? () => {
                    onSelectStroke(idx);
                    setPulseKey((k) => k + 1);
                  } : undefined}
                />
              );
            })}
          </g>
        </svg>

        {interactive && (
          <button
            type="button"
            onClick={() => setPulseKey((k) => k + 1)}
            aria-label="Evidenzia tratto-guida"
            title="Pulse mnemonic stroke"
            className="absolute right-1 top-1 rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Sparkles className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-0.5 text-center leading-tight">
        <span className={`text-sm font-semibold tone-${tone}`}>{syllable}</span>
        <span className="font-mono-ui text-[11px] text-[var(--ink-muted)]">
          {getToneSymbol(tone)} {getToneLabel(tone, uiLang)}
        </span>
        {interactive && overrideIndex !== undefined && onResetStroke && (
          <button
            type="button"
            onClick={onResetStroke}
            className="mt-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            {s.map.resetStroke}
          </button>
        )}
      </div>
    </div>
  );
};
