#!/usr/bin/env python3
"""
Deterministic 60 FPS HTML/CSS/SVG -> Headless Chromium (CDP) -> FFmpeg renderer (v4).
Cross-platform (Linux, macOS, Windows, Gemini sandbox).

Supports 4 render modes:
  - split (recommended): Outputs TWO synchronized 60 FPS videos in one run:
      1) Main content video (1080x1920 H.264 MP4 + audio, everything except subtitles)
      2) Transparent subtitles overlay video (1080x900 RGBA MOV/WEBM, silent, centered H+V)
  - main      : Main content video only (?mode=main, no subtitles)
  - subtitles : Transparent subtitles overlay only (?mode=subtitles, 1080x900 RGBA)
  - combined  : Single baked-in video with visuals + subtitles together
"""
import argparse
import asyncio
import base64
import json
import math
import os
import platform
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

import websockets


def get_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def get_audio_duration(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return float(out)


def find_chrome(override=None):
    if override and os.path.isfile(override):
        return override
    for candidate in ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "msedge", "chrome"]:
        path = shutil.which(candidate)
        if path:
            return path
    system = platform.system()
    extra = []
    if system == "Darwin":
        extra = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        ]
    elif system == "Windows":
        local_app = os.environ.get("LOCALAPPDATA", "")
        pf = os.environ.get("PROGRAMFILES", r"C:\Program Files")
        pf86 = os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")
        extra = [
            os.path.join(pf, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(pf86, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(local_app, r"Google\Chrome\Application\chrome.exe"),
            os.path.join(pf, r"Microsoft\Edge\Application\msedge.exe"),
            os.path.join(pf86, r"Microsoft\Edge\Application\msedge.exe"),
        ]
    for p in extra:
        if p and os.path.isfile(p):
            return p
    raise RuntimeError("No Chrome/Chromium/Edge binary found. Pass --chrome-path explicitly.")


def wait_for_cdp(port, timeout=20.0):
    url = f"http://127.0.0.1:{port}/json"
    start = time.time()
    while time.time() - start < timeout:
        try:
            with urllib.request.urlopen(url, timeout=1) as resp:
                targets = json.loads(resp.read().decode())
                for t in targets:
                    if t.get("type") == "page" and "webSocketDebuggerUrl" in t:
                        return t["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.12)
    raise RuntimeError(f"Timed out waiting for Chrome DevTools on port {port}")


class CDPClient:
    def __init__(self, ws):
        self.ws = ws
        self._id = 0

    async def send(self, method, params=None):
        self._id += 1
        msg_id = self._id
        payload = {"id": msg_id, "method": method, "params": params or {}}
        await self.ws.send(json.dumps(payload))
        while True:
            raw = await self.ws.recv()
            data = json.loads(raw)
            if data.get("id") == msg_id:
                if "error" in data:
                    raise RuntimeError(f"CDP error in {method}: {data['error']}")
                return data.get("result", {})


def build_url_with_mode(base_url, mode_param, tier=None):
    params = []
    if mode_param:
        params.append(f"mode={mode_param}")
    if tier:
        params.append(f"tier={tier}")
    if not params:
        return base_url
    sep = "&" if "?" in base_url else "?"
    return f"{base_url}{sep}{'&'.join(params)}"


def alpha_ffmpeg_args(alpha_codec):
    if alpha_codec == "prores":
        return ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16"]
    if alpha_codec == "vp9":
        return ["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "20", "-deadline", "realtime", "-cpu-used", "5"]
    # Default: qtrle (QuickTime Animation RLE) - lossless RGBA, tiny size on sparse subtitles, universal NLE support
    return ["-c:v", "qtrle", "-pix_fmt", "argb"]


async def render_chunk(
    worker_id, chrome_bin, html_url, width, height, fps, start_frame, end_frame,
    out_video_path, img_format="jpeg", jpeg_quality=95,
    transparent=False, alpha_codec="vp9", use_state_cache=False,
    preview_timestamps=None, preview_dir=None, preview_prefix="preview"
):
    port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix=f"chrome_vexp_{worker_id}_")
    chrome_cmd = [
        chrome_bin,
        "--headless=new",
        "--no-sandbox", "--disable-gpu",
        "--disable-gpu-sandbox",
        
        
        
        
        "--disable-dev-shm-usage",
        "--hide-scrollbars",
        "--mute-audio",
        "--no-first-run",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-default-apps",
        f"--window-size={width},{height}",
        f"--remote-debugging-port={port}",
        f"--user-data-dir={user_data_dir}",
        "about:blank",
    ]
    chrome_proc = subprocess.Popen(
        chrome_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    ffmpeg_proc = None
    try:
        ws_url = wait_for_cdp(port)
        async with websockets.connect(ws_url, max_size=64 * 1024 * 1024) as ws:
            cdp = CDPClient(ws)
            await cdp.send("Emulation.setDeviceMetricsOverride", {
                "width": width, "height": height, "deviceScaleFactor": 1, "mobile": False
            })
            if transparent:
                await cdp.send("Emulation.setDefaultBackgroundColorOverride", {
                    "color": {"r": 0, "g": 0, "b": 0, "a": 0}
                })
            await cdp.send("Page.navigate", {"url": html_url})
            await asyncio.sleep(0.5)

            if preview_timestamps is not None:
                os.makedirs(preview_dir, exist_ok=True)
                shot_cfg = {"format": "png", "omitBackground": True} if transparent else {"format": "png"}
                for ts_ms in preview_timestamps:
                    await cdp.send("Runtime.evaluate", {
                        "expression": f"window.renderAtTime({ts_ms}); true;"
                    })
                    res = await cdp.send("Page.captureScreenshot", shot_cfg)
                    out_png = os.path.join(preview_dir, f"{preview_prefix}_{int(ts_ms):06d}ms.png")
                    with open(out_png, "wb") as f:
                        f.write(base64.b64decode(res["data"]))
                return

            if transparent:
                vcodec_in = "png"
                shot_params = {"format": "png", "omitBackground": True}
                ffmpeg_cmd = [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
                    *alpha_ffmpeg_args(alpha_codec),
                    out_video_path,
                ]
            else:
                vcodec_in = "mjpeg" if img_format == "jpeg" else "png"
                shot_params = {"format": "jpeg", "quality": jpeg_quality} if img_format == "jpeg" else {"format": "png"}
                ffmpeg_cmd = [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-f", "image2pipe", "-vcodec", vcodec_in, "-r", str(fps), "-i", "-",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    out_video_path,
                ]

            ffmpeg_proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)

            last_state_key = None
            last_png_bytes = None

            for frame in range(start_frame, end_frame):
                time_ms = (frame / fps) * 1000.0
                if use_state_cache:
                    key_res = await cdp.send("Runtime.evaluate", {
                        "expression": f"(typeof window.getSubtitleStateKey === 'function') ? String(window.getSubtitleStateKey({time_ms:.3f})) : '__frame_{frame}'"
                    })
                    state_key = key_res.get("result", {}).get("value", f"__frame_{frame}")
                    if state_key == last_state_key and last_png_bytes is not None:
                        ffmpeg_proc.stdin.write(last_png_bytes)
                        continue
                    await cdp.send("Runtime.evaluate", {
                        "expression": f"window.renderAtTime({time_ms:.3f}); true;"
                    })
                    res = await cdp.send("Page.captureScreenshot", shot_params)
                    last_png_bytes = base64.b64decode(res["data"])
                    last_state_key = state_key
                    ffmpeg_proc.stdin.write(last_png_bytes)
                else:
                    await cdp.send("Runtime.evaluate", {
                        "expression": f"window.renderAtTime({time_ms:.3f}); true;"
                    })
                    res = await cdp.send("Page.captureScreenshot", shot_params)
                    ffmpeg_proc.stdin.write(base64.b64decode(res["data"]))

            ffmpeg_proc.stdin.close()
            ret = ffmpeg_proc.wait()
            if ret != 0:
                raise RuntimeError(f"FFmpeg chunk worker {worker_id} failed with code {ret}")
    finally:
        if ffmpeg_proc and ffmpeg_proc.poll() is None:
            ffmpeg_proc.kill()
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(user_data_dir, ignore_errors=True)


async def render_pass(
    chrome_bin, html_url, width, height, fps, duration, workers,
    out_path, audio_path=None, img_format="jpeg", jpeg_quality=95,
    transparent=False, alpha_codec="vp9", use_state_cache=False
):
    total_frames = int(math.ceil(duration * fps))
    workers = max(1, min(workers, total_frames))
    chunk_size = math.ceil(total_frames / workers)
    temp_dir = tempfile.mkdtemp(prefix="vexp_chunks_")
    ext = ".webm" if (transparent and alpha_codec == "vp9") else (".mov" if transparent else ".mp4")
    chunk_files = []
    tasks = []

    tag = f"transparent/{alpha_codec}" if transparent else f"opaque/{img_format}"
    print(f"Rendering {total_frames} frames ({width}x{height} @ {fps} FPS, {tag}) with {workers} workers...")
    t0 = time.time()

    for w in range(workers):
        start_f = w * chunk_size
        end_f = min(total_frames, (w + 1) * chunk_size)
        if start_f >= end_f:
            continue
        chunk_vid = os.path.join(temp_dir, f"chunk_{w:02d}{ext}")
        chunk_files.append(chunk_vid)
        tasks.append(render_chunk(
            w, chrome_bin, html_url, width, height, fps,
            start_f, end_f, chunk_vid,
            img_format=img_format, jpeg_quality=jpeg_quality,
            transparent=transparent, alpha_codec=alpha_codec,
            use_state_cache=use_state_cache,
        ))

    try:
        await asyncio.gather(*tasks)
        concat_list = os.path.join(temp_dir, "concat.txt")
        with open(concat_list, "w", encoding="utf-8") as f:
            for cf in chunk_files:
                safe_cf = cf.replace("\\", "/")
                f.write(f"file '{safe_cf}'\n")

        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        if audio_path and not transparent:
            mux_cmd = [
                "ffmpeg", "-y", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", concat_list,
                "-i", os.path.abspath(audio_path),
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart",
                os.path.abspath(out_path),
            ]
        else:
            mux_cmd = [
                "ffmpeg", "-y", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", concat_list,
                "-c:v", "copy", "-an",
                os.path.abspath(out_path),
            ]
        subprocess.check_call(mux_cmd)
        dt = time.time() - t0
        print(f"Done in {dt:.1f}s ({total_frames / max(dt, 0.1):.1f} fps) -> {out_path}")
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


async def main_async(args):
    chrome_bin = find_chrome(args.chrome_path)
    html_abs = os.path.abspath(args.html).replace("\\", "/")
    base_url = f"file:///{html_abs.lstrip('/')}" if platform.system() == "Windows" else f"file://{html_abs}"

    duration = args.duration if args.duration else get_audio_duration(args.audio)

    if args.preview_only:
        count = args.preview_count
        timestamps = [int((duration * 1000.0) * (i + 0.5) / count) for i in range(count)]
        if args.mode in ("split", "main", "combined"):
            mode_q = None if args.mode == "combined" else "main"
            print(f"Rendering {count} main preview PNGs to {args.preview_dir}...")
            await render_chunk(
                0, chrome_bin, build_url_with_mode(base_url, mode_q, args.tier),
                args.width, args.height, args.fps, 0, 0, None,
                preview_timestamps=timestamps, preview_dir=args.preview_dir, preview_prefix="preview_main"
            )
        if args.mode in ("split", "subtitles"):
            print(f"Rendering {count} transparent subtitle preview PNGs to {args.preview_dir}...")
            await render_chunk(
                1, chrome_bin, build_url_with_mode(base_url, "subtitles"),
                args.sub_width, args.sub_height, args.fps, 0, 0, None,
                transparent=True,
                preview_timestamps=timestamps, preview_dir=args.preview_dir, preview_prefix="preview_sub"
            )
        print("Preview frames complete.")
        return

    if args.mode == "combined":
        await render_pass(
            chrome_bin, build_url_with_mode(base_url, None, args.tier), args.width, args.height, args.fps, duration,
            args.workers, args.output, audio_path=args.audio,
            img_format=args.format, jpeg_quality=args.quality, transparent=False
        )
    elif args.mode == "main":
        await render_pass(
            chrome_bin, build_url_with_mode(base_url, "main", args.tier),
            args.width, args.height, args.fps, duration,
            args.workers, args.output, audio_path=args.audio,
            img_format=args.format, jpeg_quality=args.quality, transparent=False
        )
    elif args.mode == "subtitles":
        sub_out = args.subtitles_output or args.output
        await render_pass(
            chrome_bin, build_url_with_mode(base_url, "subtitles"),
            args.sub_width, args.sub_height, args.fps, duration,
            min(args.workers, 2), sub_out, audio_path=None,
            transparent=True, alpha_codec=args.alpha_codec, use_state_cache=True
        )
    elif args.mode == "split":
        sub_out = args.subtitles_output
        if not sub_out:
            root, _ = os.path.splitext(args.output)
            sub_ext = ".webm" if args.alpha_codec == "vp9" else ".mov"
            sub_out = f"{root}_subtitles{sub_ext}"
        await render_pass(
            chrome_bin, build_url_with_mode(base_url, "main", args.tier),
            args.width, args.height, args.fps, duration,
            args.workers, args.output, audio_path=args.audio,
            img_format=args.format, jpeg_quality=args.quality, transparent=False
        )
        await render_pass(
            chrome_bin, build_url_with_mode(base_url, "subtitles"),
            args.sub_width, args.sub_height, args.fps, duration,
            min(args.workers, 2), sub_out, audio_path=None,
            transparent=True, alpha_codec=args.alpha_codec, use_state_cache=True
        )


def main():
    parser = argparse.ArgumentParser(description="Deterministic 60 FPS HTML->MP4/RGBA-MOV renderer (v4)")
    parser.add_argument("--html", required=True, help="Path to HTML scene file")
    parser.add_argument("--audio", required=True, help="Path to master audio file")
    parser.add_argument("--output", help="Output main/combined MP4 path (or subtitle path in --mode subtitles)")
    parser.add_argument("--subtitles-output", default=None, help="Output transparent subtitles path (.mov or .webm)")
    parser.add_argument("--mode", choices=["split", "main", "subtitles", "combined"], default="split",
                        help="Render mode: split (default: main MP4 + transparent subtitles MOV), main, subtitles, or combined")
    parser.add_argument("--width", type=int, default=1080, help="Main video width (default 1080)")
    parser.add_argument("--height", type=int, default=1920, help="Main video height (default 1920)")
    parser.add_argument("--sub-width", type=int, default=1080, help="Subtitles overlay width (default 1080)")
    parser.add_argument("--sub-height", type=int, default=900, help="Subtitles overlay height (default 900)")
    parser.add_argument("--alpha-codec", choices=["qtrle", "prores", "vp9"], default="vp9",
                        help="Alpha codec for transparent subtitles: vp9 (default, compact RGBA .webm for chat+web+NLE), qtrle (.mov), or prores (.mov)")
    parser.add_argument("--tier", choices=["high", "balanced"], default="balanced", help="3D detail tier passed to HTML (?tier=high|balanced)")
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--duration", type=float, default=None, help="Override duration in seconds")
    parser.add_argument("--workers", type=int, default=4, help="Parallel Chromium workers")
    parser.add_argument("--format", choices=["jpeg", "png"], default="jpeg", help="Main frame capture format (default jpeg)")
    parser.add_argument("--quality", type=int, default=95, help="JPEG quality 1-100 (default 95)")
    parser.add_argument("--chrome-path", default=None, help="Optional explicit path to Chrome/Chromium/Edge")
    parser.add_argument("--preview-only", action="store_true", help="Render sample QA PNGs only")
    parser.add_argument("--preview-dir", default="preview_frames", help="Directory for preview PNGs")
    parser.add_argument("--preview-count", type=int, default=6, help="Number of preview PNGs")
    args = parser.parse_args()

    if not args.preview_only and not args.output and not args.subtitles_output:
        parser.error("--output (or --subtitles-output) is required unless --preview-only is set.")

    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
