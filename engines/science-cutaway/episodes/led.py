from kit import *
INK='#14110f';AM='#ffb52e';CO='#4fd1ff'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def rays(g,x,y,r0,r1,n,col,t,a=.7,w=14):
    for i in range(n):
        an=i*TAU/n+t*.25;q=r1+18*sin(t*4+i);g.c.move_to(x+r0*cos(an),y+r0*sin(an));g.c.line_to(x+q*cos(an),y+q*sin(an));g.stroke(col,w,a)
def base(g,x,y,k=1):
    """screw cap hanging below a bulb neck at y"""
    for i in range(4):g.rr(x-62*k,y+i*30*k,124*k,34*k,13*k);g.fs('#b9c1cb',INK,7*k)
    g.poly([(x-44*k,y+122*k),(x+44*k,y+122*k),(x+20*k,y+152*k),(x-20*k,y+152*k)]);g.fs('#3a3f47',INK,7*k)
def glassp(g,x,y,k):
    c=g.c;c.move_to(x-60*k,y+260*k);c.curve_to(x-66*k,y+170*k,x-190*k,y+130*k,x-190*k,y-10*k);c.curve_to(x-190*k,y-260*k,x+190*k,y-260*k,x+190*k,y-10*k);c.curve_to(x+190*k,y+130*k,x+66*k,y+170*k,x+60*k,y+260*k);c.close_path()
def oldbulb(g,x,y,k,t,on=1,face=0):
    c=g.c
    if on:g.glow(x,y,430*k,AM,.55*on)
    glassp(g,x,y,k);c.set_source_rgba(*hx('#ffe9b0' if on else '#dfe7ea',.55 if on else .4));c.fill()
    c.move_to(x-26*k,y+255*k);c.line_to(x-80*k,y+10*k);c.move_to(x+26*k,y+255*k);c.line_to(x+80*k,y+10*k);g.stroke('#6b7078',9*k)
    c.move_to(x-80*k,y+10*k)
    for i in range(1,17):c.line_to(x-80*k+10*k*i,y+10*k-(26*k if i%2 else -6*k)*(1 if i<16 else 0))
    if on:c.save();g.glow(x,y,150*k,'#fff2a0',.8*on);c.restore();c.move_to(x-80*k,y+10*k);[c.line_to(x-80*k+10*k*i,y+10*k-(26*k if i%2 else -6*k)*(1 if i<16 else 0)) for i in range(1,17)]
    g.stroke('#ff7a1a' if on else '#4a4f57',11*k)
    glassp(g,x,y,k);g.stroke(INK,12*k);c.new_sub_path();c.arc(x,y-20*k,150*k,pi*1.08,pi*1.32);g.stroke('#ffffff',14*k,.8);base(g,x,y+258*k,k)
    if face:
        for d in(-1,1):g.circ(x+d*52*k,y+78*k,15*k);g.fill(INK)
        c.new_sub_path();c.arc(x,y+100*k,30*k,.1*pi,.9*pi);g.stroke(INK,9*k)
def ledbulb(g,x,y,k,t,on=1,cut=0,face=0):
    """dome up, heat-sink body, cap below; cut=1 lifts the dome so the chips show"""
    c=g.c
    if on:g.glow(x,y-20*k,430*k,'#e8f6ff',.6*on)
    if cut:
        g.rr(x-150*k,y+42*k,300*k,26*k,8*k);g.fs('#d8e2ea',INK,8*k)
        for i in range(5):g.rr(x-122*k+52*k*i,y+18*k,38*k,26*k,5*k);g.fs('#ffd23f',INK,6*k)
    yy=y-250*k*cut;c.new_sub_path();c.arc(x,yy+40*k,178*k,pi,TAU);c.close_path();c.set_source_rgba(*hx('#ffffff',1-.35*(cut>0)));c.fill_preserve();g.stroke(INK,12*k)
    g.poly([(x-178*k,y+66*k),(x+178*k,y+66*k),(x+70*k,y+258*k),(x-70*k,y+258*k)]);g.fs('#eceff3',INK,12*k)
    for d in(-2,-1,0,1,2):c.move_to(x+d*56*k,y+84*k);c.line_to(x+d*25*k,y+240*k);g.stroke('#aab4c0',8*k)
    base(g,x,y+258*k,k)
    if face:
        for d in(-1,1):g.circ(x+d*52*k,y-40*k,15*k);g.fill(INK)
        c.new_sub_path();c.arc(x,y-20*k,30*k,.1*pi,.9*pi);g.stroke(INK,9*k)
def wave(g,x,y,r,t,i=0,a=1,col='#ff5a2e'):
    for dx in(-.7,0,.7):g.c.move_to(x+dx*r,y+r);g.c.curve_to(x+dx*r+r*.55,y+r*.35,x+dx*r-r*.55,y-r*.35,x+dx*r+6*sin(t*6+i),y-r);g.stroke(col,max(5,r*.24),a)
def note(g,x,y,k,col='#7bc67e'):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-105,-52,210,104,12);g.fs(col,INK,8);g.circ(0,0,34);g.fill('#ffffff',.6);g.text('₹10',0,-2,52,INK);c.restore()
def photon(g,x,y,an,col,a=1,L=80):
    c=g.c;c.save();c.translate(x,y);c.rotate(an);c.move_to(-L,0)
    for j in range(1,25):c.line_to(-L+L*j/24*1.7,16*sin(j*.95))
    g.stroke(col,10,a);c.move_to(L*.7+26,0);c.line_to(L*.7-4,-20);c.line_to(L*.7-4,20);c.close_path();g.fill(col,a);c.restore()
def chip(g,t,u,cover=0):
    """white-LED package cut in half: cup, blue chip, optional yellow phosphor"""
    c=g.c;g.poly([(110,900),(970,900),(970,1300),(110,1300)]);g.fs('#e9edf2',INK,13)
    g.poly([(200,900),(880,900),(760,1210),(320,1210)]);g.fs('#20263a',INK,11)
    if cover>0:
        c.save();g.poly([(200,900),(880,900),(760,1210),(320,1210)]);c.clip();c.rectangle(190,1210-310*cover,700,320*cover);g.fill('#ffd23f',.92);c.restore()
        for i in range(26):
            yy=1190-270*rnd(i,3);xx=540+(230+100*(1190-yy)/300)*(2*rnd(i,2)-1)
            if yy>1210-310*cover+16:g.circ(xx,yy,9);g.fill('#d98f00',.8)
    g.rr(410,1130,260,76,8);g.fs('#2f7bff',INK,10);g.rr(410,1130,260,24,8);g.fill('#9fd0ff')
    for d in(-1,1):c.move_to(540+d*110,1130);c.curve_to(540+d*150,1050,540+d*250,1060,540+d*255,1195);g.stroke('#ffe9a8',6)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#4a2412','#1a0d08');on=1 if t>.12 else 0;oldbulb(g,540,850,1.12,t,on,1)
        if on:
            rays(g,540,850,270,350,14,AM,t,.55)
            for i in range(8):p=(t*.5+i/8)%1;d=-1 if i%2 else 1;wave(g,540+d*(300+130*rnd(i)),1200-460*p,42,t,i,sin(pi*p))
        g.text('बल्ब?' if u<1.2 else 'असल में हीटर!',540,370,190 if u<1.2 else 150,'#ffffff' if u<1.2 else AM,INK,20,k=pop(u,0 if u<1.2 else 1.2,.3) if u>.3 else 1)
    elif b==1:
        bg(g,'#fff0cf','#f3bf72');c.rectangle(0,1340,W,H);g.fill('#9c5a2e')
        for j in range(10):
            hot=j<9;k0=.12*j;k=ramp(u,.15+k0,.35);q=ramp(u,2+.13*j,.5) if hot else ramp(u,4,.5);x0=lerp(220,860,(j%5)/4) if 1 else 0;y0=700+(j//5)*150
            if hot:x1=190+(j%3)*130;y1=1270-(j//3)*120
            else:x1,y1=860,1270
            x=lerp(x0,x1,q);y=lerp(y0,y1,q);note(g,x,y,.0001+k*(.82 if q<.5 else .62),'#7bc67e' if q<.5 else ('#ff8a5c' if hot else '#fff27a'))
        if u>2:
            wave(g,150,900,50,t,0,ramp(u,2.6));wave(g,320,890,60,t,1,ramp(u,2.6));wave(g,490,900,50,t,2,ramp(u,2.6));g.tag('गर्मी: करीब 90',320,745,66,bg='#ff8a5c',k=pop(u,2.6))
            if u>4:g.glow(860,1190,230,'#fff27a',.9);note(g,860,1270,.62,'#fff27a');rays(g,860,1270,100,140,12,'#fff27a',t,.95,9);g.tag('रोशनी: 10',850,1060,62,bg='#fff27a',k=pop(u,4))
        g.text('₹100 की बिजली',540,370,150,'#ffffff','#7a3d12',19,k=pop(u,.1))
    elif b==2:
        bg(g,'#2a0f0a','#0d0504');h=ramp(u,.5,2.6);g.glow(540,930,640,'#ff7a1a',.55*h)
        co='#%02x%02x%02x'%(int(lerp(95,255,h)),int(lerp(95,225,h**1.6)),int(lerp(105,130,h**2)))
        c.set_line_join(1)
        pts=[(-40+1160*i/260,930+92*sin(i*.17)) for i in range(261)]
        for cc,w in((INK,74),(co,52)):c.move_to(*pts[0]);[c.line_to(*p) for p in pts[1:]];g.stroke(cc,w)
        for i in range(15):
            q=(t*.22*(1-.3*h)+i/15)%1;x,y=pts[int(q*259)];g.circ(x+5*h*sin(t*40+i),y+5*h*cos(t*37+i),15);g.fs(CO,INK,5)
        for i in range(8):p=(t*.6+i/8)%1;wave(g,100+125*i,790-150*p,34,t,i,h*sin(pi*p))
        g.tag('टंगस्टन का तार',540,1140,62,bg='#ffffff',k=pop(u,.8));g.text('%d°C'%(int(lerp(30,2500,h)/10)*10) if h<1 else 'करीब 2500°C',540,370,170,'#ffd23f','#7a1a08',19,k=pop(u,.3));g.tag('जलता बल्ब मत छूना',540,1290,62,bg='#ff8a5c',k=pop(u,3.6))
    elif b==3:
        bg(g,'#d9f3ff','#6fb7dd');k=ramp(u,.3,.9);ledbulb(g,540,930,1.0,t,.5,k)
        g.text('ना तार, ना आग' if u<2.9 else 'बस नन्ही चिप',540,370,150,'#ffffff','#14466b',19,k=pop(u,1.1 if u<2.9 else 2.9))
        if u>2.9:g.rr(400,935,280,56,14);g.stroke('#e3342b',11);g.tag('चिप',890,960,64,bg='#ffd23f',k=pop(u,2.9));g.arrow(815,960,705,960,'#e3342b',13)
    elif b==4:
        bg(g,'#0c1b3d','#050a18');c.rectangle(0,690,W,300);g.fill('#1d4f9c');c.rectangle(0,1010,W,310);g.fill('#6b2d5c');c.rectangle(0,985,W,30);g.fill('#0a0f1e')
        g.text('इलेक्ट्रॉन',165,735,54,'#ffffff',INK,8);g.text('खाली जगह',165,1285,54,'#ffffff',INK,8)
        for i in range(7):
            x=130+137*i;st=1.1+.42*i;per=3.0;q=((u-st)%per)/per if u>st else 0;f=ramp(q,.12,.2) if u>st else 0;gone=u>st and q>.86
            g.circ(x,1160,40);g.fs('#2a0f24','#ff9ad5',8)
            y=lerp(840,1160,f*f);g.circ(x,y,27 if not gone else 27*(1-(q-.86)/.14));g.fs(CO,INK,7);g.text('-',x,y-8,54,INK)
            if .3<q<.85:
                r=(q-.3)/.55;an=-pi/2+(.5-rnd(i,9))*.5;photon(g,x+30*cos(an),1110-480*r,an,'#fff27a',sin(pi*r),56);g.circ(x,1160,40+60*r);g.stroke('#fff27a',8,1-r)
        g.text('इलेक्ट्रॉन गिरा' if u<3.6 else 'रोशनी निकली!',540,370,150,'#ffffff' if u<3.6 else '#fff27a',INK,19,k=pop(u,1 if u<3.6 else 3.6))
    elif b in(5,6):
        cv=0 if b==5 else ramp(u,.5,1.2);wh=0 if b==5 else ramp(u,2.4,1);bg(g,'#101a3a','#060a18')
        g.glow(540,860,620,'#2f7bff',.65*(1-wh));g.glow(540,860,700,'#ffffff',.6*wh)
        chip(g,t,u,cv)
        for i in range(9):
            p=(t*.7+rnd(i,4))%1;an=-pi/2+(i-4)*.17;rr=lerp(90,560,p);x=540+rr*cos(an);y=1150+rr*sin(an);inside=y>905
            col='#6db2ff' if (b==5 or cv<.6 or inside) else ('#ffffff' if wh>.6 else ('#ffe14d' if i%2 else '#6db2ff'));photon(g,x,y,an,col,sin(pi*min(1,p*1.02)),50)
        if b==5:g.text('अरे, नीली?!' ,540,370,175,'#6db2ff',INK,20,k=pop(u,.6));g.tag('नीली चिप',540,1255,56,bg='#9fd0ff',k=pop(u,.9))
        else:
            if u<2.4:g.text('पीली परत',540,370,175,'#ffd23f',INK,20,k=pop(u,.5))
            else:
                g.circ(300,380,86);g.fs('#2f7bff','#ffffff',9);g.text('+',422,372,120,'#ffffff');g.circ(540,380,86);g.fs('#ffd23f','#ffffff',9);g.text('=',662,372,120,'#ffffff');k=pop(u,3.2);g.circ(782,380,92*k);g.fs('#ffffff','#ffffff',9)
            g.tag('पीली परत',540,1255,56,bg='#ffd23f',k=pop(u,1))
    elif b==7:
        c.rectangle(0,0,540,H);g.grad('#5a2c14','#2a130a');c.fill();c.rectangle(540,0,540,H);g.grad('#cdeefc','#5fa9d3');c.fill();c.rectangle(533,0,14,H);g.fill('#ffffff')
        oldbulb(g,270,760,.62,t,1);ledbulb(g,810,760,.62,t,1)
        for x,f,co in((270,1,'#ff7a1a'),(810,.25,'#2a9d5c')):
            g.rr(x-75,1060,150,270,22);g.fs('#ffffff',INK,10);hh=250*f*ramp(u,.8,1.2);g.rr(x-65,1320-hh,130,hh,14);g.fill(co);c.move_to(x+14,1130);c.line_to(x-24,1205);c.line_to(x+4,1205);c.line_to(x-14,1265);c.line_to(x+28,1185);c.line_to(x,1185);c.close_path();g.fs('#fff27a',INK,6)
        for x in(270,810):g.text('बिजली खर्च',x,1360,46,'#ffffff',INK,8)
        g.text('रोशनी बराबर' if u<1.9 else '75% कम बिजली',540,370,150,'#ffffff' if u<1.9 else '#fff27a',INK,20,k=pop(u,.1 if u<1.9 else 1.9))
    elif b==8:
        bg(g,'#e4e0f7','#9a8fd0');h=ramp(u,2.6,1.6);dead=u>4.4;ledbulb(g,540,830,1.12,t,0 if dead else .8*(1 if h<.5 or sin(t*40)>0 else .2))
        g.poly([(385,930),(695,930),(622,1105),(458,1105)]);g.fs('#1f7a4d',INK,10)
        for x,y,w,hh,co in((432,950,70,54,'#2b2f3a'),(530,955,60,95,'#3d6fd9'),(612,948,44,60,'#2b2f3a'),(478,1030,44,48,'#d9a441')):g.rr(x,y,w,hh,8);g.fs(co,INK,6)
        g.poly([(385,930),(695,930),(622,1105),(458,1105)]);g.fill('#ff3d12',.55*h);g.glow(540,1010,300,'#ff5a2e',.45*h)
        for i in range(6):p=(t*.6+i/6)%1;wave(g,(250,830)[i%2]+40*sin(i),1120-260*p,38,t,i,h*sin(pi*p))
        g.tag('चिप ठीक है',850,740,56,bg='#b9f0c5',k=pop(u,2));g.tag('सर्किट',215,1230,64,bg='#ff8a5c',k=pop(u,2.7));g.arrow(290,1180,425,1075,'#e3342b',14,ramp(u,2.7,.3))
        g.text('जल्दी ख़राब क्यों?' if u<2.9 else 'गर्मी से सर्किट गया',540,370,140 if u<2.9 else 128,'#ffffff','#3a2a7a',18,k=pop(u,.2 if u<2.9 else 2.9))
    else:
        n=int(u*1.8)%2;bg(g,'#ffcf6b' if n==0 else '#bfe9ff','#e8823a' if n==0 else '#4f9fd0');c.rectangle(0,1340,W,H);g.fill('#5b3a29');oldbulb(g,290,900,.82,t,n==0,1);ledbulb(g,720,900,.82,t,n==1,0,1);g.seetu(930,1240,.6,t,'ok',tk)
        g.text('तुम्हारे घर कौन सा?',540,370,128,'#ffffff',INK,18,k=pop(u,.05))
if __name__=='__main__':run('led',draw)
