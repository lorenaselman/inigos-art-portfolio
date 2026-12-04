"""
Sample the six A24 shades for the logo from reference/a24-*.png.

    python3 scripts/sample-a24.py            # prints the tokens and writes reference/a24-swatches.png
    python3 scripts/sample-a24.py --write    # also updates the --a24-* tokens in app/globals.css

Ignores black, white and greys (low saturation or extreme lightness), clusters the remaining
pixels with k-means in Lab-ish space, then picks the dominant cluster nearest to each target hue:
red, orange, yellow, green, cyan, blue (that order matters to the logo).
Needs Pillow (pip install pillow). After --write, run `pnpm logo:icon` to refresh the favicon.
"""

import colorsys
import glob
import random
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
TARGETS = [("red", 5), ("orange", 32), ("yellow", 52), ("green", 135), ("cyan", 195), ("blue", 228)]


def pixels():
    files = sorted(glob.glob(str(ROOT / "reference" / "a24-*.png")))
    if not files:
        sys.exit("No reference/a24-*.png found. Drop the A24 images there first.")
    out = []
    for f in files:
        im = Image.open(f).convert("RGB")
        im.thumbnail((600, 600))
        for r, g, b in im.getdata():
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if s < 0.45 or l < 0.18 or l > 0.88:  # skip black, white and greys
                continue
            out.append((r, g, b))
    return out


def kmeans(pts, k=18, it=14):
    random.seed(7)
    cent = random.sample(pts, k)
    for _ in range(it):
        groups = [[] for _ in range(k)]
        for p in pts:
            i = min(range(k), key=lambda c: sum((p[j] - cent[c][j]) ** 2 for j in range(3)))
            groups[i].append(p)
        cent = [tuple(sum(c[j] for c in g) / len(g) for j in range(3)) if g else cent[i] for i, g in enumerate(groups)]
    return [(cent[i], len(groups[i])) for i in range(k) if groups[i]]


def hue(c):
    return colorsys.rgb_to_hls(*(x / 255 for x in c))[0] * 360


def main():
    pts = pixels()
    if len(pts) > 60000:
        pts = random.sample(pts, 60000)
    clusters = kmeans(pts)
    chosen = []
    for name, h0 in TARGETS:
        near = [(c, n) for c, n in clusters if min(abs(hue(c) - h0), 360 - abs(hue(c) - h0)) < 22]
        if not near:
            sys.exit(f"No {name} found in the images; check the crops.")
        c, _ = max(near, key=lambda cn: cn[1])
        chosen.append((name, "#%02x%02x%02x" % tuple(round(x) for x in c)))

    for name, hx in chosen:
        print(f"  --a24-{name}: {hx};")
    sw = Image.new("RGB", (6 * 120, 120), "white")
    d = ImageDraw.Draw(sw)
    for i, (_, hx) in enumerate(chosen):
        d.rectangle([i * 120, 0, i * 120 + 119, 119], fill=hx)
    sw.save(ROOT / "reference" / "a24-swatches.png")
    print("Swatch row: reference/a24-swatches.png")

    if "--write" in sys.argv:
        css = ROOT / "app" / "globals.css"
        s = css.read_text()
        for name, hx in chosen:
            s = re.sub(rf"(--a24-{name}:\s*)#[0-9a-fA-F]{{6}}", rf"\g<1>{hx}", s)
        css.write_text(s)
        print("Updated app/globals.css. Now run: pnpm logo:icon")


if __name__ == "__main__":
    main()
