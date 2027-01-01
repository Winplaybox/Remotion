from pc import *
X,Y,ROT=540,735,0; PASSES=[100,72,80,48]; LIFT=90; LEAN=-28; HEAD=['PARTY TIME!','PAUSE WHEN IT LANDS']
SAY='New year, new hat! Pause when it lands on the penguin.'; VOICE='af_heart'; ROOT=233; SEQ=[0,4,5,9]
SLIDE=[(0,-400,90),(2,400,-60),(4,-400,60),(6,400,0),(9,-400,0)]
SLIDE=[(0,-400,95),(2,400,-60),(4.2,-400,55),(7,400,0)]; WIN=3; TILT=16
def shape(g): g.c.new_path(); g.poly([(0,-138),(104,92),(-104,92)])
def obj(g,t):
    c=g.c; shape(g); g.gfs('#ff7fd0','#8a3bff',-138,92,INK,10); c.save(); shape(g); c.clip()
    for i in range(4): c.move_to(-130,-60+i*62); c.line_to(130,-110+i*62); g.stroke('#ffe14d',19)
    c.restore(); shape(g); g.stroke(INK,10)
    for i in range(5): g.circ(-92+i*46,94,24); g.fs('#5ad1ff',INK,7)
    for i in range(8): a=i*TAU/8+.2*sin(TAU*t); c.move_to(0,-140); c.line_to(46*cos(a),-140+46*sin(a)); g.stroke(INK,16); c.move_to(0,-140); c.line_to(44*cos(a),-140+44*sin(a)); g.stroke('#ffe14d',9)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#123a7a','#8fd8f5',0,1400); c.fill()
    for j,co in enumerate(('#7dffb8','#9d8bff')):
        for i in range(40): x=i*28; y=480+j*90+60*sin(i*.25+j*2); c.rectangle(x,y,28,170); q=C.LinearGradient(0,y,0,y+170); q.add_color_stop_rgba(0,*hx(co,0)); q.add_color_stop_rgba(.7,*hx(co,.3)); q.add_color_stop_rgba(1,*hx(co,0)); c.set_source(q); c.fill()
    g.poly([(-40,1420),(90,1010),(220,1160),(330,980),(480,1420)]); g.fill('#d9f4ff'); g.poly([(90,1010),(220,1160),(180,1420),(120,1420)]); g.fill('#a8dcf2'); g.poly([(640,1420),(790,1040),(900,1150),(1000,960),(1140,1420)]); g.fill('#d9f4ff'); g.poly([(1000,960),(1140,1420),(960,1420)]); g.fill('#a8dcf2')
    g.curve([(-100,1950),(-80,1420),(300,1390),(700,1420),(1160,1380),(1180,1950)]); g.gfs('#ffffff','#bfe6f7',1390,1920,'#ffffff',2)
    c.move_to(-20,560); [c.line_to(i*60-20,560+44*sin(i*pi/9)) for i in range(20)]; g.stroke(INK,7)
    for i in range(18): x=i*60+10; y=562+44*sin((i+.5)*pi/9); g.poly([(x-24,y),(x+24,y),(x,y+58)]); g.fs(('#ff5f7a','#ffe14d','#5ad1ff','#8dff9e')[i%4],INK,6)
def live(g,t,ox,oy,sc):
    c=g.c; b=4*sin(TAU*t); g.shadow(540,1560,270,40,.35)
    for i in range(30): v=H/10*(1+i%2); g.circ((rnd(i,81)*W+20*sin(TAU*t/5+i))%W,(rnd(i,82)*H+v*t)%H,5+5*rnd(i,83)); g.fill('#ffffff',.9)
    for s in(-1,1): g.ell(540+s*92,1540,86,36); g.fs('#ffa62b',INK,8)
    for s in(-1,1): c.save(); c.translate(540+s*225,1130+b); c.rotate(-s*(.5+.35*sin(TAU*t*2))); g.ell(s*20,110,46,146); g.fs('#22305c',INK,9); c.restore()
    g.curve([(330,1530),(312,1180+b),(350,900+b),(440,800+b),(540,776+b),(640,800+b),(730,900+b),(768,1180+b),(750,1530)]); g.gfs('#36498a','#1c2850',780,1530,INK,10)
    g.curve([(400,1520),(380,1260+b),(400,1060+b),(410,940+b),(470,890+b),(540,936+b),(610,890+b),(670,940+b),(680,1060+b),(700,1260+b),(680,1520)]); g.fill('#ffffff')
    an=math.atan2(oy-980,ox-540); bl=.1 if 3.1<t%5<3.22 else 1
    for s in(-1,1): g.ell(540+s*70,980+b,32,38*bl); g.fs('#ffffff',INK,6); g.circ(540+s*70+13*cos(an),980+b+15*sin(an),17*bl); g.fill(INK); g.circ(540+s*70+13*cos(an)+6,973+b+15*sin(an),5*bl); g.fill('#ffffff'); g.ell(540+s*118,1050+b,24,15); g.fill('#ff9db0',.8)
    g.poly([(490,1030+b),(590,1030+b),(540,1092+b)]); g.fs('#ffa62b',INK,8)
    g.curve([(360,1150+b),(540,1186+b),(720,1150+b),(730,1206+b),(540,1246+b),(350,1206+b)]); g.fs('#ff4d6d',INK,8); g.poly([(430,1220+b),(500,1230+b),(490,1360+b),(420,1350+b)]); g.fs('#d92a50',INK,8)
