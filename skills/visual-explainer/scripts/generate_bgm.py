#!/usr/bin/env python3
"""
Programmatic Studio-Grade Subtle Background Music (.wav) Generator (v5).
Generates 100% copyright-free, offline stereo background underscores using numpy/scipy
across 3 mood presets:
  - tech_pulse         : Modern system-design / tech explainer bed (warm low-pass pad + muted bass pulse + soft Rhodes arps)
  - curious_story      : Engaging storytelling bed (warm electric piano chords + gentle marimba pluck groove)
  - reflective_ambient : Lush slow-evolving stereo ambient pad + sparse glassy harmonics

Outputs a separate 16-bit 44.1 kHz stereo .wav stem ready to layer in any video editor.
Optionally applies smooth RMS sidechain ducking when --narration is provided.
"""
import argparse
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100


def _lowpass(sig, cutoff_hz, order=2):
    nyq = SR * 0.5
    b, a = butter(order, max(40.0, min(cutoff_hz, nyq - 100.0)) / nyq, btype="low")
    return lfilter(b, a, sig)


def _highpass(sig, cutoff_hz, order=2):
    nyq = SR * 0.5
    b, a = butter(order, max(20.0, min(cutoff_hz, nyq - 100.0)) / nyq, btype="high")
    return lfilter(b, a, sig)


def _stereo_reverb(left, right, decay=0.28):
    n = len(left)
    out_l = left.copy()
    out_r = right.copy()
    taps = [(0.023, 0.32), (0.047, 0.24), (0.083, 0.16), (0.131, 0.10)]
    for i, (d_sec, g) in enumerate(taps):
        d = int(d_sec * SR)
        if d < n:
            if i % 2 == 0:
                out_l[d:] += right[: n - d] * (g * decay)
                out_r[d:] += left[: n - d] * (g * decay)
            else:
                out_l[d:] += left[: n - d] * (g * decay)
                out_r[d:] += right[: n - d] * (g * decay)
    return _lowpass(out_l, 7500, 1), _lowpass(out_r, 7500, 1)


def _warm_pad_chord(freqs, dur, sr=SR):
    n = int(dur * sr)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    l = np.zeros(n, dtype=np.float32)
    r = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(freqs):
        # Gentle detuned stereo pair for lush analog warmth
        l += 0.55 * np.sin(2 * np.pi * (f * 0.997) * t) + 0.16 * np.sin(2 * np.pi * (f * 1.994) * t)
        r += 0.55 * np.sin(2 * np.pi * (f * 1.003) * t) + 0.16 * np.sin(2 * np.pi * (f * 2.006) * t)
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.65)
    env = np.clip(env, 0.0, 1.0)
    return _lowpass(l * env, 1100, 2) / max(1, len(freqs)), _lowpass(r * env, 1100, 2) / max(1, len(freqs))


def _felt_pluck(freq, dur=0.42, sr=SR):
    n = int(dur * sr)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    sig = (
        0.72 * np.sin(2 * np.pi * freq * t)
        + 0.22 * np.sin(2 * np.pi * (freq * 2.0) * t) * np.exp(-t * 14.0)
        + 0.08 * np.sin(2 * np.pi * (freq * 3.0) * t) * np.exp(-t * 24.0)
    )
    env = np.exp(-t * 6.5) * (1.0 - np.exp(-t * 220.0))
    return sig * env


def synth_bgm(duration_sec, mood="tech_pulse", seed=2026):
    n_total = int(np.ceil(duration_sec * SR))
    left = np.zeros(n_total, dtype=np.float32)
    right = np.zeros(n_total, dtype=np.float32)

    if mood == "curious_story":
        bpm = 104.0
        # Am9 -> Fmaj7 -> Cmaj9 -> G6
        chords = [
            [110.0, 220.0, 261.63, 329.63, 493.88],
            [87.31, 174.61, 220.0, 261.63, 329.63],
            [130.81, 261.63, 329.63, 392.0, 587.33],
            [98.0, 196.0, 246.94, 329.63, 392.0],
        ]
        arp_notes = [
            [440.0, 523.25, 659.25, 523.25],
            [349.23, 440.0, 523.25, 440.0],
            [392.0, 523.25, 659.25, 587.33],
            [392.0, 493.88, 587.33, 493.88],
        ]
    elif mood == "reflective_ambient":
        bpm = 82.0
        # Em9 -> Cmaj7 -> Gmaj7 -> Dsus2
        chords = [
            [82.41, 164.81, 246.94, 293.66, 369.99],
            [65.41, 130.81, 196.0, 246.94, 329.63],
            [98.0, 196.0, 246.94, 293.66, 369.99],
            [73.42, 146.83, 220.0, 293.66, 329.63],
        ]
        arp_notes = [
            [493.88, 739.99],
            [392.0, 659.25],
            [493.88, 739.99],
            [440.0, 587.33],
        ]
    else:
        # tech_pulse (default: Dm9 -> Bbmaj7 -> Fmaj7 -> Csus2)
        bpm = 112.0
        chords = [
            [73.42, 146.83, 220.0, 261.63, 329.63],
            [58.27, 116.54, 174.61, 220.0, 293.66],
            [87.31, 174.61, 220.0, 261.63, 329.63],
            [65.41, 130.81, 196.0, 261.63, 293.66],
        ]
        arp_notes = [
            [293.66, 349.23, 440.0, 523.25],
            [233.08, 293.66, 349.23, 440.0],
            [261.63, 349.23, 440.0, 523.25],
            [261.63, 293.66, 392.0, 440.0],
        ]

    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    n_bars = int(np.ceil(duration_sec / bar_sec)) + 1

    for bar in range(n_bars):
        bar_start = int(bar * bar_sec * SR)
        if bar_start >= n_total:
            break
        ci = bar % len(chords)

        # 1. Warm evolving pad
        pl, pr = _warm_pad_chord(chords[ci], bar_sec + 0.35)
        end = min(n_total, bar_start + len(pl))
        left[bar_start:end] += pl[: end - bar_start] * 0.48
        right[bar_start:end] += pr[: end - bar_start] * 0.48

        # 2. Muted sub-pulse (for tech_pulse & curious_story)
        if mood != "reflective_ambient":
            sub_f = chords[ci][0]
            steps = 8 if mood == "tech_pulse" else 4
            step_sec = bar_sec / steps
            for s in range(steps):
                st = bar_start + int(s * step_sec * SR)
                if st >= n_total:
                    break
                p_dur = min(step_sec * 0.85, 0.28)
                pn = int(p_dur * SR)
                pt = np.linspace(0, p_dur, pn, endpoint=False, dtype=np.float32)
                accent = 1.0 if s % 2 == 0 else 0.62
                pulse = np.sin(2 * np.pi * sub_f * pt) * np.exp(-pt * 9.5) * (1 - np.exp(-pt * 180)) * accent
                e2 = min(n_total, st + pn)
                left[st:e2] += pulse[: e2 - st] * 0.24
                right[st:e2] += pulse[: e2 - st] * 0.24

        # 3. Gentle felt/Rhodes arpeggio notes (builds gently after bar 1)
        if bar >= 1:
            notes = arp_notes[ci]
            sub_steps = 8 if mood != "reflective_ambient" else 2
            for k in range(sub_steps):
                if mood == "tech_pulse" and k % 2 == 1 and bar % 2 == 0:
                    continue
                nt = bar_start + int((k * (bar_sec / sub_steps)) * SR)
                if nt >= n_total:
                    break
                f = notes[k % len(notes)]
                pk = _felt_pluck(f, 0.48 if mood != "reflective_ambient" else 0.95)
                pan = -0.26 if k % 2 == 0 else 0.26
                e3 = min(n_total, nt + len(pk))
                left[nt:e3] += pk[: e3 - nt] * (0.16 * (1.0 - pan))
                right[nt:e3] += pk[: e3 - nt] * (0.16 * (1.0 + pan))

    left, right = _stereo_reverb(left, right, decay=0.32)
    left = _highpass(left, 32, 2)
    right = _highpass(right, 32, 2)

    # Smooth fade-in (1.2s) and fade-out (2.2s)
    fi = min(n_total, int(1.2 * SR))
    fo = min(n_total, int(2.2 * SR))
    if fi > 0:
        ramp_in = np.linspace(0, 1, fi, dtype=np.float32)
        left[:fi] *= ramp_in
        right[:fi] *= ramp_in
    if fo > 0:
        ramp_out = np.linspace(1, 0, fo, dtype=np.float32)
        left[-fo:] *= ramp_out
        right[-fo:] *= ramp_out

    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo)) + 1e-6
    return (stereo / peak) * 0.72


def apply_narration_ducking(bgm_stereo, narration_path, duck_db=-6.5):
    """Smoothly ducks BGM during active narration speech using RMS envelope."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        narr_wav = tmp.name
    try:
        subprocess.check_call([
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(narration_path),
            "-ac", "1", "-ar", str(SR), narr_wav
        ])
        _, data = wavfile.read(narr_wav)
        narr = data.astype(np.float32) / 32768.0
        n = len(bgm_stereo)
        if len(narr) < n:
            narr = np.pad(narr, (0, n - len(narr)))
        else:
            narr = narr[:n]
        env = _lowpass(np.abs(narr), 3.5, 2)
        speech_mask = np.clip((env - 0.012) / 0.045, 0.0, 1.0)
        duck_gain = 10.0 ** (duck_db / 20.0)
        gain_curve = 1.0 - speech_mask * (1.0 - duck_gain)
        return bgm_stereo * gain_curve[:, None]
    finally:
        if os.path.exists(narr_wav):
            os.remove(narr_wav)


def main():
    parser = argparse.ArgumentParser(description="Generate subtle copyright-free stereo BGM (.wav)")
    parser.add_argument("--duration", type=float, required=True, help="Exact target duration in seconds")
    parser.add_argument("--mood", choices=["tech_pulse", "curious_story", "reflective_ambient"], default="tech_pulse")
    parser.add_argument("--output", required=True, help="Output .wav file path")
    parser.add_argument("--narration", default=None, help="Optional narration audio for smooth RMS auto-ducking")
    parser.add_argument("--level-db", type=float, default=-18.0, help="Output nominal level in dB (default -18.0)")
    args = parser.parse_args()

    bgm = synth_bgm(args.duration, mood=args.mood)
    if args.narration and os.path.isfile(args.narration):
        bgm = apply_narration_ducking(bgm, args.narration)

    gain = 10.0 ** (args.level_db / 20.0)
    bgm = np.tanh(bgm * gain * 1.1) * 0.94

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    wavfile.write(args.output, SR, (bgm * 32767).astype(np.int16))
    print(f"Generated {args.duration:.1f}s stereo BGM ({args.mood}) -> {args.output}")


if __name__ == "__main__":
    main()
