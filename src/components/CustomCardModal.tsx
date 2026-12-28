import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { CustomCategory, UiLang, VocabItem } from '../data/types';
import { BUILTIN_CATEGORIES } from '../data/categories';
import { alignHanziToTones } from '../utils/pinyin';
import { getStrings } from '../i18n/strings';
import { PinyinInput } from './PinyinInput';
import { HanziStrokeCard } from './HanziStrokeCard';
import { FluidSheet } from './FluidSheet';

interface CustomCardModalProps {
  initialCard?: VocabItem;
  customCategories: CustomCategory[];
  strokeOverrides: Record<string, number>;
  uiLang: UiLang;
  onSave: (card: VocabItem, newCategory?: CustomCategory, newStrokeOverrides?: Record<string, number>) => void;
  onClose: () => void;
}

export const CustomCardModal: React.FC<CustomCardModalProps> = ({
  initialCard,
  customCategories,
  strokeOverrides,
  uiLang,
  onSave,
  onClose,
}) => {
  const s = getStrings(uiLang);
  const [pinyin, setPinyin] = useState(initialCard?.pinyin ?? '');
  const [hanzi, setHanzi] = useState(initialCard?.hanzi ?? '');
  const [meaningEn, setMeaningEn] = useState(initialCard?.meaningEn ?? '');
  const [meaningIt, setMeaningIt] = useState(initialCard?.meaningIt ?? '');
  const [category, setCategory] = useState(initialCard?.category ?? 'greetings');
  const [newCatName, setNewCatName] = useState('');
  const [lesson, setLesson] = useState<number>(initialCard?.lesson ?? 0);
  const [note, setNote] = useState(initialCard?.mnemonicHintIt ?? initialCard?.mnemonicHintEn ?? '');
  const [localStrokes, setLocalStrokes] = useState<Record<string, number>>({});
  const [err, setErr] = useState('');

  const aligned = hanzi.trim() ? alignHanziToTones(hanzi.trim(), pinyin.trim()).filter((x) => x.isHanzi) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinyin.trim() || (!meaningEn.trim() && !meaningIt.trim())) {
      setErr(s.customCard.requiredErr);
      return;
    }

    let finalCat = category;
    let createdCat: CustomCategory | undefined;
    if (newCatName.trim()) {
      const catId = 'custom-' + newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      createdCat = { id: catId, labelIt: newCatName.trim(), labelEn: newCatName.trim() };
      finalCat = catId;
    }

    const card: VocabItem = {
      id: initialCard?.id ?? `custom-${Date.now()}`,
      pinyin: pinyin.trim(),
      hanzi: hanzi.trim() || pinyin.trim(),
      meaningEn: meaningEn.trim() || meaningIt.trim(),
      meaningIt: meaningIt.trim() || meaningEn.trim(),
      category: finalCat,
      lesson,
      mnemonicHintIt: note.trim() || undefined,
      mnemonicHintEn: note.trim() || undefined,
      isCustom: true,
    };

    onSave(card, createdCat, Object.keys(localStrokes).length > 0 ? localStrokes : undefined);
    onClose();
  };

  return (
    <FluidSheet ariaLabel={initialCard ? s.customCard.titleEdit : s.customCard.titleNew} onClose={onClose} maxWidthClass="max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-1 min-h-0 flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
          <h2 className="text-lg font-bold tracking-tight">
            {initialCard ? s.customCard.titleEdit : s.customCard.titleNew}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.data.close}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cc-pinyin" className="text-xs font-semibold text-[var(--ink)]">
              {s.customCard.pinyin} *
            </label>
            <PinyinInput id="cc-pinyin" value={pinyin} onChange={setPinyin} showBarDefault />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cc-hanzi" className="text-xs font-semibold text-[var(--ink)]">
              {s.customCard.hanzi}
            </label>
            <input
              id="cc-hanzi"
              type="text"
              value={hanzi}
              onChange={(e) => setHanzi(e.target.value)}
              placeholder="es. 你好"
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 font-hanzi text-base"
            />
          </div>

          {aligned.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--ink-muted)]">{s.customCard.strokePick}</div>
              <div className="flex flex-wrap gap-2">
                {aligned.map((ch, idx) => {
                  const key = `${ch.char}:${ch.tone}`;
                  return (
                    <HanziStrokeCard
                      key={`${ch.char}-${idx}`}
                      char={ch.char}
                      syllable={ch.syllable}
                      tone={ch.tone}
                      overrideIndex={localStrokes[key] ?? strokeOverrides[key]}
                      onSelectStroke={(sIdx) => setLocalStrokes((prev) => ({ ...prev, [key]: sIdx }))}
                      uiLang={uiLang}
                      size={80}
                    />
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="cc-en" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.meaningEn}
              </label>
              <input
                id="cc-en"
                type="text"
                value={meaningEn}
                onChange={(e) => setMeaningEn(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cc-it" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.meaningIt}
              </label>
              <input
                id="cc-it"
                type="text"
                value={meaningIt}
                onChange={(e) => setMeaningIt(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="cc-cat" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.category}
              </label>
              <select
                id="cc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              >
                {BUILTIN_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {uiLang === 'it' ? c.labelIt : c.labelEn}
                  </option>
                ))}
                {customCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {uiLang === 'it' ? c.labelIt : c.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cc-newcat" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.newCategory}
              </label>
              <input
                id="cc-newcat"
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="es. Esame Orale"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="cc-lesson" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.lesson}
              </label>
              <select
                id="cc-lesson"
                value={lesson}
                onChange={(e) => setLesson(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              >
                <option value={0}>Extra / Slide</option>
                {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    Lesson {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="cc-note" className="text-xs font-semibold text-[var(--ink)]">
                {s.customCard.note}
              </label>
              <input
                id="cc-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="es. Il tratto obliquo ricorda il 4° tono..."
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>

          {err && (
            <div className="rounded-lg bg-[var(--status-forget-bg)] px-3 py-2 text-xs font-medium text-[var(--status-forget)]">
              {err}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
          <button type="button" onClick={onClose} className="btn-secondary px-4 text-sm">
            {s.data.cancel}
          </button>
          <button type="submit" className="btn-primary px-5 text-sm">
            {s.customCard.save}
          </button>
        </div>
      </form>
    </FluidSheet>
  );
};
