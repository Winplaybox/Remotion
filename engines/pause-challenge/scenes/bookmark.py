from pc import *
from scenes.seeds import look
# joke: the fox bookmark ran out of his own story, so the hens on the other page throw a disco; he fits back in and they are busted. A bookworm in an apple reads along
X,Y,ROT=730,934,0; PASSES=[96,88,62,54]; LIFT=54; LEAN=16; SIDE=1; AMP=345; HEAD=['BOOK IT!','PAUSE ON HIS PAGE']
SAY="The fox ran off the page! Can you put him back?"; VOICE='am_puck'; ROOT=262; SEQ=[0,9,5,7]
def path(g):
    c=g.c; c.new_path(); c.move_to(-66,204); c.line_to(-66,-44); c.curve_to(-98,-62,-112,-92,-106,-126); c.curve_to(-108,-160,-106,-196,-94,-214); c.curve_to(-72,-206,-50,-190,-38,-172); c.curve_to(-14,-178,14,-178,38,-172); c.curve_to(50,-190,72,-206,94,-214); c.curve_to(106,-196,108,-160,106,-126); c.curve_to(112,-92,98,-62,66,-44)
    c.line_to(66,54); c.curve_to(98,46,112,10,122,-34); c.curve_to(172,14,176,132,66,146); c.line_to(66,204); c.line_to(0,158); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; c.save(); c.translate(*((4,6) if good else (14,22))); path(g); g.fill('#2a0f2e',.3); c.restore()
    path(g); g.fs('#ff8a2b',INK,10); c.save(); path(g); c.clip(); c.rectangle(-120,-220,300,430); g.grad('#ffa53d','#f2661d',-210,200); c.fill()
    # tail tip, ears, cheeks, waistcoat
    c.move_to(90,-50); c.line_to(180,-50); c.line_to(180,42); c.line_to(140,26); c.line_to(122,46); c.line_to(104,24); c.line_to(88,34); c.close_path(); g.fill('#fff6e6')
    for s in(-1,1): g.poly([(s*90,-196),(s*96,-142),(s*58,-172)]); g.fill('#5b2440'); c.move_to(s*120,-104); c.curve_to(s*70,-112,s*34,-92,0,-62); c.line_to(0,-20); c.line_to(s*120,-30); c.close_path(); g.fill('#fff6e6')
    c.rectangle(-70,-40,136,260); g.fill('#1fa39a')
    for i in range(6): c.rectangle(-70,-12+i*44,136,14); g.fill('#ffe08a',.55)
    g.poly([(-40,-44),(40,-44),(0,44)]); g.fill('#fff6e6'); c.restore()
    c.move_to(66,54); c.line_to(66,146); g.stroke(INK,8); c.move_to(-66,-44); c.curve_to(-30,-26,30,-26,66,-44); g.stroke(INK,7)
    for s in(-1,1):
        if good: c.arc(s*44,-112,20,pi*1.1,pi*1.9); g.stroke(INK,9)
        else: look(g,s*44,-116,23,-dx,60,.12 if 2.6<t%5<2.73 else 1)
        g.ell(s*76,-80,13,9); g.fill('#ff8c94',.8)
    g.ell(0,-84,14,10); g.fill(INK)
    if good: c.arc(0,-70,17,0,pi); c.close_path(); g.fs('#8a1f38',INK,5)
    else: g.ell(0,-58,8,10); g.fs('#8a1f38',INK,5)
    # small arms and a brass button
    g.circ(0,66,9); g.fs('#ffcf3f',INK,5); g.circ(0,106,9); g.fs('#ffcf3f',INK,5); w=.5*sin(TAU*t*2) if not good else 0
    for s in(-1,1): c.save(); c.translate(s*52,18); c.rotate(-s*(.5+w*s)); c.move_to(0,0); c.line_to(-s*8,50); g.stroke(INK,30); c.move_to(0,0); c.line_to(-s*8,50); g.stroke('#ff9a35',14); c.restore()
def tree(g,x,y,k,co): 
    g.c.rectangle(x-9*k,y-20*k,18*k,34*k); g.fs('#8a5636',INK,5)
    for q in range(3): w=(62-14*q)*k; b=y-18*k-q*42*k; g.poly([(x-w,b),(x,b-74*k),(x+w,b)]); g.fs(co,INK,6)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.fill('#8c6fd6')
    # patchwork quilt
    pal=('#a78bea','#7a5cc8','#c79af0','#6b4db8','#f0a6c8')
    for j in range(11):
        for i in range(6):
            x,y=i*180,j*180-20; k=int(rnd(i+j*7,3)*5); c.rectangle(x,y,180,180); g.fill(pal[k])
            m=(i+j*2)%4
            if m==0: [(g.circ(x+45+a*45,y+45+b*45,9),g.fill('#ffffff',.25)) for a in range(3) for b in range(3)]
            if m==1: g.poly([(x+90,y+34),(x+146,y+90),(x+90,y+146),(x+34,y+90)]); g.fill('#ffffff',.17)
            if m==2: [(c.move_to(x+20+q*35,y+16),c.line_to(x+20+q*35,y+164),g.stroke('#ffffff',7,.15)) for q in range(5)]
            if m==3: [(g.ell(x+90+34*cos(q*TAU/5),y+90+34*sin(q*TAU/5),22,22),g.fill('#ffffff',.18)) for q in range(5)]
    c.set_dash([16,13])
    for i in range(1,6): c.move_to(i*180,0); c.line_to(i*180,H); g.stroke('#fff0ff',4,.6)
    for j in range(11): c.move_to(0,j*180-20); c.line_to(W,j*180-20); g.stroke('#fff0ff',4,.6)
    c.set_dash([]); q=C.LinearGradient(0,380,0,680); q.add_color_stop_rgba(0,.2,.08,.42,.55); q.add_color_stop_rgba(1,.2,.08,.42,0); c.set_source(q); c.rectangle(0,0,W,680); c.fill()
    # book
    g.rr(34,606,1012,742,30); g.fill('#2a0f4a',.4); g.rr(28,592,1024,742,30); g.gfs('#c7344f','#8c1c40',590,1330,INK,11)
    for q in range(4): g.rr(52+q*3,606,976-q*6,712-q*7,16); g.fs('#fff3dc','#c9a987',4)
    for s in(-1,1): c.move_to(540,622); c.curve_to(540+s*60,594,540+s*300,602,540+s*476,612); c.line_to(540+s*476,1290); c.curve_to(540+s*300,1280,540+s*60,1272,540,1304); c.close_path(); g.fs('#fffaf0',INK,8)
    # right page: moonlit wood
    c.save(); g.rr(574,650,414,560,26); c.clip(); c.rectangle(570,640,430,580); g.grad('#2d6e8e','#8fd6b0',640,1210); c.fill(); g.circ(906,716,40); g.fill('#fff3b8')
    g.curve([(540,1240),(540,1010),(680,966),(840,1004),(1020,960),(1020,1240)]); g.fs('#3f9d72',INK,6); g.curve([(540,1260),(540,1130),(700,1106),(860,1128),(1020,1090),(1020,1260)]); g.fs('#63c27c',INK,6); c.restore()
    c.save(); g.rr(574,650,414,560,26); c.clip(); tree(g,606,1012,1,'#2a7f66'); tree(g,934,1000,1.15,'#256f62'); tree(g,968,1130,.9,'#37987a'); c.restore(); g.rr(574,650,414,560,26); g.stroke(INK,8)
    g.text('THEN HE CAME BACK.',714,1247,30,'#6a2c4a',INK,0)
    # left page: barn wall for the disco, and the story
    g.rr(92,650,414,400,26); g.gfs('#54206e','#a83a86',650,1050,INK,8)
    c.save(); g.rr(96,654,406,392,23); c.clip()
    for i in range(7): c.move_to(92+i*62,650); c.line_to(92+i*62,960); g.stroke('#3a1452',5,.6)
    for i in range(8):
        for j in range(2): c.rectangle(88+i*54,960+j*48,54,48); g.fs(('#ffd84d','#ff6fa8','#5fe0e8')[(i+j)%3],INK,4)
    c.restore()
    for j,l in enumerate(('THE FOX WAS GONE,','SO THE HENS THREW','A DANCE PARTY.')): g.text(l,299,1096+j*50,42,'#6a2c4a',INK,0)
    for s in(-1,1): c.move_to(540,622); c.curve_to(540+s*16,800,540+s*16,1100,540,1304); c.line_to(540+s*34,1290); c.curve_to(540+s*46,1100,540+s*46,800,540+s*34,610); c.close_path(); g.fill('#b98c6a',.25)
    c.move_to(540,622); c.line_to(540,1304); g.stroke(INK,7)
    # cocoa and a cookie on the quilt
    g.shadow(250,1850,170,40,.35); g.circ(250,1790,128); g.fs('#ff7f9f',INK,10); g.circ(250,1790,98); g.fs('#7a4426',INK,7)
    g.shadow(810,1860,200,40,.35); g.circ(810,1800,140); g.fs('#fff6e6',INK,10); g.circ(810,1800,108); g.stroke('#5fc9c0',8)
    for x,y,k in((772,1776,1),(858,1826,2)):
        c.save(); g.curve([(x+(66 if not(k==2 and i in(1,2)) else 38)*cos(i*TAU/14),y+(66 if not(k==2 and i in(1,2)) else 38)*sin(i*TAU/14)) for i in range(14)]); g.gfs('#f0b25c','#c9782f',y-66,y+66,INK,8); [(g.ell(x+40*rnd(i,k)**.5*cos(i*1.1),y+44*rnd(i,k)**.5*sin(i*1.1),9,7),g.fill(('#ff5f7a','#5b2a1c','#5b2a1c')[i%3])) for i in range(6)]; c.restore()
def hen(g,x,y,k,j,t,ox,oy,sc,co):
    c=g.c; good=sc>=95; near=sc>55; d=0 if near else 1; b=-34*abs(sin(TAU*t*1+j*.7))*d; r=.2*sin(TAU*t*1+j)*d; c.save(); c.translate(x,y+b); c.rotate(r); c.scale(k,k)
    for s in(-1,1): c.move_to(s*20,58); c.line_to(s*22,92-b*0); c.line_to(s*36,94); g.stroke(INK,14); c.move_to(s*20,58); c.line_to(s*22,92); c.line_to(s*36,94); g.stroke('#ffb02e',6)
    for q in(-1,0,1): g.ell(q*17,-88-(6 if q==0 else 0),13,19); g.fs('#ff3f55',INK,6)
    g.curve([(0,-86),(44,-66),(56,-14),(74,30),(48,68),(0,76),(-48,68),(-74,30),(-56,-14),(-44,-66)]); g.fs(co,INK,8)
    for s in(-1,1): a=s*(-.9 if good else -.5+.7*sin(TAU*t*1+j)*d); c.save(); c.translate(s*58,8); c.rotate(a); g.ell(s*24,0,32,17); g.fs('#fff3dc',INK,7); c.restore()
    if j==1 and not near: # party shades on the lead hen
        for s in(-1,1): g.rr(-22+s*23,-54,44,30,12); g.fs('#2a1454',INK,5); c.move_to(s*23-8,-44); c.line_to(s*23+4,-48); g.stroke('#5fe0e8',5)
    else: [look(g,s*22,-38,19 if near else 16,ox-x,oy-y,.12 if 2.4+j<t%5<2.53+j else 1) for s in(-1,1)]
    if near: g.poly([(-14,-20),(14,-20),(0,-8)]); g.fs('#ffb02e',INK,5); g.poly([(-12,2),(12,2),(0,-10)]); g.fs('#ff8a1f',INK,5)
    else: g.poly([(-14,-18),(14,-18),(0,4)]); g.fs('#ffb02e',INK,5)
    c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; near=sc>55
    # fairy lights over the bed
    for i in range(11): x=-10+i*110; 
    c.move_to(-20,548); [c.curve_to(-20+q*220+60,596,-20+q*220+160,596,-20+(q+1)*220,548) for q in range(5)]; g.stroke(INK,7)
    for i in range(15): x=22+i*74; u=((x+20)%220)/220; y=548+4*36*u*(1-u); on=.45+.55*(good or .5+.5*sin(TAU*t*.6+i*2.1)); co=('#ffe14d','#ff8fc0','#7de8ff','#9dff9a')[i%4]; g.glow(x,y+16,46,co,.6*on); g.ell(x,y+16,11,15); g.fs(co,INK,5)
    # disco in the barn
    c.save(); g.rr(96,654,406,392,23); c.clip()
    for i in range(6):
        a=TAU*t/10*(1)+i*TAU/6; q=a%TAU; c.move_to(299,708); c.line_to(299+620*cos(a),708+620*sin(a)); c.line_to(299+620*cos(a+.2),708+620*sin(a+.2)); c.close_path(); g.fill(('#ffe14d','#5fe0e8','#ff9ad0')[i%3],.10 if near else .3)
    for i in range(10): 
        if not near: u=(t*.4+rnd(i,5))%1; g.circ(110+380*rnd(i,6),680+330*u,6); g.fill(('#ffe14d','#5fe0e8','#ffffff')[i%3],.9*(1-u))
    c.move_to(299,650); c.line_to(299,676); g.stroke(INK,8); g.circ(299,710,37); g.fs('#c9d8ff',INK,7); c.save(); g.circ(299,710,33); c.clip()
    for a in range(-3,4):
        for b in range(-3,4): 
            xx=299+a*15+((t*.4*15)%15); c.rectangle(xx-6,710+b*14-5,12,11); g.fill(('#ffffff','#8fa4e8','#ff9ad0','#7de8ff')[(a*3+b*5+int(t*2))%4],.85)
    c.restore(); c.restore()
    hen(g,166,914,.78,0,t,ox,oy,sc,'#ffe3b0'); hen(g,434,914,.78,2,t,ox,oy,sc,'#f0a874'); hen(g,299,946,.92,1,t,ox,oy,sc,'#ffffff')
    # fireflies in the wood and the empty shape in his page
    for i in range(9): x=600+360*rnd(i,11)+16*sin(TAU*t*.3+i); y=690+430*rnd(i,12)+14*sin(TAU*t*.2+i*2); a=.5+.5*sin(TAU*t*.4+i*1.4); g.glow(x,y,26,'#fff27a',.7*a); g.circ(x,y,5); g.fill('#fffbd0',a)
    c.save(); c.translate(X,Y); path(g); g.fill('#143a4a',.72); c.restore()
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; near=sc>55
    if good:
        c.save(); c.translate(299,782); c.rotate(-.05); g.poly([(-30,34),(6,34),(-4,70)]); g.fs('#ffffff',INK,8); g.rr(-138,-42,276,84,40); g.fs('#ffffff',INK,9); g.poly([(-24,30),(2,30),(-4,60)]); g.fill('#ffffff'); g.text('BUSTED!',0,0,60,'#d92b5c',INK,0); c.restore()
    # bookworm in the apple, bottom-right corner of the book
    x,y=968,1290; b=(-18*abs(sin(TAU*t*2)) if good else 5*sin(TAU*t*.4)); g.shadow(x-6,1374,120,18,.4)
    pts=[(x-8,1240),(x+24,1200+b*.4),(x-14,1160+b*.7),(x+2,1120+b)]; g.curve(pts,False); p=c.copy_path(); g.stroke(INK,64); c.append_path(p); g.stroke('#b6ef5a',46)
    for q,(a,d) in enumerate(pts[1:3]): c.move_to(a-17,d); c.line_to(a+17,d+4); g.stroke('#7fbf32',6)
    g.circ(x,1106+b,50); g.gfs('#cbfa74','#8fd63c',1050,1156,INK,9)
    for s in(-1,1): c.move_to(x+s*16,1062+b); c.curve_to(x+s*20,1040+b,x+s*30,1034+b,x+s*36,1030+b+4*sin(TAU*t*.8)); g.stroke(INK,7); g.circ(x+s*37,1029+b+4*sin(TAU*t*.8),8); g.fs('#ff7f9f',INK,4); look(g,x+s*21,1102+b,21,ox,oy,.12 if 3.0<t%5<3.13 else 1); g.circ(x+s*21,1102+b,25); g.stroke('#e0405a',6)
    if good: c.arc(x,1130+b,13,0,pi); c.close_path(); g.fs('#3a5a10',INK,5)
    else: g.ell(x,1136+b,6,7 if near else 4); g.fs('#3a5a10',INK,4)
    g.curve([(x-6,1236),(x+44,1218),(x+88,1256),(x+82,1326),(x+40,1374),(x-4,1364),(x-46,1374),(x-90,1326),(x-94,1256),(x-50,1218)]); g.gfs('#ff5f63','#c92340',1220,1370,INK,10); g.ell(x-58,1270,11,22,.5); g.fill('#ffffff',.6); g.ell(x+2,1240,30,10); g.fs('#6a1028',INK,5)
    # cocoa: marshmallows turn slowly, steam curls
    for i in range(3): a=TAU*t/10+i*TAU/3; g.c.save(); c.translate(250+46*cos(a),1790+46*sin(a)); c.rotate(a*1+i); g.rr(-24,-20,48,40,14); g.fs('#fff8f0',INK,6); c.restore()
    if sc>=88:
        for i in range(12): a=i*TAU/12+.2; r=1+.07*sin(TAU*t*2+i); x,y=X+10+196*r*cos(a),Y-6+258*r*sin(a); q=15; c.move_to(x,y-q); c.curve_to(x+3,y-3,x+3,y-3,x+q,y); c.curve_to(x+3,y+3,x+3,y+3,x,y+q); c.curve_to(x-3,y+3,x-3,y+3,x-q,y); c.curve_to(x-3,y-3,x-3,y-3,x,y-q); c.close_path(); g.fs('#fff27a',INK,5)
