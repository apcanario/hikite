#!/usr/bin/env python3
"""python3 make.py: writes icons/*.svg and system.json (its words come from text.json).
python3 make.py next: prints the pair of the next app.

The grid: 96 = 12 cells of 8. The outline is one cell, the shadow is one cell.
  S(c, points)       a slab with an outline; points on the centre of the outline, 0..10
  R(c, x0,y0,x1,y1)  the same, a rectangle
  K(x,y,w,h)         a black mark, in cells 0..10, always on top of a slab
  C(c, x,y,w,h)      a flat chip of colour, in cells, no outline
c is 'A' (the ground colour, the thing) or 'B' (the second colour, what is done to it)."""
import json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent
S = lambda c, p: ('S', c, p)
R = lambda c, a, b, d, e: S(c, [(a, b), (d, b), (d, e), (a, e)])
C = lambda c, x, y, w, h: ('C', c, x, y, w, h)
K = lambda x, y, w, h: C('line', x, y, w, h)
P = lambda p: ('P', p)   # a black polygon, points in cells

ICONS = {
 'converter': [S('A', [(0,1),(6.5,1),(6.5,0),(7.5,0),(10,2.5),(7.5,5),(6.5,5),(6.5,4),(0,4)]),
               S('B', [(10,6),(3.5,6),(3.5,5),(2.5,5),(0,7.5),(2.5,10),(3.5,10),(3.5,9),(10,9)])],
 'editor':    [R('A',0,0,8,10), K(2,2,3,1), K(2,4,3,1), K(2,6,3,1), S('B',[(6,0),(10,0),(10,8),(8,10),(6,8)]), K(6,2,5,1), K(6,7,5,1)],
 'create':    [R('A',0,0,10,10), S('B',[(3.5,1),(6.5,1),(6.5,3.5),(9,3.5),(9,6.5),(6.5,6.5),(6.5,9),(3.5,9),(3.5,6.5),(1,6.5),(1,3.5),(3.5,3.5)])],
 'text':      [R('A',1,0,9,10), K(3,2,5,1), K(3,4,5,1), K(3,7,2,1), C('B',6,6,2,3)],
 'pdf':       [S('A',[(0,0),(7,0),(10,3),(10,10),(0,10)]), K(2,2,4,1), R('B',0,4,10,10), P([(2,6.8),(2.8,6),(5,8.2),(4.2,9)]), P([(4.2,6),(5,6.8),(2.8,9),(2,8.2)]), K(6,8,3,1)],
 'sheets':    [R('A',0,0,10,10), R('B',0,0,10,3), K(4,1,1,9), K(7,1,1,9), K(1,6,9,1), C('B',8,7,2,3)],
 'slides':    [R('A',1,7,3,10), R('A',7,7,9,10), R('A',0,1,10,8), C('B',3,4,5,3), R('B',0,0,10,2)],
 'pictures':  [R('A',0,0,10,10), S('B',[(0,8),(4,4),(6,6),(7,5),(10,8),(10,10),(0,10)]), K(7,2,2,2)],
 'vectors':   [S('A',[(1,1),(9,1),(9,2.5),(2.5,9),(1,9)]), R('B',0,0,3,3), R('B',7,0,10,3), R('B',0,7,3,10)],
 'documents': [R('A',0,1,3,10), R('B',3,0,7,10), R('A',7,3,10,10), K(1,3,2,1), K(5,2,1,4), K(8,5,2,1)],
 'data':      [R('A',0,0,10,4), R('B',0,3,10,7), R('A',0,6,10,10)] + [K(x,y,w,1) for y in (2,5,8) for x,w in ((2,1),(5,4))],
 'archives':  [R('A',1,3,9,10), R('B',0,0,10,4), K(4,6,3,1)],
 'groove':    [S('B',[(0,6),(0,3),(3,0),(7,0),(10,3),(10,6),(8,6),(8,4),(6,2),(4,2),(2,4),(2,6)]), R('A',0,5,3,10), R('A',7,5,10,10)],
 'chords':    [R('A',0,0,10,10), K(3,1,1,9), K(7,1,1,9), R('B',2,0,4,6), R('B',6,0,8,6)],
 'escape':    [R('A',0,0,10,10), P([(0,1),(1,0),(11,10),(10,11)]), P([(10,0),(11,1),(1,11),(0,10)]), R('B',3,3,7,7)],
 'poster':    [R('A',1,0,9,10), S('B',[(1,0),(9,0),(9,1),(1,9)]), K(6,6,3,1), K(4,8,5,1)],
 'fonts':     [S('A',[(2,3),(8,3),(8,7),(5,10),(2,7)]), R('B',2,0,8,4), K(5,6,1,4)],
 'video':     [R('A',0,0,10,10), S('B',[(3,1),(4,1),(8,5),(4,9),(3,9)])],
 'photo':     [R('A',3,3,7,7), S('B',[(0,1),(9,1),(9,10),(7,10),(7,3),(0,3)]), S('B',[(1,0),(3,0),(3,7),(10,7),(10,9),(1,9)])],
 'draw':      [R('B',5,0,10,5), S('A',[(0,0),(1,0),(10,9),(10,10),(0,10)]), P([(3,5),(3,8),(6,8)])],
 'sound':     [R('A',0,3,2,7),R('B',2,0,4,10),R('A',4,2,6,8),R('B',6,1,8,9),R('A',8,3,10,7)],
 'film':      [R('A',0,3,10,10), K(2,5,4,1), K(2,7,2,1), R('B',0,0,10,3)] + [P([(x+2,1),(x+3.5,1),(x+1.5,3),(x,3)]) for x in (1.5,4.5,7.5)],
 'scan':      [R('B',0,0,4,4),R('B',6,0,10,4),R('B',0,6,4,10),R('B',6,6,10,10),R('A',2,2,8,8), K(4,4,3,1), K(4,6,3,1)],
 'notes':     [S('A',[(0,0),(10,0),(10,6),(6,10),(0,10)]), K(2,2,7,1), K(2,4,4,1), S('B',[(6,6),(10,6),(6,10)])],
 'book':      [S('A',[(0,0),(3,0),(5,2),(5,10),(3,8),(0,8)]), S('B',[(10,0),(7,0),(5,2),(5,10),(7,8),(10,8)]), K(2,2,2,1), K(2,4,2,1)],
 'colour':    [R('A',0,0,7,7), R('B',3,3,10,10), K(4,4,3,3)],
 'code':      [R('A',0,0,10,10)] + [z for x,y in ((2,2),(6,2),(2,6)) for z in (K(x,y,3,3), C('B',x+1,y+1,1,1))] + [K(6,6,1,1),K(8,6,1,1),K(7,7,1,1),K(6,8,1,1),K(8,8,1,1)],
 'record':    [S('B',[(6,4),(7,4),(9,2),(10,2),(10,9),(9,9),(7,7),(6,7)]), R('A',0,1,7,10)],
 'compress':  [R('A',0,0,10,10), R('B',0,6,4,10), P([(6,2.5),(6,6),(9.5,6)]), P([(7,4),(9,2),(10,3),(8,5)])],
 'translate': [S('A',[(0,0),(7,0),(7,5),(3,5),(1,7),(0,7)]), S('B',[(3,4),(10,4),(10,10),(9,10),(7,8),(3,8)]), K(2,2,5,1)] + [P([(x+2,5.5),(x+3,5.5),(x+1,7.5),(x,7.5)]) for x in (4.5,7)],
 # round 2: made with the steps of next_icon, for apps that were not known before
 'invoice':   [S('A',[(0,0),(8,0),(8,10),(6,8),(4,10),(2,8),(0,10)]), K(2,2,5,1), S('B',[(3,4),(7,4),(7,3),(7.5,3),(10,5.5),(7.5,8),(7,8),(7,7),(3,7)])],
 'map':       [R('A',0,5,10,10), K(6,8,3,1), S('B',[(4,0),(6,0),(8,2),(8,5),(5,8),(2,5),(2,2)]), K(4.5,3,2,2)],
 'subtitles': [R('A',0,0,10,10), P([(4,1.5),(4.5,1.5),(6.5,3.5),(4.5,5.5),(4,5.5)]), R('B',0,6,10,10), K(2,8,4,1), K(7,8,2,1)],
}
NEW = ['invoice', 'map', 'subtitles']

# Colour: eight hues in a ring. Neighbours are kin, all others fight.
RING = [('red','#ff3b1d'),('orange','#ff8a00'),('yellow','#ffd60a'),('green','#00c853'),
        ('cyan','#25c9ff'),('blue','#2f62ff'),('violet','#a259ff'),('pink','#ff6fb5')]
STEPS = [3, 5, 4, 2, 6]          # the round decides how far the second colour stands from the first
def pair(n):                     # app number n, from 0: 40 pairs, no two the same
    g = n * 3 % 8
    return RING[g][0], RING[(g + STEPS[n // 8]) % 8][0]

f = lambda v: f'{v:g}'
def svg(name, parts, a, b):
    col = {'A': a, 'B': b, 'line': 'line'}
    d = lambda p, k, o: 'M' + 'L'.join(f'{f(x*8+o)} {f(y*8+o)}' for x, y in p) + 'z'
    slabs = ''.join(d(p[2], 8, 12) for p in parts if p[0] == 'S')
    o = [f'<path d="{slabs}" fill="var(--shadow)" stroke="var(--shadow)" stroke-width="8"/>']
    for p in parts:
        if p[0] == 'S': o.append(f'<path d="{d(p[2],8,4)}" fill="var(--{col[p[1]]})" stroke="var(--line)" stroke-width="8"/>')
        elif p[0] == 'P': o.append(f'<path d="{d(p[1],8,0)}" fill="var(--line)"/>')
        else: o.append('<rect x="%s" y="%s" width="%s" height="%s" fill="var(--%s)"/>' % (*[f(v*8) for v in p[2:]], col[p[1]]))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" stroke-miterlimit="1.5">' + ''.join(o) + '</svg>\n'

if __name__ == '__main__':
    ids = json.load(open(H.parent / 'icons.json')); order = [*ids['now'], *ids['later'], *NEW]
    if sys.argv[1:] == ['next']: sys.exit('next free pair: %s, then %s' % pair(len(order)))
    for n, i in enumerate(order): (H / 'icons' / f'{i}.svg').write_text(svg(i, ICONS[i], *pair(n)))
    s = json.load(open(H / 'text.json'))
    s['light'] = dict(ground='#efece3', ink='#0e0e0f', line='#0e0e0f', shadow='#7f7b72', **dict(RING))
    s['dark'] = dict(ground='#0e0e0f', ink='#efece3', line='#0e0e0f', shadow='#7f7b72', **dict(RING))
    (H / 'system.json').write_text(json.dumps(s, indent=1, ensure_ascii=False) + '\n')
