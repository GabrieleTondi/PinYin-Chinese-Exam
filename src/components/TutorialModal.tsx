import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Layers,
  PenTool,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { FluidSheet } from './FluidSheet';

interface TutorialModalProps {
  initialMode?: 'prompt' | 'steps';
  onClose: () => void;
  onDontAskAgain: () => void;
}

interface TutorialStep {
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  icon: React.FC<{ className?: string }>;
  visual: React.ReactNode;
}

const TONE_PREVIEWS = [
  { num: '1', mark: '¯', label: 'Piatto', example: 'mā', cls: 'tone-1', bg: 'var(--status-forget-bg)' },
  { num: '2', mark: 'ˊ', label: 'Ascend.', example: 'má', cls: 'tone-2', bg: 'var(--status-learning-bg)' },
  { num: '3', mark: 'ˇ', label: 'D./Asc.', example: 'mǎ', cls: 'tone-3', bg: 'var(--status-known-bg)' },
  { num: '4', mark: 'ˋ', label: 'Discend.', example: 'mà', cls: 'tone-4', bg: 'var(--status-easy-bg)' },
  { num: '5', mark: '·', label: 'Neutro', example: 'ma', cls: 'tone-5', bg: 'var(--surface)' },
];

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Mappa lessicale & 5 colori dei toni',
    subtitle: 'Tutto il programma in un colpo d’occhio',
    description:
      'Esplora i 139 vocaboli ufficiali di New Concept Chinese 1 (Lezioni 1–14) e le slide della professoressa. I toni sono sempre codificati con 5 colori distinti per facilitare la memoria visiva.',
    bullets: [
      'Attiva o nascondi Pinyin, Hanzi, Toni e Traduzione dalla barra in alto.',
      'Filtra per lezione, campo semantico o stato di memorizzazione.',
    ],
    icon: BookOpen,
    visual: (
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {TONE_PREVIEWS.map((t) => (
          <div
            key={t.num}
            className="min-w-0 rounded-xl border border-[var(--border)] px-1 sm:px-2 py-2.5 text-center"
            style={{ backgroundColor: t.bg }}
          >
            <div className={`font-mono-ui text-sm sm:text-base font-bold ${t.cls}`}>
              {t.num}
              <span className="ml-0.5">{t.mark}</span>
            </div>
            <div className={`text-sm font-semibold ${t.cls}`}>{t.example}</div>
            <div className="mt-0.5 truncate text-[10px] leading-tight text-[var(--ink-muted)]">{t.label}</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Tratto-guida SVG & Nuvoletta sui caratteri',
    subtitle: 'Gli Hanzi come ancora per il Pinyin',
    description:
      'Anche se l’esame è 100% in Pinyin, la forma dei caratteri aiuta a fissare i toni. Apri la scheda dettaglio di ogni parola per evidenziare il tratto-guida che preferisci.',
    bullets: [
      'Clicca un singolo tratto SVG per colorarlo con lo stesso colore del tono.',
      'Nelle frasi ed esempi, tocca qualsiasi carattere per aprire la nuvoletta con Pinyin, significato e audio.',
    ],
    icon: PenTool,
    visual: (
      <div className="flex items-center justify-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] font-hanzi text-3xl tone-3">
          你
        </div>
        <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 shadow-sm">
          <div className="font-mono-ui text-sm font-semibold tone-3">nǐ · 3° tono</div>
          <div className="text-xs text-[var(--ink-muted)]">you · tu</div>
        </div>
      </div>
    ),
  },
  {
    title: 'Audio madrelingua offline (M/F)',
    subtitle: 'Ascolto immediato anche senza connessione',
    description:
      'Tutte le parole, le frasi, i dialoghi e gli esercizi includono clip MP3 madrelingua salvate in locale. Puoi alternare equamente voci femminili e maschili per allenare l’orecchio.',
    bullets: [
      'Dal selettore M/F in alto scegli tra 2 voci femminili (Xiaoxiao, Xiaoyi) e 2 maschili (Yunxi, Yunyang).',
      'Usa la modalità 50/50 per alternare automaticamente e regola la velocità tra 0.75x e 1x.',
    ],
    icon: Volume2,
    visual: (
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-xs">
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium">
          F · Xiaoxiao
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium">
          F · Xiaoyi
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium">
          M · Yunxi
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium">
          M · Yunyang
        </span>
        <span className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 font-mono-ui font-semibold text-[var(--accent-ink)]">
          50/50 · 0.75x / 1x
        </span>
      </div>
    ),
  },
  {
    title: 'Flashcard SRS, Swipe & Card personalizzate',
    subtitle: 'Ripetizione spaziata rapida da PC e telefono',
    description:
      'Studia per lezione, campo semantico o ripassa solo le parole difficili e in scadenza. Le valutazioni aggiornano automaticamente gli intervalli SRS e la mappa lessicale.',
    bullets: [
      'Trascina la card a sinistra (Dimenticato) o a destra (Ricordato); puoi annullare con [Z].',
      'Scorciatoie da tastiera: Spazio gira, tasti 1–4 valutano, R riproduce l’audio. Puoi creare card e categorie personalizzate.',
    ],
    icon: Layers,
    visual: (
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center text-xs">
        <div className="rounded-lg bg-[var(--status-forget-bg)] px-2 py-2 font-medium text-[var(--status-forget)]">
          ← Dimenticato
        </div>
        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-2 font-mono-ui">
          Spazio · 1–4 · R
        </div>
        <div className="rounded-lg bg-[var(--status-known-bg)] px-2 py-2 font-medium text-[var(--status-known)]">
          Ricordato →
        </div>
      </div>
    ),
  },
  {
    title: 'Esame (一–八), Palestra toni & Backup JSON',
    subtitle: 'Pronto per la prova scritta e l’ascolto',
    description:
      'Esercitati con le 8 sezioni ufficiali complete delle vignette del libro, gli ascolti con opzioni sugli accenti e il riconoscimento di 3 parole nella frase.',
    bullets: [
      'Scrivi i numeri dei toni direttamente nel campo Pinyin: ni3 → nǐ, lv4 → lǜ.',
      'I progressi restano sul dispositivo in localStorage; dal pulsante Dati puoi esportare/importare il backup JSON tra PC e telefono.',
    ],
    icon: ClipboardCheck,
    visual: (
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-xs">
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-hanzi font-medium">
          一 – 八
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-mono-ui">
          ni3 → nǐ
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-mono-ui">
          lv4 → lǜ
        </span>
        <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium">
          Backup JSON
        </span>
      </div>
    ),
  },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({
  initialMode = 'prompt',
  onClose,
  onDontAskAgain,
}) => {
  const [mode, setMode] = useState<'prompt' | 'steps'>(initialMode);
  const [step, setStep] = useState(0);
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const dontAskAgainRef = useRef(false);

  const totalSteps = TUTORIAL_STEPS.length;
  const current = TUTORIAL_STEPS[step];
  const StepIcon = current.icon;

  const handleToggleDontAsk = (checked: boolean) => {
    dontAskAgainRef.current = checked;
    setDontAskAgain(checked);
  };

  const handleYes = () => {
    if (dontAskAgainRef.current) {
      onDontAskAgain();
    }
    setStep(0);
    setMode('steps');
  };

  const handleDismiss = () => {
    if (dontAskAgainRef.current) {
      onDontAskAgain();
    }
    onClose();
  };

  return (
    <FluidSheet ariaLabel="Tutorial introduttivo" onClose={handleDismiss} maxWidthClass="max-w-xl">
      {/* Always-visible top bar with X close button */}
      <div className="flex shrink-0 items-center justify-between px-6 pt-2 pb-1">
        {mode === 'steps' ? (
          <span className="font-mono-ui tabular-nums text-xs font-medium text-[var(--ink-muted)]">
            Passo {step + 1} di {totalSteps}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
            <GraduationCap className="h-3.5 w-3.5" />
            Benvenuto
          </span>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Chiudi tutorial"
          className="rounded-lg p-2 text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer pressable"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {mode === 'prompt' ? (
        <div className="overflow-y-auto px-6 pb-6 pt-2 space-y-5">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)] font-hanzi text-2xl font-bold shadow-sm">
              拼
            </div>
            <div className="space-y-1.5">
              <h2 className="type-display text-2xl font-bold">Benvenuto in Pīnyīn Studio</h2>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                L’ambiente di studio basato esclusivamente su <strong className="text-[var(--ink)]">New Concept Chinese 1</strong>{' '}
                (Lezioni 1–14) e sulle slide del corso, pensato per un esame <strong className="text-[var(--ink)]">100% in Pinyin</strong>.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--ink-muted)] leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[var(--ink)] mb-1">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              Vuoi eseguire il tutorial?
            </div>
            In 5 schermate ti mostriamo i 5 colori dei toni, l’audio madrelingua offline, le flashcard Ebbinghaus e gli esercizi d’esame.
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink)] cursor-pointer select-none hover:border-[var(--border-strong)] transition-colors">
            <input
              type="checkbox"
              checked={dontAskAgain}
              onChange={(e) => handleToggleDontAsk(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)] cursor-pointer"
            />
            <span>Non richiedere in futuro</span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end pt-1">
            <button
              type="button"
              onClick={handleDismiss}
              className="btn-secondary px-5 text-sm"
            >
              No
            </button>
            <button
              type="button"
              onClick={handleYes}
              className="btn-primary flex items-center justify-center gap-2 px-5 text-sm"
            >
              Sì
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Progress bar */}
          <div className="px-6 pt-1 pb-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Step body */}
          <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <StepIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="type-title text-xl font-bold">{current.title}</h2>
                <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">{current.subtitle}</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--ink)]">{current.description}</p>

            <div>{current.visual}</div>

            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              {current.bullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation footer */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)]/50 px-6 py-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className={`btn-secondary flex items-center gap-1.5 px-3.5 text-sm ${
                step === 0 ? 'opacity-0 pointer-events-none' : ''
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              Indietro
            </button>

            <div className="flex items-center gap-1.5" aria-label="Indicatori passo">
              {TUTORIAL_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Vai al passo ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === step ? 'w-5 bg-[var(--accent)]' : 'w-2 bg-[var(--border-strong)] hover:bg-[var(--ink-muted)]'
                  }`}
                />
              ))}
            </div>

            {step < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                className="btn-primary flex items-center gap-1.5 px-4 text-sm"
              >
                Avanti
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDismiss}
                className="btn-primary flex items-center gap-1.5 px-4 text-sm"
              >
                Inizia a studiare
              </button>
            )}
          </div>
        </div>
      )}
    </FluidSheet>
  );
};
