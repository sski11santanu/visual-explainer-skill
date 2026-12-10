#!/usr/bin/env python3
"""
Studio-Grade 18-Sound Procedural SFX Synthesizer & Narration Mixer.
Generates 18 distinct, clean motion-graphic sounds using numpy/scipy:
  Transitions & Motion : whoosh, swoosh, air_swipe, zoom_in, zoom_out
  UI & Micro-Actions   : pop, bloop, tick, ratchet, click, switch
  Impacts & Tech       : thud, bass_drop, glitch
  Reveals & Musical    : chime, spark, shimmer, rise
and mixes them cleanly beneath the master narration audio without altering the voice.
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


def _norm(sig, peak=0.75):
    return sig / (np.max(np.abs(sig)) + 1e-6) * peak


# --- Transitions & Motion ---
def synth_whoosh(dur=0.30):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.randn(n)
    b, a = butter(3, [220 / (SR / 2), 1900 / (SR / 2)], btype="band")
    env = np.sin(np.pi * t / dur) ** 1.5
    return _norm(lfilter(b, a, noise) * env, 0.72)


def synth_swoosh(dur=0.19):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.randn(n)
    b, a = butter(3, [650 / (SR / 2), 4200 / (SR / 2)], btype="band")
    env = (t / dur) ** 0.7 * np.exp(-t * 14)
    return _norm(lfilter(b, a, noise) * env, 0.65)


def synth_air_swipe(dur=0.15):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.randn(n)
    b, a = butter(3, [1400 / (SR / 2), 6800 / (SR / 2)], btype="band")
    env = np.sin(np.pi * t / dur) ** 1.2
    return _norm(lfilter(b, a, noise) * env, 0.56)


def synth_zoom_in(dur=0.28):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 180 + 720 * (t / dur) ** 1.6
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    noise = lfilter(*butter(2, [500 / (SR / 2), 3000 / (SR / 2)], btype="band"), np.random.randn(n))
    env = np.sin(np.pi * t / dur) ** 1.3
    return _norm((0.55 * tone + 0.45 * noise) * env, 0.65)


def synth_zoom_out(dur=0.28):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 860 - 660 * (t / dur) ** 1.4
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    noise = lfilter(*butter(2, [350 / (SR / 2), 2400 / (SR / 2)], btype="band"), np.random.randn(n))
    env = np.sin(np.pi * t / dur) ** 1.3
    return _norm((0.55 * tone + 0.45 * noise) * env, 0.65)


# --- UI & Micro-Interactions ---
def synth_pop(dur=0.095):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 260 + 480 * np.exp(-t * 36)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 34) * (1 - np.exp(-t * 420))
    return _norm(np.sin(phase) * env, 0.78)


def synth_bloop(dur=0.13):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 320 + 380 * (1 - np.exp(-t * 28))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 24) * (1 - np.exp(-t * 320))
    return _norm(np.sin(phase) * env, 0.74)


def synth_tick(dur=0.04):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (0.7 * np.sin(2 * np.pi * 1550 * t) + 0.3 * np.sin(2 * np.pi * 3100 * t)) * np.exp(-t * 105)
    return _norm(sig, 0.56)


def synth_ratchet(dur=0.18):
    n = int(SR * dur)
    sig = np.zeros(n, dtype=np.float32)
    single = synth_tick(0.035)
    for k in range(4):
        idx = int(k * 0.042 * SR)
        end = min(n, idx + len(single))
        sig[idx:end] += single[:end - idx] * (0.7 + 0.1 * k)
    return _norm(sig, 0.58)


def synth_click(dur=0.065):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 900 + 1300 * np.exp(-t * 75)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 68) * (1 - np.exp(-t * 600))
    return _norm(np.sin(phase) * env, 0.72)


def synth_switch(dur=0.08):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    s1 = np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 90)
    shift = int(0.028 * SR)
    s2 = np.zeros(n)
    t2 = np.linspace(0, dur - 0.028, n - shift, endpoint=False)
    s2[shift:] = np.sin(2 * np.pi * 1950 * t2) * np.exp(-t2 * 95)
    return _norm(s1 + 0.85 * s2, 0.68)


# --- Impacts & Tech ---
def synth_thud(dur=0.22):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 55 + 95 * np.exp(-t * 26)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 16) * (1 - np.exp(-t * 300))
    return _norm(np.sin(phase) * env, 0.82)


def synth_bass_drop(dur=0.42):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 42 + 120 * np.exp(-t * 11)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 7.5) * (1 - np.exp(-t * 250))
    return _norm(np.sin(phase) * env, 0.85)


def synth_glitch(dur=0.14):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    carrier = np.sign(np.sin(2 * np.pi * (420 + 680 * ((t * 40).astype(int) % 3)) * t))
    gate = ((t * 65).astype(int) % 2 == 0).astype(np.float32)
    b, a = butter(2, [400 / (SR / 2), 4500 / (SR / 2)], btype="band")
    sig = lfilter(b, a, carrier * gate) * np.exp(-t * 18)
    return _norm(sig, 0.54)


# --- Reveals & Musical Accents ---
def synth_chime(dur=0.48):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        0.55 * np.sin(2 * np.pi * 587.33 * t)
        + 0.35 * np.sin(2 * np.pi * 880.0 * t)
        + 0.15 * np.sin(2 * np.pi * 1174.66 * t)
    ) * np.exp(-t * 7.2) * (1 - np.exp(-t * 140))
    return _norm(sig, 0.68)


def synth_spark(dur=0.34):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        0.5 * np.sin(2 * np.pi * 1760 * t)
        + 0.35 * np.sin(2 * np.pi * 2349.3 * t)
        + 0.25 * np.sin(2 * np.pi * 3520 * t)
    ) * np.exp(-t * 11.5) * (1 - np.exp(-t * 220))
    return _norm(sig, 0.52)


def synth_shimmer(dur=0.52):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    notes = [1046.5, 1318.5, 1568.0, 2093.0]
    sig = np.zeros(n)
    for i, f in enumerate(notes):
        delay = i * 0.045
        mask = t >= delay
        dt = np.maximum(0, t - delay)
        sig += mask * np.sin(2 * np.pi * f * dt) * np.exp(-dt * 8.5) * (1 - np.exp(-dt * 180))
    return _norm(sig, 0.58)


def synth_rise(dur=0.42):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 220 + 540 * (t / dur) ** 1.8
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (t / dur) ** 1.4 * np.exp(-np.maximum(0, t - dur * 0.85) * 40)
    return _norm(np.sin(phase) * env, 0.56)


GENERATORS = {
    "whoosh": synth_whoosh,
    "swoosh": synth_swoosh,
    "air_swipe": synth_air_swipe,
    "zoom_in": synth_zoom_in,
    "zoom_out": synth_zoom_out,
    "pop": synth_pop,
    "bloop": synth_bloop,
    "tick": synth_tick,
    "ratchet": synth_ratchet,
    "click": synth_click,
    "switch": synth_switch,
    "thud": synth_thud,
    "bass_drop": synth_bass_drop,
    "glitch": synth_glitch,
    "chime": synth_chime,
    "spark": synth_spark,
    "shimmer": synth_shimmer,
    "rise": synth_rise,
}


def get_duration(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return float(subprocess.check_output(cmd, text=True).strip())


def main():
    parser = argparse.ArgumentParser(description="Synthesize 18-sound procedural SFX and mix with narration")
    parser.add_argument("--narration", required=True, help="Input narration audio path")
    parser.add_argument("--cues", required=True, help="JSON file: [{\"time_ms\": 1200, \"type\": \"whoosh\", \"gain\": 1.0}]")
    parser.add_argument("--output", required=True, help="Output mixed audio path (.m4a or .wav)")
    parser.add_argument("--sfx-db", type=float, default=-18.0, help="SFX attenuation in dB (default -18)")
    args = parser.parse_args()

    duration = get_duration(args.narration)
    with open(args.cues, "r", encoding="utf-8") as f:
        cues = json.load(f)

    total_samples = int(np.ceil((duration + 0.6) * SR))
    sfx_track = np.zeros(total_samples, dtype=np.float32)
    base_gain = 10 ** (args.sfx_db / 20.0)

    for cue in cues:
        sfx_type = cue.get("type", "pop")
        if sfx_type not in GENERATORS:
            continue
        start_idx = int((cue["time_ms"] / 1000.0) * SR)
        if start_idx < 0 or start_idx >= total_samples:
            continue
        cue_gain = base_gain * float(cue.get("gain", 1.0))
        wave = GENERATORS[sfx_type]() * cue_gain
        end_idx = min(total_samples, start_idx + len(wave))
        sfx_track[start_idx:end_idx] += wave[: end_idx - start_idx]

    # Soft tanh limiter so dense beats stay punchy and never clip
    sfx_track = np.tanh(sfx_track * 1.15) * 0.92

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
        print(f"Mixed narration + {len(cues)} SFX cues (18-sound engine) -> {args.output}")
    finally:
        if os.path.exists(sfx_wav):
            os.remove(sfx_wav)


if __name__ == "__main__":
    main()
