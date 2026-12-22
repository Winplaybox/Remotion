from pc import *
D=10; X,Y,ROT=540,930,0; LEVEL='MEDIUM'; HEAD=['HELP SANTA!','PAUSE WHEN IT LANDS']
SAY='Help Santa! Pause when the gift fits the chimney.'; ROOT=294; SEQ=[0,-3,5,7]; TURNS=1
KEYS=[(0,380,-60,-50),(1.2,60,-110,25),(2.4,-370,-170,90),(3.7,-70,60,150),(5,-350,330,200),(6.1,10,-230,280),(7.6,0,0,360),(8.8,300,330,420)]
def shape(g): g.c.new_path(); g.rr(-125,-105,250,220,20)
def obj(g,t):
    g.glow(0,0,250,'#ffffff',.25); g.rr(-125,-105,250,220,20); g.gfs('#ff5d6c','#c2183b',-105,115,INK,9)
    for i in range(4):
        for j in range(3): g.circ(-95+i*63,-62+j*66,8); g.fill('#ffffff',.35)
    g.c.rectangle(-22,-102,44,214); g.fill('#ffe14d'); g.c.rectangle(-122,-16,244,40); g.fill('#ffe14d'); g.rr(-125,-105,250,220,20); g.stroke(INK,9)
    for s in(-1,1): g.ell(s*38,-58,42,24,s*-.55); g.fs('#fff3a0',INK,7)
    g.circ(0,-46,18); g.fs('#ffd23f',INK,7)
def house(g,x,y,w,h,col,i):
    c=g.c; c.rectangle(x,y,w,h); g.fill(col); g.poly([(x-40,y+10),(x+w/2,y-w*.45),(x+w+40,y+10)]); g.fs('#ffffff',INK,6)
    for j in range(2):
        for k in range(2): g.rr(x+w*(.2+.4*j),y+50+k*110,w*.22,70,8); g.fs('#ffd875' if (i+j+k)%3 else '#5a5f9a',INK,5)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0c1445','#5a4fa8',0,1500); c.fill()
    for i in range(90): g.circ(rnd(i)*W,rnd(i,2)*1100,1.5+3*rnd(i,3)); g.fill('#ffffff',.3+.6*rnd(i,4))
    g.glow(810,760,420,'#fff3c4',.5); g.circ(810,760,165); g.fill('#fff6d6')
    for x,y,r in((760,710,26),(860,800,36),(780,840,18)): g.circ(x,y,r); g.fill('#ecdcae')
    house(g,-60,1130,300,500,'#3b3277',0); house(g,850,1150,300,500,'#3b3277',1)
    g.curve([(-100,1900),(-100,1390),(150,1350),(420,1410),(700,1360),(980,1400),(1200,1340),(1200,2000)]); g.fill('#cfd9ff')
    # roof
    g.poly([(-80,1660),(330,1290),(750,1290),(1160,1660),(1160,1960),(-80,1960)]); g.gfs('#a2394a','#5e1d3b',1290,1800,INK,9)
    for r in range(7):
        y=1330+r*78
        for i in range(-1,16): c.new_sub_path(); c.arc(i*80+(r%2)*40,y,40,0,pi); g.stroke('#3b1030',5,.45)
    g.curve([(250,1340),(300,1270),(540,1250),(790,1270),(840,1350),(760,1380),(700,1340),(610,1390),(520,1340),(430,1390),(350,1340)]); g.fs('#ffffff',INK,8)
    # chimney
    c.rectangle(390,1080,300,240); g.gfs('#c8604a','#93382f',1080,1320,INK,9)
    for r in range(5):
        for i in range(-1,5):
            x=390+i*76+(r%2)*38; a,b=max(396,x),min(684,x+70)
            if b>a: g.rr(a,1088+r*46,b-a,38,5); g.fill('#e07d62',.65)
    g.rr(360,1040,360,62,14); g.fs('#8a332d',INK,9); g.curve([(350,1056),(380,1010),(540,1000),(700,1010),(732,1056),(690,1076),(640,1050),(580,1084),(520,1050),(450,1082),(400,1052)]); g.fs('#ffffff',INK,8)
def live(g,t,ox,oy,sc):
    c=g.c
    for i in range(12): g.glow(rnd(i,11)*W,520+rnd(i,12)*300,14,'#ffffff',.5+.5*sin(TAU*t/2+i))
    # sleigh loops across the moon once per video
    x=-200+1480*((t/D+.35)%1); y=700+30*sin(TAU*t/2.5); S='#1a1440'
    c.save(); c.translate(x,y); c.move_to(-90,26); c.curve_to(-70,46,40,46,64,16); g.stroke(S,8); g.curve([(-84,10),(-90,-40),(-50,-14),(20,-14),(52,-32),(46,14)]); g.fill(S); g.circ(-14,-40,25); g.fill(S); g.circ(-10,-72,16); g.fill(S); g.poly([(-26,-80),(4,-80),(-24,-108)]); g.fill(S)
    for j in range(3):
        rx=130+j*78; ry=-4+8*sin(TAU*t*1.2+j); g.ell(rx,ry,28,13); g.fill(S); g.circ(rx+34,ry-22,10); g.fill(S)
        for s in(-1,1): c.move_to(rx+s*18,ry+8); c.line_to(rx+s*18+14*sin(TAU*t*1.2+j+s),ry+36); g.stroke(S,6)
        c.move_to(rx+34,ry-30); c.line_to(rx+26,ry-54); c.move_to(rx+32,ry-42); c.line_to(rx+44,ry-54); g.stroke(S,4)
    c.move_to(50,-8); c.line_to(300,-8); g.stroke(S,3); c.restore()
    for i in range(60):
        v=(1+i%2)*H/D; g.circ((rnd(i,21)*W+26*sin(TAU*t/5+i))%W,(rnd(i,22)*H+v*t)%H,3+6*rnd(i,23)); g.fill('#ffffff',.75)
