import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { AudioSettings, DisplayToggles, UiLang, VocabItem } from '../data/types';
import { VERIFIED_TONE_MATRIX } from '../data/tonePairs';
import { ARTICULATION_TABLE, COMBO_MATRICES, FINAL_GROUPS } from '../data/phoneticsData';
import { THREE_WORD_LISTENING_ITEMS } from '../data/examSets';
import { generateToneDistractors } from '../utils/pinyin';
import { speakChinese } from '../utils/audio';
import { getStrings } from '../i18n/strings';
import { AudioButton } from './AudioButton';
import { InteractiveSentence } from './InteractiveSentence';
import { TonePinyin } from './ToneText';
import { SegmentedNav } from './SegmentedNav';

interface ToneGymViewProps {
  allVocab: VocabItem[];
  toggles: DisplayToggles;
  audioSettings: AudioSettings;
  uiLang: UiLang;
  onLogError: (key: string, label: string) => void;
}

type GymTab = 'discrim' | 'three-words' | 'matrix' | 'phonetics';

export const ToneGymView: React.FC<ToneGymViewProps> = ({
  allVocab,
  toggles,
  audioSettings,
  uiLang,
  onLogError,
}) => {
  const s = getStrings(uiLang);
  const [subTab, setSubTab] = useState<GymTab>('discrim');
  const showPy = toggles.showPinyin || !toggles.showHanzi;

  // Sub-tab 1: Tone & Accent-position Discrimination
  const pool = useMemo(
    () => allVocab.filter((v) => !v.isCustom && v.pinyin.trim().length > 0 && v.lesson >= 1),
    [allVocab],
  );
  const [dSeed, setDSeed] = useState(0);
  const [dPick, setDPick] = useState<string | null>(null);
  const [dStats, setDStats] = useState({ ok: 0, total: 0 });
  const currentWord = pool[(dSeed * 17 + 3) % pool.length];
  const dOptions = useMemo(
    () => (currentWord ? generateToneDistractors(currentWord.pinyin, dSeed) : []),
    [currentWord, dSeed],
  );

  // Sub-tab 2: 3 Words inside spoken sentence
  const [twIdx, setTwIdx] = useState(0);
  const [twSelected, setTwSelected] = useState<string[]>([]);
  const [twChecked, setTwChecked] = useState(false);
  const twItem = THREE_WORD_LISTENING_ITEMS[twIdx % THREE_WORD_LISTENING_ITEMS.length];
  const twBank = useMemo(() => {
    const merged = [...twItem.correctWords, ...twItem.distractorWords];
    for (let i = merged.length - 1; i > 0; i--) {
      const j = (twIdx * 11 + i * 5 + 2) % (i + 1);
      [merged[i], merged[j]] = [merged[j], merged[i]];
    }
    return merged;
  }, [twItem, twIdx]);

  // Sub-tab 3: Active Tone Matrix cell note
  const [activeMatrixIdx, setActiveMatrixIdx] = useState<number | null>(null);

  // Sub-tab 4: Phonetics matrix selector
  const [activeComboId, setActiveComboId] = useState(COMBO_MATRICES[0].id);
  const activeCombo = COMBO_MATRICES.find((m) => m.id === activeComboId) ?? COMBO_MATRICES[0];

  const handleToggleWord = (zh: string) => {
    if (twChecked) return;
    setTwSelected((prev) => {
      if (prev.includes(zh)) return prev.filter((x) => x !== zh);
      if (prev.length >= 3) return prev;
      return [...prev, zh];
    });
  };

  const correctSet = new Set(twItem.correctWords.map((w) => w.zh));
  const twAllRight = twChecked && twSelected.length === 3 && twSelected.every((w) => correctSet.has(w));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{s.toneGym.title}</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-2xl">{s.toneGym.sub}</p>
      </div>

      {/* Sub-navigation — Apple Segmented Control with spring indicator */}
      <div className="overflow-x-auto no-scrollbar pb-0.5">
        <SegmentedNav
          items={[
            { id: 'discrim', label: s.toneGym.tabDiscrim },
            { id: 'three-words', label: s.toneGym.tabThreeWords },
            { id: 'matrix', label: s.toneGym.tabMatrix },
            { id: 'phonetics', label: s.toneGym.tabPhonetics },
          ]}
          value={subTab}
          onChange={setSubTab}
          ariaLabel={s.toneGym.title}
          accentPill
        />
      </div>

      {/* 1. Tone & Accent Placement Discrimination */}
      {subTab === 'discrim' && currentWord && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="surface-card p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[var(--ink-muted)] max-w-md">{s.toneGym.discrimDesc}</p>
              <span className="font-mono-ui rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs">
                {dStats.ok} / {dStats.total}
              </span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-6">
              <AudioButton text={currentWord.hanzi} settings={audioSettings} uiLang={uiLang} />
              <div className="text-xs text-[var(--ink-muted)]">
                L{currentWord.lesson}
                {toggles.showTranslation ? ` · ${uiLang === 'it' ? currentWord.meaningIt : currentWord.meaningEn}` : ''}
              </div>
              {dPick && toggles.showHanzi && (
                <div className="font-hanzi text-2xl font-bold">{currentWord.hanzi}</div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {dOptions.map((opt) => {
                const chosen = dPick === opt.pinyin;
                const cls = dPick
                  ? opt.isCorrect
                    ? 'border-[var(--status-known)] bg-[var(--status-known-bg)]'
                    : chosen
                    ? 'border-[var(--status-forget)] bg-[var(--status-forget-bg)]'
                    : 'opacity-50 border-[var(--border)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]';
                return (
                  <button
                    key={opt.pinyin}
                    type="button"
                    disabled={!!dPick}
                    onClick={() => {
                      setDPick(opt.pinyin);
                      setDStats((st) => ({ ok: st.ok + (opt.isCorrect ? 1 : 0), total: st.total + 1 }));
                      if (!opt.isCorrect) onLogError(`tone-${currentWord.id}`, currentWord.pinyin);
                    }}
                    className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-4 py-3 text-center cursor-pointer transition-colors ${cls}`}
                  >
                    <span className="text-xl font-bold">
                      {dPick ? (
                        <TonePinyin pinyin={opt.pinyin} colorTones={toggles.colorTones} />
                      ) : (
                        opt.pinyin
                      )}
                    </span>
                    {dPick && (chosen || opt.isCorrect) && (
                      <span className="mt-1 text-[11px] leading-snug text-[var(--ink)]">
                        {uiLang === 'it' ? opt.reasonIt : opt.reasonEn}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {dPick && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDPick(null);
                    setDSeed((x) => x + 1);
                  }}
                  className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  {s.toneGym.nextRound}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs leading-relaxed">
            <div className="font-semibold mb-1">{s.toneGym.accentRuleTitle}</div>
            <p className="text-[var(--ink-muted)]">{s.toneGym.accentRuleBody}</p>
          </div>
        </div>
      )}

      {/* 2. Recognize 3 words inside the spoken sentence */}
      {subTab === 'three-words' && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="surface-card p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[var(--ink-muted)]">{s.toneGym.threeWordsDesc}</p>
              <span className="font-mono-ui rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs">
                {s.toneGym.selectedCount}: {twSelected.length}/3
              </span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-6 px-4">
              <AudioButton text={twItem.sentenceZh} settings={audioSettings} uiLang={uiLang} />
              <span className="font-mono-ui text-xs text-[var(--ink-muted)]">L{twItem.lesson}</span>
              {twChecked && (
                <div className="mt-2 w-full text-center space-y-1.5 border-t border-[var(--border)] pt-3">
                  <div className="flex justify-center">
                    <InteractiveSentence
                      zh={twItem.sentenceZh}
                      pinyin={twItem.sentencePinyin}
                      toggles={toggles}
                      audioSettings={audioSettings}
                      uiLang={uiLang}
                      size="md"
                    />
                  </div>
                  {toggles.showPinyin && (
                    <div className="text-sm font-semibold">
                      <TonePinyin pinyin={twItem.sentencePinyin} colorTones={toggles.colorTones} />
                    </div>
                  )}
                  {toggles.showTranslation && (
                    <div className="text-xs text-[var(--ink-muted)]">{twItem.sentenceEn} · {twItem.sentenceIt}</div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {twBank.map((w) => {
                const isSel = twSelected.includes(w.zh);
                const isRight = correctSet.has(w.zh);
                let cls = 'border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)]';
                if (!twChecked && isSel) {
                  cls = 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]';
                } else if (twChecked) {
                  if (isRight) cls = 'border-[var(--status-known)] bg-[var(--status-known-bg)] text-[var(--status-known)]';
                  else if (isSel && !isRight) cls = 'border-[var(--status-forget)] bg-[var(--status-forget-bg)] text-[var(--status-forget)]';
                  else cls = 'opacity-45 border-[var(--border)] bg-[var(--surface)]';
                }
                return (
                  <button
                    key={w.zh}
                    type="button"
                    onClick={() => handleToggleWord(w.zh)}
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-center cursor-pointer transition-colors ${cls}`}
                  >
                    {showPy && <span className="text-base font-bold">{w.pinyin}</span>}
                    {toggles.showHanzi && <span className="font-hanzi text-xs opacity-80">{w.zh}</span>}
                  </button>
                );
              })}
            </div>

            {twChecked && (
              <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                twAllRight
                  ? 'bg-[var(--status-known-bg)] text-[var(--status-known)]'
                  : 'bg-[var(--status-forget-bg)] text-[var(--status-forget)]'
              }`}>
                {twAllRight ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {twAllRight ? s.exercises.correct : s.exercises.wrong}
              </div>
            )}

            <div className="flex justify-end gap-2">
              {!twChecked ? (
                <button
                  type="button"
                  disabled={twSelected.length !== 3}
                  onClick={() => {
                    setTwChecked(true);
                    const ok = twSelected.every((w) => correctSet.has(w));
                    if (!ok) onLogError(twItem.id, twItem.sentencePinyin);
                  }}
                  className="btn-primary px-6 text-sm"
                >
                  {s.toneGym.verifySelection}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTwChecked(false);
                    setTwSelected([]);
                    setTwIdx((i) => i + 1);
                  }}
                  className="btn-primary inline-flex items-center gap-2 px-5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  {s.toneGym.nextRound}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Tone-Pair Matrix 4x5 + Sandhi */}
      {subTab === 'matrix' && (
        <div className="space-y-6">
          <div className="surface-card p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-lg font-bold">{s.toneGym.matrixTitle}</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{s.toneGym.matrixSub}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-separate border-spacing-1.5">
                <thead>
                  <tr>
                    <th className="p-2 text-left font-mono-ui text-xs text-[var(--ink-muted)]">1° \ 2°</th>
                    {[
                      { t: 1, lbl: '1 (¯)' },
                      { t: 2, lbl: '2 (ˊ)' },
                      { t: 3, lbl: '3 (ˇ)' },
                      { t: 4, lbl: '4 (ˋ)' },
                      { t: 5, lbl: '5 (·)' },
                    ].map((h) => (
                      <th key={h.t} className={`p-2 text-center font-mono-ui text-xs font-bold tone-${h.t}`}>
                        {h.lbl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {([1, 2, 3, 4] as const).map((rTone) => (
                    <tr key={rTone}>
                      <td className={`p-2 font-mono-ui text-xs font-bold whitespace-nowrap tone-${rTone}`}>
                        {rTone} ({['¯', 'ˊ', 'ˇ', 'ˋ'][rTone - 1]})
                      </td>
                      {([1, 2, 3, 4, 5] as const).map((cTone) => {
                        const cellIdx = VERIFIED_TONE_MATRIX.findIndex((c) => c.first === rTone && c.second === cTone);
                        const cell = VERIFIED_TONE_MATRIX[cellIdx];
                        if (!cell) return <td key={cTone} />;
                        const active = activeMatrixIdx === cellIdx;
                        return (
                          <td key={cTone} className="p-0">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMatrixIdx(cellIdx);
                                speakChinese({ text: cell.hanzi, settings: audioSettings });
                              }}
                              className={`flex w-full min-h-[78px] flex-col items-center justify-center rounded-xl border p-2 text-center transition-colors cursor-pointer ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                              }`}
                            >
                              {showPy && (
                                <div className="text-sm font-bold">
                                  <TonePinyin pinyin={cell.pinyin} colorTones={toggles.colorTones} />
                                </div>
                              )}
                              {toggles.showHanzi && <div className="font-hanzi text-sm text-[var(--ink-muted)]">{cell.hanzi}</div>}
                              {toggles.showTranslation && (
                                <div className="text-[11px] text-[var(--ink-muted)] truncate max-w-full">
                                  {uiLang === 'it' ? cell.meaningIt : cell.meaningEn}
                                </div>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              {
                title: '不 (bù) + 4° → bú',
                descIt: 'Davanti a qualsiasi sillaba di 4° tono, bù diventa bú (2° tono).',
                descEn: 'Before any 4th-tone syllable, bù changes to bú (2nd tone).',
                ex: 'bú shì · bú kèqi · bú zài · bú lèi',
                zh: '不是不客气不在不累',
              },
              {
                title: '一 (yī) + 4° → yí',
                descIt: 'Davanti al 4° tono (o 个 neutro), yī si pronuncia yí (2° tono).',
                descEn: 'Before a 4th tone (or 个), yī shifts to yí (2nd tone).',
                ex: 'yí ge jiějie · yí ge gēge',
                zh: '一个姐姐',
              },
              {
                title: '3° + 3° → 2° + 3°',
                descIt: 'Due terzi toni vicini si leggono come 2° + 3° (la grafia resta 3°+3°!).',
                descEn: 'Two 3rd tones in a row sound like 2nd + 3rd (written as 3rd+3rd!).',
                ex: 'nǐ hǎo (spoken: ní hǎo)',
                zh: '你好',
              },
            ].map((rule) => (
              <div key={rule.title} className="surface-card p-4 space-y-2">
                <div className="font-mono-ui text-sm font-bold">{rule.title}</div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {uiLang === 'it' ? rule.descIt : rule.descEn}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold">
                    <TonePinyin pinyin={rule.ex} colorTones={toggles.colorTones} />
                  </span>
                  <button
                    type="button"
                    aria-label="Ascolta esempio"
                    onClick={() => speakChinese({ text: rule.zh, settings: audioSettings })}
                    className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--surface)] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Phonetics Tables (Slides 1–8) */}
      {subTab === 'phonetics' && (
        <div className="space-y-6">
          {/* Articulation table (Slide 5) */}
          <div className="surface-card p-4 sm:p-5 space-y-3">
            <h2 className="text-lg font-bold">{s.toneGym.initialsTitle}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--ink-muted)]">
                    <th className="py-2 pr-3">Luogo / Place</th>
                    <th className="py-2 pr-3">本音 (Base)</th>
                    <th className="py-2">呼读音 (Pronuncia cliccabile)</th>
                  </tr>
                </thead>
                <tbody>
                  {ARTICULATION_TABLE.map((row) => (
                    <tr key={row.placeZh} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-2.5 pr-3">
                        <span className="font-hanzi font-semibold mr-2">{row.placeZh}</span>
                        <span className="text-xs text-[var(--ink-muted)]">{uiLang === 'it' ? row.placeIt : row.placeEn}</span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono-ui font-medium">{row.initials.join('  ')}</td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {row.naming.map((syl) => (
                            <button
                              key={syl}
                              type="button"
                              onClick={() => speakChinese({ text: syl, settings: audioSettings })}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-ui text-xs hover:border-[var(--accent)] cursor-pointer"
                            >
                              {syl}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4 Final Groups (Slide 6) */}
          <div className="surface-card p-4 sm:p-5 space-y-3">
            <h2 className="text-lg font-bold">{s.toneGym.finalsTitle}</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {FINAL_GROUPS.map((g) => (
                <div key={g.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
                  <div className="text-xs font-semibold text-[var(--ink-muted)]">{uiLang === 'it' ? g.titleIt : g.titleEn}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => speakChinese({ text: g.speakMap?.[f] || f, settings: audioSettings })}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono-ui text-xs font-medium hover:border-[var(--accent)] cursor-pointer"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Initial + Final Matrices */}
          <div className="surface-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold">{s.toneGym.combosTitle}</h2>
              <div className="flex flex-wrap gap-1.5">
                {COMBO_MATRICES.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveComboId(m.id)}
                    className={`h-8 rounded-lg border px-2.5 font-mono-ui text-xs cursor-pointer ${
                      activeComboId === m.id
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    M{i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs font-medium text-[var(--ink-muted)]">
              {uiLang === 'it' ? activeCombo.titleIt : activeCombo.titleEn}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1 text-center font-mono-ui text-xs">
                <thead>
                  <tr>
                    <th className="p-1.5 text-[var(--ink-muted)]">I \ F</th>
                    {activeCombo.finals.map((f) => (
                      <th key={f} className="p-1.5 font-semibold">{f}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeCombo.rows.map((row) => (
                    <tr key={row.initial}>
                      <td className="p-1.5 font-bold text-[var(--ink-muted)]">{row.initial}</td>
                      {row.cells.map((cell, ci) => (
                        <td key={ci} className="p-0">
                          {cell ? (
                            <button
                              type="button"
                              onClick={() => speakChinese({ text: cell, settings: audioSettings })}
                              className="w-full min-w-[46px] rounded-md border border-[var(--border)] bg-[var(--surface)] py-1.5 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                            >
                              {cell}
                            </button>
                          ) : (
                            <span className="text-[var(--border-strong)]">·</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
