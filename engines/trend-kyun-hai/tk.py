"""Trend Kyun Hai look: ink outlines, flat colour, rising-line backdrop, mascot Trendu (a magnifying glass)."""
import kit
from kit import *
INK='#17132b'
def frame(g,v,draw,t):
    c=g.c;c.identity_matrix();c.reset_clip();draw(g,v,t);c.identity_matrix();c.reset_clip();v.caption(g,t)
    g.text('@TrendKyunHai',540,215,38,'#ffffff',INK,4,a=.8);g.sf.flush()
kit.frame=frame
# cairo runs out of memory when a wide sprite is drawn at the near-zero scale pop() starts from: skip those frames
_text,_tag=G.text,G.tag
def _t(g,*a,k=1,**q):
    if k>.02:_text(g,*a,k=k,**q)
def _g(g,*a,k=1,**q):
    if k>.02:_tag(g,*a,k=k,**q)
G.text,G.tag=_t,_g
def bg(g,t,a,b,line='#ffffff',mode=0):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b);c.fill()
    if mode==0:
        for j in range(3):
            c.new_path()
            for i in range(28):
                x=i*42;y=1330-j*330-i*17+60*sin(i*.8+j*2+t*.7)*(.4+rnd(i,j));(c.line_to if i else c.move_to)(x,y)
            g.stroke(line,9,.16)
    elif mode==1:
        for i in range(14):
            for j in range(22):g.circ(40+i*78,50+j*88,5+3*sin(t*2+i+j));g.fill(line,.17)
    else:
        for i in range(18):
            a0=i*TAU/18+t*.08;c.move_to(540,820);c.line_to(540+1700*cos(a0),820+1700*sin(a0));c.line_to(540+1700*cos(a0+TAU/36),820+1700*sin(a0+TAU/36));c.close_path();g.fill(line,.09)
def head(g,s,u,at=.1,col='#ffffff',st=INK,size=120,y=380):g.text(s,540,y,size,col,st,16,k=pop(u,at),maxw=940)
def trendu(g,x,y,k,t,mood='ok',talk=0,col='#ff3d7f'):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);c.rotate(.05*sin(t*2.6))
    c.save();c.rotate(.7);g.rr(-25,118,50,150,24);g.fs(col,INK,9);c.restore()
    for s in(-1,1):c.move_to(s*118,40);c.curve_to(s*170,50,s*185,0,s*188,-40-24*sin(t*5+s));g.stroke(INK,13);g.circ(s*188,-46-24*sin(t*5+s),18);g.fs('#ffe0b8',INK,7)
    g.circ(0,0,132);g.fs(col,INK,9);g.circ(0,0,102);g.fs('#e9fbff',INK,8)
    c.arc(0,0,82,pi*1.08,pi*1.4);g.stroke('#ffffff',14)
    bl=.12 if t%3.3<.12 else 1
    for s in(-1,1):
        g.ell(s*36,-14,20,26*bl);g.fill(INK);g.circ(s*36+6,-22,7*bl);g.fill('#ffffff');g.ell(s*66,20,14,9);g.fill('#ff9db8')
        if mood=='angry':c.move_to(s*60,-62);c.line_to(s*20,-46);g.stroke(INK,10)
    if mood=='shock':g.ell(0,42,16,20);g.fill('#8a1240')
    else:o=6+30*talk;c.move_to(-26,28);c.curve_to(-18,28+o*1.6,18,28+o*1.6,26,28);c.close_path();g.fs('#8a1240',INK,5)
    c.restore()
def phone(g,x,y,w,h,col='#ffffff'):
    g.rr(x-w/2+14,y-h/2+18,w,h,54);g.fill(INK,.25);g.rr(x-w/2,y-h/2,w,h,54);g.fs(INK,INK,8);g.rr(x-w/2+18,y-h/2+18,w-36,h-36,40);g.fill(col);g.rr(x-60,y-h/2+34,120,22,11);g.fill(INK)
def bar(g,x,y,w,parts,size=52,edge=INK):
    g.rr(x-w/2,y-56,w,112,56);g.fs('#ffffff',edge,10)
    ws=[sprite(s,size,co)[1]-20 for s,co in parts];X=x-sum(ws)/2
    for (s,co),q in zip(parts,ws):g.text(s,X+q/2,y+8,size,co);X+=q
def cross(g,x,y,r,k=1,col='#ff2d3d'):
    if k<=.01:return
    r*=k;g.circ(x,y,r*1.45);g.fs(col,INK,10)
    for s in(-1,1):g.c.move_to(x-r*.6,y-s*r*.6);g.c.line_to(x+r*.6,y+s*r*.6);g.stroke('#ffffff',r*.34)
def tick(g,x,y,r,k=1,col='#17b26a'):
    if k<=.01:return
    r*=k;g.circ(x,y,r*1.45);g.fs(col,INK,10);g.poly([(x-r*.65,y+r*.05),(x-r*.12,y+r*.55),(x+r*.75,y-r*.5)],False);g.stroke('#ffffff',r*.34)
def woman(g,x,y,k,t,sari='#ff7a2f',i=0):
    c=g.c;c.save();c.translate(x,y+5*sin(t*3+i));c.scale(k,k)
    c.move_to(-95,210);c.curve_to(-90,40,90,40,95,210);c.close_path();g.fs(sari,INK,8)
    g.ell(0,-30,86,96);g.fs(sari,INK,8);g.ell(0,-14,58,68);g.fs('#c98a5b',INK,6)
    c.move_to(-56,-30);c.curve_to(-40,-88,40,-88,56,-30);c.curve_to(30,-62,-30,-62,-56,-30);g.fill('#241820')
    g.circ(0,-46,7);g.fill('#d3122e')
    for s in(-1,1):g.circ(s*22,-14,7);g.fill(INK)
    c.move_to(-18,18);c.curve_to(-8,32,8,32,18,18);g.stroke(INK,6);c.restore()
def note(g,x,y,k,s='₹10,000',rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);g.rr(-190,-90,380,180,20);g.fs('#a9e5b8',INK,9);g.rr(-168,-68,336,136,12);g.stroke('#2f8f57',5);g.text(s,0,8,84,'#0e5a33');c.restore()
