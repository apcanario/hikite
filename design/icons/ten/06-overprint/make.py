#!/usr/bin/env python3
"""python3 make.py: writes icons/*.svg from the sentences below. A new app is one new line in ICONS."""
import json,pathlib
D=pathlib.Path(__file__).resolve().parent
L,M,S=72,48,24                      # the three sizes; every place is a multiple of 6

# --- the shapes. x,y = top left corner of the box; s = size of the WHOLE shape
def sq(x,y,s):  return f'M{x} {y}h{s}v{s}h{-s}z'
def wide(x,y,s):return f'M{x} {y}h{s}v{s//2}h{-s}z'          # half a square, lying
def tall(x,y,s):return f'M{x} {y}h{s//2}v{s}h{-s//2}z'       # half a square, standing
def cell(x,y,s):return f'M{x} {y}h{s//2}v{s//2}h{-s//2}z'  # a quarter of a square
def ci(x,y,s):  r=s//2;return f'M{x} {y+r}a{r} {r} 0 0 1 {s} 0a{r} {r} 0 0 1 {-s} 0z'
def dome(x,y,s):r=s//2;return f'M{x} {y+r}a{r} {r} 0 0 1 {s} 0z'
def bowl(x,y,s):r=s//2;return f'M{x} {y}a{r} {r} 0 0 0 {s} 0z'
def left(x,y,s):r=s//2;return f'M{x+r} {y}a{r} {r} 0 0 0 0 {s}z'
def right(x,y,s):r=s//2;return f'M{x} {y}a{r} {r} 0 0 1 0 {s}z'
def fan(x,y,s,c):                                             # a quarter of a circle, drawn in the whole box, radius = s; c = the corner where its centre is
    r=s;a,b=x+r,y+r
    return {'bl':f'M{x} {b}V{y}A{r} {r} 0 0 1 {a} {b}z','tr':f'M{a} {y}V{b}A{r} {r} 0 0 1 {x} {y}z',
            'tl':f'M{x} {y}H{a}A{r} {r} 0 0 1 {x} {b}z','br':f'M{a} {b}H{x}A{r} {r} 0 0 1 {a} {y}z'}[c]
def up(x,y,s):  return f'M{x} {y+s}l{s//2} {-s}l{s//2} {s}z'
def down(x,y,s):return f'M{x} {y}h{s}l{-s//2} {s}z'
def play(x,y,s):return f'M{x} {y}l{s} {s//2}l{-s} {s//2}z'
def back(x,y,s):return f'M{x+s} {y}v{s}l{-s} {-s//2}z'
def upl(x,y,s): return f'M{x} {y+s}h{s//2}v{-s}z'            # half a triangle, left
def upr(x,y,s): return f'M{x} {y}v{s}h{s//2}z'               # half a triangle, right

# --- the check: only the three sizes, only the grid of 6, nothing outside 6..90
def checked(f,w,h):
    def g(x,y,s,*k):
        assert s in(L,M,S) and x%6==y%6==0 and min(x,y)>=6 and max(x+s*w,y+s*h)<=90,(f.__name__,x,y,s)
        return f(x,y,s,*k)
    return g
for names,w,h in(('sq ci fan up down play back',1,1),('wide dome bowl',1,.5),('tall left right upl upr',.5,1),('cell',.5,.5)):
    for n in names.split():globals()[n]=checked(globals()[n],w,h)
PURPOSES='make change turn watch'.split()
PLACES='into turned join enter part slip fit shrink repeat together'.split()

# --- the sentences: purpose, place, shapes (the noun first)
ICONS={
'converter':('turn','into',[sq(12,12,M),ci(36,36,M)]),
'editor':('change','part',[sq(18,6,L),cell(6,54,L)]),
'create':('make','together',[sq(12,36,M),ci(36,36,M),up(24,12,M)]),
'text':('change','shrink',[sq(12,12,L),wide(24,24,M),wide(24,60,S)]),
'pdf':('change','enter',[sq(12,6,L),bowl(36,66,M)]),
'sheets':('change','part',[sq(12,12,L),cell(12,12,L),cell(48,48,L)]),
'slides':('watch','enter',[wide(12,12,L),dome(12,36,L)]),
'pictures':('turn','into',[up(6,18,M),up(18,18,L)]),
'vectors':('turn','part',[up(12,12,L),sq(36,6,S),sq(66,66,S)]),
'documents':('turn','into',[sq(6,6,L),sq(18,18,L)]),
'data':('turn','turned',[tall(48,12,L),wide(12,48,L)]),
'archives':('turn','enter',[wide(12,48,L),sq(24,12,M)]),
'groove':('make','repeat',[ci(6,24,M),ci(24,24,M),ci(42,24,M)]),
'chords':('watch','together',[ci(24,6,M),ci(6,36,M),ci(42,36,M)]),
'escape':('watch','enter',[ci(12,6,L),wide(12,48,L)]),
'poster':('make','fit',[sq(12,12,L),ci(12,12,M),up(12,12,L)]),
'fonts':('make','fit',[sq(12,12,L),fan(12,12,L,'bl')]),
'video':('watch','into',[ci(6,24,M),play(18,12,L)]),
'photo':('change','part',[up(6,6,L),sq(42,42,M)]),
'draw':('make','fit',[up(12,12,L),ci(12,12,L)]),
'sound':('change','slip',[left(18,6,L),right(42,18,L)]),
'film':('change','join',[play(6,12,L),back(18,12,L)]),
'scan':('turn','part',[sq(18,18,L),fan(6,6,L,'tl')]),
'notes':('make','part',[sq(6,18,L),down(42,6,M)]),
'book':('change','slip',[tall(18,6,L),tall(42,18,L)]),
'colour':('watch','join',[ci(6,24,M),ci(42,24,M)]),
'code':('make','repeat',[sq(6,6,M),sq(24,24,M),sq(42,42,M)]),
'record':('watch','enter',[tall(48,12,L),ci(12,24,M)]),
'compress':('turn','shrink',[sq(12,12,L),sq(12,36,M),sq(12,60,S)]),
'translate':('turn','turned',[fan(6,12,L,'bl'),fan(18,12,L,'tr')]),
'invoice':('make','enter',[sq(6,12,L),play(42,24,M)]),
'map':('make','turned',[up(6,24,M),down(24,24,M),up(42,24,M)]),
'subtitles':('change','enter',[play(12,6,L),wide(12,54,L)]),
}
def draw(n,purpose,place,p):
    i=f'{D.name}-{n}';f=lambda d,c,k='':f'<path d="{d}" fill="var(--{c})"{k}/>'
    clip=lambda k,d,by='':f'<clipPath id="{i}-{k}"><path d="{d}"{by}/></clipPath>'
    use=lambda k:f' clip-path="url(#{i}-{k})"'
    defs=clip('a',p[0]);o=f(p[0],'base')+''.join(f(d,purpose) for d in p[1:])+f(p[1],'over-'+purpose,use('a'))
    if len(p)==3:                                             # two inks: the overlap colour. three inks: the ground again
        defs+=clip('b',p[1])+clip('c',p[1],use('a'))
        o+=f(p[2],'over-'+purpose,use('a'))+f(p[2],'over-'+purpose,use('b'))+f(p[2],'ground',use('c'))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs>{defs}</defs>{o}</svg>\n'
if __name__=='__main__':
    (D/'icons').mkdir(exist_ok=True)
    for n,(a,b,p) in ICONS.items():
        assert a in PURPOSES and b in PLACES and len(p) in(2,3),n
        (D/'icons'/f'{n}.svg').write_text(draw(n,a,b,p))
