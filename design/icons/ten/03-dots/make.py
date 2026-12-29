#!/usr/bin/env python3
"""python3 make.py: every icon is a table of 49 numbers. 0 nothing, 1 trace, 2 body, 3 touches its neighbour.
Writes icons/*.svg and system.json. Icon 31 is one more entry in T."""
import json,pathlib
H=pathlib.Path(__file__).resolve().parent
PITCH=13.6;R=[0,2.7,4.7,6.8]          # 7 x 13.6 = 95.2, so .4 of air at each edge
T={
'converter':'0003000 0003300 1122330 1122333 1122330 0003300 0003000',
'editor':'0002320 1113331 0002320 0000000 0232000 1333111 0232000',
'create':'0003000 0103010 0023200 3333333 0023200 0103010 0003000',
'text':'3333333 0000000 3333332 0000000 3333211 0000000 3321100',
'pdf':'1111000 1111103 1111133 3111330 3313310 1333110 1131110',
'sheets':'3333333 3111111 3111111 3111111 3111111 3111111 3111113',
'slides':'3333333 0222220 0223220 0222220 3333333 0003000 0200020',
'pictures':'0000232 0000333 0020232 0232000 2333021 3333232 3333333',
'vectors':'3111133 1002233 1022000 1220000 1200000 3300000 3300000',
'documents':'0011111 0222221 3333021 3333321 3333321 3333320 3333300',
'data':'1111113 1111113 1111313 1111313 1131313 1131313 3131313',
'archives':'3333333 3333333 0000000 0333330 0311130 0333330 0333330',
'groove':'0233320 2333232 3321323 3310133 3231233 2323332 0233320',
'chords':'0033333 0033333 0030003 0030003 0030003 2330233 2320232',
'escape':'0011100 0122210 1233321 1233321 1233321 0122210 0011100',
'poster':'0333330 0000000 0111120 0111230 0112330 0123330 0233330',
'fonts':'2320232 3330333 3330333 0230023 0020002 0210021 1000100',
'video':'0032000 0033320 0033333 0033320 0032000 0000000 1231321',
'photo':'0300000 3333330 0311130 0311130 0311130 0333333 0000030',
'draw':'0220000 2002000 2003003 2003003 2003003 1003003 1000330',
'sound':'0020000 0030200 2030302 3131313 2030302 0030200 0020000',
'film':'3131313 3333333 3113113 3113113 3113113 3333333 3131313',
'scan':'3300033 3000003 0011100 3333333 0011100 3000003 3300033',
'notes':'0000030 0000333 0003333 0033330 0333300 0233000 1200111',
'book':'0000000 2330332 3321233 3321233 3321233 3332333 0003000',
'colour':'0330220 3330222 3330222 0000000 2220111 2220111 0220110',
'code':'3330333 3130313 3330333 0000100 3330201 3130020 3330203',
'record':'0033300 0033300 2033302 2033302 0200020 0022200 0003000',
'compress':'2030000 0330000 3330000 0000000 0000333 0000330 0000302',
'translate':'3333300 3333300 3333300 0300000 0022222 0022222 0000020',
'invoice':'0333330 0311330 0333330 0333330 0331130 0333330 0303030',
'map':'0000333 0000313 0000333 0000030 0000020 0220200 3002000',
'subtitles':'2222222 2222222 2222222 2222222 2222222 0000000 0333330',
}
# twelve hues; the place in this list is the remainder. The order was set once, so that list neighbours stand apart.
HUES=[('orange','#c24a00','#ff7a1f'),('pink','#c71d6f','#ff5c9e'),('red','#cf2a22','#ff5548'),('yellow','#7d6a00','#f5dc2a'),
('teal','#007a63','#1fd6b0'),('amber','#9c5c00','#ffae1a'),('violet','#9a2fb5','#d773f5'),('cyan','#007794','#2cc8f0'),
('blue','#0a5fd0','#4d9bff'),('lime','#517a00','#b4e330'),('indigo','#5a45d6','#978aff'),('green','#1a7f37','#45d860')]
def colour(name):                    # a=2, b=3 ... z=27; add up; the remainder by 12
    return HUES[sum(ord(c)-95 for c in name if 'a'<=c<='z')%12][0]
def svg(name):
    rows=T[name].split();assert len(rows)==7 and all(len(r)==7 and set(r)<=set('0123') for r in rows),name
    cols=[''.join(c) for c in zip(*rows)];edge=lambda l:set(l[0])!={'0'} and set(l[6])!={'0'}
    assert (edge(rows) or edge(cols)) and len(set(T[name])-set(' 0'))>1,f'{name}: two opposite edges, two sizes'
    n=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')
    dots=''.join(f'<circle cx="{n(48+(x-3)*PITCH)}" cy="{n(48+(y-3)*PITCH)}" r="{n(R[int(c)])}"/>' for y,r in enumerate(rows) for x,c in enumerate(r) if c!='0')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="var(--{colour(name)})">{dots}</g></svg>\n'
SYSTEM=dict(name='Forty-nine',
idea='Every icon is a table of 49 numbers: a fixed 7 by 7 matrix of circles where only the size of each dot changes, in four steps.',
colour_logic='Nobody chooses: count a as 2, b as 3 up to z as 27, add the letters of the id, and the remainder by 12 is the place in a fixed list of twelve hues.',
rules=['49 places, 7 by 7, 13.6 units apart; no dot is ever moved.',
'Four sizes only: 0 nothing, 1 trace (radius 2.7), 2 body (4.7), 3 full (6.8, touches its neighbour).',
'Size 3 is the thing itself; 1 is what lies behind it, empty or finished; 2 tapers a form or gives a second tone.',
'The form reaches at least two opposite edges of the matrix.',
'At least two sizes in each icon: an icon of 3s alone is pixel art and is refused.',
'One hue in an icon, and it comes from colour(id), never from a person.',
'No letters. No picture of a frame around the form.'],
next_icon=['Name the one thing a stranger knows from this app; a tool or an object, not an idea.',
'Write 7 rows of 7 digits. First only 3s, until the outline is clear.',
'Turn 3 to 2 where the form tapers, turns away or fades. Put 1s where there is paper, a track or a space.',
'Add the row to T in make.py and run it. The colour comes from the id.',
'Run python3 ../sheet.py . and look at 24 px. If a 1 carries the meaning, make it a 2 or take it out.',
'If it looks like another icon, change what is shown, not a dot or two.'],
score=dict(stranger=3,small=3,family=5,next=4),
test='Map worked at the first table and subtitles at the second; invoice failed in part: as a receipt with a torn edge it is clear large, but at 24 px it can read as a calculator, and nothing in it says send.',
light=dict(ground='#efece3',ink='#161614',**{k:l for k,l,d in HUES}),dark=dict(ground='#0e0e0f',ink='#ece8de',**{k:d for k,l,d in HUES}))
if __name__=='__main__':
    (H/'icons').mkdir(exist_ok=True)
    for k in T:(H/'icons'/f'{k}.svg').write_text(svg(k))
    (H/'system.json').write_text(json.dumps(SYSTEM,indent=1,ensure_ascii=False)+'\n')
    print(*(f'{k} {colour(k)}' for k in T),sep=', ')
