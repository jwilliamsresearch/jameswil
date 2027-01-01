#!/usr/bin/env python3
"""Build public/shared: the fonts, icons and map code that the LWSWG and GEON sites take from this one.

Fonts come from src/assets/fonts. Icons are Phosphor regular 2.1.1 (MIT), in src/assets/icons.
To add an icon, save its SVG there and run this again. Use it as <i class="i i-map-pin" aria-hidden="true"></i>.
Map code is Leaflet 1.9.4, MapLibre GL 6.23.1 and its Leaflet binding 0.1.4, in src/assets/map, with basemap.js of our own.
"""
import shutil
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "shared"
OUT.mkdir(exist_ok=True)

# The LWSWG pages were written with Bootstrap icon names. Each is drawn with the matching Phosphor icon.
BOOTSTRAP = {
    "book": "book-open", "book-fill": "book-open", "list-check": "list-checks", "x-circle": "x-circle",
    "lightbulb": "lightbulb", "lightbulb-fill": "lightbulb", "arrow-right": "arrow-right", "tools": "toolbox",
    "people": "users-three", "people-fill": "users-three", "exclamation-triangle": "warning",
    "exclamation-triangle-fill": "warning", "check-circle": "check-circle", "mortarboard": "graduation-cap",
    "map": "map-trifold", "graph-up": "chart-line-up", "eye": "eye", "diagram-3": "tree-structure",
    "diagram-3-fill": "tree-structure", "diagram-2": "flow-arrow", "calendar-event": "calendar-dots",
    "phone": "device-mobile", "mouse2-fill": "cursor-click", "laptop-fill": "laptop", "journal-code": "code",
    "hourglass-split": "hourglass-medium", "hand-thumbs-up-fill": "thumbs-up", "globe": "globe-hemisphere-west",
    "globe2": "globe-hemisphere-west", "geo-alt": "map-pin", "geo-alt-fill": "map-pin", "pin-map-fill": "map-pin-area",
    "file-earmark-fill": "file-text", "check-all": "checks", "arrow-left-right": "arrows-left-right",
    "universal-access-circle": "person-arms-spread", "universal-access": "wheelchair", "stars": "sparkle",
    "speedometer2": "gauge", "slash-circle": "prohibit", "sign-turn-slight-right": "signpost",
    "shield-lock": "lock-key", "shield-check": "shield-check", "server": "hard-drives", "search": "magnifying-glass",
    "play-circle": "play-circle", "person-fill": "user", "person-check": "user-check", "palette": "palette",
    "mic": "microphone", "link": "link", "layers": "stack", "heart": "heart", "grid-1x2-fill": "squares-four",
    "columns-gap": "columns", "github": "github-logo", "gear": "gear", "files": "files", "envelope": "envelope",
    "cpu": "cpu", "cpu-fill": "cpu", "clipboard-data": "clipboard-text", "clipboard-check": "clipboard-text",
    "chat-quote": "chat-circle-text", "camera": "camera", "building": "buildings", "arrow-up-right": "arrow-up-right",
}

for f in [*(ROOT / "src/assets/fonts").glob("*.woff2"), *(ROOT / "src/assets/fonts").glob("LICENSE-*.txt")]:
    shutil.copy2(f, OUT / f.name)
shutil.copytree(ROOT / "src/assets/map", OUT / "map", dirs_exist_ok=True)
shutil.copy2(ROOT / "src/assets/icons/LICENSE", OUT / "LICENSE-icons.txt")
# the same rules as the site's own, without the slanted face, which only the site uses
faces = [line for line in (ROOT / "src/styles/fonts.css").read_text().splitlines() if line.startswith("@font-face") and "Alegreya" not in line]
(OUT / "fonts.css").write_text("/* Hanken Grotesk and JetBrains Mono, both under the SIL Open Font License 1.1 */\n" + "\n".join(faces).replace("../assets/fonts/", "") + "\n")

css = ["/* Phosphor Icons, regular, 2.1.1. MIT licence, (c) Phosphor Icons. Built by scripts/build-shared.py */",
       ".i, .bi { display: inline-block; width: 1.15em; height: 1.15em; flex: none; vertical-align: -.2em; background: currentColor; -webkit-mask: var(--i) center / contain no-repeat; mask: var(--i) center / contain no-repeat; }"]
aliases: dict[str, list[str]] = {}
for old, new in BOOTSTRAP.items():
    aliases.setdefault(new, []).append(f".bi-{old}")
for svg in sorted((ROOT / "src/assets/icons").glob("*.svg")):
    names = ", ".join([f".i-{svg.stem}"] + aliases.pop(svg.stem, []))
    css.append(f"{names} {{ --i: url(\"data:image/svg+xml,{quote(svg.read_text().strip(), safe=chr(32) + '/:=,')}\"); }}")
assert not aliases, f"no SVG for {aliases}"
(OUT / "icons.css").write_text("\n".join(css) + "\n")
