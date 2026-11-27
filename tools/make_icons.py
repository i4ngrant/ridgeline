#!/usr/bin/env python3
"""Generate the app icons from the landscape art, so the icon always matches the scenes.

Usage: tools/make_icons.py   (needs playwright-cli; starts and stops its own Vite dev server)

Renders tools/icon.html (the alpine scene at full light, cropped to a square around the
highest peak) through the real Landscape component and writes to public/:
  icon.svg               favicon and the 'any' manifest icon (full-bleed; the OS rounds it)
  icon-192.png, icon-512.png
  icon-maskable-512.png  pulled back to keep the peak inside Android's 80% safe zone
  apple-touch-icon.png   180x180, full-bleed (iOS applies its own mask)
"""
import json
import pathlib
import socket
import subprocess
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public"


def run(*args: str) -> str:
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"{' '.join(args)} failed:\n{r.stderr or r.stdout}")
    return r.stdout


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_for(url: str, timeout: float = 30) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            urllib.request.urlopen(url, timeout=2)
            return
        except OSError:
            time.sleep(0.3)
    sys.exit(f"Dev server did not answer at {url}")


def main() -> None:
    port = free_port()
    # --bypass-lock: a dev server for the app itself may already be running on another port.
    server = subprocess.Popen(
        ["npx", "vite", "--port", str(port), "--strictPort", "--bypass-lock"],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}/tools/icon.html"
    try:
        wait_for(base)
        for name, which, size in [
            ("icon-192.png", "full", 192),
            ("icon-512.png", "full", 512),
            ("apple-touch-icon.png", "full", 180),
            ("icon-maskable-512.png", "maskable", 512),
        ]:
            if subprocess.run(["playwright-cli", "goto", f"{base}#{which}"], capture_output=True).returncode != 0:
                run("playwright-cli", "open", f"{base}#{which}")
            run("playwright-cli", "resize", str(size), str(size))
            run("playwright-cli", "reload")
            time.sleep(0.5)  # let fonts and the first paint settle before capturing
            run("playwright-cli", "screenshot", f"--filename={OUT / name}")
            print(OUT / name)

        run("playwright-cli", "goto", f"{base}#full")
        run("playwright-cli", "reload")
        time.sleep(0.5)
        raw = run("playwright-cli", "eval", "() => document.querySelector('svg').outerHTML")
        svg = extract_svg(raw)
        # Inline the DOM's SVG as a standalone file: it needs its namespace, and the
        # app's CSS classes and transitions mean nothing outside the app.
        svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
        svg = svg.replace(' preserveAspectRatio="xMidYMax slice" class="absolute inset-0 h-full w-full" aria-hidden="true"', "")
        (OUT / "icon.svg").write_text(svg + "\n")
        print(OUT / "icon.svg")
    finally:
        server.terminate()
        server.wait(timeout=10)


def extract_svg(raw: str) -> str:
    """playwright-cli prints the result as a JSON string, possibly with a header; find the SVG in it."""
    for line in raw.splitlines():
        line = line.strip()
        if line.startswith('"<svg'):
            return json.loads(line)
    start, end = raw.find("<svg"), raw.rfind("</svg>")
    if start < 0 or end < 0:
        sys.exit(f"No <svg> in playwright-cli eval output:\n{raw[:400]}")
    return raw[start : end + len("</svg>")]


if __name__ == "__main__":
    main()
