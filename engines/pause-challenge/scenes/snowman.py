from pc import *
from scenes.seeds import look
# joke: the only nose in town is a carrot and a rabbit already has a bib and a fork ready; the pebble mouth turns from sad to happy with the fit
X,Y,ROT=560,985,0; PASSES=[90,82,76,52]; LIFT=40; LEAN=-16; SIDE=1; AMP=340; HEAD=['NOSE IT!','PAUSE ON HIS FACE']
SAY="He lost his nose! Fix it before the bunny eats it."; VOICE='am_michael'; ROOT=208; SEQ=[0,5,9,7]
P=[(-104,-62),(-60,-78),(0,-60),(80,-36),(160,-6),(196,16),(180,34),(100,44),(10,62),(-60,76),(-108,56),(-126,0)]
def shape(g): g.c.new_path(); g.curve(P)
def obj(g,t):
    c=g.c; c.save(); c.translate(6,18); shape(g); g.fill('#0e2a55',.3); c.restore(); shape(g); g.gfs('#ffb347','#f2571d',-78,76,INK,10)
    c.save(); shape(g); c.clip(); g.curve([(-130,30),(-20,34),(100,18),(210,10),(200,90),(-130,100)]); g.fill('#d93f12',.45)
    for x,a,b in((-66,-70,-26),(-20,60,22),(30,-52,-20),(80,44,16),(118,-24,-2)): c.move_to(x,a); c.curve_to(x+10,(a*2+b)/3,x+10,(a+2*b)/3,x+2,b); g.stroke('#b8380f',8)
    c.move_to(-90,-40); c.curve_to(-50,-58,0,-44,40,-34); g.stroke('#ffe0a0',11,.9); c.restore(); shape(g); g.stroke(INK,10)
def fir(g,x,y,k,co,hi):
    for j in range(4): w=(50+j*30)*k; yy=y-(310-j*78)*k; g.poly([(x,yy-80*k),(x+w,yy+46*k),(x-w,yy+46*k)]); g.fill(co); g.poly([(x,yy-80*k),(x+w*.4,yy-24*k),(x,yy-8*k),(x-w*.4,yy-24*k)]); g.fill(hi)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0a1440','#1f5f86',0,1200); c.fill()
def carved(g):
    c=g.c; c.save(); c.translate(X,Y); shape(g); g.fill('#5b86bd',.75); c.restore()
AU=(('#39ffb0',640,0,1),('#5ad1ff',560,2,-1),('#c07bff',700,4,1))
def bunny(g,x,y,t,ox,oy,sc,good):
    c=g.c; bl=.12 if 2.1<t%5<2.23 else 1; b=3*sin(TAU*t*.8); near=abs(ox-x)<230 and not good
    if near: b-=26
    g.shadow(x,1376,130,22,.35); c.save(); c.translate(x,y+b)
    for s in(-1,1): c.save(); c.translate(s*36,-84); c.rotate(s*(.16+(1.25 if good else 0))+.05*sin(TAU*t*(1)+s)); g.ell(0,-66,27,78); g.fs('#d9b08a',INK,9); g.ell(0,-62,12,54); g.fill('#ff9fb4'); c.restore()
    g.curve([(-100,150),(-96,50),(0,20),(96,50),(100,150)]); g.fs('#c99a72',INK,9); g.ell(0,-24,98,86); g.fs('#d9b08a',INK,9); g.ell(0,14,52,36); g.fill('#fff0dc')
    for s in(-1,1): look(g,s*40,-36,28,ox-x,oy-y-b,bl)
    g.poly([(-13,-4),(13,-4),(0,11)]); g.fs('#ff6f8f',INK,5)
    if good: c.arc(0,46,18,pi*1.15,pi*1.85); g.stroke(INK,6); 
    else:
        c.arc(0,16,22,0,pi); c.close_path(); g.fs('#8a1f38',INK,6); g.rr(-10,17,20,15,3); g.fill('#ffffff'); u=(t*1)%1; g.ell(28,30+44*u,7,11); g.fs('#8fe0ff',INK,4)
    # bib with a carrot on it
    g.poly([(-58,62),(58,62),(48,138),(0,154),(-48,138)]); g.fs('#ffffff',INK,8); c.save(); c.translate(0,106); c.rotate(.5); g.poly([(-12,-22),(12,-22),(0,30)]); g.fs('#ff8a2e',INK,5); c.restore()
    # fork
    c.save(); c.translate(-96,84); c.rotate(-.18+(.12*sin(TAU*t*4) if near else .06*sin(TAU*t*.8))+(-.8 if good else 0)); c.move_to(0,40); c.line_to(0,-70)
    for q in(-18,0,18): c.move_to(q,-118); c.line_to(q,-76)
    c.move_to(-18,-76); c.line_to(18,-76); p=c.copy_path(); g.stroke(INK,20); c.append_path(p); g.stroke('#dfe8f7',9); g.circ(0,10,24); g.fs('#d9b08a',INK,8); c.restore(); c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; k=sc/100; bl=.12 if 3.4<t%5<3.53 else 1
    for i in range(46): u=.5+.5*sin(TAU*t*(.4 if i%2 else .8)+i); g.circ(rnd(i,1)*W,rnd(i,2)*900,2+3*rnd(i,3)); g.fill('#ffffff',.25+.7*u)
    # northern lights: vertical ribbons that wave
    for co,y0,ph,s in AU:
        for i in range(37): x=i*30; yy=y0+70*sin(i*.22+ph+s*TAU*t/5)+26*sin(i*.5+TAU*t/10*2+ph); h=250+70*sin(i*.9+ph+TAU*t*.4); gr=C.LinearGradient(0,yy-h,0,yy+40); gr.add_color_stop_rgba(0,*hx(co,0)); gr.add_color_stop_rgba(.8,*hx(co,.26+.16*k)); gr.add_color_stop_rgba(1,*hx(co,0)); c.set_source(gr); c.rectangle(x,yy-h,30.5,h+40); c.fill()
    for i,(x,kk) in enumerate(((30,1.1),(170,.8),(930,.85),(1050,1.15))): fir(g,x,1190,kk,'#0d2c4e','#2d6a8c')
    g.curve([(-60,1960),(-60,1190),(250,1140),(560,1170),(850,1130),(1140,1190),(1140,1960)]); g.gfs('#dff3ff','#7fa8dc',1140,1920,INK,9)
    for x,y in((160,1700),(880,1740),(560,1840)): g.ell(x,y,180,30); g.fill('#ffffff',.5)
    # body and scarf tail
    hp=-16*abs(sin(TAU*t*2)) if good else 0; tl=.02*sin(TAU*t*.4)
    c.save(); c.translate(0,hp); g.ell(540,1420,350,190); c.save(); c.rectangle(0,1100,W,282); c.clip(); g.gfs('#ffffff','#a9c8ee',1230,1400,INK,10); c.restore(); c.new_path()
    # twig arms
    for s in(-1,1):
        a=-.5-(.5*abs(sin(TAU*t*2)) if good else .06*sin(TAU*t*.8)); x0,y0=540+s*258,1290; x1,y1=x0+s*120*cos(a),y0+150*sin(a)
        if s<0:
            for w,co in((26,INK),(12,'#8a5a3a')): c.move_to(x0,y0); c.line_to(x1,y1); c.move_to(x0+s*70*cos(a),y0+88*sin(a)); c.line_to(x0+s*70*cos(a)-s*4,y0+88*sin(a)-54); g.stroke(co,w)
    # head
    g.ell(540,975,318,292); g.gfs('#ffffff','#b5d3f4',700,1270,INK,11); c.save(); g.ell(540,975,312,286); c.clip(); g.ell(610,1050,330,300); g.fill('#ffffff',.0); g.ell(400,800,90,44,-.6); g.fill('#ffffff'); g.curve([(230,1120),(400,1240),(640,1262),(840,1130),(860,1300),(220,1300)]); g.fill('#8fb6e4',.45); c.restore()
    for s in(-1,1): g.ell(540+s*214,1050,46,30); g.fill('#ff9ab8',.65+.2*k)
    # coal eyes that follow the carrot
    for s in(-1,1):
        ex,ey=540+s*112,868; a=math.atan2(oy-ey,ox-ex); g.ell(ex,ey,50,56*bl); g.fs('#2a2346',INK,8)
        if bl==1: g.circ(ex+20*cos(a),ey+22*sin(a),19); g.fill('#ffffff'); g.circ(ex-18*cos(a),ey-20*sin(a)-4,8); g.fill('#ffffff',.6)
        br=(30*k-16); c.move_to(ex-46,ey-82-(br if s<0 else 0)*.5+(-10 if s>0 and not good else 0)+(14 if s<0 and not good else 0)); c.line_to(ex+46,ey-82-(br if s>0 else 0)*.5+(14 if s>0 and not good else 0)+(-10 if s<0 and not good else 0)); g.stroke('#6b4630',16)
    m=2*k-1 if not good else 1
    for i in range(7): u=(i-3)/3; g.circ(540+u*128,1158-34*m*(u*u)+ (10*m),17); g.fs('#2a2346',INK,5); g.circ(540+u*128-5,1152-34*m*(u*u)+10*m,5); g.fill('#ffffff',.6)
    carved(g)
    # bucket hat
    c.save(); c.translate(540,712+(-26*abs(sin(TAU*t*2)) if good else 0)); c.rotate(-.09+tl); g.poly([(-150,-134),(150,-134),(190,24),(-190,24)]); g.gfs('#ff5470','#b81f55',-134,24,INK,10); c.move_to(-178,-24); c.line_to(178,-24); g.stroke('#ffd84a',16); g.rr(-206,8,412,36,18); g.fs('#ff7f92',INK,9); c.move_to(-112,-104); c.line_to(-130,-50); g.stroke('#ffffff',14,.6)
    g.curve([(-150,-134),(-110,-162),(-40,-150),(20,-168),(100,-152),(150,-134),(110,-118),(60,-126),(0,-112),(-70,-124)]); g.fs('#ffffff',INK,8); c.restore()
    # scarf
    g.curve([(276,1222),(400,1280),(540,1296),(680,1280),(804,1222),(822,1276),(700,1344),(540,1360),(380,1344),(258,1276)]); g.fs('#ffb52e',INK,10)
    for q in range(8): x=312+q*65; y=1262+58*(1-((x-540)/270)**2); c.move_to(x-6,y-20); c.line_to(x+6,y+30); g.stroke('#e0457a',15)
    c.restore()
    # sign
    g.rr(92,1240,26,140,6); g.fs('#8a5a3a',INK,8); c.save(); c.translate(106,1232); c.rotate(-.07+.012*sin(TAU*t*.8)); g.rr(-96,-62,192,124,14); g.fs('#e8b878',INK,9); g.text('NOT A',0,-24,46,INK,INK,0); g.text('SNACK!',0,26,48,'#c8283f',INK,0); c.restore()
    bunny(g,930,1236,t,ox,oy,sc,good)
def over(g,t,ox,oy,sc):
    c=g.c
    for i in range(44): v=H/10*(1+i%2); g.circ((rnd(i,81)*W+30*sin(TAU*t/5+i))%W,(rnd(i,82)*H+v*t)%H,4+6*rnd(i,83)); g.fill('#ffffff',.85)
    if sc>=88:
        for i in range(12): a=pi*1.02+(i%6)*.17 if i<6 else pi*1.98-(i%6)*.17; r=372+22*sin(TAU*t*2+i); x,y=540+r*cos(a),960+r*.98*sin(a); c.save(); c.translate(x,y); [(c.move_to(-14*cos(q),-14*sin(q)),c.line_to(14*cos(q),14*sin(q))) for q in(0,pi/3,2*pi/3)]; p=c.copy_path(); g.stroke(INK,13); c.append_path(p); g.stroke('#8ff3ff',6); c.restore()
