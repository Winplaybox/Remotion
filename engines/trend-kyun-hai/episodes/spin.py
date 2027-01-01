from tk import *
def ball(g,x,y,r,a,col='#c8202f'):
    c=g.c;c.save();c.translate(x,y);g.circ(0,0,r);g.fs(col,INK,max(5,r*.06));c.save();g.circ(0,0,r*.96);c.clip();c.rotate(a)
    for o in(-.09,0,.09):c.move_to(-r*1.1,o*r);c.curve_to(-r*.4,o*r-r*.35,r*.4,o*r-r*.35,r*1.1,o*r);g.stroke('#ffe9d6',r*(.035 if o==0 else .02))
    for i in range(-6,7):
        x0=i*r*.15;y0=-r*.26*(1-(i/7)**2);c.move_to(x0,y0-r*.13);c.line_to(x0+r*.03,y0+r*.13);g.stroke('#ffe9d6',r*.03)
    c.restore();c.arc(0,0,r*.78,pi*1.1,pi*1.4);g.stroke('#ffffff',r*.09,.6);c.restore()
def stumps(g,x,y,h,k=1):
    for i in(-1,0,1):g.rr(x+i*h*.16-h*.035,y-h,h*.07,h,h*.03);g.fs('#ffe0a0',INK,6)
    for i in(0,1):g.rr(x-h*.17+i*h*.17,y-h-h*.045,h*.16,h*.05,6);g.fs('#ffe0a0',INK,5)
def field(g,t,dry=0):
    c=g.c;c.rectangle(0,0,W,H);g.grad('#6fd0ff','#e6f8ff',0,760);c.fill()
    for i in range(3):g.puff((180+i*380+t*14)%1300-100,250+60*(i%2)+330,44,.85)
    c.rectangle(0,740,W,H);g.grad('#4fb553','#2c7f3b',740,H);c.fill()
    g.poly([(430,740),(650,740),(960,1920),(120,1920)]);g.fs('#e2bd84' if dry else '#d9c48f',INK,8)
def soil(g,y,kind,t):
    c=g.c;c.rectangle(0,y,W,H-y);g.fill('#c08a4e' if kind=='dry' else '#8a6a3c')
    for i in range(70):g.circ(rnd(i)*W,y+40+rnd(i,1)*(H-y),6+12*rnd(i,2));g.fill('#7a4d22' if kind=='dry' else '#6b4f2a',.5)
    if kind=='grass':
        for i in range(120):
            x=i*9.2;h=34+22*rnd(i,4);c.move_to(x,y+6);c.curve_to(x,y-h*.5,x+6*sin(t*2+i),y-h*.8,x+8*sin(t*2+i),y-h);g.stroke('#3aa84a' if i%2 else '#57c463',8)
    else:
        for i in range(6):
            x=70+i*190;c.move_to(x,y);c.line_to(x+26,y+70);c.line_to(x-6,y+130);c.line_to(x+34,y+230);g.stroke('#4a2a10',13)
        for i in range(30):g.circ(rnd(i,8)*W,y-4-6*rnd(i,9),5+6*rnd(i,7));g.fill('#dba765')
def curve_(g,p,col,w=14,a=1):g.poly(p,False);g.stroke(col,w,a)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        field(g,t,1);k=cl(u/1.25);k2=cl((u-1.25)/.8)
        P=lambda q:(540,lerp(745,960,q));Q=lambda q:(540+330*q,960+290*q-70*sin(pi*q))
        if u<1.25:x,y=P(k);r=lerp(14,46,k)
        else:x,y=Q(k2);r=lerp(46,92,k2)
        g.ell(540,975,60,12);g.fill('#8a5a2a',.5);stumps(g,540,1360,270)
        curve_(g,[P(k*i/20) for i in range(21)],'#ffffff',10,.8)
        if k2>0:curve_(g,[Q(k2*i/20) for i in range(21)],'#ffe14d',20)
        if k2<1:ball(g,x,y,r,t*20)
        else:ball(g,x,y,r,t*3)
        head(g,'सीधी गेंद...' if u<1.25 else 'मुड़ कैसे गई?!',u,0 if u<1.25 else 1.25,'#ffffff' if u<1.25 else '#ffe14d',size=150)
    elif b==1:
        bg(g,t,'#0c2a6e','#1fa3e8');head(g,'IND vs SL ट्रेंड में',u,.2,'#ffe14d',size=120);n=int(50*ramp(u,.4,2))+1;p=[(110+i*17,1260-560*(i/50)**2.4-26*sin(i*.8)*(i/50)) for i in range(n)]
        if n>1:curve_(g,p,'#2be0a0',24)
        ball(g,p[-1][0],p[-1][1],58,t*8);trendu(g,330,840,1.05,t,talk=tk);g.tag('20 लाख+ सर्च',360,1120,62,k=pop(u,1.6))
        if u>3.6:g.tag('स्पिन का राज़',640,590,72,bg='#ffffff',k=pop(u,3.8),rot=-.04)
    elif b==2:
        bg(g,t,'#5a0f1e','#ff7a4d',mode=2);w=1.5 if u<1.6 else 14;ball(g,540,880,270,u*w)
        for i in range(3):a=t*(3 if u<1.6 else 9)+i*TAU/3;c.new_path();c.arc(540,880,345,a,a+1.2);g.stroke('#ffffff',20,.8);g.circ(540+345*cos(a+1.2),880+345*sin(a+1.2),20);g.fill('#ffffff')
        if u<3.6:head(g,'धीरे, पर लट्टू जैसी',u,.3,size=112)
        else:head(g,'30+ चक्कर / सेकंड',u,3.7,'#ffe14d',size=122)
    elif b==3:
        bg(g,t,'#0b5c78','#8fe3ef');x=540+150*ramp(u,2,2.5)
        for i in range(9):
            X=130+i*102
            for j in range(4):
                y=lerp(560,1330,(t*.55+j/4+rnd(i))%1);d=(X-x)/280;push=-120*math.exp(-d*d*2.2)*sm((y-880)/220)
                c.move_to(X+push,y);c.line_to(X+push*1.12,y+62);g.stroke('#ffffff',12,.75)
        ball(g,x,900,165,t*9);c.new_path();c.arc(x,900,215,-2.4,-.7);g.stroke(INK,14);g.arrow(x+215*cos(-.75),900+215*sin(-.75),x+215*cos(-.7)+14,900+215*sin(-.7)+22,INK,12)
        if u>1.2:g.arrow(x-190,1130,x-360,1190,'#ff3d7f',20);g.tag('हवा इधर',210,1270,58,k=pop(u,1.2))
        if u>2.6:g.arrow(x+195,900,min(1010,x+330),900,'#ffe14d',24);g.tag('गेंद उधर',850,1060,58,k=pop(u,2.6))
        head(g,'ड्रिफ़्ट' if u>5.4 else 'हवा में खिसकती है',u,5.4 if u>5.4 else .3,'#ffe14d' if u>5.4 else '#ffffff',size=180 if u>5.4 else 122)
    elif b==4:
        bg(g,t,'#ffcf6b','#fff0c9',line='#d98a2b',mode=1);soil(g,1150,'dry',t);T=1.9
        if u<T:k=cl(u/T);x,y=470,lerp(520,985,k*k)
        elif u<T+1.3:x,y=470+18*sin(t*40),990
        else:k=cl((u-T-1.3)/2.2);x,y=470+430*k,990-190*sin(pi*k*.8)
        ball(g,x,y,160,u*11 if u<T+1.3 else (T+1.3)*11+(u-T-1.3)*4)
        if T<u<T+1.6:
            for i in range(12):a=-pi*rnd(i,3);q=(u*2.2+rnd(i))%1;g.circ(x+200*q*cos(a)*1.4,1140+150*q*sin(a),13*(1-q)+3);g.fill('#a8713a')
        if u>T:g.tag('पकड़!',250,1260,76,bg='#ff3d7f',fg='#ffffff',k=pop(u,T+.1))
        if u>T+1.6:g.arrow(560,1240,900,1240,'#c8202f',26);g.tag('टर्न',760,1330,66,k=pop(u,T+1.8))
        head(g,'असली खेल ज़मीन पर',u,.3,'#c8202f','#ffffff',size=112)
    elif b in(5,6):
        dry=b==6;c.rectangle(0,0,W,H);g.grad('#58b85a','#2f8a44');c.fill()
        for i in range(10):c.rectangle(0,i*200,W,100);g.fill('#ffffff',.06)
        g.rr(250,500,580,830,18);g.fs('#dcb070' if dry else '#a9c178',INK,9);c.save();g.rr(255,505,570,820,16);c.clip()
        if dry:
            for i in range(26):
                a,q=270+540*rnd(i,40),520+790*rnd(i,41);c.move_to(a,q);c.line_to(a+34*rnd(i,1),q+36);c.line_to(a-16,q+72);c.line_to(a+20,q+104);g.stroke('#6b3f16',8,.85)
        else:
            for i in range(420):
                a,q=255+570*rnd(i,42),510+810*rnd(i,43);c.move_to(a,q);c.line_to(a+5*sin(t*2+i),q-24);g.stroke('#3f9a48' if i%2 else '#6fc06a',6)
        c.restore();stumps(g,540,1330,130);T=.95;P=lambda k:(540,lerp(540,960,k));E_=(330 if dry else 70);R=lambda k:(540+E_*k,960+300*k)
        k=cl(u/T);k2=cl((u-T)/.8);x,y=P(k) if u<T else R(k2);c.move_to(540,960);c.line_to(540,1200);g.stroke('#ffffff',7,.6)
        curve_(g,[P(0),P(k)],'#ffffff',14,.95)
        if k2>0:curve_(g,[R(0),R(k2)],'#ff3d7f' if dry else '#2f6bff',24)
        if u>T:g.circ(540,960,30+60*cl((u-T)/.5));g.stroke('#ffffff',9,1-cl((u-T)/.5))
        ball(g,x,y,56,t*12);head(g,'सूखी, टूटी पिच' if dry else 'घास वाली पिच',u,.05,'#ffffff',size=140)
        g.tag('ज़्यादा टर्न!' if dry else 'कम टर्न',300,900,76,bg='#ff3d7f' if dry else '#ffffff',fg='#ffffff' if dry else INK,k=pop(u,1.5))
    elif b==7:
        bg(g,t,'#7a3b0e','#f0a24a');head(g,'पुरानी पिच = ख़तरा',u,3.2,'#ffe14d',size=118)
        if u<3.2:head(g,'टेस्ट मैच',u,.05,size=160)
        for i in range(3):
            k=pop(u,.5+.9*i);x=205+i*335;c.save();c.translate(x,900);c.scale(k,k);g.rr(-145,-290,290,580,26);g.fs(['#c9cf8a','#dcb878','#c98f4f'][i],INK,10);g.text('दिन '+'135'[i],0,-225,76,INK)
            for j in range(i*5):
                a,bb=-110+220*rnd(j,20+i),-130+370*rnd(j,30+i);c.move_to(a,bb);c.line_to(a+24*rnd(j,1),bb+34);c.line_to(a-14,bb+70);g.stroke('#5a3010',9)
            c.restore();r=30+22*i;g.arrow(x-60,1270,x-60+60+i*50,1270-i*36,'#ff3d7f',14+5*i,a=1 if u>.5+.9*i else 0)
    else:
        bg(g,t,'#c8202f','#ff8a3d',mode=2);head(g,'सबसे घातक स्पिनर?',u,.1,'#ffe14d',size=124);trendu(g,320,940,1.3,t,talk=tk);j=120*abs(sin(t*3.4));ball(g,800,1050-j,130,t*7);g.ell(800,1220,120-j*.4,18);g.fill(INK,.3);g.tag('कमेंट में नाम लिखो',540,1300,60,bg='#ffffff',k=pop(u,.9))
if __name__=='__main__':run('spin',draw)
