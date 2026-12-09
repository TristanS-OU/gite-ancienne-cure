#!/usr/bin/env python3
"""Génère images/opt/<nom>-<largeur>.webp (+ jpg de secours 1280) et images/opt/sizes.json."""
import json, pathlib, subprocess
HERE = pathlib.Path(__file__).parent
SRC, OUT = HERE / "images", HERE / "images" / "opt"
OUT.mkdir(exist_ok=True)
WIDTHS = [480, 800, 1280, 1600]
sizes = {}
for f in sorted(SRC.glob("*.jpg")):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(f)], capture_output=True, text=True).stdout
    w = int(out.split("pixelWidth:")[1].split()[0]); h = int(out.split("pixelHeight:")[1].split()[0])
    sizes[f.stem] = [w, h]
    tws = sorted(set([x for x in WIDTHS if x <= w] + ([w] if w < WIDTHS[-1] else [])))
    for tw in tws:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-vf", f"scale={tw}:-2", "-c:v", "libwebp", "-quality", "74", str(OUT / f"{f.stem}-{tw}.webp")], check=True)
    fb = min(1280, w)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-vf", f"scale={fb}:-2", "-q:v", "6", str(OUT / f"{f.stem}-fallback.jpg")], check=True)
(OUT / "sizes.json").write_text(json.dumps(sizes))
print(len(sizes), "images")
