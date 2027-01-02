from kit import *
INK='#23203f';GO='#ffd645';WA='#4db8f0';HOT='#ff6a4d'
def bg(g,a,b,y1=H):g.c.rectangle(0,0,W,H);g.grad(a,b,0,y1);g.c.fill()
def T(g,s,col,k=1,mx=185,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
SH=((-300,20,95),(-190,-75,125),(-20,-140,165),(165,-85,135),(300,10,100),(-120,40,110),(60,45,125),(190,40,100))
def cpath(g,x,y,k,e=0,S=SH,sq=1):
    for dx,dy,r in S:g.c.new_sub_path();g.c.arc(x+dx*k,y+dy*k*sq,r*k+e,0,TAU);g.c.close_path()
def cloud(g,x,y,k,a='#ffffff',b='#b9d3f2',face=None,t=0,S=SH,sq=1,w=12):
    """one cloud; face = None, 'ok', 'smug' or 'sad'"""
    c=g.c;cpath(g,x,y,k,w,S,sq);g.fill(INK);c.save();cpath(g,x,y,k,0,S,sq);c.clip();c.rectangle(x-600*k,y-400*k,1200*k,700*k);g.grad(a,b,y-250*k,y+150*k);c.fill();c.restore()
    if face:
        bl=.1 if t%2.7<.11 else 1
        for s in(-1,1):
            g.ell(x+s*75*k,y-45*k,21*k,(27 if face!='smug' else 13)*k*bl);g.fill(INK);g.circ(x+s*75*k+6*k,y-54*k*1,6*k*bl);g.fill('#ffffff');g.ell(x+s*130*k,y+2*k,26*k,15*k);g.fill('#ff9db0',.7)
        c.new_sub_path()
        if face=='sad':c.arc(x,y+38*k,30*k,1.15*pi,1.85*pi)
        else:c.arc(x,y-10*k,32*k,.12*pi,.88*pi)
        g.stroke(INK,10*k)
def jumbo(g,x,y,k,t=0,col='#9aa3c7',fl=1,fine=1):
    """an elephant from the side, feet at y, about 300 wide"""
    c=g.c;c.save();c.translate(x,y);c.scale(k*fl,k);w=10 if fine else 15
    for lx in(-88,-38,30,76):g.rr(lx-23,-90,46,92,12);g.fs('#7d86ad' if lx in(-38,76) else col,INK,w)
    c.move_to(-118,-150);c.curve_to(-150,-130,-150,-90,-142,-70);g.stroke(INK,w)
    g.ell(-15,-140,118,84);g.fs(col,INK,w)
    c.move_to(112,-225);c.curve_to(190,-225,205,-160,196,-95);c.curve_to(192,-55+6*sin(t*4),222,-50,236,-72);c.line_to(252,-52);c.curve_to(215,-5,152,-15,150,-85);c.curve_to(148,-120,120,-120,92,-130);c.close_path();g.fs(col,INK,w)
    g.circ(100,-185,66);g.fs(col,INK,w);g.rr(70,-215,80,90,30);g.fill(col)
    c.move_to(146,-118);c.curve_to(165,-92,190,-92,205,-104);g.stroke('#ffffff',15)
    g.ell(58+4*sin(t*5),-178,46,62);g.fs('#c4a7cf',INK,w)
    g.circ(132,-195,9);g.fill(INK);c.restore()
def dropf(g,x,y,r,t,col=WA,face=1):
    g.circ(x,y,r);g.fs(col,INK,max(3.5,r*.1));g.ell(x-r*.42,y-r*.46,r*.15,r*.22);g.fill('#ffffff',.9)
    if face and r>24:
        for s in(-1,1):g.ell(x+s*r*.3,y-r*.02,r*.1,r*.14*(1 if (t+x)%2.9>.12 else .15));g.fill(INK)
        g.c.new_sub_path();g.c.arc(x,y+r*.18,r*.2,.12*pi,.88*pi);g.stroke(INK,max(3,r*.08))
def vap(g,x,y,r,a):
    """a water molecule: one big, two small balls"""
    for s in(-1,1):g.circ(x+r*1.05*cos(a+s*.91),y+r*1.05*sin(a+s*.91),r*.55);g.fs('#ffffff',INK,4)
    g.circ(x,y,r);g.fs('#ff6f7d',INK,5)
def gust(g,x,y,l,t,col='#ffffff',a=.85,w=13,ph=0):
    c=g.c;q=(t*1.1+ph)%1;yy=y-l*.9*q;al=a*sin(pi*q);c.move_to(x,yy+l*.5)
    c.curve_to(x-26,yy+l*.3,x+26,yy+l*.15,x,yy);c.move_to(x-30,yy+34);c.line_to(x,yy);c.line_to(x+30,yy+34);g.stroke(col,w,al)
def town(g,y,t=0):
    c=g.c;c.rectangle(0,y,W,H-y);g.grad('#58b27a','#27674f',y,H);c.fill();c.rectangle(0,y-6,W,12);g.fill(INK)
    for i,(x,w,h,co) in enumerate(((70,150,190,'#ffb06b'),(235,120,270,'#f28aa0'),(835,140,230,'#8fb7ff'),(985,150,170,'#ffd06b'))):
        g.rr(x-w/2,y-h,w,h,6);g.fs(co,INK,10)
        for r in range(int(h//75)):
            for s in(-1,1):g.rr(x+s*w*.22-16,y-h+26+70*r,32,36,5);g.fs('#fff6cf',INK,5)
GRAIN=[(1+.35*(rnd(i,77)-.5)) for i in range(11)]
def grain(g,x,y,r,t,col='#b0793f',face=1):
    g.poly([(x+r*GRAIN[i]*cos(i*TAU/11+.3*sin(t)),y+r*GRAIN[i]*sin(i*TAU/11+.3*sin(t))) for i in range(11)]);g.fs(col,INK,max(5,r*.1))
    if face:
        for s in(-1,1):g.circ(x+s*r*.32,y-r*.1,r*.17);g.fs('#ffffff',INK,r*.05);g.circ(x+s*r*.32,y-r*.07,r*.08);g.fill(INK)
        g.c.new_sub_path();g.c.arc(x,y+r*.2,r*.24,.1*pi,.9*pi);g.stroke(INK,r*.08)
def indian(n):
    s=str(int(n));h,l=s[:-3],s[-3:]
    while len(h)>2:l=h[-2:]+','+l;h=h[:-2]
    return (h+',' if h else '')+l
FISH=((-250,0,70),(-170,0,45),(-60,-10,120),(70,0,130),(170,10,85),(-285,-60,45),(-285,60,45),(60,-110,55))
ELE=((-170,-20,105),(-40,-40,125),(70,-35,105),(165,-95,95),(245,-40,52),(275,35,40),(300,95,32),(-185,95,48),(-70,100,48),(60,100,48),(130,-150,60))
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        B=2.3;bg(g,'#ff9a5a','#ffe6a8',1300)
        for i in range(12):q=i*TAU/12+t*.25;g.poly([(540,900),(540+1400*cos(q),900+1400*sin(q)),(540+1400*cos(q+.25),900+1400*sin(q+.25))]);g.fill('#ffffff',.14)
        c.rectangle(0,1290,W,700);g.fill('#b9503f');c.rectangle(0,1284,W,12);g.fill(INK)
        n=int(cl((u+.15)/1.55)*100);up=ramp(u,B,.35);tilt=lerp(-.13,0,sm(n/100))+ .16*up*(1+.25*math.exp(-3*(u-B))*cos((u-B)*14) if u>B else 1)
        px,py=540,1020;g.poly([(px,py-10),(px-85,1288),(px+85,1288)]);g.fs('#7a4fb0',INK,12);L=300
        for ww,co in((46,INK),(24,'#ffe9c2')):c.move_to(px-L*1.05*cos(tilt),py-L*1.05*sin(tilt));c.line_to(px+L*1.05*cos(tilt),py+L*1.05*sin(tilt));g.stroke(co,ww)
        g.circ(px,py,26);g.fs(GO,INK,9);ax,ay=px-L*cos(tilt),py-L*sin(tilt)-22;bx,by=px+L*cos(tilt),py+L*sin(tilt)-22
        for x,y in((ax,ay),(bx,by)):g.rr(x-205 if x>540 else x-185,y-22,390,30,12);g.fs('#7a4fb0',INK,9)
        for i in range(-(-n//5)):
            f=cl((u+.15-1.55*i/20)/.2);x=bx-166+79*(i%5);y=by-24-66*(i//5)-230*(1-f)*(1-f)
            if u>B:y-=26*abs(sin((u-B)*9+i))*math.exp(-2*(u-B))
            jumbo(g,x,y,.25,t+i,('#9aa5d6','#b3a3d8')[i%2],1,0)
        cloud(g,ax+20 if u<B else lerp(ax+20,330,up),lerp(ay-115,745+14*sin(t*4),up),.58,'#ffffff','#a9cdf5','smug' if u>B else 'ok',t)
        if u>B:
            for i in range(3):gust(g,200+130*i,1180,170,t,'#ffffff',.9,12,i*.3)
        g.tag('हाथी: %d'%n,800,540,70,bg='#ffffff',k=1+.05*sin(t*20)*(n<100));g.tag('चित्र में 1 = 5 हाथी',540,1325,46,bg='#ffe9c2')
        if u<B:T(g,'बादल = 100 हाथी!','#ffffff',pop(u,-.3,.2),190)
        else:T(g,'फिर भी गिरता नहीं!',GO,pop(u,B,.22),195)
    elif b==1:
        B=1.95
        if u<B:
            bg(g,'#3d6fd0','#a6dcf5',1350);town(g,1290);k=1.18;x,y=540,840+8*sin(t*3);cloud(g,x,y,k,'#f4faff','#d9ebfb')
            lv=lerp(y+190,y-170,sm(u/1.5));c.save();cpath(g,x,y,k,-6);c.clip();c.move_to(-20,lv)
            for i in range(28):c.line_to(-20+42*i,lv+15*sin(i*.8+t*8))
            c.line_to(W+20,y+300);c.line_to(-20,y+300);c.close_path();g.fill('#2f9fe6')
            for i in range(14):yy=y+180-((t*160+i*53)%330);yy>lv+15 and (g.circ(160+58*i,yy,8+6*rnd(i,1)),g.stroke('#ffffff',5,.7))
            c.restore();g.text(indian(500000*sm(u/1.5)),540,815,150,'#ffffff',INK,16);g.text('किलो पानी',540,955,84,'#ffffff',INK,12)
            g.tag('1 km चौड़े बादल का अंदाज़ा',540,1225,48,bg='#ffffff',k=pop(u,.5));T(g,'करीब 5 लाख किलो!',GO,pop(u,0,.22),195)
        else:
            q=u-B;bg(g,'#3d6fd0','#a6dcf5',1350);town(g,1290);g.ell(540,1300,330,34);g.fill(INK,.35);dy=26*sin(t*5)
            cloud(g,540,810+dy,.95,'#ffffff','#9dbfe8','smug',t);g.seetu(540,1180,.95,t,'shock',0)
            for s in(-1,1):g.text('?',540+s*215,1085+12*sin(t*6+s),150,GO,INK,16,k=pop(q,.25+.1*s,.25),rot=s*.2)
            T(g,'टिका कैसे है?','#ffffff',pop(q,0,.22),205)
    elif b==2:
        B=1.95
        if u<B:
            # the lens opens until only droplets are left
            bg(g,'#5f9bea','#cdeafb',1350);cloud(g,540,900,1.15,'#ffffff','#b3d0f2');r=lerp(120,900,sm((u-.15)/1.0));g.circ(540,900,r+22);g.fill(INK);c.save();g.circ(540,900,r);c.clip();bg(g,'#2a62b8','#6fb7ee',1350)
            for i in range(46):x=1080*rnd(i,1)+18*sin(t*2+i);y=480+880*rnd(i,2)+22*sin(t*3+i*2);dropf(g,x,y,20+26*rnd(i,3),t+i,'#a9e2ff')
            c.restore();T(g,'नन्ही-नन्ही बूंदें','#ffffff',pop(u,0,.25),195);g.tag('एक बूंद: करीब 0.02 mm',540,1300,54,bg='#ffffff',k=pop(u,1.05,.25))
        else:
            q=u-B;bg(g,'#2a62b8','#8fcbf2',1350)
            for i in range(14):x=1080*rnd(i,11);y=480+860*((rnd(i,12)-t*.16)%1);dropf(g,x,y,18+10*rnd(i,3),t,'#a9e2ff',0)
            # fast tumble, then a breath of air catches it
            z=ramp(q,1.0,.45);x=540+60*sin(t*2.2)*z;y=lerp(640,1060,sm(q/1.0)) if q<1 else lerp(1060,830,z)+16*sin(t*4);dropf(g,x,y,135,t,'#8ed8ff')
            for s in(-1,1):aa=-.5-.35*sin(t*9)*(.3+z);xx=x+s*130;c.move_to(xx,y+5);c.line_to(xx+s*75*cos(aa),y+5+75*sin(aa));g.stroke(INK,17);g.circ(xx+s*75*cos(aa),y+5+75*sin(aa),16);g.fs('#ffffff',INK,7)
            if q>.85:
                for i in range(6):gust(g,190+140*i,1290,300,t,'#ffffff',ramp(q,.85,.3),15,i*.37)
            else:g.arrow(840,760,840,900+70*q,'#ffffff',16,.8)
            g.tag('गिरने की चाल: 1 cm/सेकंड से कम',540,1315,48,bg='#ffffff',k=pop(q,.3,.25))
            if q<1.35:T(g,'इतनी हल्की...','#ffffff',pop(q,0,.25),195)
            else:T(g,'हवा ने थाम लिया!',GO,pop(q,1.35,.22),200)
    elif b==3:
        # a parcel of warm air goes up and cools
        bg(g,'#27509e','#ffd59a',1300);c.rectangle(0,1230,W,700);g.grad('#e0a458','#8d5a34',1230,H);c.fill();c.rectangle(0,1224,W,12);g.fill(INK)
        g.glow(925,610,210,'#fff0a0',.8);g.circ(925,610,68);g.fs(GO,INK,11)
        for i in range(3):q=(t*.9+i/3)%1;c.move_to(890-120*q-35*i,690+330*q);c.line_to(870-120*q-35*i,745+330*q);g.stroke(GO,14,sin(pi*q))
        for i in range(7):x=130+120*i;c.move_to(x,1210);c.curve_to(x-20,1185,x+22,1165,x+8*sin(t*5+i),1135);g.stroke(HOT,12,.75)
        k=sm((u-.35)/2.5);cb=760
        for j in range(4):
            f=cl(k*1.35-.12*j);x=330+(j%2)*190-60*(j//2);y=lerp(1120,cb+25,f);r=(88-9*j)*lerp(.75,1.25,f);z=f
            col='#%02x%02x%02x'%tuple(int(lerp(p,q,z)) for p,q in zip((255,106,77),(110,190,255)));g.circ(x,y,r);g.c.set_source_rgba(*hx(col,.8*(1-ramp(f,.85,.15))));c.fill_preserve();g.stroke('#ffffff',7,1-ramp(f,.85,.15))
            if f<.9:
                for m in range(3):q=m*TAU/3+t*2+j;vap(g,x+r*.5*cos(q),y+r*.5*sin(q),13,t*3+m)
        g2=ramp(u,2.35,.6);g2>0 and cloud(g,420,cb,.8*g2+.01,'#ffffff','#a9cdf5','ok' if g2>.8 else None,t)
        # height scale
        c.move_to(830,1190);c.line_to(830,790);g.stroke(INK,20);c.move_to(830,1190);c.line_to(830,lerp(1190,790,k));g.stroke('#ffffff',9);g.tag('गरम',925,1165,54,bg=HOT,fg='#ffffff',k=pop(u,.3));g.tag('ठंडी',925,805,54,bg='#6ebeff',k=pop(u,1.9))
        if u<.95:T(g,'ये बना कैसे?','#ffffff',pop(u,0,.25),205)
        elif u<2.6:T(g,'भाप ऊपर चली!','#ffffff',pop(u,.95,.22),200)
        else:T(g,'ठंडी = बादल!',GO,pop(u,2.6,.22),205)
    elif b==4:
        B=1.95;bg(g,'#3a2462','#8a4f9e',1400)
        for i in range(20):g.circ(1080*rnd(i,21),480+880*rnd(i,22),30+50*rnd(i,23));g.fill('#ffffff',.05)
        if u<B:
            # vapour has nothing to hold: it passes by and bounces off
            for i in range(13):x=(1240*rnd(i,1)+t*170*(1 if i%2 else -1)*(.6+rnd(i,4)))%1240-80;y=540+700*rnd(i,2)+45*sin(t*3+i);vap(g,x,y,30,t*2.5+i)
            g.text('?',540,900,330*1,'#ffffff',INK,20,k=.9+.08*sin(t*7));T(g,'भाप चिपके किस पर?','#ffffff',pop(u,0,.25),195)
        else:
            q=u-B;w=ramp(q,.45,1.1);xs=(210,540,870)
            for j,(x,nm,co,tt) in enumerate(zip(xs,('धूल','नमक','धुआँ'),('#c08a4a','#f4f4ff','#6d6a7c'),(0,.3,.62))):
                k=pop(q,tt,.25);R=70+62*w;y=880+14*sin(t*3+j)
                if k<.05:continue
                if w>0:g.circ(x,y,R);g.fs('#7fd0ff',INK,10);g.ell(x-R*.45,y-R*.55,18,26);g.fill('#ffffff',.9)
                if nm=='नमक':g.rr(x-52*k,y-52*k,104*k,104*k,10);g.fs(co,INK,8);[(g.circ(x+s*20,y-6,11),g.fill(INK)) for s in(-1,1)];c.new_sub_path();c.arc(x,y+12,17,.1*pi,.9*pi);g.stroke(INK,6)
                else:grain(g,x,y,58*k,t+j,co)
                for i in range(7):
                    f=(t*1.1+rnd(i,j+30))%1;a=i*TAU/7+j;d=lerp(330,R,f)
                    if abs(d*cos(a))<165:vap(g,x+d*cos(a),y+d*sin(a),15*min(1,(1-f)*6)+.1,t*3+i)
                g.tag(nm,x,1110,60,bg=co,fg='#ffffff' if j!=1 else INK,k=k)
            if q<1.1:T(g,'एक कण चाहिए!',GO,pop(q,0,.22),205)
            else:T(g,'चिपकी, बूंद बनी!',GO,pop(q,1.1,.22),200)
    elif b==5:
        B=2.15;bg(g,'#27407e','#7fa6d8',1350)
        if u<B:
            k=sm(u/B);R=lerp(40,215,k)
            for i in range(90):
                f=(rnd(i,1)+t*.75)%1;a=TAU*rnd(i,2)+2.6*f;d=lerp(720,R*.8,f);g.circ(540+d*cos(a),915+d*sin(a),15);g.fs('#c4ecff',INK,4)
            dropf(g,540,915,R*(1+.025*sin(t*22)),t,'#58bdf2');n=10**(6*cl(u/1.55));g.tag(indian(n),540,1290,84,bg='#ffffff',k=1)
            if u<.7:T(g,'और बारिश?','#ffffff',pop(u,0,.22),205)
            else:T(g,'करीब 10 लाख मिलीं!',GO,pop(u,.7,.22),195)
        else:
            q=u-B;town(g,1290);cloud(g,540,735,.8,'#c3cfe4','#6f83ad','ok',t);f=cl(q/.75);y=lerp(700,1215,f*f)
            if f<1:dropf(g,540,y,78,t,'#58bdf2');[(c.move_to(540+s*60,y-110),c.line_to(540+s*60,y-210)) for s in(-1,0,1)];g.stroke('#ffffff',12,.8)
            else:
                z=q-.75;g.ell(540,1288,lerp(70,190,ramp(z,0,.25)),22);g.fs('#58bdf2',INK,9)
                for i in range(9):a=pi+pi*(i+.5)/9;d=300*ramp(z,0,.5);g.circ(540+d*cos(a),1270+d*.75*sin(a)+190*cl(z/.7)**2,15*max(.05,1-z));g.fs('#a9e2ff',INK,5)
            T(g,'तब 1 बूंद गिरी!',GO,pop(q,0,.22),205)
    elif b==6:
        B=1.95
        if u<B:
            bg(g,'#7f8fb5','#d6dbe8',1350);town(g,1290);cloud(g,540,835,1.15,'#8a8fa8','#3f4260','sad',t)
            if u<1.1:
                x=540+230*sin(t*7);y=870;c.save();c.translate(x,y);c.rotate(.2*sin(t*7));g.rr(-80,-48,160,96,26);g.fs(GO,INK,10);[(g.circ(-45+30*i,-10+22*(i%2),9),g.fill('#d79a1f')) for i in range(4)];c.restore()
                for i in range(6):f=(t*1.3+i/6)%1;g.circ(x-70+28*i,y-50-120*f,(12+9*rnd(i,2))*(1-f*.4));g.c.set_source_rgba(1,1,1,.5);c.fill_preserve();g.stroke('#ffffff',5,1-f)
                T(g,'काला = गंदा?','#ffffff',pop(u,0,.22),205)
            else:
                h=ramp(u,1.1,.3)
                c.move_to(1000,640);c.line_to(1000,640+390*h);g.stroke(INK,26);c.move_to(1000,640);c.line_to(1000,640+390*h);g.stroke(GO,13)
                for y in(640,640+390*h):c.move_to(972,y);c.line_to(1028,y);g.stroke(INK,24);c.move_to(972,y);c.line_to(1028,y);g.stroke(GO,12)
                T(g,'गंदा नहीं, मोटा!',GO,pop(u,1.1,.22),205)
        else:
            q=u-B;bg(g,'#4f93de','#d8effb',1350);c.rectangle(540,0,540,H);g.fill('#1c2b57',.45);town(g,1290);c.rectangle(540,1296,540,H);g.fill('#0e1630',.45)
            # sunlight comes from above; many rays pass the thin cloud, few pass the thick one
            TH=((-170,0,62),(-60,-28,80),(70,-20,74),(175,5,58));TK=((-165,-215,85),(-20,-285,120),(140,-215,95),(-175,-60,95),(175,-60,95),(0,-110,150),(-120,95,90),(40,100,105),(165,90,80),(0,0,150),(70,-60,140),(-70,-30,140))
            for i in range(6):
                f=(t*1.0+i*.17)%1;x=110+64*i;y=lerp(470,1270,f);c.move_to(x,y);c.line_to(x,min(1280,y+70));g.stroke(GO,15)
                x=650+62*i;tp=560;yy=lerp(440,tp+90,f);c.move_to(x,yy);c.line_to(x,yy+60);g.stroke(GO,15)
            cloud(g,270,850,.95,'#ffffff','#e6f1fc',None,t,TH);cloud(g,810,930,.82,'#ffffff','#454a6b',None,t,TK)
            for i in range(6):
                # scattered back up and out to the sides
                f=(t*1.1+i/6)%1;a=(-2.7,-2.2,-1.8,-1.3,-.9,-.45)[i];x,y=810+165*cos(a),790+165*sin(a);c.move_to(x+110*f*cos(a),y+110*f*sin(a));c.line_to(x+(110*f+45)*cos(a),y+(110*f+45)*sin(a));g.stroke('#fff3b0',11,sin(pi*f))
            f=(t*.8)%1;c.move_to(810,lerp(1070,1230,f));c.line_to(810,lerp(1070,1230,f)+45);g.stroke(GO,10,.55)
            c.move_to(540,470);c.line_to(540,1290);g.stroke('#ffffff',13);g.tag('पतला',270,1310,60,bg='#ffffff',k=pop(q,.1,.25));g.tag('मोटा',810,1310,60,bg='#454a6b',fg='#ffffff',k=pop(q,.3,.25));T(g,'रोशनी कम पहुँची!','#ffffff',pop(q,0,.22),200)
    else:
        B=2.25;bg(g,'#f2778f','#ffd9a0',1300);c.rectangle(0,1215,W,800);g.grad('#58b27a','#27674f',1215,H);c.fill();c.rectangle(0,1209,W,12);g.fill(INK)
        i=int(u/.75)%3;z=pop(u%.75,0,.2) if u<B else 1;S=(ELE,FISH,SH)[i] if u<B else SH
        fog=ramp(u,B,.8);y=lerp(820,1120,fog)
        if u<B:
            cloud(g,520,y+8*sin(t*4),1.2*lerp(.85,1,z),'#ffffff','#ffc9d6',None,t,S)
            if i==0:g.ell(540+10,750,46,60);g.stroke('#f5a8bd',13);g.circ(725,715,13);g.fill(INK)
            elif i==1:g.circ(680,800,14);g.fill(INK);c.move_to(735,870);c.curve_to(712,890,690,888,672,876);g.stroke(INK,10);c.move_to(500,780);c.curve_to(470,820,470,850,500,885);g.stroke('#f5a8bd',13)
            g.text('?',950,640,170,GO,INK,17,k=1+.08*sin(t*8),rot=.15)
        if u<B:g.seetu(540,1235,.8,t,'ok',tk)
        if u>=B:
            # the same cloud settles on the ground
            for j in range(3):
                x=(t*70*(1+.3*j)+500*j)%1700-310;cloud(g,x,y+70*j-40,.85+.1*j,'#ffffff','#dfe9f5',None,t,w=0)
            q_=C.LinearGradient(0,780,0,1150);q_.add_color_stop_rgba(0,*hx('#eef4fb',0));q_.add_color_stop_rgba(1,*hx('#eef4fb',.7*fog));c.set_source(q_);c.rectangle(0,780,W,1200);c.fill();g.seetu(540,1060,.95,t,'ok',tk);cloud(g,540+30*sin(t*2),1275,.7,'#ffffff','#e6eef8',None,t,w=0)
            T(g,'कल: कोहरा!','#ffffff',pop(u,B,.22),215);g.tag('फॉलो करो',540,1310,66,bg='#ff3f6c',fg='#ffffff',k=pop(u,B+.9,.25))
        else:T(g,'तुम्हें क्या दिखा?','#ffffff',pop(u,0,.25),205)
if __name__=='__main__':run('baadal',draw)
