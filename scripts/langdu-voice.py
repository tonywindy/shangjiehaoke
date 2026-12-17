"""离线生成朗读小屋点读音频。用装有 kokoro==0.9.4、misaki[zh]==0.9.4、
torch 的 Python 运行，需要本机的 Kokoro 中文模型、Node 和 lame。
默认生成单字，可指定个别音节，如 python scripts/langdu-voice.py chang2 zhang3。
python scripts/langdu-voice.py --reading 生成标题、正文和词语，可追加要重做的原文。
"""
import json
import os
import re
from pathlib import Path
import subprocess
import sys

os.environ["HF_HUB_OFFLINE"] = "1"
import numpy as np
import torch
from kokoro import KModel
from misaki.zh_frontend import ZH_MAP
from pypinyin.contrib.tone_convert import to_finals, to_initials

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/langdu/audio"
REPO = "hexgrad/Kokoro-82M-v1.1-zh"
VOICE = "zf_001"
RATE = 24000


def phonemes(key):
    base = key[:-1].replace("v", "ü")
    initial = to_initials(base, strict=True)
    final = to_finals(base, strict=True).replace("ü", "v")
    # 与 misaki.zh_frontend 对两组舌尖元音的处理一致。
    if final == "i":
        if initial in ("z", "c", "s"):
            final = "ii"
        elif initial in ("zh", "ch", "sh", "r"):
            final = "iii"
    return (ZH_MAP[initial] if initial else "") + ZH_MAP[final] + key[-1] + "."


def tone_guide(tone):
    # 单字容易带上句末降调，保留模型的音色和时长，给有声段叠加普通话声调轮廓。
    contour = {
        "1": [290, 296, 298, 296, 293],
        "2": [238, 230, 237, 275, 325],
        "3": [243, 216, 181, 196, 277],
        "4": [312, 325, 300, 236, 177],
    }.get(tone)

    def adjust(_, inputs):
        if not contour:
            return
        features, pitch, noise, style = inputs
        voiced = torch.where(pitch[0] > 180)[0]
        if not len(voiced):
            return
        # 只调整主音节，跳过首尾静音区的预测值。
        groups = np.split(voiced.numpy(), np.where(np.diff(voiced.numpy()) > 1)[0] + 1)
        indices = max(groups, key=len)
        target = np.interp(np.linspace(0, 4, len(indices)), np.arange(5), contour)
        guided = pitch.clone()
        guided[0, indices] = 0.22 * pitch[0, indices] + 0.78 * torch.tensor(target, dtype=pitch.dtype)
        return features, guided, noise, style

    return adjust


def encode(samples, path, count=1):
    # 保留起音和尾音，裁去模型自带的前后静音，轻微淡入淡出。
    active = np.flatnonzero(np.abs(samples) > 0.004)
    if not len(active) or not np.isfinite(samples).all():
        raise ValueError(f"合成失败 {path}")
    # 去掉静音后偶发的低幅噪点。
    gaps = np.flatnonzero(np.diff(active) > RATE * 0.12)
    if count == 1 and len(gaps) and gaps[-1] > len(active) * 0.98:
        active = active[:gaps[-1] + 1]
    x = samples[max(0, active[0] - 720):active[-1] + 1440].copy()
    if not 0.12 * count * RATE < len(x) < (1 + 0.6 * count) * RATE:
        raise ValueError(f"音频长度异常 {path}")
    x[:120] *= np.linspace(0, 1, 120)
    x[-360:] *= np.linspace(1, 0, 360)
    x *= min(0.87 / np.max(np.abs(x)), 0.115 / np.sqrt(np.mean(x ** 2)))
    pcm = np.rint(x * 32767).astype("<i2").tobytes()
    tmp = path.with_suffix(".tmp")
    subprocess.run(["lame", "--silent", "-r", "-s", "24", "-m", "m", "-b", "80",
                    "-", str(tmp)], input=pcm, check=True)
    tmp.replace(path)


def reading_phones(frontend, text, keys):
    # 采用模型的分词边界和停顿，逐字使用课文读音。只在连续语流中应用变调。
    from misaki.zh import ZHG2P
    clean = ZHG2P.map_punctuation(text).translate(str.maketrans("", "", "“” ")).rstrip(",")
    if not clean.endswith((".", "!", "?")):
        clean += "."
    _, tokens = frontend(clean, with_erhua=False)
    parts = []
    pos = 0
    for token in tokens:
        if token.text in frontend.punc:
            parts.append(token.text)
            continue
        tones = re.findall("[1-5]", token.phonemes or "")
        if len(tones) != len(token.text):
            raise ValueError(f"分词与读音不匹配 {text} {token.text}")
        for char, tone in zip(token.text, tones):
            key = keys[pos]
            pos += 1
            # 如“一遍”“不怕”“老鼠”。先排除模型把量词“只”读成三声引发的误变调。
            if char in "一不" or (key.endswith("3") and tone == "2"
                                  and pos < len(keys) and keys[pos].endswith("3")):
                key = key[:-1] + tone
            parts.append(phonemes(key)[:-1])
        parts.append(token.whitespace)
    if pos != len(keys):
        raise ValueError(f"音节数不匹配 {text}")
    return "".join(parts)


def main():
    reading = sys.argv[1:2] == ["--reading"]
    args = sys.argv[2:] if reading else sys.argv[1:]
    command = ["node", ROOT / "scripts/langdu-syllables.mjs"]
    if reading:
        from misaki.zh_frontend import ZHFrontend
        frontend = ZHFrontend()
        command.append("--reading")
    source = json.loads(subprocess.check_output(command))
    keys = args or list(source)
    if args:
        unknown = set(args).difference(source)
        if unknown:
            raise ValueError(f"课文中未找到 {unknown}")
    folder = Path.home() / ".cache/huggingface/hub" / ("models--" + REPO.replace("/", "--"))
    revision = (folder / "refs/main").read_text().strip()
    snapshot = folder / "snapshots" / revision
    torch.set_num_threads(4)
    model = KModel(repo_id=REPO, config=str(snapshot / "config.json"),
                   model=str(snapshot / "kokoro-v1_1-zh.pth")).eval()
    pack = torch.load(snapshot / "voices" / (VOICE + ".pt"), map_location="cpu", weights_only=True)
    output = OUT / ("reading" if reading else "syllables")
    output.mkdir(parents=True, exist_ok=True)
    for n, key in enumerate(keys, 1):
        syllables = source[key].split() if reading else [key]
        if reading and not re.fullmatch(r"[一-鿿、，。！？：“”]+", key):
            raise ValueError(f"请检查文件名 {key}")
        ps = reading_phones(frontend, key, syllables) if reading else phonemes(key)
        if any(ch not in model.vocab for ch in ps):
            raise ValueError(f"模型缺少音素 {key} {ps}")
        torch.manual_seed(int.from_bytes(key.encode()[:8], "little"))
        if len(syllables) == 1:
            with model.decoder.register_forward_pre_hook(tone_guide(syllables[0][-1])):
                audio = model(ps, pack[len(ps) - 1], speed=1.07 if key.endswith("5") else 0.84)
        else:
            # 整句一次合成，保留自然连读、语气和节奏。
            audio = model(ps, pack[len(ps) - 1], speed=0.85 if len(syllables) <= 4 else 0.89)
        encode(audio.numpy(), output / (key + ".mp3"), len(syllables))
        if n % 20 == 0 or n == len(keys):
            print(f"{n}/{len(keys)}", flush=True)


if __name__ == "__main__":
    main()
