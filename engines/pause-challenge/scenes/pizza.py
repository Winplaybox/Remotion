from pc import *
D=10; X,Y,ROT=540,940,0; LEVEL='HARD'; HEAD=['FINISH THE PIZZA!','PAUSE WHEN IT FITS']
SAY='Can you finish the pizza? One slice. One perfect moment.'; ROOT=233; SEQ=[0,5,3,7]; TURNS=2
# the slice pivots on its middle; the gap points to the upper right
A0,A1,R=-88,-38,372; AM=math.radians((A0+A1)/2); PX,PY=230*cos(AM),230*sin(AM); X,Y=X+PX,Y+PY; CX,CY=540,940
KEYS=[(0,-520,480,-90),(1.1,-120,130,20),(2.1,120,300,110),(3.2,-60,-40,205),(4.4,-480,80,300),(5.6,-300,560,420),(6.6,60,150,520),(7.5,190,-60,615),(8.4,0,0,720),(9.0,-250,60,770),(9.6,-460,330,700)]
def wedge(g,r):
    a,b=math.radians(A0),math.radians(A1); g.c.new_path(); g.c.move_to(-PX,-PY); g.c.arc(-PX,-PY,r,a,b); g.c.close_path()
def shape(g): wedge(g,R)
def tops(g,sel,ox=0,oy=0):
    for i in range(46):
        a=360*rnd(i,1)-180; r=70+240*rnd(i,2)**.7; d=(a-(A0+A1)/2+180)%360-180; w=25; ins=abs(d)<w-math.degrees(46/r); out=abs(d)>w+math.degrees(46/r)
        if not(ins if sel else out): continue
        x,y=ox+r*cos(math.radians(a)),oy+r*sin(math.radians(a))
        if i%3==0: g.circ(x,y,36); g.fs('#d43a2c',INK,5); [(g.circ(x+18*cos(k*2+i),y+18*sin(k*2+i),5),g.fill('#8f1f1a')) for k in range(3)]; g.circ(x-10,y-12,8); g.fill('#ff8a70',.6)
        elif i%3==1: g.circ(x,y,17); g.stroke(INK,17); g.circ(x,y,17); g.stroke('#4a3b57',9)
        else: g.ell(x,y,28,13,a); g.fs('#3fa34d',INK,4)
    if sel:
        for a,r in((-63,300),(-52,215),(-72,190)): x,y=ox+r*cos(math.radians(a)),oy+r*sin(math.radians(a)); g.circ(x,y,36); g.fs('#d43a2c',INK,5); g.circ(x-10,y-12,8); g.fill('#ff8a70',.6)
def obj(g,t):
    c=g.c; c.save(); c.translate(10,16); wedge(g,R); g.fill('#000000',.3); c.restore()
    wedge(g,R); g.fs('#d98a3d',INK,9); wedge(g,R-44); g.fill('#ffcf4d'); tops(g,1,-PX,-PY)
    a,b=math.radians(A0+4),math.radians(A1-4); c.arc(-PX,-PY,R-20,a,b); g.stroke('#f2b469',14)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.fill('#f6ead7')
    for i in range(10):
        for j in range(17):
            if i%2: c.rectangle(i*120-60,j*120,120,120); g.fill('#d9304a',.5)
            if j%2: c.rectangle(i*120-60,j*120,120,120); g.fill('#d9304a',.5)
    c.rectangle(0,0,W,H); rg=C.RadialGradient(540,940,300,540,940,1150); rg.add_color_stop_rgba(0,1,.9,.6,.15); rg.add_color_stop_rgba(1,.12,.03,.12,.75); c.set_source(rg); c.fill()
    g.shadow(CX+20,CY+50,520,500,.6); g.circ(CX,CY,432); g.gfs('#c98a52','#8a5330',500,1380,INK,10)
    for r in(400,330,250,160): g.circ(CX,CY,r); g.stroke('#6d3d25',4,.3)
    c.move_to(CX,CY); c.arc(CX,CY,R,math.radians(A1),math.radians(A0+360)); c.close_path(); g.fs('#d98a3d',INK,9)
    c.arc(CX,CY,R-20,math.radians(A1+4),math.radians(A0+356)); g.stroke('#f2b469',14)
    c.move_to(CX,CY); c.arc(CX,CY,R-44,math.radians(A1),math.radians(A0+360)); c.close_path(); g.fill('#ffcf4d')
    for i in range(50):
        a=math.radians(A1+6+(298)*rnd(i,31)); r=60+250*rnd(i,32); g.ell(CX+r*cos(a),CY+r*sin(a),20*rnd(i,33)+8,10,rnd(i,34)*3); g.fill('#fff0a0',.55)
    tops(g,0,CX,CY); c.move_to(CX+(R)*cos(math.radians(A1)),CY+R*sin(math.radians(A1))); c.line_to(CX,CY); c.line_to(CX+R*cos(math.radians(A0)),CY+R*sin(math.radians(A0))); g.stroke(INK,9)
    # drink and napkin
    g.circ(130,1330,96); g.fs('#ffffff',INK,8); g.circ(130,1330,76); g.fill('#7a2a1c'); 
    for x,y,r in((110,1310,.3),(155,1345,.8)): c.save(); c.translate(x,y); c.rotate(r); g.rr(-22,-22,44,44,10); g.fill('#ffffff',.45); c.restore()
def live(g,t,ox,oy,sc):
    c=g.c
    for i in range(5):
        u=(t/D*2+i/5)%1; x=CX-190+i*95+30*sin(TAU*(u+i*.3)); y=CY+60-420*u; g.glow(x,y,90+60*u,'#ffffff',.22*sin(pi*u))
