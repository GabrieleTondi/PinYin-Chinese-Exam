import type { AppState } from '../data/types';

export const STORAGE_KEY = 'cinese_ncc1_studio_v1';
export const TUTORIAL_SEEN_KEY = 'cinese_ncc1_tutorial_seen_v1';

export function hasSeenTutorial(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markTutorialSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // quota or private mode
  }
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    srs: {},
    completedExercises: {},
    customCards: [],
    customCategories: [],
    strokeOverrides: {},
    toggles: {
      showHanzi: true,
      showPinyin: true,
      colorTones: true,
      showTranslation: true,
    },
    audio: {
      mode: 'alternating',
      specificVoiceUri: null,
      rate: 1.0,
    },
    flashcardPrefs: {
      deckMode: 'ebbinghaus',
      specialDeck: 'due',
      selectedLesson: 1,
      selectedCategory: 'professions',
      promptDir: 'zh_to_en',
      skipMastered: true,
    },
    theme: 'light',
    uiLang: 'it',
    errorLog: {},
  };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      toggles: { ...def.toggles, ...(parsed.toggles ?? {}) },
      audio: { ...def.audio, ...(parsed.audio ?? {}) },
      flashcardPrefs: { ...def.flashcardPrefs, ...(parsed.flashcardPrefs ?? {}) },
      srs: parsed.srs ?? {},
      completedExercises: parsed.completedExercises ?? {},
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
      strokeOverrides: parsed.strokeOverrides ?? {},
      errorLog: parsed.errorLog ?? {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota or private mode
  }
}

export function exportStateJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `pinyin-studio-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedState(text: string): AppState | null {
  try {
    const parsed = JSON.parse(text) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      toggles: { ...def.toggles, ...(parsed.toggles ?? {}) },
      audio: { ...def.audio, ...(parsed.audio ?? {}) },
      flashcardPrefs: { ...def.flashcardPrefs, ...(parsed.flashcardPrefs ?? {}) },
      srs: parsed.srs && typeof parsed.srs === 'object' ? parsed.srs : {},
      completedExercises: parsed.completedExercises && typeof parsed.completedExercises === 'object' ? parsed.completedExercises : {},
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
      strokeOverrides: parsed.strokeOverrides && typeof parsed.strokeOverrides === 'object' ? parsed.strokeOverrides : {},
      errorLog: parsed.errorLog && typeof parsed.errorLog === 'object' ? parsed.errorLog : {},
    };
  } catch {
    return null;
  }
}
