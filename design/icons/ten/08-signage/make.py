#!/usr/bin/env python3
"""python3 make.py : draws icons/*.svg and stops when a drawing breaks a rule.

A square plate, corner radius 8 = one thin bar. A sheet metal sign has its corners cut round so that they do not
hurt; 1/12 of the side keeps it a sign and not an app tile.
THICK 12 = body, arm, leg, hand.  THIN 8 = tool, thing.  GAP 4 = least air between two parts.
At 24 px that is 3, 2 and 1 pixel. Every bar lies at 0, 45 or 90 degrees and has round ends.
"""
import json, math, pathlib
D = pathlib.Path(__file__).resolve().parent
THICK, THIN, GAP, HEAD, RADIUS, EDGE = 12, 8, 4, 9, 8, 9
f = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')

class Sign:
    def __init__(s, name, plate): s.n, s.plate, s.parts = name, plate, []
    def limb(s, *p): s.parts.append((THICK, [*p])); return s          # may bend at a joint
    def bar(s, *p): s.parts.append((THIN, [*p])); return s
    def loop(s, *p): return s.bar(*p, p[0])                             # a closed thing: page, box, screen
    def box(s, x, y, w, h): return s.loop((x, y), (x+w, y), (x+w, y+h), (x, y+h))   # centre lines
    def head(s, x, y): s.parts.append((2*HEAD, [(x, y)])); return s
    def solid(s, x, y, w=8, h=8): return s.box(x, y, w, h)             # centre lines so near that the middle fills
    def hand(s, x, y, down=True):
        """THE HAND, one bar with no gap in it, always from the right: a long finger that bends once at the knuckle, then the
        bar folds back on itself so that it fills to a solid palm, and ends in a short second finger. (x, y) is the
        tip of the long finger; x is 46 at most. down: the hand comes from above. not down: from below."""
        k = 1 if down else -1
        return s.limb(*[(x+a, y+k*b) for a, b in ((0, 0), (16, -16), (35, -16), (35, -5), (25, -5), (14, 6))])
    def flat(s, x, y, long=16, arm=14, side=1, turn=1):
        """THE FLAT HAND, one bar: arm and hand are one limb that bends 45 degrees at the wrist. (x, y) is the
        finger tip, side 1 has the arm on the left, turn 1 has the arm above."""
        return s.limb((x-side*(long+arm), y-turn*arm), (x-side*long, y), (x, y))
    def check(s):
        e = []
        for w, p in s.parts:
            for a, b in zip(p, p[1:]):
                dx, dy = abs(a[0]-b[0]), abs(a[1]-b[1])
                if min(dx, dy) > .01 and abs(dx-dy) > .01: e.append(f'free angle {a} {b}')
            for x, y in p:
                if min(x, y)-w/2 < EDGE-.01 or max(x, y)+w/2 > 96-EDGE+.01: e.append(f'too near the edge {x, y}')
        for i, (w, p) in enumerate(s.parts):
            for v, q in s.parts[i+1:]:
                g = min(dist(a, b) for a in segs(p) for b in segs(q)) - (w+v)/2
                if g < GAP-.05: e.append(f'gap {g:.1f} between {p} and {q}')
        if len(s.parts) > 11: e.append(f'{len(s.parts)} parts')
        return e
    def svg(s):
        out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="{RADIUS}" fill="var(--{s.plate})"/>',
               f'<g fill="none" stroke="var(--on-{s.plate})" stroke-linecap="round" stroke-linejoin="round">']
        for w in (THICK, THIN):
            d = ''
            for v, p in s.parts:
                if v != w: continue
                z = len(p) > 2 and p[0] == p[-1]
                d += 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in (p[:-1] if z else p)) + ('Z' if z else '')
            if d: out.append(f'<path stroke-width="{w}" d="{d}"/>')
        out.append('</g>')
        out += [f'<circle cx="{f(p[0][0])}" cy="{f(p[0][1])}" r="{HEAD}" fill="var(--on-{s.plate})"/>' for v, p in s.parts if len(p) == 1]
        return ''.join(out) + '</svg>\n'

def segs(p): return list(zip(p, p[1:])) or [(p[0], p[0])]
def pd(p, a, b):
    vx, vy = b[0]-a[0], b[1]-a[1]; n = vx*vx+vy*vy
    t = max(0, min(1, ((p[0]-a[0])*vx+(p[1]-a[1])*vy)/n)) if n else 0
    return math.hypot(p[0]-a[0]-t*vx, p[1]-a[1]-t*vy)
def dist(s, t):
    (a, b), (c, d) = s, t
    o = lambda p, q, r: (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    if o(a, b, c)*o(a, b, d) < 0 and o(c, d, a)*o(c, d, b) < 0: return 0
    return min(pd(a, c, d), pd(b, c, d), pd(c, a, b), pd(d, a, b))

SIGNS = {}
def sign(name, plate): SIGNS[name] = Sign(name, plate); return SIGNS[name]

# ---- TURN: one thing goes in, another comes out. The square becomes the diamond.
sign('converter','turn').flat(43,45,15,13).box(34,15,16,16).flat(51,81,16,14,-1,1).loop((62,46),(72,56),(62,66),(52,56))
sign('pictures','turn').head(22,28).limb((22,47),(22,81)).limb((38,60),(48,60),(58,50)).box(44,18,26,16).bar((82,20),(82,32))
sign('vectors','turn').solid(18,18).bar((40,22),(82,22)).bar((22,40),(22,82)).hand(44,44,False)
sign('documents','turn').head(22,24).limb((22,43),(22,81)).limb((38,42),(48,42)).bar((64,44),(82,26)).bar((44,82),(82,82)).bar((44,70),(82,70)).bar((44,58),(82,58))
sign('data','turn').head(26,24).limb((26,43),(26,62),(15,73)).limb((42,48),(46,48)).bar((60,48),(72,48)).bar((68,14),(82,14)).bar((68,31),(82,31)).bar((68,65),(82,65)).bar((68,82),(82,82))
sign('archives','turn').head(22,22).limb((22,41),(22,81)).limb((38,38),(52,38)).solid(67,34).bar((42,58),(42,82),(82,82),(82,58))
sign('compress','turn').head(34,24).limb((34,43),(15,62),(15,81)).limb((44,58),(50,58)).bar((64,38),(64,78)).limb((81,15),(81,81))
sign('translate','turn').head(18,32).limb((18,51),(18,81)).head(78,32).limb((78,51),(78,81)).box(37,18,16,16).loop((52,49),(62,59),(52,69),(42,59))
sign('scan','turn').head(22,32).limb((22,51),(22,81)).limb((38,50),(44,44)).bar((58,30),(82,30)).bar((62,46),(50,58)).bar((74,46),(82,54)).bar((40,82),(82,82))
# ---- CHANGE
sign('editor','change').solid(14,72).solid(54,72).solid(74,72).box(16,42,16,16).hand(46,48)
sign('text','change').head(26,20).limb((24,39),(24,64),(44,64),(44,81)).limb((40,46),(56,46)).bar((60,62),(82,62)).bar((70,46),(82,34))
sign('pdf','change').bar((21,67),(74,14)).hand(46,62).bar((14,83),(82,83))
sign('sheets','change').head(22,26).limb((22,45),(22,81)).limb((38,44),(50,32)).limb((48,66),(48,81)).limb((64,48),(64,81)).limb((81,26),(81,81))
sign('photo','change').limb((15,54),(15,15),(54,15)).limb((81,42),(81,81),(42,81)).head(48,38).limb((40,59),(56,59))
sign('sound','change').head(48,26).bar((31,20),(31,32)).bar((65,20),(65,32)).limb((48,45),(48,56)).limb((32,46),(19,59)).limb((64,50),(80,50),(80,34)).solid(14,75,68,8)
# ---- MAKE
sign('create','make').head(24,24).limb((24,43),(24,81)).limb((40,48),(52,36)).bar((57,18),(72,33)).box(48,62,34,20)
sign('slides','make').head(22,36).limb((22,55),(22,81)).limb((38,58),(46,50)).bar((56,40),(66,30)).bar((42,14),(82,14),(82,52),(62,52)).head(54,77).head(77,77)
sign('groove','make').head(48,30).limb((48,49),(48,60)).limb((32,49),(18,49)).limb((64,50),(78,36)).bar((24,63),(32,71)).bar((76,22),(67,13)).bar((18,83),(78,83))
sign('chords','make').head(48,30).limb((48,49),(48,81)).limb((64,50),(78,36)).limb((32,50),(18,36)).bar((74,22),(66,14))
sign('poster','make').head(22,36).limb((22,55),(22,81)).limb((38,60),(50,48)).loop((52,14),(82,14),(82,64),(68,64),(68,46),(52,30))
sign('fonts','make').head(22,24).limb((22,43),(22,81)).limb((38,38),(68,38)).loop((52,62),(64,62),(64,52),(64,62),(76,62),(76,66),(52,66)).limb((42,81),(54,81)).bar((70,82),(82,82))
sign('video','make').head(20,28).limb((20,47),(20,81)).limb((36,50),(42,50)).box(44,18,22,18).bar((82,18),(82,36)).bar((56,56),(40,72)).bar((68,56),(82,70))
sign('draw','make').loop((14,14),(58,14),(14,58)).bar((19,75),(80,14)).hand(46,68)
sign('film','make').head(48,20).limb((32,40),(22,50)).limb((64,40),(74,50)).loop((14,66),(48,66),(34,80),(14,80)).loop((65,66),(82,66),(82,80),(51,80))
sign('notes','make').head(26,24).limb((26,43),(26,81)).limb((42,62),(52,62)).bar((58,78),(82,54)).bar((62,48),(76,34))
sign('record','make').head(26,28).limb((26,47),(26,81)).limb((42,68),(62,68),(70,60)).bar((50,30),(66,46))
# ---- LOOK
sign('escape','look').head(22,32).limb((28,50),(44,66),(80,66)).bar((16,58),(38,80),(82,80))
sign('book','look').head(48,20).limb((22,50),(34,38)).limb((74,50),(62,38)).bar((14,66),(33,66),(48,81),(63,66),(82,66))
sign('colour','look').head(48,28).limb((48,47),(48,81)).limb((32,54),(20,42)).limb((64,54),(76,42)).solid(15,17).box(69,15,12,12)
sign('code','look').head(20,30).limb((20,49),(20,81)).limb((36,58),(46,58)).bar((40,24),(40,42)).solid(54,16).solid(74,16).solid(54,36)
# ---- THE TEST: three tools that came later
sign('invoice','make').head(22,28).limb((22,47),(22,81)).limb((38,76),(54,76),(66,64)).box(50,14,32,36).bar((62,26),(70,26)).bar((62,38),(70,38))
sign('map','make').solid(74,14).bar((62,18),(46,18),(18,46),(18,50),(32,64)).hand(46,66)
sign('subtitles','change').head(20,34).limb((20,53),(20,81)).limb((36,53),(44,61)).box(48,14,34,28).bar((60,66),(82,66)).bar((44,82),(82,82))

if __name__ == '__main__':
    (D/'icons').mkdir(exist_ok=True); bad = 0
    for n, s in SIGNS.items():
        for e in s.check(): print(n, e); bad += 1
        (D/'icons'/f'{n}.svg').write_text(s.svg())
    print(len(SIGNS), 'signs,', bad, 'faults')
