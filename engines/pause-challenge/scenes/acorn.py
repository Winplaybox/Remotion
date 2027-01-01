from pc import *
from scenes.seeds import look
# joke: squirrel detective hunts the nut he buried himself. His board has every suspect except him, the map is full of wrong X marks, the mole finds only his own nose
X,Y,ROT=540,1122,0; PASSES=[92,84,74,50]; LIFT=150; LEAN=-28; SIDE=-1; AMP=372; HEAD=['ACORN DROP!','PAUSE IN HIS PAWS']
SAY="Case closed? Not yet! Can you return the missing acorn?"; VOICE='af_heart'; ROOT=208; SEQ=[0,3,8,7]
def path(g):
    c=g.c; c.new_path(); c.move_to(-14,-102); c.line_to(-20,-136); c.curve_to(-20,-146,12,-150,16,-138); c.line_to(16,-102); c.curve_to(76,-98,118,-66,118,-32); c.curve_to(118,-14,108,-8,94,-8); c.curve_to(94,60,52,104,10,122); c.curve_to(4,134,-4,134,-10,122); c.curve_to(-52,104,-94,60,-94,-8); c.curve_to(-108,-8,-118,-14,-118,-32); c.curve_to(-118,-66,-76,-98,-14,-102); c.close_path()
def shape(g): path(g)
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; path(g); g.gfs('#ffd45e','#f0902a',-10,130,INK,11); c.save(); path(g); c.clip(); c.rectangle(-130,-160,260,152); g.grad('#a8643a','#7a3f2a',-110,-8); c.fill()
    for j in range(5):
        for i in range(-5,6): c.arc(i*28+(14 if j%2 else 0),-100+j*22,15,.1*pi,.9*pi); g.stroke('#5a2a1e',5)
    g.ell(-60,40,12,40,.25); g.fill('#fff2b0',.75); c.restore(); c.move_to(-94,-8); c.line_to(94,-8); g.stroke(INK,8); path(g); g.stroke(INK,10)
    if good:
        for s in(-1,1): c.arc(s*34,36,16,pi*1.1,pi*1.9); g.stroke(INK,8)
        c.arc(0,48,19,0,pi); c.close_path(); g.fs('#8a1f38',INK,6)
    else:
        for s in(-1,1): look(g,s*34,28,24,-dx,-90,.12 if 2.6<t%5<2.73 else 1)
        c.move_to(-12,64); c.curve_to(-4,72,4,72,12,64); g.stroke(INK,7)
    for s in(-1,1): g.ell(s*62,54,11,8); g.fill('#ff6f5a',.8)
def photo(g,x,y,r,name,w=164,h=186):
    c=g.c; c.save(); c.translate(x,y); c.rotate(r); g.rr(-w/2,-h/2,w,h,8); g.fs('#ffffff',INK,8); g.rr(-w/2+14,-h/2+14,w-28,h-62,6); g.fill('#9fe0e8'); g.text(name,0,h/2-24,34,INK,INK,0); c.restore()
PH=((104,672,-.07,'JAY'),(940,672,.06,'BUNNY'),(282,646,.04,'MOM?'))
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#2e1147','#64276e',0,1340); c.fill()
    for i in range(14): c.rectangle(i*84,0,40,1340); g.fill('#ffffff',.03)
    # board
    g.rr(26,540,1028,560,20); g.fs('#8a5238',INK,11); g.rr(50,564,980,512,10); g.fs('#cfc0ff',INK,7)
    for i in range(70): g.circ(60+rnd(i,1)*960,574+rnd(i,2)*490,3); g.fill('#9a86dd',.7)
    # map with many wrong marks
    c.save(); c.translate(168,938); c.rotate(.05); g.rr(-104,-104,208,208,8); g.fs('#fff0c2',INK,8); g.curve([(-90,60),(-40,20),(20,50),(90,10),(90,90),(-90,90)]); g.fill('#a8dd8a')
    for x,y in((-62,-50),(-6,-64),(52,-30),(-46,8),(14,2),(62,44),(-16,58)):
        for s in(-1,1): c.move_to(x-12,y-12*s); c.line_to(x+12,y+12*s); g.stroke('#e8344e',7)
    c.restore(); g.text('NOT HERE',168,1022,34,'#e8344e','#ffffff',5,rot=.05)
    for p in PH: photo(g,*p)
    # red string
    for a,b in(((104,596),(282,572)),((282,572),(940,596)),((104,596),(168,842)),((282,572),(168,842))): c.move_to(*a); c.curve_to(a[0]*.7+b[0]*.3,a[1]*.6+b[1]*.4+22,a[0]*.3+b[0]*.7,a[1]*.4+b[1]*.6+22,*b); g.stroke('#e8344e',6)
    for x,y in((104,596),(282,572),(940,596),(168,842)): g.circ(x,y,12); g.fs('#ffe14d',INK,6)
    # floor, rug, case file
    c.rectangle(-10,1330,1100,620); g.gfs('#e8788a','#a83a72',1330,1900,INK,10); [(c.move_to(-10,1330+q*118),c.line_to(1090,1330+q*118),g.stroke('#8a2b62',5,.5)) for q in range(1,6)]
    g.shadow(560,1760,420,120,.3); c.save(); c.translate(560,1762); c.rotate(-.045); g.rr(-330,-122,660,290,16); g.fs('#ffc24a',INK,10); g.rr(-300,-146,200,50,14); g.fs('#ffc24a',INK,10); g.rr(-320,-112,640,270,10); g.fill('#ffc24a'); g.rr(-296,-92,592,240,8); g.fs('#fffbe8',INK,7)
    g.text('CASE NO. 21',-96,-52,52,INK,INK,0); g.text('LOST: ONE ACORN',-60,4,46,'#e8344e',INK,0); g.text('BURIED BY: ...ME',-64,58,46,'#5b3fd0',INK,0); c.restore()
    for x,y,r in((90,1700,.5),(150,1830,2),(990,1660,1.1),(1010,1850,-.6)): c.save(); c.translate(x,y); c.rotate(r); c.arc(0,0,30,0,pi); c.close_path(); g.fs('#b06a3a',INK,7); c.restore()
def arms(g,t,good,paws=0):
    # arms stay behind the flying acorn; the paws close over it on a hit
    c=g.c; hop=-22*abs(sin(TAU*t*2)) if good else 0; o=0 if good or paws else 34+5*sin(TAU*t*.8)
    for s in(-1,1):
        p=[(X+s*206,Y-92+hop),(X+s*(212+o*.4),Y+20+hop*.5),(X+s*(122+o),Y+44)]; x,y=p[2]
        if not paws: g.curve(p,False); g.stroke(INK,68); g.curve(p,False); g.stroke('#3f6fd8',48)
        g.ell(x,y,36,31); g.fs('#ff944a',INK,9); [(c.move_to(x-s*16,y-13+q*13),c.line_to(x-s*31,y-13+q*13),g.stroke(INK,5)) for q in(0,1,2)]
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; hop=-22*abs(sin(TAU*t*2)) if good else 0
    # lamp
    a=.07*sin(TAU*t*.3); c.save(); c.translate(540,-10); c.rotate(a); c.move_to(0,0); c.line_to(0,96); g.stroke(INK,12); c.move_to(-40,120); c.line_to(40,120); c.line_to(560,1400); c.line_to(-560,1400); c.close_path(); q=C.LinearGradient(0,120,0,1300); q.add_color_stop_rgba(0,1,.93,.6,.5); q.add_color_stop_rgba(1,1,.93,.6,.05); c.set_source(q); c.fill(); c.move_to(-110,166); c.curve_to(-96,96,-40,84,0,84); c.curve_to(40,84,96,96,110,166); c.close_path(); g.fs('#23b58a',INK,10); g.ell(0,168,44,18); g.fs('#fff6c0',INK,7); c.restore()
    for i in range(14): u=(t/10+rnd(i,7))%1; x=200+rnd(i,8)*680+20*sin(TAU*(u*2+i)); g.circ(x,1330-1100*u,4); g.fill('#fff6c0',.5*sin(pi*u))
    # suspects on the photos watch the acorn
    x,y=104,650; g.ell(x,y+10,42,38); g.fs('#3f8cff',INK,7); g.poly([(x-20,y-22),(x-4,y-54),(x+18,y-24)]); g.fs('#3f8cff',INK,6); g.ell(x,y+24,26,18); g.fill('#ffffff'); [look(g,x+s*17,y+2,14,ox,oy) for s in(-1,1)]; g.poly([(x-9,y+16),(x+9,y+16),(x,y+32)]); g.fs('#ffb02e',INK,5)
    x,y=940,654
    for s in(-1,1): g.ell(x+s*16,y-34,11,28,s*.12); g.fs('#ffffff',INK,6)
    g.ell(x,y+12,42,36); g.fs('#ffffff',INK,7); [look(g,x+s*18,y+6,14,ox,oy) for s in(-1,1)]; g.ell(x,y+24,7,5); g.fs('#ff7f9f',INK,4)
    x,y=282,626
    for s in(-1,1): g.poly([(x+s*14,y-22),(x+s*38,y-48),(x+s*40,y-8)]); g.fs('#d8702a',INK,6)
    g.ell(x,y+10,44,38); g.fs('#ff944a',INK,7); [(look(g,x+s*18,y+4,13,ox,oy),g.circ(x+s*18,y+4,19),g.stroke('#5b3fd0',5)) for s in(-1,1)]; g.ell(x,y+24,7,5); g.fill(INK)
    # tail
    w=14*sin(TAU*t*.4)
    def tail(): g.curve([(640,1300),(790,1334),(930,1270),(984,1130+w*.3),(960,980),(1000+w,880),(960+w,800),(860+w,780),(790+w,838),(800+w,910),(838+w*.5,970),(812,1070),(730,1130),(650,1150)])
    g.shadow(560,1348,420,30,.5); c.save(); c.translate(0,hop*.5); tail(); g.gfs('#ff9a42','#d9561f',780,1330,INK,12); c.save(); tail(); c.clip(); g.curve([(700,1260),(820,1270),(900,1200),(916,1100),(890,990),(930+w,880),(880+w,836),(840+w,870),(880,980),(870,1090),(800,1170),(700,1200)]); g.fill('#ffc98a'); c.restore(); c.restore()
    # body in a trench coat
    c.save(); c.translate(0,hop)
    for s in(-1,1): g.ell(540+s*92,1338-hop,74,26); g.fs('#d9561f',INK,10)
    g.curve([(430,900),(650,900),(742,1060),(752,1230),(700,1324),(380,1324),(328,1230),(338,1060)]); g.gfs('#3f6fd8','#243f9e',900,1324,INK,12); g.ell(540,1130,146,172); g.fs('#f0b878',INK,8)
    for s in(-1,1): g.poly([(540+s*26,908),(540+s*152,930),(540+s*166,1030),(540+s*96,990)]); g.fs('#5f8cf0',INK,8)
    # head
    hx,hy=540,806; g.c.save(); c.translate(hx,hy); c.rotate(.03*sin(TAU*t*.5))
    for s in(-1,1): g.poly([(s*52,-62),(s*128,-172),(s*142,-30)]); g.fs('#e0662a',INK,10); g.poly([(s*78,-66),(s*118,-136),(s*124,-50)]); g.fill('#ffb7a0')
    g.ell(0,0,166,124); g.gfs('#ff9f4a','#f07a2a',-124,124,INK,11)
    for s in(-1,1): g.ell(s*66,44,74,56); g.fill('#fff0d0')
    g.ell(0,30,40,40); g.fill('#fff0d0')
    # hat
    c.move_to(-98,-92); c.curve_to(-100,-196,-54,-214,0,-188); c.curve_to(54,-214,100,-196,98,-92); c.close_path(); g.gfs('#3fc9a0','#1f9a80',-210,-90,INK,10); c.rectangle(-98,-122,196,28); g.fs('#ffe14d',INK,7); g.ell(0,-88,178,26); g.fs('#3fc9a0',INK,10); c.restore()
    for s in(-1,1): look(g,hx+s*62,hy-14,40,ox,oy,.1 if 1.7<t%5<1.83 else 1); g.ell(hx+s*118,hy+40,20,13); g.fill('#ff7a6a',.75); c.move_to(hx+s*28,hy-(62 if good else 54)); c.line_to(hx+s*92,hy-(70 if good else 64)); g.stroke(INK,9)
    g.ell(hx,hy+32,17,12); g.fill(INK)
    if good: c.arc(hx,hy+50,34,0,pi); c.close_path(); g.fs('#8a1f38',INK,7); g.rr(hx-15,hy+50,30,20,4); g.fs('#ffffff',INK,5)
    else: c.move_to(hx-24,hy+62); c.curve_to(hx-8,hy+52,hx+8,hy+52,hx+24,hy+62); g.stroke(INK,7); g.rr(hx-13,hy+58,26,20,4); g.fs('#ffffff',INK,5)
    c.restore(); c.save(); c.translate(X,Y); path(g); g.fill('#6a3a2a',.5); c.restore()
    arms(g,t,good)
    # mole with a magnifying glass on his own nose
    x,y=138,1256; b=-22*abs(sin(TAU*t*2+1)) if good else 0; g.shadow(x,1350,100,18,.45); y+=b; g.ell(x,y+20,84,82); g.gfs('#8a78c8','#5a4a9a',y-60,y+100,INK,10); g.ell(x,y+56,48,40); g.fill('#c8b8f0')
    for s in(-1,1): look(g,x+s*30,y-44,20,ox,oy,.12 if 3.7<t%5<3.83 else 1); g.ell(x+s*44,1350,30,14); g.fs('#ff9db5',INK,7)
    m=6*sin(TAU*t*.4); g.ell(x+m,y+16,34,27); g.fs('#ff7f9f',INK,7); g.ell(x+m-10,y+8,8,6); g.fill('#ffffff',.9); g.circ(x+m,y+16,44); g.fill('#c8f4ff',.3); g.circ(x+m,y+16,44); g.stroke(INK,16); g.circ(x+m,y+16,44); g.stroke('#ffcf3f',8); c.move_to(x+m+32,y+50); c.line_to(x+78,y+92); g.stroke(INK,22); c.move_to(x+m+36,y+54); c.line_to(x+78,y+92); g.stroke('#a8643a',11)
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95
    if sc>=90: arms(g,t,good,1)
    if good: c.save(); c.translate(560,1762); c.rotate(-.045); c.translate(190,-38); c.rotate(-.12); g.rr(-122,-42,244,84,14); g.fill('#ffffff',.92); g.rr(-122,-42,244,84,14); g.stroke('#18a95a',10); g.text('SOLVED!',0,2,58,'#18a95a',INK,0); c.restore()
    if sc>=88:
        for i in range(10): a=pi*1.08+i*pi*.84/9; r=1+.05*sin(TAU*t*2+i); x,y=X+226*r*cos(a),Y+30+230*r*sin(a); g.poly([(x+(15 if q%2==0 else 6)*cos(q*pi/4+t*0),y+(15 if q%2==0 else 6)*sin(q*pi/4)) for q in range(8)]); g.fs('#ffe14d',INK,5)
