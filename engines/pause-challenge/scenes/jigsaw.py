from pc import *
X,Y,ROT=540,960,0; PASSES=[116,72,64,48]; LEAN=-9; LIFT=0; HEAD=['THE LAST PIECE!','PAUSE WHEN IT CLICKS']
SAY='One piece left. Can you make it click?'; VOICE='af_bella'; ROOT=247; SEQ=[0,5,-3,7]
SLIDE=[(0,-420,45),(2.3,420,-70),(4.4,-420,-30),(6.5,420,60),(8.2,-420,0)]
SLIDE=[(0,-420,45),(2.4,420,-60),(4.6,-420,0),(6.7,420,-32)]; WIN=2; TILT=6
S=105; Q=2*S
def edge(c,s):
    """one side from (-S,-S) to (S,-S) with a tab going out (s=-1) or in (s=1)"""
    c.line_to(-26,-S); c.curve_to(-16,-S+s*18,-46,-S+s*34,-40,-S+s*52); c.curve_to(-32,-S+s*80,32,-S+s*80,40,-S+s*52); c.curve_to(46,-S+s*34,16,-S+s*18,26,-S); c.line_to(S,-S)
def piece(g,sg):
    c=g.c; c.new_path(); c.move_to(-S,-S)
    for i in range(4): c.save(); c.rotate(i*pi/2); edge(c,sg[i]) if sg[i] else c.line_to(S,-S); c.restore()
    c.close_path()
SG=[-1,1,-1,1]
def shape(g): piece(g,SG)
def art(g):
    """the picture, drawn around the board centre"""
    c=g.c; c.rectangle(-540,-560,1080,1120); g.grad('#5a3fd0','#ff9a76',-420,160); c.fill(); g.glow(110,-150,330,'#fff0a8',.9); g.circ(110,-150,92); g.fill('#fff3b8')
    for x,y,k in((-250,-250,1),(230,-300,.8)): [(g.circ(x+q*52*k,y-(18 if q==0 else 0)*k,38*k),g.fill('#ffffff',.85)) for q in(-1,0,1)]
    g.poly([(-420,150),(-190,-150),(10,120),(150,-60),(430,170),(430,430),(-430,430)]); g.fill('#5b4aa8'); g.poly([(-262,-56),(-190,-150),(-118,-52),(-160,-70),(-190,-30),(-225,-66)]); g.fill('#ffffff'); g.poly([(98,6),(150,-60),(208,-10),(170,-14),(148,20),(124,-8)]); g.fill('#ffffff')
    g.curve([(-460,430),(-440,120),(-200,90),(20,150),(220,100),(450,140),(460,430)]); g.fill('#2f9d6b'); g.ell(20,290,330,96); g.fill('#58c8f0'); g.ell(60,275,150,18); g.fill('#ffffff',.5)
    for x,y,k in((-330,170,1),(-250,215,.8),(330,190,1.1),(250,150,.7)): 
        for j in range(3): g.poly([(x-56*k+j*9*k,y+(40-j*44)*k),(x,y-(50+j*44)*k),(x+56*k-j*9*k,y+(40-j*44)*k)]); g.fill('#146b4c')
    g.poly([(-20,250),(110,250),(84,284),(4,284)]); g.fill('#c9384a'); c.move_to(44,250); c.line_to(44,150); g.stroke('#5a2a1a',8); g.poly([(52,158),(52,240),(112,240)]); g.fill('#ffffff'); g.poly([(36,170),(36,240),(-12,240)]); g.fill('#ffe14d')
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#f4b56a','#c9783e',0,H); c.fill()
    for i in range(30): c.move_to(0,i*66+20*sin(i)); c.curve_to(360,i*66+30,700,i*66-24,W,i*66+10); g.stroke('#8a4a22',5,.18)
    g.shadow(560,1000,560,520,.55); g.rr(196,616,688,688,10); g.fs('#fff7e8',INK,10)
    c.save(); g.rr(540-3.14*S,960-3.14*S,6.28*S,6.28*S,4); c.clip(); c.translate(540,960); art(g)
    for i in range(-1,2):
        for j in range(-1,2):
            c.save(); c.translate(i*Q,j*Q); f=1 if (i+j)%2==0 else -1; piece(g,[-f,f,-f,f]); g.stroke(INK,5,.65); c.restore()
    piece(g,SG); g.grad('#9c5a30','#7a4220',-150,150); c.fill_preserve(); g.stroke(INK,9); c.restore()
    for x,y,r,co in((110,1370,.5,'#5b4aa8'),(985,1370,-.6,'#ff9a76'),(955,640,.9,'#2f9d6b')): c.save(); c.translate(x,y); c.rotate(r); c.scale(.6,.6); piece(g,[1,-1,1,-1]); g.fs(co,INK,12); c.restore()
def obj(g,t):
    c=g.c; c.save(); c.translate(12,18); piece(g,SG); g.fill('#000000',.35); c.restore(); c.save(); piece(g,SG); c.clip(); art(g); c.restore(); piece(g,SG); g.stroke('#ffffff',15,.9); piece(g,SG); g.stroke(INK,7)
def live(g,t,ox,oy,sc): g.glow(260+560*(.5+.5*sin(TAU*t/10)),700,320,'#ffffff',.14)
