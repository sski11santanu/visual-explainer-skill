#!/usr/bin/env python3
"""
Transcribe and/or word-align narration audio into millisecond JSON timestamps:
[{"word": "...", "start_ms": 0, "end_ms": 320}, ...]

Supports two modes:
1. Gold-standard `faster-whisper` word-level transcription (default when installed).
2. Zero-internet offline VAD + syllable-weighted alignment (--offline-align --transcript <file>)
   using only ffmpeg + numpy + scipy so it works even in air-gapped sandboxes.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile


def get_audio_duration_ms(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return int(round(float(subprocess.check_output(cmd, text=True).strip()) * 1000))


def load_transcript_words(transcript_arg):
    if os.path.isfile(transcript_arg):
        with open(transcript_arg, "r", encoding="utf-8") as f:
            text = f.read()
    else:
        text = transcript_arg
    tokens = [t for t in re.split(r"\s+", text.strip()) if t]
    return text.strip(), tokens


def syllable_weight(word):
    clean = re.sub(r"[^a-zA-Z0-9]", "", word).lower()
    if not clean:
        return 1.0
    vowels = re.findall(r"[aeiouy]+", clean)
    base = max(1, len(vowels))
    punct_pause = 0.65 if re.search(r"[.!?]$", word) else (0.3 if re.search(r"[,;:]$", word) else 0.0)
    return base + 0.15 * len(clean) + punct_pause


def offline_vad_align(audio_path, transcript_arg):
    """Align a Roman transcript to actual spoken intervals detected via RMS energy VAD."""
    full_text, tokens = load_transcript_words(transcript_arg)
    duration_ms = get_audio_duration_ms(audio_path)
    if not tokens:
        return {"language": "roman", "duration_ms": duration_ms, "full_text": "", "words": [], "mode": "offline-vad"}

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = tmp.name

    try:
        subprocess.check_call([
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(audio_path),
            "-ac", "1", "-ar", "16000", wav_path
        ])
        sr, data = wavfile.read(wav_path)
        samples = data.astype(np.float32) / (np.max(np.abs(data)) + 1e-6)
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)

    # Compute 20ms frame RMS energy to locate active speech intervals
    hop = int(sr * 0.02)
    n_frames = max(1, len(samples) // hop)
    rms = np.array([
        np.sqrt(np.mean(samples[i * hop:(i + 1) * hop] ** 2))
        for i in range(n_frames)
    ])
    thresh = max(0.03, float(np.percentile(rms, 25)) * 2.2)
    active = rms > thresh

    # Merge tiny gaps (<180ms = 9 frames) into continuous speech regions
    gap_fill = 9
    i = 0
    while i < len(active):
        if not active[i]:
            j = i
            while j < len(active) and not active[j]:
                j += 1
            if i > 0 and j < len(active) and (j - i) < gap_fill:
                active[i:j] = True
            i = j
        else:
            i += 1

    regions = []
    in_reg = False
    start_f = 0
    for idx, val in enumerate(active):
        if val and not in_reg:
            start_f = idx
            in_reg = True
        elif not val and in_reg:
            if idx - start_f >= 4:
                regions.append((start_f * 20, idx * 20))
            in_reg = False
    if in_reg:
        regions.append((start_f * 20, min(duration_ms, len(active) * 20)))

    if not regions:
        regions = [(0, duration_ms)]

    # Distribute words proportionally by syllable weight across total active speech time
    total_active_ms = sum(e - s for s, e in regions)
    weights = [syllable_weight(w) for w in tokens]
    total_w = sum(weights)

    words = []
    cum_ms = 0.0

    def active_ms_to_wall_ms(target_active):
        acc = 0.0
        for s, e in regions:
            seg_len = e - s
            if acc + seg_len >= target_active:
                return int(round(s + (target_active - acc)))
            acc += seg_len
        return regions[-1][1]

    for tok, w in zip(tokens, weights):
        dur = (w / total_w) * total_active_ms
        st = active_ms_to_wall_ms(cum_ms)
        en = active_ms_to_wall_ms(cum_ms + dur)
        en = max(st + 60, en)
        words.append({"word": tok, "start_ms": st, "end_ms": min(duration_ms, en)})
        cum_ms += dur

    return {
        "language": "roman",
        "duration_ms": duration_ms,
        "full_text": full_text,
        "words": words,
        "mode": "offline-vad",
    }


def whisper_transcribe(audio_path, model_name, language):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio_path,
        language=language,
        word_timestamps=True,
        vad_filter=True,
    )
    words = []
    full_parts = []
    for seg in segments:
        full_parts.append(seg.text.strip())
        if seg.words:
            for w in seg.words:
                token = w.word.strip()
                if not token:
                    continue
                words.append({
                    "word": token,
                    "start_ms": int(round(w.start * 1000)),
                    "end_ms": int(round(w.end * 1000)),
                })
    return {
        "language": info.language,
        "duration_ms": get_audio_duration_ms(audio_path),
        "full_text": " ".join(full_parts),
        "words": words,
        "mode": "faster-whisper",
        "note": "If language is Hindi/Hinglish and contains Devanagari, transliterate every word to natural Roman Hindi while preserving start_ms and end_ms.",
    }



def refine_with_acoustic_onsets(audio_path, words, max_snap_ms=85):
    """
    v9.2 Pixel-Perfect Narration-Subtitle-Highlight Sync:
    Applies a 300-3400 Hz speech-band Butterworth filter + 10ms RMS onset derivative
    to snap each word's start_ms to the exact acoustic speech onset within ±max_snap_ms,
    enforcing strictly monotonic, non-overlapping timestamps (>= 50ms per word).
    """
    if not words or not os.path.isfile(audio_path):
        return words
    from scipy.signal import butter, sosfiltfilt
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = tmp.name
    try:
        subprocess.check_call([
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(audio_path),
            "-ac", "1", "-ar", "16000", wav_path
        ])
        sr, data = wavfile.read(wav_path)
        samples = data.astype(np.float32) / (np.max(np.abs(data)) + 1e-6)
        sos = butter(4, [300, 3400], btype="bandpass", fs=sr, output="sos")
        speech = sosfiltfilt(sos, samples)
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)

    hop = int(sr * 0.010)  # 10ms resolution (sub-frame at 60 FPS!)
    n_frames = max(1, len(speech) // hop)
    rms = np.array([np.sqrt(np.mean(speech[i * hop:(i + 1) * hop] ** 2)) for i in range(n_frames)])
    flux = np.maximum(0.0, np.diff(rms, prepend=rms[0]))
    flux_thresh = float(np.percentile(flux, 75)) * 1.15
    duration_ms = int(round(len(speech) / sr * 1000))

    refined = []
    for idx, w in enumerate(words):
        st = int(w["start_ms"])
        en = int(w["end_ms"])
        lo = max(0, (st - max_snap_ms) // 10)
        hi = min(n_frames - 1, (st + max_snap_ms) // 10)
        if hi > lo:
            seg = flux[lo:hi + 1]
            best_i = int(np.argmax(seg))
            if seg[best_i] >= flux_thresh:
                st = (lo + best_i) * 10
        if refined and st < refined[-1]["end_ms"]:
            # Keep previous word crisp and non-overlapping
            mid = max(refined[-1]["start_ms"] + 50, st)
            refined[-1]["end_ms"] = mid
            st = mid
        en = max(st + 55, min(duration_ms, en))
        refined.append({"word": w["word"], "start_ms": st, "end_ms": en})
    return refined



def align_clauses_with_energy_cdf(audio_path, clauses, max_snap_ms=45):
    """
    v9.5 Pace-Adaptive Acoustic-Energy CDF Word Alignment:
    Maps syllable-weighted words inside each (start_ms, end_ms, text) clause onto the
    300-3400 Hz speech-band acoustic energy CDF so fast narration bursts advance rapidly,
    internal breath pauses are naturally skipped, and word highlights stay locked to the
    exact spoken pace for ANY speaking speed.
    """
    from scipy.signal import butter, sosfiltfilt
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = tmp.name
    try:
        subprocess.check_call([
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", os.path.abspath(audio_path),
            "-ac", "1", "-ar", "16000", wav_path
        ])
        sr, data = wavfile.read(wav_path)
        samples = data.astype(np.float32) / (np.max(np.abs(data)) + 1e-6)
        sos = butter(4, [300, 3400], btype="bandpass", fs=sr, output="sos")
        speech = sosfiltfilt(sos, samples)
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)

    hop = int(sr * 0.010)  # 10ms resolution
    n_frames = max(1, len(speech) // hop)
    rms = np.array([np.sqrt(np.mean(speech[i * hop:(i + 1) * hop] ** 2)) for i in range(n_frames)])
    rms_norm = rms / (float(np.percentile(rms, 98)) + 1e-8)
    flux = np.maximum(0.0, np.diff(rms_norm, prepend=rms_norm[0]))
    duration_ms = int(round(len(speech) / sr * 1000))

    aligned = []
    for c_start, c_end, text in clauses:
        toks = [t for t in re.split(r"\s+", text.strip()) if t]
        if not toks:
            continue
        i0 = max(0, min(n_frames - 2, int(c_start // 10)))
        i1 = max(i0 + 2, min(n_frames, int(c_end // 10)))
        seg_rms = rms_norm[i0:i1]
        seg_flux = flux[i0:i1]

        # Pause-gated speech density: active syllables get rich mass, internal pauses get ~0 mass
        sil_thresh = max(0.045, float(np.percentile(seg_rms, 15)) * 0.85)
        density = np.where(seg_rms > sil_thresh, np.power(seg_rms, 0.55) + 0.30 * seg_flux, 0.002)
        cdf = np.cumsum(density)
        cdf = cdf / (cdf[-1] + 1e-9)

        weights = [syllable_weight(w) for w in toks]
        cum_w = np.cumsum([0.0] + weights)
        cum_w = cum_w / (cum_w[-1] + 1e-9)

        clause_words = []
        for idx, tok in enumerate(toks):
            f_st = int(np.searchsorted(cdf, cum_w[idx]))
            f_en = int(np.searchsorted(cdf, cum_w[idx + 1]))
            st = (i0 + f_st) * 10
            en = (i0 + f_en) * 10
            # Micro-snap word onset to strongest local speech flux peak within ±max_snap_ms
            if idx > 0:
                lo = max(i0, (st - max_snap_ms) // 10)
                hi = min(i1 - 1, (st + max_snap_ms) // 10)
                if hi > lo:
                    local_flux = flux[lo:hi + 1]
                    bi = int(np.argmax(local_flux))
                    if local_flux[bi] > 0.04:
                        st = (lo + bi) * 10
            if clause_words and st < clause_words[-1]["start_ms"] + 45:
                st = clause_words[-1]["start_ms"] + 45
            if clause_words:
                clause_words[-1]["end_ms"] = st
            en = max(st + 50, min(duration_ms, en))
            clause_words.append({"word": tok, "start_ms": int(st), "end_ms": int(en)})

        if clause_words:
            clause_words[-1]["end_ms"] = max(clause_words[-1]["start_ms"] + 55, int(c_end))
            aligned.extend(clause_words)

    return aligned


def main():
    parser = argparse.ArgumentParser(description="Word-level transcription and offline alignment")
    parser.add_argument("--audio", required=True, help="Path to narration audio file")
    parser.add_argument("--output", required=True, help="Path to output JSON file")
    parser.add_argument("--transcript", default=None, help="Optional Roman transcript text or file path")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium)")
    parser.add_argument("--language", default=None, help="Optional ISO language code (e.g. en, hi)")
    parser.add_argument("--offline-align", action="store_true", help="Force offline VAD alignment (requires --transcript)")
    args = parser.parse_args()

    use_offline = args.offline_align
    if not use_offline:
        try:
            import faster_whisper  # noqa: F401
        except ImportError:
            if args.transcript:
                print("faster-whisper not installed; falling back to offline VAD alignment.", file=sys.stderr)
                use_offline = True
            else:
                print(
                    "ERROR: faster-whisper is not installed and no --transcript was provided for offline alignment.\n"
                    "Either install faster-whisper (`pip install faster-whisper`) OR pass `--transcript <roman.txt> --offline-align`.",
                    file=sys.stderr,
                )
                sys.exit(1)

    if use_offline:
        if not args.transcript:
            parser.error("--offline-align requires --transcript <text_or_file>.")
        result = offline_vad_align(args.audio, args.transcript)
    else:
        result = whisper_transcribe(args.audio, args.model, args.language)

    if result.get('words'):
        result['words'] = refine_with_acoustic_onsets(args.audio, result['words'])
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"[{result['mode']}] Produced {len(result['words'])} word timestamps ({result['duration_ms']}ms) -> {args.output}")


if __name__ == "__main__":
    main()
