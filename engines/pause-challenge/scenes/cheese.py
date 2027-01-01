from pc import *
from scenes.seeds import look
# joke: 2 AM kitchen heist. Mustard and ketchup hold a spoon that keeps the top bread up, burglar mice follow the cheese with a flashlight, and the cat sleeps right below (one eye opens when it lands)
X,Y,ROT=540,972,0; PASSES=[96,80,68,56]; LIFT=92; LEAN=17; SIDE=1; AMP=386; HEAD=['CHEESE PLEASE!','PAUSE IN THE GAP']
SAY="Shh, don't wake the cat! Can you slide the cheese in?"; VOICE='am_puck'; ROOT=185; SEQ=[0,3,5,10]
def path(g):
    c=g.c; c.new_path(); c.move_to(-176,-58); c.line_to(44,-58); c.arc_negative(74,-58,30,pi,0); c.line_to(176,-58); c.curve_to(194,-58,200,-48,200,-34); c.line_to(200,10)
    x=200
    for w,d in((62,96),(70,34),(66,74),(70,30),(68,88),(64,26)):
        c.curve_to(x,d+14,x-w,d+14,x-w,18 if w!=64 else 8); x-=w
    c.line_to(-200,-34); c.curve_to(-200,-50,-192,-58,-176,-58); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; path(g); g.gfs('#ffe45a','#ffab1f',-60,100,INK,11); c.save(); path(g); c.clip(); c.rectangle(-210,-70,420,30); g.fill('#fff3a0',.8)
    for x,y,a,b in((-146,-4,22,17),(150,2,24,19),(-96,34,13,10),(104,44,12,10),(-170,52,10,8)): g.ell(x,y,a,b); g.fs('#e88a10','#b35f08',5); g.ell(x+3,y+4,a*.7,b*.6); g.fill('#c96f08')
    c.restore(); path(g); g.stroke(INK,10); bl=.12 if 3.2<t%5<3.33 else 1
    if good:
        for s in(-1,1): c.arc(s*42,-4,20,pi*1.1,pi*1.9); g.stroke(INK,9)
        c.arc(0,14,22,0,pi); c.close_path(); g.fs('#8a1f38',INK,6)
    else:
        for s in(-1,1): look(g,s*42,-8,27,-dx,60,bl)
        g.ell(0,32,11,9+3*sin(TAU*t*2)); g.fs('#8a1f38',INK,6)
    for s in(-1,1): g.ell(s*80,18,12,8); g.fill('#ff7a5a',.8)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#0d1347','#2f4bb0',0,1300); c.fill()
    for j in range(14):
        for i in range(-1,8): g.rr(i*168+(84 if j%2 else 0)+5,j*94+5,158,84,10); g.fill('#ffffff',.035+.03*rnd(i,j))
    # window with moon
    g.rr(196,548,688,420,24); g.fs('#3a2470',INK,10); c.save(); g.rr(222,574,636,368,12); c.clip(); c.rectangle(200,560,700,400); g.grad('#3b2fa8','#d76ad8',560,960); c.fill(); g.glow(760,660,190,'#fff6c9',.6); g.circ(760,660,54); g.fill('#fff6c9'); [(g.circ(760+a,660+b,r),g.fill('#ead9a0')) for a,b,r in((-18,-14,11),(16,10,14),(-10,24,8))]
    g.curve([(180,990),(180,880),(330,820),(470,880),(640,830),(800,885),(900,850),(900,990)]); g.fill('#2b1c6b'); c.restore(); g.rr(222,574,636,368,12); g.stroke(INK,7)
    # rail with hanging pans
    c.move_to(-20,92); c.line_to(1100,92); g.stroke(INK,20); c.move_to(-20,90); c.line_to(1100,90); g.stroke('#c98a4a',9)
    # counter
    c.rectangle(-10,1268,1100,130); g.gfs('#3fd0c4','#189a9f',1268,1398,INK,10); c.rectangle(0,1274,1080,14); g.fill('#a8fff0',.8)
    c.rectangle(-10,1398,1100,300); g.gfs('#6a3fb5','#46248a',1398,1698,INK,9)
    for x in(30,800): g.rr(x,1430,250,220,18); g.stroke('#2c1466',8); g.circ(x+(215 if x<500 else 35),1540,14); g.fs('#ffcf3f',INK,6)
    c.rectangle(-10,1690,1100,240); g.gfs('#ff9f7a','#d8597a',1690,1920,INK,9)
    for i in range(7): c.move_to(i*180-60,1920); c.line_to(540+(i*180-600)*.72,1694); g.stroke('#b8405f',5,.5)
    g.ell(540,1846,420,70); g.fs('#2fb0c8',INK,9); g.ell(540,1842,370,54); g.stroke('#ffffff',6,.6)
def drop(g,x,y,k): c=g.c; c.move_to(x,y-16*k); c.curve_to(x+14*k,y+4*k,x+10*k,y+14*k,x,y+14*k); c.curve_to(x-10*k,y+14*k,x-14*k,y+4*k,x,y-16*k); g.fs('#9fe8ff',INK,4)
def bottle(g,x,co,cd,name,ox,oy,good,t,j):
    c=g.c; b=-12*abs(sin(TAU*t*2+j)) if good else 2.5*sin(TAU*t*3+j); g.shadow(x,1318,110,20,.45); c.save(); c.translate(x,b)
    g.poly([(-26,770),(-13,664),(13,664),(26,770)]); g.fs('#fff6df',INK,9); g.rr(-50,756,100,44,12); g.fs('#fff6df',INK,9)
    c.move_to(-52,798); c.curve_to(-92,830,-92,880,-88,930); c.line_to(-82,1296); c.curve_to(-82,1320,82,1320,82,1296); c.line_to(88,930); c.curve_to(92,880,92,830,52,798); c.close_path(); g.gfs(co,cd,800,1310,INK,11)
    c.move_to(-66,880); c.line_to(-62,1060); g.stroke('#ffffff',12,.45); g.rr(-74,1090,148,130,18); g.fs('#fff6df',INK,7); g.text(name,0,1155,29,cd,INK,0)
    for s in(-1,1): look(g,s*31,912,26,ox-x,oy,.12 if 1+j<t%5<1.13+j else 1); c.move_to(s*12,876+(0 if good else 8)); c.line_to(s*52,870 if not good else 860); g.stroke(INK,8)
    if good: c.arc(0,958,26,0,pi); c.close_path(); g.fs('#7a1a2c',INK,6)
    else: g.rr(-26,962,52,24,9); g.fs('#ffffff',INK,6); [(c.move_to(q*13,962),c.line_to(q*13,986),g.stroke(INK,4)) for q in(-1,0,1)]
    if not good: u=(t*.6+j*.5)%1; drop(g,(-1 if x<540 else 1)*-70,860+70*u,1.1*(1-u)+.2)
    c.restore(); return b
def mouse(g,x,y,f,ox,oy,good,t,light):
    c=g.c; b=-26*abs(sin(TAU*t*2+(0 if light else 1))) if good else 0; g.shadow(x,y+72,74,14,.4); c.save(); c.translate(x,y+b); c.scale(f,1)
    c.move_to(-46,50); c.curve_to(-110,60,-90,-10+12*sin(TAU*t*.8),-128,-16+12*sin(TAU*t*.8)); g.stroke(INK,15); c.move_to(-46,50); c.curve_to(-110,60,-90,-10+12*sin(TAU*t*.8),-128,-16+12*sin(TAU*t*.8)); g.stroke('#ffa9c0',6)
    g.ell(0,34,50,42); g.fs('#ffffff',INK,9); c.save(); g.ell(0,34,46,38); c.clip(); [(c.rectangle(-60,2+q*22,120,11),g.fill('#1c1330')) for q in range(4)]; c.restore()
    for s in(-1,1): g.circ(s*48,-76,31); g.fs('#a9b3d6',INK,8); g.circ(s*48,-74,17); g.fill('#ffa9c0')
    g.ell(0,-34,57,48); g.fs('#c3cbe8',INK,9); g.rr(-58,-60,116,38,18); g.fill(INK); c.restore()
    for s in(-1,1): look(g,x+s*23,y-41+b,17,ox,oy,.12 if 2.1<t%5<2.23 else 1)
    g.ell(x+f*6,y-12+b,9,7); g.fs('#ff7f9f',INK,4)
    if good: c.arc(x+f*6,y-4+b,13,0,pi); c.close_path(); g.fs('#7a1a2c',INK,5)
    return b
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X
    for i in range(12): x,y=240+rnd(i,4)*590,590+rnd(i,5)*190; g.circ(x,y,3+3*rnd(i,6)); g.fill('#ffffff',.35+.6*abs(sin(TAU*t*.3+i)))
    u=(t/10)%1; x=150+800*u; c.save(); g.rr(226,578,628,360,10); c.clip(); [(g.ell(x+q*46,800-(14 if q==0 else 0),56,24),g.fill('#ffffff',.3)) for q in(-1,0,1)]; c.restore()
    # pans on the rail and a 2:00 clock
    for i,(x,r,co) in enumerate(((120,58,'#ff6f7d'),(270,40,'#ffcf3f'),(960,58,'#4fd08a'),(820,40,'#ff9fd0'))):
        c.save(); c.translate(x,90); c.rotate(.09*sin(TAU*t*.3+i*1.3)); g.rr(-8,0,16,66,7); g.fs('#8d93b8',INK,7); g.circ(0,62+r,r); g.fs(co,INK,9); g.circ(0,62+r,r*.66); g.stroke('#ffffff',5,.5); c.restore()
    g.rr(430,46,220,104,24); g.fs('#2a1a55',INK,9); g.rr(448,62,184,72,12); g.fill('#0b0a24'); g.text('2:00' if int(t*2)%2==0 or good else '2 00',540,98,62,'#ff5f6f' if not good else '#4dff88',INK,0)
    # spoon held by the two bottles, top bread on strings
    for s in(-1,1): bottle(g,540+s*444,'#ffd23f' if s<0 else '#ff5563','#e8960f' if s<0 else '#c01f3f','MUSTARD' if s<0 else 'KETCHUP',ox,oy,good,t,0 if s<0 else 1.5)
    hy=(18*abs(sin(TAU*t*2)) if good else 6*sin(TAU*t*.4)); by=756+hy
    c.move_to(96,640); c.line_to(900,640); g.stroke(INK,34); c.move_to(96,640); c.line_to(900,640); g.stroke('#d99a55',17); g.ell(960,640,84,38); g.fs('#d99a55',INK,10); g.ell(960,636,56,20); g.fill('#a8652c')
    for s in(-1,1): c.move_to(540+s*150,640); c.line_to(540+s*150,by-30); g.stroke(INK,11); c.move_to(540+s*150,640); c.line_to(540+s*150,by-30); g.stroke('#ffffff',5); g.circ(540+s*150,640,20); g.stroke(INK,15); g.circ(540+s*150,640,20); g.stroke('#ffffff',7)
    c.move_to(290,by+92); c.curve_to(262,by-20,330,by-72,540,by-74); c.curve_to(750,by-72,818,by-20,790,by+92); c.curve_to(788,by+112,770,by+116,750,by+116); c.line_to(330,by+116); c.curve_to(308,by+116,292,by+112,290,by+92); c.close_path(); g.gfs('#f2a24e','#c96d28',by-74,by+116,INK,11)
    for i in range(11): a=340+rnd(i,11)*400; g.ell(a,by-36+18*rnd(i,12)+abs(a-540)*.1,9,5,rnd(i,13)*3); g.fill('#fff0c9')
    for s in(-1,1): look(g,540+s*52,by+30,29,ox,oy,.12 if .7<t%5<.83 else 1); g.ell(540+s*108,by+58,15,10); g.fill('#ff7a5a',.7)
    if good: c.arc(540,by+58,24,0,pi); c.close_path(); g.fs('#8a1f38',INK,6); g.ell(540,by+74,11,5); g.fill('#ff8fa0')
    else: g.ell(540,by+72,16,12); g.fs('#8a1f38',INK,6)
    # flashlight beam follows the cheese
    fx,fy=262,1242; a=math.atan2(oy-fy,ox-fx); d=math.hypot(ox-fx,oy-fy); n=(cos(a+pi/2),sin(a+pi/2)); q=C.LinearGradient(fx,fy,ox,oy); q.add_color_stop_rgba(0,1,.95,.55,.75); q.add_color_stop_rgba(1,1,.95,.55,.1); g.poly([(fx-n[0]*16,fy-n[1]*16),(fx+n[0]*16,fy+n[1]*16),(ox+n[0]*190,oy+n[1]*190),(ox-n[0]*190,oy-n[1]*190)]); c.set_source(q); c.fill()
    # hole, ham, tomato, lettuce, bottom bread, plate
    c.save(); c.translate(X,Y); path(g); g.fill('#170d3a',.6); c.restore()
    g.shadow(540,1350,380,26,.5); g.ell(540,1334,330,32); g.fs('#ffffff',INK,10); g.ell(540,1326,270,18); g.fill('#cfe0ff')
    g.rr(290,1226,500,92,34); g.gfs('#ffd596','#d98a3d',1226,1318,INK,10)
    p=[(262,1196)]+[(262+i*46,1188+(24 if i%2 else -6)+3*sin(TAU*t*.4+i)) for i in range(1,12)]+[(818,1196),(800,1236)]+[(790-i*50,1240+(18 if i%2 else 0)) for i in range(0,11)]; g.curve(p); g.fs('#7fe04a',INK,9)
    for i in range(3): x=386+i*154; g.rr(x-74,1142,148,46,20); g.fs('#ff5142',INK,9); g.rr(x-58,1152,116,16,8); g.fill('#ff9a7a'); [(g.ell(x+w,1160,6,4),g.fill('#ffe9a0')) for w in(-36,0,36)]
    g.curve([(276,1106),(330,1078),(430,1096),(540,1078),(650,1096),(752,1078),(806,1106),(790,1146),(690,1136),(600,1152),(500,1136),(390,1152),(290,1142)]); g.fs('#ff9db0',INK,9); c.move_to(310,1116); c.curve_to(420,1136,480,1096,580,1116); c.curve_to(660,1134,720,1100,776,1116); g.stroke('#ffffff',7,.7)
    # mice
    b=mouse(g,206,1286,1,ox,oy,good,t,1); c.save(); c.translate(244,1262+b); c.rotate(a); g.rr(-30,-13,56,26,8); g.fs('#3a4bd8',INK,7); g.poly([(20,-14),(44,-24),(44,24),(20,14)]); g.fs('#ffe14d',INK,7); c.restore(); g.circ(238,1268+b,13); g.fs('#c3cbe8',INK,6)
    b=mouse(g,880,1286,-1,ox,oy,good,t,0); c.move_to(846,1320+b); c.line_to(868,1290+b); g.stroke(INK,18); c.move_to(846,1320+b); c.line_to(868,1290+b); g.stroke('#c3cbe8',8)
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; br=5*sin(TAU*t*.3)
    # cat asleep on the rug
    c.move_to(720,1838); c.curve_to(840,1846,850,1770,780,1766+6*sin(TAU*t*.5)); g.stroke(INK,46); c.move_to(720,1838); c.curve_to(840,1846,850,1770,780,1766+6*sin(TAU*t*.5)); g.stroke('#ff9a3d',28)
    g.ell(590,1778-br,178,80+br); g.gfs('#ffb35a','#f0802a',1690,1860,INK,11)
    for q in(-1,0,1): c.move_to(620+q*48,1704-br+abs(q)*6); c.curve_to(630+q*48,1724,630+q*48,1740,622+q*48,1752); g.stroke('#c9581a',12)
    x,y=400,1786
    for s in(-1,1): w=(.25*max(0,sin(TAU*t*.8)) if s<0 else 0); c.save(); c.translate(x+s*58,y-48); c.rotate(s*.25-w); g.poly([(-32,18),(s*10,-48),(32,18)]); g.fs('#ffb35a',INK,9); g.poly([(-14,10),(s*6,-24),(14,10)]); g.fill('#ff9db5'); c.restore()
    g.ell(x,y,98,72); g.fs('#ffb35a',INK,10); g.ell(x,y+26,38,24); g.fill('#fff2dc')
    c.arc(x-40,y-8,20,.15*pi,.85*pi); g.stroke(INK,8)
    if good: look(g,x+40,y-10,24,540,972)
    else: c.arc(x+40,y-8,20,.15*pi,.85*pi); g.stroke(INK,8)
    g.ell(x,y+16,10,7); g.fs('#ff7f9f',INK,4); c.arc(x-11,y+24,11,0,pi); c.new_sub_path(); c.arc(x+11,y+24,11,0,pi); g.stroke(INK,5)
    for s in(-1,1): [(c.move_to(x+s*52,y+18+q*12),c.line_to(x+s*104,y+12+q*20),g.stroke(INK,4)) for q in(0,1)]
    for q in range(3):
        u=(t*.3+q/3)%1
        if not good: g.text('Z',300-90*u,1740-90*u+20,int(44+14*q),'#ffffff',INK,7,k=.5+.7*u,a=1-u*u,rot=-.2)
    if good: g.text('?!',262,1708,84,'#ffe14d',INK,9)
    if sc>=88:
        for i in range(12):
            a=i*TAU/12+.1; r=1+.05*sin(TAU*t*2+i); x,y=X+262*r*cos(a),Y+10+128*r*sin(a)
            if abs(cos(a))<.6: continue
            for w,co in((15,INK),(8,'#ffe14d')): c.move_to(x,y); c.line_to(x+26*cos(a),y+26*sin(a)); g.stroke(co,w)
