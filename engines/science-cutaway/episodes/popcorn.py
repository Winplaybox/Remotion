from kit import *
INK='#3a1a05'
def night(g,a='#d32f2f',b='#7a0f14'):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b);c.fill()
    for i in range(6):c.rectangle(i*180,0,90,H);g.fill('#ffffff',.07)
def kpath(c,s=1):
    c.move_to(0,-215*s);c.curve_to(70*s,-215*s,175*s,-60*s,175*s,60*s);c.curve_to(175*s,170*s,80*s,215*s,0,215*s);c.curve_to(-80*s,215*s,-175*s,170*s,-175*s,60*s);c.curve_to(-175*s,-60*s,-70*s,-215*s,0,-215*s);c.close_path()
def kernel(g,x,y,s,t,cut=0,heat=0,shake=0,face=0,crack=0,steam=0,water=1):
    c=g.c;c.save();c.translate(x+shake*9*sin(t*47),y+shake*7*sin(t*39));c.scale(s,s);c.rotate(shake*.05*sin(t*31))
    kpath(c);g.fs('#f7b21b' if not cut else '#c9760a',INK,10)
    if cut:
        kpath(c,.86);g.fill('#fff0c2');kpath(c,.86);g.fill('#ff8a3c',.45*heat);kpath(c,.86);c.save();c.clip()
        if water:
            for i in range(22):
                an=i*2.4;r=140*math.sqrt(i/22);q=1-steam
                if q>.05:g.circ(r*cos(an),r*1.1*sin(an)+20,13*q);g.fs('#43b4ef','#0f5a86',3)
        if steam:
            for i in range(34):
                px=(tri(rnd(i)*2+t*(1+steam*2.2)*(.5+rnd(i,2)))-.5)*300;py=(tri(rnd(i,1)*2+t*(1+steam*2.2)*(.5+rnd(i,3)))-.5)*380
                g.circ(px,py,13);g.fill('#ffffff',.95*steam);g.circ(px,py,13);g.stroke('#8fb8cf',3,.9*steam)
        c.restore()
    else:
        c.move_to(-90,-60);c.curve_to(-120,0,-115,70,-80,130);g.stroke('#ffe08a',18,.8)
    c.move_to(-34,196);c.curve_to(-20,232,20,232,34,196);g.stroke('#fff1cf',22)
    if crack:
        c.move_to(120,-110);c.line_to(84,-66);c.line_to(128,-40);c.line_to(92,8);g.stroke(INK,10)
    if face:
        for d in(-1,1):g.ell(d*56,-10,30,36);g.fs('#ffffff',INK,6);g.circ(d*56+5*sin(t*2),-4,14);g.fill(INK)
        if face==2:g.ell(0,72,20,26);g.fs('#7a1410',INK,6)
        else:c.move_to(-36,60);c.curve_to(-14,84,14,84,36,60);g.stroke(INK,9)
    c.restore()
def popped(g,x,y,s,rot=0,seed=0,face=0,t=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);L=[(-90,20,92),(80,30,96),(-40,-80,100),(60,-90,84),(0,80,86),(0,0,110)]
    for a,b_,r in L:g.circ(a+16*rnd(seed,1),b_,r+6);g.fill(INK)
    for a,b_,r in L:g.circ(a+16*rnd(seed,1),b_,r-3);g.fill('#fffaf0')
    for a,b_,r in L:g.c.new_sub_path();c.arc(a,b_,r*.55,.3,1.9);g.stroke('#f1d694',8)
    g.ell(10,58,46,24);g.fill('#d98a1c')
    if face:
        for d in(-1,1):g.circ(d*46,-20,15);g.fill(INK)
        c.move_to(-26,16);c.curve_to(-10,34,10,34,26,16);g.stroke(INK,8)
    c.restore()
def gauge(g,x,y,r,k,lab,t,s=1):
    if s<.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(s,s);g.circ(0,0,r);g.fs('#ffffff',INK,12)
    for i in range(24):
        a=pi*.8+i/23*pi*1.4;c.move_to(r*.84*cos(a),r*.84*sin(a));c.line_to(r*.66*cos(a),r*.66*sin(a));g.stroke('#2fae5a' if i<13 else '#ffb020' if i<19 else '#e3342b',12)
    a=pi*.8+cl(k)*pi*1.4+.03*sin(t*30)*k;c.move_to(0,0);c.line_to(r*.7*cos(a),r*.7*sin(a));g.stroke(INK,14);g.circ(0,0,20);g.fill(INK);c.restore();g.text(lab,x,y+r*.6,int(r*.4),INK,k=s)
def pan(g,y,t,n=8):
    for i in range(n):g.flame(200+i*97,y+150,105,t,i)
    g.rr(120,y,840,56,28);g.fs('#33383f',INK,10)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        night(g,'#ffb52e','#e2581c');kernel(g,330,960,1.45,t,face=1);c.save();g.seetu(800,1010,1.45,t,'steam',tk);c.restore()
        g.text('दाना या कुकर?',540,370,150,'#ffffff','#8c1410',16,k=.85+.15*pop(t,0,.3))
        if u>2:g.tag('मिनी प्रेशर कुकर',540,540,68,k=pop(u,2))
    elif b==1:
        night(g,'#23425c','#0e1c2b');kernel(g,540,930,1.9,t,1);g.text('अंदर पानी!',540,350,150,'#8fdcff',INK,16,k=pop(u,.3))
        if u>2:g.text('~14%',540,1000,190,'#ffffff','#0f5a86',18,k=pop(u,2))
    elif b==2:
        night(g,'#23425c','#0e1c2b');st=ramp(u,.2,1);kernel(g,540,930,1.9,t,1,.25,0,steam=st)
        c.save();c.translate(540,930);c.scale(1.9,1.9);kpath(c,.94);g.stroke('#ffe14d',14,.5+.5*sin(t*8));c.restore()
        for i in range(8):
            a=i*TAU/8+.3;q=22*abs(sin(t*6));g.arrow(540+(150+q)*cos(a),930+(190+q)*sin(a),540+(205+q)*cos(a),930+(250+q)*sin(a),'#ff4b3e',14)
        g.text('सख़्त छिलका',540,340,150,'#ffe14d',INK,16,k=pop(u,.4));g.tag('भाप बंद!',540,490,70,bg='#ffffff',k=pop(u,2.4))
    elif b==3:
        night(g);pan(g,1190,t);kernel(g,430,890,1.35,t,1,.3+.2*ramp(u,0,4),.25,steam=.3+.4*ramp(u,.5,3));g.thermo(870,1090,430,lerp(.2,.56,ramp(u,.1,1)),'100°C',k=pop(u,.3))
        g.text('भाप बनने लगी' if u<2.6 else '...पर चुप',540,360,135,'#ffffff',INK,16,k=pop(u,.3 if u<2.6 else 2.6))
    elif b==4:
        night(g,'#ff5722','#7a0f14');pan(g,1190,t,8);kernel(g,350,900,1.35,t,1,1,1,0,steam=1);g.thermo(620,1090,370,lerp(.56,.95,ramp(u,0,.8)),'180°C',k=1)
        gauge(g,860,900,170,lerp(.35,.97,ramp(u,1.2,1.6)),'10x',t,pop(u,1.0));g.text('180°C!',540,340,200,'#ffe14d',INK,20,k=pop(u,0,.3))
        g.text('दबाव करीब 10 गुना',540,520,92,'#ffffff',INK,13,k=pop(u,2.4))
    elif b==5:
        night(g,'#ffd23f','#ef7d1a');k=ramp(u,.08,1.3)
        for i in range(16):an=i*TAU/16;c.move_to(540+300*cos(an),930+300*sin(an));q=300+900*ramp(u,.05,.5);c.line_to(540+q*cos(an),930+q*sin(an));g.stroke('#ffffff',26,1-ramp(u,.3,.8))
        if u<.12:kernel(g,540,930,1.7,t,1,1,1,2,steam=1)
        else:
            popped(g,540,930,.5+1.45*k,.15*sin(t*2)*(1-k))
            for i in range(7):an=i*TAU/7+.3;q=200+700*ramp(u,.08,1.1);c.save();c.translate(540+q*cos(an),930+q*sin(an)*.9);c.rotate(an+u*6);c.move_to(-50,0);c.curve_to(-20,-40,20,-40,50,0);g.stroke(INK,40);c.move_to(-50,0);c.curve_to(-20,-40,20,-40,50,0);g.stroke('#c9760a',24);c.restore()
        g.text('पॉप!' if u<1.9 else 'स्टार्च का झाग',540,360,230 if u<1.9 else 140,'#ffffff','#c0261b',20,k=pop(u,.05 if u<1.9 else 1.9),rot=-.06 if u<1.9 else 0)
    elif b==6:
        night(g,'#3f8f6b','#164231');fl=ramp(u,1.2,1.2)
        kernel(g,250,930,1.05,t,1,0,0);g.arrow(440,930,560,930,'#ffffff',20,pop(u,.8));c.save();c.translate(800,930);c.scale(max(.05,abs(cos(pi*fl))),1);popped(g,0,0,1.05,0) if fl>.5 else kernel(g,0,0,1.05,t,1);c.restore()
        g.text('अंदर का बाहर!',540,370,150,'#ffe14d',INK,16,k=pop(u,.3))
        if u>2.2:g.tag('सफ़ेद स्टार्च',250,1230,58,bg='#fff0c2',k=pop(u,2.2));g.tag('वही, फूला हुआ',780,1230,58,bg='#fffaf0',k=pop(u,2.6))
    elif b==7:
        night(g,'#48607a','#1b2838');kernel(g,540,960,1.7,t,0,0,0,2 if u<1.4 else 1,crack=1 if u>1 else 0)
        if u>1.4:
            for i in range(12):p=(t*.9+i/12)%1;g.puff(760+p*260,840-p*280+20*sin(i),16+40*p,.75*(1-p))
        g.text('ये क्यों नहीं फूटा?' if u<1.8 else 'दरार से भाप भागी',540,370,122,'#ffffff',INK,16,k=pop(u,.1 if u<1.8 else 1.8),maxw=980)
    else:
        night(g);c.move_to(300,820);c.line_to(780,820);c.line_to(710,1330);c.line_to(370,1330);c.close_path();g.fs('#ffffff',INK,12)
        for i in range(4):x0=345+i*110;c.move_to(x0,826);c.line_to(x0+52,826);c.line_to(395+i*82+44,1324);c.line_to(395+i*82,1324);c.close_path();g.fill('#e3342b')
        for i in range(11):popped(g,330+42*i+10*sin(t*3+i),800-44*abs(sin(i*1.3)),.36,i,i)
        for i in range(8):p=(t*.8+i/8)%1;popped(g,540+(rnd(i)-.5)*760*p,760-520*sin(pi*p)*.62,.26,t*4+i,i)
        g.text('थिएटर या घर?',540,370,155,'#ffffff',INK,18,k=pop(u,.1))
if __name__=='__main__':run('popcorn',draw)
