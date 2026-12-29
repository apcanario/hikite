import sys,json,pathlib
sys.path.insert(0,'/tmp/claude-0/s/372766312257/scratchpad');import w4;from w4 import W,R,O
q='M2 10.500a8.500 8.500 0 0 1 8.500-8.500v8.500zM13.500 2a8.500 8.500 0 0 1 8.500 8.500h-8.500zM22 13.500a8.500 8.500 0 0 1-8.500 8.500v-8.500zM10.500 22a8.500 8.500 0 0 1-8.500-8.500h8.500z'
N=[[(O(12,12,9.5)+'M12 7.500v9M7.500 12h9',''),('M12 3v18M3 12h18','')],[('M12 2v5M12 17v5M2 12h5M17 12h5',O(12,12,3)),(R(3.5,3.5,17,17)+'M12 8v8M8 12h8','')],[('','M6 7h5v5h5v5h-5v5H6v-5H1v-5h5z'+O(18.5,5.5,3.7)),('','M8.800 2h6.400v6.800H22v6.400h-6.800V22H8.800v-6.800H2V8.800h6.800z')],[('',q),('M9 2v7H2M15 2v7h7M9 22v-7H2M15 22v-7h7','')]]
K=['1a','1b','2a','2b','3a','3b','4a','4b'];D={}
for i,(name,sw,rules) in enumerate(W):
    for k,(rule,ic) in enumerate(rules.items()):
        m={n:list(v) for n,v in ic.items()};m['create']=list(N[i][k]);D[K[2*i+k]]=dict(name=name,rule=rule,w=sw,icons=m)
SEC=dict(converter='c',pictures='c',editor='e',pdf='e',create='m',groove='m',escape='m')
def svg(v,n):
    l,f=D[v]['icons'][n];return f'<svg class="i {SEC[n]}" viewBox="0 0 24 24" aria-hidden="true">'+(f'<path class="f" d="{f}"/>' if f else '')+(f'<path class="l" stroke-width="{D[v]["w"]}" d="{l}"/>' if l else '')+'</svg>'
GO='<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>'
row=lambda v,n,t:f'<div class="row">{svg(v,n) if n else ""}<span>{t}</span>{GO}</div>'
def phone(v): return f'''<div class="ph"><header><b>hikiteOS</b><span>What do you need?</span></header><div class="doors"><div class="open"><div>{svg(v,"converter")}<h2>converter</h2><p>Any file into another one.</p></div><div>{row(v,"pictures","pictures")}{row(v,"","Word to PDF")}{row(v,"","All formats")}</div></div><div class="st">{svg(v,"editor")}<i></i><h2>editor</h2></div><div class="st">{svg(v,"create")}<i></i><h2>create</h2></div></div>{row(v,"pdf","Rental agreement.pdf")}{row(v,"groove","deep house")}{row(v,"escape","Slow evening")}<div class="act">Open a file<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></div></div>'''
def desk(v): return f'''<div class="dk"><header><b>hikiteOS</b><span>What do you need?</span></header><div class="g"><div><div>{svg(v,"converter")}<h2>converter</h2><p>Any file into another one.</p></div><div>{row(v,"pictures","pictures")}{row(v,"","All formats")}</div></div><div><div>{svg(v,"editor")}<h2>editor</h2><p>Change what is in the file.</p></div><div>{row(v,"pdf","pdf")}{row(v,"","All editors")}</div></div><div><div>{svg(v,"create")}<h2>create</h2><p>Make something new.</p></div><div>{row(v,"groove","groove")}{row(v,"escape","escape")}{row(v,"","All of create")}</div></div></div></div>'''
CSS='''@font-face{font-family:"DM Sans";font-weight:100 1000;src:url(dm-sans.woff2)}
.L{--bg:#fff;--field:#f6f6f4;--ink:#161614;--soft:#55534c;--rule:#a3a19a;--c:#ff6a5c;--e:#18aed6;--m:#ffa41c}.D{--bg:#0e0e0f;--field:#151516;--ink:#f4f3ef;--soft:#b5b3ac;--rule:#55534f;--c:#ff8474;--e:#4fcbea;--m:#ffc04d}
*{box-sizing:border-box;margin:0;min-width:0}body{font:16px/1.4 "DM Sans",system-ui,sans-serif}
.i{display:block;fill:none;flex:none}.i.c{--k:var(--c)}.i.e{--k:var(--e)}.i.m{--k:var(--m)}.i .f{fill:var(--k)}.i .l{stroke:var(--k)}
.ph,.dk{background:var(--bg);color:var(--ink);border:1px solid var(--rule)}.ph{width:100%;max-width:390px}header{display:flex;border-bottom:1px solid var(--rule)}header b{font-weight:500;font-size:20px;line-height:55px;padding:0 16px;border-right:1px solid var(--rule)}header span{line-height:55px;padding:0 16px;color:var(--soft)}
h2{font-weight:300;font-size:44px;line-height:1;letter-spacing:-.045em}.ph p,.dk p{color:var(--soft)}
.doors{display:grid;grid-template-columns:1fr 60px 60px;height:400px;border-bottom:1px solid var(--rule)}.open{display:flex;flex-direction:column;justify-content:space-between}.open>div:first-child{padding:18px 16px}.open .i{width:48px}.open>div:first-child .i{margin-bottom:18px}.open .row .i{width:24px}.open p{margin-top:12px}
.st{border-left:1px solid var(--rule);background:var(--field);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:18px 0 14px}.st .i{width:28px}.st h2{writing-mode:vertical-rl;rotate:180deg;font-size:34px}.st i{width:16px;height:64px;border:1px solid var(--rule)}
.row{display:flex;align-items:center;gap:12px;min-height:50px;padding:0 16px;background:var(--field);border-top:1px solid var(--rule)}.doors+.row{border-top:0}.row span{flex:1}.row .i{width:24px}.go{width:20px;fill:none;stroke:var(--soft);stroke-width:1.5}
.act{display:flex;justify-content:space-between;align-items:center;min-height:76px;padding:0 18px 0 16px;background:var(--c);color:#161614;font-size:28px;letter-spacing:-.02em}.act svg{width:30px;fill:none;stroke:#161614;stroke-width:1.5}
.dk .g{display:grid;grid-template-columns:repeat(3,1fr);height:480px}.dk .g>div{display:flex;flex-direction:column;justify-content:space-between}.dk .g>div+div{border-left:1px solid var(--rule)}.dk .g>div>div:first-child{padding:24px}.dk h2{font-size:60px}.dk .g>div>div:first-child .i{width:72px;margin-bottom:26px}.dk p{margin-top:12px}.dk .row{padding:0 24px;min-height:56px}
'''
if __name__=='__main__':
    P=pathlib.Path('/tmp/claude-0/s/372766312257/scratchpad/page5')
    for m in 'DL':
        (P/f'sheet{m}.html').write_text('<!doctype html><meta charset="utf-8"><style>'+CSS+'body{background:#77767a;padding:30px;width:1740px}.a{display:grid;grid-template-columns:repeat(4,390px);gap:36px}.a>div>b{display:block;color:#fff;font-weight:400;font-size:21px;margin-bottom:10px}</style><div class="a '+m+'">'+''.join(f'<div><b>{v}. {D[v]["name"]}</b>{phone(v)}</div>' for v in K)+'</div>')
    body=''.join(f'<section id="s{v}" hidden><h1>{v}. {D[v]["name"]}</h1><p class="sub">{D[v]["rule"][0].upper()+D[v]["rule"][1:]}</p><div class="two">{phone(v)}{desk(v)}</div></section>' for v in K)
    (P/'index.html').write_text('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>hikite icons in the home screen</title>
<meta name="claude:search" content="Eight icon sets for a family of file tools, each shown in the home screen on phone and desktop, on white and on dark: station signs, synth panels, posters, modernist logos. Coral, aqua and yellow-orange for the three sections. One presses a number to change the set.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+CSS+'''body{background:var(--bg);color:var(--ink);min-height:100vh}[hidden]{display:none!important}nav{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(8,1fr) 1.5fr;background:var(--bg);border-bottom:1px solid var(--rule)}nav button{font:inherit;color:var(--soft);background:none;border:0;border-right:1px solid var(--rule);min-height:48px;padding:0;cursor:pointer}nav button[aria-pressed=true]{color:var(--ink);box-shadow:inset 0 -3px var(--ink)}nav button:last-child{border:0;background:var(--field);color:var(--ink)}nav button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
h1{font-weight:300;font-size:30px;letter-spacing:-.03em;padding:18px 16px 0}.sub{padding:0 16px 16px;color:var(--soft)}.two{display:grid;gap:32px;justify-items:center;padding-bottom:40px}.dk{width:100%;display:none}@media(min-width:900px){.two{grid-template-columns:390px 1fr;padding:0 32px 40px;align-items:start}.dk{display:block}h1,.sub{padding-left:32px}}</style></head><body class="D">
<nav aria-label="Icon sets">'''+''.join(f'<button type="button" data-v="{v}">{v}</button>' for v in K)+'''<button type="button" id="m">White</button></nav>'''+body+'''
<script>{const b=[...document.querySelectorAll('[data-v]')],show=v=>{for(const x of b){x.setAttribute('aria-pressed',x.dataset.v===v);document.getElementById('s'+x.dataset.v).hidden=x.dataset.v!==v}};
const from=()=>{const h=location.hash.slice(1);show(b.some(x=>x.dataset.v===h)?h:'1a')};for(const x of b)x.onclick=()=>{location.hash=x.dataset.v;show(x.dataset.v)};addEventListener('hashchange',from);from();
const m=document.getElementById('m');m.onclick=()=>{const d=document.body.classList.toggle('L');document.body.classList.toggle('D',!d);m.textContent=d?'Dark':'White'};}</script></body></html>''')
