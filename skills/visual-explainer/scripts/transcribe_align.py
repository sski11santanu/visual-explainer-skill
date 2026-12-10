#!/usr/bin/env python3
"""
Transcribe narration audio with word-level timestamps using faster-whisper.
Outputs a JSON file containing duration_ms, full_text, and word-level timings:
[{"word": "...", "start_ms": 0, "end_ms": 320}, ...]
"""
import argparse
import json
import os
import subprocess
import sys


def get_audio_duration_ms(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return int(round(float(subprocess.check_output(cmd, text=True).strip()) * 1000))


def main():
    parser = argparse.ArgumentParser(description="Word-level transcription via faster-whisper")
    parser.add_argument("--audio", required=True, help="Path to narration audio file")
    parser.add_argument("--output", required=True, help="Path to output JSON file")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium)")
    parser.add_argument("--language", default=None, help="Optional ISO language code (e.g. en, hi)")
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print(
            "ERROR: faster-whisper is not installed. Request VM internet access and run: pip install faster-whisper",
            file=sys.stderr,
        )
        sys.exit(1)

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        args.audio,
        language=args.language,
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

    result = {
        "language": info.language,
        "duration_ms": get_audio_duration_ms(args.audio),
        "full_text": " ".join(full_parts),
        "words": words,
        "note": "If language is Hindi/Hinglish and contains Devanagari, transliterate every word to natural Roman Hindi while preserving start_ms and end_ms.",
    }

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"Transcribed {len(words)} words (lang={info.language}, dur={result['duration_ms']}ms) -> {args.output}")


if __name__ == "__main__":
    main()
