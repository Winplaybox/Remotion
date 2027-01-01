from pc import *
from scenes.seeds import look
# joke: two proud mouse mechanics hold up an ALL FIXED sign while one gear is clearly left over; the tin elephant with the open belly knows better. He clashes his cymbals when it really clicks in
X,Y,ROT=540,1012,0; PASSES=[94,84,70,52]; LIFT=64; LEAN=-34; SIDE=-1; AMP=362; HEAD=['CLICK IT!','PAUSE IN HIS BELLY']
SAY="All fixed? Then why is one gear left over? Click it in!"; VOICE='af_heart'; ROOT=277; SEQ=[0,4,5,7]
def gear(g,n,ro,ri,a0=0):
    c=g.c; c.new_path(); w=TAU/n
    for i in range(n):
        a=a0+i*w
        for r,d in((ri,-.34),(ro,-.19),(ro,.19),(ri,.34)): c.line_to(r*cos(a+d*w),r*sin(a+d*w))
    c.close_path()
def shape(g): gear(g,10,134,104)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; shape(g); g.gfs('#ffe27a','#f09a1c',-130,130,INK,10)
    g.circ(0,0,88); g.fs('#ffd04a','#b8690f',6); g.circ(0,0,88); c.save(); c.clip(); c.move_to(-110,20); c.line_to(20,-110); c.line_to(54,-76); c.line_to(-76,54); c.close_path(); g.fill('#ffffff',.3); c.restore()
    for i in range(10): a=i*TAU/10+TAU/20; g.circ(96*cos(a),96*sin(a),5); g.fill('#b8690f')
    for s in(-1,1):
        if good: c.arc(s*32,-8,20,pi*1.1,pi*1.9); g.stroke(INK,10)
        else: look(g,s*32,-14,26,-dx,20,.12 if 1.7<t%5<1.83 else 1); c.move_to(s*14,-52); c.line_to(s*48,-50-8); g.stroke(INK,8)
        g.ell(s*62,20,14,10); g.fill('#ff7a59',.8)
    if good: c.arc(0,22,28,0,pi); c.close_path(); g.fs('#7a1a2c',INK,7); g.ell(0,42,15,7); g.fill('#ff8fa0')
    else: g.ell(0,36,12,15); g.fs('#7a1a2c',INK,6)
def key(g,x,y,t,good):
    c=g.c; k=cos(TAU*t*(.4)); c.save(); c.translate(x,y); g.rr(-10,-10,84,20,6); g.fs('#c9d3e6',INK,7); c.translate(92,0); c.scale(1,.35+.65*abs(k))
    for s in(-1,1): g.ell(0,s*40,30,38); g.fs('#ff5f7f',INK,8); g.ell(0,s*42,11,16); g.fs('#173a52',INK,6)
    c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#37c2a4','#9be8c4',0,1330); c.fill()
    for i in range(12): c.rectangle(i*96,0,48,1330); g.fill('#ffffff',.10)
    for i in range(12):
        for j in range(8): x=i*96+72; y=90+j*170+(i%2)*85; g.ell(x,y,7,7); g.fill('#157f74',.35); [(g.ell(x+15*cos(q*TAU/4),y+15*sin(q*TAU/4),6,6),g.fill('#157f74',.18)) for q in range(4)]
    # two toy shelves
    for x0,x1 in((-20,232),(848,1100)):
        for q in(0,1): x=(x0+46 if x0>0 else 60)+q*110; c.move_to(x,770); c.line_to(x,812); c.curve_to(x,812,x+8,806,x+28,772); g.stroke(INK,16); c.move_to(x,770); c.line_to(x,808); g.stroke('#a85a2c',7)
        g.rr(x0,742,x1-x0,34,10); g.gfs('#d98345','#a8562a',742,776,INK,9)
    # stacked blocks on the left shelf
    for x,y,l,co in((58,700,'T','#ff6f91'),(144,700,'O','#4f8dff'),(100,622,'Y','#ffcf3f')): g.rr(x-40,y-38,80,78,12); g.fs(co,INK,8); g.rr(x-27,y-25,54,52,8); g.fill('#ffffff',.9); g.text(l,x,y,50,INK,INK,0)
    # bench
    c.rectangle(-10,1322,1100,620); g.gfs('#8a4bd0','#4a2590',1322,1900,INK,10); c.rectangle(-10,1322,1100,40); g.fs('#b27aef',INK,8)
    for y in(1420,1530,1640,1770): c.move_to(0,y); c.curve_to(300,y+18,700,y-20,1080,y+6); g.stroke('#35186e',5,.5)
    # blueprint and loose screws on the bench
    c.save(); c.translate(300,1784); c.rotate(-.07); g.rr(-236,-118,472,250,12); g.fs('#2c6fe0',INK,9)
    for i in range(1,9): c.move_to(-236+i*52,-112); c.line_to(-236+i*52,126); g.stroke('#ffffff',2,.25)
    for j in range(1,5): c.move_to(-230,-118+j*50); c.line_to(230,-118+j*50); g.stroke('#ffffff',2,.25)
    c.translate(-110,20); g.rr(-58,-36,116,112,34); g.stroke('#ffffff',6); g.circ(0,-62,36); g.stroke('#ffffff',6); [(g.ell(s*48,-64,22,30),g.stroke('#ffffff',6)) for s in(-1,1)]; g.circ(0,20,24); g.stroke('#ffe14d',6); c.translate(194,0); g.text('STEP 1: GEAR',0,-50,38,'#ffffff',INK,0); g.text('STEP 2: PARTY',0,6,38,'#ffffff',INK,0); c.restore()
    for x,y,r in((640,1716,.5),(720,1850,-.9),(1010,1700,1.2)): c.save(); c.translate(x,y); c.rotate(r); g.rr(-7,0,14,52,5); g.fs('#c9d3e6',INK,6); g.rr(-22,-14,44,22,9); g.fs('#e6ecf7',INK,6); c.restore()
    c.save(); c.translate(872,1808); c.rotate(-.5); g.rr(-130,-17,230,34,14); g.fs('#ff8a3d',INK,9); c.arc(122,0,46,.62,TAU-.62); c.line_to(122,-14); c.line_to(122,14); c.close_path(); g.fs('#d5deee',INK,9); c.restore()
def mouse(g,x,y,k,t,j,ox,oy,good,hat,co):
    c=g.c; b=-26*abs(sin(TAU*t*2+j)) if good else 4*sin(TAU*t*.8+j*2); c.save(); c.translate(x,y); g.shadow(0,62,70,13,.45); c.translate(0,b); c.scale(k,k)
    c.move_to(-40,40); c.curve_to(-96,60,-92,0,-70+10*sin(TAU*t*.4+j),-10); g.stroke(INK,15); c.move_to(-40,40); c.curve_to(-96,60,-92,0,-70+10*sin(TAU*t*.4+j),-10); g.stroke('#ff9db5',6)
    g.ell(0,26,46,42); g.fs(co,INK,8); g.rr(-30,8,60,56,14); g.fs('#3f7bea',INK,6); g.circ(0,34,8); g.fill('#ffe14d')
    for s in(-1,1): g.circ(s*46,-62,29); g.fs(co,INK,8); g.circ(s*46,-62,15); g.fill('#ffa9bd')
    g.ell(0,-34,54,44); g.fs(co,INK,8)
    c.arc(0,-56,46,pi,TAU); c.close_path(); g.fs(hat,INK,8); g.rr(-58,-64,116,17,8); g.fs(hat,INK,7); g.rr(-9,-104,18,42,8); g.fs('#ffffff',INK,5)
    for s in(-1,1): look(g,s*20,-30,17,ox-x,oy-y,.12 if 2.1+j<t%5<2.23+j else 1)
    g.ell(0,-12,9,7); g.fs('#ff7f9f',INK,4)
    if good: c.arc(0,-4,14,0,pi); c.close_path(); g.fs('#7a1a2c',INK,5)
    else: c.move_to(-12,1); c.curve_to(-4,7,4,7,12,-1); g.stroke(INK,5)
    c.restore(); return b
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X
    # paper planes drift high up, a toy top spins on the right shelf, a caterpillar peeks past the blocks
    for i in range(2): u=(t/10+i*.5)%1; x=-120+1320*u; y=140+34*sin(TAU*u*2+i*2); c.save(); c.translate(x,y); c.rotate(.14*cos(TAU*u*2+i*2)); g.poly([(-44,-22),(54,0),(-30,24),(-18,2)]); g.fs(('#ffffff','#ffe9a0')[i],INK,7); c.move_to(-18,2); c.line_to(54,0); g.stroke(INK,5); c.restore()
    w=.12*sin(TAU*t*.6); c.save(); c.translate(960,742); c.rotate(w); g.poly([(-62,-66),(62,-66),(0,-2)]); g.fs('#ff5f7f',INK,8); g.ell(0,-70,64,18); g.fs('#ffd23f',INK,8); g.rr(-8,-124,16,50,8); g.fs('#4f8dff',INK,6)
    for i in range(4): a=TAU*t*.8+i*TAU/4; g.ell(50*cos(a),-70+11*sin(a),8,5); g.fill('#ff5f7f')
    c.restore()
    for s in(-1,1): look(g,960+s*20+w*40,702,15,ox,oy)
    # tin elephant
    B=-10*abs(sin(TAU*t*2)) if good else 0; j=(3*sin(TAU*t*5) if int(t*2)%5==0 else 0) if not good else 0
    g.shadow(540,1350,330,26,.5); key(g,786,1180,t,good)
    for s in(-1,1): g.rr(540+s*132-74,1258,148,92,30); g.gfs('#6fa0ff','#3a62d8',1258,1350,INK,10); [(c.arc(540+s*132+q*38,1350,15,pi,TAU),c.close_path(),g.fs('#ffe9a0',INK,5)) for q in(-1,0,1)]
    c.save(); c.translate(j,B)
    # ears, body, head
    for s in(-1,1):
        f=.06*sin(TAU*t*.4)+(.2*abs(sin(TAU*t*2)) if good else 0); c.save(); c.translate(540+s*104,690); c.rotate(-s*f); g.curve([(0,-70),(s*80,-112),(s*160,-70),(s*172,20),(s*120,96),(s*40,84),(0,50)]); g.gfs('#86b4ff','#4a78ea',570,790,INK,10); g.curve([(s*24,-40),(s*84,-76),(s*132,-44),(s*138,16),(s*98,64),(s*40,52)]); g.fill('#ffa9c4'); c.restore()
    g.rr(292,786,496,510,170); g.gfs('#86b4ff','#3f69e0',786,1296,INK,11)
    for s in(-1,1): [(g.circ(540+s*218,930+q*58,8),g.fs('#ffe27a',INK,4)) for q in range(5)]
    # open belly: dark works with two stuck gears
    c.save(); c.translate(X,Y); g.circ(0,0,218); g.fs('#ffe9a0',INK,10); [(g.circ(207*cos(a*TAU/12+.2),207*sin(a*TAU/12+.2),6),g.fill('#b8690f')) for a in range(12)]; g.circ(0,0,194); g.fs('#1b2250',INK,9); g.circ(0,0,190); c.clip()
    for th,n,co in((36,7,'#ff8f5a'),(180,6,'#7de0d0'),(-72,7,'#ff7fa8')):
        r=math.radians(th); rp=119*n/10; d=119+rp+1; tr=(.018*sin(TAU*t*5) if not good else 0); c.save(); c.translate(d*cos(r),d*sin(r)); gear(g,n,rp+13,rp-16,r+pi+pi/n+tr); g.fs(co,INK,8); g.circ(0,0,rp*.42); g.fs('#1b2250',INK,6); c.restore()
    c.restore()
    c.save(); c.translate(X,Y); g.circ(0,0,14); g.fs('#c9d3e6',INK,6); c.restore()
    g.ell(540,684,138,124); g.gfs('#a8caff','#5f8ef2',560,806,INK,11); g.ell(486,604,34,13,-.5); g.fill('#ffffff',.6)
    # little fez-like drum cap
    g.rr(492,546,96,46,10); g.fs('#ff5f7f',INK,8); c.move_to(492,569); c.line_to(588,569); g.stroke('#ffe27a',8)
    for s in(-1,1):
        if good: c.arc(540+s*56,672,26,pi*1.1,pi*1.9); g.stroke(INK,11)
        else: look(g,540+s*56,664,32,ox,oy,.12 if 3.1<t%5<3.23 else 1); c.move_to(540+s*30,620); c.line_to(540+s*84,632); g.stroke(INK,8)
        g.ell(540+s*98,712,17,12); g.fill('#ff9dbb',.9)
        # tusks
        g.curve([(540+s*44,738),(540+s*66,736),(540+s*70,776),(540+s*50,784)]); g.fs('#fff6e0',INK,6)
    q=14*sin(TAU*t*.4); tr=[(540,706),(538,768),(572,806),(632,800),(660+q*.4,752),(648+q,706-(26 if good else 0))]; g.curve(tr,False); p=c.copy_path(); g.stroke(INK,70); c.append_path(p); g.stroke('#8db5fc',50)
    g.ell(tr[-1][0]-9,tr[-1][1]-8,6,9); g.fill('#3a62d8'); g.ell(tr[-1][0]+9,tr[-1][1]-8,6,9); g.fill('#3a62d8')
    for a,b in((520,752),(556,792),(610,806)): c.move_to(a+4,b-6); c.curve_to(a+14,b-2,a+18,b-8,a+26,b-20); g.stroke('#4a78ea',5)
    # arms with cymbals
    for s in(-1,1):
        cx=540+s*(206 if good else 300)+s*6*sin(TAU*t*.8); cy=880-(20 if good else 0); c.move_to(540+s*226,870); c.curve_to(540+s*262,930,cx+s*10,930,cx,cy); g.stroke(INK,46); c.move_to(540+s*226,870); c.curve_to(540+s*262,930,cx+s*10,930,cx,cy); g.stroke('#6f9df8',28)
        c.save(); c.translate(cx,cy); c.rotate(-s*.18); g.ell(-s*14,0,20,78); g.gfs('#fff0a0','#f0a81c',-78,78,INK,9); g.ell(-s*20,0,9,24); g.fs('#ffd04a',INK,5); c.restore()
    c.restore()
    # the proud repair team
    b=mouse(g,70,1276,1,t,0,ox,oy,good,'#ffcf3f','#c9b3a2')
    c.save(); c.translate(204,1262+b*.5); c.rotate(.04*sin(TAU*t*.4)-.05); g.rr(-9,20,18,76,6); g.fs('#d98345',INK,6); g.rr(-88,-62,176,98,14); g.fs('#4dd08a' if good else '#ffffff',INK,9); g.text('ALL',0,-36,40,INK if not good else '#ffffff',INK,0 if not good else 4); g.text('FIXED!',0,8,48,'#e0325c' if not good else '#ffffff',INK,0 if not good else 4); c.restore()
    mouse(g,1000,1276,1,t,1.3,ox,oy,good,'#ff8a3d','#f3e8de')
    g.rr(822,1268,118,78,12); g.fs('#ff5f7f',INK,9); c.move_to(852,1268); c.curve_to(852,1236,910,1236,910,1268); g.stroke(INK,10); g.rr(834,1290,94,38,8); g.fill('#ffffff'); g.text('TOOLS',881,1309,31,INK,INK,0)
def over(g,t,ox,oy,sc):
    c=g.c
    if sc<95 and abs(ox-X)>150: # question marks above the gear
        s=1+.1*sin(TAU*t*.8); g.text('?',ox+112,oy-140,76,'#ffe14d',INK,9,k=s,rot=.2)
    if sc>=88:
        for i in range(12): a=i*TAU/12+.13; r=244+18*sin(TAU*t*2+i); x,y=X+r*cos(a),Y+r*sin(a); c.save(); c.translate(x,y); c.rotate(a); g.rr(-20,-7,40,14,7); g.fs(('#ffe14d','#ffffff','#ff9ad0')[i%3],INK,5); c.restore()
