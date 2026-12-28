import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Square, Volume2 } from 'lucide-react';
import type { AudioSettings, UiLang, VoiceMode } from '../data/types';
import { NATIVE_VOICES, type NativeVoiceId, speakChinese, stopAudio } from '../utils/audio';
import { getStrings } from '../i18n/strings';

interface AudioButtonProps {
  text: string;
  settings: AudioSettings;
  uiLang: UiLang;
  preferredGender?: 'male' | 'female';
  label?: string;
  compact?: boolean;
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  settings,
  uiLang,
  preferredGender,
  label,
  compact = false,
  className = '',
}) => {
  const s = getStrings(uiLang);
  const [playing, setPlaying] = useState(false);
  const [spokenGender, setSpokenGender] = useState<'male' | 'female' | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      stopAudio();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    speakChinese({
      text,
      settings,
      preferredGender,
      onStart: (g) => setSpokenGender(g),
      onEnd: () => setPlaying(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label ?? s.audio.listen}
      className={`pressable inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors cursor-pointer ${
        playing
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:bg-[var(--surface)]'
      } ${compact ? 'h-9 px-2.5 text-xs font-medium' : 'min-h-[44px] px-3.5 text-sm font-medium'} ${className}`}
    >
      {playing ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
      {!compact && <span>{playing ? s.audio.playing : (label ?? s.audio.listen)}</span>}
      {spokenGender && !compact && (
        <span className="font-mono-ui text-[10px] opacity-80">{spokenGender === 'male' ? 'M' : 'F'}</span>
      )}
    </button>
  );
};

interface VoiceSelectorProps {
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  uiLang: UiLang;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({ settings, onChange, uiLang }) => {
  const s = getStrings(uiLang);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const setMode = (mode: VoiceMode, uri: string | null = null) => {
    onChange({ ...settings, mode, specificVoiceUri: uri });
  };

  const femaleVoices = NATIVE_VOICES.filter((v) => v.gender === 'female');
  const maleVoices = NATIVE_VOICES.filter((v) => v.gender === 'male');

  const modeBadge =
    settings.mode === 'alternating'
      ? 'M/F'
      : settings.mode === 'female'
      ? 'F'
      : settings.mode === 'male'
      ? 'M'
      : settings.specificVoiceUri?.startsWith('native:')
      ? NATIVE_VOICES.find((v) => `native:${v.id}` === settings.specificVoiceUri)?.gender === 'male'
        ? 'M'
        : 'F'
      : 'V';

  const previewVoice = (e: React.MouseEvent, voiceId: NativeVoiceId) => {
    e.stopPropagation();
    speakChinese({
      text: '你好',
      settings,
      overrideVoiceId: voiceId,
    });
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={s.audio.voice}
        className="pressable inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 px-2.5 text-xs font-medium hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span className="font-mono-ui">{modeBadge}</span>
        <span className="font-mono-ui text-[var(--ink-muted)]">{settings.rate}x</span>
      </button>

      {open && (
        <div
          style={
            {
              '--pop-tx': '0%',
              '--pop-ty': '0%',
              transformOrigin: 'top right',
            } as React.CSSProperties
          }
          className="glass-popover materialize-in fixed right-3 left-3 top-[72px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[320px] z-50 rounded-2xl p-3.5 space-y-3"
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-2">
              {s.audio.voice}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['alternating', 'female', 'male'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    settings.mode === m
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {m === 'alternating' ? '50/50' : m === 'female' ? s.audio.female : s.audio.male}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-2">
              {s.audio.speed}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {([0.75, 1.0] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChange({ ...settings, rate: r })}
                  className={`rounded-lg border px-2 py-2 font-mono-ui text-xs font-medium cursor-pointer ${
                    settings.rate === r
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {r}x {r === 0.75 ? '(Slow)' : '(Normal)'}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Balanced Native Mandarin Neural Voices (2 Female + 2 Male) */}
          <div className="border-t border-[var(--border)] pt-2.5 space-y-2.5">
            <div>
              <div className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                {s.audio.female} (2)
              </div>
              <div className="space-y-1">
                {femaleVoices.map((v) => {
                  const uri = `native:${v.id}`;
                  const active = settings.mode === 'specific' && settings.specificVoiceUri === uri;
                  return (
                    <div
                      key={v.id}
                      onClick={() => setMode('specific', uri)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setMode('specific', uri);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{v.name}</div>
                        <div className="text-[10px] font-normal text-[var(--ink-muted)]">
                          {uiLang === 'it' ? v.styleIt : v.styleEn}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => previewVoice(e, v.id)}
                        aria-label={`Prova voce ${v.name}`}
                        title="你好"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="font-mono-ui text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                {s.audio.male} (2)
              </div>
              <div className="space-y-1">
                {maleVoices.map((v) => {
                  const uri = `native:${v.id}`;
                  const active = settings.mode === 'specific' && settings.specificVoiceUri === uri;
                  return (
                    <div
                      key={v.id}
                      onClick={() => setMode('specific', uri)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setMode('specific', uri);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{v.name}</div>
                        <div className="text-[10px] font-normal text-[var(--ink-muted)]">
                          {uiLang === 'it' ? v.styleIt : v.styleEn}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => previewVoice(e, v.id)}
                        aria-label={`Prova voce ${v.name}`}
                        title="你好"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--ink-muted)] border-t border-[var(--border)] pt-2">
            {s.audio.noVoicesNote}
          </p>
        </div>
      )}
    </div>
  );
};
