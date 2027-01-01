from tk import *
YEL='#ffd23f';GRN='#22c983';RED='#ff4157'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def spin_arrow(g,r,a,col,w=16):
    """circular restart arrow"""
    c=g.c
    for co,ww in((INK,w+14),(col,w)):
        c.new_path();c.arc(0,0,r,a,a+TAU*.78);g.stroke(co,ww)
    e=a+TAU*.78;x,y=r*cos(e),r*sin(e);tx,ty=-sin(e),cos(e)
    g.poly([(x+tx*44,y+ty*44),(x+cos(e)*36,y+sin(e)*36),(x-cos(e)*36,y-sin(e)*36)]);g.fs(col,INK,8)
def pal(g,x,y,k,t,screen='#dff4ff',mood='ok',body='#4b5bdc',i=0,rot=0,face=1,icon=None,a=0):
    """phone character 200x360 with small feet; mood ok/wait/dizzy/happy/sleep"""
    c=g.c
    def f():
        for s in(-1,1):c.move_to(s*44,170);c.line_to(s*48,206);g.stroke(INK,14);g.ell(s*56,210,28,13);g.fill(INK)
        for s in(-1,1):
            up=-60 if mood=='happy' else 34
            c.move_to(s*100,10);c.curve_to(s*138,20,s*142,20+up*.4,s*146,20+up+6*sin(t*6+i));g.stroke(INK,14)
        g.rr(-100,-180,200,360,36);g.fs(body,INK,10);g.rr(-82,-160,164,320,22);g.fs(screen,INK,6);g.circ(0,-138,8);g.fill(INK)
        if face:
            bl=.12 if (t+i*.7)%3.1<.12 else 1
            for s in(-1,1):
                if mood=='dizzy':
                    c.save();c.translate(s*36,-30);c.rotate(t*7*s);c.new_path()
                    for j in range(22):r=2+j*.95;c.line_to(r*cos(j*.62),r*sin(j*.62))
                    g.stroke(INK,6);c.restore()
                elif mood=='happy':c.new_path();c.arc(s*36,-24,17,pi*1.08,pi*1.92);g.stroke(INK,9)
                else:g.ell(s*36+(6 if mood=='wait' else 0),-30+(-6 if mood=='wait' else 0),11,16*bl);g.fill(INK)
                g.ell(s*58,2,13,8);g.fill('#ff8fae',.8)
            if mood in('ok','happy'):c.new_path();c.arc(0,-2,22 if mood=='happy' else 15,.15*pi,.85*pi);g.stroke(INK,8)
            elif mood=='dizzy':c.move_to(-26,20);[c.line_to(-26+j*13,20+(8 if j%2 else -4)) for j in range(1,5)];g.stroke(INK,7)
            else:g.ell(0,16,10,8);g.fill(INK)
        if icon:icon()
    at(g,x,y,k,f,rot)
def down(g,x,y,r,k=1,col=GRN):
    """update badge: down arrow into a tray"""
    def f():
        g.circ(0,0,r);g.fs(col,INK,9);g.c.move_to(0,-r*.55);g.c.line_to(0,r*.12);g.stroke('#ffffff',r*.2);g.poly([(-r*.34,-r*.06),(0,r*.3),(r*.34,-r*.06)],False);g.stroke('#ffffff',r*.2)
        g.c.move_to(-r*.44,r*.56);g.c.line_to(r*.44,r*.56);g.stroke('#ffffff',r*.17)
    at(g,x,y,k,f)
def parcel(g,x,y,k,rot=0,col='#ffb25e',bad=0):
    def f():
        g.rr(-80,-70,160,140,14);g.fs(col,INK,10);g.rr(-18,-70,36,140,2);g.fill('#ffffff',.6);g.circ(0,4,40);g.fs(RED if bad else GRN,INK,7)
        if bad:g.text('!',0,10,62,'#ffffff')
        else:
            g.c.move_to(0,-16);g.c.line_to(0,16);g.stroke('#ffffff',9);g.poly([(-15,6),(0,22),(15,6)],False);g.stroke('#ffffff',9)
    at(g,x,y,k,f,rot)
def belt(g,y,off,a=-60,b=1140):
    g.rr(a,y,b-a,64,32);g.fs('#39406b',INK,10);n=int((b-a-60)/90)
    for i in range(n):
        x=a+34+((i*(b-a-60)/n+off)%(b-a-60));g.circ(x,y+32,19);g.fs('#aeb7e6',INK,7);g.c.move_to(x,y+32);g.c.line_to(x+13*cos(off/19),y+32+13*sin(off/19));g.stroke(INK,6)
def bug(g,x,y,k,t,i=0,rot=0):
    c=g.c
    def f():
        for s in(-1,1):
            for j in(-1,0,1):w=8*sin(t*18+j*2+i);c.move_to(s*30,j*24);c.line_to(s*(58+w*.4),j*30+w);c.line_to(s*70,j*36+14+w);g.stroke(INK,8)
            c.move_to(s*14,-46);c.curve_to(s*20,-76,s*34,-80,s*40,-84);g.stroke(INK,7)
        g.ell(0,6,40,50);g.fs('#d92b5c',INK,8);c.move_to(0,-34);c.line_to(0,56);g.stroke(INK,6);g.circ(0,-42,25);g.fs('#7b1238',INK,7)
        for s in(-1,1):g.circ(s*10,-46,8);g.fill('#ffffff');g.circ(s*10,-45,4);g.fill(INK);g.circ(s*18,6,8);g.fill('#7b1238');g.circ(s*16,30,6);g.fill('#7b1238')
    at(g,x,y,k,f,rot)
def shield(g,x,y,k,t):
    c=g.c
    def path(q):c.new_path();c.move_to(0,-250*q);c.curve_to(70*q,-205*q,150*q,-190*q,205*q,-190*q);c.curve_to(215*q,30*q,130*q,190*q,0,270*q);c.curve_to(-130*q,190*q,-215*q,30*q,-205*q,-190*q);c.curve_to(-150*q,-190*q,-70*q,-205*q,0,-250*q);c.close_path()
    def f():path(1);g.fs('#ffffff',INK,13);path(.86);g.fill('#1f8fff');c.save();path(.86);c.clip();c.rectangle(0,-300,260,600);g.fill('#0e6bd0');c.restore();tick(g,0,-5,72,1,GRN)
    at(g,x,y,k,f)
def minis(g,t,state,x0=165,y0=600,dx=150,dy=172,cols=6,rows=5):
    """grid of small phones; state(i)->(fill, shake)"""
    for i in range(cols*rows):
        co,sh,k=state(i);x=x0+i%cols*dx+sh*7*sin(t*50+i*2);y=y0+i//cols*dy
        def f():
            g.rr(-42,-68,84,136,18);g.fs(INK,INK,6);g.rr(-32,-56,64,112,10);g.fill(co)
            if co==GRN:g.poly([(-17,2),(-4,16),(20,-14)],False);g.stroke('#ffffff',10)
            elif co==RED:g.text('!',0,4,74,'#ffffff')
            else:g.ell(-12,-6,5,8);g.fill(INK);g.ell(12,-6,5,8);g.fill(INK);g.rr(-10,14,20,6,3);g.fill(INK)
        at(g,x,y,k,f)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        c.rectangle(0,0,540,H);g.grad('#0c7a5b','#79ecb0');c.fill();c.rectangle(540,0,540,H);g.grad('#3a1d78','#9a6be8');c.fill()
        c.move_to(540,0);c.line_to(540,H);g.stroke(INK,12)
        g.glow(280,880,430,'#fff7b0',.55+.2*sin(t*5))
        for i in range(10):
            z=(t*.6+i*.1)%1;a=i*2.4;g.circ(280+(150+230*z)*cos(a),880+(230+230*z)*sin(a),10*(1-z)+2);g.fill('#ffffff',1-z)
        pal(g,280,890+10*sin(t*5),1.55,t,'#c9ffe2','happy',i=1);down(g,280,1050,74,1+.06*sin(t*8))
        sad=.5<q;pal(g,800+(8*sin(t*45) if q>.88 else 0),890,1.55,t,'#cfc6e6','wait',i=2);g.text('?',800,1045,190,YEL,INK,14,k=1+.08*sin(t*7))
        g.tag('दोस्त',280,535,76,bg='#ffffff',k=1);g.tag('तुम',800,535,76,bg=YEL,k=1)
        head(g,'फ़ोन वही, अपडेट नहीं!' if q<.86 else 'क्यों?',u,-.6 if q<.86 else .86*d,'#ffffff' if q<.86 else YEL,size=112 if q<.86 else 190)
    elif b==1:
        bg(g,t,'#12306e','#57a8f0',mode=1);bar(g,540,560,900,[('ColorOS 17 update',INK)],68);g.circ(150,556,20);g.stroke('#2f7bff',9);c.move_to(164,570);c.line_to(180,588);g.stroke('#2f7bff',10)
        # update factory
        c.rectangle(40,790,300,360);g.fs('#ff7a59',INK,12)
        for i in range(3):g.poly([(40+i*100,790),(40+i*100,720),(140+i*100,790)]);g.fs('#ffb25e',INK,10)
        g.rr(80,840,90,80,10);g.fs('#fff3c4',INK,8);g.rr(205,840,90,80,10);g.fs('#fff3c4',INK,8)
        c.rectangle(205,985,145,165);g.fs('#5a1f3a',INK,10)
        g.puff(270,680-30*((t*.8)%1),30,.7*(1-(t*.8)%1));belt(g,1150,t*170,250)
        for i in range(4):
            x=300+(t*170+i*330)%1320
            if x>345:parcel(g,x,1076,1)
        c.rectangle(205,985,140,165);g.fs('#5a1f3a',INK,10)
        g.tag('किस्त 1',570,895,56,bg='#ffffff',k=pop(u,.6*d));g.tag('किस्त 2',860,895,56,bg='#ffffff',k=pop(u,.75*d))
        head(g,'ट्रेंड में रहा' if q<.55 else 'किस्तों में अपडेट',u,-.1 if q<.55 else .55*d,'#ffffff' if q<.55 else YEL,size=130)
    elif b==2:
        bg(g,t,'#2b1160','#8a4be0',mode=0);T1,T2=.47*d,.76*d;first={8,14,21}
        dist=lambda i:min(((i%6-j%6)**2+(i//6-j//6)**2)**.5 for j in first)
        def st(i):
            on=u>T1 if i in first else u>T2+.11*dist(i)
            t0=T1 if i in first else T2+.11*dist(i);return (GRN if on else '#cfc6e6',0,1+.25*(1-ramp(u,t0,.35)) if on else 1)
        minis(g,t,st);head(g,'फ़ेज़्ड रोलआउट' if u<T1 else 'पहले थोड़े...' if u<T2 else 'फिर बाकी!',u,-.1 if u<T1 else T1 if u<T2 else T2,'#ffffff' if u<T1 else YEL,size=130 if u<T1 else 160)
    elif b==3:
        bg(g,t,'#8a3a10','#ffb84d',mode=2);c.rectangle(0,1300,W,H);g.fill('#5b2a12')
        for i in range(9):r=i//3;parcel(g,140+(i%3)*170-10*(r%2),1228-r*148+5*sin(t*9+i),1,.03*sin(t*8+i))
        # barrier
        g.rr(600,900,56,400,14);g.fs('#e8edf7',INK,10)
        def arm():
            g.rr(-20,-30,470,60,20);g.fs('#ffffff',INK,10)
            for j in range(5):g.poly([(20+j*88,-26),(58+j*88,-26),(38+j*88,26),(0+j*88,26)]);g.fill(RED)
        at(g,628,960,1,arm,-.02+.015*sin(t*12));trendu(g,840,1165,.68,t,mood='shock',talk=tk)
        for i in range(3):g.text('?',690+i*130,650+30*sin(t*3+i*2)+(60 if i==1 else 110),130+20*i,'#ffffff',INK,12,k=pop(u,.15*i+.2),rot=.2*sin(t*2+i))
        head(g,'सबको एक साथ?',u,-.1,size=140)
    elif b==4:
        T=.42*d;bg(g,t,'#0b2f6b','#28c4d8',mode=2);on=u>T;pal(g,540,900,1.75,t,'#dff4ff','happy' if on else 'wait')
        for i in range(6):
            a=i*TAU/6+.5;r=lerp(720,330,ramp(u,.1+.05*i,T)) if not on else 330+700*ramp(u,T,.8);bug(g,540+r*cos(a),940+r*(.8 if not on else .95)*sin(a),.9,t,i,a-pi/2+(t*9 if on else 0))
        if on:g.glow(540,900,560,'#ffffff',.75*(1-ramp(u,T,.7)));shield(g,540,985,lerp(1.9,1.0,ramp(u,T,.28)),t)
        head(g,'ट्विस्ट!' if not on else 'देर ने बचा लिया!',u,-.1 if not on else T,'#ffffff' if not on else YEL,size=190 if not on else 128)
    elif b==5:
        bg(g,t,'#4a0f2a','#e0566b',mode=0);T=.5*d
        g.tag('मई 2026',540,560,90,bg='#ffffff',k=pop(u,.05))
        for i,(x,y) in enumerate(((220,960),(540,900),(860,960))):
            bad=u>T+.18*i;pal(g,x+(7*sin(t*46+i) if bad else 0),y+60,1.2,t,('#ffd9de' if (t*2+i*.4)%1>.25 else '#1a1626') if bad else '#c9ffe2','dizzy' if bad else 'ok',i=i,body=('#4b5bdc','#e88a2e','#159c93')[i],face=not bad or (t*2+i*.4)%1>.25)
            if bad:at(g,x,y+182,.5*pop(u,T+.18*i),lambda:spin_arrow(g,70,t*7,YEL))
            elif u>.28*d:down(g,x,y+140,46,pop(u,.28*d+.1*i))
        head(g,'एक अपडेट के बाद...' if u<T else 'अपने आप रीस्टार्ट!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=122)
        g.text('कुछ फ़ोन में शिकायत, सब में नहीं',540,1345,50,'#ffffff',INK,8,k=pop(u,T+.6))
    elif b==6:
        T1,T2=.4*d,.62*d;go=u>T2;bg(g,t,'#5b1020' if u<T1 else '#5a4208' if not go else '#0a5a3c','#ff7b6b' if u<T1 else '#ffd25e' if not go else '#74eda6',mode=1)
        off=(u-T2)*330 if go else 0;belt(g,1150,off)
        for i in range(-5 if go else 0,4):parcel(g,150+i*270+off if go else 150+i*270+(6*sin(t*40)*(1-ramp(u,0,.4))),1076,1,bad=not go)
        if u<T1:
            def stop():
                g.rr(-16,120,32,290,8);g.fs('#e8edf7',INK,9);g.poly([(190*cos(pi/8+j*pi/4),190*sin(pi/8+j*pi/4)) for j in range(8)]);g.fs('#ffffff',INK,13);g.poly([(164*cos(pi/8+j*pi/4),164*sin(pi/8+j*pi/4)) for j in range(8)]);g.fill(RED);g.text('रोको',0,12,128,'#ffffff')
            at(g,540,740,pop(u,.05,.3),stop)
        elif not go:
            x=540+300*sin((u-T1)*4.5);trendu(g,x,800,1.05,t,talk=0);x2=810;y=1076
        else:
            g.rr(440,560,200,400,50);g.fs('#2b2f4d',INK,12)
            for j,co in enumerate((RED,YEL,GRN)):
                y=625+j*135;g.circ(540,y,52);g.fs(co if j==2 else '#4a4f75',INK,8)
            g.glow(540,895,190,'#b9ffd8',.6+.2*sin(t*7))
        head(g,'वहीं रोक दिया' if u<T1 else 'जाँच की' if not go else 'फिर भेजा!',u,-.1 if u<T1 else T1 if not go else T2,'#ffffff' if not go else YEL,size=150)
    elif b==7:
        T=.4*d;bg(g,t,'#23104d','#7d3bd0');seed=(2,2)
        def st(i):
            r=((i%6-2)**2+(i//6-2)**2)**.5;t0=T+.16*r;on=u>t0;return (RED if on else GRN if u>.05+.0*i else '#cfc6e6',1 if on else 0,1+.3*(1-ramp(u,t0,.3)) if on else 1)
        minis(g,t,st)
        if u>T:
            z=ramp(u,T,1.0);g.circ(465,944,60+780*z);g.stroke('#ffffff',14,.7*(1-z));bug(g,540,1012,1.9*pop(u,T,.3),t)
        head(g,'सबको एक साथ' if u<T else 'गड़बड़ भी सब तक?',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=140 if u<T else 124)
    elif b==8:
        T1,T2=.4*d,.68*d;bg(g,t,'#0d5a73','#6fe3cf',mode=1)
        if u<T2:
            phone(g,540,930,470,800,'#f3f8ff');z=ramp(u,T1,.3)
            def gear():
                for j in range(8):
                    c.save();c.rotate(j*TAU/8);g.rr(-24,-128,48,60,10);g.fs('#6d7aa8',INK,9);c.restore()
                g.circ(0,0,96);g.fs('#6d7aa8',INK,9);g.circ(0,0,86);g.fill('#6d7aa8');g.circ(0,0,38);g.fs('#f3f8ff',INK,9)
            at(g,540,lerp(860,770,z),lerp(1.15,.85,z),gear,t*1.1 if u>T1 else .2*sin(t*3))
            if u>T1:
                for j,s in enumerate(('सेटिंग्स','सॉफ़्टवेयर अपडेट')):
                    k=pop(u,T1+.1+.25*j);at(g,540,985+j*130,k,lambda:(g.rr(-195,-52,390,104,26),g.fs('#ffffff' if j==0 else '#c9ffe2',INK,8),g.text(s,0,8,60 if j==0 else 44,INK)))
                p=ramp(u,T1+.6,.4);fx,fy=lerp(880,690,p),lerp(1330,1175,p);c.save();c.translate(fx,fy);c.rotate(-.5);g.rr(-30,-20,60,190,30);g.fs('#ffd0a3',INK,9);g.rr(-17,-10,34,40,14);g.fs('#fff0e0',INK,5);c.restore()
            else:g.text('अभी नहीं आया',540,1090,58,INK,k=pop(u,.1))
        else:
            n=int((u-T2)/.32);f=((u-T2)/.32)%1;n=min(n,4);f=0 if n==4 else f
            g.rr(270,600,540,620,40);g.fs('#ffffff',INK,13);g.rr(270,600,540,150,40);g.fs(RED,INK,13);g.text('कुछ दिन बाद',540,684,76,'#ffffff')
            for s in(-1,1):g.rr(540+s*150-16,555,32,90,14);g.fs('#e8edf7',INK,8)
            g.text('+'+str(n+1),540,985,270,INK)
            if f:c.save();c.translate(540,762);c.scale(1,1-f);g.rr(-250,0,500,440,10);g.fs('#fff6da',INK,9);c.restore()
        head(g,'घबराओ मत!' if u<T1 else 'सेटिंग्स में देखो' if u<T2 else 'फिर से देखो',u,-.1 if u<T1 else T1 if u<T2 else T2,'#ffffff' if u<T2 else YEL,size=140)
    else:
        bg(g,t,'#e0337a','#ffa24d',mode=2);head(g,'तुम कौन?',u,-.1,size=180);trendu(g,540,730,1.0,t,talk=tk)
        for i,(x,s,co,a) in enumerate(((290,'तुरंत',YEL,.3),(790,'रुकता हूँ','#8fe6ff',.68))):
            k=pop(u,a*d);w=1+.03*sin(t*6+i*2)
            def f():
                g.rr(-215,-190,430,380,56);g.fs(co,INK,13);g.text(s,0,112,94,INK)
                if i==0:g.poly([(20,-165),(-62,-42),(-8,-42),(-26,50),(64,-82),(8,-82),(44,-165)]);g.fs('#ffffff',INK,10)
                else:
                    c.save();c.translate(0,-58);c.rotate(pi*ramp((t%2),0,.6))
                    g.poly([(-58,-88),(58,-88),(8,0),(58,88),(-58,88),(-8,0)]);g.fs('#ffffff',INK,10);g.poly([(-40,78),(40,78),(0,24)]);g.fill('#ff9d3d')
                    for s2 in(-1,1):g.rr(-74,s2*94-11,148,22,10);g.fs('#7b4a2a',INK,7)
                    c.restore()
            at(g,x,1130,k*w,f)
if __name__=='__main__':run('rollout',draw)
