import React, { useRef, useState } from 'react';
import { Download, HelpCircle, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { AppState, UiLang } from '../data/types';
import { exportStateJson, parseImportedState, type PortableSyncStatus } from '../utils/storage';
import { getStrings } from '../i18n/strings';
import { FluidSheet } from './FluidSheet';

interface DataModalProps {
  state: AppState;
  uiLang: UiLang;
  portableStatus?: PortableSyncStatus;
  onClose: () => void;
  onImport: (next: AppState) => void;
  onResetProgress: () => void;
  onResetAll: () => void;
  onOpenTutorial: () => void;
}

export const DataModal: React.FC<DataModalProps> = ({
  state,
  uiLang,
  portableStatus = 'off',
  onClose,
  onImport,
  onResetProgress,
  onResetAll,
  onOpenTutorial,
}) => {
  const s = getStrings(uiLang);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmMode, setConfirmMode] = useState<'none' | 'srs' | 'all'>('none');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseImportedState(text);
    if (!parsed) {
      setMsg({ kind: 'err', text: s.data.importErr });
      return;
    }
    onImport(parsed);
    setMsg({ kind: 'ok', text: s.data.importOk });
    e.target.value = '';
  };

  const reviewedCount = Object.keys(state.srs).length;
  const exCount = Object.keys(state.completedExercises).length;
  const simCount = state.examSimulations.length;
  const customCount = state.customCards.length;

  return (
    <FluidSheet ariaLabel={s.data.title} onClose={onClose} maxWidthClass="max-w-md">
      <div className="overflow-y-auto px-6 pb-6 pt-3 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="type-title text-lg font-bold">{s.data.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.data.close}
            className="rounded-lg p-2 text-[var(--ink-muted)] hover:bg-[var(--surface)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {portableStatus !== 'off' && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--status-known)]/30 bg-[var(--status-known-bg)]/55 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-[var(--ink)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  portableStatus === 'error'
                    ? 'bg-[var(--status-forget)]'
                    : portableStatus === 'saving' || portableStatus === 'loading'
                    ? 'bg-[var(--status-learning)]'
                    : 'bg-[var(--status-known)]'
                }`}
              />
              {uiLang === 'it' ? 'Salvataggio automatico su progressi.json' : 'Auto-save to progressi.json'}
            </span>
            <span className="font-mono-ui text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
              {portableStatus === 'saved'
                ? uiLang === 'it'
                  ? 'Sincronizzato'
                  : 'Synced'
                : portableStatus === 'saving'
                ? uiLang === 'it'
                  ? 'Salvataggio…'
                  : 'Saving…'
                : portableStatus === 'loading'
                ? uiLang === 'it'
                  ? 'Caricamento…'
                  : 'Loading…'
                : uiLang === 'it'
                ? 'Errore'
                : 'Error'}
            </span>
          </div>
        )}

        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{s.data.savedNote}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center">
            <div className="font-mono-ui text-xl font-semibold">{reviewedCount}</div>
            <div className="text-[11px] text-[var(--ink-muted)]">SRS</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center">
            <div className="font-mono-ui text-xl font-semibold">{exCount}</div>
            <div className="text-[11px] text-[var(--ink-muted)]">{uiLang === 'it' ? 'Esercizi' : 'Exercises'}</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center">
            <div className="font-mono-ui text-xl font-semibold">{simCount}</div>
            <div className="text-[11px] text-[var(--ink-muted)]">{s.tabs.examSim}</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center">
            <div className="font-mono-ui text-xl font-semibold">{customCount}</div>
            <div className="text-[11px] text-[var(--ink-muted)]">{s.stats.custom}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => exportStateJson(state)}
            className="btn-primary flex items-center justify-center gap-2 px-4 text-sm"
          >
            <Download className="h-4 w-4" />
            {s.data.export}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary flex items-center justify-center gap-2 px-4 text-sm"
          >
            <Upload className="h-4 w-4" />
            {s.data.import}
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleFile} className="hidden" />
        </div>

        {msg && (
          <div
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              msg.kind === 'ok'
                ? 'bg-[var(--status-known-bg)] text-[var(--status-known)]'
                : 'bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
            }`}
          >
            {msg.text}
          </div>
        )}

        <div className="border-t border-[var(--border)] pt-4 space-y-2">
          <button
            type="button"
            onClick={onOpenTutorial}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 text-sm font-medium hover:border-[var(--border-strong)] cursor-pointer mb-2"
          >
            <HelpCircle className="h-4 w-4" />
            Rivedi tutorial
          </button>
          {confirmMode === 'none' ? (
            <>
              <button
                type="button"
                onClick={() => setConfirmMode('srs')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 text-sm font-medium hover:border-[var(--border-strong)] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {s.data.resetSrs}
              </button>
              <button
                type="button"
                onClick={() => setConfirmMode('all')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--status-forget)]/40 bg-[var(--status-forget-bg)] py-2.5 text-sm font-medium text-[var(--status-forget)] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                {s.data.resetAll}
              </button>
            </>
          ) : (
            <div className="rounded-xl border border-[var(--status-forget)]/40 bg-[var(--status-forget-bg)] p-3 space-y-2.5">
              <p className="text-xs font-medium text-[var(--status-forget)]">
                {confirmMode === 'srs' ? s.data.resetSrs : s.data.resetAll}?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirmMode === 'srs') onResetProgress();
                    else onResetAll();
                    setConfirmMode('none');
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-[var(--status-forget)] py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {s.data.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmMode('none')}
                  className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] py-2 text-xs font-medium cursor-pointer"
                >
                  {s.data.cancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </FluidSheet>
  );
};
