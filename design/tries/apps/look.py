"""look.css for this drawing: the theme in front/ for the parts that index.html and the code name. The work is that of tools/look.py, which this file imports and does not change.
    python3 design/tries/apps/look.py"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[2] / "tools"), str(HERE.parents[2] / "node_modules/toolkit/ui")]
sys.dont_write_bytecode = True
import look  # noqa: E402
import take  # noqa: E402
look.parts_of = lambda page: ["button", "choice", "slider"]
(HERE / "look.css").write_text(look.sheet(take, look.Source(look.tokens_css()), HERE / "index.html", HERE / "look.css"), "utf-8")
