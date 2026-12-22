from pc import *
D=10; X,Y,ROT=540,1120,0; LEVEL='EASY'; HEAD=['FEED THE PUPPY!','PAUSE AT HIS MOUTH']
SAY="Merry Christmas, puppy! Pause when the bone fits."; ROOT=247; SEQ=[0,4,5,7]; TURNS=-1
KEYS=[(0,-350,-330,60),(1.3,-90,30,-35),(2.6,-370,220,-100),(3.8,60,190,-150),(4.8,370,-80,-215),(5.6,40,-300,-290),(7.1,0,0,-360),(8.4,-220,250,-350)]
def shape(g):
    p=[(-105,-32),(-108,-70),(-150,-84),(-184,-52),(-172,-8),(-172,8),(-184,52),(-150,84),(-108,70),(-105,32),(0,30),(105,32),(108,70),(150,84),(184,52),(172,8),(172,-8),(184,-52),(150,-84),(108,-70),(105,-32),(0,-30)]
    g.c.new_path(); g.curve(p)
def obj(g,t):
    g.glow(0,0,240,'#ffffff',.3); shape(g); g.gfs('#ffffff','#e9d6b8',-80,80,INK,9); g.c.move_to(-86,-12); g.c.line_to(70,-12); g.stroke('#ffffff',9); g.c.move_to(-70,14); g.c.line_to(90,14); g.stroke('#cdb48f',6,.7)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0f5a5e','#1d8f7a',0,1450); c.fill()
    for i in range(12):
        for j in range(15): c.move_to(i*100+(j%2)*50,j*100+20); c.line_to(i*100+(j%2)*50,j*100+44); c.move_to(i*100+(j%2)*50-12,j*100+32); c.line_to(i*100+(j%2)*50+12,j*100+32); g.stroke('#ffffff',4,.12)
    # fireplace
    c.rectangle(190,560,700,900); g.fs('#a24a3a')
    for r in range(18):
        for i in range(-1,8): a,b=max(196,190+i*100+(r%2)*50),min(884,284+i*100+(r%2)*50); (g.rr(a,568+r*50,b-a,42,6),g.fill('#c8684f',.75)) if b>a else 0
    g.rr(130,540,820,70,14); g.fs('#6d3b22'); g.curve([(260,1460),(260,1000),(400,800),(540,760),(680,800),(820,1000),(820,1460)],False); c.close_path(); g.fs('#2a1118')
    g.glow(540,1250,420,'#ff8a2b',.8)
    for x,co in((230,'#e63b5a'),(390,'#ffffff'),(690,'#ffffff'),(850,'#e63b5a')):
        o='#ffffff' if co!='#ffffff' else '#e63b5a'; g.curve([(x-34,620),(x+34,620),(x+34,720),(x+72,752),(x+58,792),(x+6,786),(x-32,750)]); g.fs(co); g.rr(x-42,598,84,42,14); g.fs(o)
    c.move_to(-20,470)
    for i in range(23): c.line_to(i*52-20,500+26*sin(i*.9)); 
    g.stroke('#1f7a45',34)
    c.rectangle(0,1440,W,480); g.grad('#b0703f','#6d3d25',1440,1920); c.fill()
    for i in range(5): c.move_to(0,1520+i*95); c.line_to(W,1520+i*95); g.stroke('#4a2618',5,.4)
    g.ell(540,1610,500,130); g.fs('#fff0dc',INK,8); g.ell(540,1610,430,104); g.stroke('#e63b5a',12)
def live(g,t,ox,oy,sc):
    c=g.c
    for i in range(23): co=('#ff5f7a','#ffe14d','#6fe3ff')[i%3]; g.glow(i*52-20,512+26*sin(i*.9),40,co,.35+.45*sin(TAU*t+i*2)**2); g.circ(i*52-20,512+26*sin(i*.9),10); g.fill(co)
    for i in range(7):
        x=300+i*80; h=(150+90*rnd(i))*(1+.15*sin(TAU*t*3+i*2)); 
        for q,co in((1,'#ff6a1f'),(.6,'#ffc02e')): c.move_to(x-46*q,1450); c.curve_to(x-60*q,1450-h*q*.5,x-8,1450-h*q*.6,x+10*sin(TAU*t*2+i),1450-h*q); c.curve_to(x+14,1450-h*q*.6,x+60*q,1450-h*q*.5,x+46*q,1450); c.close_path(); g.fill(co,.9)
    B,L,P='#e9a45c','#fff0dc','#b8692f'; b=5*sin(TAU*t); wag=.5*sin(TAU*t*3)
    g.shadow(540,1690,330,50,.5)
    c.save(); c.translate(750,1570); c.rotate(-.7+wag); g.ell(0,-80,32,100); g.fs(B); g.ell(0,-150,20,28); g.fill(L); c.restore()
    g.curve([(350,1680),(350,1420),(430,1250),(650,1250),(730,1420),(730,1680)]); g.gfs('#f0b06a','#d08a44',1250,1680); g.ell(540,1500,110,160); g.fill(L)
    for s in(-1,1): g.ell(540+s*170,1650,85,54); g.fs(B); g.rr(540+s*82-46,1470,92,210,44); g.fs(B); g.ell(540+s*82,1672,58,32); g.fs(L)
    g.curve([(400,1270),(540,1300),(680,1270),(700,1330),(540,1375),(380,1330)]); g.fs('#e63b5a'); g.poly([(620,1330),(690,1320),(710,1460),(640,1470)]); g.fs('#c2183b')
    for s in(-1,1): c.save(); c.translate(540+s*205,905+b); c.rotate(s*(-.18+.08*sin(TAU*t*2))); g.ell(s*20,110,68,150); g.fs(P); c.restore()
    g.curve([(330,1010+b),(380,850+b),(540,790+b),(700,850+b),(750,1010+b),(700,1190+b),(540,1260+b),(380,1190+b)]); g.gfs('#f5bb78','#dd964d',790,1260)
    g.curve([(500,800+b),(580,800+b),(575,960+b),(540,1000+b),(505,960+b)]); g.fill(L); g.ell(540,1120+b,150,110); g.fill(L)
    # hat
    g.curve([(400,850+b),(440,740+b),(560,650+b),(700,690+b),(640,760+b),(680,850+b)]); g.fs('#e63b5a'); g.rr(380,822+b,320,56,28); g.fs('#ffffff'); g.circ(705,695+b,36); g.fs('#ffffff')
    an=math.atan2(oy-980,ox-540); bl=.1 if 2.4<t%5<2.52 else 1
    for s in(-1,1): g.ell(540+s*98,965+b,46,52*bl); g.fs('#ffffff',INK,6); (g.circ(540+s*98+20*cos(an),965+b+20*sin(an),26*bl),g.fill(INK),g.circ(540+s*98+20*cos(an)+9,955+b+20*sin(an),8*bl),g.fill('#ffffff')); g.ell(540+s*160,1060+b,30,18); g.fill('#ff8f7a',.7)
    g.ell(540,1040+b,42,30); g.fs(INK); g.ell(530,1030+b,12,7); g.fill('#ffffff',.7)
    g.curve([(460,1105+b),(540,1085+b),(620,1105+b),(590,1170+b),(540,1200+b),(490,1170+b)]); g.fs('#7a1f2e'); g.ell(540,1172+b,36,26); g.fill('#ff7f93')
