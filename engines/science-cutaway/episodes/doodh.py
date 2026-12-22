from kit import *
INK='#1d2540'
def tile(g,t,a='#cfe8f3',b='#7fb3cf'):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b);c.fill()
    for i in range(7):
        for j in range(12):
            if (i+j)%2:g.rr(i*160-20,j*160,152,152,14);g.fill('#ffffff',.16)
def stove(g,y,t,fl=1,n=7,w=560):
    for i in range(n):g.flame(540-w/2+i*w/(n-1),y+92,96*fl,t,i)
    g.rr(60,y+92,960,60,20);g.fs('#3a4157',INK,9);g.c.rectangle(0,y+146,W,H);g.fill('#5b6b86')
def pot(g,cx,by,w,h,lev,liq,t,wob=1):
    c=g.c;c.rectangle(cx-w/2,by-h,w,h);g.fill('#26304a',.35)
    c.move_to(cx-w/2,by);c.line_to(cx-w/2,by-lev)
    for i in range(21):c.line_to(cx-w/2+w*i/20,by-lev+wob*7*sin(i*1.1+t*9))
    c.line_to(cx+w/2,by);c.close_path();g.fill(liq)
    c.move_to(cx-w/2-34,by-h);c.line_to(cx-w/2,by-h+8);c.line_to(cx-w/2,by-20);c.curve_to(cx-w/2,by,cx-w/2,by,cx-w/2+24,by);c.line_to(cx+w/2-24,by);c.curve_to(cx+w/2,by,cx+w/2,by,cx+w/2,by-20);c.line_to(cx+w/2,by-h+8);c.line_to(cx+w/2+34,by-h);g.stroke(INK,34)
    c.move_to(cx-w/2-32,by-h);c.line_to(cx-w/2,by-h+8);c.line_to(cx-w/2,by-20);c.curve_to(cx-w/2,by,cx-w/2,by,cx-w/2+24,by);c.line_to(cx+w/2-24,by);c.curve_to(cx+w/2,by,cx+w/2,by,cx+w/2,by-20);c.line_to(cx+w/2,by-h+8);c.line_to(cx+w/2+32,by-h);g.stroke('#cbd4e2',17)
def foam(g,cx,top,w,h,t,seed=0,r0=26):
    if h<6:return
    n=int(w/36);m=max(1,int(h/34))
    for j in range(m+1):
        for i in range(n+1):
            x=cx-w/2+w*(i+.5*(j%2))/n+6*sin(t*3+i+j);y=top+h-h*j/m*(1-.12*abs(2*i/n-1))
            if abs(x-cx)>w/2+4:continue
            q=r0*(.75+.5*rnd(i+j*31,seed));g.circ(x,y,q);g.fs('#ffffff','#b9c6d8',4);g.circ(x-q*.3,y-q*.3,q*.22);g.fill('#dfeaf6')
def spill(g,cx,by,w,h,k,t):
    if k<.02:return
    for s in(-1,1):
        x=cx+s*(w/2+46);L=k*(h+80);g.rr(x-34,by-h-34,68,L,34);g.fs('#ffffff','#b9c6d8',5)
        for i in range(3):g.circ(x+s*(20*i),by-h-20+L-20*i,24);g.fs('#ffffff','#b9c6d8',4)
def eyes(g,x,y,look,t,s=1):
    for d in(-1,1):
        g.ell(x+d*95*s,y,84*s,100*s);g.fs('#ffffff',INK,9);g.circ(x+d*95*s+look[0]*34*s,y+look[1]*44*s,38*s);g.fill(INK);g.circ(x+d*95*s+look[0]*34*s-12,y+look[1]*44*s-14,11);g.fill('#ffffff')
def bub(g,x,y,r,coat=0,t=0,face=None):
    g.circ(x,y,r);g.fill('#ffffff',.42);g.circ(x,y,r);g.stroke('#ffffff',max(4,r*.05))
    g.ell(x-r*.38,y-r*.42,r*.2,r*.13);g.fill('#ffffff',.95)
    n=22
    for i in range(int(n*coat)):
        an=i*TAU/n*1.0+t*.25;c=g.c;c.save();c.translate(x+r*1.03*cos(an),y+r*1.03*sin(an));c.rotate(an+pi/2)
        c.move_to(-r*.13,0);c.curve_to(-r*.06,-r*.1,r*.02,r*.1,r*.13,0);g.stroke('#8a4b12',r*.12);c.move_to(-r*.13,0);c.curve_to(-r*.06,-r*.1,r*.02,r*.1,r*.13,0);g.stroke('#ffc23d',r*.075);c.restore()
    if face:
        for d in(-1,1):g.circ(x+d*r*.27,y,r*.1);g.fill(INK)
        g.c.move_to(x-r*.18,y+r*.28);g.c.curve_to(x-r*.1,y+r*(.28+face),x+r*.1,y+r*(.28+face),x+r*.18,y+r*.28);g.stroke(INK,r*.06)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c
    if b==0:
        tile(g,t);away=u>2.0;k=ramp(u,2.4,.9);stove(g,1200,t);pot(g,540,1200,560,360,240+110*k,'#fdfdfb',t)
        foam(g,540,800,560+90*k,90*k,t);spill(g,540,1200,560,360,ramp(u,2.8,1),t)
        eyes(g,540,560,(0,1) if not away else (-1.1,-.7),t)
        g.text('दूध पर नज़र...' if not away else 'नज़र हटी!',540,310,140 if not away else 170,'#ffffff' ,'#1d2540' if not away else '#c0261b',16,k=pop(u,0 if not away else 2.0,.3)+.001,rot=0 if not away else -.05)
    elif b==1:
        for x0,A,B,L,liq,mk in((0,'#8fd3f4','#2f7fb5','पानी','#4cb8ea',0),(540,'#ffe3b8','#e09a55','दूध','#fdfdfb',1)):
            c.save();c.rectangle(x0,0,540,H);c.clip();c.rectangle(x0,0,540,H);g.grad(A,B);c.fill();cx=x0+270
            for i in range(4):g.flame(cx-120+i*80,1292,90,t,i)
            k=ramp(u,.8,1.4)*mk;pot(g,cx,1200,360,330,220+(90*k),liq,t)
            for i in range(9):
                p=(t*.9+i/9)%1;g.circ(cx-140+280*rnd(i),1190-200*p,8+12*p);g.fill('#ffffff' if not mk else '#d7e2ee',.8)
            if mk:foam(g,cx,850,400,80*k,t);spill(g,cx,1200,360,330,ramp(u,1.6,1),t)
            g.tag(L,cx,650,80,k=pop(u,.2+.2*mk));c.restore()
        c.rectangle(534,0,12,H);g.fill('#ffffff')
        g.text('दोनों उबले, भागा कौन?',540,350,100,'#ffffff',INK,14,k=pop(u,.3),maxw=900)
    elif b==2:
        c.rectangle(0,0,W,H);g.grad('#bfe9ff','#d9f4ff',0,700);c.fill();c.rectangle(0,700,W,H);g.grad('#46b6ea','#0d5c92',700,H);c.fill()
        c.move_to(0,700);[c.line_to(i*54,700+12*sin(i*.9+t*5)) for i in range(21)];g.stroke('#ffffff',14)
        for i in range(5):
            p=((t*.42+i*.21)%1);x=200+170*i;y=1400-700*p;r=40+46*p
            if p<.93:bub(g,x,y,r)
        for i in range(5):
            p=((t*.42+i*.21)%1);x=200+170*i
            if p>.93 or p<.09:
                q=(p-.93)/.16 if p>.9 else (p+.07)/.16
                for j in range(9):an=pi+j*pi/8;g.c.move_to(x+70*cos(an),690+70*sin(an));g.c.line_to(x+(90+90*q)*cos(an),690+(90+90*q)*sin(an));g.stroke('#0d5c92',11,1-q)
        g.tag('पानी',160,250,70);g.text('फट्! भाप आज़ाद',560,430,120,'#0d5c92','#ffffff',14,k=pop(u,1.7),maxw=900)
    elif b==3:
        c.rectangle(0,0,W,H);g.grad('#fffaf0','#e9d8b8');c.fill()
        for i in range(26):
            x=(rnd(i)*1200+t*26*(1+rnd(i,2)))%1200-60;y=250+rnd(i,1)*1200;q=1-ramp(u,1.2,1.4)*.55*(rnd(i,3)>.4)
            c.save();c.translate(x,y);c.rotate(rnd(i,5)*6+t);c.move_to(-34,0);c.curve_to(-14,-26,10,26,34,0);g.stroke('#c98a2a',16,q);c.restore()
        g.glow(540,930,520,'#7cc7ee',.6);bub(g,540,930+10*sin(t*3),300,ramp(u,1.0,2.4),t,.16)
        g.text('प्रोटीन की परत',540,360,130,'#8a4b12','#ffffff',14,k=pop(u,1.4))
        if u>1.6:g.tag('भाप',540,1165,60,bg='#ffffff',k=pop(u,1.6))
    elif b==4:
        c.rectangle(0,0,W,H);g.grad('#23345e','#101a33');c.fill();c.rectangle(0,1330,W,H);g.fill('#fdfdfb')
        n=0
        for j in range(5):
            for i in range(5-(j%2)):
                a=.5+n*.13;n+=1;k=pop(u,a,.35);x=180+180*i+90*(j%2);y=1290-150*j
                if u>a:bub(g,x,y+(1-min(1,k))*200,92*min(1,k),1,t+i,.16 if (i+j)%3 else -.1)
        g.text('फटता नहीं!',540,300,130,'#ffffff','#c0261b',14,k=pop(u,.3))
        if u>2.8:g.text('= झाग',540,440,150,'#ffe14d',INK,14,k=pop(u,2.8))
    elif b in(5,6):
        tile(g,t,'#ffe7c2','#e59b5b');stove(g,1230,t,1.2)
        push=8*sin(t*10);lift=0 if b==5 else 150*ramp(u,.2,1.4);top=930-lift
        pot(g,540,1230,640,420,230,'#fdfdfb',t);foam(g,540,top,620,1000-top,t,2)
        for i in range(12):
            p=(t*.8+i/12)%1;g.circ(280+520*rnd(i),1215-190*p,10+10*p);g.fill('#cfe0ef')
        k=pop(u,.7) if b==5 else 1
        if k>.01:
            c.move_to(224,top-26);[c.line_to(224+632*i/16,top-34-26*sin(pi*i/16)*(1+.5*(b==6))+push*sin(i)) for i in range(17)];c.line_to(856,top+12);c.line_to(224,top+12);c.close_path();g.fs('#ffeeb5','#a86b1d',9)
        for i in range(5):g.arrow(310+i*115,1130,310+i*115,1040-16*sin(t*9+i),'#ff4b3e',15)
        if b==5:
            g.text('मलाई बनी ढक्कन',540,330,124,'#ffffff','#8a4b12',16,k=pop(u,.8));g.text('भाप फँस गई',540,500,96,'#ffe14d',INK,12,k=pop(u,2.6))
        else:
            spill(g,540,1230,640,420,ramp(u,1.4,1.2),t)
            if u>2.2:
                for s in(-1,1):
                    for i in range(6):p=(t*1.1+i/6)%1;g.puff(540+s*(370+40*rnd(i)),1290-p*260,22+34*p,.6*(1-p))
            g.text('धक्का!' if u<1.6 else 'गया दूध!',540,400,180,'#ffffff','#c0261b',18,k=pop(u,.2 if u<1.6 else 1.6),rot=-.05)
    elif b==7:
        tile(g,t,'#d5f3d8','#74b98a');stove(g,1200,t,.45,5,360);pot(g,540,1200,800,470,190,'#fdfdfb',t,.5);h=60+40*sin(t*2);foam(g,540,1010-h,780,h,t,4)
        g.arrow(130,680,950,680,'#1d6b3a',14);g.arrow(950,680,130,680,'#1d6b3a',14)
        g.text('बड़ा बर्तन',540,560,120,'#ffffff','#1d6b3a',14,k=pop(u,.3));g.tag('आँच धीमी',540,1330,64,bg='#8df0a6',k=pop(u,1.5))
        if u>2.9:g.text('दूध बच गया',540,350,140,'#ffe14d','#1d6b3a',16,k=pop(u,2.9))
    else:
        tile(g,t,'#ffd9d2','#e2705f');g.seetu(540,1090,2.1,t,'steam',v.talk(t))
        for i,x in enumerate((230,540,850)):
            k=pop(u,.6+.35*i);c.save();c.translate(x,640);c.scale(k,k);g.rr(-90,-90,180,180,26);g.fs('#ffffff',INK,8);g.circ(0,14,44);g.fill('#f4f1e8');g.c.move_to(0,-58);g.c.curve_to(-60,20,-46,60,0,60);g.c.curve_to(46,60,60,20,0,-58);g.fs('#fdfdfb','#7d8fa8',7);c.restore()
        g.text('कितनी बार गिरा?',540,380,140,'#ffffff','#8c1d12',16,k=pop(u,.2),maxw=950)
if __name__=='__main__':run('doodh',draw)
