#!/usr/bin/env python3
"""python3 make.py: cuts one square for every icon, writes icons/*.svg and prints the area sums.

An icon is (cuts, moves). The square is 64 x 64, (0,0) is its top left corner.
  cut   (p, q)          a straight line through p and q, through every piece it meets
        (p, q, inside)  the same, but only through the piece that holds the point `inside`
  move  (inside, by(dx, dy))       the piece that holds `inside` slides
        (inside, turn(deg, x, y))  it turns by 90, 180 or 270; the top left of its box lands on x, y
Pieces with no move stay, in ink. Nobody picks the colour of the others: state() reads it from the geometry.
All numbers are fractions, so "the same area" means equal and not nearly equal."""
import pathlib
from fractions import Fraction as F

SIDE, ROOM = 64, 88
T = F(SIDE, 3)
HERE = pathlib.Path(__file__).resolve().parent
by = lambda dx, dy: ('by', dx, dy)
turn = lambda deg, x, y: ('turn', deg, x, y)

ICONS = {
    # now
    'converter': ([((64, 0), (40, 32)), ((64, 64), (40, 32))], [((60, 32), turn(180, 64, 0))]),
    'editor': ([((0, 20), (64, 20)), ((0, 44), (64, 44))], [((32, 32), by(24, 0))]),
    'create': ([((44, 0), (44, 64)), ((0, 44), (64, 44))],
               [((54, 20), by(16, 0)), ((20, 54), by(0, 16)), ((54, 54), by(16, 16))]),
    'text': ([((0, 40), (64, 40)), ((24, 40), (24, 64), (30, 50))], [((48, 52), by(20, 0))]),
    'pdf': ([((64, 8), (8, 64)), ((0, 32), (20, 52), (1, 1))], [((20, 8), by(0, -20))]),
    'sheets': ([((20, 0), (20, 64)), ((0, 20), (64, 20))], [((40, 40), by(12, 12))]),
    'slides': ([((0, 32), (64, 32))], [((32, 48), by(24, 0))]),
    'pictures': ([((T, 0), (64, 2*T)), ((2*T, 0), (2*T, 64), (60, 4)), ((0, T), (64, T), (60, 4))],
                 [((40, 4), turn(180, 0, -T)), ((60, 36), turn(180, 64, 2*T)), ((60, 4), by(12, -T))]),
    'vectors': ([((24, 0), (64, 40))], [((60, 4), turn(180, 44, -20))]),
    'documents': ([((40, 0), (40, 64)), ((40, 32), (64, 32), (50, 32))],
                  [((50, 10), turn(90, 48, 0)), ((50, 50), turn(90, 48, 40))]),
    'data': ([((0, 48), (64, 48))], [((32, 56), turn(90, 72, 0))]),
    'archives': ([((0, 20), (64, 20))], [((32, 10), by(12, -16))]),
    'groove': ([((32, 0), (32, 64)), ((0, 32), (64, 32))], [((48, 16), by(12, -12)), ((16, 48), by(-12, 12))]),
    'chords': ([((20, 0), (20, 64)), ((44, 0), (44, 64))], [((8, 32), by(0, 12)), ((56, 32), by(0, -12))]),
    'escape': ([((0, 40), (64, 40))], [((32, 20), by(0, -20))]),
    'poster': ([((48, 0), (48, 64)), ((48, 48), (64, 48), (56, 48))],
               [((56, 20), turn(90, 0, -16)), ((56, 56), turn(90, 56, 48))]),
    'fonts': ([((20, 0), (20, 64)), ((20, 20), (64, 20), (40, 30)), ((20, 20), (64, 64), (40, 50))],
              [((40, 10), by(10, -10)), ((60, 30), by(10, 0)), ((24, 60), by(10, 10))]),
    'video': ([((0, 0), (64, 32)), ((0, 64), (64, 32))], [((60, 4), by(0, -12)), ((60, 60), by(0, 12))]),
    # later
    'photo': ([((44, 0), (44, 64)), ((0, 20), (64, 20))], [((p), by(12, -12)) for p in ((20, 10), (54, 10), (54, 40))]),
    'draw': ([((0, 40), (40, 0)), ((24, 64), (64, 24))], [((32, 32), by(20, -20))]),
    'sound': ([((0, 0), (64, 64))], [((60, 4), by(16, 16))]),
    'film': ([((44, 0), (20, 64))], [((60, 32), by(-64, 0))]),
    'scan': ([((0, 28), (64, 28)), ((0, 36), (64, 36))], [((32, 10), by(0, -12)), ((32, 50), by(0, 12))]),
    'notes': ([((64, 32), (32, 64))], [((60, 60), by(12, 12))]),
    'book': ([((0, 0), (32, 14)), ((64, 0), (32, 14))], [((32, 4), by(0, 64))]),
    'colour': ([((44, 0), (44, 64)), ((44, 12), (64, 12), (60, 4)), ((44, 36), (64, 36), (60, 40))], [((54, 24), by(24, 0))]),
    'code': ([((32, 0), (32, 64)), ((0, 32), (64, 32)), ((32, 48), (64, 48), (40, 40))],
             [((48, 16), by(8, 0)), ((16, 48), by(0, 8)), ((48, 40), by(24, 8)), ((48, 56), by(8, 24))]),
    'record': ([((24, 0), (0, 24))], [((2, 2), by(0, 64))]),
    'compress': ([((0, 0), (64, 64)), ((0, 64), (64, 0))], [((32, 4), by(0, -12)), ((32, 60), by(0, 12))]),
    'translate': ([((20, 0), (44, 64))], [((60, 32), turn(180, 44, 0))]),
    # the test: three that were not in the first list
    'invoice': ([((0, 0), (32, 28)), ((64, 0), (32, 28))], [((32, 4), by(0, -16))]),
    'map': ([((24, 0), (24, 64)), ((0, 44), (24, 44), (4, 4)), ((24, 20), (64, 20), (40, 4))],
            [((4, 4), by(-14, -14)), ((40, 4), by(-14, -14))]),
    'subtitles': ([((0, 48), (64, 48)), ((40, 48), (40, 64), (40, 56))], [((20, 56), by(-4, 12)), ((56, 56), by(4, 12))]),
}


# geometry: every piece is a convex polygon, a list of points in one direction round
def cross(a, b, c): return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
def area(P): return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(P, P[1:]+P[:1]))) / F(2)


def half(P, a, b, side):
    """The part of P on one side (+1 or -1) of the line a-b."""
    out = []
    for p, q in zip(P, P[1:]+P[:1]):
        s, t = side*cross(a, b, p), side*cross(a, b, q)
        if s >= 0: out.append(p)
        if s*t < 0:
            k = F(s)/(s-t)
            out.append((p[0]+k*(q[0]-p[0]), p[1]+k*(q[1]-p[1])))
    out = [p for i, p in enumerate(out) if p != out[i-1]]
    return out if len(out) > 2 and area(out) else None


def holds(P, x): return all(cross(a, b, x) >= 0 for a, b in zip(P, P[1:]+P[:1]))
def box(ps): return min(x for x, _ in ps), min(y for _, y in ps), max(x for x, _ in ps), max(y for _, y in ps)


def overlap(P, Q):
    for a, b in zip(Q, Q[1:]+Q[:1]):
        P = half(P, a, b, 1)
        if not P: return 0
    return area(P)


def place(P, m):
    if not m: return P
    if m[0] == 'by': return [(x+m[1], y+m[2]) for x, y in P]
    assert m[1] in (90, 180, 270), 'only quarter turns'
    for _ in range(m[1]//90): P = [(-y, x) for x, y in P]
    x0, y0, *_ = box(P)
    return [(x-x0+m[2], y-y0+m[3]) for x, y in P]


def contacts(P, Q):
    """Edges of P that lie along an edge of Q for more than a point."""
    for a, b in zip(P, P[1:]+P[:1]):
        for c, d in zip(Q, Q[1:]+Q[:1]):
            if cross(a, b, c) == cross(a, b, d) == 0:
                k = 0 if a[0] != b[0] else 1
                if min(max(a[k], b[k]), max(c[k], d[k])) > max(min(a[k], b[k]), min(c[k], d[k])): yield a, b


def state(i, pieces, moves, placed):
    """What happened to piece i. Four answers, all of them measured. Pieces that make the same move count as one."""
    m = moves[i]
    if m[0] == 'turn': return 'turned'
    edges = [e for j, Q in enumerate(placed) if moves.get(j) != m for e in contacts(placed[i], Q)]
    if not edges: return 'opened'
    slid = all((b[0]-a[0])*m[2] == (b[1]-a[1])*m[1] for a, b in edges)
    return 'shifted' if slid else 'joined'


def build(name, cuts, moves):
    assert 1 <= len(cuts) <= 3, f'{name}: one to three cuts'
    pieces = [[(F(0), F(0)), (F(SIDE), F(0)), (F(SIDE), F(SIDE)), (F(0), F(SIDE))]]
    for a, b, *only in cuts:
        new = []
        for P in pieces:
            parts = [P] if only and not holds(P, only[0]) else [h for s in (1, -1) if (h := half(P, a, b, s))]
            new += parts
        assert len(new) > len(pieces), f'{name}: a cut that cuts nothing'
        pieces = new
    todo = {}
    for at, m in moves:
        hit = [i for i, P in enumerate(pieces) if holds(P, at)]
        assert len(hit) == 1 and hit[0] not in todo, f'{name}: {at} names {len(hit)} pieces'
        todo[hit[0]] = m
    placed = [place(P, todo.get(i)) for i, P in enumerate(pieces)]
    # the rules
    total = sum(map(area, placed))
    assert total == SIDE*SIDE, f'{name}: area {total}'
    assert 0 < len(todo) < len(pieces), f'{name}: something stays and something moves'
    assert not any(overlap(P, Q) for i, P in enumerate(placed) for Q in placed[:i]), f'{name}: pieces overlap'
    x0, y0, x1, y1 = box([p for P in placed for p in P])
    assert max(x1-x0, y1-y0) <= ROOM, f'{name}: {x1-x0} x {y1-y0}'
    seen = {state(i, pieces, todo, placed) for i in todo}
    st = 'turned' if 'turned' in seen else seen.pop() if len(seen) == 1 else None
    assert st, f'{name}: more than one state {seen}'
    dx, dy = (96-x0-x1)/2, (96-y0-y1)/2
    n = lambda v: f'{float(v):.3f}'.rstrip('0').rstrip('.')
    d = lambda ids: ''.join('M' + 'L'.join(f'{n(x+dx)} {n(y+dy)}' for x, y in placed[i]) + 'Z' for i in ids)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
           f'<path fill="var(--ink)" d="{d([i for i in range(len(pieces)) if i not in todo])}"/>'
           f'<path fill="var(--{st})" d="{d(sorted(todo))}"/></svg>\n')
    (HERE/'icons'/f'{name}.svg').write_text(svg)
    return total, len(cuts), len(pieces), st


if __name__ == '__main__':
    (HERE/'icons').mkdir(exist_ok=True)
    totals = set()
    for name, (cuts, moves) in ICONS.items():
        t, c, p, st = build(name, cuts, moves)
        totals.add(t)
        print(f'{name:10} area {t}  cuts {c}  pieces {p}  {st}')
    assert totals == {SIDE*SIDE}
    print(f'{len(ICONS)} icons, one area: {totals.pop()}')
