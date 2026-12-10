#!/usr/bin/env python3
"""
Deterministic 60 FPS HTML/CSS/SVG -> Headless Chromium (CDP) -> FFmpeg renderer.
Supports single or multi-worker frame capture and quick preview-frame QA.
"""
import argparse
import asyncio
import base64
import json
import math
import os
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


def find_chrome():
    for candidate in ["google-chrome", "chromium", "chromium-browser"]:
        path = shutil.which(candidate)
        if path:
            return path
    raise RuntimeError("No Chromium/Chrome binary found on PATH.")


def wait_for_cdp(port, timeout=15.0):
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
            time.sleep(0.15)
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


async def render_chunk(
    worker_id, html_url, width, height, fps, start_frame, end_frame,
    out_video_path, preview_timestamps=None, preview_dir=None
):
    chrome_bin = find_chrome()
    port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix=f"chrome_vexp_{worker_id}_")
    chrome_cmd = [
        chrome_bin,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu-sandbox",
        "--disable-dev-shm-usage",
        "--hide-scrollbars",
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
            await cdp.send("Page.navigate", {"url": html_url})
            await asyncio.sleep(0.8)

            if preview_timestamps is not None:
                os.makedirs(preview_dir, exist_ok=True)
                for ts_ms in preview_timestamps:
                    await cdp.send("Runtime.evaluate", {
                        "expression": f"window.renderAtTime({ts_ms}); true;"
                    })
                    res = await cdp.send("Page.captureScreenshot", {"format": "png"})
                    out_png = os.path.join(preview_dir, f"preview_{int(ts_ms):06d}ms.png")
                    with open(out_png, "wb") as f:
                        f.write(base64.b64decode(res["data"]))
                return

            ffmpeg_cmd = [
                "ffmpeg", "-y", "-loglevel", "error",
                "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                out_video_path,
            ]
            ffmpeg_proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)

            for frame in range(start_frame, end_frame):
                time_ms = (frame / fps) * 1000.0
                await cdp.send("Runtime.evaluate", {
                    "expression": f"window.renderAtTime({time_ms:.3f}); true;"
                })
                res = await cdp.send("Page.captureScreenshot", {"format": "png"})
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


async def main_async(args):
    html_abs = os.path.abspath(args.html)
    html_url = f"file://{html_abs}"

    duration = args.duration if args.duration else get_audio_duration(args.audio)
    total_frames = int(math.ceil(duration * args.fps))

    if args.preview_only:
        count = args.preview_count
        timestamps = [int((duration * 1000.0) * (i + 0.5) / count) for i in range(count)]
        print(f"Rendering {count} preview PNGs to {args.preview_dir}...")
        await render_chunk(
            0, html_url, args.width, args.height, args.fps, 0, 0, None,
            preview_timestamps=timestamps, preview_dir=args.preview_dir
        )
        print("Preview frames complete.")
        return

    workers = max(1, min(args.workers, total_frames))
    chunk_size = math.ceil(total_frames / workers)
    temp_dir = tempfile.mkdtemp(prefix="vexp_chunks_")
    chunk_files = []
    tasks = []

    print(f"Rendering {total_frames} frames ({duration:.2f}s @ {args.fps} FPS) using {workers} workers...")
    t0 = time.time()
    for w in range(workers):
        start_f = w * chunk_size
        end_f = min(total_frames, (w + 1) * chunk_size)
        if start_f >= end_f:
            continue
        chunk_mp4 = os.path.join(temp_dir, f"chunk_{w:02d}.mp4")
        chunk_files.append(chunk_mp4)
        tasks.append(render_chunk(w, html_url, args.width, args.height, args.fps, start_f, end_f, chunk_mp4))

    try:
        await asyncio.gather(*tasks)
        concat_list = os.path.join(temp_dir, "concat.txt")
        with open(concat_list, "w") as f:
            for cf in chunk_files:
                f.write(f"file '{cf}'\n")

        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        mux_cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", concat_list,
            "-i", os.path.abspath(args.audio),
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart",
            os.path.abspath(args.output),
        ]
        subprocess.check_call(mux_cmd)
        print(f"Done in {time.time() - t0:.1f}s -> {args.output}")
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description="Deterministic 60 FPS HTML->MP4 renderer")
    parser.add_argument("--html", required=True, help="Path to HTML scene file")
    parser.add_argument("--audio", required=True, help="Path to master audio file")
    parser.add_argument("--output", help="Output MP4 path (required unless --preview-only)")
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--duration", type=float, default=None, help="Override duration in seconds")
    parser.add_argument("--workers", type=int, default=4, help="Parallel Chromium workers")
    parser.add_argument("--preview-only", action="store_true", help="Render sample QA PNGs only")
    parser.add_argument("--preview-dir", default="preview_frames", help="Directory for preview PNGs")
    parser.add_argument("--preview-count", type=int, default=6, help="Number of preview PNGs")
    args = parser.parse_args()

    if not args.preview_only and not args.output:
        parser.error("--output is required unless --preview-only is set.")

    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
