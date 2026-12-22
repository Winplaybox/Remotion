from pc import *
# joke: a mole gardener under the bed waits for the last row marker; the vegetables watch too
X,Y,ROT=540,870,0; PASSES=[108,66,76,50]; LIFT=120; LEAN=-20; SIDE=-1; HEAD=['GROW IT!','PAUSE IN THE GARDEN']
SAY="One empty spot left. Can you help the mole plant it?"; VOICE='am_michael'; ROOT=262; SEQ=[0,4,9,7]
def shape(g):
    p=[(-98,-128)]
    for i in range(1,14): p.append((-98+i*14,-128-(13 if i%2 else 0)))
    g.c.new_path(); g.poly(p+[(98,-128),(98,138),(-98,138)])
def flower(g,x,y,k,rot=0):
    for i in range(12): a=i*TAU/12+rot; g.ell(x+50*k*cos(a),y+50*k*sin(a),30*k,15*k,a); g.fs('#ffc21f',INK,4*k)
    g.circ(x,y,34*k); g.fs('#7a3f1c',INK,5*k); [ (g.circ(x+s*12*k,y-4*k,4.5*k),g.fill('#ffffff')) for s in(-1,1)]; g.c.arc(x,y+4*k,12*k,.2,pi-.2); g.stroke('#ffffff',4*k)
def obj(g,t):
    c=g.c; c.save(); c.translate(10,14); shape(g); g.fill('#000000',.25); c.restore(); shape(g); g.gfs('#ff8a5c','#f2495f',-140,138,INK,10)
    c.save(); shape(g); c.clip(); c.rectangle(-98,-140,196,34); g.fill('#ffffff',.35); g.curve([(-110,150),(-100,70),(-30,48),(50,62),(110,44),(120,150)]); g.fill('#54b84f'); c.move_to(0,94); c.line_to(0,20); g.stroke('#2f7a36',12); c.restore()
    g.rr(-78,-92,156,46,12); g.fs('#fff6dc',INK,6); g.text('SEEDS',0,-69,38,'#c8323f',INK,0); flower(g,0,22,.86,TAU*t/20*0+.08*sin(TAU*t)); shape(g); g.stroke(INK,10)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#58c3ee','#e9f7b8',0,1000); c.fill()
    g.curve([(-60,1010),(-40,760),(180,690),(420,770),(640,700),(900,660),(1130,760),(1140,1010)]); g.fill('#a5dc7c'); g.curve([(-60,1010),(-40,850),(260,800),(560,850),(860,790),(1140,860),(1140,1010)]); g.fill('#7fca62')
    for x in range(-10,1100,92): g.poly([(x,1000),(x,772),(x+34,730),(x+68,772),(x+68,1000)]); g.fs('#ffffff',INK,7)
    for y in(810,920): c.rectangle(-10,y,1100,26); g.fs('#eef4fb',INK,6)
    # hedge in the fence gap, so the outline stands on dark leaves
    for q,co in((9,INK),(0,'#1f6b3a')):
        g.rr(372-q,730-q,336+2*q,300,40); g.fill(co)
        for i in range(8): g.circ(394+i*42,732-10*(i%2),32+q); g.fill(co)
        for i in range(6): [(g.circ(x,770+i*46,28+q),g.fill(co)) for x in(384,696)]
    for i in range(46): g.ell(384+312*rnd(i,11),724+260*rnd(i,12),15,8,rnd(i,13)*3); g.fill('#2f8a4a' if i%3 else '#49a85c')
    c.rectangle(-10,1000,1100,930); g.gfs('#8a5230','#3f2220',1000,1700,INK,10)
    for i in range(70): g.ell(rnd(i,1)*W,1050+rnd(i,2)*860,8+14*rnd(i,3),6+9*rnd(i,4),rnd(i,5)*3); g.fill(('#b57a4c','#5a3022','#c99a6b')[i%3],.55)
    c.move_to(-10,1006); [c.line_to(-10+i*20,1000+(14 if i%2 else -14)) for i in range(56)]; g.c.line_to(1100,1034); c.line_to(-10,1034); c.close_path(); g.fs('#4fae48',INK,7)
    # mole tunnel
    c.save(); g.ell(540,1230,250,160); g.fs('#2a1418',INK,9); c.restore()
    c.save(); c.translate(X,Y); shape(g); g.fill('#0f3a24',.75); c.restore()
def leaf(g,x,y,l,w,rot,co): c=g.c; c.save(); c.translate(x,y); c.rotate(rot); c.move_to(0,0); c.curve_to(-w,-l*.4,-w*.6,-l*.9,0,-l); c.curve_to(w*.6,-l*.9,w,-l*.4,0,0); g.fs(co,INK,7); c.restore()
def look(g,x,y,r,ox,oy,bl=1): a=math.atan2(oy-y,ox-x); g.ell(x,y,r,r*bl); g.fs('#ffffff',INK,5); g.ell(x+r*.36*cos(a),y+r*.36*sin(a)*bl,r*.52,r*.52*bl); g.fill(INK); g.circ(x+r*.36*cos(a)+r*.16,y+r*.36*sin(a)-r*.18,r*.15*bl); g.fill('#ffffff')
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; k=sc/100; bl=.12 if 2.9<t%5<3.03 else 1
    for i in range(3): x=(200+i*430+W*1.3*t/10)%(W*1.3)-160; y=(600,650,575)[i]; [(g.circ(x+q*44,y-(16 if q==0 else 0),34 if q else 44),g.fill('#ffffff',.9)) for q in(-1,0,1)]
    # carrot and beet
    sw=.09*sin(TAU*t/2)
    for r in(-.5,0,.5): leaf(g,160,1010,150,26,r+sw,'#3fb055')
    g.curve([(92,1040),(160,1016),(228,1040),(206,1190),(162,1340),(118,1190)]); g.gfs('#ffa53d','#f26a1f',1016,1340,INK,9)
    for y,s in((1160,1),(1230,-1)): c.move_to(160+s*46,y); c.line_to(160+s*12,y+6); g.stroke('#b84a12',7)
    for r in(-.55,0,.55): leaf(g,920,1010,140,34,r-sw,'#7a3fa0' if r==0 else '#3fb055')
    g.curve([(836,1110),(870,1036),(920,1020),(970,1036),(1004,1110),(970,1190),(926,1230),(920,1310),(910,1230),(866,1190)]); g.gfs('#e0509a','#96256e',1020,1240,INK,9)
    for x,y in((160,1092),(920,1104)):
        for s in(-1,1): look(g,x+s*27,y,20,ox,oy,bl)
        if good: c.arc(x,y+34,17,0,pi); c.close_path(); g.fs('#6a1430',INK,5)
        else: c.arc(x,y+30,12,.3,pi-.3); g.stroke(INK,6)
    # mole
    c.save(); g.ell(540,1230,245,155); c.clip(); b=5*sin(TAU*t*1)-(16 if good else 0); g.glow(540,1190+b,230,'#ffe08a',.35+.35*k)
    g.curve([(420,1420),(424,1240+b),(470,1158+b),(540,1138+b),(610,1158+b),(656,1240+b),(660,1420)]); g.gfs('#8d7bb8','#574a86',1138,1400,INK,9)
    up=1 if good else .15+.1*sin(TAU*t*2)
    for s in(-1,1): c.save(); c.translate(540+s*108,1310+b); c.rotate(s*(1.2-.9*up)); g.ell(0,-52,26,56); g.fs('#6d5d9d',INK,8); g.ell(0,-100,34,30); g.fs('#ffb3a6',INK,7); c.restore()
    for s in(-1,1): look(g,540+s*42,1216+b,27,ox,oy,bl)
    g.ell(540,1266+b,56,34); g.fs('#cfc0ea',INK,7); g.ell(540,1250+b,24,18); g.fs('#ff7f95',INK,6); g.ell(533,1244+b,6,4); g.fill('#ffffff')
    if good: g.ell(540,1312+b,28,22); g.fs('#7a1f38',INK,6)
    else: g.rr(528,1294+b,24,18,4); g.fs('#ffffff',INK,5)
    g.c.arc(540,1172+b,84,pi,TAU); c.close_path(); g.fs('#ffd23f',INK,8); g.rr(436,1164+b,208,20,10); g.fs('#ffb51f',INK,7); g.circ(540,1126+b,22); g.fs('#fffbe0',INK,6); c.restore()
    g.ell(540,1230,250,160); g.stroke(INK,9)
    # butterfly
    x=230+130*sin(TAU*t/10); y=640+34*sin(TAU*t/5); f=.35+.65*abs(sin(TAU*t*2))
    for s in(-1,1): g.ell(x+s*22*f,y-12,24*f,24,s*.4); g.fs('#ff8ad1',INK,5); g.ell(x+s*16*f,y+16,16*f,16); g.fs('#ffc1e6',INK,5)
    g.rr(x-5,y-22,10,48,5); g.fill(INK)
def over(g,t,ox,oy,sc):
    if sc>=90:
        for i in range(10): a=pi*.92+i*pi*1.16/9; r=196+26*sin(TAU*t*2+i); leaf(g,X+r*cos(a),Y+r*.95*sin(a),44,16,a+pi/2,'#7be36a')
    c=g.c
    def tuft(): [c.line_to(-10+i*20,1000+(14 if i%2 else -14)) for i in range(20,36)]
    c.move_to(390,1030); tuft(); c.line_to(690,1030); c.close_path(); g.fill('#4fae48'); c.new_path(); tuft(); g.stroke(INK,7)
