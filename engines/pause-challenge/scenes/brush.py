from pc import *
from scenes.seeds import look
# joke: the brushes are a boy band with paint hairdos, the lead singer is missing; the rainbow on the canvas paints itself as the fit grows
X,Y,ROT=540,985,0; PASSES=[112,70,68,50]; LIFT=70; LEAN=-46; SIDE=-1; HEAD=['BRUSH FIT!','PAUSE IN THE JAR']
SAY="The brush band needs a lead singer! Can you drop him in?"; VOICE='af_bella'; ROOT=294; SEQ=[0,7,9,5]
B=[(-46,-112),(-66,-150),(-56,-196),(-22,-222),(26,-262),(24,-214),(56,-186),(66,-146),(46,-112)]
def path(g):
    c=g.c; c.new_path(); g.curve(B,False); c.line_to(46,-52); c.curve_to(66,20,52,60,34,120); c.curve_to(26,170,28,210,0,214); c.curve_to(-28,210,-26,170,-34,120); c.curve_to(-52,60,-66,20,-46,-52); c.close_path()
def shape(g): path(g)
def brush(g,hair,wood,dk,style=0,ox=0,oy=0,mood='sing',bl=1,shades=False):
    c=g.c
    if style: 
        c.move_to(-46,-52); c.line_to(46,-52); c.curve_to(66,20,52,60,34,120); c.curve_to(26,170,28,210,0,214); c.curve_to(-28,210,-26,170,-34,120); c.curve_to(-52,60,-66,20,-46,-52); c.close_path(); g.gfs(wood,dk,-52,214,INK,9)
        if style==1:
            for q in range(5): a=pi+q*pi/4; g.circ(46*cos(a),-128+40*sin(a),32); g.fs(hair,INK,8)
            g.rr(-46,-150,92,50,6); g.fill(hair)
        elif style==2: g.poly([(-46,-108),(-70,-196),(-34,-168),(-18,-226),(6,-172),(40,-220),(42,-164),(74,-186),(46,-108)]); g.fs(hair,INK,8)
        elif style==3: g.curve([(-46,-104),(-74,-150),(-40,-202),(30,-206),(92,-176),(96,-140),(60,-150),(46,-104)],False); c.close_path(); g.fs(hair,INK,8)
        else: g.rr(-44,-214,88,112,16); g.fs(hair,INK,8); [(c.move_to(q,-196),c.line_to(q,-120),g.stroke('#ffffff',5,.5)) for q in(-22,0,22)]
    else:
        path(g); g.gfs(wood,dk,-52,214,INK,10); c.new_path(); g.curve(B,False); c.close_path(); g.gfs('#ff7ab8',hair,-250,-112,INK,8); c.move_to(-30,-150); c.curve_to(-36,-180,-16,-200,6,-214); g.stroke('#ffffff',9,.7)
    g.rr(-46,-114,92,62,8); g.gfs('#ffffff','#a9b7cc',-114,-52,INK,8)
    for y in(-94,-72): c.move_to(-40,y); c.line_to(40,y); g.stroke('#74839c',5)
    if shades:
        for s in(-1,1): g.rr(s*24-21,-26,42,30,10); g.fs('#1d1a40',INK,5); c.move_to(s*24-8,-12); c.line_to(s*24+4,-20); g.stroke('#ffffff',4)
        c.move_to(-6,-16); c.line_to(6,-16); g.stroke(INK,6)
    else:
        for s in(-1,1): look(g,s*23,-14,18,ox,oy,bl)
    if mood=='joy': g.ell(0,30,18,20); g.fs('#8a1f47',INK,5); g.ell(0,40,10,7); g.fill('#ff8fa8')
    else: c.arc(0,16,12,.2,pi-.2); g.stroke(INK,6)
ST=[0]
def obj(g,t):
    c=g.c; c.save(); c.translate(10,14); path(g); g.fill('#000000',.22); c.restore(); brush(g,'#f0287f','#ffe07a','#f08f1f',0,-60 if not ST[0] else 0,120 if not ST[0] else -200,'joy',.12 if 4.4<t%5<4.53 else 1); path(g); g.stroke(INK,10)
RB=('#ff4d5e','#ff9f2e','#ffe14d','#3fcf7a','#3aa9ff','#a06bff')
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ffb82e','#ff8f3d',0,1300); c.fill()
    for i in range(34):
        x,y,r=rnd(i,1)*W,rnd(i,2)*1250,12+34*rnd(i,3); co=('#ffd76b','#ffcf4a','#f97f3a')[i%3]; g.circ(x,y,r); g.fill(co,.6); [(g.circ(x+r*1.5*cos(q*1.3+i),y+r*1.5*sin(q*1.3+i),r*.22),g.fill(co,.6)) for q in range(5)]
    for a,b in((300,120),(780,960)): c.move_to(a,1100); c.line_to(b,1420); g.stroke(INK,44); c.move_to(a,1100); c.line_to(b,1420); g.stroke('#a8683a',28)
    g.rr(500,520,80,80,10); g.fs('#a8683a',INK,9)
    g.shadow(560,900,480,400,.3); g.rr(116,560,848,610,14); g.fs('#fff6e4',INK,11); g.rr(140,584,800,562,6); g.gfs('#27307c','#5a3fa8',584,1146,INK,6)
    c.save(); g.rr(143,587,794,556,5); c.clip()
    for i in range(30): x,y=150+780*rnd(i,31),600+300*rnd(i,32); g.circ(x,y,3+3*rnd(i,33)); g.fill('#fff3b8',.85)
    g.curve([(100,1180),(120,1040),(300,990),(520,1050),(760,980),(980,1050),(990,1180)]); g.fill('#1c6f6b'); c.restore()
    g.rr(90,1160,900,40,10); g.fs('#c07c46',INK,10)
    c.rectangle(-10,1330,1100,600); g.gfs('#6fd9c0','#2b9c9a',1330,1920,INK,10); c.rectangle(0,1336,W,16); g.fill('#c9fff0',.8)
    for i in range(16): x,y=rnd(i,41)*W,1410+rnd(i,42)*480; r=10+22*rnd(i,43); g.ell(x,y,r*1.5,r*.7); g.fill(RB[i%6],.85); g.ell(x-r*.4,y-r*.2,r*.35,r*.14); g.fill('#ffffff',.6)
    g.shadow(540,1376,260,36,.45)
def jar(g): c=g.c; c.move_to(330,1085); c.line_to(750,1085); c.line_to(728,1330); c.curve_to(724,1366,700,1376,670,1376); c.line_to(410,1376); c.curve_to(380,1376,356,1366,352,1330); c.close_path()
def tube(g,x,y,rot,co,t,ox,oy,good,j,bl):
    c=g.c; c.save(); c.translate(x,y); sq=1+(.1*sin(TAU*t*4) if good else .015*sin(TAU*t+j)); c.rotate(rot+.03*sin(TAU*t/2.5+j)); c.scale(2-sq,sq)
    g.rr(-26,-150,52,44,8); g.fs('#fff6e4',INK,8); g.poly([(-34,-108),(34,-108),(72,-64),(72,96),(-72,96),(-72,-64)]); g.fs('#f4f7ff',INK,9); g.poly([(-68,-20),(68,-20),(68,66),(-68,66)]); g.fill(co); g.rr(-82,92,164,28,6); g.fs('#c3cbe0',INK,8)
    for s in(-1,1): look(g,s*28,-34,22,ox-x,oy-y,bl)
    if good: c.arc(0,10,20,0,pi); c.close_path(); g.fs('#5a1030',INK,6)
    else: c.arc(0,4,14,.2,pi-.2); g.stroke(INK,6)
    if good:
        for q in range(3): u=(t*2+q/3)%1; g.circ((q-1)*26*u*2,-170-110*u,15*(1-u*.4)); g.fs(co,INK,6)
    c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; k=max(.04,sc/100)
    c.save(); g.rr(143,587,794,556,5); c.clip()
    for i,co in enumerate(RB): c.arc(540,1050,412-i*27,pi,pi+pi*k); g.stroke(co,29)
    a=pi+pi*k
    for i in range(9): u=.5+.5*sin(TAU*t*(1 if i%2 else .4)+i); g.circ(170+740*rnd(i,51),610+240*rnd(i,52),4+7*u); g.fill('#ffffff',.3+.6*u)
    c.restore()
    c.save(); jar(g); c.clip(); c.rectangle(300,1000,500,400); g.grad('#3b4aa0','#24508f',1010,1376); c.fill(); c.restore()
    bl=.12 if 2.2<t%5<2.33 else 1
    for j,(x,r,co,w,d,st,sh) in enumerate(((396,-.3,'#3aa9ff','#e98a5a','#b9502f',2,False),(684,.3,'#3fcf7a','#c79bff','#7d4fd0',1,False),(330,-.62,'#ffe14d','#7fe0d0','#1f9c98',3,True),(750,.62,'#ff8a2e','#ff9fb0','#d8486c',4,False))):
        c.save(); b=-26*abs(sin(TAU*t*2+j)) if good else 4*sin(TAU*t+j*1.7); px,py=540+(x-540)*.32,1290; c.translate(px,py); c.rotate(r+.035*sin(TAU*t/2.5*(2 if good else 1)+j)); c.translate(0,-296+b); c.scale(.8,.8); wx,wy=x,900
        vx,vy=(ox-wx),(oy-wy); brush(g,co,w,d,st,vx*cos(r)+vy*sin(r),-vx*sin(r)+vy*cos(r),'joy' if good else 'smile',bl,sh); c.restore()
    c.save(); jar(g); c.clip(); c.move_to(320,1150)
    for i in range(23): c.line_to(320+i*20,1165+8*sin(i*.7+TAU*t))
    c.line_to(780,1400); c.line_to(320,1400); c.close_path(); g.grad('#4b7fe0','#a04fc8',1150,1376); g.c.fill()
    for i in range(12): u=(t/5+rnd(i,61))%1; g.circ(370+340*rnd(i,62),1360-200*u,5+7*rnd(i,63)); g.stroke('#ffffff',4,.7*(1-u))
    c.restore()
    tube(g,130,1250,-.12,'#ff4d5e',t,ox,oy,good,0,bl); tube(g,950,1250,.12,'#3aa9ff',t,ox,oy,good,1,1 if bl<1 else .12 if 3.6<t%5<3.73 else 1)
def over(g,t,ox,oy,sc):
    c=g.c; jar(g); g.fill('#ffffff',.07); jar(g); g.stroke(INK,11); g.rr(312,1067,456,36,18); g.c.set_source_rgba(1,1,1,.25); c.fill_preserve(); g.stroke(INK,9)
    c.move_to(374,1130); c.line_to(388,1300); g.stroke('#ffffff',14,.6); c.move_to(404,1130); c.line_to(409,1190); g.stroke('#ffffff',9,.5)
    if sc>=88:
        for i in range(12): a=pi+pi*(i+.5)/12; r=250+30*sin(TAU*t*2+i); g.circ(X+r*cos(a),880+r*sin(a),12); g.fs(RB[i%6],INK,5)
