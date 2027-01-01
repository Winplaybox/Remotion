from pc import *
from scenes.seeds import look
# joke: the stickers on the cover saved a seat with RESERVED tape; the grumpy avocado has waited for ages; holographic shooting star arrives late
X,Y,ROT=566,944,0; PASSES=[92,86,70,52]; LIFT=150; LEAN=24; SIDE=-1; AMP=395; HEAD=['STICK IT!','PAUSE ON THE COVER']
SAY="They saved one spot. Can you stick the star just right?"; VOICE='af_heart'; ROOT=330; SEQ=[0,5,7,4]
SX,SY,R1,R2=52,-8,138,74
def tip(i): a=-pi/2+i*TAU/10; r=R2 if i%2 else R1; return SX+r*cos(a),SY+r*sin(a)
def path(g):
    c=g.c; c.new_path(); p=[tip(i) for i in range(10)]; m=lambda a,b,u:(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)
    # rounded star corners; valley 7 is replaced by the tail
    A=m(p[8],p[7],.45); B=m(p[6],p[7],.45); q=[p[8],p[9],p[0],p[1],p[2],p[3],p[4],p[5],p[6]]; c.move_to(*A)
    for i,v in enumerate(q):
        a=q[i-1] if i else A; b=q[i+1] if i<8 else B; r=.24 if i%2==0 else .1; s=m(v,a,r); e=m(v,b,r); c.line_to(*s); c.curve_to(*m(s,v,.66),*m(e,v,.66),*e)
    c.line_to(*B); c.curve_to(-80,98,-130,126,-176,142); c.line_to(-160,106); c.line_to(-212,98); c.line_to(-180,64); c.line_to(-222,44); c.line_to(-178,24); c.line_to(-206,-6); c.curve_to(-150,-2,-100,-12,*A); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good=ST[0]; h=0 if good else 1; c.save(); c.translate(8+16*h,12+24*h); path(g); g.fill('#140a3c',.3); c.restore()
    path(g); g.fill('#ffffff'); c.save(); path(g); c.clip()
    for i,co in enumerate(('#ff5a7a','#ffa62e','#4ade80','#3ec5ff')): c.move_to(20,-32+i*24); c.curve_to(-70,-14+i*30,-140,4+i*36,-240,14+i*42); g.stroke(co,31)
    # star face area
    p=[tip(i) for i in range(10)]; g.poly(p); g.c.set_line_join(1); g.grad('#ffe95c','#ffb21f',-140,120); c.fill()
    for i in range(4): u=((t/5*2+i/4)%1)*620-330; c.move_to(u,-190); c.line_to(u+56,-190); c.line_to(u-104,200); c.line_to(u-160,200); c.close_path(); g.fill(('#ffffff','#ff9ae0','#ffffff','#8ff7ff')[i],.3)
    path(g); g.stroke('#ffffff',38); c.restore()
    for s in(-1,1): look(g,SX+s*33,SY-2,25,0,60 if good else 260,.12 if 2.7<t%5<2.83 else 1); g.ell(SX+s*62,SY+28,13,9); g.fill('#ff7a6a',.8)
    if good: c.arc(SX,SY+26,24,0,pi); c.close_path(); g.fs('#8a1f38',INK,6); g.ell(SX,SY+41,12,6); g.fill('#ff9fb4')
    else: g.ell(SX,SY+38,11,13); g.fs('#8a1f38',INK,6)
    if not good: # the corner that still peels
        a=tip(2); c.move_to(a[0]-46,a[1]-8); c.curve_to(a[0]-34,a[1]+4,a[0]-30,a[1]+22,a[0]-36,a[1]+38); c.line_to(a[0]-74,a[1]+18); c.close_path(); g.fs('#e6e0f5',INK,5)
    path(g); g.stroke(INK,9)
def die(g,f,x,y,rot=0,k=1):
    c=g.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(k,k); f(g); g.stroke('#140a3c',40,.35); f(g); g.stroke('#ffffff',32); f(g); g.fill('#ffffff')
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ffd23f','#ff9d2e',0,1920); c.fill()
    for j in range(16): y=60+j*122; c.move_to(-10,y); c.curve_to(300,y+30*sin(j*1.7),700,y-34*cos(j),1100,y+14); g.stroke('#e88a16',6,.35)
    # washi strips, clips and pencil on the desk
    for x,y,r,co,d in((70,520,-.6,'#ff6f91','#ffffff'),(1010,560,.5,'#3cc9b5','#ffffff')): 
        c.save(); c.translate(x,y); c.rotate(r); c.rectangle(-130,-26,260,52); g.fs(co,INK,7); [(g.circ(-110+q*44,0,10),g.fill(d)) for q in range(6)]; c.restore()
    # notebook: pages then cover
    c.save(); c.translate(14,20); g.rr(120,566,856,808,44); g.fill('#5a2a00',.35); c.restore(); g.rr(128,574,856,800,44); g.fs('#fff8e8',INK,9)
    for q in range(3): g.rr(128,574,850-q*7,794-q*7,44); g.stroke('#cbb79a',3)
    g.rr(112,560,848,794,44); g.gfs('#5b6bff','#3a2fc4',560,1354,INK,11); c.save(); g.rr(118,566,836,782,40); c.clip(); c.rectangle(112,560,96,800); g.fill('#241a8f',.65)
    for i in range(10):
        for j in range(9): x,y=262+i*78,606+j*92+(46 if i%2 else 0); c.move_to(x-9,y); c.line_to(x+9,y); c.move_to(x,y-9); c.line_to(x,y+9); g.stroke('#9aa6ff',5,.5)
    c.restore()
    for q in range(9): y=604+q*89; g.circ(156,y,15); g.fs('#140a3c',INK,4); c.move_to(156,y); c.curve_to(120,y-34,70,y-22,74,y+4); c.curve_to(78,y+24,116,y+22,136,y+12); p=c.copy_path(); g.stroke(INK,22); c.append_path(p); g.stroke('#dfe6ff',10)
    # sticker sheet on the desk, with the hole the star came from
    c.save(); c.translate(240,1760); c.rotate(-.1); g.rr(-250,-110,500,360,24); g.fs('#f3f0ff',INK,9); c.save(); c.translate(0,46); c.scale(.6,.6); path(g); g.fs('#d2caf0','#a99ad8',8); c.restore(); c.restore()
    # pencil
    c.save(); c.translate(820,1740); c.rotate(-.24); c.rectangle(-200,-34,330,68); g.fs('#ff5f8a',INK,9); c.rectangle(-200,-10,330,20); g.fill('#ff9ab5'); g.poly([(130,-34),(210,0),(130,34)]); g.fs('#ffe2b8',INK,9); g.poly([(180,-13),(210,0),(180,13)]); g.fill(INK); c.rectangle(-240,-34,44,68); g.fs('#c8d2ee',INK,8); g.rr(-292,-34,54,68,18); g.fs('#8ff0d0',INK,8); c.restore()
def p_mush(g): g.curve([(-96,10),(-74,-66),(0,-100),(74,-66),(96,10),(52,30),(46,84),(0,98),(-46,84),(-52,30)])
def p_tape(g): g.rr(-112,-72,224,144,22)
def p_donut(g): g.circ(0,0,92)
def p_avo(g): g.curve([(0,-112),(44,-84),(62,-20),(88,42),(56,100),(0,114),(-56,100),(-88,42),(-62,-20),(-44,-84)])
def p_taco(g): c=g.c; c.new_path(); c.move_to(-128,62); c.curve_to(-140,-24,-80,-96,0,-98); c.curve_to(80,-96,140,-24,128,62); c.curve_to(126,76,-126,76,-128,62); c.close_path()
def p_dino(g): g.curve([(-104,84),(-116,30),(-96,-14),(-100,-70),(-56,-102),(4,-90),(22,-46),(16,-8),(62,6),(112,-26),(120,-10),(104,52),(74,92),(0,98)])
def face(g,x,y,e,ox,oy,good,m,bl,s0=1):
    c=g.c
    for s in(-1,1): look(g,x+s*e*1.35,y,e,ox,oy,bl)
    if good: c.arc(x,y+e*1.05,e*.95,0,pi); c.close_path(); g.fs('#7a1f38',INK,5)
    elif m=='grump': c.arc(x,y+e*2,e*.7,pi*1.15,pi*1.85); g.stroke(INK,6); [(c.move_to(x+s*e*2.3,y-e*1.5),c.line_to(x+s*e*.5,y-e*.95),g.stroke(INK,8)) for s in(-1,1)]
    elif m=='o': g.ell(x,y+e*1.5,e*.36,e*.45); g.fs('#7a1f38',INK,5)
    else: c.arc(x,y+e*1.1,e*.6,.2,pi-.2); g.stroke(INK,6)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good
    w=lambda j:(.13*sin(TAU*t*2+j) if good else .025*sin(TAU*t*.6+j)); K=lambda j:1+(.07*abs(sin(TAU*t*2+j)) if good else 0); bl=lambda j:.12 if j*.7+.5<t%5<j*.7+.63 else 1
    # light sweep over the cover
    c.save(); g.rr(118,566,836,782,40); c.clip(); u=((t/5)%1)*1700-300; c.move_to(u,560); c.line_to(u+130,560); c.line_to(u-160,1360); c.line_to(u-290,1360); c.close_path(); g.fill('#ffffff',.13); c.restore()
    rel=lambda x,y:(ox-x,oy-y)
    x,y=322,684; die(g,p_mush,x,y,-.12+w(0),K(0)*.9); g.curve([(-52,20),(52,20),(46,84),(0,98),(-46,84)]); g.fs('#fff0dc',INK,8); g.curve([(-96,10),(-74,-66),(0,-100),(74,-66),(96,10),(40,28),(-40,28)]); g.gfs('#ff6a6a','#d92b57',-100,28,INK,8); [(g.ell(a,b,r,r*.8),g.fill('#ffffff')) for a,b,r in((-48,-32,17),(8,-62,20),(54,-24,15),(0,-8,12))]; face(g,0,46,13,*rel(x,y),good,'o',bl(0)); c.restore()
    x,y=572,668; die(g,p_tape,x,y,.05+w(1),K(1)*.9); p_tape(g); g.gfs('#3ee0cf','#12a0a8',-72,72,INK,8); g.rr(-90,-54,180,34,8); g.fs('#ffffff',INK,5); g.text('BEST MIX',0,-37,28,'#d6305f',INK,0); g.rr(-74,-10,148,56,28); g.fs('#0c3f58',INK,6)
    for s in(-1,1):
        c.save(); c.translate(s*42,18); g.circ(0,0,21); g.fs('#ffffff',INK,5); a=math.atan2(oy-y,ox-x-s*42); g.circ(9*cos(a),9*sin(a),11); g.fill(INK); c.restore()
    c.arc(0,24,11,0,pi); g.stroke('#ffffff',5); c.restore()
    x,y=822,690; die(g,p_donut,x,y,.1+w(2),K(2)*.92); g.circ(0,0,92); g.fs('#e8a860',INK,8); g.curve([(84*(1+.06*(-1)**i)*cos(i*TAU/16),84*(1+.06*(-1)**i)*sin(i*TAU/16)) for i in range(16)]); g.fs('#ff8ac4',INK,6); 
    for i in range(16): a=i*TAU/16+.2; r=62+12*(i%2); c.move_to(r*cos(a)-7*cos(i*2),r*sin(a)-7*sin(i*2)); c.line_to(r*cos(a)+7*cos(i*2),r*sin(a)+7*sin(i*2)); g.stroke(('#ffffff','#ffe14d','#4fd6e8','#6a45d1')[i%4],8)
    face(g,0,-14,17,*rel(x,y),good,'s',bl(2)); c.restore()
    x,y=304,1222; die(g,p_avo,x,y,-.08+w(3),K(3)*.92); p_avo(g); g.fs('#2f8f4a',INK,8); c.save(); c.scale(.8,.8); c.translate(0,6); p_avo(g); g.fill('#dcf58a'); c.restore(); g.circ(0,58,37); g.gfs('#b5713a','#7a4220',20,96,INK,6); g.ell(-12,46,8,11,.5); g.fill('#ffffff',.6); face(g,0,-32,16,*rel(x,y),good,'grump',bl(3)); c.restore()
    x,y=566,1250; die(g,p_taco,x,y,.03+w(4),K(4)*.88)
    c.save(); p_taco(g); c.clip(); c.rectangle(-150,-110,300,200); g.fill('#ffd05a'); c.restore()
    for i in range(9): a=pi+pi*(i+.5)/9; g.circ(112*cos(a),52+122*sin(a),21); g.fs(('#5fd06a','#ff5a5a','#5fd06a','#fff0a8')[i%4],INK,6)
    c.move_to(-122,64); c.curve_to(-126,-10,-70,-70,0,-72); c.curve_to(70,-70,126,-10,122,64); c.close_path(); g.gfs('#ffd76a','#f2a02e',-72,64,INK,8); face(g,0,-6,18,*rel(x,y),good,'s',bl(4)); c.restore()
    x,y=826,1212; die(g,p_dino,x,y,.04+w(5),K(5)*.92); p_dino(g); g.gfs('#b88cff','#7a48e0',-100,98,INK,8); g.curve([(-60,92),(-62,40),(-20,14),(20,34),(24,92)]); g.fill('#e6d2ff')
    for a,b in((-4,-20),(38,24),(76,20)): g.circ(a+40*0,b+30,8); g.fill('#5a2fb8')
    for s,xx in((1,-74),(1,-26)): look(g,xx,-56,17,*rel(x-50,y-50),bl(5))
    if good: c.arc(-50,-30,18,0,pi); c.close_path(); g.fs('#4a1a5a',INK,5)
    else: g.ell(-50,-22,7,8); g.fs('#4a1a5a',INK,5)
    c.move_to(-34,30); c.line_to(-58,30-(22 if good else 0)); g.stroke(INK,20); c.move_to(-34,30); c.line_to(-58,30-(22 if good else 0)); g.stroke('#a877f5',9); c.restore()
    # empty spot
    c.save(); c.translate(X,Y); path(g); g.fill('#1c1470',.6); c.restore()
    if not good:
        c.save(); c.translate(X+4,Y+146); c.rotate(-.03+.01*sin(TAU*t*.6)); c.move_to(-122,-22)
        for q in range(5): c.line_to(-122+(8 if q%2 else 0),-22+q*11)
        for q in range(5): c.line_to(122-(8 if q%2 else 0),22-q*11)
        c.close_path(); g.fs('#ffe95c',INK,6); g.text('RESERVED',0,1,38,'#d6305f',INK,0); c.restore()
    # ladybug walks across the desk
    x=-80+1240*t/10; y=1650+10*sin(TAU*t*.8); 
    for s in(-1,1):
        for q in range(3): c.move_to(x-16+q*16,y); c.line_to(x-20+q*18+5*sin(TAU*t*3+q*2),y+s*30); g.stroke(INK,6)
    g.circ(x+30,y,17); g.fill(INK); g.ell(x,y,34,26); g.fs('#ff4d5e',INK,6); c.move_to(x-32,y); c.line_to(x+30,y); g.stroke(INK,5); [(g.circ(x+a,y+b,5),g.fill(INK)) for a,b in((-12,-12),(10,-12),(-12,12),(10,12))]
def over(g,t,ox,oy,sc):
    c=g.c
    if sc>=88:
        for i in range(14): a=i*TAU/14; r=1+.1*sin(TAU*t*2+i); x,y=X-10+262*r*cos(a),Y+178*r*sin(a); c.save(); c.translate(x,y); c.rotate(a+i); (g.circ(0,0,10) if i%3==0 else g.rr(-7,-14,14,28,4) if i%3==1 else g.poly([(0,-14),(12,10),(-12,10)])); g.fs(('#ff5a7a','#ffe14d','#4ade80','#3ec5ff')[i%4],INK,5); c.restore()
