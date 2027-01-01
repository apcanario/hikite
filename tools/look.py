#!/usr/bin/env python3
"""The look of each page, made from armory and the theme in front/. Python 3.11+, no package.

    python3 tools/look.py            writes the CSS of the tokens, kit/look/fonts/, and look.css beside each page
    python3 tools/look.py --check    exit 1 when one of them is not what these inputs give
    python3 tools/look.py --judge <a clone of apcanario/toolkit, after npm ci>    design/directions.py on front/, and with it the front check: about 5 minutes

A page takes the parts that its own markup names with data-part, so a new tool changes no file of an old one. The drawing of the parts is that of
armory (ui/lib/draw/) at the commit of package.json; the names and the few rules of hikite come over it (front/theme.css).
The work is done by take.py of armory, which draws a look for any app; here the look stands in front/ and not in armory.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLKIT, FRONT, FONTS = ROOT / "node_modules/toolkit", ROOT / "front", ROOT / "kit/look/fonts"
HOME = "ui/fronts/hikite"          # where take.py looks for a look
NOTE = "/* Made by tools/look.py from front/ and armory. Do not edit: change front/ and run `npm run look`. */\n"
# the sheet that a page writes for its parts
SHEETS = {"index.html": "src/look.css", "front/example/index.html": "front/example/look.css"}


class Source:
    """Armory with the look of hikite in it, as take.py reads a commit."""
    name = "front/"

    def __init__(self, tokens: str):
        self.tokens = tokens
        self.there = {p.relative_to(TOOLKIT).as_posix() for d in ("ui/lib", "ui/fronts", "ui/concepts") for p in (TOOLKIT / d).rglob("*") if p.is_file()}
        self.there |= {f"{HOME}/{p.relative_to(FRONT).as_posix()}" for p in FRONT.rglob("*") if p.is_file()} | {f"{HOME}/design/tokens.css"}

    def read(self, name: str) -> bytes:
        if name == f"{HOME}/design/tokens.css":
            return self.tokens.encode()
        return (FRONT / name[len(HOME) + 1:] if name.startswith(HOME + "/") else TOOLKIT / name).read_bytes()


def tokens_css() -> str:
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "tokens.css"
        subprocess.run(["node", str(TOOLKIT / "tokens/build.mjs"), str(FRONT / "design/tokens.json"), str(out)], check=True, stdout=subprocess.DEVNULL)
        return out.read_text("utf-8")


def pages() -> dict[Path, Path]:
    """Page -> its sheet. A tool has its sheet beside its page."""
    found = {ROOT / page: ROOT / sheet for page, sheet in SHEETS.items()}
    return found | {p: p.parent / "look.css" for part in ("converter", "editor") for p in sorted((ROOT / part).glob("*/index.html"))}


def parts_of(page: Path) -> list[str]:
    """The names in the markup of the page, in the code beside it and in what that code takes from kit/; the page about privacy has the sheet of the home."""
    texts = [page, *(sorted((ROOT / "src").glob("*.*")) if page == ROOT / "index.html" else page.parent.glob("*.ts"))]
    code = "".join(f.read_text("utf-8") for f in texts if f.suffix == ".ts" and not f.name.endswith(".test.ts"))
    texts += [ROOT / "kit" / n for n in sorted(set(re.findall(r"""from '(?:\.\./)+kit/([\w-]+\.ts)'""", code)))]
    if "<!-- bar " in page.read_text("utf-8"):  # kit/bar.mjs puts it in
        texts.append(ROOT / "kit/bar.html")
    # data-part="x" in markup, and dataset.part = 'x' in code
    return sorted({n for f in texts if f.suffix in (".html", ".ts") for n in re.findall(r"""data-part="([\w-]+)"|dataset\.part = '([\w-]+)'""", f.read_text("utf-8")) for n in n if n})


def night(css: str, rules) -> str:
    """Each rule of the dark mode a second time, for a phone that is dark and a page that picks no mode."""
    dark, none = '[data-mode="dark"]', ":root:not([data-mode])"
    out = "".join(f"{head.strip().replace(dark, none)} {{{body}}}\n" for head, body in rules(css) if body is not None and dark in head)
    return f"@media (prefers-color-scheme: dark) {{\n{out}}}\n"


def sheet(take, source: Source, page: Path, to: Path) -> str:
    parts = take.made_of(parts_of(page), source)      # with what they stand on: a menu hangs on its button by hang.css
    css = take.look_of("hikite", parts, source)["look/look.css"].decode()
    away = lambda goal: os.path.relpath(goal, to.parent).replace(os.sep, "/")
    css = css.replace('@import "../', f'@import "{away(ROOT / "lib")}/').replace("url(fonts/", f"url({away(FONTS)}/")
    imports = "".join(re.findall(r'^@import [^\n]*\n', css, re.M))
    rest = css[len(imports):]
    mode = ':where(:root) { color-scheme: light dark; } :where([data-mode="light"]) { color-scheme: light; } :where([data-mode="dark"]) { color-scheme: dark; }\n'
    return f"{NOTE}{imports}{mode}{rest}{night(rest, take.rules)}"


def made() -> dict[Path, bytes]:
    sys.path.insert(0, str(TOOLKIT / "ui"))
    sys.dont_write_bytecode = True
    import take
    tokens = tokens_css()
    source = Source(tokens)
    out = {FRONT / "design/tokens.css": tokens.encode()}
    out |= {FONTS / f.name: f.read_bytes() for f in sorted((FRONT / "fonts").iterdir())}
    return out | {to: sheet(take, source, page, to).encode() for page, to in pages().items() if page.exists()}


def judge(clone: Path) -> int:
    """front/ as the direction B, for that tool wants a letter before each font name."""
    with tempfile.TemporaryDirectory() as tmp:
        look = Path(tmp) / "B"
        shutil.copytree(FRONT, look, ignore=shutil.ignore_patterns("example"))
        for name in ("components.css", "design/tokens.json"):
            (look / name).write_text((look / name).read_text("utf-8").replace('"hikite/', '"B/'), "utf-8")
        (Path(tmp) / "directions.toml").write_text('product = "hikite"\n[B]\nname = "The door"\nidea = "A sliding door with its pull."\n', "utf-8")
        return subprocess.run([sys.executable, str(clone / "design/directions.py"), tmp, "--only", "B"]).returncode


def main() -> int:
    if "--judge" in sys.argv:
        return judge(Path(sys.argv[sys.argv.index("--judge") + 1]).resolve())
    if not (TOOLKIT / "ui/take.py").exists():
        print("look: node_modules/toolkit is not there: npm ci")
        return 2
    pin, lock = re.search(r"apcanario/toolkit/tar.gz/([0-9a-f]{40})", (ROOT / "package.json").read_text("utf-8"))[1], json.loads((ROOT / "lib/lock.json").read_text("utf-8"))["commit"]
    if pin != lock:
        print(f"look: package.json has armory at {pin[:7]} and lib/ is of {lock[:7]}: the drawing and the code are of one commit. Take lib/ again")
        return 1
    files = made()
    stale = [p for p, body in files.items() if not p.exists() or p.read_bytes() != body]
    if "--check" in sys.argv:
        for p in stale:
            print(f"look: {p.relative_to(ROOT)} is not what front/ and armory give: npm run look")
        print("" if stale else f"look: {len(files)} files are current")
        return 1 if stale else 0
    for p in stale:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(files[p])
        print(f"look: {p.relative_to(ROOT)} ({len(files[p]) // 1024} kB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
