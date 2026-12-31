"""Cut round plates, bowls and glasses out of top-down photos as transparent PNGs.

Usage: python3 -E cut_plates.py RAW_DIR OUT_DIR PREVIEW_PATH

For each pick the plate circle is found with OpenCV (inside a radius window
given as a share of the photo's short side), or taken from a fixed circle.
The circle is shrunk a little so no table edge shows, masked with a smooth
edge, and saved as a square PNG with a transparent background.
"""

import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

SIZE = 760  # output width and height in pixels

# name, photo id, (min radius, max radius) as share of short side, or a fixed (x, y, r) as fractions
PICKS = [
    ("eggs", "1691480184494-d9f822edd4d1", {"window": (0.30, 0.42)}),
    ("pasta", "1777994505580-33478f04fa4a", {"window": (0.27, 0.36)}),
    ("noodle-soup", "1631709497146-a239ef373cf1", {"window": (0.30, 0.42)}),
    ("fried-rice", "1788090485550-ca71c6d578fb", {"window": (0.40, 0.50)}),
    ("blueberry-pie", "1618426703433-cd39e563cf71", {"window": (0.24, 0.40)}),
    ("mint-cooler", "1762922425290-2ae8c063baa1", {"window": (0.22, 0.30)}),
    ("iced-tea", "1778664305341-790ed3b2578b", {"window": (0.19, 0.27)}),
]

SHRINK = 0.985


def detect(image: np.ndarray, window):
    height, width = image.shape[:2]
    short = min(height, width)
    gray = cv2.medianBlur(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY), 7)
    for param2 in (70, 55, 45, 35, 28, 22):
        circles = cv2.HoughCircles(
            gray, cv2.HOUGH_GRADIENT, dp=1.2, minDist=short // 5, param1=120, param2=param2,
            minRadius=int(short * window[0]), maxRadius=int(short * window[1]),
        )
        if circles is None:
            continue
        inside = [
            (float(x), float(y), float(r)) for x, y, r in circles[0]
            if x - r >= -2 and y - r >= -2 and x + r <= width + 2 and y + r <= height + 2
        ]
        if inside:
            # The strongest circle comes first; keep it.
            return inside[0]
    return None


def cut(path: Path, spec):
    bgr = cv2.imread(str(path))
    height, width = bgr.shape[:2]
    short = min(height, width)
    if "circle" in spec:
        fx, fy, fr = spec["circle"]
        circle = (fx * width, fy * height, fr * short)
    else:
        circle = detect(bgr, spec["window"])
    if circle is None:
        return None, None

    x, y, r = circle
    r *= SHRINK
    left, top = int(round(x - r)), int(round(y - r))
    side = int(round(2 * r))

    rgb = Image.open(path).convert("RGB")
    square = Image.new("RGB", (side, side))
    square.paste(rgb.crop((max(left, 0), max(top, 0), min(left + side, width), min(top + side, height))),
                 (max(-left, 0), max(-top, 0)))

    # Anti-aliased circular mask: draw large, then scale down.
    big = side * 4
    mask = Image.new("L", (big, big), 0)
    ImageDraw.Draw(mask).ellipse((2, 2, big - 3, big - 3), fill=255)
    mask = mask.resize((side, side), Image.LANCZOS)

    cutout = square.convert("RGBA")
    cutout.putalpha(mask)
    cutout = cutout.resize((SIZE, SIZE), Image.LANCZOS)
    fractions = (round(x / width, 4), round(y / height, 4), round(r / short, 4))
    return cutout, fractions


def main() -> None:
    raw_dir, out_dir, preview_path = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    out_dir.mkdir(parents=True, exist_ok=True)

    tile = 320
    sheet = Image.new("RGB", (tile * len(PICKS), tile + 30), (233, 162, 59))
    draw = ImageDraw.Draw(sheet)
    for i, (name, photo_id, spec) in enumerate(PICKS):
        cutout, fractions = cut(raw_dir / f"{photo_id}.jpg", spec)
        if cutout is None:
            print(f"{name}: no circle found")
            continue
        target = out_dir / f"{name}.png"
        cutout.save(target, optimize=True)
        print(f"{name}: circle {fractions} -> {target.name} {target.stat().st_size // 1024} KB")
        preview = cutout.resize((tile - 20, tile - 20), Image.LANCZOS)
        sheet.paste(preview, (i * tile + 10, 10), preview)
        draw.text((i * tile + 12, tile + 6), name, fill=(30, 21, 18))
    sheet.save(preview_path, quality=85)


if __name__ == "__main__":
    main()
