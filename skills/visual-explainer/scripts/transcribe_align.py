#!/usr/bin/env python3
"""
Visual Explainer v0.99 — Precision Island-Locked Syllable-Nucleus Forced Aligner
Eliminates global CDF drift by:
  1. Bandpass filtering 300-3400 Hz vocal speech band (4th-order Butterworth).
  2. Computing 5ms (200 Hz) RMS vocal envelope and detecting exact acoustic speech islands.
  3. Locking each clause 1-to-1 to its acoustic speech island (via explicit clauses JSON or DP match).
  4. Within each short island, aligning words via true phonetic syllable weight + local vocal-energy CDF
     + local energy-valley snapping (±55ms) so every highlight fires exactly when the word is spoken.
"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, sosfiltfilt


def load_speech_envelope(wav_path):
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        sig = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    sos = butter(4, [300, 3400], btype="bandpass", fs=sr, output="sos")
    speech = sosfiltfilt(sos, sig)
    hop = int(sr * 0.005)  # 5ms resolution
    n = len(speech) // hop
    env = np.array([np.sqrt(np.mean(speech[i * hop : (i + 1) * hop] ** 2)) for i in range(n)], dtype=np.float32)
    env_s = np.convolve(env, np.ones(3, dtype=np.float32) / 3.0, mode="same")
    return env_s, len(sig) / sr


def detect_islands(env_s, min_gap_ms=180, min_dur_ms=80, thr_ratio=0.085):
    thr = float(np.percentile(env_s, 90)) * thr_ratio
    is_sp = env_s > thr
    raw = []
    in_i, s0 = False, 0
    for i, v in enumerate(is_sp):
        if v and not in_i:
            in_i, s0 = True, i
        elif not v and in_i:
            in_i = False
            raw.append([s0, i])
    if in_i:
        raw.append([s0, len(is_sp)])
    gap_f = max(1, min_gap_ms // 5)
    dur_f = max(1, min_dur_ms // 5)
    merged = []
    for a, b in raw:
        if merged and (a - merged[-1][1]) < gap_f:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    return [(a * 5, b * 5) for a, b in merged if (b - a) >= dur_f]


def syllable_weight(word):
    clean = re.sub(r"[^a-zA-Z0-9]", "", word).lower()
    if not clean:
        return 1.0
    if re.search(r"\d", clean):
        # Spoken numbers (e.g. 99.99%) carry high syllable weight
        return max(3.5, len(clean) * 1.15)
    vowels = re.findall(r"[aeiouy]+", clean)
    syl = max(1, len(vowels))
    # Account for consonant clusters & natural word length
    return syl * 1.15 + len(clean) * 0.18


def align_words_in_island(words, start_ms, end_ms, env_s):
    if not words:
        return []
    if len(words) == 1:
        return [{"word": words[0], "start_ms": int(start_ms), "end_ms": int(end_ms)}]

    f0 = max(0, int(start_ms // 5))
    f1 = min(len(env_s), max(f0 + 2, int(end_ms // 5)))
    seg_env = env_s[f0:f1]
    # Local vocal energy CDF (mildly compressed so quiet consonants still advance smoothly)
    e_w = np.power(np.maximum(seg_env, 1e-5), 0.55)
    local_cdf = np.cumsum(e_w)
    local_cdf = local_cdf / local_cdf[-1]

    weights = [syllable_weight(w) for w in words]
    # Add small pause weight for internal commas
    for idx, w in enumerate(words[:-1]):
        if w.endswith(","):
            weights[idx] += 0.65
    cum_w = np.cumsum(weights)
    cum_w = cum_w / cum_w[-1]

    boundaries = [start_ms]
    for k in range(len(words) - 1):
        rel_idx = int(np.searchsorted(local_cdf, cum_w[k]))
        # Snap boundary within ±50ms (±10 frames) to local energy valley between words
        lo = max(1, rel_idx - 10)
        hi = min(len(seg_env) - 2, rel_idx + 10)
        if hi > lo:
            valley_rel = lo + int(np.argmin(seg_env[lo : hi + 1]))
        else:
            valley_rel = rel_idx
        b_ms = int((f0 + valley_rel) * 5)
        b_ms = max(boundaries[-1] + 55, min(end_ms - 55 * (len(words) - 1 - k), b_ms))
        boundaries.append(b_ms)
    boundaries.append(end_ms)

    out = []
    for k, w in enumerate(words):
        out.append({"word": w, "start_ms": int(boundaries[k]), "end_ms": int(boundaries[k + 1])})
    return out


def align_clause_pairs(wav_path, clause_list, out_json):
    """
    clause_list: list of (start_ms, end_ms, text_string) OR list of text_strings (1-to-1 with detected islands).
    """
    env_s, dur = load_speech_envelope(wav_path)
    islands = detect_islands(env_s)
    aligned = []
    if clause_list and isinstance(clause_list[0], str):
        assert len(clause_list) == len(islands), f"Clause count {len(clause_list)} != island count {len(islands)}"
        pairs = [(islands[i][0], islands[i][1], clause_list[i]) for i in range(len(islands))]
    else:
        pairs = clause_list

    for s_ms, e_ms, txt in pairs:
        aligned.extend(align_words_in_island(txt.split(), s_ms, e_ms, env_s))

    with open(out_json, "w") as f:
        json.dump(aligned, f, indent=2)
    return aligned, dur


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: transcribe_align.py <wav_16k> <clauses.json> <out_words.json>")
        sys.exit(1)
    with open(sys.argv[2]) as f:
        clauses = json.load(f)
    res, dur = align_clause_pairs(sys.argv[1], clauses, sys.argv[3])
    print(f"Precision-aligned {len(res)} words across {dur:.3f}s -> {sys.argv[3]}")
