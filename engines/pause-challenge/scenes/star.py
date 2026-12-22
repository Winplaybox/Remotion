from pc import *
D=10; X,Y,ROT=540,672,0; LEVEL='EASY'; HEAD=['TOP THE TREE!','PAUSE WHEN IT FITS']
SAY='Can you top the tree? Pause when the star fits!'; ROOT=262; SEQ=[0,5,7,5]; TURNS=1
KEYS=[(0,-330,420,-60),(1.5,-20,170,20),(2.8,350,60,75),(4.1,30,-70,130),(5,-370,150,225),(6.4,-75,40,340),(6.8,0,0,360),(7.2,75,-20,382),(8,330,260,415),(9.1,60,600,330)]
KEYS=[(t,x,y,r) for t,x,y,r in KEYS]
def pts(R,r): return [((R if i%2==0 else r)*sin(i*pi/5),-(R if i%2==0 else r)*cos(i*pi/5)) for i in range(10)]
def shape(g): g.c.new_path(); g.poly(pts(138,66))
def obj(g,t):
    g.glow(0,0,230,'#ffe680',.55); p=pts(138,66); g.poly(p); g.gfs('#fff07a','#ffab1f',-130,120,INK,9)
    for i in range(0,10,2): g.poly([(0,0),p[i],p[i+1]]); g.fill('#ffffff',.28)
    for s in(-1,1): g.ell(s*24,-4,8,12); g.fill(INK); g.circ(s*24+3,-9,3); g.fill('#ffffff'); g.ell(s*46,16,10,6); g.fill('#ff7f6b',.8)
    g.c.move_to(-14,16); g.c.curve_to(-8,32,8,32,14,16); g.stroke(INK,6)
TIERS=[(700,980,215),(850,1165,300),(1020,1370,390)]
def bulbs():
    for j,(a,b,w) in enumerate(TIERS):
        for i in range(5+j*2):
            u=(i+.5)/(5+j*2); x=540+(u-.5)*2*w*.8; yield x,b-88+48*sin(u*pi),i+j*7
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#26204f','#7a2f56',0,1500); c.fill()
    for i in range(14): c.rectangle(i*84,0,42,1500); g.fill('#ffffff',.025)
    # window
    for x in(70,770):
        g.rr(x,560,240,400,24); g.gfs('#0f2050','#4a78b8',560,960,'#f3e3cf',20); c.move_to(x+120,560); c.line_to(x+120,960); c.move_to(x,760); c.line_to(x+240,760); g.stroke('#f3e3cf',12)
        g.ell(x+120,962,140,20); g.fill('#ffffff')
    c.rectangle(0,1440,W,480); g.grad('#8a4a2c','#4a2219',1440,1920); c.fill()
    for i in range(5): c.move_to(0,1500+i*95); c.line_to(W,1500+i*95); g.stroke('#2f1512',5,.4)
    c.rectangle(0,1424,W,26); g.fill('#f3e3cf')
    g.ell(540,1640,520,120); g.fill('#c9384a'); g.ell(540,1640,480,104); g.stroke('#ffe9c9',8)
    g.glow(540,1000,760,'#ffcf70',.35); g.shadow(540,1520,420,60,.5)
    g.rr(490,1350,100,160,10); g.fs('#6b3a22'); g.poly([(430,1450),(650,1450),(620,1570),(460,1570)]); g.gfs('#ff5a5f','#b3203a',1450,1570)
    for j in(2,1,0):
        a,b,w=TIERS[j]; n=7+j*2
        c.move_to(540,a-10); c.curve_to(540+w*.3,a+(b-a)*.5,540+w*.7,b-60,540+w,b-20)
        for i in range(n): x1=540+w-(i+1)*2*w/n; c.curve_to(x1+w/n*1.7,b+46,x1+w/n*.3,b+46,x1,b-20+(8 if i<n-1 else 0))
        c.curve_to(540-w*.7,b-60,540-w*.3,a+(b-a)*.5,540,a-10); c.close_path(); g.gfs(['#3fd07a','#2fb56a','#1f9a5a'][j],['#1a8a50','#127344','#0c5c38'][j],a,b)
        for i in range(12+j*8): x=540+(rnd(i,j)-.5)*w*1.3; y=b-70-rnd(i,j+9)*(b-a)*.45*(1-abs(x-540)/w); c.move_to(x-14,y); c.line_to(x,y+13); c.line_to(x+14,y); g.stroke('#ffffff',5,.2)
    for x,y,co in((470,930,'#ff4d6d'),(612,985,'#ffd23f'),(400,1100,'#5ad1ff'),(570,1130,'#ff4d6d'),(705,1108,'#ffd23f'),(330,1290,'#ffd23f'),(470,1310,'#5ad1ff'),(640,1300,'#ff4d6d'),(790,1300,'#5ad1ff')):
        g.circ(x,y,27); g.gfs(co,co,0,1,INK,6); g.circ(x-9,y-9,8); g.fill('#ffffff',.8); g.rr(x-7,y-38,14,13,3); g.fill('#ffe9a8')
    for x,y,w,h,a,b in((150,1460,190,150,'#5b7cff','#ffe14d'),(300,1510,130,110,'#ffd23f','#e63b5a'),(760,1500,150,120,'#ff7fa8','#ffffff')):
        g.rr(x,y,w,h,12); g.fs(a); g.c.rectangle(x+w/2-13,y,26,h); g.fill(b); g.rr(x-8,y-8,w+16,36,8); g.fs(a); g.c.rectangle(x+w/2-13,y-8,26,36); g.fill(b)
        for s in(-1,1): g.ell(x+w/2+s*26,y-24,28,16,s*-.5); g.fs(b,INK,5)
def live(g,t,ox,oy,sc):
    c=g.c
    for x in(70,770):
        c.save(); g.rr(x+8,568,224,384,18); c.clip()
        for i in range(18): g.circ(x+rnd(i,x)*240+12*sin(TAU*t/5+i),568+(rnd(i,3)*384+t*76.8*(1+i%2))%384,4+3*rnd(i,8)); g.fill('#ffffff',.9)
        c.restore()
    for x,y,i in bulbs():
        on=.5+.5*sin(TAU*t*1+i*2.1); co=('#ff5f7a','#ffe14d','#6fe3ff','#ff9ff3')[i%4]; g.glow(x,y,46,co,.25+.55*on); g.circ(x,y,10); g.fill(co)
    # cat watching the star
    cx,cy=895,1500; g.shadow(cx,cy+112,130,24,.5); c.move_to(cx+70,cy+90); c.curve_to(cx+170,cy+90,cx+150,cy-20+20*sin(TAU*t/2),cx+118,cy-30+26*sin(TAU*t/2)); g.stroke(INK,36); c.move_to(cx+70,cy+90); c.curve_to(cx+170,cy+90,cx+150,cy-20+20*sin(TAU*t/2),cx+118,cy-30+26*sin(TAU*t/2)); g.stroke('#ff9c45',23)
    g.curve([(cx-80,cy+110),(cx-70,cy+10),(cx,cy-40),(cx+70,cy+10),(cx+84,cy+110)]); g.fs('#ff9c45'); g.ell(cx,cy+62,40,46); g.fill('#fff0dc')
    for s in(-1,1): g.poly([(cx+s*74,cy-62),(cx+s*70,cy-150),(cx+s*18,cy-118)]); g.fs('#ff9c45'); g.ell(cx+s*36,cy+106,28,15); g.fs('#fff0dc',INK,6)
    g.ell(cx,cy-60,86,72); g.fs('#ff9c45'); an=math.atan2(oy-cy+60,ox-cx)
    for s in(-1,1): g.ell(cx+s*34,cy-66,23,26); g.fs('#ffffff',INK,5); g.circ(cx+s*34+10*cos(an),cy-66+12*sin(an),12); g.fill(INK)
    g.ell(cx,cy-36,9,6); g.fill('#e0506a'); c.move_to(cx-16,cy-24); c.curve_to(cx-8,cy-14,cx,cy-20,cx,cy-30); c.curve_to(cx,cy-20,cx+8,cy-14,cx+16,cy-24); g.stroke(INK,5)
