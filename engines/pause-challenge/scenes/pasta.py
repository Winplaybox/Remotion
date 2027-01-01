from pc import *
from scenes.seeds import look
# joke: opera night on a spaghetti stage; the meatball tenor in a top hat is late, a tomato conducts with a breadstick, the garlic choir hums, spotlights chase the star
X,Y,ROT=540,890,0; PASSES=[88,90,68,54]; LIFT=70; LEAN=-22; SIDE=1; AMP=372; HEAD=['PASTA TIME!','PAUSE ON THE STAGE']
SAY="The pasta opera lost its star! Can you land the meatball?"; VOICE='am_michael'; ROOT=220; SEQ=[0,5,7,0]
def path(g):
    c=g.c; p=[]
    for i in range(23): a=math.radians(-58+i*(296/22)); r=124+4*sin(i*.9)+2*cos(i*.55); p.append((r*cos(a),r*sin(a)))
    c.new_path(); c.move_to(*p[0]); n=len(p)
    for i in range(n-1):
        a,b,d,e=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,n-1)]; c.curve_to(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,*d)
    c.line_to(-104,-100); c.curve_to(-112,-120,-104,-128,-90,-128); c.line_to(-62,-126); c.line_to(-72,-212); c.curve_to(-40,-226,40,-226,72,-212); c.line_to(62,-126); c.line_to(90,-128); c.curve_to(104,-128,112,-120,104,-100); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; path(g); g.fs('#a4552f',INK,10); c.save(); path(g); c.clip()
    c.rectangle(-140,-140,280,290); g.grad('#c9713f','#7d3a22',-110,130); c.fill()
    for i in range(24): a=rnd(i,2)*TAU; r=112*rnd(i,3)**.5; g.ell(r*cos(a),r*sin(a),8+7*rnd(i,4),5+4*rnd(i,5),a); g.fill(('#e08d57','#5f2817','#6fbf4e')[i%3],.65)
    c.move_to(-130,-66); c.curve_to(-90,-20,-70,-60,-40,-40); c.curve_to(-14,-22,10,-66,40,-46); c.curve_to(70,-24,96,-56,130,-60); c.line_to(130,-140); c.line_to(-130,-140); c.close_path(); g.fill('#e8392c'); g.ell(-70,-72,24,8,-.4); g.fill('#ff9a86',.9)
    c.restore(); path(g); g.stroke(INK,10)
    # top hat
    c.move_to(-62,-124); c.line_to(-72,-212); c.curve_to(-40,-226,40,-226,72,-212); c.line_to(62,-124); c.close_path(); g.gfs('#4a3a86','#2a1f56',-220,-120,INK,9); c.move_to(-66,-158); c.line_to(66,-158); c.line_to(62,-128); c.line_to(-62,-128); c.close_path(); g.fs('#ffcf3f',INK,6); c.move_to(-48,-200); c.line_to(-44,-172); g.stroke('#9a8ae0',9)
    g.rr(-108,-130,216,30,15); g.fs('#3a2c70',INK,9)
    for s in(-1,1): look(g,s*42,-22,28,0 if good else -dx,300,.12 if 2.2<t%5<2.33 else 1); g.ell(s*88,16,14,10); g.fill('#ff8d6a',.85)
    if good: g.ell(0,50,32,34); g.fs('#6b1226',INK,7); g.ell(0,68,20,12); g.fill('#ff8fa0')
    else: g.ell(0,52,12,14); g.fs('#6b1226',INK,6)
    for s in(-1,1): c.move_to(0,20); c.curve_to(s*18,8,s*42,14,s*52,30); c.curve_to(s*60,40,s*74,32,s*72,16); c.curve_to(s*82,44,s*54,58,s*36,46); c.curve_to(s*22,38,s*10,34,0,34); c.close_path(); g.fill(INK)
    for s in(-1,1): g.poly([(0,104),(s*46,82),(s*46,126)]); g.fs('#ffffff',INK,7)
    g.circ(0,104,12); g.fs('#ffcf3f',INK,6)
def noodle(g,p,w=17,co='#ffd873'): g.curve(p,False); pp=g.c.copy_path(); g.stroke('#8a4a12',w+10); g.c.append_path(pp); g.stroke(co,w); g.c.append_path(pp); g.c.save(); g.c.translate(-2,-3); g.stroke('#fff3b8',4,.75); g.c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#16205a','#4b3aa0',480,1180); c.fill()
    # painted town
    g.circ(806,690,74); g.fs('#fff0b0',INK,8); [(g.circ(a,b,r),g.fill('#efd486')) for a,b,r in((784,668,14),(826,712,18),(824,662,8))]
    g.curve([(100,1200),(100,1000),(260,930),(420,990),(600,940),(790,1000),(980,950),(980,1200)]); g.fs('#2f3f94',INK,8)
    for x,w,h,co in((205,92,190,'#ff9d5c'),(300,80,130,'#ffd27a'),(760,84,150,'#f7a9c4'),(850,92,215,'#ffb45e')):
        c.rectangle(x-w/2,1150-h,w,h); g.fs(co,INK,8); g.poly([(x-w/2-12,1150-h),(x,1150-h-46),(x+w/2+12,1150-h)]); g.fs('#d1453f',INK,8)
    # stage
    c.rectangle(-10,1150,1100,236); g.gfs('#c9793f','#8d4a2b',1150,1386,INK,9)
    for i in range(-6,14): c.move_to(540+(i-4)*62,1150); c.line_to(540+(i-4)*108,1386); g.stroke('#5f2c1c',5,.55)
    c.rectangle(-10,1386,1100,560); g.gfs('#5a1433','#1d0a22',1386,1800,INK,9); c.rectangle(-10,1380,1100,26); g.fs('#ffc53f',INK,8)
    # plate and spaghetti hill
    g.shadow(540,1306,430,34,.5); g.ell(540,1258,400,74); g.fs('#ffffff',INK,10); g.ell(540,1246,336,50); g.fs('#dfe8ff','#9fb0dd',5)
    hill=[(222,1250),(258,1130),(350,1050),(450,1002),(540,990),(630,1002),(730,1050),(822,1130),(858,1250),(700,1282),(540,1290),(380,1282)]
    g.curve(hill); g.fs('#e8a93a',INK,12); c.save(); g.curve(hill); c.clip()
    R=random.Random(5)
    for k in range(46):
        x=540+R.uniform(-290,290); y=1040+R.uniform(0,220); a=R.uniform(-.7,.7); L=R.uniform(90,170); b=R.uniform(-70,70)
        noodle(g,[(x-L*cos(a),y-L*sin(a)),(x-L*.3,y-L*.3*sin(a)-b),(x+L*.3,y+L*.3*sin(a)+b*.6),(x+L*cos(a),y+L*sin(a))],17,('#ffd873','#ffe08a','#f8c655')[k%3])
    c.restore(); g.curve(hill); g.stroke(INK,10)
    # swirls hanging over the plate
    for s in(-1,1): noodle(g,[(540+s*300,1180),(540+s*352,1226),(540+s*340,1284),(540+s*300,1300),(540+s*286,1272)])
    # sauce
    g.curve([(380,1064),(430,1006),(540,980),(650,1006),(704,1066),(716,1130),(676,1112),(652,1172),(612,1110),(560,1130),(520,1208),(484,1120),(436,1104),(414,1148),(384,1120)]); g.gfs('#ff5a3c','#c9241f',990,1200,INK,9); g.ell(454,1044,34,10,-.5); g.fill('#ffb09a',.9); g.ell(640,1040,16,7,.6); g.fill('#ffb09a',.9)
    for x,y,r in((398,1190,-.5),(690,1186,.6)): c.save(); c.translate(x,y); c.rotate(r); c.move_to(-46,0); c.curve_to(-20,-32,22,-28,46,0); c.curve_to(22,28,-20,32,-46,0); g.fs('#4fc05a',INK,7); c.move_to(-34,0); c.line_to(32,0); g.stroke('#237a3a',5); c.restore()
def garlic(g,x,y,k,t,j,ox,oy,good):
    c=g.c; b=-26*abs(sin(TAU*t*2+j)) if good else -5*abs(sin(TAU*t*.8+j)); c.save(); c.translate(x,y+b); c.rotate(.05*sin(TAU*t*.8+j*2)); c.scale(k,k)
    g.curve([(-8,-112),(8,-112),(20,-70),(62,-34),(76,18),(50,66),(0,76),(-50,66),(-76,18),(-62,-34),(-20,-70)]); g.gfs('#fffaf0','#e7d3ea',-110,70,INK,9)
    for s in(-1,1): c.move_to(s*8,-74); c.curve_to(s*40,-30,s*46,20,s*26,64); g.stroke('#c9a3d6',5)
    for s in(-1,1): look(g,s*27,-6,19,ox-x,oy-y,.12 if 1.3+j<t%5<1.43+j else 1); g.ell(s*50,22,10,7); g.fill('#ff9db0',.9)
    o=1 if good else .35+.3*abs(sin(TAU*t*.8+j)); g.ell(0,34,13+5*o,22*o); g.fs('#6b1226',INK,6)
    c.restore()
def note(g,x,y,k,co,r=0):
    c=g.c; c.save(); c.translate(x,y); c.rotate(r); c.scale(k,k); c.move_to(14,24); c.line_to(14,-34); c.curve_to(22,-20,44,-18,38,6); g.stroke(INK,18); g.ell(0,26,18,13,-.3); g.fs(co,INK,9); c.move_to(14,24); c.line_to(14,-34); c.curve_to(22,-20,44,-18,38,6); g.stroke(co,8); c.restore()
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X
    # stars and lit windows on the painted town
    for i in range(16): a=.35+.6*abs(sin(TAU*t*.2+i*1.7)); g.circ(170+740*rnd(i,1),560+300*rnd(i,2),4+3*rnd(i,3)); g.fill('#ffffff',a)
    for i,(x,y) in enumerate(((186,1002),(224,1002),(186,1066),(224,1066),(300,1066),(760,1050),(832,978),(870,978),(832,1048),(870,1048))): on=good or (int(t/2.5)+i)%3; g.rr(x-12,y-18,24,34,6); g.fs('#fff2a0' if on else '#5a3a6a',INK,5)
    # spotlights chase the star
    for s,x0 in((-1,60),(1,1020)):
        dx,dy=ox-x0,oy-520; d=math.hypot(dx,dy); nx,ny=-dy/d,dx/d; c.move_to(x0+nx*14,520+ny*14); c.line_to(ox+nx*150,oy+ny*150); c.line_to(ox-nx*150,oy-ny*150); c.line_to(x0-nx*14,520-ny*14); c.close_path(); g.fill('#a8ffd0' if good else '#fff6c0',.24 if good else .17)
    g.circ(ox,oy,165); g.fill('#fff6c0',.14)
    # dark hollow where he belongs
    c.save(); c.translate(X,Y); path(g); g.fill('#1a0f3f',.62); c.restore()
    # curtains
    for s in(-1,1):
        w=12*sin(TAU*t*.2+s)-(26 if good else 0); e=540-s*(540); q=lambda v:e+s*v
        c.move_to(q(-20),430); c.line_to(q(176),430); c.curve_to(q(180+w),700,q(150+w),840,q(76+w*.4),930); c.curve_to(q(120+w),1060,q(130+w),1130,q(116+w),1196); c.line_to(q(-20),1196); c.close_path(); g.gfs('#e33a5b','#8e1440',430,1196,INK,10)
        for v in(34,74,116): c.move_to(q(v),470); c.curve_to(q(v+w*.6),700,q(v*.9+w*.6),840,q(v*.5+w*.3),920); g.stroke('#7a0f38',7,.6); c.move_to(q(v*.5+w*.3),946); c.curve_to(q(v*.9+w*.4),1040,q(v+w*.5),1110,q(v+w*.5),1186); g.stroke('#7a0f38',7,.6)
        g.rr(min(q(-20),q(92)),914,112,34,14); g.fs('#ffc53f',INK,7); c.move_to(q(70),946); c.line_to(q(70+w*.3),1000); g.stroke(INK,20); c.move_to(q(70),946); c.line_to(q(70+w*.3),1000); g.stroke('#ffc53f',10)
    c.rectangle(-10,-10,1100,470); g.grad('#8e1440','#c92a50',0,470); c.fill()
    for i in range(5): x=108+i*216; b=5*sin(TAU*t*.2+i); c.move_to(x-108,430); c.curve_to(x-90,556+b,x+90,556+b,x+108,430); c.close_path(); g.gfs('#e33a5b','#a81d49',430,540,INK,9); c.move_to(x-104,446); c.curve_to(x-82,540+b,x+82,540+b,x+104,446); g.stroke('#ffc53f',11)
    c.rectangle(-10,-10,1100,446); g.grad('#8e1440','#c92a50',0,440); c.fill()
    for i in range(13): c.move_to(i*90,0); c.line_to(i*90,436); g.stroke('#6b0c30',8,.45)
    # tomato conductor
    x,y=140,1170; b=-20*abs(sin(TAU*t*2)) if good else 4*sin(TAU*t*.8); g.rr(66,1238,148,96,10); g.fs('#ffd23f',INK,9); [(g.ell(a,d,r,r*.8),g.fs('#e8a51f',INK,4)) for a,d,r in((98,1270,13),(146,1296,17),(188,1266,10))]
    a=-.75+(.5*sin(TAU*t*2) if good else .32*sin(TAU*t*.8)); c.save(); c.translate(x+58,y+4+b); c.rotate(a); c.move_to(0,0); c.line_to(52,0); g.stroke(INK,20); c.move_to(0,0); c.line_to(52,0); g.stroke('#4fc05a',9); g.rr(40,-15,122,30,15); g.fs('#f0b45c',INK,7); [(c.move_to(66+q*28,-9),c.line_to(74+q*28,8),g.stroke('#b9742a',5)) for q in range(3)]; c.restore()
    g.curve([(x,y-72+b),(x+60,y-58+b),(x+82,y+4+b),(x+54,y+62+b),(x,y+72+b),(x-54,y+62+b),(x-82,y+4+b),(x-60,y-58+b)]); g.gfs('#ff6a4d','#d32a2a',y-70,y+72,INK,10); g.ell(x-50,y-34+b,9,18,.6); g.fill('#ffffff',.6)
    for i in range(5): q=-pi/2+(i-2)*.62; c.save(); c.translate(x,y-68+b); c.rotate(q); c.move_to(0,-9); c.line_to(44,0); c.line_to(0,9); c.close_path(); g.fs('#4fc05a',INK,5); c.restore()
    for s in(-1,1): look(g,x+s*29,y-10+b,21,ox,oy,.12 if 3.6<t%5<3.73 else 1)
    if good: c.arc(x,y+22+b,20,0,pi); c.close_path(); g.fs('#6b1226',INK,6)
    else: c.move_to(x-13,y+32+b); c.line_to(x+13,y+30+b); g.stroke(INK,7)
    garlic(g,994,1150,.86,t,0,ox,oy,good); garlic(g,910,1220,1,t,1.1,ox,oy,good)
    if sc<40:
        for i in range(4): u=(t/2.5+i/4)%1; note(g,870-60*u+26*sin(TAU*u+i),1080-230*u,.62,('#ffe14d','#7de8ff','#ff9ad0','#8dff9a')[i],.2*sin(TAU*u))
    # footlights
    for i in range(9): x=60+i*120; g.glow(x,1376,70,'#fff0a0',.3+.25*sin(TAU*t*.4+i)**2+(.3 if good else 0)); c.arc(x,1382,26,pi,TAU); c.close_path(); g.fs('#fff6c8',INK,7)
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95
    # audience in the pit
    for j,(x,co,k) in enumerate(((90,'#ff6a4d',0),(290,'#f3e6f7',1),(490,'#b98a5a',2),(690,'#8fd15a',3),(890,'#d78bd8',1),(1040,'#ff9a3f',0))):
        y=1812+(-44*abs(sin(TAU*t*2+j)) if good else 5*sin(TAU*t*.4+j*1.3))
        if k==2: g.rr(x-40,y-10,80,160,30); g.fs('#f7ead0',INK,9); c.arc(x,y+6,98,pi,TAU); c.close_path(); g.fs(co,INK,9); [(g.circ(x+a,y+b,10),g.fill('#e6c79a')) for a,b in((-44,-26),(6,-58),(48,-24))]
        else:
            g.circ(x,y+50,88); g.fs(co,INK,9)
            if k==0: [ (c.move_to(x,y-34),c.line_to(x+30*q,y-64+8*abs(q)),g.stroke('#2f9a48',11)) for q in(-1,0,1)]
            if k==1: c.move_to(x-22,y-30); c.curve_to(x-8,y-60,x-6,y-74,x,y-90); c.curve_to(x+6,y-74,x+8,y-60,x+22,y-30); c.close_path(); g.fs(co,INK,8)
            if k==3: c.move_to(x,y-36); c.curve_to(x+4,y-60,x+20,y-70,x+34,y-68); g.stroke('#2f7a38',13)
    if sc>=88:
        for i in range(9): a=pi*1.02+i*pi*.96/8; r=270+20*sin(TAU*t*2+i); note(g,X+r*cos(a),Y+20+r*.92*sin(a),.8,('#ffe14d','#7de8ff','#ff9ad0','#8dff9a')[i%4],.25*sin(i*2))
