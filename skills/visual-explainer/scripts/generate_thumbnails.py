#!/usr/bin/env python3
"""
v9.6 Reusable High-CTR YouTube Shorts & Instagram Reels Thumbnail Composer (1080x1920).
Composites crisp, centered, high-contrast editorial hook titles onto 3 distinct hero frames
captured directly during the main video render pass (zero extra Chromium/video passes).
"""
import argparse
import json
import os
import pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT_BOLD_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
]

def load_font(size):
    for fp in FONT_BOLD_CANDIDATES:
        if os.path.isfile(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()

def compose_thumbnail(
    frame_path,
    output_path,
    eyebrow,
    line1,
    line2,
    accent_color="#FACC15",
    position="upper",
    dark_scrim=True,
):
    im = Image.open(frame_path).convert("RGBA")
    if im.size != (1080, 1920):
        im = im.resize((1080, 1920), Image.Resampling.LANCZOS)
    W, H = im.size

    # Subtle contrast scrim behind title region so typography pops effortlessly on mobile feeds
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    if position == "upper":
        center_y = 335
        scrim_top, scrim_bot = 0, 680
    elif position == "lower":
        center_y = 1525
        scrim_top, scrim_bot = 1180, 1920
    else:  # center-upper editorial
        center_y = 395
        scrim_top, scrim_bot = 0, 740

    if dark_scrim:
        for y in range(scrim_top, scrim_bot):
            if position == "lower":
                frac = (y - scrim_top) / max(1, scrim_bot - scrim_top)
            else:
                frac = 1.0 - (y - scrim_top) / max(1, scrim_bot - scrim_top)
            a = int(175 * (frac ** 1.25))
            od.line([(0, y), (W, y)], fill=(8, 13, 28, a))
    else:
        # Clean floating dark-slate glass card behind text on bright editorial frames
        card_top = center_y - 165
        card_bot = center_y + 180
        od.rounded_rectangle([68, card_top, W - 68, card_bot], radius=42, fill=(15, 23, 42, 232), outline=(255, 255, 255, 45), width=3)

    im = Image.alpha_composite(im, overlay)

    # Typography layer with crisp drop shadow
    shadow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow_layer)
    text_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(text_layer)

    f_eye = load_font(34)
    f_l1 = load_font(92)
    f_l2 = load_font(92)

    # Auto-fit font size if a line is wide (guarantee >= 72px side margins!)
    def fit_font(text, start_size, max_w=930):
        sz = start_size
        while sz > 44:
            f = load_font(sz)
            bbox = td.textbbox((0, 0), text, font=f)
            if (bbox[2] - bbox[0]) <= max_w:
                return f
            sz -= 4
        return load_font(44)

    f_l1 = fit_font(line1, 94, 910)
    f_l2 = fit_font(line2, 94, 910)

    # 1. Eyebrow pill
    eb_bbox = td.textbbox((0, 0), eyebrow, font=f_eye)
    eb_w = (eb_bbox[2] - eb_bbox[0]) + 56
    eb_h = 54
    eb_y = center_y - 122
    td.rounded_rectangle(
        [(W - eb_w) / 2, eb_y - eb_h / 2, (W + eb_w) / 2, eb_y + eb_h / 2],
        radius=27,
        fill=accent_color,
    )
    td.text((W / 2, eb_y), eyebrow, font=f_eye, fill=(15, 23, 42, 255), anchor="mm")

    # 2. Main Hook Line 1 (pure crisp white)
    l1_y = center_y - 10
    sd.text((W / 2, l1_y + 7), line1, font=f_l1, fill=(0, 0, 0, 195), anchor="mm")
    td.text((W / 2, l1_y), line1, font=f_l1, fill=(255, 255, 255, 255), anchor="mm")

    # 3. Main Hook Line 2 (vibrant accent gold/emerald)
    l2_y = center_y + 100
    sd.text((W / 2, l2_y + 7), line2, font=f_l2, fill=(0, 0, 0, 205), anchor="mm")
    td.text((W / 2, l2_y), line2, font=f_l2, fill=accent_color, anchor="mm")

    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=9))
    im = Image.alpha_composite(im, shadow_layer)
    im = Image.alpha_composite(im, text_layer)
    im.convert("RGB").save(output_path, "PNG", optimize=True)
    return output_path


def main():
    parser = argparse.ArgumentParser(description="Compose 3 high-CTR 1080x1920 YT/Reels thumbnails from captured frames")
    parser.add_argument("--spec", required=True, help="JSON list of {frame, output, eyebrow, line1, line2, accent, position, dark_scrim}")
    args = parser.parse_args()
    specs = json.loads(pathlib.Path(args.spec).read_text(encoding="utf-8"))
    for s in specs:
        out = compose_thumbnail(
            s["frame"], s["output"], s["eyebrow"], s["line1"], s["line2"],
            accent_color=s.get("accent", "#FACC15"),
            position=s.get("position", "upper"),
            dark_scrim=s.get("dark_scrim", True),
        )
        print("Created thumbnail:", out)

if __name__ == "__main__":
    main()
