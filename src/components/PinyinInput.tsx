import React, { useRef, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { convertToneNumbers, TONE_BAR_ROWS } from '../utils/pinyin';

interface PinyinInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
  showBarDefault?: boolean;
}

export const PinyinInput: React.FC<PinyinInputProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'es. ni3 hao3 → nǐ hǎo (lv4 → lǜ)',
  disabled = false,
  autoFocus = false,
  id,
  showBarDefault = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showBar, setShowBar] = useState(showBarDefault);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const converted = convertToneNumbers(e.target.value);
    onChange(converted);
  };

  const insertChar = (ch: string) => {
    const el = inputRef.current;
    if (!el) {
      onChange(value + ch);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-stretch gap-2">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-h-[46px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-base font-medium placeholder:text-[var(--ink-muted)] placeholder:font-normal"
        />
        <button
          type="button"
          onClick={() => setShowBar((v) => !v)}
          aria-pressed={showBar}
          aria-label="Mostra barra vocali tonali"
          title="ā á ǎ à"
          className={`btn-secondary inline-flex items-center justify-center px-3 ${
            showBar ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : ''
          }`}
        >
          <Keyboard className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
        <span className="font-mono-ui">ni3 → nǐ · bu2 → bú · lv4 / lu:4 → lǜ · ma5 → ma</span>
      </div>

      {showBar && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {TONE_BAR_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {row.map((ch, tIdx) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => insertChar(ch)}
                    disabled={disabled}
                    className={`flex h-9 flex-1 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-semibold hover:border-[var(--border-strong)] cursor-pointer tone-${tIdx + 1}`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
