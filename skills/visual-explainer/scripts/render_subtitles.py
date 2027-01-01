#!/usr/bin/env python3
"""
Visual Explainer v1.0 — 60 FPS 1080x480 2-Line Transparent VP9 Alpha WebM Subtitles Renderer
- Dimensions: 1080x480 (centered vertically/horizontally for flush top-edge placement in top 20% zone)
- Style: 2 balanced lines, #38BDF8 active word color + glowing rounded underline, NO word zoom
- Performance: Captures only unique (group_idx, active_word_idx) PNG states via Headless Chromium CDP
  with omitBackground=True, then pipes exact 60 FPS frames into FFmpeg libvpx-vp9 (yuva420p, ALPHA_MODE=1).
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
import tempfile
import urllib.request
import websockets


def find_chrome():
    for c in ["chromium", "google-chrome", "google-chrome-stable", "chromium-browser"]:
        p = shutil.which(c)
        if p:
            return p
    raise RuntimeError("No Chromium/Chrome binary found on PATH.")


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def get_audio_duration(audio_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    return float(subprocess.check_output(cmd, text=True).strip())


def build_groups(words, max_words=7):
    groups, cur = [], []
    for w in words:
        cur.append(w)
        txt = w["word"]
        if len(cur) >= max_words or (len(cur) >= 4 and txt.endswith((".", "?", "!", "—"))):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return groups


def make_html(groups):
    template = """<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1080px;height:480px;background:transparent;overflow:hidden;
  display:flex;align-items:center;justify-content:center;font-family:'DejaVu Sans',Inter,sans-serif;}
#box{width:980px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;}
.line{display:flex;flex-wrap:nowrap;justify-content:center;gap:18px;}
.w{font-size:50px;font-weight:800;color:#F8FAFC;line-height:1.18;padding-bottom:8px;position:relative;
  text-shadow:0 4px 16px rgba(0,0,0,0.92), 0 0 6px rgba(0,0,0,0.85);}
.w.active{color:#38BDF8;text-shadow:0 0 22px rgba(56,189,248,0.75), 0 4px 16px rgba(0,0,0,0.9);}
.w.active::after{content:'';position:absolute;left:0;right:0;bottom:0;height:6px;border-radius:999px;
  background:#38BDF8;box-shadow:0 0 16px #38BDF8, 0 0 28px rgba(56,189,248,0.7);}
</style></head><body><div id="box"></div><script>
const GROUPS = __GROUPS__;
function splitTwoLines(arr){
  if(arr.length <= 3) return [arr];
  let best = Math.ceil(arr.length/2), bestDiff = 9999;
  for(let i=1;i<arr.length;i++){
    const l1 = arr.slice(0,i).map(x=>x.word).join(' ').length;
    const l2 = arr.slice(i).map(x=>x.word).join(' ').length;
    if(Math.abs(l1-l2) < bestDiff){ bestDiff = Math.abs(l1-l2); best = i; }
  }
  return [arr.slice(0,best), arr.slice(best)];
}
window.renderState = function(gIdx, activeLocalIdx){
  const box = document.getElementById('box');
  if(gIdx < 0){ box.innerHTML = ''; return; }
  const g = GROUPS[gIdx];
  const lines = splitTwoLines(g);
  let idx = 0;
  box.innerHTML = lines.map(line => '<div class="line">' + line.map(w => {
    const cls = (idx === activeLocalIdx) ? 'w active' : 'w';
    idx++;
    return '<span class="'+cls+'">' + w.word.replace(/</g,'&lt;') + '</span>';
  }).join('') + '</div>').join('');
};
</script></body></html>"""
    return template.replace("__GROUPS__", json.dumps(groups))


async def render_subtitles(words_json, out_webm, duration, fps=60, max_words=7):
    with open(words_json, "r", encoding="utf-8") as f:
        words = json.load(f)

    groups = build_groups(words, max_words=max_words)
    total_frames = int(math.ceil(duration * fps))

    frame_states = []
    for fidx in range(total_frames):
        t_ms = (fidx / fps) * 1000.0
        st = (-1, -1)
        for gi, g in enumerate(groups):
            g_start = g[0]["start_ms"] - 80
            g_end = g[-1]["end_ms"] + 160
            if g_start <= t_ms <= g_end:
                act = -1
                for wi, w in enumerate(g):
                    if w["start_ms"] <= t_ms <= w["end_ms"] + 25:
                        act = wi
                        break
                if act == -1:
                    for wi, w in enumerate(g):
                        if t_ms >= w["start_ms"]:
                            act = wi
                st = (gi, act)
                break
        frame_states.append(st)

    unique_states = sorted(set(frame_states))
    print(f"Rendering {len(unique_states)} unique states -> {total_frames} frames ({duration:.2f}s @ {fps} FPS)...")

    tmp_html = tempfile.NamedTemporaryFile(suffix=".html", delete=False, mode="w", encoding="utf-8")
    tmp_html.write(make_html(groups))
    tmp_html.close()

    port = free_port()
    chrome = subprocess.Popen([
        find_chrome(), "--headless=new", "--no-sandbox", "--disable-gpu-sandbox",
        "--disable-dev-shm-usage", "--hide-scrollbars",
        f"--remote-debugging-port={port}", "--window-size=1080,480", "about:blank"
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    ws_url = None
    for _ in range(60):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=1) as r:
                for t in json.loads(r.read()):
                    if t.get("type") == "page":
                        ws_url = t["webSocketDebuggerUrl"]
                        break
            if ws_url:
                break
        except Exception:
            await asyncio.sleep(0.15)

    cache = {}
    try:
        async with websockets.connect(ws_url, max_size=50 * 1024 * 1024) as ws:
            mid = 0
            async def send(m, p=None):
                nonlocal mid
                mid += 1
                cid = mid
                await ws.send(json.dumps({"id": cid, "method": m, "params": p or {}}))
                while True:
                    res = json.loads(await ws.recv())
                    if res.get("id") == cid:
                        return res.get("result", {})

            await send("Emulation.setDeviceMetricsOverride", {"width": 1080, "height": 480, "deviceScaleFactor": 1, "mobile": False})
            await send("Emulation.setDefaultBackgroundColorOverride", {"color": {"r": 0, "g": 0, "b": 0, "a": 0}})
            await send("Page.navigate", {"url": f"file://{tmp_html.name}"})
            await asyncio.sleep(0.6)
            for st in unique_states:
                await send("Runtime.evaluate", {"expression": f"window.renderState({st[0]}, {st[1]})"})
                shot = await send("Page.captureScreenshot", {"format": "png", "omitBackground": True})
                cache[st] = base64.b64decode(shot["data"])
    finally:
        chrome.terminate()
        chrome.wait()
        if os.path.exists(tmp_html.name):
            os.remove(tmp_html.name)

    os.makedirs(os.path.dirname(os.path.abspath(out_webm)), exist_ok=True)
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0",
        "-b:v", "0", "-crf", "24", "-deadline", "realtime", "-cpu-used", "6",
        "-metadata:s:v:0", "alpha_mode=1", "-an",
        os.path.abspath(out_webm)
    ], stdin=subprocess.PIPE)
    for st in frame_states:
        ff.stdin.write(cache[st])
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("FFmpeg VP9 Alpha encoding failed.")
    print(f"Done -> {out_webm}")


def main():
    parser = argparse.ArgumentParser(description="Render 60 FPS 1080x480 transparent VP9 Alpha subtitles WebM")
    parser.add_argument("--words", required=True, help="Path to aligned words JSON from transcribe_align.py")
    parser.add_argument("--output", required=True, help="Output WebM path")
    parser.add_argument("--audio", help="Optional audio file to read exact duration")
    parser.add_argument("--duration", type=float, help="Override duration in seconds")
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--max-words", type=int, default=7)
    args = parser.parse_args()

    if args.duration:
        dur = args.duration
    elif args.audio:
        dur = get_audio_duration(args.audio)
    else:
        with open(args.words, "r", encoding="utf-8") as f:
            ws = json.load(f)
        dur = (ws[-1]["end_ms"] / 1000.0) + 0.3

    asyncio.run(render_subtitles(args.words, args.output, dur, fps=args.fps, max_words=args.max_words))


if __name__ == "__main__":
    main()
