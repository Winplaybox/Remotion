from pc import *
from scenes.seeds import look
# joke: three cookies wait at "arrivals" with a name sign for Mr. Milk, the proud cow watches through the window, the toaster pops when the glass lands
X,Y,ROT=742,1044,0; PASSES=[98,84,64,54]; LIFT=0; LEAN=9; SIDE=-1; AMP=380; HEAD=['MILK IT!','PAUSE BY THE COOKIES']
SAY="The cookies are waiting! Can you park the milk?"; VOICE='af_bella'; ROOT=277; SEQ=[0,4,5,9]
def path(g): c=g.c; c.new_path(); c.move_to(-104,-150); c.line_to(104,-150); c.line_to(82,118); c.curve_to(80,142,68,152,46,152); c.line_to(-46,152); c.curve_to(-68,152,-80,142,-82,118); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; path(g); g.fill('#e9fbff',.75); c.save(); path(g); c.clip(); s=.2*dx/AMP
    def top(o,ph): c.move_to(-120,170); [c.line_to(-120+i*12,-84+o+(-120+i*12)*s+5*sin(i*.5+TAU*t*1+ph)) for i in range(21)]; c.line_to(120,170); c.close_path()
    top(0,0); g.fill('#d5e4ff'); top(13,1.4); g.grad('#ffffff','#e6edff',-80,150); c.fill()
    for i in range(6): u=(t/5*(1+i%2)+rnd(i,3))%1; g.circ(-60+120*rnd(i,4),-60-26*u,5+4*rnd(i,5)); g.stroke('#b9cdf5',4,1-u)
    c.rectangle(-120,126,240,40); g.fill('#a8dcf0',.7); c.restore()
    # cow patches on the glass
    c.save(); path(g); c.clip()
    for p in([(-110,40),(-66,44),(-54,84),(-76,120),(-110,116)],[(110,-40),(70,-34),(56,-4),(78,24),(110,20)],[(30,160),(26,122),(58,108),(92,120),(90,160)]): g.curve(p); g.fill('#3d2b57')
    c.restore()
    for q in(-1,1): look(g,q*34,-6,25,-60 if good else (300 if dx<0 else -300),26,.12 if 1.7<t%5<1.83 else 1); g.ell(q*62,30,13,9); g.fill('#ff9ab8',.9)
    if good: c.arc(0,30,25,0,pi); c.close_path(); g.fs('#b3264f',INK,6); g.ell(0,46,13,7); g.fill('#ff9fb4')
    else: g.ell(0,42,10,12); g.fs('#b3264f',INK,6)
    c.move_to(-84,-124); c.line_to(-74,-14); g.stroke('#ffffff',11,.85); path(g); g.stroke(INK,10); g.rr(-108,-158,216,17,8); g.c.set_source_rgba(1,1,1,.9); c.fill_preserve(); g.stroke(INK,7)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ff7d9c','#c93a6d',0,1180); c.fill()
    # tiles
    for j in range(13):
        for i in range(-1,10):
            x=i*124+(62 if j%2 else 0); y=j*92+4; g.rr(x+5,y+5,114,82,14); g.fill('#ffffff' if (i*3+j*5)%7==0 else '#a91f55',.10 if (i*3+j*5)%7==0 else .16)
    # dark backsplash behind the outline
    g.rr(604,884,280,310,22); g.fs('#7c1f52',INK,9); 
    for i in range(2):
        for j in range(3): g.rr(618+i*128,898+j*94,122,86,12); g.fill('#96295f')
    # window hole
    g.rr(66,572,470,500,34); g.fs('#fff2dc',INK,11); g.rr(98,604,406,430,20); g.gfs('#59c4f2','#d3f4e4',604,1034,INK,9)
    # counter
    c.rectangle(-10,1160,1100,196); g.gfs('#c9f7e2','#8ce0c2',1160,1356,INK,10); c.rectangle(-10,1350,1100,34); g.fs('#fffaf0',INK,9)
    c.rectangle(-10,1384,1100,560); g.gfs('#2fa58c','#15665f',1384,1920,INK,9)
    for x in(40,560): g.rr(x,1430,480,440,26); g.stroke('#0f4f4d',10,.8); g.rr(x+16,1446,448,408,18); g.stroke('#5fd0b3',6,.55)
    for x in(470,610): g.circ(x,1660,20); g.fs('#ffd45e',INK,7)
    for i in range(26): g.ell(rnd(i,1)*W,1176+rnd(i,2)*160,10+12*rnd(i,3),4,.2); g.fill('#ffffff',.55)
    g.shadow(X,1200,120,16,.35)
def cow(g,x,y,t,ox,oy,sc):
    c=g.c; good=sc>=95; bl=.12 if 3.3<t%5<3.43 else 1; b=(-22*abs(sin(TAU*t*2)) if good else 5*sin(TAU*t*.4)); c.save(); g.rr(98,604,406,430,20); c.clip()
    # meadow and clouds
    for i in range(3): cx=(60+i*220+660*t/10)%660+10; cy=640+i*22; [(g.circ(cx+q*32,cy-(12 if q==0 else 0),25 if q else 34),g.fill('#ffffff',.95)) for q in(-1,0,1)]
    g.curve([(60,1060),(60,900),(210,860),(380,890),(540,850),(540,1060)]); g.gfs('#7fdc6e','#3fae5a',850,1040,INK,7)
    for q in range(6): fx=120+q*72; fy=960+34*rnd(q,8); g.circ(fx,fy,9); g.fill('#fff3a0'); 
    c.translate(x,y+b); c.rotate(.03*sin(TAU*t*.4))
    g.curve([(-150,260),(-140,110),(-60,60),(60,60),(140,110),(150,260)]); g.fs('#fffdf8',INK,10); g.curve([(60,70),(130,110),(150,200),(90,170)]); g.fill('#3d2b57')
    for s in(-1,1):
        c.save(); c.translate(s*92,-64); c.rotate(s*(.25+.14*sin(TAU*t*(2 if good else .6)))); g.ell(s*38,0,52,25); g.fs('#fffdf8' if s<0 else '#3d2b57',INK,8); g.ell(s*40,3,30,12); g.fill('#ffa7bd'); c.restore()
        c.move_to(s*44,-100); c.curve_to(s*50,-150,s*76,-150,s*84,-164); c.curve_to(s*90,-128,s*86,-104,s*70,-86); c.close_path(); g.fs('#ffe2a6',INK,7)
    g.curve([(0,-124),(78,-98),(98,-20),(84,60),(0,92),(-84,60),(-98,-20),(-78,-98)]); g.fs('#fffdf8',INK,10)
    c.save(); g.curve([(0,-124),(78,-98),(98,-20),(84,60),(0,92),(-84,60),(-98,-20),(-78,-98)]); c.clip(); g.ell(66,-46,62,70,.3); g.fill('#3d2b57'); c.restore(); g.curve([(0,-124),(78,-98),(98,-20),(84,60),(0,92),(-84,60),(-98,-20),(-78,-98)]); g.stroke(INK,10)
    for s in(-1,1): look(g,s*44,-36,28,ox-x,oy-y,bl)
    g.ell(0,52,94,54); g.fs('#ffb3c6',INK,9); [(g.ell(s*34,38,9,13),g.fill('#a83a63')) for s in(-1,1)]
    if good: c.arc(0,62,30,0,pi); c.close_path(); g.fs('#9b1f4a',INK,6)
    else: ch=6*sin(TAU*t*1); c.move_to(-28,76); c.curve_to(-10,86+ch,14,86+ch,30,74); g.stroke(INK,6)
    # flower and bell
    for q in range(5): a=q*TAU/5; g.circ(-66+17*cos(a),-108+17*sin(a),12); g.fs('#ffd23f',INK,4)
    g.circ(-66,-108,10); g.fs('#ff6f8f',INK,4)
    c.move_to(-84,118); c.curve_to(-30,142,30,142,84,118); g.stroke(INK,26); c.move_to(-84,118); c.curve_to(-30,142,30,142,84,118); g.stroke('#e23b5d',13); c.save(); c.translate(0,140); c.rotate(.2*sin(TAU*t*(2 if good else .8))); c.move_to(-14,0); c.line_to(14,0); c.line_to(28,46); c.line_to(-28,46); c.close_path(); g.fs('#ffd23f',INK,7); g.circ(0,52,9); g.fs('#c98a12',INK,5); c.restore()
    c.restore()
    g.rr(98,604,406,430,20); g.stroke(INK,9)
def cookie(g,x,y,r,j,t,ox,oy,sc,rot=0,bite=False):
    c=g.c; good=sc>=95; b=-38*abs(sin(TAU*t*2+j*.9)) if good else -4*abs(sin(TAU*t*.8+j)); c.save(); c.translate(x,y+b); c.rotate(rot+.05*sin(TAU*t*.6+j*2))
    pts=[]
    for i in range(24):
        a=i*TAU/24; q=r*(1+.03*sin(i*2.4+j)); 
        if bite and -1.25<((a+pi)%TAU-pi)<-.45: q*=.74+.07*(i%2)
        pts.append((q*cos(a),q*sin(a)))
    g.curve(pts); g.gfs('#ffcf8a','#d98a3d',-r,r,INK,9)
    for i,(a,d) in enumerate(((.5,.78),(2.5,.76),(3.7,.72),(4.5,.6),(5.2 if not bite else 1.6,.74),(1.4,.8),(3.1,.84),(4.1,.86))): g.ell(r*d*cos(a),r*d*sin(a),11,9,a); g.fs('#5a2c22',INK,4)
    for s in(-1,1): look(g,s*r*.33,-r*.06,r*.25,ox-x,oy-y,.12 if 1.1+j*1.2<t%5<1.23+j*1.2 else 1)
    if good: c.arc(0,r*.3,r*.24,0,pi); c.close_path(); g.fs('#7a1f38',INK,6)
    elif sc>45: g.ell(0,r*.42,9,12); g.fs('#7a1f38',INK,5)
    else: c.arc(0,r*.34,r*.15,.2,pi-.2); g.stroke(INK,6)
    c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; k=sc/100
    cow(g,300,830,t,ox,oy,sc)
    # sill and curtains
    g.rr(44,1034,514,40,12); g.fs('#fffaf0',INK,9)
    c.move_to(36,574); c.line_to(566,574); g.stroke(INK,26); c.move_to(36,574); c.line_to(566,574); g.stroke('#ffcf4d',12)
    for s in(-1,1):
        x0=301+s*236; w=10*sin(TAU*t*.3+s); c.move_to(x0+s*20,582); c.line_to(x0-s*96,582); c.curve_to(x0-s*84,690,x0-s*(40)+w,800,x0-s*18+w,900); c.line_to(x0+s*24+w*.5,906); c.close_path(); g.gfs('#fff1b8','#ffc84a',580,900,INK,8)
        for q in range(3): c.move_to(x0-s*(66-q*32),590); c.curve_to(x0-s*(56-q*26),700,x0-s*(26-q*12)+w,800,x0-s*(10-q*8)+w,884); g.stroke('#e79a1c',6,.7)
    # clock with a pendulum
    c.save(); c.translate(790,672); c.save(); c.rotate(.28*sin(TAU*t*(1 if not good else 2))); c.move_to(0,70); c.line_to(0,150); g.stroke(INK,16); c.move_to(0,70); c.line_to(0,150); g.stroke('#ffe08a',6); g.circ(0,160,26); g.fs('#ffcf4d',INK,8); c.restore()
    g.circ(0,0,104); g.fs('#48c9b0',INK,10); g.circ(0,0,78); g.fs('#fffdf4',INK,7)
    for q in range(12): a=q*TAU/12; c.move_to(62*cos(a),62*sin(a)); c.line_to(68*cos(a),68*sin(a)); g.stroke(INK,6)
    for s in(-1,1): look(g,s*26,-12,18,ox-790,oy-672,.12 if 4.1<t%5<4.23 else 1)
    a=TAU*t/10*1-pi/2; c.move_to(0,14); c.line_to(48*cos(a),14+48*sin(a)); g.stroke('#e23b5d',8); g.circ(0,14,9); g.fs('#ffcf4d',INK,5); c.arc(0,30,20,.3,pi-.3); g.stroke(INK,6); c.restore()
    # coaster under the outline
    g.ell(X,1200,124,22); g.fs('#4dff88' if good else '#fff2dc',INK,7)
    c.save(); c.translate(X,Y); path(g); g.fill('#4d0f35',.55); c.restore()
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95
    # name sign held by the cookies
    b=-30*abs(sin(TAU*t*2)) if good else 0
    c.save(); c.translate(124,1056+b); c.rotate(-.05+.02*sin(TAU*t*.8)+(.05*sin(TAU*t*4) if good else 0)); 
    c.move_to(0,40); c.line_to(0,170); g.stroke(INK,24); c.move_to(0,40); c.line_to(0,170); g.stroke('#e0a860',11)
    g.rr(-108,-42,216,84,16); g.fs('#ffffff',INK,9); g.text('YAY! MILK!' if good else 'MR. MILK',0,0,40 if good else 46,'#1c9c62' if good else '#d62f5e',INK,0); c.restore()
    g.shadow(262,1338,250,20,.4); g.ell(262,1296,246,46); g.fs('#ffffff',INK,9); g.ell(262,1288,196,30); g.fill('#ffd0dc')
    cookie(g,262,1204,72,1,t,ox,oy,sc); cookie(g,118,1226,80,0,t,ox,oy,sc,-.1); cookie(g,406,1226,78,2,t,ox,oy,sc,.12,True)
    # toaster
    x,y=962,1252; up=70 if good else 8*abs(sin(TAU*t*.4)); g.shadow(x,1338,120,18,.4)
    for s in(-1,1):
        c.save(); c.translate(x+s*34,y-66-up*(1 if s<0 else .8)); c.rotate(s*.05); g.curve([(-34,70),(-36,-6),(-44,-30),(-20,-48),(20,-48),(44,-30),(36,-6),(34,70)]); g.fs('#ffd796',INK,8); g.rr(-24,-30,48,90,12); g.fill('#fff0c9')
        if good: [ (g.circ(q*12,-8,5),g.fill(INK)) for q in(-1,1)]; c.arc(0,2,9,0,pi); g.stroke(INK,5)
        c.restore()
    g.rr(x-96,y-64,192,146,44); g.gfs('#b7a5ff','#6f58d8',y-64,y+82,INK,10); c.move_to(x-70,y-34); c.line_to(x-70,y+10); g.stroke('#ffffff',11,.6)
    for s in(-1,1): look(g,x+s*34,y-6,22,ox,oy,.12 if 2.6<t%5<2.73 else 1)
    if good: c.arc(x,y+28,18,0,pi); c.close_path(); g.fs('#3a1a6a',INK,6)
    else: c.move_to(x-14,y+38); c.line_to(x+14,y+38); g.stroke(INK,6)
    if good:
        c.save(); c.translate(548,690); c.rotate(.06*sin(TAU*t*4)); g.poly([(-50,36),(-116,72),(-14,46)]); g.fs('#ffffff',INK,8); g.rr(-94,-46,188,96,46); g.fs('#ffffff',INK,9); g.poly([(-46,30),(-88,56),(-16,40)]); g.fill('#ffffff'); g.text('MOO!',0,2,58,'#d62f5e',INK,0); c.restore()
    if sc>=88:
        for i in range(10): a=pi*1.04+i*pi*.92/9; r=212+22*sin(TAU*t*2+i); xx,yy=X+r*.86*cos(a),Y-10+r*sin(a); c.save(); c.translate(xx,yy); c.rotate(a+pi/2); c.move_to(0,-20); c.curve_to(4,-8,14,-2,14,8); c.curve_to(14,24,-14,24,-14,8); c.curve_to(-14,-2,-4,-8,0,-20); c.close_path(); g.fs('#ffffff',INK,5); c.restore()
