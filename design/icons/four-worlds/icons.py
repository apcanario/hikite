R=lambda x,y,w,h:f'M{x} {y}h{w}v{h}h-{w}z'
O=lambda x,y,r:f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 -{2*r} 0z'
COL=dict(converter=0,pictures=0,editor=1,pdf=1,groove=2,escape=2)
PAL={'#ffffff':('#ff6a5c','#18aed6','#ffa41c'),'#0e0e0f':('#ff8474','#4fcbea','#ffc04d')}
# world: name, line, {rule: {icon: (lines, filled)}}
W=[
('Station signs',2.1,{
 'round against straight':dict(
  converter=(R(3,11.5,9.5,9.5)+O(16.5,7.5,4.5),''),pictures=(O(6.5,7,3.2)+'M2.500 20.500L14 8.500L21.500 20.500z',''),
  editor=('M14.500 3.500l6 6L9 21H3v-6z',O(19,19,2.4)),pdf=('M11 21.500H4v-19h15V10'+O(17,17.5,4),''),
  groove=(R(4,2.5,16,19)+O(12,14,4.3),''),escape=(O(12,9.5,6.5)+'M2 20.500h20','')),
 'what the thing needs':dict(
  converter=('M3 8.500h18L15 2.500M21 15.500H3L9 21.500',''),pictures=(R(2.5,4,19,16)+'M2.500 17l6-6 5 5 3-3 5 5',O(16,8.5,1.7)),
  editor=('M14.500 3.500l6 6L9 21H3v-6zM11 7l6 6',''),pdf=(R(4,2.5,16,19)+'M8 17.500h8M7.500 12.800c1.500-1 4-6.300 2.900-6.300s-1.400 6 .400 6 1.500-2.500 2.700-2.500.800 2.500 3 2.300',''),
  groove=(R(3,9.5,18,11.5)+'M3 20.500l4.500-10.500 4.500 10.500 4.500-10.500 4.500 10.500M4 2.500l6 4.500M20 2.500l-6 4.500',''),escape=('M3.500 13v-1a8.500 8.500 0 0 1 17 0v1'+R(3.5,13,4,7.5)+R(16.5,13,4,7.5),''))}),
('Braun and synth panels',1.8,{
 'round against straight':dict(
  converter=('M2 16V8h4.500v8H11c1.800-11 4-11 5.500-4s3.700 7 5.500-4',''),pictures=('M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5'+O(12,12,4),''),
  editor=(O(12,13,7)+'M12 13L7.800 8.800M2.500 20l2-2M21.500 20l-2-2M12 1v2.500',''),pdf=(R(5,2.5,14,19),O(12,15.5,2.6)),
  groove=(R(10,10,4,4)+R(18,10,4,4),O(4,12,2.9)),escape=('M2 10c3.300-9 6.700-9 10 0s6.700 9 10 0M2 21h20','')),
 'what the thing needs':dict(
  converter=('M2 12h5M17 12h5'+R(7,6,10,12),R(12,6,5,12)),pictures=(O(12,12,9),'M12 3a9 9 0 0 1 0 18z'),
  editor=('M5 3v18M12 3v18M19 3v18',R(2.4,13,5.2,3.6)+R(9.4,5.5,5.2,3.6)+R(16.4,10,5.2,3.6)),pdf=(R(4.5,2.5,15,19)+'M8.300 12.300l2.700 2.700 4.700-5.700',''),
  groove=('M3 21v-5M7.500 21V9M12 21v-8M16.500 21V3M21 21v-9',''),escape=('M20 14.500A8.700 8.700 0 1 1 9.800 3.800a7 7 0 0 0 10.200 10.700z',''))}),
('Swiss and Bauhaus posters',2.8,{
 'round against straight':dict(
  converter=('',R(2,2,10,10)+O(17,17,5)),pictures=('',O(17.5,6.5,4.5)+'M1.500 22L10 9.500l8.500 12.500z'),
  editor=('','M14 2h7L10.500 17.500h-7z'+O(18,18.5,3.5)),pdf=('','M4 2h16v9.300A6.700 6.700 0 0 0 11.500 22H4z'+O(18,18,4.2)),
  groove=('','M11 2a10 10 0 0 0 0 20z'+R(13.5,4,3,16)+R(19,8,3,8)),escape=('','M2 13a10 10 0 0 1 20 0z'+R(2,16.5,20,3))),
 'what the thing needs':dict(
  converter=('','M2 10.800V2l20 8.800zM22 13.200V22L2 13.200z'),pictures=('','M1 21L8.500 8L16 21zM13.300 11.500L16.500 6L23.500 21h-4.700z'),
  editor=('',R(8,2,8,12.5)+'M8 17h8l-4 5.500z'),pdf=('M4 3.500l9 9M13 3.500l-9 9M3 20.500h18',''),
  groove=('M3 2.500l7.500 7M21 2.500l-7.500 7',R(2,11,20,3)+R(3.5,15.5,17,6.5)),escape=(''.join(f'M1.500 {y}c3.500-4 7-4 10.500 0s7 4 10.500 0' for y in(6,12,18)),''))}),
('Modernist logos',2.6,{
 'round against straight':dict(
  converter=('M9.500 3.500H3v17h6.500M14.500 3.500a8.500 8.500 0 0 1 0 17M7.500 12h9.500',''),pictures=('M1.800 12L12 3.300L22.200 12L12 20.700z',O(12,12,3.4)),
  editor=('M4 2.500h16V11l-8 10.500L4 11zM12 21v-9',O(12,9.5,2.6)),pdf=('M4 2.500h7.500a8.500 8.500 0 0 1 8.500 8.500v10.500H4zM8 16h8',''),
  groove=('M12 2.500a9.500 9.500 0 1 0 9.500 9.500M12 7.500a4.500 4.500 0 1 0 4.500 4.500M12 12L21 3',''),escape=('M2.500 17a9.500 9.500 0 0 1 19 0M7.500 17a4.500 4.500 0 0 1 9 0M1 21.500h22','')),
 'what the thing needs':dict(
  converter=('M4 21.500V13h15V4.500M14 8.500L19 3.500l5 5'.replace('l5 5','l4.300 4.300'),''),pictures=('M1.500 20L12 4.500L22.500 20M7 20l5-7.500 5 7.500',''),
  editor=('M3 4.500h18M3 12h10M3 19.500h5M21.500 11l-9.500 9.500',''),pdf=('M3 15.500c4-1 8.500-13 5.500-13S6.500 15.500 10 15.500s3-5 5.300-5 1.200 5 5.700 4.500M3 21.500h18',''),
  groove=('M2.500 10v4M7.250 6v12M12 2v20M16.750 6v12M21.500 10v4',''),escape=('M10.500 12a2 2 0 0 1 4 0a4.200 4.200 0 0 1-8.400 0a6.700 6.700 0 0 1 13.400 0a9 9 0 0 1-17 4',''))})]
def svg(w,rule,n,bg,px):
    l,f=W[w][2][rule][n];c=PAL[bg][COL[n]]
    return f'<svg width="{px}" height="{px}" viewBox="0 0 24 24" fill="none" stroke-linejoin="miter">'+(f'<path fill="{c}" d="{f}"/>' if f else '')+(f'<path stroke="{c}" stroke-width="{W[w][1]}" d="{l}"/>' if l else '')+'</svg>'
if __name__=='__main__':
    h='<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{font:17px/1.3 "DM Sans",Inter,sans-serif;width:1500px;background:#0e0e0f}.w{display:grid;grid-template-columns:1fr 1fr}.p{padding:26px 30px 20px}h2{font-weight:400;font-size:24px;margin-bottom:16px}.r{display:grid;grid-template-columns:repeat(6,1fr);margin-bottom:18px}.r div{display:grid;gap:12px;justify-items:start}h3{font-weight:400;font-size:15px;margin-bottom:12px;opacity:.7}</style>'
    for i,(name,_,rules) in enumerate(W):
        h+='<section class="w">'
        for bg,ink in(('#ffffff','#161614'),('#0e0e0f','#f4f3ef')):
            NAMES=''.join(f'<div>{n}</div>' for n in COL) if i==0 else '';h+=f'<div class="p" style="background:{bg};color:{ink};border-bottom:1px solid #64625d"><h2>{i+1}. {name}</h2>'+(f'<div class="r" style="font-size:15px;margin-bottom:10px">{NAMES}</div>' if NAMES else '')+''.join(f'<h3>{"a" if k==0 else "b"}: {r}</h3><div class="r">'+''.join(f'<div>{svg(i,r,n,bg,68)}{svg(i,r,n,bg,24)}</div>' for n in COL)+'</div>' for k,r in enumerate(rules))+'</div>'
        h+='</section>'
    open('/tmp/claude-0/s/372766312257/scratchpad/w4.html','w').write(h)
