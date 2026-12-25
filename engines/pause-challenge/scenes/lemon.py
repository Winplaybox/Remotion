from pc import *
from scenes.seeds import look
# joke: a diving contest. The lemon slice dives, ice cubes chill in the lemonade pool, two fruit judges hold up live score cards
X,Y,ROT=372,850,-14; PASSES=[94,86,66,54]; LIFT=120; LEAN=38; SIDE=-1; AMP=300; HEAD=['LEMON DROP!','PAUSE ON THE RIM']
SAY="Lemon diving finals! Can you land a perfect ten?"; VOICE='af_heart'; ROOT=311; SEQ=[0,4,7,11]
def path(g): c=g.c; c.new_path(); c.arc(0,-44,150,0,pi); c.curve_to(-150,-66,-132,-72,-118,-72); c.line_to(-88,-72); c.curve_to(-82,-136,82,-136,88,-72); c.line_to(118,-72); c.curve_to(132,-72,150,-66,150,-44); c.close_path()
def shape(g): path(g)
ST=[0]
def obj(g,t):
    c=g.c; good=ST[0]; c.save(); c.translate(9,14); path(g); g.fill('#000000',.22); c.restore(); path(g); g.gfs('#ffe23d','#ffb300',-80,110,INK,10)
    c.save(); path(g); c.clip(); c.rectangle(-160,-80,320,12); c.arc(0,-48,126,0,pi); c.close_path(); g.fill('#fff9d6')
    for q in range(4):
        a,b=q*pi/4+.07,(q+1)*pi/4-.07; m=(a+b)/2; c.move_to(16*cos(m),-44+16*sin(m)); c.line_to(16*cos(m)+96*cos(a),-44+16*sin(m)+96*sin(a)); c.arc(16*cos(m),-44+12*sin(m),100,a,b); c.close_path(); g.fill('#ffd21f'); c.move_to(50*cos(m),-44+50*sin(m)); c.line_to(82*cos(m),-44+82*sin(m)); g.stroke('#fff3a8',8)
    c.restore()
    for s in(-1,1): look(g,s*40,-10,26,0,60 if good else 200,.12 if 3.7<t%5<3.83 else 1); g.ell(s*78,16,14,9); g.fill('#ff7a59',.7)
    if good: c.arc(0,24,26,0,pi); c.close_path(); g.fs('#8a1f2a',INK,6); g.ell(0,40,14,7); g.fill('#ff8fa8')
    else: g.ell(0,38,13,15); g.fs('#8a1f2a',INK,6)
    # red swim cap
    c.move_to(-88,-74); c.curve_to(-82,-136,82,-136,88,-74); c.close_path(); g.gfs('#ff6a80','#d81f4a',-122,-74,INK,8); c.move_to(-54,-88); c.curve_to(-30,-108,-6,-110,10,-109); g.stroke('#ffffff',8,.8); path(g); g.stroke(INK,10)
GL=(336,824,384,776) # left/right edge at the top, at the bottom
def glass(g): c=g.c; c.move_to(GL[0],880); c.line_to(GL[1],880); c.line_to(GL[3],1320); c.curve_to(GL[3]-4,1352,GL[3]-24,1362,GL[3]-50,1362); c.line_to(GL[2]+50,1362); c.curve_to(GL[2]+24,1362,GL[2]+4,1352,GL[2],1320); c.close_path()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#19b6a6','#0f8f9a',0,1200); c.fill()
    c.rectangle(-10,1230,1100,700); g.gfs('#fff4e2','#ffe0c4',1230,1920,INK,10)
    for i in range(-1,12):
        for j in range(8):
            if (i+j)%2==0: c.rectangle(i*100-10,1236+j*88,100,88); g.fill('#ff6b7d',.9)
    c.rectangle(-10,1236,1100,14); g.fill('#ffffff',.6)
    g.shadow(580,1366,300,34,.5)
def fruit(g,x,y,kind,t,ox,oy,sc,j):
    c=g.c; good=sc>=95; bl=.12 if 1.6+j*1.7<t%5<1.73+j*1.7 else 1; b=-30*abs(sin(TAU*t*2+j)) if good else 3*sin(TAU*t*.8+j)
    g.shadow(x,1372,120,20,.4); c.save(); c.translate(x,y+b)
    if kind==0:
        g.curve([(0,128),(-70,72),(-108,-10),(-88,-74),(0,-92),(88,-74),(108,-10),(70,72)]); g.gfs('#ff5a6e','#d41f4c',-92,128,INK,10)
        for a,d in((-70,-20),(-50,50),(66,-24),(48,54),(0,84),(-10,-62),(78,14),(-80,20)): g.ell(a,d,5,9); g.fill('#ffe9a0')
        for q in range(-2,3): c.save(); c.translate(q*16,-84); c.rotate(q*.62+.05*sin(TAU*t*.4)); g.poly([(-20,0),(0,-52),(20,0)]); g.fs('#34b56a',INK,7); c.restore()
    else:
        g.circ(0,20,106); g.gfs('#7d8cff','#3d3fc0',-86,126,INK,10); g.ell(-52,-30,16,28,.7); g.fill('#ffffff',.5)
        for q in range(6): c.save(); c.translate(0,-76); c.rotate(q*TAU/6); g.poly([(-15,-6),(0,-38),(15,-6)]); g.fs('#2c2d96',INK,6); c.restore()
    for s in(-1,1): look(g,s*34,0,24,ox-x,oy-y,bl)
    if kind==1: # monocle
        g.circ(34,0,34); g.stroke(INK,13); g.circ(34,0,34); g.stroke('#ffd84a',6); c.move_to(66,12); c.curve_to(84,40,74,70,66,90); g.stroke('#ffd84a',5)
    if good: c.arc(0,36,24,0,pi); c.close_path(); g.fs('#6a1430',INK,6)
    elif sc>50: g.ell(0,48,11,13); g.fs('#6a1430',INK,6)
    else: c.move_to(-14,46); c.line_to(14,46); g.stroke(INK,7)
    c.restore()
    # score card, live
    cy=y-226+b-(14 if good else 0); n=sc//10; c.save(); c.translate(x+(16 if kind==0 else -16),cy); c.rotate((-.08 if kind==0 else .08)+(.08*sin(TAU*t*4+j) if good else .02*sin(TAU*t*.8+j)))
    c.move_to(0,60); c.line_to(0,150); g.stroke(INK,22); c.move_to(0,60); c.line_to(0,150); g.stroke('#d9a066',10)
    g.rr(-76,-70,152,140,20); g.fs('#4dff88' if good else '#ffffff',INK,9); g.text(str(n),0,0,100,INK,INK,0); c.restore()
def cube(g,x,y,r,s,t,ox,oy,good,j,sh=False):
    c=g.c; b=(-24*abs(sin(TAU*t*2+j)) if good else 6*sin(TAU*t*.6+j*2)); c.save(); c.translate(x,y+b); c.rotate(r+.05*sin(TAU*t*.4+j)); g.rr(-s,-s,2*s,2*s,22); g.fs('#e8fbff',INK,8); g.rr(-s+10,-s+10,2*s-20,2*s-20,14); g.fill('#bfeaf7',.8); c.move_to(-s+20,-s+46); c.line_to(-s+20,-s+22); c.line_to(-s+42,-s+22); g.stroke('#ffffff',8)
    if sh:
        for q in(-1,1): g.rr(q*24-21,-22,42,30,9); g.fs('#1d1a40',INK,5); c.move_to(q*24-8,-6); c.line_to(q*24+6,-16); g.stroke('#ffffff',5)
        c.move_to(-6,-12); c.line_to(6,-12); g.stroke(INK,6)
    else:
        for q in(-1,1): look(g,q*23,-8,18,ox-x,oy-y,.12 if 2.3+j<t%5<2.43+j else 1)
    if good: c.arc(0,20,18,0,pi); c.close_path(); g.fs('#1d3f7a',INK,5)
    else: c.arc(0,18,12,.2,pi-.2); g.stroke(INK,5)
    c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good
    # sunburst turns by exactly two rays per loop
    c.save(); c.rectangle(0,0,W,1225); c.clip()
    for i in range(12): a=i*TAU/12+TAU/12*t/10*2; c.move_to(580,880); c.line_to(580+1500*cos(a),880+1500*sin(a)); c.line_to(580+1500*cos(a+TAU/24),880+1500*sin(a+TAU/24)); c.close_path(); g.fill('#5fe0c8',.5)
    for i in range(18): v=123*(1 if i%2 else 2); x=(rnd(i,3)*W+24*sin(TAU*t/5+i)); y=1230-(rnd(i,4)*1230+v*t)%1230; g.circ(x,y,7+13*rnd(i,5)); g.stroke('#ffffff',5,.5)
    c.restore()
    c.rectangle(-10,1225,1100,10); g.fill(INK)
    # straw behind the glass
    c.move_to(690,1280); c.line_to(770,740); c.line_to(880,690); g.stroke(INK,50); c.move_to(690,1280); c.line_to(770,740); c.line_to(880,690); g.stroke('#ffffff',32)
    for q in range(11): u=q/11; x,y=690+80*u,1280-540*u; c.move_to(x-13,y-14); c.line_to(x+17,y-34); g.stroke('#ff5a8a',15)
    for q in range(3): x,y=794+q*34,729-q*15.5; c.move_to(x-6,y-14); c.line_to(x+8,y+14); g.stroke('#ff5a8a',13)
    # lemonade
    c.save(); c.translate(X,Y); c.rotate(math.radians(ROT)); path(g); g.fill('#07505f',.6); c.restore()
    glass(g); g.fill('#dffaf2',.55); c.save(); glass(g); c.clip(); up=-16*abs(sin(TAU*t*2)) if good else 0; c.move_to(300,1000)
    for i in range(29): c.line_to(300+i*20,1008+up*sin(i*.45)+(16 if good else 8)*sin(i*.6+TAU*t*(2 if good else 1)))
    c.line_to(880,1400); c.line_to(300,1400); c.close_path(); g.grad('#fff06a','#ffb01f',1000,1362); g.c.fill()
    for i in range(16): u=(t/5*(1+i%2)+rnd(i,61))%1; g.circ(400+360*rnd(i,62),1360-330*u,5+7*rnd(i,63)); g.stroke('#ffffff',4,.85*(1-u))
    c.restore()
    cube(g,470,1050,-.14,56,t,ox,oy,good,0); cube(g,612,1042,.1,60,t,ox,oy,good,1,True); cube(g,728,1090,.3,46,t,ox,oy,good,2)
    # deeper lemonade and mint leaves
    c.save(); glass(g); c.clip(); c.move_to(300,1098)
    for i in range(29): c.line_to(300+i*20,1086+7*sin(i*.6+TAU*t+1.5))
    c.line_to(880,1400); c.line_to(300,1400); c.close_path(); g.fill('#ffc928',.62)
    for i,(x,y) in enumerate(((470,1210),(600,1270),(690,1200))): c.save(); c.translate(x,y+7*sin(TAU*t*.4+i)); c.rotate(i+.15*sin(TAU*t*.4)); c.move_to(0,30); c.curve_to(-34,10,-26,-26,0,-38); c.curve_to(26,-26,34,10,0,30); c.close_path(); g.fs('#3fcf8a',INK,6); c.move_to(0,24); c.line_to(0,-26); g.stroke('#157a50',5); c.restore()
    c.restore()
    fruit(g,150,1240,0,t,ox,oy,sc,0); fruit(g,950,1240,1,t,ox,oy,sc,1)
    c.save(); glass(g); g.fill('#ffffff',.06); glass(g); g.stroke(INK,11); c.move_to(376,1140); c.line_to(398,1300); g.stroke('#ffffff',15,.7); c.move_to(370,1080); c.line_to(373,1104); g.stroke('#ffffff',15,.7)
    g.rr(316,864,528,30,15); g.c.set_source_rgba(1,1,1,.75); c.fill_preserve(); g.stroke(INK,9); c.restore()
def over(g,t,ox,oy,sc):
    if sc>=88:
        for i in range(11): a=pi*.95+pi*1.1*(i+.5)/11; r=206+30*sin(TAU*t*2+i); x,y=X+r*cos(a),Y+r*.8*sin(a); g.c.save(); g.c.translate(x,y); g.c.rotate(a+pi/2); g.poly([(0,-22),(13,6),(0,18),(-13,6)]); g.fs('#ffe14d',INK,5); g.c.restore()
