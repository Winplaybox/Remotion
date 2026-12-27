from pc import *
from scenes.seeds import look
# joke: breakfast poses for a group photo, the bagel is late, the cream cheese tub is the photographer; the hole is the bagel's mouth. Everybody say "cream cheese"
X,Y,ROT=520,930,0; PASSES=[100,80,72,48]; LIFT=150; LEAN=52; SIDE=-1; AMP=350; HEAD=['BAGEL FIT!','PAUSE FOR THE PHOTO']
SAY="Breakfast photo! Can you squeeze the late bagel in?"; VOICE='af_bella'; ROOT=294; SEQ=[0,7,9,5]
BOW=(66,-128)
def ring(g): g.ell(0,0,150,144)
def hole(g): g.c.new_sub_path(); g.c.arc_negative(0,34,46,TAU,0); g.c.close_path()
def bow(g):
    c=g.c; c.save(); c.translate(*BOW); c.rotate(.42)
    for s in(-1,1): c.move_to(0,0); c.curve_to(s*30,-52,s*82,-62,s*84,-30); c.curve_to(s*92,-6,s*92,14,s*82,30); c.curve_to(s*70,58,s*28,44,0,0); c.close_path()
    c.restore()
def shape(g):
    # one clean outline: ring joined to the bow (points sampled from the union), plus the hole
    g.poly(OUT); g.c.new_sub_path(); g.c.arc(0,34,46,0,TAU)
def _union():
    s=C.ImageSurface(C.FORMAT_A8,480,480); g=G(); g.sf=s; g.c=C.Context(s); g.c.translate(240,240); g.c.set_source_rgba(1,1,1,1); ring(g); g.c.fill(); bow(g); g.c.fill(); g.circ(*BOW,24); g.c.fill(); s.flush()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(480,s.get_stride())[:,:480]>127
    y,x=np.argwhere(a)[0]; D8=[(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1),(0,-1),(1,-1)]; st=(x,y); p=[]; d=0
    while True: # walk around the edge of the silhouette
        p.append((x-239.5,y-239.5))
        for k in range(8):
            q=(d+6+k)%8; u,v=x+D8[q][0],y+D8[q][1]
            if a[v,u]: x,y,d=u,v,q; break
        if (x,y)==st: break
    m=np.array(p); return [tuple(v) for v in sum(np.roll(m,k,0) for k in range(-4,5))[::3]/9]
OUT=_union(); ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; c.set_fill_rule(1); c.save(); c.translate(8,16); ring(g); g.circ(0,34,46); g.fill('#0b2a55',.28); c.restore()
    ring(g); g.circ(0,34,46); g.gfs('#f3b059','#c9742b',-150,150,INK,10)
    # glossy top, toasted rim and "everything" seeds
    g.ell(0,-5,130,122); g.circ(0,34,60); g.fill('#f9c777',.8)
    for i in range(46):
        a=rnd(i,1)*TAU; r=82+52*rnd(i,2); x,y=r*cos(a),r*.95*sin(a)
        if (abs(abs(x)-56)<44 and abs(y+42)<44) or math.hypot(x,y-34)<62: continue
        g.ell(x,y,8,4.5,rnd(i,3)*3); g.fs(('#fff4d6','#3a2440','#fff4d6','#e0a04a')[i%4],'#7a4418',2.5)
    c.arc(0,0,118,pi*1.1,pi*1.32); g.stroke('#ffffff',12,.7); c.set_fill_rule(0)
    # cream cheese collar around the open mouth
    p=[((67+5*sin(i*TAU*5/20))*cos(i*TAU/20),34+(66+5*sin(i*TAU*5/20))*sin(i*TAU/20)) for i in range(20)]; c.set_fill_rule(1); g.curve(p); g.circ(0,34,46); g.fs('#fffdf6',INK,7); c.set_fill_rule(0)
    for s in(-1,1): look(g,s*54,-46,31,-dx if not good else 0,40 if not good else 260,.12 if 3.1<t%5<3.23 else 1); g.ell(s*100,8,15,10); g.fill('#ff7f6a',.85)
    if not good:
        for s in(-1,1): c.move_to(s*30,-92); c.line_to(s*72,-84); g.stroke(INK,8)
    bow(g); g.fs('#ff4f8b',INK,9); c.save(); c.translate(*BOW); c.rotate(.42); [(g.circ(a,b,7),g.fill('#ffffff')) for a,b in((-56,-20),(-52,16),(56,-20),(52,16))]; g.circ(0,0,21); g.fs('#d92b6c',INK,8); c.restore()
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#2fa9ea','#7fdcf0',0,1700); c.fill()
    # sunny table with rays of morning light and little dots
    for i in range(20): a=i*TAU/20; c.move_to(520,930); c.line_to(520+1700*cos(a),930+1700*sin(a)); c.line_to(520+1700*cos(a+TAU/40),930+1700*sin(a+TAU/40)); c.close_path(); g.fill('#ffffff',.13)
    # napkin, fork, knife below the score
    c.save(); c.translate(236,1770); c.rotate(-.12); g.rr(-210,-110,420,300,16); g.fs('#ffd84d',INK,9); g.rr(-186,-86,372,250,10); g.stroke('#ff8a3d',8); c.restore()
    for x,y,r in((236,1770,1.35),): 
        c.save(); c.translate(x,y); c.rotate(r); g.rr(-14,20,28,170,14); g.fs('#dfe7f7',INK,8); g.rr(-34,-60,68,80,26); g.fs('#dfe7f7',INK,8); [ (g.rr(-34+q*26,-130,16,86,8),g.fs('#dfe7f7',INK,7)) for q in range(3)]; c.restore()
    # plate
    c.save(); c.translate(0,24); g.circ(520,936,410); g.fill('#0b3f78',.35); c.restore(); g.circ(520,936,406); g.fs('#ffffff',INK,12); g.circ(520,936,372); g.stroke('#ff7d9e',13); g.circ(520,936,336); g.gfs('#eef4ff','#d5e2fb',600,1270,'#b9cbee',6)
    for i in range(24): a=i*TAU/24; g.circ(520+389*cos(a),936+389*sin(a),6); g.fill('#ffb43d')
def smile(g,x,y,r,good,o):
    c=g.c
    if good: c.arc(x,y,r,0,pi); c.close_path(); g.fs('#8a1f38',INK,5); c.rectangle(x-r*.62,y+2,r*1.24,r*.32); g.fill('#ffffff')
    elif o: g.ell(x,y+r*.5,r*.42,r*.5); g.fs('#8a1f38',INK,5)
    else: c.move_to(x-r*.7,y+r*.4); c.line_to(x+r*.7,y+r*.4); g.stroke(INK,6)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; B=lambda j:(-20*abs(sin(TAU*t*2+j)) if good else 4*sin(TAU*t*.4+j)); bl=lambda j:.12 if .4+j*.8<t%5<.53+j*.8 else 1
    def at(x,y,r,j): c.save(); c.translate(x,y+B(j)); c.rotate(r+.05*sin(TAU*t*.6+j*2)); return (ox-x,oy-y)
    # orange slice, top
    d=at(520,664,0,0); g.circ(0,0,84); g.fs('#ff9a2e',INK,9); g.circ(0,0,68); g.fill('#fff0c4')
    for i in range(8): a=i*TAU/8; c.move_to(9*cos(a+.39),9*sin(a+.39)); c.arc(0,0,60,a+.07,a+TAU/8-.07); c.close_path(); g.fill('#ffb347')
    for s in(-1,1): look(g,s*28,-12,19,*d,bl(0))
    smile(g,0,16,20,good,sc>45); c.restore()
    # fried egg
    d=at(286,806,-.1,1); g.curve([(-104,-20),(-70,-84),(4,-74),(66,-92),(104,-30),(88,40),(100,86),(28,90),(-34,104),(-94,64)]); g.fs('#ffffff',INK,10); g.curve([(-84,40),(-30,84),(28,72),(80,72),(66,56),(20,58),(-30,66)]); g.fill('#dfe6f7'); g.circ(0,0,54); g.gfs('#ffd83f','#ff9d1f',-54,54,INK,8); g.ell(-24,-32,13,7,-.6); g.fill('#ffffff',.9)
    for s in(-1,1): look(g,s*21,-6,17,*d,bl(1))
    smile(g,0,17,17,good,sc>45); c.restore()
    # bacon twins
    for j,(x,y,r) in enumerate(((742,760,.42),(800,850,.42))):
        d=at(x,y,r,2+j*.8); w=lambda yy:12*sin(yy/27+TAU*t*(1.2 if good else .4)+j); ys=[-124+q*15.5 for q in range(17)]
        def strip(a,b): c.new_path(); [c.line_to(a+w(q),q) for q in ys]; [c.line_to(b+w(q),q) for q in ys[::-1]]; c.close_path()
        strip(-36,36); g.fs('#d6402f',INK,10); strip(-24,-10); g.fill('#ffd0b0'); strip(12,22); g.fill('#ffb294'); 
        for s in(-1,1): look(g,s*17+w(-34),-34,16,*d,bl(2+j))
        smile(g,w(-6),-8,14,good,sc>45); c.restore()
    # strawberry
    d=at(768,1050,.2,4); g.curve([(-66,-38),(0,-56),(66,-38),(62,18),(0,88),(-62,18)]); g.gfs('#ff5a68','#d81f45',-50,88,INK,9)
    for a,b in((-42,-14),(42,-14),(-32,34),(32,34),(0,62),(0,-36)): g.ell(a,b,4,6); g.fill('#ffe9a0')
    for i in range(5): c.save(); c.translate(0,-50); c.rotate((i-2)*.62); c.move_to(-13,4); c.line_to(0,-40); c.line_to(13,4); c.close_path(); g.fs('#46c05a',INK,6); c.restore()
    for s in(-1,1): look(g,s*22,-4,17,*d,bl(4))
    smile(g,0,20,14,good,sc>45); c.restore()
    # hash brown with a mustache comb-over
    d=at(300,1064,.12,5); g.rr(-92,-52,184,108,44); g.gfs('#ffc65c','#d98a28',-52,56,INK,10); [(c.move_to(-70+140*rnd(i,3),-34+66*rnd(i,4)),c.rel_line_to(16,-7+14*rnd(i,5)),g.stroke('#b0651a',5,.7)) for i in range(18)]
    for s in(-1,1): look(g,s*30,-8,19,*d,bl(3))
    smile(g,0,14,18,good,sc>45); c.restore()
    # blueberries, front row
    for j,(x,y,r) in enumerate(((432,1176,38),(520,1196,46),(612,1176,38))):
        d=at(x,y,0,6+j); g.circ(0,0,r); g.gfs('#6f86ff','#3646b8',-r,r,INK,8); g.poly([(-16,-r+2),(-9,-r-15),(0,-r-3),(9,-r-15),(16,-r+2)]); g.fs('#2a358f',INK,5)
        for s in(-1,1): look(g,s*r*.36,-2,r*.27,*d,bl(j+2.5))
        smile(g,0,r*.36,r*.28,good,sc>45); c.restore()
    # empty place in the middle
    c.save(); c.translate(X,Y); c.set_fill_rule(1); shape(g); g.fill('#20356f',.55); c.set_fill_rule(0); c.restore()
    # coffee steam and cup, top-right corner
    for i in range(3): u=(t/5+i/3)%1; x=936+i*36; y=636-90*u; c.move_to(x,y+34); c.curve_to(x-20,y+14,x+20,y-10,x+4*sin(TAU*u),y-34); g.stroke('#ffffff',13,.75*sin(pi*u))
def over(g,t,ox,oy,sc):
    c=g.c; good=sc>=95
    # coffee mug
    x,y=982,724; g.circ(x+58,y,34); g.stroke(INK,30); g.circ(x+58,y,34); g.stroke('#8f5bff',14); g.rr(x-66,y-62,130,126,26); g.gfs('#b48cff','#7a45ea',y-60,y+64,INK,10); g.ell(x-1,y-58,62,17); g.fs('#6a3a22',INK,8)
    for s in(-1,1):
        if sc>30: look(g,x+s*25,y-2,18,ox,oy)
        else: c.arc(x+s*25,y-6,14,.2,pi-.2); g.stroke(INK,6)
    smile(g,x,y+24,14,good,sc<=30)
    # cream cheese photographer
    b=-14*abs(sin(TAU*t*2)) if good else 4*sin(TAU*t*.8); x,y=938,1238+b; g.shadow(938,1372,130,18,.35)
    for s in(-1,1): c.move_to(x+s*34,y+100); c.line_to(x+s*38,1364); g.stroke(INK,24); c.move_to(x+s*34,y+100); c.line_to(x+s*38,1364); g.stroke('#8fe0ff',10)
    c.move_to(x-96,y-52); c.line_to(x+96,y-52); c.line_to(x+78,y+96); c.curve_to(x+74,y+112,x-74,y+112,x-78,y+96); c.close_path(); g.gfs('#ffffff','#c9ecff',y-50,y+100,INK,10)
    c.move_to(x-87,y+20); c.line_to(x+87,y+20); c.line_to(x+79,y+84); c.line_to(x-79,y+84); c.close_path(); g.fs('#3bb4ff',INK,6); g.text('CREAM',x,y+39,31,'#ffffff',INK,0); g.text('CHEESE',x,y+66,29,'#ffffff',INK,0)
    g.curve([(x-92,y-56),(x-70,y-92),(x-28,y-84),(x+4,y-122),(x+40,y-88),(x+76,y-92),(x+92,y-56),(x,y-44)]); g.fs('#fffdf6',INK,9)
    look(g,x+46,y-22,20,ox,oy,.12 if good else 1)
    # camera at the eye
    cx,cy=x-44,y-20; c.save(); c.translate(cx,cy); c.rotate(-.06); g.rr(-66,-44,120,84,16); g.fs('#3a2c70',INK,9); g.rr(-24,-64,42,24,7); g.fs('#ff5a7a',INK,7); g.circ(-14,0,33); g.fs('#8d9bc9',INK,8); g.circ(-14,0,19); g.fs('#16204a',INK,5); g.circ(-21,-8,6); g.fill('#ffffff'); g.circ(38,-26,7); g.fill('#ff4d5e' if int(t*2)%2 else '#6a1f3a'); c.restore()
    if good: g.glow(cx-14,cy-6,150,'#ffffff',.95); [(c.move_to(cx-14+52*cos(a),cy+52*sin(a)),c.line_to(cx-14+92*cos(a),cy+92*sin(a)),g.stroke('#fff27a',10)) for a in(i*TAU/10 for i in range(10))]
    # speech sign
    c.save(); c.translate(196,1318); c.rotate(-.05+.015*sin(TAU*t*.4)); g.rr(-164,-52,328,104,26); g.fs('#fff27a' if good else '#ffffff',INK,9); g.text('SAY' if not good else 'CREAM',0,-24,36,'#d92b6c',INK,0); g.text('CREAM CHEESE!' if not good else 'CHEEEESE!',0,18,41 if not good else 50,INK,INK,0); c.restore()
    # instant photo that develops at the bottom
    c.save(); c.translate(760,1770); c.rotate(.09+.02*sin(TAU*t*.4)); g.rr(-190,-104,380,330,14); g.fs('#ffffff',INK,9); c.rectangle(-162,-78,324,190); g.fs('#bfe6ff' if good else '#5a6fa8',INK,7)
    for a,b,r,co in((-108,34,34,'#ffffff'),(-108,34,18,'#ffb02e'),(110,30,32,'#ff5068'),(-60,-32,26,'#ff9a2e'),(64,-34,26,'#d6402f')): g.circ(a,b,r); g.fs(co,INK,5)
    if good: c.set_fill_rule(1); g.circ(0,34,52); g.circ(0,42,17); g.fs('#eda64a',INK,6); c.set_fill_rule(0); [(g.circ(q*17,14,7),g.fill(INK)) for q in(-1,1)]
    else: c.set_dash([13,11]); g.circ(0,34,50); g.stroke('#ffffff',6); c.set_dash([]); g.text('?',0,34,70,'#ffffff',INK,0)
    c.restore()
