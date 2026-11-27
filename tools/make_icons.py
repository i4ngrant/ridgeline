#!/usr/bin/env python3
"""Generate the app icons from the gorilla art, so the icon always matches the character.

Usage: tools/make_icons.py   (needs playwright-cli; serves its own temp folder over HTTP)

Reads src/gorilla/AdultArt.tsx, converts its JSX back to plain SVG, frames the head and
shoulders on the dawn sky, and writes to public/:
  icon.svg               favicon and the 'any' manifest icon (full-bleed; the OS rounds it)
  icon-192.png, icon-512.png
  icon-maskable-512.png  smaller bust inside Android's 80% safe zone
  apple-touch-icon.png   180x180, full-bleed (iOS applies its own mask)
"""
import functools
import http.server
import pathlib
import re
import subprocess
import sys
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART = ROOT / "src/gorilla/AdultArt.tsx"
OUT = ROOT / "public"

# Attributes the art uses in camelCase JSX form, back to SVG's kebab-case.
CAMEL = {"strokeWidth", "strokeLinecap", "strokeLinejoin", "stopColor", "stopOpacity", "maskUnits", "stdDeviation", "fillOpacity", "strokeDasharray"}


def art_svg() -> str:
    src = ART.read_text()
    m = re.search(r"<>(.*)</>", src, re.S)
    if not m:
        sys.exit(f"Could not find the <>…</> art fragment in {ART}")
    s = m.group(1)
    s = re.sub(r"\{/\*.*?\*/\}", "", s, flags=re.S)           # JSX comments
    s = re.sub(r"=\{`([^`]*)`\}", r'="\1"', s)                  # attr={`…`} -> attr="…"
    s = s.replace("${p}", "gg-")                               # per-instance id prefix
    s = s.replace("className=", "class=")
    for name in CAMEL:
        s = s.replace(f"{name}=", re.sub(r"[A-Z]", lambda c: "-" + c.group(0).lower(), name) + "=")
    if "{" in s:
        sys.exit("Unconverted JSX expression left in the art; extend art_svg()")
    return s


def icon(scale: float, top: float) -> str:
    # Centre x=100 of the art; place the art's y=5 (crest) at `top` px of a 512 square.
    tx, ty = 256 - scale * 100, top - scale * 5
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1A2230"/><stop offset=".55" stop-color="#3A3A3C"/><stop offset=".85" stop-color="#A9713A"/><stop offset="1" stop-color="#F0A63A"/>
  </linearGradient></defs>
  <rect width="512" height="512" fill="url(#sky)"/>
  <g transform="translate({tx:.1f} {ty:.1f}) scale({scale})">{art_svg()}</g>
</svg>
"""


def run(*args: str) -> None:
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"{' '.join(args)} failed:\n{r.stderr or r.stdout}")


def main() -> None:
    full, maskable = icon(3.4, 70), icon(2.5, 120)
    (OUT / "icon.svg").write_text(full)

    with tempfile.TemporaryDirectory() as tmp:
        d = pathlib.Path(tmp)
        (d / "full.svg").write_text(full)
        (d / "maskable.svg").write_text(maskable)
        (d / "view.html").write_text(
            "<style>html,body{margin:0;overflow:hidden}img{display:block;width:100vw;height:100vh}</style>"
            "<img id=i>"
            "<script>i.src=location.hash.slice(1)+'.svg'</script>"
        )
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *args) -> None:  # keep the script's output to the files it wrote
                pass

        handler = functools.partial(Quiet, directory=tmp)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/view.html"
        try:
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
                run("playwright-cli", "screenshot", f"--filename={OUT / name}")
                print(OUT / name)
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
