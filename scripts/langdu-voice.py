"""用缓存的 F5TTS_v1_Base 和 Vocos 离线生成朗读小屋的 MP3。

依赖 f5-tts==1.2.0、praat-parselmouth==0.4.7、Node、lame。
python scripts/langdu-voice.py [chang2 zhang3 ...]       单字
python scripts/langdu-voice.py --reading [乐器 ...]      标题、正文和词语
python scripts/langdu-voice.py --guide                  从头学的语音提示
--out 可指定试听目录。两个参考音来自原版《天和地》的合成语音，独立保存以免迭代失真。
"""
import argparse
import json
import os
from pathlib import Path
import subprocess

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
import numpy as np
import parselmouth
from parselmouth.praat import call
import soundfile as sf
import torch

HERE = Path(__file__).resolve().parent
RATE = 24000
HOP = 256
GUIDE = {
    "我读一个字，你跟着读。不会的字，点一下再听。":
        "wo3 du2 yi1 ge4 zi4 ni3 gen1 zhe5 du2 bu4 hui4 de5 zi4 dian3 yi1 xia4 zai4 ting1",
    "现在，连起来读一读。": "xian4 zai4 lian2 qi3 lai2 du2 yi1 du2",
    "学完啦！试着自己读一读吧。": "xue2 wan2 la1 shi4 zhe5 zi4 ji3 du2 yi1 du2 ba5",
}
# 模型词表没有部分轻声音节，先使用本调，在单字输出时单独调整轻声。
NEUTRAL = {
    "bao5": "bao3", "mao5": "mao2", "qi5": "qi4", "jing5": "jing1",
    "liang5": "liang4", "fa5": "fa4", "xing5": "xing1", "ge5": "ge1",
    "ling5": "ling2", "long5": "long2", "mei5": "mei4", "duo5": "duo3",
    "hu5": "hu4", "gu5": "gu3",
}


def phone(py):
    # 这个版本的 F5 把 shei2 读成近似 xié，实际发出 shéi 的词元是 shui2。
    if py == "shei2":
        return "shui2"
    return NEUTRAL.get(py, py.removesuffix("5"))


def inputs(key, syllables):
    """直接指定 F5 的带调拼音，避免模型重新分词后读错多音字。"""
    if syllables is None:
        return [" ", phone(key), "。"], 1
    text = key.replace("“", "").replace("”", "").replace("：", "，").rstrip("，")
    if text[-1] not in "。！？":
        text += "。"
    keys = syllables.split()
    tokens = []
    j = 0
    for i, ch in enumerate(text):
        if not "一" <= ch <= "鿿":
            tokens.append(ch)
            continue
        py = keys[j]
        j += 1
        if i + 1 < len(text) and "一" <= text[i + 1] <= "鿿":
            tone = keys[j][-1]
            if ch == "一":
                py = "yi2" if tone == "4" else "yi4"
            if ch == "不" and tone == "4":
                py = "bu2"
            # 表演、送给我、水井让模型按上下文变调，强制二声会读错声母或韵母。
            if py.endswith("3") and tone == "3" and py not in {"biao3", "gei3", "shui3"}:
                py = py[:-1] + "2"
        tokens.extend([" ", phone(py)])
    if j != len(keys):
        raise ValueError(f"课文与注音长度不同 {key}")
    return tokens, j


def load_model():
    from f5_tts.api import F5TTS
    from huggingface_hub import hf_hub_download, snapshot_download
    torch.set_num_threads(4)
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    model = F5TTS(
        ckpt_file=hf_hub_download("SWivid/F5-TTS", "F5TTS_v1_Base/model_1250000.safetensors",
                                  local_files_only=True),
        vocoder_local_path=snapshot_download("charactr/vocos-mel-24khz", local_files_only=True),
        device=device,
    )
    if device == "mps":
        model.ema_model.half()
    return model


def reference(model, alt):
    from f5_tts.infer.utils_infer import convert_char_to_pinyin, preprocess_ref_audio_text
    text = "大地是绿绿的，长满树和花草。" if alt else "天空是蓝蓝的，飘着朵朵白云。"
    path = HERE / ("langdu-reference-alt.wav" if alt else "langdu-reference.wav")
    wav, _ = preprocess_ref_audio_text(str(path), text)
    x, sr = sf.read(wav, dtype="float32")
    if sr != RATE or x.ndim != 1:
        raise ValueError(path)
    audio = torch.tensor(x, device=model.device).reshape(1, -1)
    audio *= max(.1 / audio.square().mean().sqrt().item(), 1.)
    mel = model.ema_model.mel_spec(audio).permute(0, 2, 1)
    return mel, len(x) // HOP, convert_char_to_pinyin([text])[0]


# 试听后选定的参考句、随机种子、时长倍率、采样步数。
TAKES = {
    "我读一个字，你跟着读。不会的字，点一下再听。": (True, 42, 1.08, 20),
    "现在，连起来读一读。": (False, 2026, 1.09, 20),
    "学完啦！试着自己读一读吧。": (False, 2026, 1.09, 20),
    "hai2": (True, 1234, 1., 16),
    "zhang3": (True, 1234, 1., 14),
    "只有鸭子的羽毛像雨衣一样不怕水，真神奇啊！": (False, 2026, 1.1, 20),
}


@torch.inference_mode()
def synthesize(model, refs, key, syllables):
    alt, seed, scale, steps = TAKES.get(key, (False, 1234, 1., 16))
    if alt not in refs:
        refs[alt] = reference(model, alt)
    mel, offset, prompt = refs[alt]
    tokens, count = inputs(key, syllables)
    unknown = set(prompt + tokens) - model.ema_model.vocab_char_map.keys()
    if unknown:
        raise ValueError(f"词表缺少 {unknown} — {key}")
    pauses = sum(t in "，、" for t in tokens)
    frames = 68 if count == 1 else round((.34 + .267 * count + .19 * pauses) * RATE / HOP)
    result, _ = model.ema_model.sample(
        cond=mel, text=[prompt + tokens], duration=offset + round(frames * scale),
        seed=seed, steps=steps, cfg_strength=2, sway_sampling_coef=-1,
    )
    wave = model.vocoder.decode(result[:, offset:].float().permute(0, 2, 1))
    return wave.cpu().numpy().flatten()


def tune(x, key):
    # 独立单字易带上句尾降调。只调整有声段，保留声母，整句不进行声调处理。
    tone = key[-1]
    sound = parselmouth.Sound(x, RATE)
    manip = call(sound, "To Manipulation", .005, 135, 410)
    tier = call(manip, "Extract pitch tier")
    n = call(tier, "Get number of points")
    if n < 4:
        raise ValueError(f"有声段过短 {key}")
    times = np.array([call(tier, "Get time from index", i + 1) for i in range(n)])
    pitch = np.array([call(tier, "Get value at time", t) for t in times])
    start, end = times[0], times[-1]
    change = np.median(pitch[-4:]) - np.median(pitch[:4])
    if ((tone == "1" and abs(change) < 40 and np.median(pitch) > 260)
            or (tone == "2" and change > 48) or (tone == "4" and change < -65)):
        return x
    contour = {
        "1": [295, 300, 301, 298, 293], "2": [236, 230, 250, 297, 344],
        "3": [251, 208, 169, 168, 218], "4": [334, 327, 286, 229, 178],
        "5": [273, 268, 263, 253, 241],
    }[tone]
    call(tier, "Remove points between", 0, sound.duration)
    target = np.interp(times, np.linspace(start, end, 5), contour)
    for t, value in zip(times, target * .94 + pitch * .06):
        call(tier, "Add point", t, value)
    call([tier, manip], "Replace pitch tier")
    if tone == "3" and end - start < .24:
        duration = call(manip, "Extract duration tier")
        factor = min(2.1, .26 / (end - start))
        for t, v in [(start - .01, 1), (start + .005, factor), (end - .005, factor), (end + .01, 1)]:
            call(duration, "Add point", t, v)
        call([duration, manip], "Replace duration tier")
    return call(manip, "Get resynthesis (overlap-add)").values[0]


def encode(samples, path, count):
    if not np.isfinite(samples).all() or np.max(abs(samples)) < .025:
        raise ValueError(f"无效音频 {path}")
    active = np.flatnonzero(abs(samples) > .006 * np.max(abs(samples)))
    x = samples[max(0, active[0] - 840):active[-1] + 1440].copy()
    if not .12 * count * RATE < len(x) < (1 + .6 * count) * RATE:
        raise ValueError(f"音频长度异常 {path}")
    x[:120] *= np.linspace(0, 1, 120)
    x[-240:] *= np.linspace(1, 0, 240)
    x *= min(.87 / np.max(abs(x)), .115 / np.sqrt(np.mean(x ** 2)))
    tmp = path.with_suffix(".tmp")
    subprocess.run(["lame", "--silent", "-r", "-s", "24", "-m", "m", "-b", "80", "-", str(tmp)],
                   input=np.rint(x * 32767).astype("<i2").tobytes(), check=True)
    tmp.replace(path)


def render(samples, output, key, syllables):
    if syllables is None:
        samples = tune(samples, key)
    encode(samples, output / (key + ".mp3"), len(syllables.split()) if syllables else 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--reading", action="store_true")
    group.add_argument("--guide", action="store_true")
    parser.add_argument("--out", type=Path, default=HERE.parent / "public/langdu/audio")
    parser.add_argument("keys", nargs="*")
    args = parser.parse_args()
    command = ["node", HERE / "langdu-syllables.mjs"]
    if args.reading:
        command.append("--reading")
    source = GUIDE if args.guide else json.loads(subprocess.check_output(command))
    if not args.reading and not args.guide:
        source = dict.fromkeys(source)
    keys = args.keys or list(source)
    if set(keys) - source.keys():
        parser.error(f"课文中未找到 {set(keys) - source.keys()}")
    output = args.out / ("guide" if args.guide else "reading" if args.reading else "syllables")
    output.mkdir(parents=True, exist_ok=True)
    model = load_model()
    refs = {}
    for i, key in enumerate(keys, 1):
        samples = synthesize(model, refs, key, source[key])
        render(samples, output, key, source[key])
        print(f"{i}/{len(keys)} {key}", flush=True)


if __name__ == "__main__":
    main()
