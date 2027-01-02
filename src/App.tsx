import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveTab,
  AppState,
  CustomCategory,
  DisplayToggles,
  ExamSimulationRecord,
  SrsRating,
  SrsRecord,
  VocabItem,
} from './data/types';
import { ALL_VOCAB } from './data/lessons';
import {
  createDefaultState,
  fetchPortableState,
  hasSeenTutorial,
  isPortableMode,
  loadState,
  markTutorialSeen,
  savePortableState,
  saveState,
  type PortableSyncStatus,
} from './utils/storage';
import { computeNextSrs } from './utils/srs';
import { Header } from './components/Header';
import { LexiconMapView } from './components/LexiconMapView';
import { FlashcardsView } from './components/FlashcardsView';
import { ExercisesView } from './components/ExercisesView';
import { ExamSimulationView } from './components/ExamSimulationView';
import { ToneGymView } from './components/ToneGymView';
import { GrammarView } from './components/GrammarView';
import { DataModal } from './components/DataModal';
import { TutorialModal } from './components/TutorialModal';
import {
  applyUpdate,
  checkForUpdate,
  createInitialUpdateInfo,
  CURRENT_VERSION,
  type UpdateInfo,
} from './utils/updater';

export default function App(): React.ReactElement {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [dataOpen, setDataOpen] = useState(false);
  const [tutorialSeenFlag, setTutorialSeenFlag] = useState<boolean>(() => hasSeenTutorial());
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => !hasSeenTutorial());
  const [tutorialMode, setTutorialMode] = useState<'prompt' | 'steps'>('prompt');
  const [childModalOpen, setChildModalOpen] = useState(false);
  const [portableStatus, setPortableStatus] = useState<PortableSyncStatus>(() =>
    isPortableMode() ? 'loading' : 'off',
  );
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo>(() => createInitialUpdateInfo());
  const portableHydratedRef = useRef(false);
  const portableSaveTimerRef = useRef<number | null>(null);

  const isAnyModalOpen = dataOpen || tutorialOpen || childModalOpen;

  // Sync theme & lang to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('lang', state.uiLang);
  }, [state.theme, state.uiLang]);

  // Reset child modal depth flag when switching tabs
  useEffect(() => {
    setChildModalOpen(false);
  }, [activeTab]);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Portable mode: hydrate from local progressi.json BEFORE enabling autosave
  useEffect(() => {
    if (!isPortableMode()) return;
    let cancelled = false;
    (async () => {
      const result = await fetchPortableState();
      if (cancelled) return;
      if (!result.available) {
        setPortableStatus('off');
        return;
      }
      if (result.exists && result.state) {
        setState(result.state);
        saveState(result.state);
        if (result.tutorialSeen) {
          markTutorialSeen();
          setTutorialSeenFlag(true);
          setTutorialOpen(false);
        }
        portableHydratedRef.current = true;
        setPortableStatus('saved');
      } else {
        // First run with portable server: initialize progressi.json from current localStorage
        const ok = await savePortableState(loadState(), hasSeenTutorial());
        if (cancelled) return;
        portableHydratedRef.current = true;
        setPortableStatus(ok ? 'saved' : 'error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Portable mode: debounced autosave (~400ms) to local progressi.json
  useEffect(() => {
    if (!isPortableMode() || !portableHydratedRef.current) return;
    if (portableSaveTimerRef.current) {
      window.clearTimeout(portableSaveTimerRef.current);
    }
    setPortableStatus('saving');
    portableSaveTimerRef.current = window.setTimeout(async () => {
      const ok = await savePortableState(state, tutorialSeenFlag);
      setPortableStatus(ok ? 'saved' : 'error');
      portableSaveTimerRef.current = null;
    }, 400);
    return () => {
      if (portableSaveTimerRef.current) {
        window.clearTimeout(portableSaveTimerRef.current);
        portableSaveTimerRef.current = null;
      }
    };
  }, [state, tutorialSeenFlag]);

  // Check for newer GitHub Release silently on mount and every 30 min
  useEffect(() => {
    let cancelled = false;
    const runCheck = async () => {
      const next = await checkForUpdate();
      if (!cancelled) {
        setUpdateInfo((prev) => (prev.status === 'updating' ? prev : next));
      }
    };
    const startTimer = window.setTimeout(() => {
      void runCheck();
    }, 1200);
    const intervalId = window.setInterval(() => {
      void runCheck();
    }, 30 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  const handleApplyUpdate = async () => {
    if (updateInfo.status !== 'available') return;
    const snapshot = updateInfo;
    setUpdateInfo((prev) => ({ ...prev, status: 'updating', error: null }));
    const res = await applyUpdate(snapshot);
    if (!res.ok) {
      setUpdateInfo({
        ...snapshot,
        status: 'error',
        error: res.error || 'Unknown error',
      });
    } else if (!snapshot.canSelfUpdate) {
      // Opened GitHub release page externally; keep button ready
      setUpdateInfo(snapshot);
    }
  };

  const handleDismissUpdateError = () => {
    setUpdateInfo((prev) => ({
      ...prev,
      status: prev.latestVersion ? 'available' : 'up-to-date',
      error: null,
    }));
  };

  const combinedVocab = useMemo<VocabItem[]>(
    () => [...ALL_VOCAB, ...state.customCards],
    [state.customCards],
  );

  const handleToggle = (key: keyof DisplayToggles) => {
    setState((prev) => ({
      ...prev,
      toggles: { ...prev.toggles, [key]: !prev.toggles[key] },
    }));
  };

  const handleRate = (id: string, rating: SrsRating) => {
    setState((prev) => ({
      ...prev,
      srs: { ...prev.srs, [id]: computeNextSrs(prev.srs[id], id, rating) },
    }));
  };

  const handleRestoreSrs = (id: string, prevRecord: SrsRecord | undefined) => {
    setState((prev) => {
      const nextSrs = { ...prev.srs };
      if (prevRecord) nextSrs[id] = prevRecord;
      else delete nextSrs[id];
      return { ...prev, srs: nextSrs };
    });
  };

  const handleSetStrokeOverride = (key: string, strokeIdx: number | null) => {
    setState((prev) => {
      const next = { ...prev.strokeOverrides };
      if (strokeIdx === null) delete next[key];
      else next[key] = strokeIdx;
      return { ...prev, strokeOverrides: next };
    });
  };

  const handleSaveCustomCard = (
    card: VocabItem,
    newCategory?: CustomCategory,
    newOverrides?: Record<string, number>,
  ) => {
    setState((prev) => {
      const exists = prev.customCards.some((c) => c.id === card.id);
      const customCards = exists
        ? prev.customCards.map((c) => (c.id === card.id ? card : c))
        : [...prev.customCards, card];
      const customCategories =
        newCategory && !prev.customCategories.some((c) => c.id === newCategory.id)
          ? [...prev.customCategories, newCategory]
          : prev.customCategories;
      return {
        ...prev,
        customCards,
        customCategories,
        strokeOverrides: newOverrides
          ? { ...prev.strokeOverrides, ...newOverrides }
          : prev.strokeOverrides,
      };
    });
  };

  const handleDeleteCustomCard = (id: string) => {
    setState((prev) => {
      const srs = { ...prev.srs };
      delete srs[id];
      return {
        ...prev,
        customCards: prev.customCards.filter((c) => c.id !== id),
        srs,
      };
    });
  };

  const handleCompleteExercise = (exerciseId: string, score: number, total: number) => {
    setState((prev) => ({
      ...prev,
      completedExercises: {
        ...prev.completedExercises,
        [exerciseId]: { score, total, completedAt: Date.now() },
      },
    }));
  };

  const handleSaveSimulation = (record: ExamSimulationRecord) => {
    setState((prev) => ({
      ...prev,
      examSimulations: [record, ...prev.examSimulations].slice(0, 30),
    }));
  };

  const handleLogError = (key: string, label: string) => {
    setState((prev) => {
      const old = prev.errorLog[key];
      return {
        ...prev,
        errorLog: {
          ...prev.errorLog,
          [key]: { count: (old?.count ?? 0) + 1, lastAt: Date.now(), label },
        },
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        toggles={state.toggles}
        onToggle={handleToggle}
        audio={state.audio}
        onAudioChange={(audio) => setState((prev) => ({ ...prev, audio }))}
        theme={state.theme}
        onThemeToggle={() =>
          setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }))
        }
        uiLang={state.uiLang}
        onLangToggle={() =>
          setState((prev) => ({ ...prev, uiLang: prev.uiLang === 'it' ? 'en' : 'it' }))
        }
        onOpenData={() => setDataOpen(true)}
        updateInfo={updateInfo}
        onApplyUpdate={handleApplyUpdate}
        onDismissUpdateError={handleDismissUpdateError}
      />

      {/* Apple depth push-back when any FluidSheet modal is active (§12) */}
      <div className={`app-stage flex flex-1 flex-col ${isAnyModalOpen ? 'is-dimmed' : ''}`}>
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {activeTab === 'map' && (
            <LexiconMapView
              allVocab={combinedVocab}
              srs={state.srs}
              customCategories={state.customCategories}
              strokeOverrides={state.strokeOverrides}
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
              onRate={handleRate}
              onSetStrokeOverride={handleSetStrokeOverride}
              onModalVisibilityChange={setChildModalOpen}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardsView
              allVocab={combinedVocab}
              srs={state.srs}
              prefs={state.flashcardPrefs}
              onPrefsChange={(patch) =>
                setState((prev) => ({
                  ...prev,
                  flashcardPrefs: { ...prev.flashcardPrefs, ...patch },
                }))
              }
              customCategories={state.customCategories}
              strokeOverrides={state.strokeOverrides}
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
              onRate={handleRate}
              onRestoreSrs={handleRestoreSrs}
              onSetStrokeOverride={handleSetStrokeOverride}
              onSaveCustomCard={handleSaveCustomCard}
              onDeleteCustomCard={handleDeleteCustomCard}
              onModalVisibilityChange={setChildModalOpen}
            />
          )}

          {activeTab === 'exercises' && (
            <ExercisesView
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
              completedExercises={state.completedExercises}
              onComplete={handleCompleteExercise}
              onLogError={handleLogError}
            />
          )}

          {/* Keep ExamSimulationView mounted while switching tabs so in-progress exams persist */}
          <div className={activeTab === 'exam-sim' ? '' : 'hidden'}>
            <ExamSimulationView
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
              isActive={activeTab === 'exam-sim'}
              history={state.examSimulations}
              onSaveSimulation={handleSaveSimulation}
              onLogError={handleLogError}
              onModalVisibilityChange={setChildModalOpen}
            />
          </div>

          {activeTab === 'tone-gym' && (
            <ToneGymView
              allVocab={combinedVocab}
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
              onLogError={handleLogError}
            />
          )}

          {activeTab === 'grammar' && (
            <GrammarView
              toggles={state.toggles}
              audioSettings={state.audio}
              uiLang={state.uiLang}
            />
          )}
        </main>

        <footer className="border-t border-[var(--border)] bg-[var(--surface)]/75">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-1 px-4 py-4 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>Pīnyīn Studio {CURRENT_VERSION} · New Concept Chinese 1 (Lezioni 1–14)</span>
            <span className="font-mono-ui">100% materiale del corso · localStorage · offline SVG & MP3</span>
          </div>
        </footer>
      </div>

      {dataOpen && (
        <DataModal
          state={state}
          uiLang={state.uiLang}
          portableStatus={portableStatus}
          onClose={() => setDataOpen(false)}
          onImport={(next) => setState(next)}
          onResetProgress={() =>
            setState((prev) => ({
              ...prev,
              srs: {},
              completedExercises: {},
              examSimulations: [],
              errorLog: {},
            }))
          }
          onResetAll={() => setState(createDefaultState())}
          onOpenTutorial={() => {
            setDataOpen(false);
            setTutorialMode('steps');
            setTutorialOpen(true);
          }}
        />
      )}

      {tutorialOpen && (
        <TutorialModal
          initialMode={tutorialMode}
          onDontAskAgain={() => {
            markTutorialSeen();
            setTutorialSeenFlag(true);
          }}
          onClose={() => {
            setTutorialOpen(false);
          }}
        />
      )}
    </div>
  );
}
