from pc import *
from scenes.seeds import look
# joke: three cold chicks in winter woollies wait for the last feather, their blanket; mum watches from the branch above
X,Y,ROT=540,1165,62; PASSES=[100,80,62,58]; LIFT=250; LEAN=-34; SIDE=-1; HEAD=['BIRD TIME!','PAUSE IN THE NEST']
SAY="One more feather and this nest is cozy. Can you land it?"; VOICE='af_heart'; ROOT=220; SEQ=[0,4,7,9]
F=[(0,-188),(44,-150),(68,-84),(72,-10),(58,58),(26,104),(10,122),(9,186),(-9,186),(-10,122),(-30,100),(-62,50),(-74,-20),(-66,-92),(-38,-154)]
def shape(g): g.c.new_path(); g.curve(F)
def obj(g,t):
    c=g.c; c.save(); c.translate(-6,-16); shape(g); g.fill('#000000',.3); c.restore(); shape(g); g.gfs('#eafcff','#18a8c9',-150,150,INK,10)
    c.save(); shape(g); c.clip(); c.move_to(-90,-60); c.line_to(0,-10); c.line_to(90,-60); c.line_to(90,-130); c.line_to(0,-84); c.line_to(-90,-130); c.close_path(); g.fill('#ffd23f'); c.move_to(-90,20); c.line_to(0,66); c.line_to(90,20); c.line_to(90,-12); c.line_to(0,34); c.line_to(-90,-12); c.close_path(); g.fill('#ff6f91')
    for i in range(9):
        y=-128+i*27
        for s in(-1,1): c.move_to(0,y+30); c.line_to(s*84,y-14)
    g.stroke('#0b5d80',4,.45); c.restore()
    c.move_to(0,178); c.curve_to(6,60,-6,-40,0,-146); g.stroke(INK,13); c.move_to(0,178); c.curve_to(6,60,-6,-40,0,-146); g.stroke('#fff8e0',6); shape(g); g.stroke(INK,10)
NEST=[(116,1052),(150,1190),(250,1312),(400,1372),(540,1384),(680,1372),(830,1312),(930,1190),(964,1052),(800,1078),(540,1088),(280,1078)]
NS=[None]
def branch(g,p,w):
    for q,co in((12,INK),(0,'#6b4a5c')): g.curve(p,False); g.stroke(co,w+q)
    g.curve([(x,y-w*.2) for x,y in p],False); g.stroke('#8d6a7c',w*.22)
    g.curve([(x,y-w*.46) for x,y in p],False); g.stroke('#ffffff',w*.34)
def pine(g,x,y,k,co):
    for j in range(4): w=(56+j*34)*k; yy=y-(330-j*82)*k; g.poly([(x,yy-76*k),(x+w,yy+50*k),(x-w,yy+50*k)]); g.fill(co); g.poly([(x,yy-76*k),(x+w*.45,yy-18*k),(x+w*.16,yy-30*k),(x,yy-8*k),(x-w*.2,yy-30*k),(x-w*.45,yy-18*k)]); g.fill('#ffffff',.75)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#5a55b8','#ffc2a1',0,1250); c.fill(); g.glow(250,860,520,'#fff0b0',.8); g.circ(250,860,96); g.fill('#fff6cf')
    for i in range(24): g.circ(rnd(i,1)*W,rnd(i,2)*560,3+3*rnd(i,3)); g.fill('#ffffff',.6)
    g.curve([(-60,1300),(-40,1010),(200,960),(460,1040),(760,930),(1140,1010),(1140,1300)]); g.fill('#c9a3d6')
    for i,(x,k) in enumerate(((40,.9),(170,.7),(330,.8),(760,.8),(900,1),(1040,.8))): pine(g,x,1200+20*(i%2),k,'#8a7fc4')
    g.curve([(-60,1960),(-60,1180),(240,1130),(560,1190),(860,1120),(1140,1190),(1140,1960)]); g.grad('#eef2ff','#a9b4ea',1130,1920); c.fill()
    for i,(x,k) in enumerate(((60,1.25),(1020,1.3))): pine(g,x,1420,k,'#4c4a94')
    for x,y in((210,1720),(840,1700),(700,1800)): g.ell(x,y,190,34); g.fill('#ffffff',.6)
    branch(g,[(1140,1300),(900,1378),(600,1420),(300,1404),(-60,1470)],78); branch(g,[(1140,820),(1000,800),(860,806),(740,790)],34)
    g.shadow(540,1390,400,40,.45)
    # the nest goes on its own surface, because the chicks sit behind it
    n=G(); n.sf=C.ImageSurface(C.FORMAT_ARGB32,W,H); n.c=C.Context(n.sf); q=n.c
    for i in range(40): x=130+820*rnd(i,5); y=1050+300*rnd(i,6)*(1-abs(x-540)/520); s=1 if x>540 else -1; q.move_to(x,y); q.line_to(x+s*(50+60*rnd(i,7)),y-30+50*rnd(i,8)); n.stroke(INK,14); q.move_to(x,y); q.line_to(x+s*(50+60*rnd(i,7)),y-30+50*rnd(i,8)); n.stroke('#a8713f',7)
    n.curve(NEST); n.gfs('#b9814a','#6e4226',1050,1384,INK,11); q.save(); n.curve(NEST); q.clip()
    for i in range(170):
        x=80+920*rnd(i,11); y=1050+350*rnd(i,12); l=70+90*rnd(i,13); d=(x-540)/430*-.55+(rnd(i,14)-.5)*.7; a,b=l*cos(d),l*sin(d)
        q.move_to(x-a,y-b); q.curve_to(x-a/3,y-b/3+14,x+a/3,y+b/3+14,x+a,y+b); n.stroke(('#e0ab68','#8a5630','#c98f52','#5d371f','#f0c98c')[i%5],8)
    q.restore(); n.curve(NEST); n.stroke(INK,11)
    q.save(); q.translate(X,Y); q.rotate(math.radians(ROT)); n.curve([(x*1.24,y*1.12) for x,y in F]); n.fill('#4a2a1c'); n.curve(F); n.fill('#321a14'); q.restore(); NS[0]=n.sf
def chick(g,x,y,k,co,belly,hat,t,j,ox,oy,good):
    c=g.c; sh=0 if good else 2.5*sin(TAU*t*8+j); b=(-34*abs(sin(TAU*t*2+j)) if good else 5*sin(TAU*t+j*2)); bl=.12 if 1.4+j<t%5<1.53+j else 1
    c.save(); c.translate(x+sh,y+b); c.scale(k,k)
    for s in(-1,1): c.save(); c.translate(s*92,70); c.rotate(s*(-1.0-.4*sin(TAU*t*4) if good else .3)); g.ell(0,26,28,56); g.fs(co,INK,8); c.restore()
    g.curve([(-104,150),(-108,20),(-80,-62),(0,-98),(80,-62),(108,20),(104,150)]); g.fs(co,INK,9); g.ell(0,110,66,72); g.fill(belly)
    for s in(-1,1): look(g,s*40,-8,30,(ox-x)/k,(oy-y-b)/k,bl); g.ell(s*76,34,15,10); g.fill('#ff7f8f',.7)
    if good: g.poly([(-32,24),(0,8),(32,24),(0,72)]); g.fs('#ffb52e',INK,7); g.poly([(-18,28),(18,28),(0,58)]); g.fill('#a8283f')
    else: g.poly([(-24,24),(0,12),(24,24),(0,48)]); g.fs('#ffb52e',INK,7); c.move_to(-20,26); c.line_to(20,26); g.stroke(INK,4)
    if hat==0:
        c.arc(0,-56,80,pi,TAU); c.close_path(); g.fs('#ff4f64',INK,8)
        for q in(-40,0,40): c.move_to(q,-62); c.line_to(q*.7,-120+abs(q)*.4); g.stroke('#ff9aa5',8)
        g.rr(-90,-72,180,32,16); g.fs('#fff3e0',INK,7); g.circ(0,-144,26); g.fs('#fff3e0',INK,7)
    elif hat==1:
        c.arc(0,-14,102,pi*1.08,pi*1.92); g.stroke(INK,24); c.arc(0,-14,102,pi*1.08,pi*1.92); g.stroke('#ffe14d',12)
        for s in(-1,1): g.circ(s*98,-8,34); g.fs('#8a5cf0',INK,8); g.circ(s*98,-8,16); g.fill('#b796ff')
        for q in(-14,0,14): c.move_to(q*.4,-98); c.curve_to(q,-120,q*1.6,-130,q*2.2,-138); g.stroke(INK,7)
    else:
        g.rr(-88,62,176,36,18); g.fs('#23c18f',INK,8); g.rr(34,80,40,84,10); g.fs('#23c18f',INK,8); [(c.move_to(q,68),c.line_to(q,92),g.stroke('#ffffff',9)) for q in(-60,-20,20)]
        for q in(-1,0,1): c.save(); c.translate(q*16,-92); c.rotate(q*.6+.1*sin(TAU*t+q)); g.ell(0,-22,11,28); g.fs(co,INK,7); c.restore()
    c.restore()
def note(g,x,y,co,a): c=g.c; g.ell(x,y,17,13,-.3); g.fill(co,a); c.move_to(x+15,y-4); c.line_to(x+15,y-58); c.line_to(x+40,y-46); g.stroke(co,8,a)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95
    for i in range(2): x=(300+i*600+1300*t/10)%1300-110; y=(610,1010)[i]; [(g.circ(x+q*50,y-(20 if q==0 else 0),42 if q else 52),g.fill('#f3dcf2')) for q in(-1,0,1)]; g.rr(x-90,y+4,180,38,19); g.fill('#f3dcf2')
    # mum on the upper branch
    b=-12*abs(sin(TAU*t*2)) if good else 3*sin(TAU*t); mx,my=880,700+b
    c.save(); c.translate(mx+70,my+40); c.rotate(.5+.08*sin(TAU*t)); g.rr(0,-20,120,40,16); g.fs('#2b59b8',INK,8); c.restore()
    for q in(-20,20): c.move_to(mx+q,my+70); c.line_to(mx+q,792); g.stroke('#ff9d2e',9)
    g.ell(mx,my,94,88); g.fs('#3f7fe8',INK,9); g.ell(mx-26,my+30,56,50); g.fill('#ffd9b8')
    c.save(); c.translate(mx+36,my+14); c.rotate(-.9*abs(sin(TAU*t*3)) if good else .25+.05*sin(TAU*t)); g.ell(18,18,54,32); g.fs('#2b59b8',INK,8); c.restore()
    g.poly([(mx-82,my-26),(mx-134,my-6),(mx-82,my+12)]); g.fs('#ffb52e',INK,7); look(g,mx-42,my-28,25,ox,oy,.12 if 3.7<t%5<3.83 else 1)
    for q in range(3): c.save(); c.translate(mx-10+q*18,my-84); c.rotate(.2+q*.3); g.ell(0,-16,9,24); g.fs('#3f7fe8',INK,6); c.restore()
    # chicks, then the nest in front of them
    for a in((300,965,.92,'#ffd34d','#fff2b8',0,0),(780,965,.92,'#ff9d6b','#ffe3c8',2,2),(540,935,1,'#8fd6c4','#e6fff6',1,1)): chick(g,a[0],a[1],a[2],a[3],a[4],a[5],t,a[6],ox,oy,good)
    c.set_source_surface(NS[0],0,0); c.paint()
    if good:
        for i,x in enumerate((150,420,660)): note(g,x,720-60*((t*2+i/3)%1)+i%2*40,('#ffe14d','#ffffff','#ff8fb0')[i],1)
    for i in range(40): v=H/10*(1+i%2); g.circ((rnd(i,81)*W+30*sin(TAU*t/5+i))%W,(rnd(i,82)*H+v*t)%H,4+6*rnd(i,83)); g.fill('#ffffff',.85)
