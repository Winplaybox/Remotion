from pc import *
from scenes.seeds import look
# joke: space has valet parking. An alien in a valet cap waves glow sticks, the badly parked saucer already has a ticket, even the parking meter is watching
X,Y,ROT=540,872,0; PASSES=[104,78,66,52]; LIFT=90; LEAN=-28; SIDE=1; AMP=390; HEAD=['DOCK IT!','PAUSE IN THE BAY']
SAY="Space valet is watching! Can you dock without a scratch?"; VOICE='am_puck'; ROOT=247; SEQ=[0,7,5,10]
def path(g):
    c=g.c; c.new_path(); c.move_to(0,-172)
    c.curve_to(58,-128,80,-64,78,16); c.curve_to(112,44,126,86,122,146); c.curve_to(104,124,84,114,58,112); c.line_to(44,146); c.line_to(-44,146); c.line_to(-58,112); c.curve_to(-84,114,-104,124,-122,146); c.curve_to(-126,86,-112,44,-78,16); c.curve_to(-80,-64,-58,-128,0,-172); c.close_path()
def shape(g): path(g)
ST=[0,0,0]
def body(g): c=g.c; c.new_path(); c.move_to(0,-172); c.curve_to(58,-128,80,-64,78,16); c.curve_to(77,56,70,90,58,112); c.line_to(-58,112); c.curve_to(-70,90,-77,56,-78,16); c.curve_to(-80,-64,-58,-128,0,-172); c.close_path()
def obj(g,t):
    c=g.c; good=ST[0]
    if not good:
        for w,h,co in((40,120,'#ff5a2e'),(28,86,'#ffb02e'),(15,52,'#fff3b0')): h*=1+.16*sin(TAU*t*6+w); c.move_to(-w,144); c.curve_to(-w*1.2,144+h*.5,-w*.3,144+h*.7,0,144+h); c.curve_to(w*.3,144+h*.7,w*1.2,144+h*.5,w,144); c.close_path(); g.fill(co) if w<40 else g.fs(co,INK,8)
    c.save(); c.translate(9,13); path(g); g.fill('#000000',.25); c.restore(); path(g); g.gfs('#ff9f2e','#f0562a',10,146,INK,10)
    g.poly([(-46,112),(46,112),(40,144),(-40,144)]); g.fs('#8c93b8',INK,7)
    body(g); g.gfs('#ffffff','#d5dcf7',-172,112,INK,8); c.save(); body(g); c.clip(); c.rectangle(-100,-180,200,82); g.fill('#ff7a2e'); c.rectangle(-100,-104,200,9); g.fill(INK); c.rectangle(-100,62,200,24); g.fill('#26c6b4'); g.curve([(44,-180),(96,-120),(100,120),(48,120),(60,0)]); g.fill('#8a93d0',.35); c.move_to(-54,-70); c.curve_to(-60,-30,-60,10,-56,46); g.stroke('#ffffff',9); c.restore()
    # hamster pilot
    g.circ(0,-18,57); g.fs('#ffcf3f',INK,8); g.circ(0,-18,44); g.fs('#17324f',INK,6); c.save(); g.circ(0,-18,42); c.clip()
    for s in(-1,1): g.circ(s*26,-44,13); g.fs('#e09a55',INK,5)
    g.ell(0,-6,38,36); g.fs('#f0b06a',INK,6); g.ell(0,8,24,19); g.fill('#fff1da')
    for s in(-1,1): look(g,s*16,-14,13,0 if good else -300*(1 if ST[1]>0 else -1),0 if not good else -200,.12 if 2.2<t%5<2.33 else 1); g.ell(s*28,4,8,6); g.fill('#ff8a7a',.8)
    g.ell(0,0,5,4); g.fill(INK)
    if good: c.arc(0,8,11,0,pi); c.close_path(); g.fs('#8a1f38',INK,4)
    else: g.ell(0,14,5,6); g.fs('#8a1f38',INK,4)
    c.restore(); c.move_to(-28,-42); c.curve_to(-18,-54,-6,-58,4,-58); g.stroke('#ffffff',7,.8); path(g); g.stroke(INK,10)
def rock(g,p,a,b,y0,y1,cr=()):
    g.curve(p); g.gfs(a,b,y0,y1,INK,10)
    for x,y,r in cr: g.ell(x,y,r,r*.42); g.fs(b,INK,6); g.ell(x,y+r*.12,r*.72,r*.24); g.fill('#000000',.25)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#04252f','#1ba58a',0,1250); c.fill()
    for x,y,r,co,a in((880,480,520,'#35e0a0',.28),(140,980,480,'#7bffcf',.22),(560,760,620,'#0c6f8a',.45)): g.glow(x,y,r,co,a)
    # ringed planet
    c.save(); c.translate(150,720); c.rotate(-.35); g.ell(0,0,196,46); g.stroke(INK,34); g.ell(0,0,196,46); g.stroke('#ffe28a',18); c.restore()
    g.circ(150,720,116); g.gfs('#ff9ec4','#d8478f',604,836,INK,10); c.save(); g.circ(150,720,111); c.clip(); c.translate(150,720); c.rotate(-.35)
    for y,h in((-70,22),(-16,14),(40,30)): c.rectangle(-140,y,280,h); g.fill('#ffd0e2',.6)
    c.restore(); c.save(); c.translate(150,720); c.rotate(-.35); c.save(); c.scale(196,46); c.new_sub_path(); c.arc(0,0,1,0.08,pi-.08); c.restore(); p=c.copy_path(); g.stroke(INK,34); c.append_path(p); g.stroke('#ffe28a',18); c.restore()
    rock(g,[(-80,1960),(-60,1230),(180,1190),(540,1204),(900,1184),(1150,1236),(1160,1960)],'#8e6be0','#3b2380',1184,1800,((90,1470,70),(960,1500,86),(330,1660,60),(760,1700,80),(180,1800,90)))
    # tower
    g.poly([(400,1230),(440,1090),(640,1090),(680,1230)]); g.gfs('#c8d2ee','#7f8cc0',1090,1230,INK,10)
    for s in(-1,1): c.move_to(540+s*60,1100); c.line_to(540+s*96,1224); g.stroke(INK,8)
    # side arms and solar panels
    for s in(-1,1):
        x=540+s*206; c.rectangle(min(x,x+s*150),1020,150,34); g.fs('#c8d2ee',INK,8)
        c.save(); c.translate(540+s*400,1037); 
        g.rr(-116,-62,232,124,12); g.fs('#2349c9',INK,9)
        for i in range(1,4): c.move_to(-116+i*58,-58); c.line_to(-116+i*58,58); g.stroke('#8fb4ff',5)
        c.move_to(-112,0); c.line_to(112,0); g.stroke('#8fb4ff',5); c.move_to(-100,-48); c.line_to(-80,-48); g.stroke('#ffffff',7,.8); c.restore()
    # bay
    g.rr(326,618,428,480,70); g.gfs('#ffffff','#b9c4ea',618,1098,INK,11); g.rr(368,660,344,408,44); g.gfs('#3a1c63','#1f0f42',660,1068,INK,9)
    c.save(); g.rr(372,664,336,400,40); c.clip()
    for i in range(-3,9): c.move_to(372+i*70,1068); c.line_to(372+i*70+44,1020); c.line_to(372+i*70+79,1020); c.line_to(372+i*70+35,1068); c.close_path(); g.fill('#ffcf3f')
    c.restore()
def alien(g,x,y,t,ox,oy,sc):
    c=g.c; good=sc>=95; bl=.12 if 1.4<t%5<1.53 else 1; b=-26*abs(sin(TAU*t*2)) if good else 4*sin(TAU*t*.8); g.shadow(x,1378,110,20,.45); c.save(); c.translate(x,y+b)
    f=TAU*t*(2 if good else 1); q=sin(f)
    for s in(-1,1): # arms with glow sticks
        a=-1.1+.45*q*(1 if good else s); ex,ey=s*(86+58*cos(a)),10+80*sin(a); c.move_to(s*58,20); c.line_to(ex,ey); g.stroke(INK,34); c.move_to(s*58,20); c.line_to(ex,ey); g.stroke('#ff9a3c',18)
        c.save(); c.translate(ex,ey); c.rotate(s*(.35+.4*q*(1 if good else s))); co='#4dff88' if good else '#ff4d6d'; g.glow(0,-62,70,co,.6); g.rr(-13,-112,26,92,13); g.fs(co,INK,7); g.rr(-5,-102,8,60,4); g.fill('#ffffff',.7); g.rr(-15,-24,30,34,6); g.fs('#2a2346',INK,6); c.restore()
    g.curve([(-66,130),(-72,20),(-52,-46),(0,-64),(52,-46),(72,20),(66,130),(30,118),(0,132),(-30,118)]); g.gfs('#ffb057','#f0762a',-64,130,INK,10)
    # vest and bow tie
    g.poly([(-58,46),(0,72),(58,46),(62,104),(-62,104)]); g.fs('#d6305f',INK,6); g.poly([(0,56),(-26,42),(-26,72)]); g.fs('#ffffff',INK,5); g.poly([(0,56),(26,42),(26,72)]); g.fs('#ffffff',INK,5)
    for s in(-1,1):
        w=5*sin(TAU*t*.6+s); c.move_to(s*28,-50); c.line_to(s*36+w,-112); g.stroke(INK,24); c.move_to(s*28,-50); c.line_to(s*36+w,-112); g.stroke('#ff9a3c',11); look(g,s*38+w,-128,31,ox-x,oy-y+128,bl)
    if good: c.arc(0,-8,26,0,pi); c.close_path(); g.fs('#7a1f38',INK,6); g.ell(0,10,13,6); g.fill('#ff9fb4')
    else: g.ell(0,2,10,8+3*sin(TAU*t)); g.fs('#7a1f38',INK,6)
    # valet cap between the eye stalks
    c.save(); c.translate(0,-60); c.arc(0,0,36,pi,TAU); c.close_path(); g.fs('#d6305f',INK,7); g.rr(-44,-8,88,17,8); g.fs('#ffcf3f',INK,6); c.restore(); c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; k=sc/100; ST[0]=good; ST[1]=ox-X
    for i in range(70):
        x,y=rnd(i,1)*W,rnd(i,2)*1150
        if (310<x<770 and y>600) or math.hypot(x-150,y-720)<220 or y>940: continue
        u=.5+.5*sin(TAU*t*(.4 if i%2 else .7)+i*2); g.circ(x,y,2+3*rnd(i,3)+u); g.fill('#ffffff',.3+.7*u)
    # comet
    u=(t/5)%1; x,y=1250-1500*u,540+330*u
    c.move_to(x,y); c.line_to(x+150,y-33); g.stroke('#bfffe9',9,.5); g.circ(x,y,10); g.fill('#ffffff')
    # sleepy planet
    bl=1 if good else .28; 
    for s in(-1,1): look(g,150+s*34,704,21,ox,oy,bl)
    if good: c.arc(150,740,17,0,pi); c.close_path(); g.fs('#8a1f4a',INK,5)
    else:
        g.ell(150,746,9,8+3*sin(TAU*t*.4)); g.fs('#8a1f4a',INK,5)
        for q in range(3): v=(t/5+q/3)%1; g.text('Z',216+46*v+10*sin(v*9),660-110*v,int(30+q*8),'#ffffff',INK,4,a=min(1,3*(1-v)),k=.6+.6*v)
    # ticketed saucer
    x,y=902,712+12*sin(TAU*t*.3); c.save(); c.translate(x,y); c.rotate(.16+.04*sin(TAU*t*.3+1)); c.arc(0,-14,62,pi,TAU); c.close_path(); g.fs('#c9fff0',INK,8); g.ell(0,-26,34,34); g.fs('#7be36a',INK,6)
    for s in(-1,1): look(g,s*14,-34,12,ox-x,oy-y,.12 if 3.6<t%5<3.73 else 1)
    c.arc(0,-8,9,pi*1.15,pi*1.85) if not good else c.arc(0,-18,9,0,pi); g.stroke(INK,5)
    g.ell(0,6,128,38); g.gfs('#b79bff','#6a45d1',-30,44,INK,9); [(g.circ(-84+q*42,12+8*(1-abs(q-2)/2),10),g.fs('#ffe14d' if (int(t*2)+q)%2 else '#ff7ab0',INK,4)) for q in range(5)]
    c.save(); c.translate(66,44); c.rotate(.12*sin(TAU*t*.8)); g.rr(-42,-8,84,96,8); g.fs('#fff27a',INK,6); g.text('TICKET',0,14,24,'#c8283f',INK,0); [(c.move_to(-28,38+q*16),c.line_to(28 if q<2 else 6,38+q*16),g.stroke(INK,5,.6)) for q in range(3)]; c.restore(); c.restore()
    # bay lights: red, then green from the bottom up as the fit grows
    for s in(-1,1):
        for q in range(6): on=k*6.3>=q+1; co='#4dff88' if on else '#ff4d6d'; yy=1030-q*66; a=1 if on or int(t*4+q)%3 else .45; g.glow(540+s*192,yy,30,co,.6*a); g.circ(540+s*192,yy,12); g.fs(co if a==1 else '#8a2440',INK,5)
    g.rr(420,586,240,60,16); g.fs('#241046',INK,8); g.text('WELCOME!' if good else 'DOCK 7',540,616,38,'#4dff88' if good else '#ffcf3f',INK,0)
    for q in range(3): v=(t*1+q/3)%1; yy=1010-300*v; c.move_to(X-34,yy+24); c.line_to(X,yy); c.line_to(X+34,yy+24); g.stroke('#a77bff',9,.5*sin(pi*v))
    c.save(); c.translate(X,Y); path(g); g.fill('#0f0626',.45); c.restore()
    if good:
        for s in(-1,1): g.rr(540+s*150-34,Y+58,68,28,10); g.fs('#ffcf3f',INK,7)
    alien(g,176,1246,t,ox,oy,sc)
    # valet sign
    g.shadow(868,1376,140,18,.4); g.rr(800,1240,22,136,6); g.fs('#c8d2ee',INK,7); c.save(); c.translate(811,1200); c.rotate(-.05+.012*sin(TAU*t*.8)); g.rr(-104,-62,208,124,16); g.fs('#d6305f',INK,9); g.text('SPACE',0,-25,46,'#ffffff',INK,0); g.text('VALET',0,26,50,'#ffe14d',INK,0); c.restore()
    # parking meter
    x=982; b=-18*abs(sin(TAU*t*2)) if good else 0; g.rr(x-12,1250,24,126,6); g.fs('#7f8cc0',INK,7); c.save(); c.translate(x,1194+b); c.rotate(.03*sin(TAU*t*.6)); g.rr(-58,-84,116,150,54); g.gfs('#6fe3ff','#2791d8',-84,66,INK,10)
    for s in(-1,1): look(g,s*24,-34,19,ox-x,oy-1194,.12 if 4.3<t%5<4.43 else 1)
    g.rr(-42,2,84,40,8); g.fs('#0d2540',INK,5); g.text('PAID' if good else '%d:%02d'%(0,59-int(t*5)),0,22,28,'#4dff88' if good else '#ffcf3f',INK,0); c.restore()
def over(g,t,ox,oy,sc):
    if sc<95:
        for i in range(5): u=(t*2+i/5)%1; q=math.radians(LEAN*(ox-X)/AMP); d=230+80*u; g.circ(ox-d*sin(q)+16*sin(i*4),oy+d*cos(q),8+20*u); g.fill('#ffffff',.55*(1-u))
    if sc>=88:
        for i in range(9): a=pi*1.08+i*pi*.84/8; r=226+20*sin(TAU*t*2+i); x,y=X+r*.66*cos(a),Y+r*.92*sin(a); g.c.save(); g.c.translate(x,y); g.c.rotate(TAU*t*.2+i); g.poly([(m*cos(j*pi/4),m*sin(j*pi/4)) for j in range(8) for m in [18 if j%2==0 else 7]]); g.fs('#ffe14d',INK,5); g.c.restore()
