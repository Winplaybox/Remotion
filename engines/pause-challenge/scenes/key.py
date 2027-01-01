from pc import *
# joke: the front door is a sleepy face, and a cold cat is waiting to be let in
X,Y,ROT=540,960,0; PASSES=[92,84,68,56]; LIFT=150; LEAN=18; SIDE=1; HEAD=['KEY IT IN!','PAUSE + UNLOCK IT']
SAY="Brr! Let the cat in! Pause when the key fits."; VOICE='af_bella'; ROOT=208; SEQ=[0,7,3,5]
def shape(g):
    c=g.c; c.new_path(); c.arc(0,-92,84,pi*.5+.28,pi*2.5-.28)
    for p in((23,52),(84,52),(84,90),(54,90),(54,114),(84,114),(84,154),(23,154),(0,176),(-23,154)): c.line_to(*p)
    c.close_path()
def heart(g,x,y,k): c=g.c; c.move_to(x,y+30*k); c.curve_to(x-56*k,y-6*k,x-30*k,y-46*k,x,y-16*k); c.curve_to(x+30*k,y-46*k,x+56*k,y-6*k,x,y+30*k); c.close_path()
def obj(g,t):
    c=g.c; c.set_fill_rule(C.FILL_RULE_EVEN_ODD); c.save(); c.translate(12,16); shape(g); c.new_sub_path(); heart(g,0,-88,1); g.fill('#000000',.3); c.restore()
    shape(g); c.new_sub_path(); heart(g,0,-88,1); g.gfs('#ffe878','#f0a01e',-170,170,INK,10); c.set_fill_rule(C.FILL_RULE_WINDING)
    c.arc(0,-92,64,pi*.95,pi*1.45); g.stroke('#fffbe0',12); c.move_to(-9,6); c.line_to(-9,138); g.stroke('#fff3b0',9)
    for y in(4,24): c.move_to(-22,y); c.line_to(22,y); g.stroke('#b86a10',7)
def lamp(g,x):
    c=g.c; c.move_to(x,600); c.line_to(x,650); g.stroke(INK,14); g.poly([(x-60,680),(x,628),(x+60,680)]); g.fs('#2d6f7d',INK,9); g.poly([(x-46,684),(x+46,684),(x+32,806),(x-32,806)]); g.fs('#fff0a6',INK,9); g.rr(x-40,804,80,20,8); g.fs('#2d6f7d',INK,8)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#7a2f4a','#cf6a4a',0,1400); c.fill()
    for r in range(26):
        for i in range(-1,9):
            v=rnd(i+r*11,7); g.rr(i*142+(r%2)*71+5,r*56+5,132,46,7); g.fill('#ffb08a' if v>.55 else '#4a1838',.07+.13*abs(v-.5))
    c.rectangle(0,1400,W,520); g.grad('#8f7fb0','#4d3f78',1400,1920); c.fill(); g.rr(-20,1388,1120,46,12); g.fs('#cfc3e6',INK,9); g.rr(-20,1660,1120,46,12); g.fs('#b3a5d2',INK,9)
    for x,w in((0,250),(860,260)): g.curve([(x-60,1408),(x-20,1376),(x+w*.4,1364),(x+w,1384),(x+w+20,1408)]); g.fill('#ffffff')
    g.rr(222,548,636,860,24); g.fs('#fff1dc',INK,10); g.rr(262,588,556,820,14); g.gfs('#23a7a5','#126a80',588,1400,INK,10)
    for x in(290,560): g.rr(x,1130,230,240,14); g.fill('#0d5468',.4)
    g.shadow(552,980,190,270,.45); g.rr(400,738,280,440,46); g.gfs('#ffd77a','#c98524',738,1178,INK,10); g.rr(420,758,240,400,32); g.stroke('#fff0b8',6,.8)
    for x in(436,644):
        for y in(774,1142): g.circ(x,y,11); g.fs('#9a5f14',INK,5)
    c.save(); c.translate(X,Y); shape(g); g.fill('#3a1a22'); c.restore()
    for x in(400,680): g.circ(x,664,60); g.fs('#fff1dc',INK,9)
    for x in(116,964): lamp(g,x)
    g.rr(52,890,140,104,16); g.fs('#fff1dc',INK,8); g.text('11',122,942,76,'#c8452f',INK,0)
    g.poly([(52,1240),(212,1240),(188,1396),(76,1396)]); g.fs('#e0684a',INK,9); g.rr(40,1212,184,40,10); g.fs('#f58a66',INK,9)
    for a,b,r in((132,1120,56),(84,1170,50),(180,1170,50),(132,1186,60)): g.circ(a,b,r); g.fs('#2f8f5a',INK,8)
    for a,b,r in((132,1120,52),(84,1170,46),(180,1170,46),(132,1184,57)): g.circ(a,b,r); g.fill('#38a868')
    for i in range(9): g.circ(76+rnd(i,3)*112,1100+rnd(i,4)*100,8); g.fs('#ff4d5e',INK,4)
def eye(g,x,y,r,ox,oy,op):
    c=g.c; a=math.atan2(oy-y,ox-x); g.circ(x,y,r); g.fs('#ffffff',INK,6); c.save(); g.circ(x,y,r-3); c.clip(); g.circ(x+r*.38*cos(a),y+r*.38*sin(a),r*.5); g.fill(INK); g.circ(x+r*.38*cos(a)+r*.17,y+r*.38*sin(a)-r*.2,r*.16); g.fill('#ffffff')
    if op<1: c.rectangle(x-r-4,y-r-4,2*r+8,(2*r+4)*(1-op)); g.fs('#178a92',INK,7)
    c.restore(); g.circ(x,y,r); g.stroke(INK,6)
def live(g,t,ox,oy,sc):
    c=g.c; k=sc/100; good=sc>=95
    for x in(116,964): g.glow(x,745,170+90*k+8*sin(TAU*t),'#ffe08a',.35+.4*k)
    op=.45+.55*min(1,k*1.15); op=.08 if 4<t%5<4.12 else op
    for x in(400,680): eye(g,x,664,48,ox,oy,op)
    # letter slot = mouth
    if good: c.arc(540,1236,74,0,pi); c.close_path(); g.fs('#7a1f38',INK,10); g.ell(540,1290,40,18); g.fill('#ff7f8f')
    else: w=56+20*k; g.rr(540-w,1236,2*w,24+26*k,16); g.fs('#0b3a4a',INK,9); g.rr(540-w-8,1226,2*w+16,18,8); g.fs('#ffd77a',INK,7)
    # cat
    b=5*sin(TAU*t); sh=0 if good else 2.5*sin(TAU*t*10); x=942+sh
    c.move_to(x+60,1380); c.curve_to(x+130,1370,x+130+16*sin(TAU*t),1290,x+92+22*sin(TAU*t),1250); g.stroke(INK,36); c.move_to(x+60,1380); c.curve_to(x+130,1370,x+130+16*sin(TAU*t),1290,x+92+22*sin(TAU*t),1250); g.stroke('#5b5f86',22)
    g.curve([(x-70,1396),(x-62,1310),(x,1262+b),(x+62,1310),(x+70,1396)]); g.fs('#5b5f86',INK,9); g.ell(x,1366,32,34); g.fill('#e9e6f5')
    for s in(-1,1): g.poly([(x+s*24,1176+b),(x+s*76,1118+b),(x+s*82,1206+b)]); g.fs('#5b5f86',INK,9); g.poly([(x+s*46,1174+b),(x+s*68,1144+b),(x+s*70,1190+b)]); g.fill('#ff9db0')
    g.ell(x,1226+b,90,70); g.fs('#6b70a0',INK,9)
    a=math.atan2(oy-1220,ox-x)
    for s in(-1,1): g.circ(x+s*38,1216+b,24); g.fs('#ffe66b' if not good else '#b6ff7a',INK,6); g.ell(x+s*38+9*cos(a),1216+b+9*sin(a),9+4*k,16); g.fill(INK)
    g.poly([(x-9,1244+b),(x+9,1244+b),(x,1255+b)]); g.fill('#ff9db0')
    if good: g.ell(x,1268+b,15,13); g.fs('#c93a5a',INK,5)
    else: c.move_to(x-15,1262+b); c.curve_to(x-8,1272+b,x-2,1270+b,x,1258+b); c.curve_to(x+2,1270+b,x+8,1272+b,x+15,1262+b); g.stroke(INK,5)
    g.rr(x-66,1284+b,132,30,15); g.fs('#ff5f6d',INK,8)
    for i in range(3):
        u=(t/2.5+i/3)%1
        if good: heart(g,x-70+i*60,1080-50*u,.7); g.fs('#ff5f7a',INK,6)
        else: g.circ(x-86-70*u,1246-34*u,10+18*u); g.fill('#ffffff',.4*(1-u))
    for i in range(34): v=H/10*(1+i%2); g.circ((rnd(i,81)*W+24*sin(TAU*t/5+i))%W,(rnd(i,82)*H+v*t)%H,4+5*rnd(i,83)); g.fill('#ffffff',.75)
