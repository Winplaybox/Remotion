from tk import *
YEL='#ffd23f';GRN='#22c983';RED='#ff4157';BLU='#3fd0ff';ORG='#ff8a3d'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def bolt(g,x,y,k,col=YEL,rot=0):at(g,x,y,k,lambda:(g.poly([(14,-60),(-34,10),(-4,10),(-16,60),(34,-14),(4,-14)]),g.fs(col,INK,8)),rot)
def wheel(g,x,y,r,a,rim='#dfe6f5',glow=None):
    c=g.c
    if glow:g.glow(x,y,r*1.9,glow,.85)
    g.circ(x,y,r);g.fs('#2a2740',INK,8);g.circ(x,y,r*.62);g.fs(rim,INK,6)
    for i in range(5):
        q=a+i*TAU/5;c.move_to(x,y);c.line_to(x+r*.56*cos(q),y+r*.56*sin(q));g.stroke(INK,r*.11)
    g.circ(x,y,r*.16);g.fill(INK)
def suv(g,x,y,k,t,sp=1,col='#ff5a5f',glow=None,cut=0,brake=0,rot=0):
    """generic SUV, side view facing right; cut=1 shows the inside"""
    c=g.c
    def body():
        c.new_path();c.move_to(-385,95);c.line_to(-392,-20);c.curve_to(-390,-60,-370,-75,-345,-80);c.line_to(-290,-205);c.curve_to(-280,-228,-260,-235,-235,-235);c.line_to(55,-235);c.curve_to(90,-235,110,-225,130,-200);c.line_to(215,-88);c.curve_to(300,-82,370,-62,385,-25);c.line_to(392,95);c.close_path()
    def f():
        b=3*sin(t*13*sp) if sp else 0;c.save();c.translate(0,b)
        body()
        if cut:g.fs('#f4f8ff',INK,13);body();g.stroke(col,5)
        else:
            g.fs(col,INK,12);c.save();body();c.clip();c.rectangle(-420,35,840,80);g.fill(INK,.2);c.restore()
        g.poly([(-262,-196),(-95,-196),(-95,-88),(-312,-88)]);g.fs('#bfeaff',INK,8);g.poly([(-68,-196),(48,-196),(78,-186),(155,-88),(-68,-88)]);g.fs('#bfeaff',INK,8)
        g.ell(360,-22,22,18);g.fs('#fff6b0',INK,7);g.rr(-394,-40,24,62,8);g.fs('#ff1f35' if brake else '#a3202c',INK,6)
        if brake:g.glow(-392,-10,130,'#ff3040',.8)
        if not cut:
            c.move_to(-82,-76);c.line_to(-82,85);g.stroke(INK,6);g.rr(-60,-48,52,14,7);g.fill(INK)
        c.restore()
        for X in(-235,240):wheel(g,X,100,80,t*9*sp,glow=glow)
    at(g,x,y,k,f,rot)
def engine(g,x,y,k,t,on=1,sleep=0,face=1):
    def f():
        j=5*sin(t*40) if on else 0
        for i in(-1,0,1):g.rr(-26+i*58+j*.3,-118+(8*sin(t*26+i*2) if on else 0),48,54,8);g.fs('#ffb25e',INK,8)
        g.rr(-105,-70+j*.4,210,140,20);g.fs(ORG,INK,10);g.rr(-134,-28,32,56,8);g.fs('#8b90b5',INK,8);g.rr(102,-28,32,56,8);g.fs('#8b90b5',INK,8)
        if face:
            for s in(-1,1):
                if sleep:g.c.new_path();g.c.arc(s*38,-14,15,.1*pi,.9*pi);g.stroke(INK,8)
                else:g.ell(s*38,-10,11,16);g.fill(INK)
            if sleep:g.ell(0,26,11,9+3*sin(t*3));g.fill(INK)
            else:g.c.new_path();g.c.arc(0,14,20,.1*pi,.9*pi);g.stroke(INK,8)
    at(g,x,y,k,f)
def motor(g,x,y,k,a,col=BLU,face=0,t=0):
    def f():
        g.rr(-60,84,120,30,8);g.fs('#5f6a9a',INK,8);g.circ(0,0,98);g.fs(col,INK,10)
        for i in range(8):q=a+i*TAU/8;g.c.move_to(66*cos(q),66*sin(q));g.c.line_to(86*cos(q),86*sin(q));g.stroke(INK,10)
        g.circ(0,0,54);g.fs('#ffffff',INK,8)
        if face:
            for s in(-1,1):g.ell(s*18,-8,7,11);g.fill(INK)
            g.c.new_path();g.c.arc(0,6,15,.1*pi,.9*pi);g.stroke(INK,6)
        else:bolt(g,0,0,.62)
    at(g,x,y,k,f)
def batt(g,x,y,k,p,t,mood='ok',col=GRN):
    """battery 420x230, p = charge"""
    def f():
        g.rr(200,-48,44,96,14);g.fs('#8b90b5',INK,10);g.rr(-210,-115,420,230,34);g.fs('#ffffff',INK,13);g.rr(-184,-89,368*max(p,.03),178,18);g.fill(col if p>.16 else RED)
        for s in(-1,1):g.ell(s*52,-18,15,22);g.fill(INK)
        if mood=='sad':g.c.new_path();g.c.arc(0,56,26,1.15*pi,1.85*pi);g.stroke(INK,10)
        else:g.c.new_path();g.c.arc(0,14,28,.1*pi,.9*pi);g.stroke(INK,10)
    at(g,x,y,k,f)
def plug(g,x,y,k,rot=0):
    def f():
        g.c.move_to(0,70);g.c.curve_to(0,170,90,150,80,250);g.stroke(INK,24);g.c.move_to(0,70);g.c.curve_to(0,170,90,150,80,250);g.stroke('#5f6a9a',10)
        for s in(-1,1):g.rr(s*32-11,-110,22,70,6);g.fs('#dfe6f5',INK,8)
        g.rr(-72,-50,144,128,30);g.fs('#ffffff',INK,11);bolt(g,0,14,.7)
    at(g,x,y,k,f,rot)
def road(g,t,y,sp=500,col='#3a3558'):
    c=g.c;c.rectangle(0,y,W,H-y);g.fill(col);c.rectangle(0,y,W,12);g.fill(INK)
    for i in range(7):x=(i*220-t*sp)%1540-230;g.rr(x,y+78,130,20,10);g.fill('#ffffff',.8)
def city(g,t,y,sp,col):
    for i in range(9):
        h=150+rnd(i,3)*260;x=(i*165-t*sp)%1485-180;g.c.rectangle(x,y-h,140,h);g.fill(col)
        for j in range(int(h//70)):
            for m in(0,1):g.rr(x+26+m*54,y-h+24+j*66,32,36,5);g.fill('#ffe98a',.55 if rnd(i*7+j,m)>.4 else .12)
def pump(g,x,y,k,t):
    def f():
        g.rr(-150,-300,300,560,34);g.fs(RED,INK,13);g.rr(-106,-256,212,150,18);g.fs('#e9fbff',INK,9);g.text('₹',0,-172,130,INK);g.rr(-180,250,360,44,12);g.fs('#5f6a9a',INK,10)
        g.c.move_to(150,-60);g.c.curve_to(290,-40,250,160,300,20+10*sin(t*3));g.stroke(INK,30);g.c.move_to(150,-60);g.c.curve_to(290,-40,250,160,300,20+10*sin(t*3));g.stroke('#5b5f86',12)
        g.c.move_to(0,-64);g.c.curve_to(60,20,76,60,76,96);g.c.curve_to(76,196,-76,196,-76,96);g.c.curve_to(-76,60,-60,20,0,-64);g.fs(YEL,INK,10)
    at(g,x,y,k,f)
def ring(g,x,y,r,a,col,d=1,w=20):
    """two curved arrows round a point, d=+1 or -1"""
    for h in(0,pi):
        for co,ww in((INK,w+16),(col,w)):
            g.c.new_path();(g.c.arc if d>0 else g.c.arc_negative)(x,y,r,a+h,a+h+d*2.1);g.stroke(co,ww)
        e=a+h+d*2.1;px,py=x+r*cos(e),y+r*sin(e);tx,ty=-sin(e)*d,cos(e)*d
        g.poly([(px+tx*54,py+ty*54),(px+cos(e)*42,py+sin(e)*42),(px-cos(e)*42,py-sin(e)*42)]);g.fs(col,INK,8)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        c.rectangle(0,0,W,H);g.grad('#1a1250','#7a3fd0');c.fill();city(g,t,1240,120,'#2c1f6e');road(g,t,1240,900)
        for i in range(8):y=840+i*52;x=(i*337-t*1500)%1500-200;c.move_to(x,y);c.line_to(x+150,y);g.stroke('#7fe6ff',7,.55)
        suv(g,540,1130,1.12,t,1.6,glow=BLU);plug(g,540,650,.95,.12*sin(t*5));cross(g,660,720,62,pop(u,-.2))
        head(g,'चार्जर नहीं!' if q<.5 else 'फिर भी बिजली?',u,-.6 if q<.5 else .5*d,'#ffffff' if q<.5 else YEL,size=170 if q<.5 else 138)
    elif b==1:
        bg(g,t,'#0b4a6f','#4fd0c8',mode=1);bar(g,540,560,940,[('kia seltos hybrid india',INK)],62)
        T=.34*d;road(g,0,1240);suv(g,540,1130,1,t,0,'#8fa0c8')
        # cloth over the car
        z=8*sin(t*3);c.new_path();c.move_to(70,1235);c.curve_to(110,1000,190,1010,240,900);c.curve_to(330,830+z,600,830-z,680,905);c.curve_to(800,1000,960,980,1005,1235)
        for i in range(8):c.curve_to(1005-i*117-30,1262,1005-i*117-85,1262,1005-(i+1)*117,1235)
        c.close_path();g.fs('#ffe9a8',INK,12);g.text('?',540,1060,230,RED,INK,12,k=1+.06*sin(t*5))
        g.tag('भारत में अभी आई नहीं',540,740,64,bg='#ffffff',k=pop(u,T))
        head(g,'ट्रेंड में रही' if q<.62 else 'हाइब्रिड क्या है?',u,-.1 if q<.62 else .62*d,'#ffffff' if q<.62 else YEL,size=150 if q<.62 else 132)
    elif b==2:
        bg(g,t,'#7a1f5c','#ff9f6b',mode=0);T1,T2=.36*d,.66*d;road(g,t,1240,300)
        suv(g,540,1110,1.28,t,.5,cut=1)
        on1,on2=pop(u,T1),pop(u,T2)
        if on2>.01:c.move_to(330,1160);c.line_to(560,1160);g.stroke(INK,22);c.move_to(330,1160);c.line_to(560,1160);g.stroke(YEL,10);batt(g,395,1120,.5*on2,.7,t);motor(g,630,1130,.62*on2,t*6)
        engine(g,852,1075,.62*max(on1,.01),t,1)
        g.tag('इंजन',850,640,72,bg=ORG,k=on1);g.tag('मोटर + बैटरी',400,640,72,bg=BLU,k=on2)
        if on1>.5:g.arrow(850,695,852,965,INK,12)
        if on2>.5:g.arrow(400,695,395,1020,INK,12);g.arrow(560,695,625,1040,INK,12)
        head(g,'एक कार, दो ताक़त',u,-.1,size=134)
    elif b==3:
        bg(g,t,'#0d5a4a','#9be87f',mode=1);city(g,t,1240,30,'#0c4a40');road(g,t,1240,110)
        for i,co in((0,'#7d8ad6'),(1,'#e8b23c')):suv(g,-150+i*1390,1160,.62,t,.15,co)
        suv(g,540,1110,1.02,t,.3,cut=1);T=.74*d
        batt(g,425,1118,.4,.62,t);motor(g,612,1132,.5,t*7);engine(g,790,1082,.5,t,0,1)
        for i in range(3):z=(t*.5+i/3)%1;g.text('Z',830+70*z+18*sin(z*8),985-230*z,60+50*z,'#ffffff',INK,8,a=1-z*.7)
        g.tag('सिर्फ़ मोटर',400,690,76,bg=BLU,k=pop(u,.4*d));g.text('कई स्ट्रॉन्ग हाइब्रिड में, सब में नहीं',540,545,54,'#ffffff',INK,8,k=pop(u,.15*d))
        head(g,'धीमा ट्रैफ़िक' if u<T else 'इंजन चुप!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=150 if u<T else 180)
    elif b==4:
        c.rectangle(0,0,W,H);g.grad('#ff5a36','#ffd25e');c.fill()
        for i in range(16):y=520+i*46;x=(i*271-t*2400)%1700-300;c.move_to(x,y);c.line_to(x+220,y);g.stroke('#ffffff',8,.45)
        road(g,t,1240,1500);z=ramp(u,.25*d,.55*d);tx=lerp(700,-420,z)
        def truck():
            g.rr(-290,-330,400,350,14);g.fs('#4b7bec',INK,12);g.rr(118,-210,170,230,26);g.fs('#f7c948',INK,12);g.rr(180,-175,92,92,12);g.fs('#bfeaff',INK,8)
            for X in(-190,-60,200):wheel(g,X,40,58,t*9)
        at(g,tx,1040,.9,truck)
        suv(g,lerp(330,560,z),1150,1.0,t,2.2,glow=BLU if u>.45*d else None,rot=-.02)
        k1,k2=pop(u,.38*d),pop(u,.5*d);w=1+.07*sin(t*14)
        engine(g,290,690,.95*k1,t,1);motor(g,790,690,1.0*k2,t*14,face=1)
        g.text('+',540,690,190,'#ffffff',INK,14,k=k2*w)
        head(g,'ओवरटेक!' if u<.5*d else 'दोनों साथ!',u,-.1 if u<.5*d else .5*d,'#ffffff' if u<.5*d else YEL,size=180)
    elif b==5:
        bg(g,t,'#2b1160','#b04be0',mode=2);batt(g,520,980,1.55,.06+.03*sin(t*8),t,'sad')
        for i in range(3):g.text('?',230+i*310,660+34*sin(t*3+i*2),150+30*(i==1),YEL,INK,14,k=pop(u,.45*d+.12*i),rot=.2*sin(t*2+i))
        def sock():g.rr(-95,-95,190,190,34);g.fs('#ffffff',INK,11);[(g.circ(s*36,-8,17),g.fill(INK)) for s in(-1,1)];g.circ(0,42,13);g.fill(INK)
        at(g,820,1265,pop(u,.1),sock);plug(g,300,1215,.72*pop(u,.1),.9);cross(g,560,1265,52,pop(u,.3))
        head(g,'बैटरी भरी कैसे?',u,-.1,size=146)
    elif b==6:
        T1,T2=.42*d,.66*d
        if u<T2:
            bg(g,t,'#3b2a12','#e0913a',mode=0);p=ramp(u,T1,.18);c.rectangle(0,1290,W,H);g.fill('#2a1c10')
            a=lerp(-.05,.22,p)
            def pedal():
                c.move_to(0,-420);c.line_to(0,0);g.stroke(INK,54);c.move_to(0,-420);c.line_to(0,0);g.stroke('#9aa3c7',32);g.rr(-150,-20,300,170,26);g.fs('#4a4f75',INK,13)
                for i in range(4):g.rr(-110,8+i*32,220,14,7);g.fill('#8d95c2')
            c.save();c.translate(620,640);c.rotate(a);c.translate(0,420);pedal();c.restore()
            def shoe():
                c.move_to(-420,-330);c.line_to(-250,-360);c.line_to(-150,-120);c.line_to(-300,20);c.close_path();g.fs('#2f58c9',INK,12)
                c.new_path();c.move_to(-320,-70);c.curve_to(-250,-150,-140,-150,-90,-70);c.curve_to(0,-30,150,-40,170,50);c.line_to(170,90);c.line_to(-330,90);c.curve_to(-345,40,-340,-20,-320,-70);c.close_path();g.fs('#ffffff',INK,12);g.rr(-335,76,512,42,14);g.fs(RED,INK,10)
            at(g,lerp(360,470,p),lerp(900,1010,p),.95,shoe,lerp(-.25,-.06,p))
            if p>.3:
                for i in range(7):q0=i*TAU/7+.3;r0=300+60*ramp(u,T1,.3);c.move_to(620+r0*cos(q0),1000+r0*sin(q0));c.line_to(620+(r0+70)*cos(q0),1000+(r0+70)*sin(q0));g.stroke('#ffffff',14,1-ramp(u,T1+.2,.5))
            head(g,'पैर के नीचे!' if u<T1 else 'ब्रेक दबाया...',u,-.1 if u<T1 else T1,size=150)
        else:
            bg(g,t,'#06364f','#1fc2a5',mode=2);s=u-T2;g.glow(540,900,560,'#ffffff',.7*(1-ramp(s,0,.6)))
            motor(g,540,880,lerp(2.6,2.0,ramp(s,0,.25)),-t*7,GRN,1,t);ring(g,540,880,290,-t*2.6,YEL,-1)
            for i in range(8):
                z=(t*.9+i/8)%1;q0=i*2.4;bolt(g,540+(230+300*z)*cos(q0),890+(230+230*z)*sin(q0),.8*(1-z)+.1,YEL,q0)
            g.tag('मोटर = जनरेटर',540,1290,84,bg='#ffffff',k=pop(s,.15));head(g,'अब बिजली बनेगी!',u,T2,YEL,size=140)
    elif b==7:
        T=.33*d;bg(g,t,'#123a7a','#56b8ff',mode=0);p=ramp(u,T,.5*d);road(g,t,1290,lerp(700,120,q))
        c.move_to(262,960);c.curve_to(480,1010,480,900,620,900);g.stroke(INK,44);c.move_to(262,960);c.curve_to(480,1010,480,900,620,900);g.stroke('#39406b',26);wheel(g,262,960,165,t*lerp(12,3,q));ring(g,262,960,212,t*1.2,RED,-1,16) if u>T else None
        if u>T:
            for i in range(5):
                z=(t*1.1+i/5)%1;m=1-z;x=lerp(440,620,z);y=lerp(958,900,z);bolt(g,x,y,.72)
        batt(g,815,900,1.0,.1+.32*p,t,'ok' if p>.3 else 'sad')
        g.text('एक हिस्सा, पूरी नहीं',790,1110,54,'#ffffff',INK,9,k=pop(u,.55*d))
        g.tag('ब्रेक की ऊर्जा',280,640,60,bg=RED,fg='#ffffff',k=pop(u,.05))
        head(g,'बेकार जाती...' if u<.42*d else 'बिजली लौट आई!',u,-.1 if u<.42*d else .42*d,'#ffffff' if u<.42*d else YEL,size=142)
    elif b==8:
        T=.56*d
        if u<T:
            bg(g,t,'#5a1a1a','#ff9d5c',mode=1);engine(g,300,900,1.55,t,1);p=ramp(u,.25*d,.28*d)
            g.puff(105,780-60*((t*1.3)%1),34,.7*(1-(t*1.3)%1))
            c.move_to(505,920);c.line_to(620,920);g.stroke(INK,46);c.move_to(505,920);c.line_to(620,920);g.stroke('#39406b',26)
            for i in range(3):bolt(g,500+130*((t*1.6+i/3)%1),920,.7)
            batt(g,815,920,.92,.14+.6*p,t,'ok' if p>.2 else 'sad');g.tag('अपने आप चार्ज',540,1230,72,bg='#ffffff',k=pop(u,.3*d))
            head(g,'इंजन भी भरता है',u,-.1,size=142)
        else:
            bg(g,t,'#0f3d2e','#ffd25e',mode=2);road(g,0,1270);suv(g,275,1180,.66,t,0);pump(g,735,980,.92*pop(u,T,.35),t);head(g,'पेट्रोल तो लगेगा!',u,T,YEL,size=142)
    else:
        bg(g,t,'#d92b6b','#7d3bd0',mode=2);head(g,'अगली कार?',u,-.1,size=180);trendu(g,540,690,.95,t,talk=tk)
        for i,(s,co,a) in enumerate((('पेट्रोल',ORG,.42),('हाइब्रिड',GRN,.6),('इलेक्ट्रिक',BLU,.78))):
            def f():
                g.rr(-155,-190,310,380,44);g.fs(co,INK,12);g.text(s,0,128,72,INK)
                if i!=2:g.c.move_to(-46*(i==1),-150);g.c.curve_to(50-46*(i==1),-70,62-46*(i==1),-40,62-46*(i==1),-8);g.c.curve_to(62-46*(i==1),74,-62-46*(i==1),74,-62-46*(i==1),-8);g.c.curve_to(-62-46*(i==1),-40,-50-46*(i==1),-70,-46*(i==1),-150);g.fs('#ffffff',INK,9)
                if i:bolt(g,0 if i==2 else 76,-44,1.4 if i==2 else 1.1)
            at(g,200+i*340,1090,pop(u,a*d)*(1+.03*sin(t*6+i*2)),f)
if __name__=='__main__':run('hybrid',draw)
