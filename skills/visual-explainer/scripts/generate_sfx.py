#!/usr/bin/env python3
"""
Procedural SFX synthesizer and subtle narration mixer.
Generates clean UI/transition sounds (whoosh, pop, tick, chime) using numpy/scipy
and mixes them softly beneath the master narration audio without altering the voice.
"""
import argparse
import json
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100


def synth_whoosh(dur=0.28):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.randn(n)
    b, a = butter(3, [250 / (SR / 2), 1800 / (SR / 2)], btype="band")
    filtered = lfilter(b, a, noise)
    env = np.sin(np.pi * t / dur) ** 1.6
    sig = filtered * env
    return sig / (np.max(np.abs(sig)) + 1e-6) * 0.7


def synth_pop(dur=0.09):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 280 + 420 * np.exp(-t * 38)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 35) * (1 - np.exp(-t * 400))
    sig = np.sin(phase) * env
    return sig / (np.max(np.abs(sig)) + 1e-6) * 0.8


def synth_tick(dur=0.045):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 95)
    return sig / (np.max(np.abs(sig)) + 1e-6) * 0.6


def synth_chime(dur=0.45):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        0.6 * np.sin(2 * np.pi * 587.33 * t)
        + 0.4 * np.sin(2 * np.pi * 880.0 * t)
    ) * np.exp(-t * 7.5) * (1 - np.exp(-t * 120))
    return sig / (np.max(np.abs(sig)) + 1e-6) * 0.65


GENERATORS = {
    "whoosh": synth_whoosh,
    "pop": synth_pop,
    "tick": synth_tick,
    "chime": synth_chime,
}


def get_duration(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return float(subprocess.check_output(cmd, text=True).strip())


def main():
    parser = argparse.ArgumentParser(description="Synthesize subtle SFX and mix with narration")
    parser.add_argument("--narration", required=True, help="Input narration audio path")
    parser.add_argument("--cues", required=True, help="JSON file: [{\"time_ms\": 1200, \"type\": \"whoosh\"}]")
    parser.add_argument("--output", required=True, help="Output mixed audio path (.m4a or .wav)")
    parser.add_argument("--sfx-db", type=float, default=-22.0, help="SFX attenuation in dB (default -22)")
    args = parser.parse_args()

    duration = get_duration(args.narration)
    with open(args.cues, "r", encoding="utf-8") as f:
        cues = json.load(f)

    total_samples = int(np.ceil((duration + 0.5) * SR))
    sfx_track = np.zeros(total_samples, dtype=np.float32)
    gain = 10 ** (args.sfx_db / 20.0)

    for cue in cues:
        sfx_type = cue.get("type", "pop")
        if sfx_type not in GENERATORS:
            continue
        start_idx = int((cue["time_ms"] / 1000.0) * SR)
        if start_idx < 0 or start_idx >= total_samples:
            continue
        wave = GENERATORS[sfx_type]() * gain
        end_idx = min(total_samples, start_idx + len(wave))
        sfx_track[start_idx:end_idx] += wave[: end_idx - start_idx]

    sfx_track = np.clip(sfx_track, -0.95, 0.95)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        sfx_wav = tmp.name

    try:
        wavfile.write(sfx_wav, SR, (sfx_track * 32767).astype(np.int16))
        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(args.narration),
            "-i", sfx_wav,
            "-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]",
            "-map", "[aout]",
            "-c:a", "aac", "-b:a", "192k",
            os.path.abspath(args.output),
        ]
        subprocess.check_call(cmd)
        print(f"Mixed narration + {len(cues)} SFX cues -> {args.output}")
    finally:
        if os.path.exists(sfx_wav):
            os.remove(sfx_wav)


if __name__ == "__main__":
    main()
