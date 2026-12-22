from pc import *
X,Y,ROT=540,985,0; PASSES=[90,64,80,66]; LIFT=-150; LEAN=0; SIDE=1; HEAD=['WIN THE GAME!','PAUSE ON THE HOOP']
SAY='Last shot of the game! Pause when the ball is in the hoop.'; VOICE='af_heart'; ROOT=220; SEQ=[0,3,5,7]
SLIDE=[(0,400,-130),(1.9,-400,-55),(3.8,400,0),(6.3,-400,85),(8.2,400,0)]
SLIDE=[(0,400,-130),(2.1,-400,-55),(4.2,400,0),(6.7,-400,75)]; WIN=2; TILT=40
def shape(g): g.c.new_path(); g.circ(0,0,118)
def obj(g,t):
    c=g.c; g.circ(0,0,118); r=C.RadialGradient(-40,-46,10,0,0,125); r.add_color_stop_rgba(0,*hx('#ffb45e')); r.add_color_stop_rgba(1,*hx('#e0661c')); c.set_source(r); c.fill_preserve(); g.stroke(INK,10)
    c.save(); g.circ(0,0,112); c.clip(); c.move_to(-120,0); c.line_to(120,0); c.move_to(0,-120); c.line_to(0,120); g.stroke(INK,8)
    for s in(-1,1): g.circ(s*150,0,98); g.stroke(INK,8)
    c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#120d33','#3a1d6e',0,1500); c.fill()
    for r in range(7):
        for i in range(15): x=i*80+(r%2)*40; y=800+r*86; co=('#ff5f7a','#5ad1ff','#ffd23f','#8f7bff','#58d68d')[int(rnd(i,r)*5)]; g.circ(x,y-34,21); g.fill(('#c98a5b','#f0c49a','#8a5a3a')[int(rnd(i,r+20)*3)],.55); g.rr(x-32,y-12,64,80,26); g.fill(co,.42)
    c.rectangle(0,700,W,720); g.fill('#120d33',.35)
    c.rectangle(0,1400,W,520); g.grad('#e79a55','#a85a2a',1400,1920); c.fill()
    for i in range(14): c.move_to(540+(i-7)*70,1400); c.line_to(540+(i-7)*200,1920); g.stroke('#8a4420',4,.35)
    g.ell(540,1720,420,110); g.stroke('#ffffff',10,.8)
    g.rr(170,560,740,500,26); g.fs('#f4f7ff',INK,12); g.rr(196,586,688,448,16); g.stroke('#ff4d5e',12); g.rr(400,740,280,210,10); g.stroke('#ff4d5e',12)
    c.rectangle(500,1060,80,60); g.fs('#8d93ad',INK,8)
def live(g,t,ox,oy,sc):
    c=g.c
    for s in(-1,1): 
        c.save(); c.translate(540+s*430,520); c.rotate(-s*.35+.12*sin(TAU*t/5+s)); c.move_to(0,0); c.line_to(-190,1000); c.line_to(190,1000); c.close_path(); g.grad('#ffffff','#7f6bff',0,1000); g.c.set_source_rgba(1,1,1,.07); c.fill(); c.restore()
    for i in range(8):
        if rnd(i+int(t*6)%30,40)>.75: g.glow(rnd(i,41)*W,760+rnd(i,42)*560,46,'#ffffff',.7)
    g.ell(540,1066,150,34); g.stroke('#b8321f',16)
def over(g,t,ox,oy,sc):
    c=g.c; sw=8*sin(TAU*t/2)+(14*sin(TAU*t*2) if sc>60 else 0)
    for i in range(7):
        x=540-150+i*50; c.move_to(x,1084); c.line_to(540-84+min(i+1,6)*28+sw,1270); c.move_to(x,1084); c.line_to(540-84+max(i-1,0)*28+sw,1270)
    g.stroke('#ffffff',7,.95)
    for k in(1,2): c.move_to(540-150+22*k+sw*k/3,1084+62*k); c.line_to(540+150-22*k+sw*k/3,1084+62*k); g.stroke('#ffffff',6,.9)
    c.save(); c.translate(540,1066); c.scale(1,34/150); c.new_sub_path(); c.arc(0,0,150,0,pi); c.restore(); g.stroke(INK,30); c.save(); c.translate(540,1066); c.scale(1,34/150); c.new_sub_path(); c.arc(0,0,150,0,pi); c.restore(); g.stroke('#ff5a2b',18)
