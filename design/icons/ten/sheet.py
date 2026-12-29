#!/usr/bin/env python3
"""python3 sheet.py <folder>: checks a system and draws <folder>/sheet.png. Exit 1 when a rule fails. Do not change this file."""
import json,pathlib,re,subprocess,sys,tempfile
H=pathlib.Path(__file__).resolve().parent;D=pathlib.Path(sys.argv[1]).resolve();L=json.load(open(H/'icons.json'));N=[*L['now'],*L['later']];bad=[]
sysj=json.load(open(D/'system.json'))
for k in('name','idea','colour_logic','rules','next_icon','light','dark'):
    if k not in sysj:bad.append(f'system.json has no {k}')
if set(sysj.get('light',{}))!=set(sysj.get('dark',{})):bad.append('light and dark do not name the same colours')
for k in('ground','ink'):
    if k not in sysj.get('light',{}):bad.append(f'no colour {k}')
svg={};extra=[p.stem for p in sorted((D/'icons').glob('*.svg')) if p.stem not in N]
for n in N+extra:
    p=D/'icons'/f'{n}.svg'
    if not p.exists():bad.append(f'{n}: missing');continue
    s=p.read_text();svg[n]=s
    if 'viewBox="0 0 96 96"' not in s:bad.append(f'{n}: viewBox is not 0 0 96 96')
    if re.search(r'<(text|image|style|script|foreignObject|animate)',s):bad.append(f'{n}: text, image, style, script or animation')
    if re.search(r'(?:fill|stroke|stop-color)="(?!none|var\(--|url\(#|currentColor)',s):bad.append(f'{n}: a colour that is not var(--name)')
    for v in set(re.findall(r'var\(--([\w-]+)',s)):
        if v not in sysj.get('light',{}):bad.append(f'{n}: colour --{v} is not in system.json')
    for i in re.findall(r' id="([^"]+)"',s):
        if not i.startswith(f'{D.name}-{n}'):bad.append(f'{n}: id "{i}" must begin with {D.name}-{n}')
    if len(s)>9000:bad.append(f'{n}: {len(s)} bytes, 9000 at most')
def var(m):return ';'.join(f'--{k}:{v}' for k,v in sysj[m].items())
cell=lambda n:f'<figure><div class="b">{svg[n]}</div><div class="r"><span style="width:32px">{svg[n]}</span><span style="width:24px">{svg[n]}</span><span style="width:16px">{svg[n]}</span></div><figcaption>{n}</figcaption></figure>'
def half(m):
    row=lambda n:f'<li><span>{svg[n]}</span>{n}</li>' if n in svg else ''
    return f'<section style="{var(m)}"><div class="g">'+''.join(cell(n) for n in N+extra if n in svg)+'</div><aside><ul>'+''.join(map(row,['groove','pdf','pictures','sheets','video','archives','notes']))+'</ul><div class="four">'+''.join(f'<div><span>{svg[n]}</span>{n}</div>' for n in['converter','editor','create','escape'] if n in svg)+'</div></aside></section>'
html='''<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{font:14px/1.3 "DM Sans",Inter,system-ui,sans-serif;width:1500px}section{display:grid;grid-template-columns:1fr 330px;background:var(--ground);color:var(--ink)}.g{display:grid;grid-template-columns:repeat(8,1fr)}figure{padding:16px 14px 10px}svg{display:block;width:100%;height:auto;overflow:hidden}.b{width:84px}.r{display:flex;align-items:end;gap:10px;margin:12px 0 8px}aside{padding:20px;border-left:1px solid var(--ink)}ul{list-style:none;padding:0}li{display:flex;align-items:center;gap:14px;height:46px;font-size:17px;border-bottom:1px solid var(--ink)}li span{width:24px}.four{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:26px;font-size:20px}.four span{display:block;width:120px;margin-bottom:8px}</style>'''+half('dark')+half('light')
js='''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:800},deviceScaleFactor:1.5});await p.goto('file://'+process.argv[2]);await p.screenshot({path:process.argv[3],fullPage:true});
const a=JSON.parse(require('fs').readFileSync(process.argv[4]));const r=await p.evaluate(async({svg,ink})=>{const o={};for(const [n,s] of Object.entries(svg)){const d=document.createElement('div');d.innerHTML=s;const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');const t=s.replace(/var\\(--([\\w-]+)[^)]*\\)/g,(m,k)=>ink[k]);const i=new Image();await new Promise((y,z)=>{i.onload=y;i.onerror=z;i.src='data:image/svg+xml,'+encodeURIComponent(t.includes('xmlns=')?t:t.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))});x.fillStyle=ink.ground;x.fillRect(0,0,24,24);x.drawImage(i,0,0,24,24);const q=x.getImageData(0,0,24,24).data;o[n]=[];for(let k=0;k<q.length;k+=4)o[n].push(.3*q[k]+.59*q[k+1]+.11*q[k+2])}return o},a);console.log(JSON.stringify(r));await b.close()})()'''
if svg and 'dark' in sysj:
    T=pathlib.Path(tempfile.mkdtemp());(T/'a.html').write_text(html);(T/'s.js').write_text(js);(T/'d.json').write_text(json.dumps(dict(svg=svg,ink=sysj['dark'])))
    r=subprocess.run(['node',T/'s.js',T/'a.html',D/'sheet.png',T/'d.json'],capture_output=True,text=True,timeout=90)
    if r.returncode:bad.append('drawing: '+r.stderr[:300])
    else:
        P=json.loads(r.stdout);K=list(P);near=[]
        for i,a in enumerate(K):
            base=P[a][0]
            if max(P[a])-min(P[a])<40:bad.append(f'{a}: nearly invisible in dark')
            for b in K[i+1:]:
                d=sum(abs(x-y) for x,y in zip(P[a],P[b]))/576
                near.append((d,a,b))
        near.sort();print('the most alike at 24 px in grey (0 = the same):',', '.join(f'{a}/{b} {d:.0f}' for d,a,b in near[:6]))
        for d,a,b in near:
            if d<6:bad.append(f'{a} and {b} are nearly the same at 24 px')
print('\n'.join('FAIL '+b for b in bad) or 'OK');sys.exit(bool(bad))
