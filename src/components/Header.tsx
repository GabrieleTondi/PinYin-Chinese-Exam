import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Database,
  Ear,
  ExternalLink,
  GraduationCap,
  Layers,
  Loader2,
  Map,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import type { ActiveTab, AudioSettings, DisplayToggles, ThemeMode, UiLang } from '../data/types';
import { getStrings } from '../i18n/strings';
import type { UpdateInfo } from '../utils/updater';
import { VoiceSelector } from './AudioButton';
import { SegmentedNav } from './SegmentedNav';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (t: ActiveTab) => void;
  toggles: DisplayToggles;
  onToggle: (key: keyof DisplayToggles) => void;
  audio: AudioSettings;
  onAudioChange: (a: AudioSettings) => void;
  theme: ThemeMode;
  onThemeToggle: () => void;
  uiLang: UiLang;
  onLangToggle: () => void;
  onOpenData: () => void;
  updateInfo: UpdateInfo;
  onApplyUpdate: () => void;
  onDismissUpdateError: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  toggles,
  onToggle,
  audio,
  onAudioChange,
  theme,
  onThemeToggle,
  uiLang,
  onLangToggle,
  onOpenData,
  updateInfo,
  onApplyUpdate,
  onDismissUpdateError,
}) => {
  const s = getStrings(uiLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isUpdateAvailable = updateInfo.status === 'available';
  const isUpdating = updateInfo.status === 'updating';
  const updateTooltip = isUpdateAvailable
    ? `${s.updater.availableTip}: ${updateInfo.latestVersion} (${updateInfo.currentVersion})`
    : isUpdating
    ? s.updater.updating
    : updateInfo.status === 'offline'
    ? `${s.updater.offline} · ${updateInfo.currentVersion}`
    : updateInfo.status === 'checking'
    ? s.updater.checking
    : `${s.updater.upToDate} (${updateInfo.currentVersion})`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'map', label: s.tabs.map, icon: <Map className="h-4 w-4" /> },
    { id: 'flashcards', label: s.tabs.flashcards, icon: <Layers className="h-4 w-4" /> },
    { id: 'exercises', label: s.tabs.exercises, icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'exam-sim', label: s.tabs.examSim, icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'tone-gym', label: s.tabs.toneGym, icon: <Ear className="h-4 w-4" /> },
    { id: 'grammar', label: s.tabs.grammar, icon: <BookOpen className="h-4 w-4" /> },
  ];

  const toggleKeys: Array<{ key: keyof DisplayToggles; label: string }> = [
    { key: 'showPinyin', label: s.toggles.pinyin },
    { key: 'showHanzi', label: s.toggles.hanzi },
    { key: 'colorTones', label: s.toggles.tones },
    { key: 'showTranslation', label: s.toggles.translation },
  ];

  return (
    <header className={`glass-chrome sticky top-0 z-30 ${scrolled ? 'is-scrolled' : ''}`}>
      {/* Row 1: Brand + Primary Nav + Utility */}
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--bg)]">
            <span className="font-hanzi text-base font-bold leading-none">拼</span>
          </div>
          <div className="hidden sm:block min-w-0">
            <div className="type-title text-[15px] font-bold leading-none truncate">{s.appName}</div>
            <div className="font-mono-ui text-[10px] text-[var(--ink-muted)] mt-0.5 truncate">
              NCC1 · L1–14
            </div>
          </div>
        </div>

        {/* Desktop nav — Apple Segmented Control with spring indicator */}
        <div className="hidden xl:flex">
          <SegmentedNav
            items={navItems}
            value={activeTab}
            onChange={onTabChange}
            ariaLabel="Primary"
          />
        </div>

        {/* Right utility controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <VoiceSelector settings={audio} onChange={onAudioChange} uiLang={uiLang} />
          <button
            type="button"
            onClick={isUpdateAvailable ? onApplyUpdate : undefined}
            disabled={!isUpdateAvailable || isUpdating}
            title={updateTooltip}
            aria-label={updateTooltip}
            className={`relative inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-all ${
              isUpdateAvailable
                ? 'pressable update-btn-glow border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer'
                : isUpdating
                ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)] cursor-wait'
                : 'border-[var(--border)] bg-[var(--surface)]/50 text-[var(--ink-muted)] opacity-55 cursor-default'
            }`}
          >
            {isUpdateAvailable && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[#22c55e]"
              />
            )}
            {isUpdating ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline whitespace-nowrap">
              {isUpdating ? s.updater.updating : s.updater.button}
            </span>
            {isUpdateAvailable && updateInfo.latestVersion && (
              <span className="hidden md:inline font-mono-ui text-[10px] opacity-90">
                {updateInfo.latestVersion}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onLangToggle}
            aria-label="Cambia lingua interfaccia"
            className="pressable inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 px-2.5 font-mono-ui text-xs font-semibold hover:border-[var(--border-strong)] cursor-pointer"
          >
            {uiLang === 'it' ? 'IT' : 'EN'}
          </button>
          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={theme === 'light' ? 'Attiva tema scuro' : 'Attiva tema chiaro'}
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 hover:border-[var(--border-strong)] cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenData}
            aria-label={s.data.title}
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Database className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Menu"
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 xl:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: Quick Display Toggles strip */}
      <div className="border-t border-[var(--glass-chrome-edge)]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2 overflow-x-auto no-scrollbar px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-1.5 shrink-0">
            {toggleKeys.map(({ key, label }) => {
              const on = toggles[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggle(key)}
                  aria-pressed={on}
                  className={`pressable inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    on
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)]/70 text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      on ? 'bg-[#dafa9c]' : 'bg-[var(--border-strong)]'
                    }`}
                  />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-3 font-mono-ui text-[11px] text-[var(--ink-muted)] shrink-0">
            <span className="tone-1">1¯</span>
            <span className="tone-2">2ˊ</span>
            <span className="tone-3">3ˇ</span>
            <span className="tone-4">4ˋ</span>
            <span className="tone-5">5·</span>
            <span className="ml-1 border-l border-[var(--border)] pl-3">{s.examBadge}</span>
          </div>
        </div>
      </div>

      {/* Dismissible Update Error Strip */}
      {updateInfo.status === 'error' && updateInfo.error && (
        <div className="border-t border-[var(--status-forget)]/35 bg-[var(--status-forget-bg)] text-[var(--status-forget)]">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
            <span className="font-medium">
              {s.updater.errorPrefix}: {updateInfo.error}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={updateInfo.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
              >
                {s.updater.openRelease}
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={onDismissUpdateError}
                aria-label={s.updater.dismiss}
                className="rounded p-0.5 hover:bg-black/10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="glass-sheet border-x-0 border-b-0 px-4 py-3 xl:hidden">
          <nav className="grid grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setMenuOpen(false);
                  }}
                  className={`pressable flex h-12 items-center gap-3 rounded-xl border px-3.5 text-sm font-medium cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-semibold'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)]/80 text-[var(--ink-muted)]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
