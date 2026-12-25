from pc import *
# joke: the tomato soup is a hot tub and the croutons are relaxing in it; one friend is missing
X,Y,ROT=540,950,0; PASSES=[84,96,64,56]; LIFT=95; LEAN=34; SIDE=1; HEAD=["SOUP'S ON!",'DROP THE CROUTON IN']
SAY="It's a soup hot tub! Pause when the crouton hops in."; VOICE='am_puck'; ROOT=196; SEQ=[0,5,2,7]
SIL=[(-108,-52),(-66,-108),(108,-108),(108,58),(66,112),(-108,112)]
def soft(g,p,r=20):
    c=g.c; n=len(p); c.new_path()
    for i in range(n):
        a,b,d=p[i-1],p[i],p[(i+1)%n]; u=math.hypot(a[0]-b[0],a[1]-b[1]); v=math.hypot(d[0]-b[0],d[1]-b[1]); s=(b[0]+(a[0]-b[0])*r/u,b[1]+(a[1]-b[1])*r/u); e=(b[0]+(d[0]-b[0])*r/v,b[1]+(d[1]-b[1])*r/v)
        c.move_to(*s) if i==0 else c.line_to(*s); c.curve_to(b[0],b[1],b[0],b[1],*e)
    c.close_path()
def shape(g): soft(g,SIL)
def crouton(g,look=(0,0),mood='smile',bl=1,seed=0):
    c=g.c; shape(g); g.fs('#c97a2c',INK,10); soft(g,[(-104,-52),(-64,-104),(104,-104),(66,-52)],8); g.fill('#ffd68a'); soft(g,[(68,-50),(105,-100),(105,56),(68,106)],8); g.fill('#b5651f')
    soft(g,[(-108,-52),(66,-52),(66,112),(-108,112)],18); g.gfs('#ffc566','#eb9a3c',-52,112,INK,7)
    for i in range(9): g.ell(-92+150*rnd(i,seed+3),-36+134*rnd(i,seed+4),5+5*rnd(i,seed+5),4+3*rnd(i,seed+6)); g.fill('#c47a2a',.55)
    for i in range(5): g.ell(-50+130*rnd(i,seed+7),-88+22*rnd(i,seed+8),9,5); g.fill('#5fae4a')
    if mood=='cool': 
        for s in(-1,1): g.rr(-21+s*38-32,-14,64,42,16); g.fs('#2b2350',INK,6); c.move_to(-21+s*38-14,2); c.line_to(-21+s*38+2,-6); g.stroke('#ffffff',6,.8)
        c.move_to(-34,2); c.line_to(-8,2); g.stroke(INK,9); c.arc(-14,46,22,.1,pi-.6); g.stroke(INK,7)
    elif mood=='spa':
        for s in(-1,1): g.circ(-21+s*36,8,29); g.fs('#c9f0a0',INK,6); g.circ(-21+s*36,8,19); g.fill('#e9fbd0'); [(g.ell(-21+s*36+9*cos(a),8+9*sin(a),4,2.5,a),g.fill('#7fb85a')) for a in(0,2.1,4.2)]
        c.arc(-21,48,17,.2,pi-.2); g.stroke(INK,7)
    else:
        for s in(-1,1): g.ell(-21+s*36,6,23,25*bl); g.fs('#ffffff',INK,6); g.ell(-21+s*36+9*look[0],6+9*look[1]*bl,12,13*bl); g.fill(INK); g.circ(-21+s*36+9*look[0]+4,1+9*look[1],4*bl); g.fill('#ffffff')
        if mood=='wow': g.ell(-21,60,20,24); g.fs('#8a2030',INK,6); g.ell(-21,72,12,8); g.fill('#ff8a8a')
        else: c.arc(-21,44,20,.1,pi-.1); g.stroke(INK,7)
    for s in(-1,1): g.ell(-21+s*66,42,12,8); g.fill('#ff8a6a',.8)
HAPPY=[0]
def obj(g,t):
    c=g.c; c.save(); c.translate(8,16); shape(g); g.fill('#000000',.28); c.restore(); crouton(g,(0,.2 if HAPPY[0] else .7),'smile' if HAPPY[0] else 'wow',1)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0f5a55','#4fb09a',0,1300); c.fill()
    for x in range(0,W,90): c.move_to(x,0); c.line_to(x,1290); g.stroke('#08403f',5,.4); c.move_to(x+7,0); c.line_to(x+7,1290); g.stroke('#ffffff',3,.12)
    # shelf with jars
    g.rr(-20,700,1120,28,8); g.fs('#c98a4c',INK,9)
    for k,(x,w,h,co) in enumerate(((84,92,112,'#ffd66b'),(200,80,86,'#e8604a'),(318,96,124,'#f4e3c0'),(762,96,124,'#8fcf5a'),(880,80,86,'#ffd66b'),(996,92,112,'#b98be0'))):
        g.rr(x-w/2,700-h,w,h,16); g.fs('#dff5f2',INK,8); c.save(); g.rr(x-w/2+4,700-h+4,w-8,h-8,13); c.clip(); c.rectangle(x-w/2,700-h*.7,w,h); g.fill(co)
        for q in range(16): g.ell(x-w/2+w*rnd(q,k+40),700-h*.68*rnd(q,k+60),8,5,rnd(q,k)*3); g.fill('#ffffff' if q%2 else '#7a3a2a',.35)
        c.restore(); g.rr(x-w/2-5,700-h-20,w+10,26,8); g.fs('#ff8a4d' if k%2 else '#f6f0dd',INK,7)
    c.rectangle(0,1290,W,640); g.grad('#ffc94d','#f0983a',1290,1920); c.fill()
    for i in range(12): c.rectangle(i*180,1290,90,640); g.fill('#ffffff',.25)
    for j in range(4): c.rectangle(0,1330+j*170,W,85); g.fill('#ffffff',.25)
    c.rectangle(-10,1280,1100,22); g.fs('#fff0c2',INK,8)
    g.shadow(540,1420,470,70,.5)
    c.move_to(82,980); c.curve_to(96,1240,260,1410,400,1420); c.line_to(680,1420); c.curve_to(820,1410,984,1240,998,980); c.close_path(); g.gfs('#ffffff','#b9d4ee',980,1420,INK,11)
    c.save(); c.move_to(82,980); c.curve_to(96,1240,260,1410,400,1420); c.line_to(680,1420); c.curve_to(820,1410,984,1240,998,980); c.close_path(); c.clip()
    for i in range(13): x=70+i*78; g.poly([(x,1222),(x+39,1270),(x+78,1222),(x+39,1318)]); g.fill('#3f8fe0' if i%2 else '#ff6a4d',.9)
    c.restore()
    g.ell(540,980,460,236); g.fs('#ffffff',INK,11); g.ell(540,986,424,206); g.gfs('#ff7a45','#d9301f',780,1192,INK,8)
def ring(g,x,y,a,al): g.ell(x,y,a,a*.42); g.stroke('#ffc09a',7,al)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; HAPPY[0]=good; k=sc/100; c.save(); g.ell(540,986,420,202); c.clip()
    # cream swirl drifting
    for q in(0,1):
        pts=[]
        for i in range(44): a=i*.24+q*pi+.25*sin(TAU*t/10); r=22+i*8.6; pts.append((540+r*cos(a),986+r*.48*sin(a)))
        g.curve(pts,False); g.stroke('#ffe9d0',13,.55)
    for i in range(16):
        u=(t/2.5+rnd(i,2))%1; g.ell(170+740*rnd(i,3),850+290*rnd(i,4),4+17*u,3+9*u); g.stroke('#ffd0b0',5,.9*(1-u))
    for i in range(3): u=(t/2.5+i/3)%1; ring(g,540,1052,110+(170+70*k)*u,.75*(1-u))
    c.restore()
    # basil
    for x,y,r in((456,816,.4),(640,822,2.6),(545,1156,.1)): c.save(); c.translate(x,y+4*sin(TAU*t/2.5+x)); c.rotate(r+.08*sin(TAU*t/5)); c.move_to(-46,0); c.curve_to(-20,-30,22,-26,46,0); c.curve_to(22,26,-20,30,-46,0); g.fs('#4fb84a',INK,6); c.move_to(-34,0); c.line_to(32,0); g.stroke('#2b7a34',5); c.restore()
    # friends in the tub
    for j,(x,y,m,s) in enumerate(((236,900,'cool',.62),(842,896,'spa',.62),(284,1046,'smile',.56),(796,1046,'smile',.56))):
        b=6*sin(TAU*t/2.5+j*1.6)-(16*abs(sin(TAU*t*2)) if good else 0); r=.07*sin(TAU*t/5+j); g.ell(x,y+60,78,18); g.fill('#a81f18',.4)
        a=math.atan2(oy-y,ox-x); c.save(); c.translate(x,y+b); c.rotate(r); c.scale(s*(1 if j%2==0 else 1),s); crouton(g,(cos(a),sin(a)),'wow' if good and m=='smile' else m,.1 if 1.9+j%2*.4<t%5<2.03+j%2*.4 else 1,j*10+20); c.restore()
        g.ell(x,y+70,66,15); g.fill('#e94b2e' if y<1000 else '#e23c26'); c.save(); c.translate(x,y+66); c.scale(1,.22); c.new_sub_path(); c.arc(0,0,74,pi*.05,pi*.95); c.restore(); g.stroke('#ffc09a',6,.8)
    # steam
    for i in range(6):
        u=(t/5+rnd(i,31))%1; x=150+i*156; y=800-250*u; c.move_to(x,y+60)
        c.curve_to(x-34,y+30,x+34,y-10,x+8*sin(TAU*t/5+i),y-50); g.stroke('#ffffff',20,.32*sin(pi*u))
def over(g,t,ox,oy,sc):
    if sc>=88:
        for i in range(12): a=pi+pi*(i+.5)/12; r=175+60*(sc-88)/12; x,y=X+r*1.1*cos(a),Y+60+r*sin(a); g.c.save(); g.c.translate(x,y); g.c.rotate(a+pi/2); g.ell(0,0,11,19); g.fs('#ff6a3d',INK,5); g.c.restore()
