#!/usr/bin/env python3
"""
Generates native Mandarin MP3 clips for Pīnyīn Studio (NCC1 Lessons 1–14)
using edge-tts with 4 balanced neural voices (2 Female + 2 Male).

Tier A (all 4 voices: xiaoxiao, xiaoyi, yunxi, yunyang):
  - All 139 vocab items (hanzi)
  - All exam listening items (Sections 一, 二, 三, 八) & 3-Word Listening Drill
  - All 20 tone-pair matrix cells

Tier B (2 voices: xiaoxiao F + yunxi M):
  - All remaining dialogue lines & vocab/grammar example sentences
  - All single Hanzi characters in charDict.ts (for the interactive popover)
  - All phonetics items / syllable pronunciations from phoneticsData.ts
"""

import asyncio
import hashlib
import json
import os
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
LESSONS_DIR = ROOT / "src" / "data" / "lessons"
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"

VOICES = {
    "xiaoxiao": "zh-CN-XiaoxiaoNeural",  # Female
    "xiaoyi": "zh-CN-XiaoyiNeural",      # Female
    "yunxi": "zh-CN-YunxiNeural",        # Male
    "yunyang": "zh-CN-YunyangNeural",    # Male
}

TIER_A_VOICES = ["xiaoxiao", "xiaoyi", "yunxi", "yunyang"]
TIER_B_VOICES = ["xiaoxiao", "yunxi"]

# Representative Chinese characters for clean pronunciation of Latin pinyin items in phonetics tables
PINYIN_SYLLABLE_MAP = {
    # Naming sounds (Slide 5 呼读音)
    "bo": "波", "po": "坡", "mo": "摸", "fo": "佛",
    "de": "得", "te": "特", "ne": "呢", "le": "勒",
    "ge": "哥", "ke": "科", "he": "喝",
    "ji": "鸡", "qi": "七", "xi": "西",
    "zhi": "知", "chi": "吃", "shi": "师", "ri": "日",
    "zi": "资", "ci": "次", "si": "思",
    # Simple/nasal/compound finals (Slide 6)
    "a": "啊", "o": "哦", "e": "鹅", "i": "衣", "u": "乌", "ü": "鱼",
    "ai": "爱", "ei": "诶", "ao": "奥", "ou": "欧",
    "an": "安", "en": "恩", "ang": "昂", "eng": "鞥", "ong": "翁",
    "ia": "呀", "ie": "耶", "iao": "腰", "iu": "优", "ian": "烟", "in": "因",
    "iang": "央", "ing": "英", "üe": "约", "üan": "冤", "ün": "晕", "iong": "拥",
    "er": "儿", "ua": "蛙", "uo": "窝", "uai": "歪", "ui": "威", "uan": "弯",
    "un": "温", "uang": "汪", "ueng": "翁",
    # Initial-final combos (Slides 1-4, 7-8)
    "ban": "班", "ben": "奔", "bang": "帮", "beng": "崩",
    "pan": "潘", "pen": "喷", "pang": "旁", "peng": "朋",
    "man": "满", "men": "门", "mang": "忙", "meng": "梦",
    "fan": "饭", "fen": "分", "fang": "方", "feng": "风",
    "dan": "丹", "den": "扽", "dang": "当", "deng": "灯", "dong": "东",
    "tan": "谈", "tang": "汤", "teng": "疼", "tong": "通",
    "nan": "男", "nen": "嫩", "nang": "囊", "neng": "能", "nong": "农",
    "lan": "篮", "lang": "狼", "leng": "冷", "long": "龙",
    "gan": "干", "gen": "根", "gang": "刚", "geng": "更", "gong": "工",
    "kan": "看", "ken": "肯", "kang": "康", "keng": "坑", "kong": "空",
    "han": "汉", "hen": "很", "hang": "行", "heng": "横", "hong": "红",
    "jia": "家", "jie": "姐", "jiao": "叫", "jiu": "九", "jian": "见", "jin": "今", "jiang": "江", "jing": "京",
    "qia": "恰", "qie": "切", "qiao": "桥", "qiu": "球", "qian": "前", "qin": "亲", "qiang": "强", "qing": "请",
    "xia": "下", "xie": "谢", "xiao": "小", "xiu": "休", "xian": "先", "xin": "新", "xiang": "想", "xing": "姓",
    "bi": "比", "bie": "别", "biao": "表", "bian": "边", "bin": "宾", "bing": "冰",
    "pi": "皮", "pie": "撇", "piao": "票", "pian": "片", "pin": "拼", "ping": "平",
    "mi": "米", "mie": "灭", "miao": "苗", "miu": "谬", "mian": "面", "min": "民", "ming": "名",
    "nü": "女", "nüe": "虐", "lü": "律", "lüe": "略",
    "ju": "居", "jue": "觉", "juan": "捐", "jun": "军", "jiong": "窘",
    "qu": "去", "que": "缺", "quan": "拳", "qun": "群", "qiong": "穷",
    "xu": "需", "xue": "学", "xuan": "宣", "xun": "寻", "xiong": "兄",
    "yu": "鱼", "yue": "月", "yuan": "员", "yun": "运", "yong": "用",
    "za": "杂", "ze": "则", "zai": "在", "zei": "贼", "zao": "早", "zou": "走", "zan": "赞", "zen": "怎", "zang": "脏", "zeng": "增", "zong": "总",
    "ca": "擦", "ce": "册", "cai": "菜", "cei": "岑", "cao": "草", "cou": "凑", "can": "餐", "cen": "参", "cang": "仓", "ceng": "层", "cong": "从",
    "sa": "撒", "se": "色", "sai": "赛", "sao": "扫", "sou": "搜", "san": "三", "sen": "森", "sang": "桑", "seng": "僧", "song": "送",
    "zu": "组", "zuo": "做", "zui": "最", "zuan": "钻", "zun": "尊",
    "cu": "粗", "cuo": "错", "cui": "催", "cuan": "窜", "cun": "村",
    "su": "素", "suo": "所", "sui": "岁", "suan": "酸", "sun": "孙",
    "zhu": "住", "zhua": "抓", "zhuo": "桌", "zhuai": "拽", "zhui": "追", "zhuan": "专", "zhun": "准", "zhuang": "装",
    "chu": "出", "chua": "歘", "chuo": "戳", "chuai": "揣", "chui": "吹", "chuan": "穿", "chun": "春", "chuang": "床",
    "shu": "书", "shua": "刷", "shuo": "说", "shuai": "帅", "shui": "水", "shuan": "拴", "shun": "顺", "shuang": "双",
    "ru": "如", "rua": "挼", "ruo": "弱", "rui": "锐", "ruan": "软", "run": "润",
}


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def clip_hash(text: str) -> str:
    return hashlib.sha1(norm_key(text).encode("utf-8")).hexdigest()[:10]


def collect_texts():
    tier_a = set()
    tier_b = set()

    # 1. Lessons JSON
    for fp in sorted(LESSONS_DIR.glob("*.json")):
        data = json.loads(fp.read_text(encoding="utf-8"))
        for v in data.get("vocab", []):
            if v.get("hanzi"):
                tier_a.add(norm_key(v["hanzi"]))
            for ex in v.get("examples", []):
                if ex.get("zh"):
                    tier_b.add(norm_key(ex["zh"]))
        for d in data.get("dialogues", []):
            for line in d.get("lines", []):
                if line.get("zh"):
                    tier_b.add(norm_key(line["zh"]))
        for g in data.get("grammar", []):
            for ex in g.get("examples", []):
                if ex.get("zh"):
                    tier_b.add(norm_key(ex["zh"]))

    # 2. Exam listening items & 3-word drill (src/data/examSets.ts)
    exam_src = (ROOT / "src" / "data" / "examSets.ts").read_text(encoding="utf-8")
    for field in ["audioZh", "questionZh", "sentenceZh", "displayAnswerZh", "zh"]:
        for m in re.finditer(rf"\b{field}:\s*'([^']+)'", exam_src):
            val = norm_key(m.group(1))
            if re.search(r"[\u4e00-\u9fff]", val):
                tier_a.add(val)

    # 2b. Textbook listening exercises L1–L14 (src/data/textbookListening.ts)
    tb_path = ROOT / "src" / "data" / "textbookListening.ts"
    if tb_path.exists():
        tb_src = tb_path.read_text(encoding="utf-8")
        for field in ["zh", "answerZh"]:
            for m in re.finditer(rf"\b{field}:\s*(['\"])(.*?)\1", tb_src):
                val = norm_key(m.group(2))
                if re.search(r"[\u4e00-\u9fff]", val):
                    tier_b.add(val)

    # 3. Tone pair matrix (src/data/tonePairs.ts)
    tone_src = (ROOT / "src" / "data" / "tonePairs.ts").read_text(encoding="utf-8")
    for m in re.finditer(r"hanzi:\s*'([^']+)'", tone_src):
        tier_a.add(norm_key(m.group(1)))

    # 4. Single Hanzi characters in charDict.ts
    char_src = (ROOT / "src" / "data" / "charDict.ts").read_text(encoding="utf-8")
    for m in re.finditer(r"^\s*([\u4e00-\u9fff]):\s*\{", char_src, re.M):
        tier_b.add(m.group(1))

    # 5. Extra sandhi phrase used in ToneGymView & phonetics speakMap
    tier_b.add("不是不客气不在不累")
    tier_a.add("你好")  # guaranteed test clip for VoiceSelector
    phon_src = (ROOT / "src" / "data" / "phoneticsData.ts").read_text(encoding="utf-8")
    for m in re.finditer(r"speakMap:\s*\{([^}]+)\}", phon_src):
        for cm in re.finditer(r":\s*'([\u4e00-\u9fff]+)'", m.group(1)):
            tier_b.add(cm.group(1))

    # 6. Also add representative Chinese chars for pinyin syllables from phoneticsData
    for _, ch in PINYIN_SYLLABLE_MAP.items():
        tier_b.add(ch)

    # Remove Tier A items from Tier B so they are only scheduled once with all 4 voices
    tier_b -= tier_a
    # Drop empty, blank-placeholder, or non-Chinese strings
    tier_a = {t for t in tier_a if t and "____" not in t and re.search(r"[\u4e00-\u9fff]", t)}
    tier_b = {t for t in tier_b if t and "____" not in t and re.search(r"[\u4e00-\u9fff]", t)}
    return sorted(tier_a), sorted(tier_b)


async def synth_one(sem: asyncio.Semaphore, text: str, voice_id: str, out_path: Path):
    if out_path.exists() and out_path.stat().st_size > 500:
        return True
    voice_name = VOICES[voice_id]
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice_name)
                await comm.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 500:
                    return True
            except Exception as exc:
                if attempt == 2:
                    print(f"WARN failed [{voice_id}] {text!r}: {exc}", file=sys.stderr)
                    if out_path.exists():
                        out_path.unlink(missing_ok=True)
                    return False
                await asyncio.sleep(0.8 * (attempt + 1))
    return False


async def main():
    for vid in VOICES:
        (AUDIO_DIR / vid).mkdir(parents=True, exist_ok=True)

    tier_a, tier_b = collect_texts()
    print(f"Collected Tier A (4 voices): {len(tier_a)} texts")
    print(f"Collected Tier B (2 voices): {len(tier_b)} texts")

    jobs = []
    manifest = {}

    for text in tier_a:
        h = clip_hash(text)
        manifest[text] = {}
        for vid in TIER_A_VOICES:
            out_path = AUDIO_DIR / vid / f"{h}.mp3"
            manifest[text][vid] = f"./audio/{vid}/{h}.mp3"
            jobs.append((text, vid, out_path))

    for text in tier_b:
        h = clip_hash(text)
        manifest[text] = {}
        for vid in TIER_B_VOICES:
            out_path = AUDIO_DIR / vid / f"{h}.mp3"
            manifest[text][vid] = f"./audio/{vid}/{h}.mp3"
            jobs.append((text, vid, out_path))

    total = len(jobs)
    print(f"Total clips scheduled: {total}")

    sem = asyncio.Semaphore(12)
    done = 0
    failed = 0

    async def run_job(t, v, p):
        nonlocal done, failed
        ok = await synth_one(sem, t, v, p)
        done += 1
        if not ok:
            failed += 1
            # Remove missing voice entry from manifest
            if t in manifest and v in manifest[t]:
                del manifest[t][v]
        if done % 100 == 0 or done == total:
            print(f"Progress: {done}/{total} (failed: {failed})", flush=True)

    await asyncio.gather(*(run_job(t, v, p) for t, v, p in jobs))

    # Drop any text entry with zero successful clips
    manifest = {k: v for k, v in manifest.items() if v}

    # Include compact pinyin syllable lookup so ToneGymView phonetics buttons play exact MP3s
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    # Calculate total size
    total_bytes = sum(p.stat().st_size for p in AUDIO_DIR.rglob("*.mp3"))
    print(
        f"DONE: {len(manifest)} texts in manifest, {failed} failed, "
        f"total audio size = {total_bytes / (1024 * 1024):.2f} MB"
    )
    if failed > 10:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
