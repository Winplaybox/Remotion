from tk import *
YEL='#ffd23f';GRN='#22c983';RED='#ff4157';SKY='#8fe6ff';WOOD='#f2c57c'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def stumps(g,x,y,k,zone=0,ghost=1):
    """front view, base at y; 3 stumps, each 30 wide, at -75,0,75; top -430"""
    def f():
        for s in(-75,0,75):g.rr(s-16,-430,32,430,10);g.fs(WOOD,INK,9);g.c.rectangle(s-6,-415,7,400);g.fill('#ffffff',.45)
        for s in(-38,38):g.rr(s-38,-450,76,22,10);g.fs('#ffe7b8',INK,7)
        if zone:g.c.save();g.c.set_dash([20,14]);g.rr(-93,-452,186,456,12);g.stroke('#17d4ff',9);g.c.restore();g.rr(-93,-452,186,456,12);g.fill('#17d4ff',.2*zone)
    at(g,x,y,k,f)
def ball(g,x,y,r,rot=0,a=1,dot=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);g.circ(0,0,r)
    if a<1:g.fill('#d3202f',a)
    else:g.fs('#d3202f',INK,max(4,r*.1))
    for s in(-1,1):c.new_path();c.arc(s*r*1.25,0,r*1.15,(pi if s>0 else 0)-.62,(pi if s>0 else 0)+.62);g.stroke('#ffffff',max(2,r*.07),a)
    c.restore()
    if dot:g.circ(x,y,r*.17);g.fs(YEL,INK,6)
def ump(g,x,y,k,t,out=1,talk=0):
    """invented cartoon umpire; out=1 finger up, 0 arms folded"""
    def f():
        c=g.c
        c.move_to(-120,250);c.curve_to(-130,40,-70,10,0,10);c.curve_to(70,10,130,40,120,250);c.close_path();g.fs('#f7f7ff',INK,11)
        g.poly([(-22,14),(22,14),(12,120),(0,140),(-12,120)]);g.fs('#26306b',INK,7)
        if out:
            c.move_to(95,90);c.curve_to(175,70,165,-40,160,-110);g.stroke(INK,62);c.move_to(95,90);c.curve_to(175,70,165,-40,160,-110);g.stroke('#f7f7ff',42)
            g.rr(130,-235,30,110,15);g.fs('#c98a5b',INK,8);g.circ(160,-122,34);g.fs('#c98a5b',INK,8)
        else:
            for s in(-1,1):c.move_to(s*112,90);c.line_to(-s*50,150);g.stroke(INK,58);c.move_to(s*112,90);c.line_to(-s*50,150);g.stroke('#f7f7ff',38);g.circ(-s*58,151,25);g.fs('#c98a5b',INK,7)
        g.ell(0,-60,66,76);g.fs('#c98a5b',INK,9);hd=0 if out else 7*sin(t*9)
        for s in(-1,1):g.circ(s*24+hd,-62,8);g.fill(INK)
        g.ell(hd,-24,16,5+12*talk);g.fill('#6b1a1a');g.ell(0,-108,118,24);g.fs('#ffffff',INK,9);c.move_to(-70,-112);c.curve_to(-64,-185,64,-185,70,-112);c.close_path();g.fs('#ffffff',INK,9);g.rr(-70,-128,140,20,6);g.fill('#26306b')
    at(g,x,y,k,f)
def ground(g,y,col='#d9b779'):g.c.rectangle(0,y,W,H-y);g.fs(col,INK,10)
def pad(g,x,y,k,a=1):
    def f():
        c=g.c
        if a<1:
            g.c.save();g.c.set_dash([22,16]);g.rr(-62,-330,124,330,50);g.stroke('#ffffff',9);g.c.restore();return
        g.rr(-62,-330,124,330,50);g.fs('#ffffff',INK,11)
        for i in range(3):g.c.move_to(-58,-270+i*85);g.c.line_to(58,-270+i*85);g.stroke('#b9c0da',8)
        g.rr(-70,-22,170,52,24);g.fs('#ffffff',INK,10);g.rr(-50,-560,104,240,40);g.fs('#3f6fe0',INK,11)
    at(g,x,y,k,f)
def side(g,x,y,k=1):
    def f():g.rr(-17,-340,34,340,9);g.fs(WOOD,INK,9);g.rr(-26,-358,52,20,8);g.fs('#ffe7b8',INK,6)
    at(g,x,y,k,f)
def dots(g,p0,p1,n,z,col,sag=0):
    for i in range(n):
        q=i/(n-1)
        if q<=z:g.circ(lerp(p0[0],p1[0],q),lerp(p0[1],p1[1],q)-sag*sin(pi*q),12);g.fs(col,INK,5)
def verdict(g,s,x,y,col,k,size=92):g.tag(s,x,y,size,bg=col,fg='#ffffff' if col!=YEL else INK,k=k)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0]
    if b==0:
        T=.74*d;c.rectangle(0,0,540,H);g.fill('#b3122b');c.rectangle(540,0,540,H);g.fill('#0a7a4b');c.move_to(540,0);c.line_to(540,H);g.stroke(INK,16)
        ground(g,1000,'#d9b779');c.move_to(540,1000);c.line_to(540,H);g.stroke(INK,16)
        for X,q,s,co in((270,.34,'आउट',RED),(810,.53,'नॉट आउट',GRN)):
            z=cl(.35+u/.5);stumps(g,X-25,1000,.92);ball(g,lerp(X+190,X+75,z),lerp(1250,760,z),44,t*9 if z<1 else .4)
            if z>=1:
                for i in range(8):a=i*TAU/8+.3;c.move_to(X+75+62*cos(a),760+62*sin(a));c.line_to(X+75+(82+8*sin(t*12))*cos(a),760+(82+8*sin(t*12))*sin(a));g.stroke(YEL,9)
            if u>q*d:verdict(g,s,X,1180,co,pop(u,q*d,.3),104 if s=='आउट' else 88)
        if u>T:
            for X in(270,810):tick(g,X,600 if 0 else 1320,44,pop(u,T,.3))
        head(g,'एक ही गेंद!' if u<T else 'दोनों सही?!',u,-.6 if u<T else T,'#ffffff' if u<T else YEL,size=185)
    elif b==1:
        T=.66*d;bg(g,t,'#0b1f5c','#3fa7ff',mode=2)
        if u<T:
            def bat(col):g.rr(-62,-120,124,470,36);g.fs(WOOD,INK,12);g.rr(-20,-300,40,190,16);g.fs(col,INK,10)
            at(g,540,890,1,lambda:bat('#ff8a1f'),.62);at(g,540,890,1,lambda:bat('#138a4a'),-.62);ball(g,540,700+18*sin(t*5),74,t)
            g.tag('भारत',215,620,76,bg='#ffb25c',k=pop(u,.1));g.tag('ऑस्ट्रेलिया',835,620,70,bg='#ffe14d',k=pop(u,.2));g.tag('21 जनवरी से टेस्ट',540,1290,76,bg='#ffffff',k=pop(u,.3))
            head(g,'फिर होगी बहस',u,-.1,size=155)
        else:ump(g,540,980,1.45,t,0,tk);head(g,"अंपायर्स कॉल",u,T,YEL,size=175)
    elif b==2:
        bg(g,t,'#0d5c3a','#9be86b',mode=1);ground(g,1180);T=.5*d;side(g,945,1180)
        gh=u>T;pad(g,700,1180,1,.3 if gh else 1);z=cl(u/(.3*d));B=(430,1150);P=(630,1000)
        if z<.65:q=z/.65;x,y=lerp(60,B[0],q),lerp(760,B[1],q*q)
        else:q=(z-.65)/.35;x,y=lerp(B[0],P[0],q),lerp(B[1],P[1],q)
        for i in range(7):
            q=i/6
            if z>=.65 or q<z/.65:g.circ(lerp(60,B[0],q),lerp(760,B[1],q*q),9);g.fill('#ffffff',.8)
        if z>=.65:dots(g,B,P,5,1,'#ffffff')
        if gh:
            w=ramp(u,T,.3*d);dots(g,P,(935,870),8,w,SKY,10);ball(g,lerp(P[0],935,w),lerp(P[1],870,w)-10*sin(pi*w),42,t*8)
            if w>=1:g.text('!',945,760,150,YEL,INK,12,k=pop(u,T+.3*d))
        else:ball(g,x,y,42,t*12)
        head(g,'LBW रिव्यू' if not gh else 'पैड न होता तो?',u,-.1 if not gh else T,'#ffffff' if not gh else YEL,size=170 if not gh else 145)
        g.tag('कंप्यूटर का रास्ता' if gh else 'पैड पर लगी',300,620,62,bg='#ffffff',k=pop(u,T+.2 if gh else .3*d))
    elif b==3:
        T=.66*d;bg(g,t,'#7a1230','#ff9f5a',mode=0);ground(g,1300);stumps(g,500,1300,1.6,zone=1)
        z=ramp(u,.05,.3*d);X,Y=lerp(960,620,z),lerp(1250,900,z);ball(g,X,Y,98,.4,dot=1)
        if z>=1:g.tag('बीच का हिस्सा अंदर',540,1215,64,bg=YEL,k=pop(u,.32*d))
        if u>T:verdict(g,'आउट!',830,650,RED,pop(u,T,.3),120)
        head(g,'आधे से ज़्यादा' if u<T else 'फ़ैसला पलटा!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=160)
    elif b==4:
        T=.5*d;bg(g,t,'#1a237e','#7e57c2',mode=1);ground(g,1300)
        s=ramp(u,T,.4);sx=lerp(430,300,s);k=lerp(1.6,1.25,s);stumps(g,sx,1300,k,zone=1)
        z=ramp(u,.05,.22*d);ex=sx+93*k+lerp(58,48,s);ball(g,lerp(1000,ex,z),lerp(1250,lerp(880,960,s),z),lerp(98,78,s),.4,dot=1)
        if u>.25*d and u<T:g.tag('बस किनारा!',770,1130,74,bg=YEL,k=pop(u,.25*d))
        if u>T:ump(g,lerp(1400,800,s),1020,1.3,t,1 if int(u*1.6)%2 else 0,tk)
        head(g,'बीच बाहर है' if u<T else 'अंपायर की चलेगी',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=165 if u<T else 145)
    elif b==5:
        A,B=.24*d,.6*d;bg(g,t,'#004d5a','#ffd180',mode=2)
        for y,q,o,co,s in((760,A,1,RED,'आउट'),(1130,B,0,GRN,'नॉट आउट')):
            kk=pop(u,q-.05*d,.35)
            def row(o=o,co=co,s=s):
                g.rr(-470,-165,940,330,44);g.fs('#ffffff',INK,13);ump(g,-315,5,.56,t,o);g.arrow(-165,0,-40,0,INK,20);verdict(g,s,225,0,co,pop(u,q+.13*d,.3),98)
            at(g,540,y,kk,row)
        head(g,'पहेली खुली!',u,-.1,YEL,size=175)
    elif b==6:
        A,T=.2*d,.66*d
        if u<T:
            bg(g,t,'#311b92','#4dd0e1',mode=0);ground(g,1180);side(g,945,1180);pad(g,540,1180,1);P=(465,985)
            dots(g,(60,1010),(250,1150),5,1,'#ffffff');dots(g,(250,1150),P,5,1,'#ffffff');ball(g,P[0],P[1],40,.4)
            if u>A:
                w=ramp(u,A,.18*d)
                for j in range(5):
                    e=985-j*46+6*sin(t*3+j);c.move_to(615,970);c.line_to(lerp(615,915,w),lerp(970,e-60,w));c.save();c.set_dash([22,16],-t*60);g.stroke(SKY,11,.95);c.restore()
                g.text('?',790,690,190,YEL,INK,14,k=pop(u,A+.2*d))
            g.tag('असली',230,870,70,bg='#ffffff',k=pop(u,.3));g.tag('अनुमान',800,1290,76,bg=SKY,k=pop(u,.42*d))
            head(g,'ऐसा क्यों?' if u<A else 'आगे सिर्फ़ अनुमान',u,-.1 if u<A else A,'#ffffff' if u<A else YEL,size=175 if u<A else 140)
        else:
            s=u-T;bg(g,t,'#b71c1c','#ffca28',mode=2);ump(g,540,930,1.35,t,1,tk);g.tag('साफ़ ग़लती पकड़ो',540,1310,72,bg='#ffffff',k=pop(s,.3));head(g,'DRS का काम',u,T,size=170)
    elif b==7:
        T=.58*d;bg(g,t,'#1b5e20','#aeea00',mode=1)
        for i in range(3):
            x=230+i*310;y=860
            if i==2:z=ramp(u,.2*d,.25*d)-ramp(u,T,.2*d);y+=330*z;x-=0
            def tok():
                g.circ(0,0,128);g.fs(YEL,INK,13);g.circ(0,0,96);g.stroke('#c98a10',8);c.new_path();c.arc(0,0,54,.3*pi,1.85*pi);g.stroke(INK,16);g.poly([(28,-42),(84,-46),(56,6)]);g.fill(INK)
            at(g,x,y+6*sin(t*3+i),1,tok)
        if u>T+.2*d:tick(g,960,735,52,pop(u,T+.2*d))
        g.tag('टीम के रिव्यू',540,640,72,bg='#ffffff',k=pop(u,.05));
        if u>T+.2*d:g.tag('बच गया!',540,1180,100,bg=GRN,k=pop(u,T+.2*d))
        head(g,'एक राहत' if u<T else 'रिव्यू वापस!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=175)
    else:
        bg(g,t,'#ad1457','#40c4ff',mode=2);trendu(g,540,790,1.15,t,talk=tk)
        def hat():g.ell(0,0,150,26);g.fs('#ffffff',INK,10);c.move_to(-88,-4);c.curve_to(-80,-96,80,-96,88,-4);c.close_path();g.fs('#ffffff',INK,10);g.rr(-88,-22,176,22,6);g.fill('#26306b')
        at(g,540,655,1.05,hat,.05*sin(t*2.6))
        for x,s,q,co in((285,'छुए = आउट',.25,RED),(795,'अंपायर्स कॉल',.68,'#26306b')):
            kk=pop(u,q*d)
            def btn(s=s,co=co):g.rr(-225,-110,450,220,50);g.fs(co,INK,13);g.text(s,0,10,76,'#ffffff')
            at(g,x,1180,kk*(1+.03*sin(t*6)),btn)
        head(g,'तुम बताओ!',u,-.1,size=180)
if __name__=='__main__':run('umpirecall',draw)
