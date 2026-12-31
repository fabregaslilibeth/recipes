"""Save the plate cut-outs as transparent WebP for the site (640 px, quality 84).

Usage: python3 -E webp_plates.py IN_DIR OUT_DIR
"""

import sys
from pathlib import Path

from PIL import Image

SIZE = 640


def main() -> None:
    in_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    total = 0
    for path in sorted(in_dir.glob("*.png")):
        image = Image.open(path).convert("RGBA").resize((SIZE, SIZE), Image.LANCZOS)
        target = out_dir / f"{path.stem}.webp"
        image.save(target, "WEBP", quality=84, method=6, alpha_quality=100)
        size = target.stat().st_size
        total += size
        print(f"{target.name}: {size // 1024} KB")
    print(f"total {total // 1024} KB")


if __name__ == "__main__":
    main()
