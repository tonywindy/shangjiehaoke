"""
使用本地 Qwen3-TTS-12Hz-1.7B-CustomVoice 批量生成「小飞船写字母」真人感中英文语音包。
输出目录：public/xiezimu/audio/
支持断点续跑（已存在的 .mp3 自动跳过），支持 --test 先试生成 3 条听效果。
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import soundfile as sf
import torch

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "public" / "xiezimu" / "letters-data.js"
OUT_DIR = ROOT / "public" / "xiezimu" / "audio"
MODEL_ID = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"

# 通用中文互动语音
COMMON_CLIPS = [
    (
        "oops_broken",
        "哎呀断掉啦，不能松手哦，我们回到起点再来一次！",
        "Chinese",
        "Serena",
        "用温柔俏皮、耐心鼓励小朋友的幼教姐姐语气说，语调柔和自然，不要严厉。",
    ),
    (
        "oops_start",
        "要从发光的小起飞点开始落笔哦！",
        "Chinese",
        "Serena",
        "用温柔亲切的幼教姐姐语气轻声提醒小朋友。",
    ),
    (
        "oops_tap",
        "按住起飞点别松手，顺着箭头方向滑过去哦！",
        "Chinese",
        "Serena",
        "用温柔耐心、带笑意的幼教姐姐语气引导小朋友。",
    ),
    (
        "stroke_next",
        "这一笔写得真棒！我们接着写下一笔吧！",
        "Chinese",
        "Serena",
        "用轻快开心、鼓励小朋友的语气说。",
    ),
    (
        "praise_1",
        "太棒啦！你写得真好看，送你一颗大星星！",
        "Chinese",
        "Serena",
        "用非常开心惊喜、热情表扬小朋友的幼教姐姐语气说。",
    ),
    (
        "praise_2",
        "哇塞！一气呵成，小飞船成功起飞啦！",
        "Chinese",
        "Serena",
        "用欢快兴奋、充满赞美和童趣的语气表扬小朋友。",
    ),
    (
        "praise_3",
        "真厉害！笔顺完全正确，你已经是写字小达人啦！",
        "Chinese",
        "Serena",
        "用温暖自豪、鼓励小朋友的幼教姐姐语气说。",
    ),
]


def load_alphabet_data():
    """用 Node 直接把 letters-data.js 解析成干净的 JSON。"""
    code = (
        "const fs=require('fs');const vm=require('vm');"
        f"const src=fs.readFileSync({json.dumps(str(DATA_JS))},'utf8');"
        "const sandbox={window:{}};"
        "vm.runInNewContext(src,sandbox);"
        "console.log(JSON.stringify(sandbox.window.ALPHABET_DATA));"
    )
    out = subprocess.check_output(["node", "-e", code], text=True, encoding="utf-8")
    return json.loads(out)


def build_tasks(alphabet):
    tasks = list(COMMON_CLIPS)

    for item in alphabet:
        lid = item["id"]
        word = item["word"]

        # 26 条纯正英文单词读音（点击单词卡 & 过关后跟读）
        tasks.append(
            (
                f"word_{lid}",
                f"{lid}! {word}!",
                "english",
                "serena",
                "Speak warmly, clearly, and cheerfully like a friendly kindergarten English teacher for young children.",
            )
        )

        # 52 条看示范笔顺语音引导（中文自然讲解）
        u_tip = item["upper"]["tip"]
        l_tip = item["lower"]["tip"]
        tasks.append(
            (
                f"guide_{lid}_upper",
                f"看仔细哦，大写 {lid}！{u_tip}",
                "chinese",
                "serena",
                "用温柔活泼、吐字清晰的幼教姐姐语气给小朋友示范写字，语速轻快自然。",
            )
        )
        tasks.append(
            (
                f"guide_{lid}_lower",
                f"看仔细哦，小写 {item['lower']['char']}！{l_tip}",
                "chinese",
                "serena",
                "用温柔活泼、吐字清晰的幼教姐姐语气给小朋友示范写字，语速轻快自然。",
            )
        )

    return tasks


def wav_to_mp3(wav_path: Path, mp3_path: Path):
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(wav_path),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "64k",
        str(mp3_path),
    ]
    subprocess.check_call(cmd)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--test", action="store_true", help="仅试生成 3 条代表性语音验证效果")
    parser.add_argument("--force", action="store_true", help="强制重新生成已存在的音频")
    parser.add_argument("--speaker", default="serena", help="CustomVoice 预设说话人名称（小写，如 serena / vivian）")
    parser.add_argument("--only", nargs="*", help="仅生成指定 key（例如 oops_broken word_A guide_A_lower）")
    args = parser.parse_args()

    alphabet = load_alphabet_data()
    all_tasks = build_tasks(alphabet)

    if args.test:
        wanted = {"oops_broken", "word_A", "guide_A_lower"}
        tasks = [t for t in all_tasks if t[0] in wanted]
    elif args.only:
        wanted = set(args.only)
        tasks = [t for t in all_tasks if t[0] in wanted]
    else:
        tasks = all_tasks

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pending = [t for t in tasks if args.force or not (OUT_DIR / f"{t[0]}.mp3").exists()]

    print(f"[Qwen3-TTS] Total selected: {len(tasks)}, pending to generate: {len(pending)}")
    if not pending:
        print("[Qwen3-TTS] All requested audio clips already exist.")
        return

    from qwen_tts import Qwen3TTSModel

    t0 = time.time()
    print(f"[Qwen3-TTS] Loading {MODEL_ID} on CUDA (bfloat16)...")
    model = Qwen3TTSModel.from_pretrained(
        MODEL_ID,
        device_map="cuda:0",
        dtype=torch.bfloat16,
    )
    print(f"[Qwen3-TTS] Model loaded in {time.time() - t0:.1f}s")

    speakers = model.get_supported_speakers() if hasattr(model, "get_supported_speakers") else []
    languages = model.get_supported_languages() if hasattr(model, "get_supported_languages") else []
    print(f"[Qwen3-TTS] Supported speakers: {speakers}")
    print(f"[Qwen3-TTS] Supported languages: {languages}")

    chosen_speaker = args.speaker.lower()
    if speakers and chosen_speaker not in speakers:
        for cand in ["serena", "vivian", "ono_anna", "sohee"]:
            if cand in speakers:
                chosen_speaker = cand
                break
        else:
            chosen_speaker = speakers[0]
    print(f"[Qwen3-TTS] Using speaker: {chosen_speaker}")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for idx, (key, text, lang, _spk, instruct) in enumerate(pending, 1):
            t_start = time.time()
            wavs, sr = model.generate_custom_voice(
                text=text,
                language=lang,
                speaker=chosen_speaker,
                instruct=instruct,
            )
            wav_path = tmp / f"{key}.wav"
            mp3_path = OUT_DIR / f"{key}.mp3"
            sf.write(str(wav_path), wavs[0], sr)
            wav_to_mp3(wav_path, mp3_path)
            dur = len(wavs[0]) / sr
            elapsed = time.time() - t_start
            print(
                f"[{idx}/{len(pending)}] {key}.mp3 | audio={dur:.2f}s | gen={elapsed:.2f}s | {text}",
                flush=True,
            )

    print(f"[Qwen3-TTS] Done! Output directory: {OUT_DIR}")


if __name__ == "__main__":
    main()
