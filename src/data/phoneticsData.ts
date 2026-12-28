// Complete Phonetics data transcribed verbatim from course Slides 1–8

export interface ArticulationRow {
  placeZh: string;
  placeIt: string;
  placeEn: string;
  initials: string[];
  naming: string[]; // 呼读音
}

export const ARTICULATION_TABLE: ArticulationRow[] = [
  { placeZh: '双唇音', placeIt: 'Bilabiali', placeEn: 'Bilabial', initials: ['b', 'p', 'm'], naming: ['bo', 'po', 'mo'] },
  { placeZh: '唇齿音', placeIt: 'Labiodentale', placeEn: 'Labiodental', initials: ['f'], naming: ['fo'] },
  { placeZh: '舌尖中音', placeIt: 'Alveolari', placeEn: 'Alveolar', initials: ['d', 't', 'n', 'l'], naming: ['de', 'te', 'ne', 'le'] },
  { placeZh: '舌根音', placeIt: 'Velari', placeEn: 'Velar', initials: ['g', 'k', 'h'], naming: ['ge', 'ke', 'he'] },
  { placeZh: '舌面音', placeIt: 'Palatali', placeEn: 'Palatal', initials: ['j', 'q', 'x'], naming: ['ji', 'qi', 'xi'] },
  { placeZh: '舌尖后音', placeIt: 'Retroflesse', placeEn: 'Retroflex', initials: ['zh', 'ch', 'sh', 'r'], naming: ['zhi', 'chi', 'shi', 'ri'] },
  { placeZh: '舌尖前音', placeIt: 'Dentali sibilanti', placeEn: 'Dental sibilant', initials: ['z', 'c', 's'], naming: ['zi', 'ci', 'si'] },
];

export interface FinalGroup {
  id: string;
  titleIt: string;
  titleEn: string;
  items: string[];
  speakMap?: Record<string, string>;
}

export const FINAL_GROUPS: FinalGroup[] = [
  {
    id: 'g1',
    titleIt: 'Gruppo 1 — Vocali semplici & dittonghi (Slide 6)',
    titleEn: 'Group 1 — Simple vowels & diphthongs (Slide 6)',
    items: ['a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ao', 'ou'],
    speakMap: { a: '啊', o: '哦', e: '鹅', i: '衣', u: '乌', ü: '鱼', ai: '爱', ei: '诶', ao: '奥', ou: '欧' },
  },
  {
    id: 'g2',
    titleIt: 'Gruppo 2 — Finali nasali (Slide 6)',
    titleEn: 'Group 2 — Nasal finals (Slide 6)',
    items: ['an', 'en', 'ang', 'eng', 'ong'],
    speakMap: { an: '安', en: '恩', ang: '昂', eng: '鞥', ong: '翁' },
  },
  {
    id: 'g3',
    titleIt: 'Gruppo 3 — Finali palatali i- e ü- (Slide 6)',
    titleEn: 'Group 3 — Palatal i- and ü- finals (Slide 6)',
    items: ['ia', 'ie', 'iao', 'iu(iou)', 'ian', 'in', 'iang', 'ing', 'üe', 'üan', 'ün', 'iong'],
    speakMap: {
      ia: '呀', ie: '耶', iao: '腰', 'iu(iou)': '优', ian: '烟', in: '因', iang: '央', ing: '英',
      üe: '约', üan: '冤', ün: '晕', iong: '拥',
    },
  },
  {
    id: 'g4',
    titleIt: 'Gruppo 4 — Apicali, er e finali u- (Slide 6)',
    titleEn: 'Group 4 — Apical, er & u- finals (Slide 6)',
    items: ['-i [ɿ]', 'er', 'ua', 'uo', 'uai', 'ui(uei)', 'uan', 'un(uen)', 'uang', 'ueng'],
    speakMap: {
      '-i [ɿ]': '资', er: '儿', ua: '蛙', uo: '窝', uai: '歪', 'ui(uei)': '威', uan: '弯', 'un(uen)': '温', uang: '汪', ueng: '翁',
    },
  },
];

export interface ComboMatrix {
  id: string;
  titleIt: string;
  titleEn: string;
  slideFile: string;
  finals: string[];
  rows: { initial: string; cells: string[] }[];
}

export const COMBO_MATRICES: ComboMatrix[] = [
  {
    id: 'm1',
    titleIt: 'Slide 1 — b/p/m/f/d/t/n/l/g/k/h + nasali',
    titleEn: 'Slide 1 — b/p/m/f/d/t/n/l/g/k/h + nasals',
    slideFile: './photo/slides/slide_01_an_eng.jpg',
    finals: ['an', 'en', 'ang', 'eng', 'ong'],
    rows: [
      { initial: 'b', cells: ['ban', 'ben', 'bang', 'beng', ''] },
      { initial: 'p', cells: ['pan', 'pen', 'pang', 'peng', ''] },
      { initial: 'm', cells: ['man', 'men', 'mang', 'meng', ''] },
      { initial: 'f', cells: ['fan', 'fen', 'fang', 'feng', ''] },
      { initial: 'd', cells: ['dan', 'den', 'dang', 'deng', 'dong'] },
      { initial: 't', cells: ['tan', '', 'tang', 'teng', 'tong'] },
      { initial: 'n', cells: ['nan', 'nen', 'nang', 'neng', 'nong'] },
      { initial: 'l', cells: ['lan', '', 'lang', 'leng', 'long'] },
      { initial: 'g', cells: ['gan', 'gen', 'gang', 'geng', 'gong'] },
      { initial: 'k', cells: ['kan', 'ken', 'kang', 'keng', 'kong'] },
      { initial: 'h', cells: ['han', 'hen', 'hang', 'heng', 'hong'] },
    ],
  },
  {
    id: 'm2',
    titleIt: 'Slide 2 — j/q/x/b/p/m + i- finali',
    titleEn: 'Slide 2 — j/q/x/b/p/m + i- finals',
    slideFile: './photo/slides/slide_02_i_finals.jpg',
    finals: ['i', 'ia', 'ie', 'iao', 'iu', 'ian', 'in', 'iang', 'ing'],
    rows: [
      { initial: 'j', cells: ['ji', 'jia', 'jie', 'jiao', 'jiu', 'jian', 'jin', 'jiang', 'jing'] },
      { initial: 'q', cells: ['qi', 'qia', 'qie', 'qiao', 'qiu', 'qian', 'qin', 'qiang', 'qing'] },
      { initial: 'x', cells: ['xi', 'xia', 'xie', 'xiao', 'xiu', 'xian', 'xin', 'xiang', 'xing'] },
      { initial: 'b', cells: ['bi', '', 'bie', 'biao', '', 'bian', 'bin', '', 'bing'] },
      { initial: 'p', cells: ['pi', '', 'pie', 'piao', '', 'pian', 'pin', '', 'ping'] },
      { initial: 'm', cells: ['mi', '', 'mie', 'miao', 'miu', 'mian', 'min', '', 'ming'] },
    ],
  },
  {
    id: 'm3',
    titleIt: 'Slide 3 — n/l/j/q/x/y + ü- (senza puntini dopo j/q/x/y!)',
    titleEn: 'Slide 3 — n/l/j/q/x/y + ü- (drop dots after j/q/x/y!)',
    slideFile: './photo/slides/slide_03_u_umlaut.jpg',
    finals: ['ü', 'üe', 'üan', 'ün', 'iong'],
    rows: [
      { initial: 'n', cells: ['nü', 'nüe', '', '', ''] },
      { initial: 'l', cells: ['lü', 'lüe', '', '', ''] },
      { initial: 'j', cells: ['ju', 'jue', 'juan', 'jun', 'jiong'] },
      { initial: 'q', cells: ['qu', 'que', 'quan', 'qun', 'qiong'] },
      { initial: 'x', cells: ['xu', 'xue', 'xuan', 'xun', 'xiong'] },
      { initial: '∅ (y-)', cells: ['yu', 'yue', 'yuan', 'yun', 'yong'] },
    ],
  },
  {
    id: 'm4',
    titleIt: 'Slide 4 — z/c/s combinazioni principali',
    titleEn: 'Slide 4 — z/c/s combinations',
    slideFile: './photo/slides/slide_04_zcs.jpg',
    finals: ['a', 'e', '-i', 'ai', 'ei', 'ao', 'ou', 'u', 'uo', 'ui', 'uan', 'un'],
    rows: [
      { initial: 'z', cells: ['za', 'ze', 'zi', 'zai', 'zei', 'zao', 'zou', 'zu', 'zuo', 'zui', 'zuan', 'zun'] },
      { initial: 'c', cells: ['ca', 'ce', 'ci', 'cai', 'cei', 'cao', 'cou', 'cu', 'cuo', 'cui', 'cuan', 'cun'] },
      { initial: 's', cells: ['sa', 'se', 'si', 'sai', '', 'sao', 'sou', 'su', 'suo', 'sui', 'suan', 'sun'] },
    ],
  },
  {
    id: 'm5',
    titleIt: 'Slide 8 — Retroflesse zh/ch/sh/r + u- finali',
    titleEn: 'Slide 8 — Retroflex zh/ch/sh/r + u- finals',
    slideFile: './photo/slides/slide_08_zhchshr.jpg',
    finals: ['u', 'ua', 'uo', 'uai', 'uei(ui)', 'uan', 'uen(un)', 'uang'],
    rows: [
      { initial: 'zh', cells: ['zhu', 'zhua', 'zhuo', 'zhuai', 'zhui', 'zhuan', 'zhun', 'zhuang'] },
      { initial: 'ch', cells: ['chu', 'chua', 'chuo', 'chuai', 'chui', 'chuan', 'chun', 'chuang'] },
      { initial: 'sh', cells: ['shu', 'shua', 'shuo', 'shuai', 'shui', 'shuan', 'shun', 'shuang'] },
      { initial: 'r', cells: ['ru', 'rua', 'ruo', '', 'rui', 'ruan', 'run', ''] },
    ],
  },
];
