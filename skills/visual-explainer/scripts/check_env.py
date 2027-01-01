#!/usr/bin/env python3
"""
Preflight environment check for visual-explainer v1.0 (Audio Transcription & Transparent Subtitles).
Works on Linux, macOS, Windows, and sandbox VMs.
"""
import importlib
import os
import platform
import shutil
import sys


def find_browser():
    candidates = [
        "google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
        "msedge", "chrome",
    ]
    for c in candidates:
        p = shutil.which(c)
        if p:
            return p

    system = platform.system()
    extra_paths = []
    if system == "Darwin":
        extra_paths = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        ]
    elif system == "Windows":
        local_app = os.environ.get("LOCALAPPDATA", "")
        prog_files = os.environ.get("PROGRAMFILES", r"C:\Program Files")
        prog_x86 = os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")
        extra_paths = [
            os.path.join(prog_files, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(prog_x86, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(local_app, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(prog_files, r"Microsoft\Edge\Application\msedge.exe"),
            os.path.join(prog_x86, r"Microsoft\Edge\Application\msedge.exe"),
        ]
    for p in extra_paths:
        if p and os.path.isfile(p):
            return p
    return None


def main():
    print(f"OS: {platform.system()} {platform.release()} | Python: {sys.version.split()[0]}")
    ok = True

    for tool in ["ffmpeg", "ffprobe"]:
        path = shutil.which(tool)
        status = f"OK ({path})" if path else "MISSING"
        print(f"  {tool:16s}: {status}")
        if not path:
            ok = False

    browser = find_browser()
    print(f"  {'browser':16s}: {'OK (' + browser + ')' if browser else 'MISSING (install Chrome/Chromium/Edge)'}")
    if not browser:
        ok = False

    for pkg in ["websockets", "numpy", "scipy"]:
        try:
            importlib.import_module(pkg)
            print(f"  py:{pkg:13s}: OK")
        except ImportError:
            print(f"  py:{pkg:13s}: MISSING (pip install {pkg})")
            ok = False

    try:
        importlib.import_module("faster_whisper")
        print("  py:faster_whisper: OK (optional word timestamp model enabled)")
    except ImportError:
        print("  py:faster_whisper: OPTIONAL (not installed; offline island-locked aligner ready)")

    if ok:
        print("\nRESULT: READY for audio transcription & 60 FPS transparent subtitles.")
        sys.exit(0)
    else:
        print("\nRESULT: Missing required dependencies above. Install them before rendering.")
        sys.exit(1)


if __name__ == "__main__":
    main()
