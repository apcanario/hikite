#!/usr/bin/env python3
"""python3 make.py: builds icons/*.svg and system.json. Needs shapely.

Plan oblique at 45 degrees. x runs down to the right, y down to the left, z up; all three at full length.
One cube is 8 of the 96 units: 2 px in a 24 px icon. A size is a whole number of cubes; a place may be on a half.
Only three faces are ever seen: top, left (+y), right (+x). A cut along the plan diagonal is seen edge-on, so it needs no fourth tone."""
import json,math,pathlib
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
H=pathlib.Path(__file__).resolve().parent;S=2;U=8/S

# ---- the parts ---------------------------------------------------------------
def slab(x,y,z,a,b,h=1):
    "a block with the corner x,y,z and the size a,b,h"
    r=lambda p,n:range(round(p*S),round((p+n)*S))
    assert min(a,b,h)>=1,'thinner than one cube'
    return {(i,j,k,s) for i in r(x,a) for j in r(y,b) for k in r(z,h) for s in 'RL'}
def sheet(x,y,z,a,b):return slab(x,y,z,a,b,1)            # lies
def wall(x,y,z,a,h):return slab(x,y,z,a,1,h)             # stands, shows its left face
def wallr(x,y,z,b,h):return slab(x,y,z,1,b,h)            # stands, shows its right face
def post(x,y,h,z=0,w=1):return slab(x,y,z,w,w,h)
def angle(x,y,z,a,b,h=1,at='top',w=1):
    "two arms that meet: an arrowhead that points to at"
    X={'top':x,'left':x,'right':x+a-w,'bottom':x+a-w}[at];Y={'top':y,'right':y,'left':y+b-w,'bottom':y+b-w}[at]
    return slab(X,y,z,w,b,h)|slab(x,Y,z,a,w,h)
def half(x,y,z,n,side,h=1):
    "a square block cut along the upright diagonal: a triangle that points right or left"
    k='R' if side=='right' else 'L';x0,y0=round(x*S),round(y*S)
    return {c for c in slab(x,y,z,n,n,h) if (c[0]-x0>c[1]-y0 if k=='R' else c[0]-x0<c[1]-y0) or (c[0]-x0==c[1]-y0 and c[3]==k)}
def corner(x,y,z,n,h=1):
    "what to take away for a sheet with its right corner cut; x,y is the back corner of the piece"
    return half(x,y,z,n,'right',h)

# ---- the drawing -------------------------------------------------------------
P=lambda x,y,z:((x-y)*U,(x+y-z)*U)
def faces(c):
    x,y,z,s=c
    tri=[(0,0),(1,0),(1,1)] if s=='R' else [(0,0),(0,1),(1,1)]
    yield 'top',(x,y,z+1,s),[P(x+i,y+j,z+1) for i,j in tri]
    if s=='R':yield 'right',(x+1,y,z,'L'),[P(x+1,y,z),P(x+1,y+1,z),P(x+1,y+1,z+1),P(x+1,y,z+1)]
    else:yield 'left',(x,y+1,z,'R'),[P(x,y+1,z),P(x+1,y+1,z),P(x+1,y+1,z+1),P(x,y+1,z+1)]
def tones(solid):
    seen=Polygon();out={'top':[],'left':[],'right':[]}
    for c in sorted(solid,key=lambda c:(-(c[0]+c[1]+c[2]),c)):          # from the front to the back
        new=[]
        for t,n,p in faces(c):
            if n in solid:continue
            v=Polygon(p).difference(seen)
            if v.area>.01:out[t].append(v);new.append(v)
        if new:seen=unary_union([seen,*new])
    return {t:unary_union(v) for t,v in out.items()}
def path(g,dx,dy):
    f=lambda v:f'{round(v,1):g}';o=''
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<.1:continue
        for r in [p.exterior,*p.interiors]:
            q=list(r.simplify(.01).coords)[:-1]
            if len(q)>2:   # simplify keeps the first point even if it lies on a line
                a,b,c=q[-1],q[0],q[1]
                if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<.05:q=q[1:]
            o+='M'+'L'.join(f'{f(x+dx)} {f(y+dy)}' for x,y in q)+'Z'
    return o
def draw(name,kind,solid):
    t=tones(solid);al=unary_union(list(t.values()));x0,y0,x1,y1=al.bounds
    assert max(x1-x0,y1-y0)<88.1,f'{name} is {x1-x0:g} x {y1-y0:g}: 88 at most'
    dx,dy=48-(x0+x1)/2,48-(y0+y1)/2;dx,dy=(4*math.floor(v/4+.5) for v in(dx,dy))
    # a lower tone goes .6 under its neighbour, so that no ground shows in the seam
    lay=[('right',['left','top']),('left',['top']),('top',[])];s=''
    for k,over in lay:
        g=t[k]
        if over and not g.is_empty:g=unary_union([g,g.buffer(.6,join_style=2).intersection(unary_union([t[o] for o in over]))]).buffer(0)
        if not g.is_empty:s+=f'<path fill="var(--{kind}-{k})" fill-rule="evenodd" d="{path(g,dx,dy)}"/>'
    (H/'icons').mkdir(exist_ok=True);(H/'icons'/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">{s}</svg>\n')

# ---- the colours -------------------------------------------------------------
def oklch(L,C,h):
    a,b=C*math.cos(math.radians(h)),C*math.sin(math.radians(h))
    l,m,s=(L+.3963377774*a+.2158037573*b)**3,(L-.1055613458*a-.0638541728*b)**3,(L-.0894841775*a-1.291485548*b)**3
    rgb=(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s)
    if min(rgb)<-.0005 or max(rgb)>1.0005:return oklch(L,C-.004,h)      # the strongest colour that a screen has
    return '#'+''.join(f'{round(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055)):02x}' for v in(min(1,max(0,c)) for c in rgb))
HUE=dict(play=45,papers=85,numbers=150,pictures=255,letters=350,places=202)     # files has no hue: it is concrete
def next_hue():
    "the middle of the widest gap on the wheel"
    h=sorted(HUE.values());g,a=max((((b-a)%360,a) for a,b in zip(h,h[1:]+h[:1])));return round(a+g/2)%360
LIGHT=dict(dark=(.74,.54,.34),light=(.71,.51,.31));GREY=dict(dark=(.93,.64,.40),light=(.60,.41,.23))
def colours(mode):
    o=dict(ground='#0e0e0f',ink='#efece3') if mode=='dark' else dict(ground='#efece3',ink='#0e0e0f')
    for i,t in enumerate(('top','left','right')):
        for k,h in HUE.items():o[f'{k}-{t}']=oklch(LIGHT[mode][i],(.19,.17,.12)[i],h)
        o[f'files-{t}']=oklch(GREY[mode][i],.008,90)
    return o

# ---- the icons ---------------------------------------------------------------
# one line each: the type, then the parts
I=dict(
 converter=('files',half(1,0,1,4,'right',2)|half(0,1,0,4,'left',2)),
 editor=('files',sheet(0,0,0,2,1)|sheet(0,2,0,2,4)|half(0,6,0,2,'right')),
 create=('files',(sheet(0,0,0,5,5)-sheet(2,0,0,3,3))|post(3,0,2,w=2)),
 text=('letters',sheet(0,0,0,5,1)|sheet(0,2,0,5,1)|sheet(0,4,0,3,1)),
 pdf=('papers',sheet(0,0,0,5,5)-angle(2,1,0,2,3,1,'bottom')),
 sheets=('numbers',sheet(0,0,0,5,5)-post(1,1,1)-post(1,3,1)-post(3,1,1)-post(3,3,1)),
 slides=('papers',wall(0,0,0,3,3)|wall(0,2,0,3,3)|wall(0,4,0,3,3)),
 pictures=('pictures',(sheet(0,0,0,5,5)-sheet(1,1,0,3,3))|sheet(2,3,0,2,1)|sheet(3,2,0,1,2)),
 vectors=('pictures',(sheet(0,2,0,3,3)|sheet(2,0,0,3,3))-post(2,2,1)),
 documents=('papers',(sheet(0,0,0,4,4)-corner(3,0,0,1))|(sheet(0,0,2,4,4)-corner(3,0,2,1))),
 data=('numbers',slab(0,0,0,2,1,4)|slab(0,2,0,2,1,2.5)|slab(0,4,0,2,1,1)),
 archives=('files',slab(0,0,0,4,4,3)-slab(1,1,1,2,2,2)),
 groove=('play',post(0,0,1,w=2)|post(3,0,2,w=2)|post(0,3,1,w=2)|post(3,3,1,w=2)),
 chords=('play',slab(0,0,0,1,3,3)|slab(2,0,0,1,3,1)|slab(4,0,0,1,3,2)),
 escape=('play',(sheet(0,0,0,5,5)-slab(1,1,0,3,3))|(slab(1,1,-1,3,3)-post(2,2,1,-1))),
 poster=('pictures',wall(0,0,0,5,5)-slab(1,0,2,3,1,2)),
 fonts=('letters',sheet(0,0,0,5,3)|sheet(0,4,0,5,1)),
 video=('play',half(0,0,0,5,'right')),
 photo=('pictures',angle(1,1,0,5,5,1,'top')|angle(0,0,0,5,5,1,'bottom')),
 draw=('pictures',sheet(0,3,0,1,4)|sheet(0,3,0,4,1)|sheet(3,0,0,1,4)|post(3,0,5)),
 sound=('play',sheet(0,1.5,0,1,2)|sheet(2,0,0,1,5)|sheet(4,1,0,1,3)|sheet(6,2,0,1,1)),
 film=('play',slab(0,0,0,6,4)-post(1,0,1)-post(3,0,1)-post(5,0,1)-post(1,3,1)-post(3,3,1)-post(5,3,1)),
 scan=('papers',slab(0,0,0,2,5,2)|sheet(2,1,0,3,3)),
 notes=('letters',sheet(0,0,0,5,5)-corner(3,0,0,2)-sheet(1,3,0,3,1)),
 book=('papers',slab(0,0,0,4,4,3)-slab(3,0,1,1,3,1)),
 colour=('pictures',sheet(0,0,0,4,2)|sheet(4,.5,0,2,1)|sheet(5,.5,0,1,3)|sheet(2,3,0,4,1)|sheet(2,3,0,1,4)),
 code=('numbers',post(0,0,1,w=2)|post(3,0,1,w=2)|post(0,3,1,w=2)|post(3,3,1)|post(4,4,1)),
 record=('play',sheet(0,0,0,3,3)|post(1,1,2,1)|slab(.5,.5,3,2,2,2)),
 compress=('files',post(0,3,6,w=2)|post(3,0,1,w=2)),
 translate=('letters',slab(0,0,0,3,2)|slab(0,0,0,1,2,3)|slab(0,3,0,3,2)|slab(0,3,0,1,2,3)),
 invoice=('papers',sheet(0,0,0,5,5)-sheet(1,1,0,3,1)-post(1,4,1)-post(3,4,1)),
 map=('places',(sheet(0,0,0,3,3)-post(1,1,1))|angle(1,1,0,4,4,1,'bottom')),
 subtitles=('play',wall(0,0,0,5,3)|sheet(1,2,0,3,1)),
)

for n,(k,s) in I.items():draw(n,k,s)
meta=json.loads((H/'system.json').read_text())
json.dump({**meta,'light':colours('light'),'dark':colours('dark')},open(H/'system.json','w'),indent=1)
print('the hue for the next new type:',next_hue())
