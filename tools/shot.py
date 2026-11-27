#!/usr/bin/env python3
"""Screenshot a URL at phone and laptop widths, downscaled to keep review cheap.

Usage: tools/shot.py URL OUT_DIR [--widths 390,1440] [--max 720]

Wraps playwright-cli (the browser stays open between runs, so repeat shots are fast)
and shrinks each PNG with macOS `sips` so a screenshot costs fewer tokens to look at.
Prints one path per width.
"""
import argparse
import pathlib
import subprocess
import sys

HEIGHTS = {390: 844, 1440: 900}


def run(*args: str) -> None:
    result = subprocess.run(args, capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"{' '.join(args)} failed:\n{result.stderr or result.stdout}")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("url")
    p.add_argument("out_dir")
    p.add_argument("--widths", default="390,1440")
    p.add_argument("--max", type=int, default=720, help="longest edge after downscaling")
    a = p.parse_args()

    out = pathlib.Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)

    # Reuse the running browser so page state (IndexedDB, etc.) survives between shots;
    # only open a new one when there is none, since `open` starts a fresh in-memory profile.
    if subprocess.run(["playwright-cli", "goto", a.url], capture_output=True).returncode != 0:
        run("playwright-cli", "open", a.url)
    for w in (int(x) for x in a.widths.split(",")):
        run("playwright-cli", "resize", str(w), str(HEIGHTS.get(w, 900)))
        path = out / f"{w}.png"
        run("playwright-cli", "screenshot", f"--filename={path.resolve()}")
        run("sips", "-Z", str(a.max), str(path))
        print(path)


if __name__ == "__main__":
    main()
