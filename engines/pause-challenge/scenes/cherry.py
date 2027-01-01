from pc import *
X,Y,ROT=540,700,0; PASSES=[88,88,64,60]; LIFT=50; LEAN=30; SIDE=1; HEAD=['CHERRY ON TOP!','PAUSE WHEN IT LANDS']
SAY="It's not dessert without the cherry! Pause when it lands."; VOICE='am_michael'; ROOT=294; SEQ=[0,4,7,5]
SLIDE=[(0,400,70),(2.9,-400,0),(6,400,-70),(8,-400,50)]; WIN=1; TILT=14
def shape(g): g.c.new_path(); g.circ(0,22,92)
def obj(g,t):
    c=g.c; c.move_to(4,-50); c.curve_to(20,-110,50,-140,96,-150); g.stroke(INK,22); c.move_to(4,-50); c.curve_to(20,-110,50,-140,96,-150); g.stroke('#4f8f3a',11); g.ell(66,-112,46,20,.35); g.fs('#5fc46a',INK,7)
    g.circ(0,22,92); r=C.RadialGradient(-30,-14,8,0,22,96); r.add_color_stop_rgba(0,*hx('#ff7f8f')); r.add_color_stop_rgba(.5,*hx('#e81f45')); r.add_color_stop_rgba(1,*hx('#a80f35')); c.set_source(r); c.fill_preserve(); g.stroke(INK,10); g.ell(-36,-16,18,26,.6); g.fill('#ffffff',.85)
    for s in(-1,1): g.circ(s*26,26,8); g.fill(INK); g.ell(s*48,46,10,6); g.fill('#ff9db0')
    c.move_to(-14,44); c.curve_to(-8,58,8,58,14,44); g.stroke(INK,6)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#8ce8e0','#ffb8d8',0,1450); c.fill()
    for i in range(9): c.rectangle(i*240-120,0,120,1440); g.fill('#ffffff',.2)
    c.rectangle(0,1420,W,500); g.fill('#ffffff'); 
    for i in range(10):
        for j in range(5):
            if (i+j)%2: c.rectangle(i*120-60,1440+j*110,120,110); g.fill('#ff6f9c',.55)
    c.rectangle(0,1410,W,34); g.fs('#ff6f9c',INK,8)
    g.shadow(540,1450,330,44,.45); g.rr(400,1390,280,46,20); g.fs('#dff6ff',INK,8); g.rr(510,1290,60,120,10); g.fs('#dff6ff',INK,8)
    for x,co,co2 in((400,'#ffd6e6','#ff9ec2'),(680,'#c9f2d6','#86d6a4'),(540,'#fff3d0','#f5d58c')): g.circ(x,1010,152); g.gfs(co,co2,860,1160,INK,9)
    g.curve([(396,880),(440,800),(540,772),(640,800),(684,880),(660,960),(620,920),(590,1010),(540,930),(500,1000),(462,920),(424,965)]); g.fs('#6b3420',INK,9); g.ell(478,836,34,14,-.5); g.fill('#ffffff',.35)
    g.poly([(220,1030),(860,1030),(700,1300),(380,1300)]); g.c.set_source_rgba(*hx('#e3f8ff',.88)); c.fill_preserve(); g.stroke(INK,10); g.poly([(270,1070),(330,1070),(430,1270),(400,1270)]); g.fill('#ffffff',.8)
    for i in range(6): g.ell(330+i*84,1130+(i%2)*60,30,22); g.fill(('#ff9ec2','#fff0b8','#a7e6bd')[i%3],.8)
    c.save(); c.translate(760,850); c.rotate(.42); g.rr(-24,-190,48,330,14); g.fs('#f0b35a',INK,8); [ (c.move_to(-24,-150+k*50),c.line_to(24,-120+k*50),g.stroke('#b8762b',6)) for k in range(5)]; c.restore()
    for x,y,k in((372,790,1),(708,790,1),(540,800,1.25)): 
        for dx,dy,r in((-54,16,46),(54,16,46),(0,-14,58)): g.circ(x+dx*k,y+dy*k,r*k); g.fs('#ffffff',INK,8)
        for dx,dy,r in((-54,16,43),(54,16,43),(0,-14,55),(0,24,50)): g.circ(x+dx*k,y+dy*k,(r-1)*k); g.fill('#ffffff')
    for i in range(34): a=rnd(i,3)*TAU; c.save(); c.translate(400+280*rnd(i,1),806+120*rnd(i,2)); c.rotate(a); g.rr(-13,-4,26,9,4); g.fill(('#ff4d6d','#5ad1ff','#ffd23f','#58d68d','#a66bff')[i%5]); c.restore()
def live(g,t,ox,oy,sc):
    for i in range(12):
        s=max(0,sin(TAU*t/2.5+i*1.7)); x,y=80+rnd(i,51)*920,560+rnd(i,52)*760
        if not 200<x<880 or y<650: g.c.move_to(x-26*s,y); g.c.line_to(x+26*s,y); g.c.move_to(x,y-26*s); g.c.line_to(x,y+26*s); g.stroke('#ffffff',8,.9*s)
