#!/usr/bin/env python3
"""python3 make.py: draws icons/*.svg. One icon = one mass + at most two cuts. The cuts are real holes, not paint."""
import pathlib
from math import cos,sin,radians
H=pathlib.Path(__file__).resolve().parent
f=lambda v:f'{round(v,1):g}'
# ---- the kit: every shape turns the same way round, so that shapes in a mass add up
def P(*xy):  # polygon: x,y,x,y ... (turned clockwise if it is not)
    p=list(zip(xy[::2],xy[1::2]))
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))<0:p.reverse()
    return 'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in p)+'Z'
def R(x,y,w,h,r=0):  # box
    if not r:return f'M{f(x)} {f(y)}h{f(w)}v{f(h)}h{f(-w)}z'
    a=lambda dx,dy:f'a{f(r)} {f(r)} 0 0 1 {f(dx)} {f(dy)}'
    return f'M{f(x+r)} {f(y)}h{f(w-2*r)}{a(r,r)}v{f(h-2*r)}{a(-r,r)}h{f(2*r-w)}{a(-r,-r)}v{f(2*r-h)}{a(r,-r)}z'
def C(x,y,r,ry=None):  # disc
    ry=ry or r;return f'M{f(x-r)} {f(y)}a{f(r)} {f(ry)} 0 0 1 {f(2*r)} 0a{f(r)} {f(ry)} 0 0 1 {f(-2*r)} 0z'
def B(x1,y1,x2,y2,w,w2=None):  # bar from point to point, w wide at the start, w2 at the end
    from math import hypot
    w2=w if w2 is None else w2;d=hypot(x2-x1,y2-y1);nx,ny=-(y2-y1)/d/2,(x2-x1)/d/2
    return P(x1+nx*w,y1+ny*w,x1-nx*w,y1-ny*w,x2-nx*w2,y2-ny*w2,x2+nx*w2,y2+ny*w2)
def T(cx,cy,deg,*xy):  # polygon turned round a point
    a=radians(deg);o=[]
    for x,y in zip(xy[::2],xy[1::2]):x-=cx;y-=cy;o+=[cx+x*cos(a)-y*sin(a),cy+x*sin(a)+y*cos(a)]
    return P(*o)
# ---- the objects: name -> (what it is, mass, cuts). A second shape inside a cut stays black.
I={}
def icon(id,what,mass,*cuts):
    assert len(cuts)<=2,f'{id}: more than two cuts';I[id]=what
    n=f'{H.name}-{id}';m=''.join(mass)
    c=f'<clipPath id="{n}"><path clip-rule="evenodd" d="M0 0H96V96H0Z{"".join(cuts)}"/></clipPath>' if cuts else ''
    (H/'icons'/f'{id}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">{c}<path{f""" clip-path="url(#{n})" """.rstrip() if cuts else ""} fill="var(--ink)" d="{m}"/></svg>\n')

icon('converter','toaster',[R(6,42,76,44,12),'M19 36V23C12 17 16 4 27 4H61C72 4 76 17 69 23V36Z',R(78,52,14,12),R(16,80,14,12),R(58,80,14,12)],R(62,54,7,22))
icon('editor','pencil',[P(25,4,71,4,71,52,48,92,25,52)],R(20,18,56,6),R(20,65,56,7))
icon('create','anvil',['M4 20H30V12H92V36H78C66 36 62 44 62 52C62 60 68 66 78 66V84H18V66C28 66 34 60 34 52C34 40 14 38 4 20Z'])
icon('text','typewriter',[R(28,4,40,30),R(10,28,76,14),R(4,30,88,10),P(16,40,80,40,92,92,4,92)],P(22,52,74,52,79,82,17,82)+''.join(R(x,y,8,8) for y,xs in((56,(26,38,50,62)),(70,(23,65))) for x in xs)+R(35,70,26,8))
icon('pdf','rubber stamp',['M48 4a18 18 0 0 1 18 18C66 34 58 38 58 52H84V77H92V92H4V77H12V52H38C38 38 30 34 30 22A18 18 0 0 1 48 4Z'],R(0,74,96,6))
icon('sheets','calculator',[R(12,4,72,88,4)],R(22,14,52,16),R(20,38,56,46)+''.join(R(25+17*c,43+13.5*r,12,9) for r in range(3) for c in range(3)))
icon('slides','screen on a tripod',[R(4,6,88,10),R(10,14,76,48),R(43,62,10,24),B(48,66,20,88.5,9),B(48,66,76,88.5,9)],C(48,38,15))
icon('pictures','camera',[R(4,26,88,56,5),P(30,28,37,14,59,14,66,28),R(12,20,14,8)],C(48,54,22)+C(48,54,12),R(74,34,10,8))
icon('vectors','set square',[P(4,4,92,92,4,92)],P(20,43,53,76,20,76))
icon('documents','ring binder with dividers',[R(6,4,78,88,3),R(80,14,12,18),R(80,39,12,18),R(80,64,12,18)],R(22,0,6,96),R(40,18,32,20))
icon('data','box of index cards',[R(4,43,88,45),R(12,26,72,20),R(18,14,28,14)],R(0,40,96,6),R(32,58,32,14))
icon('archives','suitcase',[R(4,28,88,56,5),R(30,12,36,8),R(30,12,8,18),R(58,12,8,18)],R(20,20,7,70),R(69,20,7,70))
icon('groove','drum',[R(9,40,78,46),R(4,36,88,12),R(4,80,88,12),B(20,8,60,38,7),B(76,8,36,38,7),C(20,8.5,4.5),C(76,8.5,4.5)],P(8,48,18,48,28.5,68,39,48,46.5,48,57,68,67.5,48,75,48,88,73,88,80,83.5,80,71.2,56.5,58.5,80,55,80,42.7,56.5,30,80,26.5,80,8,52))
icon('chords','grand piano',['M20 46L70 6C82 2 92 10 92 22L44 46Z',R(4,52,88,16),R(14,44,30,10),R(12,66,9,26),R(76,66,9,26),R(44,66,8,18),R(76,26,6,28)])
icon('escape','armchair',[R(18,6,60,60,16),R(4,36,24,46,9),R(68,36,24,46,9),R(20,56,56,26),R(12,78,12,12),R(72,78,12,12)],P(26,54,70,54,70,76,64,76,64,60,32,60,32,76,26,76))
icon('poster','advertising column',[R(18,22,60,66),R(10,20,76,9),R(10,82,76,10),R(44,4,8,8),'M18 21a30 14 0 0 1 60 0z'],R(29,36,38,40)+P(29,76,67,76,67,46)+C(40,47,6))
icon('fonts','broad nib',['M28 4H68V32C80 46 74 62 64 92H32C22 62 16 46 28 32Z'],R(0,20,96,6),'M45 58.4a9 9 0 1 1 6 0V96H45Z')
icon('video','television',[R(4,28,88,56,6),B(48,32,22,6,7),B(48,32,74,6,7),R(14,82,12,10),R(70,82,12,10)],R(13,37,54,38,4),C(79,45,5.5))
icon('photo','instant photo',[R(10,4,76,88)],'M20 14H76V52L62 36L46 56L36 46L20 60Z')
icon('draw','pair of compasses',[R(42,4,12,14),C(48,25,16),P(35,20,54,34,20,92,9,92),P(61,20,42,34,76,92,87,92)],C(48,25,6))
icon('sound','cassette',[R(4,18,88,60,4)],R(16,32,64,24,12)+C(29,44,6)+C(67,44,6),P(24,82,31,66,65,66,72,82))
icon('film','clapperboard',[R(4,44,88,48),T(7.5,40,-15,7.5,26,92,26,92,40,7.5,40)],T(7.5,40,-15,29.5,20,39.5,20,29.5,46,19.5,46),T(7.5,40,-15,61.5,20,71.5,20,61.5,46,51.5,46))
icon('scan','flatbed scanner, lid up',[R(4,64,76,28,3),P(4,52,72,5,81,18,24,58,24,70,4,70),R(36,50,56,7),R(85,50,7,26)],P(24,57,85,57,85,64,24,64),R(58,74,12,8))
icon('notes','drawing pin',[R(22,4,52,12),P(34,14,62,14,66,44,30,44),R(16,42,64,14),P(43,54,53,54,48,92)])
icon('book','open book',['M48 22C38 12 20 10 4 14V78C20 74 38 76 48 86C58 76 76 74 92 78V14C76 10 58 12 48 22Z'],R(45,10,6,66))
icon('colour','tin of paint',['M10 44a38 40 0 0 1 76 0z',R(8,38,80,10),R(13,42,70,50)],'M18 38a30 27 0 0 1 60 0z','M20 48H76V62A5 5 0 0 1 66 62V60A4 4 0 0 0 58 60V76A6 6 0 0 1 46 76V62A4 4 0 0 0 38 62V66A5 5 0 0 1 28 66V60H20Z')
icon('code','table card with a QR code',[R(8,4,80,78),R(4,80,88,12)],R(15,10,66,66)+R(21,16,18,18)+R(57,16,18,18)+R(21,52,18,18)+''.join(R(21+6*x,16+6*y,6,6) for x,y in((4,0),(4,2),(0,4),(2,4),(4,4),(6,4),(8,4),(4,6),(4,8),(6,6),(8,6),(7,7),(6,8),(8,8))))
icon('record','table microphone',[R(25,4,46,62,23),R(42,62,12,22),R(12,80,72,12)],R(20,24,34,6),R(20,37,34,6))
icon('compress','screw press',[R(20,4,56,9),R(43,4,10,30),R(8,24,80,60),R(4,78,88,14)],P(20,38,43,38,43,50,27,50,27,60,69,60,69,50,53,50,53,38,76,38,76,68,20,68))
icon('translate','globe on a stand',[C(42.5,38,34),'M66.5 4A42 42 0 0 1 46.5 80V84H69V92H22V84H38V72H46.5A34 34 0 0 0 66.5 4Z'],P(28.5,16,48.5,14,56.5,26,64.5,30,54.5,42,50.5,58,42.5,60,38.5,42,24.5,38,22.5,26))
icon('invoice','bill in its envelope',[R(4,40,88,50),R(16,6,64,60)],P(0,38,16,38,16,46,48,66,80,46,80,38,96,38,96,42.5,48,73,0,42.5),R(44,20,26,10))
icon('map','folded map',[P(4,16,32,6,64,16,92,6,92,80,64,90,32,80,4,90)],R(29,0,6,96),R(61,0,6,96))
icon('subtitles','monitor',[R(4,8,88,62,3),R(40,68,16,18),R(24,80,48,8)],R(16,40,64,7),R(28,53,40,7))
if __name__=='__main__':print(len(I),'icons')
