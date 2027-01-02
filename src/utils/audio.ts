import audioManifestRaw from '../data/audioManifest.json';
import type { AudioSettings } from '../data/types';

export type NativeVoiceId = 'xiaoxiao' | 'xiaoyi' | 'yunxi' | 'yunyang';

export interface NativeVoiceMeta {
  id: NativeVoiceId;
  name: string;
  gender: 'female' | 'male';
  styleIt: string;
  styleEn: string;
}

export const NATIVE_VOICES: NativeVoiceMeta[] = [
  { id: 'xiaoxiao', name: 'Xiaoxiao (晓晓)', gender: 'female', styleIt: 'Naturale · Standard', styleEn: 'Natural · Standard' },
  { id: 'xiaoyi', name: 'Xiaoyi (晓伊)', gender: 'female', styleIt: 'Chiara · Vivace', styleEn: 'Clear · Lively' },
  { id: 'yunxi', name: 'Yunxi (云希)', gender: 'male', styleIt: 'Naturale · Chiara', styleEn: 'Natural · Clear' },
  { id: 'yunyang', name: 'Yunyang (云扬)', gender: 'male', styleIt: 'Stile Speaker', styleEn: 'Broadcast Clear' },
];

const AUDIO_MANIFEST = audioManifestRaw as Record<string, Partial<Record<NativeVoiceId, string>>>;

// Representative Hanzi for Latin pinyin items in Phonetics tables (Slides 1–8)
const PINYIN_TO_CHAR: Record<string, string> = {
  bo: '波', po: '坡', mo: '摸', fo: '佛',
  de: '得', te: '特', ne: '呢', le: '勒',
  ge: '哥', ke: '科', he: '喝',
  ji: '鸡', qi: '七', xi: '西',
  zhi: '知', chi: '吃', shi: '师', ri: '日',
  zi: '资', ci: '次', si: '思',
  a: '啊', o: '哦', e: '鹅', i: '衣', u: '乌', ü: '鱼',
  ai: '爱', ei: '诶', ao: '奥', ou: '欧',
  an: '安', en: '恩', ang: '昂', eng: '鞥', ong: '翁',
  ia: '呀', ie: '耶', iao: '腰', iu: '优', ian: '烟', in: '因',
  iang: '央', ing: '英', üe: '约', üan: '冤', ün: '晕', iong: '拥',
  er: '儿', ua: '蛙', uo: '窝', uai: '歪', ui: '威', uan: '弯',
  un: '温', uang: '汪', ueng: '翁',
  ban: '班', ben: '奔', bang: '帮', beng: '崩',
  pan: '潘', pen: '喷', pang: '旁', peng: '朋',
  man: '满', men: '门', mang: '忙', meng: '梦',
  fan: '饭', fen: '分', fang: '方', feng: '风',
  dan: '丹', den: '扽', dang: '当', deng: '灯', dong: '东',
  tan: '谈', tang: '汤', teng: '疼', tong: '通',
  nan: '男', nen: '嫩', nang: '囊', neng: '能', nong: '农',
  lan: '篮', lang: '狼', leng: '冷', long: '龙',
  gan: '干', gen: '根', gang: '刚', geng: '更', gong: '工',
  kan: '看', ken: '肯', kang: '康', keng: '坑', kong: '空',
  han: '汉', hen: '很', hang: '行', heng: '横', hong: '红',
  jia: '家', jie: '姐', jiao: '叫', jiu: '九', jian: '见', jin: '今', jiang: '江', jing: '京',
  qia: '恰', qie: '切', qiao: '桥', qiu: '球', qian: '前', qin: '亲', qiang: '强', qing: '请',
  xia: '下', xie: '谢', xiao: '小', xiu: '休', xian: '先', xin: '新', xiang: '想', xing: '姓',
  bi: '比', bie: '别', biao: '表', bian: '边', bin: '宾', bing: '冰',
  pi: '皮', pie: '撇', piao: '票', pian: '片', pin: '拼', ping: '平',
  mi: '米', mie: '灭', miao: '苗', miu: '谬', mian: '面', min: '民', ming: '名',
  nü: '女', nüe: '虐', lü: '律', lüe: '略',
  ju: '居', jue: '觉', juan: '捐', jun: '军', jiong: '窘',
  qu: '去', que: '缺', quan: '拳', qun: '群', qiong: '穷',
  xu: '需', xue: '学', xuan: '宣', xun: '寻', xiong: '兄',
  yu: '鱼', yue: '月', yuan: '员', yun: '运', yong: '用',
  za: '杂', ze: '则', zai: '在', zei: '贼', zao: '早', zou: '走', zan: '赞', zen: '怎', zang: '脏', zeng: '增', zong: '总',
  ca: '擦', ce: '册', cai: '菜', cei: '岑', cao: '草', cou: '凑', can: '餐', cen: '参', cang: '仓', ceng: '层', cong: '从',
  sa: '撒', se: '色', sai: '赛', sao: '扫', sou: '搜', san: '三', sen: '森', sang: '桑', seng: '僧', song: '送',
  zu: '组', zuo: '做', zui: '最', zuan: '钻', zun: '尊',
  cu: '粗', cuo: '错', cui: '催', cuan: '窜', cun: '村',
  su: '素', suo: '所', sui: '岁', suan: '酸', sun: '孙',
  zhu: '住', zhua: '抓', zhuo: '桌', zhuai: '拽', zhui: '追', zhuan: '专', zhun: '准', zhuang: '装',
  chu: '出', chua: '歘', chuo: '戳', chuai: '揣', chui: '吹', chuan: '穿', chun: '春', chuang: '床',
  shu: '书', shua: '刷', shuo: '说', shuai: '帅', shui: '水', shuan: '拴', shun: '顺', shuang: '双',
  ru: '如', rua: '挼', ruo: '弱', rui: '锐', ruan: '软', run: '润',
};

export interface ClassifiedVoices {
  male: SpeechSynthesisVoice[];
  female: SpeechSynthesisVoice[];
  all: SpeechSynthesisVoice[];
}

const FEMALE_HINTS = [
  'xiaoxiao', 'xiaoyi', 'xiaochen', 'xiaohan', 'xiaomo', 'xiaoxuan', 'xiaoyan', 'xiaoyou',
  'huihui', 'yaoyao', 'meijia', 'tingting', 'ting-ting', 'sin-ji', 'lili', 'yu-shu',
  'female', 'woman', 'hsiaochen', 'hsiaoyu', 'yating',
];

const MALE_HINTS = [
  'yunxi', 'yunjian', 'yunyang', 'yunxia', 'yunfeng', 'yunhao', 'kangkang', 'zhiwei',
  'male', 'man', 'yunjhe', 'bin', 'danny', 'bo', 'aaron', 'eddy', 'reed', 'rocko',
];

function classifyGender(v: SpeechSynthesisVoice): 'male' | 'female' | 'unknown' {
  const name = v.name.toLowerCase();
  if (MALE_HINTS.some((h) => name.includes(h))) return 'male';
  if (FEMALE_HINTS.some((h) => name.includes(h))) return 'female';
  return 'unknown';
}

export function getChineseVoices(): ClassifiedVoices {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { male: [], female: [], all: [] };
  }
  const voices = window.speechSynthesis.getVoices();
  const zhVoices = voices.filter((v) => {
    const l = v.lang.toLowerCase();
    return l.startsWith('zh-cn') || l.startsWith('zh-hans') || l === 'zh' || l.startsWith('cmn') || l.startsWith('zh-');
  });

  zhVoices.sort((a, b) => {
    const aCN = a.lang.toLowerCase().includes('cn') ? 0 : 1;
    const bCN = b.lang.toLowerCase().includes('cn') ? 0 : 1;
    if (aCN !== bCN) return aCN - bCN;
    return a.name.localeCompare(b.name);
  });

  const male: SpeechSynthesisVoice[] = [];
  const female: SpeechSynthesisVoice[] = [];
  const unknown: SpeechSynthesisVoice[] = [];

  for (const v of zhVoices) {
    const g = classifyGender(v);
    if (g === 'male') male.push(v);
    else if (g === 'female') female.push(v);
    else unknown.push(v);
  }

  unknown.forEach((v) => {
    if (female.length <= male.length) female.push(v);
    else male.push(v);
  });

  return { male, female, all: zhVoices };
}

let altCycle = 0;
let femaleCycle = 0;
let maleCycle = 0;

function pickNativeVoice(
  settings: AudioSettings,
  preferredGender?: 'male' | 'female',
  overrideVoiceId?: NativeVoiceId,
): { voiceId: NativeVoiceId; gender: 'female' | 'male' } {
  if (overrideVoiceId) {
    const meta = NATIVE_VOICES.find((v) => v.id === overrideVoiceId)!;
    return { voiceId: overrideVoiceId, gender: meta.gender };
  }

  if (preferredGender === 'female') {
    const id: NativeVoiceId = femaleCycle++ % 2 === 0 ? 'xiaoxiao' : 'xiaoyi';
    return { voiceId: id, gender: 'female' };
  }
  if (preferredGender === 'male') {
    const id: NativeVoiceId = maleCycle++ % 2 === 0 ? 'yunxi' : 'yunyang';
    return { voiceId: id, gender: 'male' };
  }

  if (settings.mode === 'specific' && settings.specificVoiceUri?.startsWith('native:')) {
    const raw = settings.specificVoiceUri.slice('native:'.length) as NativeVoiceId;
    const meta = NATIVE_VOICES.find((v) => v.id === raw);
    if (meta) return { voiceId: meta.id, gender: meta.gender };
  }

  if (settings.mode === 'female') {
    const id: NativeVoiceId = femaleCycle++ % 2 === 0 ? 'xiaoxiao' : 'xiaoyi';
    return { voiceId: id, gender: 'female' };
  }
  if (settings.mode === 'male') {
    const id: NativeVoiceId = maleCycle++ % 2 === 0 ? 'yunxi' : 'yunyang';
    return { voiceId: id, gender: 'male' };
  }

  // Balanced 50/50 alternating across all 4 neural voices: F -> M -> F -> M
  const order: NativeVoiceId[] = ['xiaoxiao', 'yunxi', 'xiaoyi', 'yunyang'];
  const id = order[altCycle++ % order.length];
  const meta = NATIVE_VOICES.find((v) => v.id === id)!;
  return { voiceId: id, gender: meta.gender };
}

function normLookupKey(text: string): string {
  return text.replace(/[_\s]+/g, ' ').trim();
}

function resolveManifestUrl(
  rawText: string,
  targetVoice: NativeVoiceId,
  targetGender: 'female' | 'male',
): { url: string; gender: 'female' | 'male' } | null {
  const cleaned = normLookupKey(rawText);
  const candidates = [
    cleaned,
    PINYIN_TO_CHAR[cleaned.toLowerCase()] ?? '',
    cleaned.replace(/[。？！，、,.?!;:'"“”‘’()（）]+$/g, '').trim(),
  ].filter(Boolean);

  for (const key of candidates) {
    const entry = AUDIO_MANIFEST[key];
    if (!entry) continue;
    // 1. Exact requested neural voice
    if (entry[targetVoice]) return { url: entry[targetVoice]!, gender: targetGender };
    // 2. Same-gender neural fallback (xiaoyi -> xiaoxiao, yunyang -> yunxi)
    if (targetGender === 'female' && entry.xiaoxiao) return { url: entry.xiaoxiao, gender: 'female' };
    if (targetGender === 'female' && entry.xiaoyi) return { url: entry.xiaoyi, gender: 'female' };
    if (targetGender === 'male' && entry.yunxi) return { url: entry.yunxi, gender: 'male' };
    if (targetGender === 'male' && entry.yunyang) return { url: entry.yunyang, gender: 'male' };
    // 3. Any available voice for that clip
    const anyVoice = NATIVE_VOICES.find((v) => entry[v.id]);
    if (anyVoice) return { url: entry[anyVoice.id]!, gender: anyVoice.gender };
  }
  return null;
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeSpeechTimer: number | null = null;

export function stopAudio(): void {
  if (activeSpeechTimer !== null) {
    window.clearTimeout(activeSpeechTimer);
    activeSpeechTimer = null;
  }
  if (activeAudioEl) {
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
  if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
}

function playFallbackSpeech(
  cleanText: string,
  settings: AudioSettings,
  targetGender: 'female' | 'male',
  onStart?: (gender: 'male' | 'female') => void,
  onEnd?: () => void,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  const { male, female, all } = getChineseVoices();
  if (all.length === 0) {
    // Avoid hanging silent utterance on systems with zero Chinese TTS voices
    onEnd?.();
    return;
  }

  let voice: SpeechSynthesisVoice | null = null;
  if (settings.mode === 'specific' && settings.specificVoiceUri && !settings.specificVoiceUri.startsWith('native:')) {
    voice = all.find((v) => v.voiceURI === settings.specificVoiceUri) ?? null;
  }
  if (!voice) {
    const pool = targetGender === 'male' ? male : female;
    voice = pool[0] ?? all[0] ?? null;
  }

  const launch = () => {
    const utter = new SpeechSynthesisUtterance(cleanText);
    activeUtterance = utter;
    utter.lang = voice?.lang || 'zh-CN';
    if (voice) utter.voice = voice;
    utter.rate = settings.rate;
    utter.pitch = all.length === 1 ? (targetGender === 'male' ? 0.78 : 1.08) : 1.0;
    utter.onstart = () => onStart?.(targetGender);
    utter.onend = () => {
      if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
      onEnd?.();
    };
    utter.onerror = () => {
      if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
      onEnd?.();
    };
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utter);
  };

  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
    activeSpeechTimer = window.setTimeout(() => {
      activeSpeechTimer = null;
      launch();
    }, 60);
  } else {
    launch();
  }
}

export interface SpeakOptions {
  text: string;
  settings: AudioSettings;
  preferredGender?: 'male' | 'female';
  overrideVoiceId?: NativeVoiceId;
  onStart?: (gender: 'male' | 'female') => void;
  onEnd?: () => void;
}

export function speakChinese({
  text,
  settings,
  preferredGender,
  overrideVoiceId,
  onStart,
  onEnd,
}: SpeakOptions): void {
  stopAudio();
  const cleanText = normLookupKey(text);
  if (!cleanText) {
    onEnd?.();
    return;
  }

  const { voiceId, gender } = pickNativeVoice(settings, preferredGender, overrideVoiceId);
  const resolved = resolveManifestUrl(cleanText, voiceId, gender);

  if (resolved) {
    const el = new Audio(resolved.url);
    activeAudioEl = el;
    el.playbackRate = settings.rate;
    (el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (activeAudioEl === el) activeAudioEl = null;
      onEnd?.();
    };

    el.onplaying = () => onStart?.(resolved.gender);
    el.onended = finish;
    el.onerror = () => {
      if (activeAudioEl === el) activeAudioEl = null;
      playFallbackSpeech(cleanText, settings, resolved.gender, onStart, finish);
    };

    el.play().catch(() => {
      if (activeAudioEl === el) activeAudioEl = null;
      playFallbackSpeech(cleanText, settings, resolved.gender, onStart, finish);
    });
    return;
  }

  // Fallback for brand-new user custom flashcards not present in pre-generated MP3 manifest
  playFallbackSpeech(cleanText, settings, gender, onStart, onEnd);
}

/** Plays a sequence of dialogue lines sequentially with alternating speaker voices */
export function speakDialogue(
  lines: Array<{ text: string; gender: 'male' | 'female'; pauseAfterMs?: number }>,
  settings: AudioSettings,
  onLineChange?: (index: number) => void,
  onDone?: () => void,
): () => void {
  let cancelled = false;
  stopAudio();

  const playIdx = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      onLineChange?.(-1);
      onDone?.();
      return;
    }
    onLineChange?.(idx);
    speakChinese({
      text: lines[idx].text,
      settings,
      preferredGender: lines[idx].gender,
      onEnd: () => {
        if (!cancelled) {
          const pauseMs = lines[idx].pauseAfterMs ?? 240;
          window.setTimeout(() => playIdx(idx + 1), pauseMs);
        }
      },
    });
  };

  playIdx(0);
  return () => {
    cancelled = true;
    stopAudio();
    onLineChange?.(-1);
  };
}
