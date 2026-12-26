#!/usr/bin/env python3
"""
Studio-Grade 44-Sound Studio Multi-Harmonic Stereo Procedural SFX Synthesizer & Narration Mixer (v4).
Eliminates repetitiveness through:
  - 28 distinct motion-graphic, foley, cinematic, and musical sound archetypes
  - 3 acoustic variants per sound family (80+ unique textures) with automatic round-robin
  - Subtle deterministic pitch & brightness micro-variation on repeated cues
  - Stereo imaging (pan sweeps & Haas width) + lightweight warm room-tail reverb
  - Clean soft-limited mixing beneath master narration without altering the voice

Sound Palette:
  Transitions & Motion : whoosh, swoosh, whip_pan, air_swipe, zoom_in, zoom_out, page_turn
  UI & Tactile Foley   : pop, bloop, tick, ratchet, click, switch, type_burst, camera_shutter
  Impacts & Tech       : thud, bass_drop, impact_hit, glitch, power_down, radar_ping
  Reveals & Musical    : chime, spark, shimmer, rise, success, notify, ding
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


def _norm(sig, peak=0.78):
    m = np.max(np.abs(sig))
    return (sig / (m + 1e-6)) * peak


def _bandpass(sig, low_hz, high_hz, order=3):
    nyq = SR * 0.5
    lo = max(20.0, min(low_hz, nyq - 100.0)) / nyq
    hi = max(lo * nyq + 40.0, min(high_hz, nyq - 50.0)) / nyq
    b, a = butter(order, [lo, hi], btype="band")
    return lfilter(b, a, sig)


def _lowpass(sig, cutoff_hz, order=2):
    nyq = SR * 0.5
    b, a = butter(order, max(40.0, min(cutoff_hz, nyq - 50.0)) / nyq, btype="low")
    return lfilter(b, a, sig)


def _highpass(sig, cutoff_hz, order=2):
    nyq = SR * 0.5
    b, a = butter(order, max(40.0, min(cutoff_hz, nyq - 50.0)) / nyq, btype="high")
    return lfilter(b, a, sig)


def _room_tail(mono, decay=0.22, tail_sec=0.22):
    """Lightweight stereo micro-reverb for organic studio warmth."""
    pad = int(SR * tail_sec)
    n = len(mono) + pad
    dry = np.zeros(n, dtype=np.float32)
    dry[: len(mono)] = mono

    left = dry.copy()
    right = dry.copy()
    taps_l = [(0.013, 0.34), (0.029, 0.24), (0.053, 0.16), (0.089, 0.10)]
    taps_r = [(0.017, 0.33), (0.037, 0.23), (0.064, 0.15), (0.103, 0.09)]
    for d_sec, g in taps_l:
        d = int(d_sec * SR)
        if d < n:
            left[d:] += dry[: n - d] * (g * decay)
    for d_sec, g in taps_r:
        d = int(d_sec * SR)
        if d < n:
            right[d:] += dry[: n - d] * (g * decay)

    left = _lowpass(left, 9500, 1) * 0.35 + left * 0.65
    right = _lowpass(right, 9500, 1) * 0.35 + right * 0.65
    return np.stack([left, right], axis=1)


def _to_stereo(mono, pan=0.0, width_ms=0.0, reverb=0.0):
    if reverb > 0.0:
        st = _room_tail(mono, decay=reverb, tail_sec=0.18 + 0.18 * reverb)
    else:
        st = np.stack([mono, mono], axis=1).astype(np.float32)
    if width_ms > 0.0:
        d = max(1, int((width_ms / 1000.0) * SR))
        if d < len(st):
            st[d:, 1] = st[:-d, 1]
    pan = float(np.clip(pan, -0.85, 0.85))
    ang = (pan + 1.0) * (np.pi / 4.0)
    st[:, 0] *= np.cos(ang) * 1.15
    st[:, 1] *= np.sin(ang) * 1.15
    return st


def _sweep_stereo(mono, direction=1):
    """Subtle L->R or R->L stereo pan sweep for motion transitions."""
    n = len(mono)
    p = np.linspace(-0.42 * direction, 0.42 * direction, n, dtype=np.float32)
    ang = (p + 1.0) * (np.pi / 4.0)
    return np.stack([mono * np.cos(ang) * 1.15, mono * np.sin(ang) * 1.15], axis=1)


# ==================== TRANSITIONS & MOTION ====================

def synth_whoosh(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.32, 0.27, 0.36][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    if v == 0:
        # Warm low-mid cinema air whoosh + gentle sub body
        body = _bandpass(noise, 180 * pitch, 1450 * pitch, 3)
        air = _bandpass(noise, 1200 * pitch, 4200 * pitch, 2) * 0.32
        sub = np.sin(2 * np.pi * (85 * pitch) * t) * 0.22
        env = np.sin(np.pi * t / dur) ** 1.45
        sig = (body + air + sub) * env
    elif v == 1:
        # Resonant Doppler sweep
        f_env = (190 + 620 * np.sin(np.pi * t / dur)) * pitch
        tone = np.sin(2 * np.pi * np.cumsum(f_env) / SR) * 0.28
        air = _bandpass(noise, 320 * pitch, 2600 * pitch, 3)
        env = (t / dur) ** 0.85 * np.exp(-np.maximum(0, t - dur * 0.35) * 9.5)
        sig = (air + tone) * env
    else:
        # Silky wide breathy pass
        air = _bandpass(noise, 450 * pitch, 3400 * pitch, 3)
        low = _lowpass(noise, 300 * pitch, 2) * 0.45
        env = np.sin(np.pi * t / dur) ** 1.8
        sig = (air + low) * env
    return _sweep_stereo(_norm(sig, 0.72), direction=1 if v % 2 == 0 else -1)


def synth_swoosh(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.19, 0.16, 0.22][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    lo = [600, 950, 480][v] * pitch
    hi = [4200, 5600, 3200][v] * pitch
    filtered = _bandpass(noise, lo, hi, 3)
    f_sweep = (520 + 900 * (t / dur)) * pitch if v != 2 else (980 - 520 * (t / dur)) * pitch
    harmonic = np.sin(2 * np.pi * np.cumsum(f_sweep) / SR) * 0.18
    env = (t / dur) ** 0.65 * np.exp(-t * (13.5 + v * 2.5))
    return _sweep_stereo(_norm((filtered + harmonic) * env, 0.66), direction=-1 if v == 1 else 1)


def synth_whip_pan(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.22, 0.19, 0.25][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    mid = _bandpass(noise, 380 * pitch, 3600 * pitch, 3)
    sub_f = (140 * np.exp(-t * 14) + 52) * pitch
    sub = np.sin(2 * np.pi * np.cumsum(sub_f) / SR) * 0.55
    env = np.sin(np.pi * (t / dur) ** 0.75) ** 1.4
    sig = (mid * 0.85 + sub) * env
    return _sweep_stereo(_norm(sig, 0.78), direction=1 if v != 1 else -1)


def synth_air_swipe(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.15, 0.13, 0.18][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    lo = [1400, 1900, 1100][v] * pitch
    hi = [6800, 8200, 5400][v] * pitch
    env = np.sin(np.pi * t / dur) ** (1.1 + 0.3 * v)
    return _sweep_stereo(_norm(_bandpass(noise, lo, hi, 3) * env, 0.55), direction=1 if v % 2 == 0 else -1)


def synth_zoom_in(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.28, 0.24, 0.33][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    base = [170, 210, 145][v] * pitch
    span = [680, 760, 580][v] * pitch
    freq = base + span * (t / dur) ** 1.65
    ph = 2 * np.pi * np.cumsum(freq) / SR
    tone = 0.65 * np.sin(ph) + 0.22 * np.sin(2 * ph)
    air = _bandpass(rng.standard_normal(n), 550 * pitch, 3400 * pitch, 2) * 0.45
    env = np.sin(np.pi * t / dur) ** 1.25
    return _to_stereo(_norm((tone + air) * env, 0.66), width_ms=4.5, reverb=0.18)


def synth_zoom_out(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.28, 0.24, 0.32][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    top = [860, 960, 760][v] * pitch
    drop = [650, 720, 560][v] * pitch
    freq = top - drop * (t / dur) ** 1.45
    ph = 2 * np.pi * np.cumsum(freq) / SR
    tone = 0.65 * np.sin(ph) + 0.20 * np.sin(2 * ph)
    air = _bandpass(rng.standard_normal(n), 320 * pitch, 2500 * pitch, 2) * 0.45
    env = np.sin(np.pi * t / dur) ** 1.25
    return _to_stereo(_norm((tone + air) * env, 0.66), width_ms=4.5, reverb=0.18)


def synth_page_turn(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.18, 0.15, 0.21][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    crisp = _bandpass(noise, 1200 * pitch, 5800 * pitch, 2)
    flick = _bandpass(noise, 2400 * pitch, 7200 * pitch, 2) * np.exp(-((t - dur * 0.45) / 0.025) ** 2)
    env = np.sin(np.pi * t / dur) ** 1.3
    return _sweep_stereo(_norm((crisp * 0.55 + flick * 0.9) * env, 0.58), direction=1 if v % 2 == 0 else -1)


# ==================== UI & TACTILE FOLEY ====================

def synth_pop(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.095, 0.11, 0.085][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    if v == 0:
        # Organic bubble cork pop
        freq = (240 + 520 * np.exp(-t * 38)) * pitch
        ph = 2 * np.pi * np.cumsum(freq) / SR
        sig = (0.8 * np.sin(ph) + 0.2 * np.sin(2 * ph)) * np.exp(-t * 34) * (1 - np.exp(-t * 460))
    elif v == 1:
        # Warm wooden marimba pop
        f0 = 392.0 * pitch
        sig = (
            0.72 * np.sin(2 * np.pi * f0 * t)
            + 0.25 * np.sin(2 * np.pi * (f0 * 3.98) * t) * np.exp(-t * 55)
        ) * np.exp(-t * 26) * (1 - np.exp(-t * 520))
    else:
        # Crisp tactile rubber snap
        freq = (310 + 640 * np.exp(-t * 52)) * pitch
        ph = 2 * np.pi * np.cumsum(freq) / SR
        trans = _bandpass(rng.standard_normal(n), 1500, 4800, 2) * np.exp(-t * 140) * 0.25
        sig = (np.sin(ph) * np.exp(-t * 42) + trans) * (1 - np.exp(-t * 550))
    return _to_stereo(_norm(sig, 0.76), pan=[-0.08, 0.08, 0.0][v], reverb=0.14)


def synth_bloop(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.13, 0.15, 0.12][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    start_f = [290, 350, 250][v] * pitch
    rise_f = [390, 460, 320][v] * pitch
    freq = start_f + rise_f * (1 - np.exp(-t * (26 + v * 5)))
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sig = (0.82 * np.sin(ph) + 0.18 * np.sin(2 * ph)) * np.exp(-t * (23 + v * 2)) * (1 - np.exp(-t * 360))
    return _to_stereo(_norm(sig, 0.72), pan=[0.1, -0.1, 0.0][v], reverb=0.18)


def synth_tick(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.042
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    if v == 0:
        f = 1520 * pitch
        sig = (0.7 * np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.1 * f * t)) * np.exp(-t * 105)
    elif v == 1:
        # Soft wooden clave tick
        f = 1180 * pitch
        sig = (0.75 * np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.75 * f * t)) * np.exp(-t * 90)
    else:
        # Crisp mechanical detent
        trans = _bandpass(rng.standard_normal(n), 2200 * pitch, 6500 * pitch, 2) * np.exp(-t * 160)
        sig = trans + 0.55 * np.sin(2 * np.pi * 1850 * pitch * t) * np.exp(-t * 120)
    return _to_stereo(_norm(sig, 0.54), pan=[-0.06, 0.06, 0.0][v], reverb=0.08)


def synth_ratchet(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.19, 0.22, 0.16][v]
    n = int(SR * dur)
    sig = np.zeros(n, dtype=np.float32)
    steps = [4, 5, 4][v]
    for k in range(steps):
        step_p = pitch * (1.0 + 0.06 * k)
        tk = synth_tick((v + k) % 3, step_p, rng)[:, 0]
        spacing = (dur * 0.78) / max(1, steps)
        idx = int(k * spacing * SR)
        end = min(n, idx + len(tk))
        sig[idx:end] += tk[: end - idx] * (0.65 + 0.1 * k)
    return _to_stereo(_norm(sig, 0.58), reverb=0.1)


def synth_click(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.065
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f0 = [880, 1080, 740][v] * pitch
    freq = f0 + (1250 * pitch) * np.exp(-t * 78)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    snap = _bandpass(rng.standard_normal(n), 2000, 6200, 2) * np.exp(-t * 180) * 0.3
    sig = (np.sin(ph) * np.exp(-t * 68) + snap) * (1 - np.exp(-t * 620))
    return _to_stereo(_norm(sig, 0.70), reverb=0.1)


def synth_switch(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.085
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f1 = [1150, 980, 1320][v] * pitch
    f2 = [1880, 1620, 2140][v] * pitch
    s1 = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 92)
    shift = int(0.026 * SR)
    s2 = np.zeros(n)
    t2 = np.linspace(0, dur - 0.026, n - shift, endpoint=False)
    s2[shift:] = np.sin(2 * np.pi * f2 * t2) * np.exp(-t2 * 96)
    return _to_stereo(_norm(s1 + 0.85 * s2, 0.66), reverb=0.1)


def synth_type_burst(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.22
    n = int(SR * dur)
    sig = np.zeros(n, dtype=np.float32)
    offsets = [[0.0, 0.052, 0.11, 0.155], [0.0, 0.045, 0.095], [0.0, 0.06, 0.115, 0.17]][v]
    for i, off in enumerate(offsets):
        kp = synth_click((v + i) % 3, pitch * (0.94 + 0.05 * i), rng)[:, 0]
        idx = int(off * SR)
        end = min(n, idx + len(kp))
        sig[idx:end] += kp[: end - idx] * (0.75 + 0.08 * (i % 2))
    return _to_stereo(_norm(sig, 0.56), reverb=0.12)


def synth_camera_shutter(variant=0, pitch=1.0, rng=None):
    dur = 0.14
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    c1 = _bandpass(noise, 1800 * pitch, 6500 * pitch, 2) * np.exp(-t * 140)
    shift = int(0.042 * SR)
    c2 = np.zeros(n)
    t2 = np.linspace(0, dur - 0.042, n - shift, endpoint=False)
    c2[shift:] = _bandpass(noise[shift:], 1200 * pitch, 4800 * pitch, 2) * np.exp(-t2 * 115) * 0.85
    body = np.sin(2 * np.pi * 240 * pitch * t) * np.exp(-t * 55) * 0.35
    return _to_stereo(_norm(c1 + c2 + body, 0.66), reverb=0.14)


# ==================== IMPACTS & TECH ====================

def synth_thud(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.23, 0.20, 0.26][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f_low = [52, 62, 46][v] * pitch
    f_hi = [98, 115, 85][v] * pitch
    freq = f_low + f_hi * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    punch = _lowpass(rng.standard_normal(n), 420 * pitch, 2) * np.exp(-t * 48) * 0.28
    sig = (np.sin(ph) * np.exp(-t * 15.5) + punch) * (1 - np.exp(-t * 320))
    return _to_stereo(_norm(sig, 0.82), reverb=0.16)


def synth_bass_drop(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.46, 0.40, 0.52][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f_end = [40, 46, 36][v] * pitch
    f_span = [125, 145, 105][v] * pitch
    freq = f_end + f_span * np.exp(-t * (10.5 + v * 1.2))
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(ph) + 0.18 * np.tanh(2.2 * np.sin(ph))
    air = _lowpass(rng.standard_normal(n), 600, 2) * np.exp(-t * 16) * 0.25
    env = np.exp(-t * 6.8) * (1 - np.exp(-t * 260))
    return _to_stereo(_norm((sub + air) * env, 0.85), reverb=0.22)


def synth_impact_hit(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.44
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sub_f = (44 + 135 * np.exp(-t * 22)) * pitch
    sub = np.sin(2 * np.pi * np.cumsum(sub_f) / SR) * np.exp(-t * 8.5)
    crack = _bandpass(rng.standard_normal(n), 700 * pitch, 4800 * pitch, 2) * np.exp(-t * 38) * 0.6
    metal = np.sin(2 * np.pi * (420 * pitch) * t) * np.exp(-t * 12) * 0.18
    sig = (sub + crack + metal) * (1 - np.exp(-t * 480))
    return _to_stereo(_norm(sig, 0.84), width_ms=5.0, reverb=0.32)


def synth_glitch(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.14, 0.12, 0.17][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    step_rate = [42, 58, 34][v]
    f_mod = (380 + 720 * ((t * step_rate).astype(int) % 3)) * pitch
    carrier = np.sign(np.sin(2 * np.pi * f_mod * t))
    gate = ((t * (step_rate * 1.5)).astype(int) % 2 == 0).astype(np.float32)
    sig = _bandpass(carrier * gate, 420 * pitch, 4600 * pitch, 2) * np.exp(-t * 17)
    return _to_stereo(_norm(sig, 0.52), pan=[-0.18, 0.18, 0.0][v], reverb=0.12)


def synth_power_down(variant=0, pitch=1.0, rng=None):
    dur = 0.38
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = (540 * np.exp(-t * 6.5) + 55) * pitch
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sig = (0.72 * np.sin(ph) + 0.28 * np.sin(2 * ph)) * np.exp(-t * 5.2) * (1 - np.exp(-t * 180))
    return _to_stereo(_norm(sig, 0.68), reverb=0.22)


def synth_radar_ping(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.42
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = [1046.5, 1174.66, 987.77][v] * pitch
    sig = (0.75 * np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 18))
    sig *= np.exp(-t * 8.5) * (1 - np.exp(-t * 280))
    return _to_stereo(_norm(sig, 0.60), width_ms=6.0, reverb=0.38)


# ==================== REVEALS & MUSICAL ACCENTS ====================

def synth_chime(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.52
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chords = [
        [587.33, 880.0, 1174.66, 1479.98],   # D major 9 shimmer
        [523.25, 783.99, 987.77, 1318.51],   # C maj7 warm Rhodes
        [659.25, 987.77, 1318.51, 1567.98],  # E minor 9 glassy
    ][v]
    sig = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(chords):
        w = [0.50, 0.32, 0.20, 0.12][i]
        d = i * 0.014
        dt = np.maximum(0.0, t - d)
        mask = (t >= d).astype(np.float32)
        sig += mask * w * np.sin(2 * np.pi * f * pitch * dt) * np.exp(-dt * (6.2 + i * 1.1)) * (1 - np.exp(-dt * 180))
    return _to_stereo(_norm(sig, 0.66), width_ms=6.0, reverb=0.34)


def synth_spark(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.34
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sets = [
        [1760.0, 2349.3, 3520.0],
        [1568.0, 2093.0, 3136.0],
        [1975.5, 2637.0, 3951.1],
    ][v]
    sig = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(sets):
        sig += [0.5, 0.35, 0.22][i] * np.sin(2 * np.pi * f * pitch * t)
    sig *= np.exp(-t * 11.5) * (1 - np.exp(-t * 240))
    return _to_stereo(_norm(sig, 0.50), pan=[0.14, -0.14, 0.0][v], reverb=0.30)


def synth_shimmer(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.56
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    arps = [
        [1046.5, 1318.5, 1568.0, 2093.0],
        [987.77, 1174.66, 1479.98, 1975.53],
        [880.0, 1174.66, 1318.51, 1760.0],
    ][v]
    sig = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(arps):
        delay = i * 0.042
        dt = np.maximum(0.0, t - delay)
        mask = (t >= delay).astype(np.float32)
        sig += mask * np.sin(2 * np.pi * f * pitch * dt) * np.exp(-dt * 8.0) * (1 - np.exp(-dt * 200))
    return _to_stereo(_norm(sig, 0.58), width_ms=8.0, reverb=0.36)


def synth_rise(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = [0.42, 0.36, 0.48][v]
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = (200 + 560 * (t / dur) ** 1.8) * pitch
    ph = 2 * np.pi * np.cumsum(freq) / SR
    tone = np.sin(ph) * 0.65
    air = _bandpass(rng.standard_normal(n), 600 * pitch, 4500 * pitch, 2) * 0.35
    env = (t / dur) ** 1.45 * np.exp(-np.maximum(0.0, t - dur * 0.86) * 42)
    return _to_stereo(_norm((tone + air) * env, 0.56), width_ms=5.0, reverb=0.24)


def synth_success(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.46
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    pairs = [(587.33, 880.0), (523.25, 783.99), (659.25, 987.77)][v]
    s1 = np.sin(2 * np.pi * pairs[0] * pitch * t) * np.exp(-t * 10.0) * (1 - np.exp(-t * 240))
    d = 0.085
    dt = np.maximum(0.0, t - d)
    mask = (t >= d).astype(np.float32)
    s2 = mask * (0.75 * np.sin(2 * np.pi * pairs[1] * pitch * dt) + 0.25 * np.sin(2 * np.pi * pairs[1] * 2 * pitch * dt)) * np.exp(-dt * 7.5) * (1 - np.exp(-dt * 240))
    return _to_stereo(_norm(0.65 * s1 + s2, 0.66), width_ms=5.0, reverb=0.30)


def synth_notify(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.32
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    pairs = [(880.0, 1174.66), (783.99, 1046.5), (987.77, 1318.51)][v]
    s1 = np.sin(2 * np.pi * pairs[0] * pitch * t) * np.exp(-t * 16) * (1 - np.exp(-t * 320))
    d = 0.065
    dt = np.maximum(0.0, t - d)
    mask = (t >= d).astype(np.float32)
    s2 = mask * np.sin(2 * np.pi * pairs[1] * pitch * dt) * np.exp(-dt * 12) * (1 - np.exp(-dt * 320))
    return _to_stereo(_norm(0.65 * s1 + 0.9 * s2, 0.62), reverb=0.25)


def synth_ding(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.48
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = [1318.51, 1479.98, 1174.66][v] * pitch
    sig = (
        0.65 * np.sin(2 * np.pi * f * t)
        + 0.25 * np.sin(2 * np.pi * (f * 2.0) * t) * np.exp(-t * 14)
        + 0.12 * np.sin(2 * np.pi * (f * 3.01) * t) * np.exp(-t * 22)
    ) * np.exp(-t * 7.0) * (1 - np.exp(-t * 320))
    return _to_stereo(_norm(sig, 0.62), width_ms=4.0, reverb=0.32)




# ==================== V5 FOLEY, DIEGETIC & CINEMATIC SFX ====================

def synth_chair_creak(variant=0, pitch=1.0, rng=None):
    dur = 0.24
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (160 + 95 * np.sin(2 * np.pi * 6.5 * t)) * pitch
    sig = _bandpass(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * rng.standard_normal(n), 280, 1400, 2)
    env = np.sin(np.pi * t / dur) ** 1.3
    return _to_stereo(_norm(sig * env, 0.48), reverb=0.18)


def synth_keyboard_clack(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.26
    n = int(SR * dur)
    sig = np.zeros(n, dtype=np.float32)
    offs = [[0.0, 0.048, 0.095, 0.145, 0.195], [0.0, 0.055, 0.115, 0.17], [0.0, 0.04, 0.088, 0.14, 0.18]][v]
    for i, off in enumerate(offs):
        tn = int(0.032 * SR)
        tt = np.linspace(0, 0.032, tn, endpoint=False)
        key = _bandpass(rng.standard_normal(tn), 1600 * pitch, 6200 * pitch, 2) * np.exp(-tt * 150)
        key += 0.4 * np.sin(2 * np.pi * (820 + i * 70) * pitch * tt) * np.exp(-tt * 120)
        idx = int(off * SR)
        end = min(n, idx + tn)
        sig[idx:end] += key[: end - idx] * (0.7 + 0.15 * (i % 2))
    return _to_stereo(_norm(sig, 0.62), pan=[-0.12, 0.12, 0.0][v], reverb=0.14)


def synth_mouse_click(variant=0, pitch=1.0, rng=None):
    dur = 0.07
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    c1 = _bandpass(rng.standard_normal(n), 2400 * pitch, 7800 * pitch, 2) * np.exp(-t * 210)
    sh = int(0.024 * SR)
    c2 = np.zeros(n)
    t2 = np.linspace(0, dur - 0.024, n - sh, endpoint=False)
    c2[sh:] = _bandpass(rng.standard_normal(n - sh), 1800 * pitch, 5800 * pitch, 2) * np.exp(-t2 * 180) * 0.72
    return _to_stereo(_norm(c1 + c2, 0.66), reverb=0.10)


def synth_car_pass(variant=0, pitch=1.0, rng=None):
    v = variant % 3
    dur = 0.55
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    doppler = (145 - 62 * (t / dur)) * pitch
    eng = np.sin(2 * np.pi * np.cumsum(doppler) / SR) * 0.45 + np.sin(2 * np.pi * np.cumsum(doppler * 2) / SR) * 0.22
    wind = _bandpass(rng.standard_normal(n), 220 * pitch, 2200 * pitch, 3) * 0.75
    env = np.sin(np.pi * t / dur) ** 1.5
    return _sweep_stereo(_norm((eng + wind) * env, 0.68), direction=1 if v % 2 == 0 else -1)


def synth_barrier_beep(variant=0, pitch=1.0, rng=None):
    dur = 0.16
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = [2100.0, 2400.0, 1850.0][variant % 3] * pitch
    sig = np.sin(2 * np.pi * f * t) * np.exp(-t * 16) * (1 - np.exp(-t * 360))
    return _to_stereo(_norm(sig, 0.58), reverb=0.22)


def synth_door_whoosh(variant=0, pitch=1.0, rng=None):
    dur = 0.36
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    air = _bandpass(rng.standard_normal(n), 150 * pitch, 1200 * pitch, 3)
    sub = np.sin(2 * np.pi * 68 * pitch * t) * 0.45
    env = np.sin(np.pi * t / dur) ** 1.25
    return _sweep_stereo(_norm((air + sub) * env, 0.74), direction=1 if variant % 2 == 0 else -1)


def synth_bass_swell(variant=0, pitch=1.0, rng=None):
    dur = 0.65
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (48 + 38 * (t / dur) ** 1.5) * pitch
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = (0.75 * np.sin(ph) + 0.25 * np.sin(2 * ph)) * (t / dur) ** 1.6 * np.exp(-np.maximum(0, t - dur * 0.84) * 32)
    return _to_stereo(_norm(sig, 0.76), width_ms=6.0, reverb=0.28)


def synth_laser_scan(variant=0, pitch=1.0, rng=None):
    dur = 0.28
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (620 + 1450 * np.sin(np.pi * t / dur)) * pitch
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = (0.65 * np.sin(ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * t / dur)
    return _sweep_stereo(_norm(sig, 0.56), direction=1 if variant % 2 == 0 else -1)


def synth_hud_open(variant=0, pitch=1.0, rng=None):
    dur = 0.24
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (380 + 820 * (1 - np.exp(-t * 18))) * pitch
    ph = 2 * np.pi * np.cumsum(f) / SR
    air = _bandpass(rng.standard_normal(n), 1500, 6200, 2) * np.exp(-t * 28) * 0.28
    sig = (np.sin(ph) * np.exp(-t * 14) + air) * (1 - np.exp(-t * 360))
    return _to_stereo(_norm(sig, 0.64), width_ms=5.0, reverb=0.24)


def synth_camera_zoom_swoosh(variant=0, pitch=1.0, rng=None):
    dur = 0.34
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (160 + 880 * (t / dur) ** 1.8) * pitch
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.45
    air = _bandpass(rng.standard_normal(n), 400 * pitch, 4400 * pitch, 3) * 0.75
    env = np.sin(np.pi * (t / dur) ** 0.85) ** 1.35
    return _sweep_stereo(_norm((tone + air) * env, 0.72), direction=1 if variant % 2 == 0 else -1)





def synth_jet_takeoff(variant=0, pitch=1.0, rng=None):
    if rng is None: rng = np.random.default_rng(42)
    """Faint atmospheric commercial jet takeoff: soft turbine rush + rising jet whistle with L->R pan."""
    dur = 2.35
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    # Soft filtered turbine noise envelope
    env = np.sin(np.pi * (t / dur)) ** 1.35
    noise = rng.standard_normal(n).astype(np.float64)
    # Smooth low-mid rumble via simple moving average
    k = 18
    rumble = np.convolve(noise, np.ones(k) / k, mode="same")
    # Rising jet-engine turbine whistle (gentle Doppler climb 340 Hz -> 1080 Hz)
    f0 = (340.0 + variant * 28.0) * pitch
    f1 = (1080.0 + variant * 40.0) * pitch
    phase = 2.0 * np.pi * (f0 * t + 0.5 * (f1 - f0) * (t ** 2) / dur)
    whistle = 0.24 * np.sin(phase) + 0.09 * np.sin(2.0 * phase)
    mono = (0.36 * rumble + whistle) * env * 0.42
    # Gentle stereo pan from left (-0.5) to right (+0.5) as plane climbs across frame
    pan = np.linspace(-0.45, 0.45, n)
    left = mono * np.sqrt(0.5 * (1.0 - pan))
    right = mono * np.sqrt(0.5 * (1.0 + pan))
    return np.stack([left, right], axis=1).astype(np.float32)

# ==================== V8 STUDIO MULTI-HARMONIC & SOCIAL CTA FOLEY ====================

def synth_fb_like_pop(variant=0, pitch=1.0, rng=None):
    """Authentic Facebook-style upward bubble pop: crisp transient + resonant pitch-swept bloop + warm thump."""
    dur = 0.165
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # 1) Rapid upward pitch-swept sine/triangle bubble pop (190 Hz -> 980 Hz in 36ms)
    glide = (190.0 + 790.0 * (1.0 - np.exp(-t * 62.0))) * pitch
    ph = 2 * np.pi * np.cumsum(glide) / SR
    pop_body = (0.76 * np.sin(ph) + 0.22 * np.sin(2.0 * ph) + 0.08 * np.sin(3.0 * ph))
    pop_env = (1.0 - np.exp(-t * 650.0)) * np.exp(-t * 28.0)
    # 2) Subtle warm low-mid thumb thump (115 Hz -> 68 Hz)
    thump_f = (115.0 * np.exp(-t * 35.0) + 65.0) * pitch
    thump = np.sin(2 * np.pi * np.cumsum(thump_f) / SR) * np.exp(-t * 48.0) * 0.42
    # 3) Tiny crisp upper-air "plop" click at 12ms
    snap = _bandpass(rng.standard_normal(n), 1800 * pitch, 5600 * pitch, 2) * np.exp(-((t - 0.008) / 0.004) ** 2) * 0.24
    # 4) Soft sparkling harmonic tail (1320 Hz)
    sparkle = np.sin(2 * np.pi * (1320.0 * pitch) * t) * np.exp(-np.maximum(0, t - 0.025) * 32.0) * (t > 0.020) * 0.14
    sig = pop_body * pop_env + thump + snap + sparkle
    return _to_stereo(_norm(sig, 0.88), pan=-0.12 if variant % 2 == 0 else 0.0, width_ms=3.0, reverb=0.22)


def synth_follow_joy(variant=0, pitch=1.0, rng=None):
    """Joyful sparkling major-9th ascending marimba/celesta arpeggio (C5-E5-G5-B5-D6) with stereo spread."""
    dur = 0.62
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    notes = [523.25, 659.25, 783.99, 987.77, 1174.66]  # C5, E5, G5, B5, D6 (Cmaj9)
    offsets = [0.0, 0.048, 0.096, 0.148, 0.205]
    pans = [-0.45, -0.22, 0.0, 0.24, 0.48]
    out = np.zeros((n, 2), dtype=np.float32)
    for idx, (f0, off, pan) in enumerate(zip(notes, offsets, pans)):
        f = f0 * pitch
        dt = np.maximum(0.0, t - off)
        mask = (t >= off).astype(np.float32)
        env = (1.0 - np.exp(-dt * 420.0)) * np.exp(-dt * (9.5 - idx * 0.8)) * mask
        # Warm marimba fundamental + crystalline celesta 2nd & 3.98th partials
        tone = (
            0.68 * np.sin(2 * np.pi * f * dt)
            + 0.24 * np.sin(2 * np.pi * (2.0 * f) * dt) * np.exp(-dt * 12.0)
            + 0.11 * np.sin(2 * np.pi * (3.98 * f) * dt) * np.exp(-dt * 28.0)
        ) * env
        ang = (pan + 1.0) * (np.pi / 4.0)
        out[:, 0] += tone * np.cos(ang)
        out[:, 1] += tone * np.sin(ang)
    # Add airy shimmer swell under final chord
    shimmer_l = _room_tail(out[:, 0], decay=0.35, tail_sec=0.22)[:n, 0]
    shimmer_r = _room_tail(out[:, 1], decay=0.35, tail_sec=0.22)[:n, 1]
    out[:, 0] = out[:, 0] * 0.72 + shimmer_l * 0.45
    out[:, 1] = out[:, 1] * 0.72 + shimmer_r * 0.45
    m = np.max(np.abs(out))
    return (out / (m + 1e-6)) * 0.86


def synth_sub_bell_click(variant=0, pitch=1.0, rng=None):
    """Two-stage Subscribe + Bell: crisp mechanical mouse click -> 90ms -> authentic metallic bell ring."""
    dur = 0.92
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Stage 1 (0ms): Crisp tactile mechanical button click + subtle low thock
    click_noise = _bandpass(rng.standard_normal(n), 2200 * pitch, 7800 * pitch, 3) * np.exp(-t * 280.0) * 0.85
    click_thock = np.sin(2 * np.pi * (240.0 * pitch) * t) * np.exp(-t * 140.0) * 0.48
    click_sig = (click_noise + click_thock) * (t < 0.045)

    # Stage 2 (92ms & 205ms double-tap ring): Authentic metallic bell with inharmonic partials
    bell_sig = np.zeros(n, dtype=np.float32)
    f_bell = 1480.0 * pitch  # F#6 bright YouTube-like notification bell
    partials = [(1.0, 0.62, 4.4), (2.0, 0.28, 6.2), (2.756, 0.22, 8.0), (4.07, 0.12, 11.5), (5.404, 0.08, 15.0)]
    for strike_t, strike_gain in [(0.092, 1.0), (0.215, 0.58)]:
        dt = np.maximum(0.0, t - strike_t)
        mask = (t >= strike_t).astype(np.float32)
        strike = np.zeros(n, dtype=np.float32)
        # Subtle metallic hammer transient
        hammer = _bandpass(rng.standard_normal(n), 3200, 9200, 2) * np.exp(-dt * 260.0) * 0.16 * mask
        # Subtle 8.5 Hz bell swing tremolo
        trem = 1.0 + 0.09 * np.sin(2 * np.pi * 8.5 * dt)
        for ratio, amp, dec in partials:
            strike += amp * np.sin(2 * np.pi * (f_bell * ratio) * dt) * np.exp(-dt * dec) * mask
        bell_sig += (strike * trem * (1.0 - np.exp(-dt * 700.0)) + hammer) * strike_gain

    sig = click_sig * 0.85 + bell_sig * 0.92
    return _to_stereo(_norm(sig, 0.90), pan=0.06, width_ms=5.5, reverb=0.34)


def synth_flowchart_pulse(variant=0, pitch=1.0, rng=None):
    """Sleek embossed 2D diagram/flowchart node activation ping with liquid harmonic."""
    dur = 0.24
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    base = [660.0, 783.99, 880.0][variant % 3] * pitch
    sig = (
        0.65 * np.sin(2 * np.pi * base * t)
        + 0.28 * np.sin(2 * np.pi * (base * 1.5) * t) * np.exp(-t * 16.0)
        + 0.12 * np.sin(2 * np.pi * (base * 3.0) * t) * np.exp(-t * 34.0)
    ) * (1.0 - np.exp(-t * 480.0)) * np.exp(-t * 14.0)
    return _to_stereo(_norm(sig, 0.68), pan=[-0.22, 0.0, 0.22][variant % 3], width_ms=4.0, reverb=0.25)


def synth_lod_morph(variant=0, pitch=1.0, rng=None):
    """Crystalline geometric resolution step-up shimmer for LOD transitions."""
    dur = 0.34
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f0 = [440.0, 554.37, 659.25][variant % 3] * pitch
    f_sweep = f0 * (1.0 + 0.5 * (t / dur) ** 1.3)
    ph = 2 * np.pi * np.cumsum(f_sweep) / SR
    tone = (0.58 * np.sin(ph) + 0.28 * np.sin(2.0 * ph) + 0.14 * np.sin(3.0 * ph))
    air = _bandpass(rng.standard_normal(n), 2400 * pitch, 7200 * pitch, 2) * 0.22
    env = np.sin(np.pi * t / dur) ** 1.15
    return _sweep_stereo(_norm((tone + air) * env, 0.72), direction=1 if variant % 2 == 0 else -1)


def synth_radar_sweep(variant=0, pitch=1.0, rng=None):
    """Tactical frustum cone sonar sweep with warm low-mid resonance."""
    dur = 0.42
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = (340.0 + 520.0 * np.sin(np.pi * t / dur)) * pitch
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (0.62 * np.sin(ph) + 0.22 * np.sin(2.0 * ph)) * np.sin(np.pi * t / dur) ** 1.2
    air = _bandpass(rng.standard_normal(n), 420 * pitch, 2400 * pitch, 3) * 0.35 * np.sin(np.pi * t / dur)
    return _sweep_stereo(_norm(tone + air, 0.68), direction=1 if variant % 2 == 0 else -1)


GENERATORS = {
    # Transitions & Motion
    "whoosh": synth_whoosh,
    "swoosh": synth_swoosh,
    "whip_pan": synth_whip_pan,
    "air_swipe": synth_air_swipe,
    "zoom_in": synth_zoom_in,
    "zoom_out": synth_zoom_out,
    "page_turn": synth_page_turn,
    # UI & Tactile Foley
    "pop": synth_pop,
    "bloop": synth_bloop,
    "tick": synth_tick,
    "ratchet": synth_ratchet,
    "click": synth_click,
    "switch": synth_switch,
    "type_burst": synth_type_burst,
    "camera_shutter": synth_camera_shutter,
    # Impacts & Tech
    "thud": synth_thud,
    "bass_drop": synth_bass_drop,
    "impact_hit": synth_impact_hit,
    "glitch": synth_glitch,
    "power_down": synth_power_down,
    "radar_ping": synth_radar_ping,
    # Reveals & Musical
    "chime": synth_chime,
    "spark": synth_spark,
    "shimmer": synth_shimmer,
    "rise": synth_rise,
    "success": synth_success,
    "notify": synth_notify,
    "ding": synth_ding,
    # V5 Foley, Diegetic & Cinematic
    "chair_creak": synth_chair_creak,
    "keyboard_clack": synth_keyboard_clack,
    "mouse_click": synth_mouse_click,
    "car_pass": synth_car_pass,
    "barrier_beep": synth_barrier_beep,
    "door_whoosh": synth_door_whoosh,
    "bass_swell": synth_bass_swell,
    "laser_scan": synth_laser_scan,
    "hud_open": synth_hud_open,
    "camera_zoom_swoosh": synth_camera_zoom_swoosh,
    # V8 Studio Multi-Harmonic & Social CTA Foley
    "fb_like_pop": synth_fb_like_pop,
    "follow_joy": synth_follow_joy,
    "sub_bell_click": synth_sub_bell_click,
    "flowchart_pulse": synth_flowchart_pulse,
    "lod_morph": synth_lod_morph,
    "radar_sweep": synth_radar_sweep,
    "jet_takeoff": synth_jet_takeoff,
}


def get_duration(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return float(subprocess.check_output(cmd, text=True).strip())


def main():
    parser = argparse.ArgumentParser(description="Synthesize 44-sound stereo non-repetitive SFX and mix with narration")
    parser.add_argument("--narration", required=True, help="Input narration audio path")
    parser.add_argument("--cues", required=True, help="JSON file: [{\"time_ms\": 1200, \"type\": \"whoosh\", \"gain\": 1.0}]")
    parser.add_argument("--output", required=True, help="Output mixed audio path (.m4a or .wav)")
    parser.add_argument("--sfx-db", type=float, default=-11.0, help="SFX attenuation in dB (default -11.0 for balanced visual-locked cues)")
    parser.add_argument("--seed", type=int, default=42, help="Deterministic RNG seed for acoustic variation")
    args = parser.parse_args()

    duration = get_duration(args.narration)
    with open(args.cues, "r", encoding="utf-8") as f:
        cues = json.load(f)

    total_samples = int(np.ceil((duration + 0.8) * SR))
    sfx_track = np.zeros((total_samples, 2), dtype=np.float32)
    base_gain = 10 ** (args.sfx_db / 20.0)
    rng = np.random.default_rng(args.seed)

    # Round-robin counter per sound type so consecutive cues never repeat the same variant
    variant_counts = {}
    used_count = 0

    for cue in cues:
        sfx_type = cue.get("type", "pop")
        if sfx_type not in GENERATORS:
            continue
        eff_ms = max(0.0, float(cue["time_ms"]) + float(cue.get("lead_ms", 0)))
        start_idx = int((eff_ms / 1000.0) * SR)
        if start_idx < 0 or start_idx >= total_samples:
            continue

        idx_for_type = variant_counts.get(sfx_type, 0)
        variant_counts[sfx_type] = idx_for_type + 1

        variant = int(cue.get("variant", idx_for_type % 3))
        # Gentle deterministic pitch drift (+/- 5%) so repeated triggers feel alive
        pitch = float(cue.get("pitch", 1.0 + rng.uniform(-0.055, 0.055)))
        cue_gain = base_gain * float(cue.get("gain", 1.0))

        wave = GENERATORS[sfx_type](variant=variant, pitch=pitch, rng=rng) * cue_gain
        end_idx = min(total_samples, start_idx + len(wave))
        sfx_track[start_idx:end_idx, :] += wave[: end_idx - start_idx, :]
        used_count += 1

    # Soft tanh limiter so dense beats stay warm, punchy, and never clip
    sfx_track = np.tanh(sfx_track * 1.12) * 0.92

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        sfx_wav = tmp.name

    try:
        wavfile.write(sfx_wav, SR, (sfx_track * 32767).astype(np.int16))
        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(args.narration),
            "-i", sfx_wav,
            "-filter_complex", "[0:a]aformat=channel_layouts=stereo[a0];[a0][1:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]",
            "-map", "[aout]",
            *(["-c:a", "pcm_s16le"] if args.output.lower().endswith(".wav") else ["-c:a", "aac", "-b:a", "192k"]),
            os.path.abspath(args.output),
        ]
        subprocess.check_call(cmd)
        print(f"Mixed narration + {used_count} stereo SFX cues (44-sound anti-repeat engine) -> {args.output}")
    finally:
        if os.path.exists(sfx_wav):
            os.remove(sfx_wav)


if __name__ == "__main__":
    main()
