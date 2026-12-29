#!/usr/bin/env python3
"""python3 make.py: a mask per app in, two cuts out (icons/ and small/). Needs shapely.
A mask is a list of steps on a 96 x 96 field: ('+', shape) swells the lines, ('-', shape) lets them fall back to thin."""
import math, pathlib
from shapely.geometry import Polygon, Point, box, LineString
from shapely.affinity import rotate, scale, translate as move
from shapely.ops import unary_union

HERE = pathlib.Path(__file__).resolve().parent
CUTS = {'icons': 12, 'small': 8}       # folder: number of lines in the field
THIN, THICK = {12: 1.4, 8: 3}, {12: 4.4, 8: 8}  # lines hang from their top edge and grow downward

R = box
def C(x, y, r, ry=None): return scale(Point(x, y).buffer(1, 32), r, ry or r)
def P(*p): return Polygon(p)
def S(w, *p, cap=2, join=2): return LineString(p).buffer(w / 2, cap_style=cap, join_style=join)
def arc(x, y, r, a, b): return [(x + r * math.cos(math.radians(t)), y + r * math.sin(math.radians(t))) for t in range(a, b + 1, 3)]
def turn(s): return rotate(s, 180, origin=(48, 48))
def U(*s): return unary_union(s)
def wedge(x, y, r, a, w): return Polygon([(x, y)] + arc(x, y, r, a - w, a + w))
def bands(x0, x1, y0=0, y1=96, h=15): return [R(x0, y, x1, y + h) for y in range(y0, y1, 24)]

exec((HERE / 'masks.py').read_text())

def runs(shape, y):
    g = shape.intersection(LineString([(-9, y), (105, y)]))
    parts = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 1.5]
    out = []
    for x0, x1 in sorted((max(0, q.bounds[0]), min(96, q.bounds[2])) for q in parts if q.bounds[2] > 0 and q.bounds[0] < 96):
        if out and x0 - out[-1][1] < 2: out[-1] = (out[-1][0], x1)   # no hairline gaps
        else: out.append((x0, x1))
    return out

n = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def draw(steps, count):
    pitch = 96 / count; a, b = THIN[count], THICK[count]; thin, thick = '', ''
    solid = Polygon()
    for sign, shape in steps: solid = solid.union(shape) if sign == '+' else solid.difference(shape)
    for k in range(count):
        y = k * pitch; mid = y + pitch / 2 + .01; full = []
        for x0, x1 in runs(solid, mid):
            if x1 - x0 < 5.5: continue  # a crumb is left out
            # the end of a thick piece leans with the side of the form
            near = lambda yy, i, x: min((r[i] for r in runs(solid, yy)), key=lambda v: abs(v - x), default=x)
            def end(i, x):
                t, u = near(mid - b / 2, i, x), near(mid + b / 2, i, x)
                if max(abs(t - x), abs(u - x)) < 9 and abs(t + u - 2 * x) < 6: return t, u, ''
                if (t - x) * (u - x) > 1 and max(abs(t - x), abs(u - x)) < 9: return t, u, f'L{n(x)} {n(y + b / 2)}'   # a tip
                return x, x, ''        # a corner ends square
            (t0, b0, tip0), (t1, b1, tip1) = end(0, x0), end(1, x1)
            thick += f'M{n(t0)} {n(y)}H{n(t1)}{tip1}L{n(b1)} {n(y + b)}H{n(b0)}{tip0}z'; full.append((max(t0, b0), min(t1, b1)))
        x = 0                          # the thin state fills what is left of the line
        for x0, x1 in sorted(full) + [(96, 96)]:
            if x0 - x > .3: thin += f'M{n(x)} {n(y)}H{n(x0)}V{n(y + a)}H{n(x)}z'
            x = max(x, x1)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="var(--thin)" d="{thin}"/><path fill="var(--thick)" d="{thick}"/></svg>\n'

if __name__ == '__main__':
    for cut in CUTS: (HERE / cut).mkdir(exist_ok=True)
    for name, steps in MASKS.items():
        for cut, count in CUTS.items(): (HERE / cut / f'{name}.svg').write_text(draw(steps, count))
    print(len(MASKS), 'masks')
