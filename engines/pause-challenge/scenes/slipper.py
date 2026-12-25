from pc import *
from scenes.seeds import look
# joke: the left bunny slipper misses its twin; the fire is a grumpy marshmallow chef who cheers up when the pair is complete
X,Y,ROT=690,1190,0; PASSES=[86,82,80,52]; LIFT=330; LEAN=24; SIDE=1; AMP=305; HEAD=['GET COZY!','REUNITE THE SLIPPERS']
SAY="Aww, he lost his twin! Pause when the slippers match."; VOICE='am_michael'; ROOT=247; SEQ=[0,3,7,10]
R=[(0,-152),(54,-142),(78,-96),(78,-44),(104,-100),(138,-134),(156,-96),(142,-30),(112,26),(116,78),(82,130),(0,150)]
S=R+[(-x,y) for x,y in R[-2:0:-1]]
def shape(g): g.c.new_path(); g.curve(S)
def bunny(g,x,y,ox,oy,mood,bl,co='#ff9fc0',dk='#e9689a'):
    c=g.c; shape(g); g.gfs('#ffc3d8',co,-150,150,INK,10)
    for s in(-1,1): g.curve([(s*96,-16),(s*118,-78),(s*138,-104),(s*140,-76),(s*124,-22)]); g.fill(dk,.75)
    g.ell(0,-78,58,58); g.fs('#8e3f6b',INK,8); g.ell(0,-66,46,42); g.fill('#fff0dc')
    for i in range(9): a=pi+i*pi/8; g.circ(62*cos(a),-78+62*sin(a),13); g.fill('#fff7ee')
    for s in(-1,1): look(g,s*42,38,25,ox-x,oy-y,bl); g.ell(s*78,78,16,10); g.fill('#ff5f8d',.6)
    g.poly([(-12,66),(12,66),(0,79)]); g.fs('#d6336c',INK,4)
    if mood=='joy': c.arc(0,88,24,0,pi); c.close_path(); g.fs('#8a1f47',INK,6); g.rr(-9,88,18,13,3); g.fill('#ffffff')
    elif mood=='sad': c.arc(0,114,18,pi*1.15,pi*1.85); g.stroke(INK,6)
    else: g.ell(0,100,11,13); g.fs('#8a1f47',INK,5)
ST=[0]
def obj(g,t):
    c=g.c; c.save(); c.translate(8,18); shape(g); g.fill('#000000',.28); c.restore(); bunny(g,0,0,-400,60,'joy' if ST[0] else 'wow',.12 if 2.4<t%5<2.53 else 1)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#1f2a5c','#38427f',0,1100); c.fill()
    for i in range(9):
        for j in range(10): x=60+i*120; y=40+j*112+(i%2)*56; g.poly([(x,y-20),(x+13,y),(x,y+20),(x-13,y)]); g.fill('#7f8ee0',.3)
    c.rectangle(-10,1090,1100,840); g.gfs('#a8623e','#5a2f2e',1090,1920,INK,9)
    for j in range(8): c.move_to(0,1090+j*j*14+j*24); c.line_to(W,1090+j*j*14+j*24); g.stroke('#3f1f24',5,.5)
    # fireplace
    g.rr(214,640,652,460,10); g.fs('#8b90b8',INK,10)
    for r in range(8):
        for i in range(-1,6): x=222+i*118+(r%2)*58; a=max(222,x); b=min(858,x+110); y=650+r*56
        for i in range(-1,7):
            a=max(222,222+i*118+(r%2)*58); b=min(858,222+i*118+(r%2)*58+110)
            if b-a>14: g.rr(a,650+r*56,b-a,48,10); g.fill(('#a4a9d0','#7e83ac','#959ac4')[int(rnd(i+r*9,4)*3)])
    c.move_to(330,1098); c.line_to(330,860); c.curve_to(330,730,750,730,750,860); c.line_to(750,1098); c.close_path(); g.gfs('#2a1026','#6b2030',740,1100,INK,11)
    g.rr(170,600,740,48,12); g.fs('#d08a4e',INK,10); g.rr(190,610,700,10,5); g.fill('#ffc88a',.8)
    for x,r in((450,-.12),(630,.12)): c.save(); c.translate(x,1078); c.rotate(r); g.rr(-110,-20,220,40,18); g.fs('#8a4f2c',INK,8); g.circ(100,0,18); g.fs('#e0ae72',INK,6); c.restore()
    # window with moon
    g.rr(24,690,152,250,16); g.fs('#f5e2c4',INK,9); g.rr(42,708,116,214,8); g.fs('#141a45',INK,7); g.circ(112,764,26); g.fill('#fff3b8'); g.circ(124,756,23); g.fill('#141a45')
    # plant
    for a in(-.7,-.35,0,.35,.7): c.save(); c.translate(986,970); c.rotate(a); g.ell(0,-88,21,82); g.fs('#36a37c',INK,7); c.restore()
    g.poly([(926,956),(1046,956),(1030,1086),(942,1086)]); g.fs('#ffb43d',INK,9)
    # rug
    for i in range(29): x=52+i*35; g.rr(x,1370,14,40,6); g.fs('#fff0dc',INK,4)
    g.rr(30,1040+0,1020,342,60); g.fs('#0f7d84',INK,11); g.rr(54,1062,972,298,44); g.stroke('#ffd66b',10); g.rr(78,1084,924,254,32); g.stroke('#ff8a5c',6)
    g.shadow(390,1322,140,26,.4)
def flame(g,x,y,w,h,q,co,st=None):
    g.curve([(x-w*.5,y),(x-w*.62,y-h*.35),(x-w*.34,y-h*.62+q),(x-w*.2,y-h*.5),(x+q*.6,y-h),(x+w*.26,y-h*.56),(x+w*.42,y-h*.7-q),(x+w*.6,y-h*.32),(x+w*.5,y)])
    g.fs(co,st,9) if st else g.fill(co)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; k=sc/100; q=9*sin(TAU*t*2); bl=.12 if 3.5<t%5<3.63 else 1
    g.glow(540,940,470+60*k+12*q/9,'#ffae4a',.34+.25*k)
    flame(g,540,1062,300,250+60*k+q,q,'#ff5a2b',INK); flame(g,540,1060,214,166+50*k,-q,'#ffa62b'); flame(g,540,1058,140,104+30*k,q,'#ffe27a')
    for s in(-1,1): look(g,540+s*40,966,24,ox,oy,bl)
    if good: c.arc(540,1002,28,0,pi); c.close_path(); g.fs('#8a1f2a',INK,6)
    else: c.move_to(522,1012); c.line_to(558,1012); g.stroke(INK,7); [(c.move_to(540+s*60,936),c.line_to(540+s*24,944),g.stroke(INK,7)) for s in(-1,1)]
    for i in range(12): u=(t/2.5+rnd(i,9))%1; g.circ(400+280*rnd(i,10)+20*sin(TAU*(t+i)),1040-330*u,5*(1-u)+2); g.fill('#ffd36b',1-u)
    for i in range(12): u=(t/5+rnd(i,21))%1; g.circ(48+104*rnd(i,22),712+206*u,4); g.fill('#ffffff',.9)
    # mantel: ticking clock, mouse in a night cap, mug
    c.save(); c.translate(0,90); c.scale(1,1); c.translate(300,510); c.scale(.85,.85); c.translate(-300,-600); g.ell(300,560,46,46); g.fs('#ffd66b',INK,8); g.circ(300,560,32); g.fill('#fff8e6'); a=TAU*int(t*2)/20; c.move_to(300,560); c.line_to(300+25*sin(a),560-25*cos(a)); g.stroke(INK,6); c.move_to(300,560); c.line_to(300,542); g.stroke('#e0405a',6)
    c.restore(); c.save(); c.translate(776,600); c.scale(.85,.85); c.translate(-776,-600)
    b=2.5*sin(TAU*t/2.5)-(8*abs(sin(TAU*t*2)) if good else 0); x=776
    for s in(-1,1): g.circ(x+s*38,540+b,21); g.fs('#c9b6e8',INK,7); g.circ(x+s*38,540+b,10); g.fill('#ff9fb8')
    g.ell(x,574+b/2,48,36); g.fs('#c9b6e8',INK,8)
    for s in(-1,1):
        if sc>25: look(g,x+s*17,568+b/2,11,ox,oy)
        else: c.arc(x+s*17,564,9,.2,pi-.2); g.stroke(INK,5)
    g.circ(x,584+b/2,6); g.fill('#ff6f91')
    if sc<=25:
        for i in range(3): u=(t/2.5+i/3)%1; g.text('Z',x+60+44*u,560-44*u+0,int(30),'#ffffff',INK,4,k=.6+.6*u,a=1-u)
    c.restore()
    # the twin who waits
    d=ox-390; near=abs(d)<200 and not good; hop=-46*abs(sin(TAU*t*2)) if good else (10 if near else 4*sin(TAU*t))
    c.save(); c.translate(390,Y+hop); c.rotate(.05*sin(TAU*t/2.5)+(.1*sin(TAU*t*2) if good else 0)); bunny(g,390,Y,ox,oy,'joy' if good else 'wow' if sc>40 or near else 'sad',bl); c.restore()
    if sc<30 and not near: u=(t*1)%1; g.ell(340,1260+60*u,9,13); g.fs('#7fdcff',INK,4)
def heart(g,x,y,k): c=g.c; c.move_to(x,y+30*k); c.curve_to(x-56*k,y-6*k,x-30*k,y-46*k,x,y-16*k); c.curve_to(x+30*k,y-46*k,x+56*k,y-6*k,x,y+30*k); c.close_path()
def over(g,t,ox,oy,sc):
    if sc>=88:
        for i in range(6): u=(t*1.5+i/6)%1; s=-1 if i%2 else 1; heart(g,540+s*(330+40*sin(i*2)),1260-300*u,.5+.4*u); g.fs('#ff4f7a',INK,6)
