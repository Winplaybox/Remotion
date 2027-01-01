from pc import *
from scenes.seeds import look
# joke: popcorn goes to the movies to watch a horror film, and the monster is a hungry HAND. The late piece has the last seat in the bucket; ants steal a kernel along the floor
X,Y,ROT=540,960,0; PASSES=[90,86,72,52]; LIFT=38; LEAN=-44; SIDE=-1; AMP=378; HEAD=['POP IT!','PAUSE IN HIS SEAT']
SAY="Shh, the movie started! Can you get popcorn to his seat?"; VOICE='af_bella'; ROOT=196; SEQ=[0,3,7,5]
L=[(-62,-62,62),(34,-84,66),(92,-8,56),(52,70,54),(-40,76,58),(-98,10,52)]
def outline(k=1.0):
    # outer edge of the lobes, sampled by angle
    p=[]
    for i in range(120):
        a=i*TAU/120; best=40
        for x,y,r in L:
            b=x*cos(a)+y*sin(a); d=b*b-(x*x+y*y-r*r)
            if d>0: best=max(best,b+math.sqrt(d))
        p.append((best*k*cos(a),best*k*sin(a)))
    return p
P=outline()
def shape(g): g.c.new_path(); g.poly(P)
ST=[0,0]
def puff(g,dark='#f2c25a'):
    c=g.c; shape(g); g.fs('#fff8e2',INK,11); c.save(); shape(g); c.clip()
    for x,y,r in L: q=C.RadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r*1.08); q.add_color_stop_rgba(0,*hx('#ffffff')); q.add_color_stop_rgba(.7,*hx('#fff3c9')); q.add_color_stop_rgba(1,*hx(dark)); c.set_source(q); g.circ(x,y,r); c.fill()
    for x,y,r in L: a=math.atan2(y,x); c.new_sub_path(); c.arc(x,y,r-3,a+1.5,a+2.5); g.stroke('#dfa23a',6)
    g.ell(0,4,76,68); g.fill('#fff8e2'); c.restore(); shape(g); g.stroke(INK,10)
def glasses(g,x,y,k,good,ox,oy,bl=1):
    c=g.c
    for s in(-1,1): g.rr(x+s*36*k-31*k,y-25*k,62*k,50*k,13*k); g.fs('#ffffff',INK,7*k); g.rr(x+s*36*k-22*k,y-17*k,44*k,34*k,8*k); g.fill('#ff4560' if s<0 else '#2fb4ff')
    c.move_to(x-8*k,y-8*k); c.line_to(x+8*k,y-8*k); g.stroke(INK,9*k); a=math.atan2(oy-y,ox-x)
    for s in(-1,1): g.ell(x+s*36*k+8*k*cos(a),y+5*k*sin(a),11*k,12*k*bl); g.fill(INK); g.circ(x+s*36*k+8*k*cos(a)+4*k,y+5*k*sin(a)-5*k,3.5*k); g.fill('#ffffff')
def obj(g,t):
    c=g.c; good,dx=ST; puff(g); glasses(g,0,-14,1.18,good,-dx,10,.15 if 2.8<t%5<2.93 else 1)
    for s in(-1,1): g.ell(s*62,30,13,9); g.fill('#ff9a7a',.85)
    if good: c.arc(0,30,25,0,pi); c.close_path(); g.fs('#8a1f38',INK,7); g.ell(0,47,13,6); g.fill('#ff8fa0')
    else: g.ell(0,42,11,14); g.fs('#8a1f38',INK,6)
def bucket(g): g.poly([(236,1096),(844,1096),(784,1384),(296,1384)])
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#06485c','#0a7f86',0,1300); c.fill()
    # wall panels and lamps
    for i in range(10): c.rectangle(i*120-30,0,14,1300); g.fill('#04384a',.55)
    c.rectangle(-10,1214,1100,720); g.gfs('#123a66','#0a2143',1214,1920,INK,9)
    # screen frame
    g.rr(118,548,844,470,26); g.fs('#08283a',INK,10); g.rr(142,572,796,422,16); g.fs('#fff2b8',INK,7)
    # seat rows
    for j,(y,co,c2) in enumerate(((1160,'#ff8a5c','#d95a3a'),(1262,'#ff6f6f','#c8404e'))):
        for i in range(-1,8):
            x=i*168+(84 if j else 0); g.rr(x-74,y,148,190,40); g.gfs(co,c2,y,y+170,INK,9); g.rr(x-50,y+22,100,60,24); g.fill('#ffffff',.13)
    c.rectangle(-10,1392,1100,540); g.gfs('#3b2a7a','#1d1447',1392,1900,INK,9)
    for i in range(18): x,y=rnd(i,31)*1080,1660+rnd(i,32)*230; g.poly([(x,y-12),(x+12,y),(x,y+12),(x-12,y)]); g.fill(('#ff8ad0','#5fe0e8','#ffe14d')[i%3],.38)
    # torn ticket on the floor
    c.save(); c.translate(812,1690); c.rotate(.1); g.rr(-150,-58,300,116,14); g.fs('#ffcf3f',INK,9); c.set_dash([9,13]); c.move_to(76,-50); c.line_to(76,50); g.stroke(INK,5); c.set_dash([]); g.text('THE HAND',-36,-16,48,'#c8283f',INK,0); g.text('ROW 1, SEAT 19',-36,26,28,INK,INK,0); g.text('19',112,0,50,INK,INK,0,rot=pi/2); c.restore()
def small(g,x,y,k,j,t,ox,oy,good,near):
    c=g.c; b=-26*abs(sin(TAU*t*2+j)) if good else 4*sin(TAU*t*.8+j*1.7); sh=2.5*sin(TAU*t*6+j) if near==0 else 0
    c.save(); c.translate(x+sh,y+b); c.rotate([-.3,.5,1.4,.1,2.2,-.9,.7,.0][j%8]); c.scale(k,k); puff(g,('#f2c25a','#f0b04a')[j%2]); c.restore()
    X0,Y0=x+sh,y+b
    if j%3==0: glasses(g,X0,Y0-6,k*.95,good,ox,oy)
    else:
        for s in(-1,1): look(g,X0+s*26*k,Y0-10,24*k,ox,oy,.12 if 1.2+j*.4<t%5<1.33+j*.4 else 1)
    if good: c.arc(X0,Y0+28*k,15*k,0,pi); c.close_path(); g.fs('#8a1f38',INK,5)
    elif j%3==1: g.ell(X0,Y0+34*k,11*k,15*k); g.fs('#8a1f38',INK,5)
    else: c.move_to(X0-13*k,Y0+32*k); [c.line_to(X0-13*k+q*6.5*k,Y0+(32 if q%2==0 else 26)*k) for q in range(1,5)]; g.stroke(INK,5)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X
    # the film: a giant hand creeps down on a tiny bucket, again and again
    c.save(); g.rr(146,576,788,414,13); c.clip(); fl=.04*sin(TAU*t*3); c.rectangle(140,570,800,430); g.grad('#8a2be0' if not good else '#ff8a3d','#ff5f9a' if not good else '#ffe27a',570,1000); c.fill()
    for i in range(9): x=180+i*92; h=60+70*rnd(i,8); c.rectangle(x-44,960-h,88,h+60); g.fill('#3c0f6a',.55); [(c.rectangle(x-24+q*28,972-h,14,18),g.fill('#ffe14d',.75 if (int(t/2.5)+i+q)%3 else .15)) for q in range(2)]
    g.circ(828,668,52); g.fill('#fff2b8',.95); g.circ(806,656,44); g.fill('#8a2be0' if not good else '#ff9a4d')
    u=.5-.5*cos(TAU*t*.4); hy=-36+66*u if not good else -110
    c.save(); c.translate(330,hy+690); c.rotate(.05*sin(TAU*t*.8))
    c.rectangle(-62,-230,124,150); g.fs('#2fb4ff',INK,9); g.rr(-74,-100,148,34,10); g.fs('#ffffff',INK,8)
    for q,(a,l) in enumerate(((-.5,98),(-.2,122),(.08,124),(.36,106))): c.save(); c.translate(-48+q*32,-6); c.rotate(-a*.8+.07*sin(TAU*t*1.2+q)); g.rr(-21,-22,42,l,21); g.fs('#8fe36a',INK,8); g.rr(-10,l-52,20,24,9); g.fs('#e8ffd8',INK,4); c.restore()
    c.save(); c.translate(64,-40); c.rotate(-1.0); g.rr(-20,-16,40,92,20); g.fs('#8fe36a',INK,8); c.restore()
    g.rr(-74,-76,148,98,40); g.fs('#8fe36a',INK,8); g.rr(-62,-64,124,70,30); g.fill('#8fe36a')
    for s in(-1,1): look(g,s*27,-34,21,0,260); c.move_to(s*10,-58); c.line_to(s*46,-70); g.stroke(INK,7)
    c.move_to(-20,0); [c.line_to(-20+q*10,(0 if q%2==0 else 8)) for q in range(1,5)]; g.stroke(INK,5); c.restore()
    g.text('THE END' if good else 'THE HAND',662,640,72,'#ffffff','#3c0f6a',9); g.text('HAPPY SNACKING' if good else 'IT IS HUNGRY',662,704,38,'#ffe14d','#3c0f6a',6)
    for q in range(3): y=576+((t*.2*414+q*138)%414); c.move_to(146,y); c.line_to(934,y); g.stroke('#ffffff',3,.14)
    c.restore()
    # light from the screen
    c.move_to(160,1000); c.line_to(920,1000); c.line_to(1120,1392); c.line_to(-40,1392); c.close_path(); g.fill('#fff2b8',.10+fl*.5)
    # wall lamps
    for s in(-1,1): x=540+s*484; g.glow(x,690,90,'#ffe9a0',.5+.1*sin(TAU*t*.4)); c.arc(x,690,30,0,pi); c.close_path(); g.fs('#ffcf3f',INK,7)
    # back of the bucket and the crowd
    g.shadow(540,1386,330,24,.5); g.ell(540,1096,304,44); g.fs('#8f1830',INK,10)
    for j,(x,y,k) in enumerate(((296,1040,.58),(784,1040,.58),(368,1000,.5),(716,1000,.5))): small(g,x,y,k,j,t,ox,oy,good,0)
    c.save(); c.translate(X,Y); shape(g); g.fill('#2a0f4a',.62); c.restore()
    for j,(x,y,k) in enumerate(((388,1106,.62),(692,1106,.62),(540,1134,.6),(282,1120,.5),(798,1120,.5))): small(g,x,y,k,j+4,t,ox,oy,good,0)
    # bucket front
    c.save(); bucket(g); c.clip(); c.rectangle(200,1080,700,320); g.fill('#ffffff')
    for i in range(0,9,2): a=236+i*608/9; b=296+i*488/9; g.poly([(a,1096),(a+608/9,1096),(b+488/9,1384),(b,1384)]); g.grad('#ff4d5e','#cf2444',1096,1384); c.fill()
    c.restore()
    # scalloped rim drawn as one line
    c.move_to(236,1146)
    for i in range(9): a=236+i*608/9; c.curve_to(a+8,1186,a+60,1186,a+608/9,1146)
    c.line_to(848,1132); c.line_to(232,1132); c.close_path(); g.fs('#ffe14d',INK,8); bucket(g); g.stroke(INK,10)
    g.ell(540,1274,142,74); g.fs('#ffe14d',INK,9); g.ell(540,1274,122,56); g.stroke('#cf2444',5); g.text('POP!',540,1272,88,'#cf2444',INK,0)
    # soda on the left, sour gummy box on the right
    x=116; b=-16*abs(sin(TAU*t*2)) if good else 0; g.shadow(x,1380,90,14,.4); c.move_to(x+16,1120+b); c.line_to(x+30,1056+b); c.line_to(x+66,1044+b); g.stroke(INK,24); c.move_to(x+16,1120+b); c.line_to(x+30,1056+b); c.line_to(x+66,1044+b); g.stroke('#ff8ad0',11)
    g.poly([(x-70,1140+b),(x+70,1140+b),(x+52,1376+b),(x-52,1376+b)]); g.gfs('#5fe0e8','#1f9fc4',1140,1376,INK,10); g.rr(x-82,1116+b,164,34,12); g.fs('#ffffff',INK,9)
    for q in range(5): u=(t*.4+q*.2)%1; g.circ(x-34+q*17+5*sin(TAU*u),1352+b-60*u,6); g.fill('#ffffff',.7*(1-u))
    for s in(-1,1): look(g,x+s*25,1212+b,21,ox,oy,.12 if 2.5<t%5<2.63 else 1)
    if good: c.arc(x,1246+b,16,0,pi); c.close_path(); g.fs('#7a1a2c',INK,6)
    else: g.ell(x,1256+b,9,12); g.fs('#7a1a2c',INK,5)
    x=966; b=-16*abs(sin(TAU*t*2+1)) if good else 0; g.shadow(x,1380,96,14,.4); g.rr(x-72,1160+b,144,216,12); g.gfs('#b6f03f','#6cc22a',1160,1376,INK,10); g.poly([(x-72,1166+b),(x-50,1122+b),(x+50,1122+b),(x+72,1166+b)]); g.fs('#8fe02f',INK,9); g.text('SOUR',x,1316+b,46,'#ffffff',INK,6); g.text('WORMS',x,1354+b,34,'#ffe14d',INK,5)
    for s in(-1,1): look(g,x+s*26,1210+b,22,ox,oy,.12 if 3.5<t%5<3.63 else 1)
    if good: c.arc(x,1244+b,16,0,pi); c.close_path(); g.fs('#7a1a2c',INK,6)
    else: c.move_to(x-16,1258+b); c.curve_to(x-6,1246+b,x+6,1246+b,x+16,1258+b); g.stroke(INK,6)
    w=.16*sin(TAU*t*.8); g.curve([(x-20,1122+b),(x-26,1098+b),(x-10+60*w,1078+b)],False); p=c.copy_path(); g.stroke(INK,32); c.append_path(p); g.stroke('#ff6fb5',17); g.curve([(x+22,1122+b),(x+30,1092+b),(x+20-60*w,1068+b)],False); p=c.copy_path(); g.stroke(INK,32); c.append_path(p); g.stroke('#ffb02e',17)
def ant(g,x,y,t,j,hat=0):
    c=g.c; b=5*abs(sin(TAU*t*2+j))
    for q in(-1,0,1):
        for s in(-1,1): c.move_to(x+q*13,y-8-b); c.line_to(x+q*20+8*sin(TAU*t*2+q*2+j+s),y+22); g.stroke(INK,6)
    g.ell(x-34,y-14-b,26,19); g.fs('#ff7a3d',INK,7); g.ell(x,y-14-b,17,14); g.fs('#ff7a3d',INK,7); g.circ(x+32,y-22-b,22); g.fs('#ff7a3d',INK,7); look(g,x+38,y-26-b,12,x+300,y); c.move_to(x+34,y-42-b); c.curve_to(x+36,y-62-b,x+50,y-64-b,x+56,y-60-b); g.stroke(INK,6)
def over(g,t,ox,oy,sc):
    c=g.c
    # ants carry a stolen piece across the floor once per loop
    u=(t/10+.35)%1; x=-260+1600*u; y=1838; b=5*abs(sin(TAU*t*2)); [ant(g,x+q*104,y,t,q) for q in(-1,0,1)]; c.save(); c.translate(x-4,y-88-b); c.rotate(.05*sin(TAU*t*.8)); c.scale(.62,.62); puff(g); c.restore(); g.text('SHHH!',x+6,y-90-b,38,'#ffffff',INK,7)
    if sc>=88:
        for i in range(10): a=pi*1.0+i*pi/9; r=1+.06*sin(TAU*t*2+i); x,y=X+232*r*cos(a),Y-10+222*r*sin(a); g.circ(x-9,y,13); g.fs('#fff3c9',INK,5); g.circ(x+10,y-3,14); g.fs('#fff8e2',INK,5); g.circ(x,y-3,11); g.fill('#fff8e2')
