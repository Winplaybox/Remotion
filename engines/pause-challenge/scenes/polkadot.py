from pc import *
from scenes.seeds import look
# joke: National Polka Dot Day and the ladybug's middle spot ran away wearing a bow and boots. Her other spots panic, bees carry the spot count, a caterpillar walks by in too many socks
X,Y,ROT=540,1046,0; PASSES=[100,80,66,54]; LIFT=-96; LEAN=38; SIDE=1; AMP=392; HEAD=['SPOT ON!','PAUSE ON HER BACK']
SAY="Her spot ran away! Can you put it back in time?"; VOICE='am_michael'; ROOT=294; SEQ=[0,4,9,7]
L=[(0,0,96),(-46,92,32),(46,92,32),(-36,-104,31),(36,-104,31),(0,-96,18)]
def outline():
    p=[]
    for i in range(180):
        a=i*TAU/180; best=40
        for x,y,r in L:
            b=x*cos(a)+y*sin(a); d=b*b-(x*x+y*y-r*r)
            if d>0: best=max(best,b+math.sqrt(d))
        p.append((best*cos(a),best*sin(a)))
    return p
P=outline()
def shape(g): g.c.new_path(); g.poly(P)
ST=[0,0]
SP='#33206e'
def obj(g,t):
    c=g.c; good,dx=ST; w=5*sin(TAU*t*2)
    for s in(-1,1): g.ell(s*46,96,32,26); g.fs('#ffd23f',INK,9); c.move_to(s*46-20,106); c.line_to(s*46+20,106); g.stroke('#ffffff',5)
    g.circ(0,0,96); g.gfs('#5a3fb5',SP,-96,96,INK,10); c.new_sub_path(); c.arc(0,0,78,pi*1.1,pi*1.45); g.stroke('#ffffff',9,.5)
    for s in(-1,1): g.curve([(0,-98),(s*26,-132),(s*62,-128+w*.3),(s*64,-88),(s*34,-82)]); g.fs('#ff6fb5',INK,8); g.circ(s*42,-108,7); g.fill('#ffffff')
    g.circ(0,-99,16); g.fs('#ff3f8f',INK,7)
    for s in(-1,1):
        if good: c.arc(s*36,-4,18,pi*1.1,pi*1.9); g.stroke('#ffffff',9)
        else: look(g,s*36,-10,28,-dx,40,.12 if 2.4<t%5<2.53 else 1)
        g.ell(s*66,24,12,8); g.fill('#ff7fb0')
    if good: c.arc(0,20,26,0,pi); c.close_path(); g.fs('#ff5f7a',INK,6)
    else: c.move_to(-16,30); c.curve_to(-4,42,12,40,20,26); g.stroke('#ffffff',7)
def flower(g,x,y,k,co,t,j,ox,oy,good):
    c=g.c; s=.05*sin(TAU*t*.3+j); c.move_to(x,y+190*k); c.curve_to(x,y+100*k,x+s*60,y+50*k,x+s*100,y); g.stroke(INK,20*k); c.move_to(x,y+190*k); c.curve_to(x,y+100*k,x+s*60,y+50*k,x+s*100,y); g.stroke('#3fae4a',10*k); x+=s*100
    for q in range(8): a=q*TAU/8+s*2; g.ell(x+46*k*cos(a),y+46*k*sin(a),30*k,20*k,a); g.fs(co,INK,7*k)
    g.circ(x,y,34*k); g.fs('#ffb02e',INK,7*k); [look(g,x+u*13*k,y-4*k,11*k,ox,oy) for u in(-1,1)]
    if good: c.arc(x,y+10*k,9*k,0,pi); g.stroke(INK,5*k)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ffcb2e','#fff0a0',0,1250); c.fill()
    for j in range(13):
        for i in range(8): g.circ(i*156+(78 if j%2 else 0),30+j*100,26); g.fill('#ffffff',.5)
    g.curve([(-80,1400),(-80,1190),(160,1120),(420,1190),(700,1130),(940,1180),(1160,1120),(1160,1400)]); g.fill('#a5e06a')
    c.rectangle(-10,1330,1100,620); g.gfs('#4fc46a','#1f8a5f',1330,1900,INK,10)
    for i in range(26): x,y=rnd(i,3)*1080,1400+rnd(i,4)*500; [(c.move_to(x,y),c.line_to(x+q*12,y-26),g.stroke('#2f9f5c',7)) for q in(-1,0,1)]
    # big leaf
    g.shadow(540,1352,500,34,.3); g.curve([(20,1290),(120,1200),(330,1150),(640,1140),(900,1190),(1066,1270),(960,1350),(640,1378),(300,1372),(110,1344)]); g.gfs('#2fc08a','#128a78',1140,1378,INK,11); c.move_to(30,1290); c.curve_to(300,1262,700,1262,1050,1274); g.stroke('#0d6f66',8)
    for i in range(1,8): x=110+i*115; c.move_to(x,1276); c.line_to(x+50,1222 if i>1 else 1236); c.move_to(x,1276); c.line_to(x+44,1338); g.stroke('#0d6f66',6)
def wing(g,s,o):
    c=g.c; c.save(); c.translate(540,806); c.rotate(-s*o); c.move_to(0,0); c.curve_to(s*190,-34,s*346,110,s*346,290); c.curve_to(s*346,430,s*190,508,0,504); c.close_path(); g.gfs('#ff5a4d','#d9203f',0,500,INK,12); c.new_sub_path(); (c.arc if s>0 else c.arc_negative)(s*60,270,250,-.38*pi if s>0 else 1.38*pi,-.12*pi if s>0 else 1.12*pi); g.stroke('#ffffff',14,.45); c.restore()
DOTS=((-212,-104,46),(-262,40,50),(-178,160,46),(212,-104,46),(262,40,50),(178,160,46))
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; hop=lambda j:-22*abs(sin(TAU*t*2+j)) if good else 0
    for i in range(3): x=((t/10+i/3)%1)*1480-200; y=(90,170,60)[i]; [(g.circ(x+q*52,y-(18 if q==0 else 0),40 if q else 54),g.fill('#ffffff',.95)) for q in(-1,0,1)]
    # bees carry the spot count
    bx,by=146,684+10*sin(TAU*t*.4); 
    for s in(-1,1): c.move_to(bx+s*74,by-60); c.line_to(bx+s*80,by+6); g.stroke(INK,6)
    g.rr(bx-122,by,244,132,20); g.fs('#ffffff',INK,9); g.text('SPOTS',bx,by+36,42,'#d9203f',INK,0); g.text('7 OF 7' if good else '6 OF 7',bx,by+88,58,'#18a95a' if good else INK,INK,0)
    for s in(-1,1):
        x,y=bx+s*74,by-74+6*sin(TAU*t*.8+s); f=.6*sin(TAU*t*6+s); [(g.ell(x+q*16,y-32,14,26,q*.5+f*q*.4),g.fs('#d8f6ff',INK,5)) for q in(-1,1)]; g.ell(x,y,42,30); g.fs('#ffcf2e',INK,8); [(c.move_to(x+q,y-25),c.line_to(x+q,y+25),g.stroke(INK,9)) for q in(14,30)]; look(g,x-16,y-5,14,ox,oy)
    flower(g,956,720,1.15,'#ff8ad0',t,1,ox,oy,good); flower(g,1030,960,.8,'#ffffff',t,2,ox,oy,good); flower(g,40,1000,.85,'#b88aff',t,0,ox,oy,good)
    # ladybug: legs, antennae, head
    b=hop(0)*.6+3*sin(TAU*t*.4); g.shadow(540,1330,380,30,.45)
    for s in(-1,1):
        for q,(y,l) in enumerate(((940,390),(1080,412),(1210,372))): x=540+s*l; p=[(540+s*290,y+b),(x,y+10+b),(x+s*16,y+84+(6*sin(TAU*t*.8+q) if not good else 0))]; c.move_to(*p[0]); c.line_to(*p[1]); c.line_to(*p[2]); g.stroke(INK,22)
        w=12*sin(TAU*t*.6+s); g.curve([(540+s*56,650+b),(540+s*92,590+b),(540+s*(150)+w,566+b)],False); g.stroke(INK,13); g.circ(540+s*150+w,566+b,18); g.fs('#ff5a4d',INK,7)
    c.save(); c.translate(0,b); g.ell(540,742,172,122); g.gfs('#54408f','#2c1b5c',620,860,INK,11)
    for s in(-1,1): look(g,540+s*68,716,46,ox,oy-b,.1 if 1.3<t%5<1.43 else 1); g.ell(540+s*126,764,20,13); g.fill('#ff7fb0'); c.move_to(540+s*34,662-(6 if good else 0)); c.line_to(540+s*102,654+(0 if not good else -4)); g.stroke('#b79cff',9)
    if good: c.arc(540,764,30,0,pi); c.close_path(); g.fs('#ff5f7a','#ffffff',6)
    else: c.move_to(512,784); c.curve_to(524,766,556,766,568,784); g.stroke('#ffffff',9)
    o=.05+.05*abs(sin(TAU*t*2)) if good else .012+.012*sin(TAU*t*.4)
    for s in(-1,1): wing(g,s,-o)
    if not good: c.move_to(540,812); c.line_to(540,1300); g.stroke(INK,10)
    for j,(x,y,r) in enumerate(DOTS):
        x+=540+(3*sin(TAU*t*5+j) if not good else 0); y+=Y; g.circ(x,y,r); g.fs(SP,INK,7); [look(g,x+s*17,y-7,14,ox,oy,.12 if .6+j*.6<t%5<.72+j*.6 else 1) for s in(-1,1)]
        if good: c.arc(x,y+12,12,0,pi); c.close_path(); g.fs('#ff5f7a','#ffffff',4)
        else: g.ell(x,y+20,7,8); g.fs('#ff5f7a','#ffffff',3)
    c.restore(); c.save(); c.translate(X,Y); shape(g); g.fill('#7a0f2c',.6); c.restore()
    # snail with a polka dot shell, mushroom
    x,y=112,1300+hop(1); c.move_to(x-74,y+34); c.curve_to(x-40,y+10,x+50,y+14,x+70,y-10); c.line_to(x+84,y-44); c.curve_to(x+130,y-50,x+126,y+40,x+70,y+46); c.line_to(x-80,y+46); c.close_path(); g.fs('#ffb98a',INK,9); g.circ(x-10,y-26,60); g.fs('#5fd0ff',INK,10); [(g.circ(x-10+u,y-26+v,r),g.fill('#ffffff')) for u,v,r in((-28,-18,12),(6,-34,10),(30,-4,13),(-6,4,11),(-34,20,9),(16,30,10))]
    for s in(0,1): c.move_to(x+88+s*22,y-42); c.line_to(x+84+s*36,y-76); g.stroke(INK,9); look(g,x+84+s*36,y-84,15,ox,oy)
    c.move_to(x+92,y-4); c.curve_to(x+100,y+(8 if good else -2),x+110,y+(8 if good else -2),x+116,y-6); g.stroke(INK,6)
    x,y=972,1262+hop(2); g.shadow(x,1356,80,16,.35); g.rr(x-36,y-10,72,104,26); g.fs('#fff3dc',INK,9); [look(g,x+s*17,y+34,14,ox,oy,.12 if 3.1<t%5<3.23 else 1) for s in(-1,1)]
    if good: c.arc(x,y+54,11,0,pi); c.close_path(); g.fs('#7a1a2c',INK,5)
    else: g.ell(x,y+62,7,8); g.fs('#7a1a2c',INK,4)
    c.move_to(x-98,y+4); c.curve_to(x-96,y-110,x+96,y-110,x+98,y+4); c.curve_to(x+60,y+18,x-60,y+18,x-98,y+4); c.close_path(); g.fs('#8f5bff',INK,10); [(g.ell(x+u,y+v,r,r*.8),g.fill('#ffffff')) for u,v,r in((-52,-24,15),(0,-50,17),(50,-22,15),(-10,-8,10))]
def over(g,t,ox,oy,sc):
    c=g.c; u=(t/10+.3)%1; x0=-420+1900*u; cols=('#ff8ad0','#ffcf3f','#5fd0ff','#ff944a','#b88aff','#ff8ad0')
    # caterpillar in polka dot socks walks across once per loop
    for q in range(6):
        x=x0+q*66; b=12*abs(sin(TAU*t*.8+q*.8)); y=1776-b
        for s in(-1,1): k=x+s*17+9*sin(TAU*t*1.6+q+s); c.move_to(x+s*14,y+30); c.line_to(k,1846); g.stroke(INK,22); c.move_to(x+s*14,y+30); c.line_to(k,1846); g.stroke(cols[(q+2)%6],11); g.ell(k+5,1852,16,9); g.fs(cols[(q+2)%6],INK,6)
        g.circ(x,y,44); g.fs('#c8ef4a' if q%2 else '#a5dd35',INK,9); [(g.circ(x+m,y+n,6),g.fill('#ffffff')) for m,n in((-16,-10),(10,-20),(4,10))] if q<5 else 0
    x,y=x0+5*66+22,1748-12*abs(sin(TAU*t*.8+4)); g.circ(x,y,54); g.fs('#c8ef4a',INK,9)
    for s in(-1,1): look(g,x+s*22+6,y-8,18,x+300,y); c.move_to(x+s*20,y-50); c.line_to(x+s*30,y-80); g.stroke(INK,8); g.circ(x+s*30,y-82,9); g.fill('#ff5a4d')
    c.arc(x+6,y+14,14,0,pi); g.stroke(INK,6); g.text('TOO MANY SOCKS',x0+150,1690-6*abs(sin(TAU*t*.8)),44,'#ffffff',INK,7)
    if sc>=88:
        for i in range(12): a=i*TAU/12; r=1+.06*sin(TAU*t*2+i); g.circ(X+190*r*cos(a),Y+190*r*sin(a),13); g.fs(('#ffffff','#ffe14d','#ff8ad0')[i%3],INK,6)
