#!/usr/bin/env python3
"""Draws the icons from the words. All of the design is in this file and in no icon.
python3 make.py                    all 30
python3 make.py invoice bring      and one more app. "bring": a person must bring something. "start": a person can start with nothing.
Needs: pip install fonttools brotli skia-pathops"""
import json, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from pathops import Path, PathPen, intersection

HERE = pathlib.Path(__file__).resolve().parent
FONTS = [instantiateVariableFont(TTFont(HERE / f'archivo-{part}-wdth-normal.woff2'), dict(wght=800, wdth=68)) for part in ('latin', 'extra')]
SETS = [(f.getGlyphSet(), f.getBestCmap()) for f in FONTS]
TILE, CUT, KEEP, GAP = 96, 8, 12, 20               # GAP in thousandths of the type size
MARKS = dict(converter='→', editor='¶', create='+')          # the three sections, and nothing else
BRING = set('pdf pictures vectors documents data archives video photo sound film scan compress translate'.split())

def glyph(ch):
    gs, cmap = next(s for s in SETS if ord(ch) in s[1]); return gs, gs[cmap[ord(ch)]]
def box(ch):
    gs, g = glyph(ch); b = BoundsPen(gs); g.draw(b); return b.bounds
STEM = box('l')[2] - box('l')[0]

def pair(word, taken):
    """The first letter and the first consonant after it that gives a free pair. Never l: it is a bar and no form. No consonant left: the vowels, i last."""
    rest = [c for c in word[1:] if c not in 'aeioul'] + [c for c in word[1:] if c in 'aeou'] + [c for c in word[1:] if c in 'il']
    return next(word[0] + c for c in rest if word[0] + c not in taken)

def place(text):
    """size, left edge, base line, and where each letter starts"""
    x, starts = 0, []
    for ch in text:
        x0, _, x1, _ = box(ch); starts.append(x - x0); x += x1 - x0 + GAP
    width = x - GAP
    if text in MARKS.values():                                # a mark: head and feet lose 8; one that is too wide keeps its right end
        low, high = box(text)[1], box(text)[3]
        s = (TILE + 2 * CUT) / (high - low)
        return s, min((TILE - s * width) / 2, TILE + CUT - s * width), s * high - CUT, starts
    lose = lambda ch, stems, curves: STEM * (1/2 if ch in stems else 3/4 if ch in curves else 1/4)
    first, last = lose(text[0], 'bhiklmnpru', 'acdegoqs'), lose(text[1], 'adghijlmnqu', 'bceops')
    s = TILE / (width - first - last)                         # what the sides lose: half a stem, 3/4 of a stem from a curve, 1/4 from an arm or a diagonal
    feet = min(box(c)[1] for c in text); feet = feet if feet < -100 else 0    # g j p q y go below the line
    base = max(TILE + CUT + s * feet, s * box(text[0])[3] - CUT)              # the feet lose 8; the first head never more than 8
    if box(text[1])[3] > 1.1 * box('x')[3]: base = max(base, s * box('x')[3] + KEEP)      # a tall second letter shows 12 of its height above the x
    return s, -s * first, base, starts

def draw(name, text, field, ink):
    s, left, base, starts = place(text); type_, tile, out = Path(), Path(), Path()
    for ch, dx in zip(text, starts):
        gs, g = glyph(ch); g.draw(TransformPen(PathPen(type_, glyphSet=gs), (s, 0, 0, -s, left + dx * s, base)))
    p = tile.getPen(); p.moveTo((0, 0)); [p.lineTo(q) for q in ((TILE, 0), (TILE, TILE), (0, TILE))]; p.closePath()
    type_.simplify(); intersection([type_], [tile], out.getPen())
    pen = SVGPathPen(None, lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')); out.draw(pen)
    (HERE / 'icons' / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="var(--{field})" d="M0 0H96V96H0Z"/><path fill="var(--{ink})" d="{pen.getCommands()}"/></svg>\n')

def main():
    lists = json.loads((HERE.parent / 'icons.json').read_text()); taken = {}
    (HERE / 'icons').mkdir(exist_ok=True)
    for word in [*lists['now'], *lists['later'], *sys.argv[1:2]]:               # who comes first has the first choice
        if word in MARKS: draw(word, MARKS[word], 'black', 'signal'); continue
        text = pair(word, taken); taken[text] = word
        bring = word in BRING or sys.argv[1:3] == [word, 'bring']
        draw(word, text, *(('black', 'white') if bring else ('white', 'black')))
    print(' '.join(f'{p}={w}' for p, w in taken.items()))

if __name__ == '__main__': main()
