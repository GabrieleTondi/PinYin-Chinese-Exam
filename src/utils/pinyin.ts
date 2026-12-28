export interface ParsedSyllable {
  raw: string;
  base: string; // letters without tone marks (ü preserved)
  tone: 1 | 2 | 3 | 4 | 5;
  vowelIndex: number; // index inside raw where tone mark sits (-1 for tone 5)
  isSandhiCandidate?: boolean;
}

const TONE_MAP: Record<string, [string, 1 | 2 | 3 | 4]> = {
  ā: ['a', 1], á: ['a', 2], ǎ: ['a', 3], à: ['a', 4],
  ē: ['e', 1], é: ['e', 2], ě: ['e', 3], è: ['e', 4],
  ī: ['i', 1], í: ['i', 2], ǐ: ['i', 3], ì: ['i', 4],
  ō: ['o', 1], ó: ['o', 2], ǒ: ['o', 3], ò: ['o', 4],
  ū: ['u', 1], ú: ['u', 2], ǔ: ['u', 3], ù: ['u', 4],
  ǖ: ['ü', 1], ǘ: ['ü', 2], ǚ: ['ü', 3], ǜ: ['ü', 4],
  Ā: ['A', 1], Á: ['A', 2], Ǎ: ['A', 3], À: ['A', 4],
  Ē: ['E', 1], É: ['E', 2], Ě: ['E', 3], È: ['E', 4],
  Ī: ['I', 1], Í: ['I', 2], Ǐ: ['I', 3], Ì: ['I', 4],
  Ō: ['O', 1], Ó: ['O', 2], Ǒ: ['O', 3], Ò: ['O', 4],
  Ū: ['U', 1], Ú: ['U', 2], Ǔ: ['U', 3], Ù: ['U', 4],
  Ǖ: ['Ü', 1], Ǘ: ['Ü', 2], Ǚ: ['Ü', 3], Ǜ: ['Ü', 4],
};

export const VOWEL_TONES: Record<string, [string, string, string, string]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
  A: ['Ā', 'Á', 'Ǎ', 'À'],
  E: ['Ē', 'É', 'Ě', 'È'],
  I: ['Ī', 'Í', 'Ǐ', 'Ì'],
  O: ['Ō', 'Ó', 'Ǒ', 'Ò'],
  U: ['Ū', 'Ú', 'Ǔ', 'Ù'],
  Ü: ['Ǖ', 'Ǘ', 'Ǚ', 'Ǜ'],
};

export const TONE_BAR_ROWS = [
  ['ā', 'á', 'ǎ', 'à'],
  ['ē', 'é', 'ě', 'è'],
  ['ī', 'í', 'ǐ', 'ì'],
  ['ō', 'ó', 'ǒ', 'ò'],
  ['ū', 'ú', 'ǔ', 'ù'],
  ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
];

/** Exact Pinyin tone mark placement rule: a > o > e > i/u/ü; iu -> u; ui -> i */
export function getToneVowelIndex(base: string): number {
  const lower = base.toLowerCase();
  const idxA = lower.indexOf('a');
  if (idxA !== -1) return idxA;
  const idxO = lower.indexOf('o');
  if (idxO !== -1) return idxO;
  const idxE = lower.indexOf('e');
  if (idxE !== -1) return idxE;
  if (lower.includes('iu')) return lower.indexOf('u');
  if (lower.includes('ui')) return lower.indexOf('i');
  for (let i = lower.length - 1; i >= 0; i--) {
    if ('iuü'.includes(lower[i])) return i;
  }
  return -1;
}

export function applyToneToSyllable(syllable: string, tone: 1 | 2 | 3 | 4 | 5): string {
  const clean = stripTones(syllable);
  if (tone === 5) return clean;
  const idx = getToneVowelIndex(clean);
  if (idx === -1) return clean;
  const ch = clean[idx];
  const rep = VOWEL_TONES[ch]?.[tone - 1];
  if (!rep) return clean;
  return clean.slice(0, idx) + rep + clean.slice(idx + 1);
}

export function stripTones(str: string): string {
  let out = '';
  for (const ch of str) {
    out += TONE_MAP[ch] ? TONE_MAP[ch][0] : ch;
  }
  return out;
}

/** Converts live typed pinyin like "ni3 hao3", "lv4", "lu:4", "ma5" into tone-marked Unicode pinyin */
export function convertToneNumbers(input: string): string {
  // Replace u:/U: and v/V in pinyin syllables (like lv, nv)
  let s = input
    .replace(/([nlNL])v/g, (_, c) => c + 'ü')
    .replace(/u:/g, 'ü')
    .replace(/U:/g, 'Ü');

  // Convert syllable followed by digit 1-5
  s = s.replace(/([A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]+)([1-5])/g, (_, rawSyl: string, num: string) => {
    const tone = Number(num) as 1 | 2 | 3 | 4 | 5;
    // Handle multi-syllable joined before digit (rare), only touch last vowel cluster if safe
    const clean = stripTones(rawSyl);
    const vowelRunMatch = clean.match(/([bcdfghjklmnpqrstwxyzBCDFGHJKLMNPQRSTWXYZ]{0,2}[aeiouüAEIOUÜ]+(?:ng|n|r)?)$/);
    if (vowelRunMatch && vowelRunMatch.index !== undefined && vowelRunMatch.index > 0) {
      const head = rawSyl.slice(0, vowelRunMatch.index);
      const tail = vowelRunMatch[1];
      return head + applyToneToSyllable(tail, tone);
    }
    return applyToneToSyllable(rawSyl, tone);
  });
  return s;
}

/** Splits a phrase into whitespace/punctuation/syllable tokens preserving separators for rendering */
export function tokenizePinyin(pinyin: string): Array<{ text: string; isSyllable: boolean; tone: 1 | 2 | 3 | 4 | 5 }> {
  const re = /([A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]+)|([^A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]+)/g;
  const out: Array<{ text: string; isSyllable: boolean; tone: 1 | 2 | 3 | 4 | 5 }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(pinyin)) !== null) {
    if (m[1]) {
      const word = m[1];
      // If a word has multiple tone marks (compound written without space, e.g. Zhōngguórén), split per syllable
      const sub = splitCompoundPinyin(word);
      for (const syl of sub) {
        out.push({ text: syl.raw, isSyllable: true, tone: syl.tone });
      }
    } else if (m[2]) {
      out.push({ text: m[2], isSyllable: false, tone: 5 });
    }
  }
  return out;
}

/** Splits joined multi-syllable pinyin words (like "Zhōngguórén", "xǐhuan", "shénme") into individual syllables */
export function splitCompoundPinyin(word: string): ParsedSyllable[] {
  const re =
    /(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?(?:iang|iong|uang|ueng|iao|uai|ian|uan|üan|ing|ong|eng|ang|uai|uei|iou|uen|ai|ei|ao|ou|ia|ie|iu|ua|uo|ui|ue|üe|an|en|in|un|ün|er|a|o|e|i|u|ü|Ā|Á|Ǎ|À|[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ])+(?:ng|n|r(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?/gi;
  // Robust syllable regex matching optional initial + final containing at least one vowel (possibly tone-marked)
  const V = '[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜAEIOUÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]';
  const sylRe = new RegExp(
    `(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsrywZHCHBPMFDTNLGKHJQXZCSRYW])?${V}+(?:ng(?=${'[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜAEIOUÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]|$'})|n(?=${'[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜAEIOUÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛg]|$'})|r(?=${'[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜAEIOUÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]|$'}))?`,
    'g',
  );
  void re;
  const matches = word.match(sylRe);
  if (!matches || matches.join('').length !== word.length) {
    return [parseSingleSyllable(word)];
  }
  return matches.map(parseSingleSyllable);
}

export function parseSingleSyllable(raw: string): ParsedSyllable {
  let tone: 1 | 2 | 3 | 4 | 5 = 5;
  let vowelIndex = -1;
  let base = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (TONE_MAP[ch]) {
      base += TONE_MAP[ch][0];
      if (tone === 5) {
        tone = TONE_MAP[ch][1];
        vowelIndex = i;
      }
    } else {
      base += ch;
    }
  }
  return { raw, base, tone, vowelIndex };
}

export function parsePinyinSyllables(pinyin: string): ParsedSyllable[] {
  return tokenizePinyin(pinyin)
    .filter((t) => t.isSyllable)
    .map((t) => parseSingleSyllable(t.text));
}

export function isHanziChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 0x4e00 && code <= 0x9fff;
}

/** Aligns each Hanzi character in `hanzi` to its corresponding syllable tone from `pinyin` */
export function alignHanziToTones(hanzi: string, pinyin: string): Array<{ char: string; isHanzi: boolean; tone: 1 | 2 | 3 | 4 | 5; syllable: string }> {
  const syls = parsePinyinSyllables(pinyin);
  const out: Array<{ char: string; isHanzi: boolean; tone: 1 | 2 | 3 | 4 | 5; syllable: string }> = [];
  let sIdx = 0;
  for (const ch of Array.from(hanzi)) {
    if (isHanziChar(ch)) {
      const syl = syls[sIdx];
      // Handle erhua (哪儿 -> nǎr) sharing one syllable
      if (ch === '儿' && sIdx > 0 && syls[sIdx - 1]?.base.toLowerCase().endsWith('r') && !syl) {
        out.push({ char: ch, isHanzi: true, tone: syls[sIdx - 1].tone, syllable: 'r' });
      } else {
        out.push({
          char: ch,
          isHanzi: true,
          tone: syl ? syl.tone : 5,
          syllable: syl ? syl.raw : '',
        });
        sIdx++;
      }
    } else {
      out.push({ char: ch, isHanzi: false, tone: 5, syllable: '' });
    }
  }
  return out;
}

export function normalizePinyinForCompare(s: string, keepTones: boolean): string {
  const converted = convertToneNumbers(s.trim().toLowerCase());
  const cleaned = converted
    .replace(/[’'`"“”‘’，。？！、；：,.?!;:—…()（）\[\]\s/]+/g, '')
    .replace(/v/g, 'ü');
  return keepTones ? cleaned : stripTones(cleaned);
}

export interface PinyinValidationResult {
  exactMatch: boolean;
  toneMismatch: boolean;
  sandhiHintIt?: string;
  sandhiHintEn?: string;
  normalizedUser: string;
  expectedDisplay: string;
}

/** Validates user pinyin strictly with tones, plus helpful sandhi coaching (e.g., bù -> bú before 4th tone) */
export function validatePinyinAnswer(userInput: string, acceptedAnswers: string[]): PinyinValidationResult {
  const userWithTones = normalizePinyinForCompare(userInput, true);
  const userNoTones = normalizePinyinForCompare(userInput, false);
  const expectedDisplay = acceptedAnswers[0] ?? '';

  for (const ans of acceptedAnswers) {
    if (userWithTones === normalizePinyinForCompare(ans, true)) {
      return { exactMatch: true, toneMismatch: false, normalizedUser: userWithTones, expectedDisplay: ans };
    }
  }

  // Check if letters match and only tones/accent placement differ
  for (const ans of acceptedAnswers) {
    if (userNoTones && userNoTones === normalizePinyinForCompare(ans, false)) {
      let sandhiHintIt: string | undefined;
      let sandhiHintEn: string | undefined;
      if (ans.toLowerCase().includes('bú') && userWithTones.includes('bù')) {
        sandhiHintIt = 'Attenzione al cambio di tono: 不 (bù) diventa bú (2° tono) davanti a un 4° tono!';
        sandhiHintEn = 'Tone sandhi note: 不 (bù) changes to bú (2nd tone) before a 4th tone!';
      } else if (ans.toLowerCase().includes('yí') && (userWithTones.includes('yī') || userWithTones.includes('yì'))) {
        sandhiHintIt = 'Attenzione al cambio di tono: 一 (yī) diventa yí (2° tono) davanti a un 4° tono (es. yí ge).';
        sandhiHintEn = 'Tone sandhi note: 一 (yī) changes to yí (2nd tone) before a 4th tone (e.g. yí ge).';
      }
      return {
        exactMatch: false,
        toneMismatch: true,
        sandhiHintIt,
        sandhiHintEn,
        normalizedUser: userWithTones,
        expectedDisplay: ans,
      };
    }
  }

  return {
    exactMatch: false,
    toneMismatch: false,
    normalizedUser: userWithTones,
    expectedDisplay,
  };
}

export interface ToneDistractorOption {
  pinyin: string;
  isCorrect: boolean;
  reasonIt: string;
  reasonEn: string;
}

/** Places tone mark on an intentionally WRONG vowel inside a diphthong/triphthong for accent-placement exam drills */
function misplaceToneMark(rawSyl: string): string | null {
  const parsed = parseSingleSyllable(rawSyl);
  if (parsed.tone === 5 || parsed.vowelIndex === -1) return null;
  const vowelIndices: number[] = [];
  const lower = parsed.base.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    if ('aeiouü'.includes(lower[i])) vowelIndices.push(i);
  }
  if (vowelIndices.length < 2) return null;
  const wrongIdx = vowelIndices.find((idx) => idx !== parsed.vowelIndex);
  if (wrongIdx === undefined) return null;
  const ch = parsed.base[wrongIdx];
  const rep = VOWEL_TONES[ch]?.[parsed.tone - 1];
  if (!rep) return null;
  return parsed.base.slice(0, wrongIdx) + rep + parsed.base.slice(wrongIdx + 1);
}

/**
 * Generates 3 exam-realistic distractors where the letters stay the same
 * and ONLY the tone number OR the vowel accent position varies.
 */
export function generateToneDistractors(correctPinyin: string, seed = 0): ToneDistractorOption[] {
  const syllables = parsePinyinSyllables(correctPinyin);
  if (syllables.length === 0) return [];

  const seen = new Set<string>([correctPinyin.trim()]);
  const distractors: ToneDistractorOption[] = [];

  const joinSyls = (arr: string[]) => arr.join(' ');
  const pickRand = (idx: number, len: number) => (idx * 7 + seed * 3 + 1) % len;

  // 1) Try wrong accent placement on a diphthong/triphthong (very common exam trap!)
  for (let i = 0; i < syllables.length && distractors.length < 2; i++) {
    const misplaced = misplaceToneMark(syllables[i].raw);
    if (misplaced) {
      const copy = syllables.map((s, idx) => (idx === i ? misplaced : s.raw));
      const candidate = joinSyls(copy);
      if (!seen.has(candidate)) {
        seen.add(candidate);
        const ruleIt = `L’accento va spostato sulla vocale corretta secondo la regola a > o > e (e iu→u, ui→i).`;
        const ruleEn = `Tone mark must sit on the right vowel following a > o > e (and iu→u, ui→i).`;
        distractors.push({ pinyin: candidate, isCorrect: false, reasonIt: ruleIt, reasonEn: ruleEn });
      }
    }
  }

  // 2) Fill remaining distractors with wrong tones on syllables
  const allTones: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
  let guard = 0;
  while (distractors.length < 3 && guard < 30) {
    guard++;
    const targetIdx = pickRand(guard, syllables.length);
    const syl = syllables[targetIdx];
    const altTones = allTones.filter((t) => t !== syl.tone);
    const chosenTone = altTones[pickRand(guard + targetIdx, altTones.length)];
    const copy = syllables.map((s, idx) => (idx === targetIdx ? applyToneToSyllable(s.base, chosenTone) : s.raw));
    const candidate = joinSyls(copy);
    if (!seen.has(candidate)) {
      seen.add(candidate);
      distractors.push({
        pinyin: candidate,
        isCorrect: false,
        reasonIt: `Tono errato su “${syl.raw}” (qui segnato come ${chosenTone}° tono invece di ${syl.tone === 5 ? 'neutro' : syl.tone + '°'}).`,
        reasonEn: `Wrong tone on “${syl.raw}” (marked tone ${chosenTone} instead of ${syl.tone === 5 ? 'neutral' : 'tone ' + syl.tone}).`,
      });
    }
  }

  // Deterministic mix with the correct answer
  const correctOpt: ToneDistractorOption = {
    pinyin: syllables.map((s) => s.raw).join(' '),
    isCorrect: true,
    reasonIt: 'Tono e posizione dell’accento corretti!',
    reasonEn: 'Correct tone and accent placement!',
  };
  const all = [correctOpt, ...distractors];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 13 + i * 7 + correctPinyin.length * 3) % (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export function getToneLabel(tone: 1 | 2 | 3 | 4 | 5, lang: 'it' | 'en'): string {
  if (lang === 'it') {
    return tone === 5 ? 'Neutro' : `${tone}° tono`;
  }
  return tone === 5 ? 'Neutral' : `Tone ${tone}`;
}

export function getToneSymbol(tone: 1 | 2 | 3 | 4 | 5): string {
  return ['¯', 'ˊ', 'ˇ', 'ˋ', '·'][tone - 1];
}
