from pc import *
X,Y,ROT=858,960,0; PASSES=[104,70,70,56]; LEAN=10; LIFT=40; HEAD=['FINISH 2027!','PAUSE WHEN IT FITS']
SAY='Three, two, one! Can you finish the year in time?'; VOICE='am_puck'; ROOT=262; SEQ=[0,5,9,7]
SLIDE=[(0,-690,-140),(2.4,90,60),(4.8,-690,-60),(7.4,90,0)]; WIN=3; TILT=10
SLIDE=[(0,-690,-150),(2.4,110,70),(4.9,-690,0),(7.5,110,-60)]; WIN=2
SEV=[(-104,-150),(104,-150),(104,-84),(10,150),(-72,150),(18,-80),(-104,-80)]
def shape(g): g.c.new_path(); g.poly(SEV)
def bulb(g,pts,t,on=1):
    n=0
    for (a,b),(c_,d) in zip(pts,pts[1:]+pts[:1]):
        k=max(1,int(math.hypot(c_-a,d-b)//44))
        for i in range(k): x,y=a+(c_-a)*i/k,b+(d-b)*i/k; g.circ(x*.86,y*.9,8); g.fill('#fffbe0' if (n+int(t*4))%2 else '#ffb347'); n+=1
def obj(g,t): g.glow(0,0,240,'#ffe14d',.55); g.poly(SEV); g.gfs('#ffe96b','#ff9a1f',-150,150,INK,11); bulb(g,SEV,t)
def digit(g,x,s):
    c=g.c; c.save(); c.translate(x,960)
    if s=='0': g.ell(0,0,112,154); g.gfs('#ff7fd0','#a83bff',-150,150,INK,11); g.ell(0,0,40,82); g.fs('#1a1140',INK,9)
    else:
        P=[(-106,-70),(-96,-130),(-30,-156),(50,-150),(104,-96),(96,-24),(40,40),(-4,84),(106,84),(106,150),(-108,150),(-108,96),(-20,8),(34,-50),(28,-88),(-10,-94),(-38,-60)]
        g.poly(P); g.gfs('#7fe6ff','#2f7bff',-150,150,INK,11)
    c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0a0830','#4a1f7a',0,1500); c.fill()
    for i in range(70): g.circ(rnd(i)*W,rnd(i,2)*1000,1.5+2.5*rnd(i,3)); g.fill('#ffffff',.6)
    for i in range(13):
        w=70+50*rnd(i,5); h=260+420*rnd(i,6); x=i*90-30; g.rr(x,1500-h,w,h+100,6); g.fill('#1a1345')
        for a in range(int(w//24)):
            for b in range(int(h//40)):
                if rnd(i*50+a,b+60)>.45: c.rectangle(x+9+a*23,1516-h+b*40,12,20); g.fill('#ffd875',.75)
    c.rectangle(0,1490,W,430); g.grad('#2a1a5e','#0d0a2c',1490,1920); c.fill()
    g.rr(60,1130,960,54,14); g.fs('#5a5f9a',INK,9)
    for x in(140,940): c.rectangle(x-16,1180,32,330); g.fs('#3d3f70',INK,8)
    for x,s in((222,'2'),(434,'0'),(646,'2')): digit(g,x,s)
def live(g,t,ox,oy,sc):
    c=g.c
    for i,(x,y,co,ph) in enumerate(((200,640,'#ff5f7a',0),(560,600,'#ffe14d',.33),(900,650,'#5ad1ff',.66),(380,700,'#8dff9e',.5),(740,690,'#ff9ff3',.16))):
        u=(t/2.5+ph)%1
        for k in range(16): a=k*TAU/16+i; r=150*(1-(1-u)**3); c.move_to(x+cos(a)*r*.72,y+sin(a)*r*.72+40*u*u); c.line_to(x+cos(a)*r,y+sin(a)*r+46*u*u); g.stroke(co,7,(1-u)*.95)
    for i in range(46): v=(1+i%2)*H/10; c.save(); c.translate((rnd(i,71)*W+30*sin(TAU*t/5+i))%W,(rnd(i,72)*H+v*t)%H); c.rotate(TAU*t/2.5+i); c.rectangle(-9,-5,18,10); g.fill(('#ff5f7a','#ffe14d','#5ad1ff','#8dff9e')[i%4],.85); c.restore()
