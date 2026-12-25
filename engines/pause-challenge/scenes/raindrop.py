from pc import *
from scenes.seeds import look
# joke: a skydiving raindrop with goggles, a cactus who is far too cool to care, a lizard doing push-ups; the desert blooms as the fit grows
X,Y,ROT=540,800,0; PASSES=[106,74,70,50]; LIFT=-130; LEAN=20; SIDE=1; HEAD=['SAVE THE FLOWER','PAUSE THE RAINDROP']
SAY="This flower is so thirsty! Can you land the last raindrop?"; VOICE='am_puck'; ROOT=233; SEQ=[0,7,4,9]
def path(g,k=1):
    c=g.c; c.new_path(); c.move_to(0,-138*k); c.curve_to(22*k,-70*k,96*k,-28*k,96*k,40*k); c.curve_to(96*k,96*k,54*k,132*k,0,132*k); c.curve_to(-54*k,132*k,-96*k,96*k,-96*k,40*k); c.curve_to(-96*k,-28*k,-22*k,-70*k,0,-138*k); c.close_path()
def shape(g): path(g)
ST=[0]
def obj(g,t):
    c=g.c; c.save(); c.translate(9,14); path(g); g.fill('#000000',.22); c.restore(); path(g); g.gfs('#8fe9ff','#1583f0',-130,132,INK,10)
    c.save(); path(g); c.clip(); c.move_to(-100,84); c.curve_to(-40,136,50,130,100,60); c.line_to(100,140); c.line_to(-100,140); c.close_path(); g.fill('#0b5fd0',.6); g.ell(-52,-26,11,26,.45); g.fill('#ffffff',.9); c.restore()
    # aviator goggles
    c.move_to(-80,18); c.line_to(80,18); g.stroke(INK,30); c.move_to(-82,18); c.line_to(82,18); g.stroke('#a8512b',16)
    for s in(-1,1): g.circ(s*38,20,38); g.fs('#ffc83d',INK,7); look(g,s*38,20,26,0,400,.12 if 1.3<t%5<1.43 else 1)
    if ST[0]: c.arc(0,72,24,0,pi); c.close_path(); g.fs('#0d2f7a',INK,6); g.ell(0,87,12,7); g.fill('#ff8fa8')
    else: c.arc(0,66,18,.2,pi-.2); g.stroke(INK,7)
    path(g); g.stroke(INK,10)
def mesa(g,p,co,hi,bands):
    c=g.c; g.poly(p); g.fill(co); c.save(); g.poly(p); c.clip()
    for y,h in bands: c.rectangle(0,y,W,h); g.fill(hi,.55)
    c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#e8446f','#ffd27a',0,1080); c.fill()
    for i in range(5): g.circ(215,690,300-i*44); g.fill('#ffe9a0',.13)
    g.circ(215,690,92); g.fill('#fff4c4')
    mesa(g,[(-20,1130),(-20,900),(60,880),(250,884),(300,960),(330,1130)],'#c9527c','#e9789a',((920,16),(980,24)))
    mesa(g,[(760,1130),(800,850),(850,828),(1100,820),(1100,1130)],'#c9527c','#e9789a',((870,18),(930,28)))
    # tall butte right behind the outline
    mesa(g,[(286,1130),(350,900),(372,640),(408,612),(676,618),(706,650),(728,900),(800,1130)],'#6b2d73','#8d4190',((668,20),(740,34),(840,16),(930,40),(1030,22)))
    c.move_to(470,640); c.line_to(454,900); c.move_to(632,650); c.line_to(646,860); g.stroke('#4c1c58',9,.55)
    g.curve([(-60,1960),(-60,1120),(200,1080),(540,1116),(860,1070),(1140,1120),(1140,1960)]); g.gfs('#ffb765','#c8573f',1080,1920,INK,10)
    for i in range(7): y=1175+i*95; g.curve([(-40,y+20),(240,y-16),(520,y+18),(800,y-14),(1120,y+20)],False); g.stroke('#e78443',7,.5)
    # cracks around the flower
    for a in range(9): b=a*TAU/9+.2; x,y=540+150*cos(b),1350+34*sin(b); c.move_to(x,y); c.line_to(x+70*cos(b+.3),y+22*sin(b+.3)); c.line_to(x+130*cos(b),y+40*sin(b)); g.stroke('#8a3431',7,.7)
    g.ell(540,1348,170,38); g.fs('#8f4030',INK,8); g.ell(540,1340,140,24); g.fill('#5c2630')
    # rock for the lizard
    g.shadow(890,1378,190,26,.4); g.curve([(752,1376),(764,1290),(820,1258),(920,1250),(1020,1276),(1066,1376)]); g.gfs('#b7748f','#77416e',1250,1376,INK,10); g.curve([(760,1296),(840,1268),(930,1268),(860,1290)]); g.fill('#e0a3b4',.8)
    g.shadow(160,1376,140,24,.4)
BL=[(70,1420),(250,1440),(1010,1450),(860,1440),(330,1220),(742,1210),(970,1160),(60,1190),(280,1130),(820,1130)]
def bloom(g,x,y,k,co,r):
    c=g.c
    if k<=.02: return
    c.save(); c.translate(x,y); c.scale(k,k); c.move_to(0,0); c.line_to(0,-44); g.stroke(INK,13); c.move_to(0,0); c.line_to(0,-44); g.stroke('#2fa35c',6)
    c.translate(0,-56); c.rotate(r)
    for q in range(6): a=q*TAU/6; g.circ(20*cos(a),20*sin(a),14); g.fs(co,INK,5)
    g.circ(0,0,12); g.fs('#fff0a0',INK,4); c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; k=sc/100; bl=.12 if 3.1<t%5<3.23 else 1
    for i in range(12): a=i*TAU/12+.05*sin(TAU*t/5); r=118+8*sin(TAU*t*.4+i*2); c.move_to(215+r*cos(a),690+r*sin(a)); c.line_to(215+(r+34)*cos(a),690+(r+34)*sin(a)); g.stroke('#fff4c4',13)
    # tumbleweed rolls along the horizon
    u=(t/10+.35)%1; x=-90+1260*u; y=1078-34*abs(sin(TAU*t*.5)); c.save(); c.translate(x,y); c.rotate(TAU*t*.3)
    for q in range(6): g.ell(0,0,44,18+3*q,q*pi/6); g.stroke('#8a4a3a',5)
    c.restore()
    for i,(x,y) in enumerate(BL): bloom(g,x,y,max(0,min(1.15,(k-.12-.05*(i%5))*1.7))*(1+(.08*sin(TAU*t*2+i) if good else 0)),('#ff5d9e','#ffffff','#a77bff','#ffe14d','#4fd6e8')[i%5],.2*sin(TAU*t*.4+i))
    # cactus, too cool to care
    c.save(); c.translate(160,1376); c.rotate(.02*sin(TAU*t*.4)+(.07*sin(TAU*t*2) if good else 0))
    def arm(w,co):
        c.move_to(-60,-120); c.curve_to(-128,-120,-122,-160,-120,-214); g.stroke(co,w); c.move_to(60,-90); c.curve_to(124,-90,120,-130,118,-176-(40 if good else 0)); g.stroke(co,w)
    arm(62,INK); g.rr(-72,-330,144,340,72); g.gfs('#4ccf86','#1a8a64',-330,10,INK,10); arm(42,'#35b377')
    c.save(); g.rr(-66,-324,132,328,66); c.clip()
    for q in(-36,0,36): c.move_to(q,-330); c.line_to(q,10); g.stroke('#15724f',6,.5)
    c.restore()
    for s in(-1,1): g.rr(s*33-29,-262,58,40,12); g.fs('#241640',INK,6); c.move_to(s*33-14,-236); c.line_to(s*33+6,-254); g.stroke('#ff9ac0',7)
    c.move_to(-6,-250); c.line_to(6,-250); g.stroke(INK,8)
    if good: c.arc(0,-206,22,0,pi); c.close_path(); g.fs('#7a1f38',INK,6)
    else: c.move_to(-14,-196); c.line_to(16,-202); g.stroke(INK,7)
    h=-34*abs(sin(TAU*t*2)) if good else 0
    g.ell(0,-318+h,118,24); g.fs('#ffe08a',INK,8); c.move_to(-58,-320+h); c.curve_to(-54,-400+h,54,-400+h,58,-320+h); c.close_path(); g.fs('#ffe08a',INK,8); g.rr(-58,-342+h,116,20,4); g.fs('#e8446f',INK,5); c.restore()
    # lizard does push-ups on the rock
    p=abs(sin(TAU*t*(2 if good else 1)))*24; lx,ly=918,1212-p
    c.move_to(lx+70,ly+14); c.curve_to(lx+130,ly+10,lx+126,ly+70,lx+140,1262); g.stroke(INK,34); c.move_to(lx+70,ly+14); c.curve_to(lx+130,ly+10,lx+126,ly+70,lx+140,1262); g.stroke('#2fc7b5',18)
    for x in(-44,58): c.move_to(lx+x,ly+16); c.line_to(lx+x-22,ly+38+p*.4); c.line_to(lx+x-4,1262); g.stroke(INK,26); c.move_to(lx+x,ly+16); c.line_to(lx+x-22,ly+38+p*.4); c.line_to(lx+x-4,1262); g.stroke('#1fa596',12)
    g.rr(lx-86,ly-24,176,56,28); g.gfs('#5de8d0','#1fa596',ly-24,ly+32,INK,9); [(g.circ(lx-20+q*34,ly-4,9),g.fill('#ffe14d')) for q in range(3)]
    g.ell(lx-96,ly-26,58,40); g.fs('#4fdcc8',INK,9); look(g,lx-92,ly-54,23,ox,oy,bl)
    c.move_to(lx-146,ly-14); c.curve_to(lx-120,ly+4,lx-100,ly+2,lx-84,ly-8); g.stroke(INK,6)
    # the flower: droops when the drop is far, stands up when it lands
    d=1-k; s=.02*sin(TAU*t*.4); bx,by=540,1336; hx_,hy=540+118*d+8*sin(TAU*t*.5),1088+66*d
    def stem(w,co): c.move_to(bx,by); c.curve_to(bx-20,by-150,hx_-90*d-10,hy-60*d+60,hx_,hy); g.stroke(co,w)
    stem(38,INK); stem(20,'#3ca85a' if k>.5 else '#8f9a45')
    lc='#4cc46a' if k>.5 else '#a8a850'
    for q in(-1,1): c.save(); c.translate(bx-6,by-64); c.rotate(q*(.75+.85*d)+s); c.move_to(0,0); c.curve_to(-40,-40,-30,-110,0,-138); c.curve_to(30,-110,40,-40,0,0); g.fs(lc,INK,8); c.restore()
    c.save(); c.translate(hx_,hy); c.rotate(.5*d+.04*sin(TAU*t*(2 if good else .4))); w=1+(.06*abs(sin(TAU*t*2)) if good else 0); c.scale(w,w)
    for q in range(10): a=q*TAU/10; r=88-22*d; g.ell(r*cos(a),r*sin(a)+10*d,46-6*d,31-6*d,a); g.gfs('#ff9ad0' if k>.5 else '#e9a7a0','#ff3f8e' if k>.5 else '#c8637a',-110,110,INK,8)
    g.circ(0,0,74); g.fs('#ffd84a' if k>.5 else '#e8b860',INK,9)
    for q in(-1,1): look(g,q*28,-18,22,(ox-hx_),(oy-hy),bl); g.ell(q*50,14,11,8); g.fill('#ff6f7f',.7)
    if good: c.arc(0,16,28,0,pi); c.close_path(); g.fs('#8a1f47',INK,6); g.ell(0,34,15,8); g.fill('#ff8fa8')
    else: g.ell(0,28,20,14+4*sin(TAU*t*2)); g.fs('#8a1f47',INK,6); g.rr(-11,30,22,34+5*sin(TAU*t*2),11); g.fs('#ff8fa8',INK,5)
    c.restore()
    # the little cloud that lost its last drop
    cx,cy=880+26*sin(TAU*t/5),640+8*sin(TAU*t*.4)
    for q,co in((9,INK),(0,'#ffffff' if good else '#d9d3ee')):
        for a,b,r in((-70,16,44),(-20,-16,58),(46,-4,50),(88,22,34)): g.circ(cx+a,cy+b,r+q); g.fill(co)
        g.rr(cx-104-q,cy+14-q,220+2*q,48+2*q,24+q); g.fill(co)
    for q in(-1,1): look(g,cx+q*30,cy+6,18,ox,oy,.12 if 4.2<t%5<4.33 else 1)
    if good: c.arc(cx,cy+30,14,0,pi); c.close_path(); g.fs('#8a1f47',INK,5)
    else: c.arc(cx,cy+46,12,pi*1.15,pi*1.85); g.stroke(INK,5)
def over(g,t,ox,oy,sc):
    if sc<95:
        for i in range(3): u=(t*2+i/3)%1; g.c.move_to(ox-40+i*40,oy-150-50*u); g.c.line_to(ox-40+i*40,oy-184-50*u); g.stroke('#ffffff',7,.8*(1-u))
    if sc>=88:
        for i in range(10): a=pi+pi*(i+.5)/10; r=196+24*sin(TAU*t*2+i); g.circ(X+r*cos(a),Y+20+r*sin(a),11); g.fs('#7fe3ff',INK,5)
