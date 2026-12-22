from pc import *
X,Y,ROT=540,1000,0; PASSES=[96,80,72,52]; LIFT=170; LEAN=26; HEAD=['SAVE THE FISH!','PAUSE IN THE WATER']
SAY='Quick, save the fish! Pause when he is back in the bowl.'; VOICE='am_puck'; ROOT=277; SEQ=[0,2,7,5]
SLIDE=[(0,-410,-120),(2,410,55),(4.1,-410,-60),(6.6,410,0)]; WIN=3; TILT=12
P=[(-120,0),(-70,-62),(20,-80),(96,-46),(132,4),(96,54),(20,84),(-70,62)]
def shape(g): g.c.new_path(); g.curve([(-84,-16),(-60,-66),(20,-88),(100,-50),(136,4),(100,58),(20,90),(-60,70),(-84,22),(-150,74),(-162,0),(-150,-70)])
def obj(g,t):
    f=10*sin(TAU*t*3); g.curve([(-70,0),(-150,-74+f),(-162,0),(-150,74+f)]); g.gfs('#ffb13d','#ff7a1f',-80,80,INK,8)
    shape(g); g.gfs('#ffb84a','#ff6a1f',-88,90,INK,9)
    for x in(-20,44): g.c.move_to(x,-76); g.c.curve_to(x+26,-30,x+26,30,x,78); g.stroke('#ffc070',14)
    g.curve([(-6,10),(-46,40),(-20,52),(22,26)]); g.fs('#ffd06a',INK,6); g.circ(92,-14,24); g.fs('#ffffff',INK,6); g.circ(98,-14,12); g.fill(INK); g.circ(102,-19,4); g.fill('#ffffff'); g.ell(130,20,8,10); g.fs('#c93a2a',INK,5)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ffc36b','#ff8f8f',0,1450); c.fill()
    for i in range(7):
        for j in range(12): g.circ(80+i*155+(j%2)*76,60+j*125,14); g.fill('#ffffff',.18)
    g.rr(70,560,210,280,16); g.fs('#fff7e8',INK,8); g.curve([(110,780),(150,680),(190,730),(230,640),(250,780)]); g.fill('#58c4a7'); g.circ(150,630,24); g.fill('#ffd23f')
    c.rectangle(0,1410,W,510); g.grad('#4e7ad9','#2c3f97',1410,1920); c.fill(); c.rectangle(0,1410,W,26); g.fill('#7fa3ff')
    g.shadow(540,1435,400,50,.5)
    c.arc(540,1040,372,-pi*.31,pi*1.31); c.close_path(); g.fs('#d9f5ff',INK,10)
    c.save(); c.arc(540,1040,362,-pi*.31,pi*1.31); c.close_path(); c.clip(); c.rectangle(100,850,900,700); g.grad('#74d8ff','#2b87e0',850,1410); c.fill()
    g.curve([(150,1420),(200,1330),(400,1310),(600,1330),(800,1305),(930,1420)]); g.fill('#ffd98a')
    for i in range(26): g.circ(230+rnd(i)*620,1335+rnd(i,2)*70,8+8*rnd(i,3)); g.fill(('#ff8f6b','#ffffff','#7d8cff')[i%3])
    for x in(300,770):
        for k in range(3): c.move_to(x+k*22,1360); c.curve_to(x-40+k*22,1280,x+50+k*22,1220,x+k*26,1140-k*20); g.stroke('#26a36b',15)
    c.restore(); g.rr(740,1268,100,90,10); g.fs('#c98ae8',INK,7); g.poly([(728,1270),(790,1200),(852,1270)]); g.fs('#8f56c9',INK,7); g.rr(772,1306,36,52,14); g.fill(INK)
def live(g,t,ox,oy,sc):
    c=g.c; c.move_to(196,858)
    for i in range(24): c.line_to(196+i*30,856+9*sin(i*.8+TAU*t))
    g.stroke('#ffffff',9,.8)
    for i in range(8): u=(t/5+rnd(i))%1; g.circ(300+480*rnd(i,5)+12*sin(TAU*(t+i)),1300-420*u,7+8*rnd(i,6)); g.stroke('#ffffff',4,.8*(1-u))
def over(g,t,ox,oy,sc):
    c=g.c; c.arc(540,1040,330,pi*.86,pi*1.14); g.stroke('#ffffff',22,.45); g.rr(296,690,488,46,23); g.fs('#eefbff',INK,9)
    if sc<60 and oy<900:
        for i in range(3): g.ell(ox-60+i*50,oy+130+40*((t*2+i/3)%1),7,11); g.fill('#7fd9ff')
