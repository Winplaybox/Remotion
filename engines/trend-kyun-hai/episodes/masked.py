from tk import *
YEL='#ffd23f';GRN='#22c983';RED='#ff4157';SKY='#8fe6ff'
NUM='123456789012'  # not a possible Aadhaar number (real ones never start with 0 or 1)
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def face(g,x,y,k,col='#c98a5b',shirt='#4b7bec'):
    def f():
        c=g.c;c.save();g.rr(-75,-95,150,190,16);c.clip_preserve();g.fill('#e6f1ff');c.move_to(-90,110);c.curve_to(-80,20,80,20,90,110);c.close_path();g.fs(shirt,INK,6)
        g.ell(0,-18,42,50);g.fs(col,INK,6);c.new_path();c.arc(0,-30,44,pi,TAU);c.close_path();g.fill('#241820')
        for s in(-1,1):g.circ(s*16,-14,5);g.fill(INK)
        c.new_path();c.arc(0,4,13,.1*pi,.9*pi);g.stroke(INK,5);c.restore();g.rr(-75,-95,150,190,16);g.stroke(INK,8)
    at(g,x,y,k,f)
def qr(g,x,y,s,col=INK):
    """decoration only: a random pattern, it cannot be scanned"""
    n=13;m=s/n;g.rr(x-s/2-10,y-s/2-10,s+20,s+20,10);g.fs('#ffffff',INK,7)
    for i in range(n):
        for j in range(n):
            if (i<4 and j<4) or (i>8 and j<4) or (i<4 and j>8) or rnd(i*31+j,9)<.5:continue
            g.c.rectangle(x-s/2+i*m,y-s/2+j*m,m+.5,m+.5)
    g.fill(col)
    for a,b in((0,0),(9.5,0),(0,9.5)):
        X,Y=x-s/2+a*m,y-s/2+b*m;g.c.rectangle(X,Y,3.5*m,3.5*m);g.fill(col);g.c.rectangle(X+.7*m,Y+.7*m,2.1*m,2.1*m);g.fill('#ffffff');g.c.rectangle(X+1.2*m,Y+1.2*m,1.1*m,1.1*m);g.fill(col)
def idc(g,x,y,k,hid=0,rot=0,gray=0,sample=1,shine=None):
    """invented sample card 760x470, no emblem; hid=0..8 digits covered"""
    def f():
        g.rr(-368,-222,760,470,34);g.fill(INK,.25);g.rr(-380,-235,760,470,34);g.fs('#f1f1f1' if gray else '#fffdf3',INK,12)
        g.rr(-380,-235,760,92,34);g.fs('#b9b9c4' if gray else '#7c5cff',INK,10);g.text('आधार',-240,-186,66,'#ffffff')
        if sample:g.text('नमूना',270,-186,50,'#ffffff')
        face(g,-270,-20,.92,'#b5b5b5' if gray else '#c98a5b','#8a8a95' if gray else '#4b7bec')
        for i,w in enumerate((250,190,220)):g.rr(-160,-95+i*46,w,24,12);g.fill('#c6c9dc')
        qr(g,275,-15,160,'#555555' if gray else INK)
        for i in range(12):
            X=-318+i*50+(i//4)*40;h=i<hid
            if h:g.rr(X-23,118,46,76,10);g.fill(INK);g.text('X',X,160,58,YEL)
            else:g.text(NUM[i],X,160,82,'#555555' if gray else ('#d3122e' if shine is not None and i>=8 else INK))
    at(g,x,y,k,f,rot)
def mask(g,x,y,k,t,rot=0,col='#7c2be0'):
    c=g.c
    def f():
        for s in(-1,1):c.move_to(s*150,-10);c.curve_to(s*220,-40,s*240,20+12*sin(t*6),s*290,-10+18*sin(t*6+1));g.stroke(INK,24);c.move_to(s*150,-10);c.curve_to(s*220,-40,s*240,20+12*sin(t*6),s*290,-10+18*sin(t*6+1));g.stroke(col,10)
        c.new_path();c.move_to(0,-48);c.curve_to(60,-90,160,-80,176,-20);c.curve_to(176,70,60,90,0,34);c.curve_to(-60,90,-176,70,-176,-20);c.curve_to(-160,-80,-60,-90,0,-48);c.close_path();g.fs(col,INK,11)
        for s in(-1,1):g.ell(s*80,-4,44,30);g.fs('#ffffff',INK,8);g.circ(s*80+10*sin(t*2),-2,15);g.fill(INK)
    at(g,x,y,k,f,rot)
def paper(g,x,y,k,rot=0,hid=0,full=1):
    def f():
        g.rr(-122,-158,260,330,8);g.fill(INK,.22);g.rr(-130,-165,260,330,8);g.fs('#ffffff',INK,9)
        idc(g,0,-62,.29,hid,0,1,0)
        for i in range(3):g.rr(-95,40+i*36,190-50*(i==2),14,7);g.fill('#cfd3e3')
    at(g,x,y,k,f,rot)
def finger(g,x,y,k=1):
    c=g.c;c.save();c.translate(x,y);c.rotate(-.45);c.scale(k,k);g.rr(-32,-20,64,210,32);g.fs('#ffd0a3',INK,10);g.rr(-18,-9,36,42,15);g.fs('#fff0e0',INK,5);c.restore()
def place(g,x,y,k,s,col,kind):
    def f():
        g.c.rectangle(-130,-120,260,250);g.fs(col,INK,11);g.rr(-38,30,76,100,8);g.fs('#5a2a3a',INK,8)
        for a in(-1,1):g.rr(a*82-26,-20+0*a,52,52,6);g.fs('#fff3c4',INK,7)
        for i in range(5):g.poly([(-150+i*60,-125),(-90+i*60,-125),(-90+i*60,-85),(-150+i*60,-85)]);g.fs('#ffffff' if i%2 else RED,INK,7)
        g.rr(-120,-205,240,76,16);g.fs('#ffffff',INK,9);g.text(s,0,-161,56,INK)
    at(g,x,y,k,f)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        bg(g,t,'#3a0f6b','#ff6f91',mode=2);T=.76*d
        idc(g,540,930+8*sin(t*3),1.28,8,.03*sin(t*2),shine=1)
        if u<T:mask(g,540,1165 if 0 else 600,1.05,t,.05*sin(t*4))
        else:tick(g,540,620,92,pop(u,T,.3))
        z=(t*.7)%1;c.save();g.rr(54,629,972,602,44);c.clip();g.poly([(-200+1500*z,600),(-100+1500*z,600),(-340+1500*z,1260),(-440+1500*z,1260)]);g.fill('#ffffff',.35);c.restore()
        head(g,'सिर्फ़ 4 अंक?' if u<T else 'नकली नहीं!',u,-.6 if u<T else T,'#ffffff' if u<T else YEL,size=170)
    elif b==1:
        bg(g,t,'#0a3d62','#38c6d9',mode=0);bar(g,540,560,760,[('यूआईडीएआई',INK)],76);T=.48*d;z=ramp(u,T,.5)
        g.glow(540,1000,430,'#fff3a0',.7*z);idc(g,540,980,.95,8) if u>T else None
        for s in(-1,1):
            w=lerp(540,170,z);X=0 if s<0 else W-w;c.rectangle(X,690,w,640);g.fs('#c2185b',INK,12)
            for i in range(1,6):c.move_to(X+w*i/6,696);c.line_to(X+w*i/6+5*sin(t*3+i),1324);g.stroke('#8a0f3f',9)
        g.rr(-20,660,1120,52,20);g.fs(YEL,INK,11)
        if z<.1:trendu(g,540,1000,1.2,t,talk=tk)
        head(g,'ट्रेंड में है' if u<T else 'आधार का दूसरा रूप',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=150 if u<T else 124)
    elif b==2:
        bg(g,t,'#14532d','#8be04e',mode=1)
        for i in range(12):
            r,m=divmod(i,4);x=210+m*220;y=660+r*235;t0=(.38+.045*i)*d;f=ramp(u,t0,.22) if i<8 else 0;X=f>.5;sx=abs(cos(pi*f))
            hi=i>=8 and u>.78*d
            def tile():
                g.rr(-92,-98,184,196,30);g.fs(INK if X else (YEL if hi else '#ffffff'),INK,11);g.text('X' if X else NUM[i],0,12,150,YEL if X else INK)
            c.save();c.translate(x,y+(10*sin(t*9+i) if hi else 0));c.scale(max(sx,.04),1);tile();c.restore()
        head(g,'मास्क्ड आधार' if u<.38*d else '8 छुपे' if u<.78*d else '4 सामने',u,-.1 if u<.38*d else (.38*d if u<.78*d else .78*d),'#ffffff' if u<.78*d else YEL,size=150 if u<.38*d else 180)
    elif b==3:
        bg(g,t,'#7a3b00','#ffc04d',mode=0)
        PL=(('होटल',200,720,'#7d8ad6'),('दुकान',880,720,'#3bb78f'),('दफ़्तर',200,1180,'#e06c9f'),('क्लब',880,1180,'#5aa9e6'))
        for i,(s,x,y,co) in enumerate(PL):place(g,x,y,.98*pop(u,.1+.08*i),s,co,i)
        def copier():
            g.rr(-150,-60,300,250,20);g.fs('#dfe4f2',INK,12);g.rr(-165,-120,330,66,16);g.fs('#8b93b8',INK,11);g.rr(-110,20,220,26,8);g.fill(INK);g.rr(-165,-54,330,10+4*sin(t*20),4);g.fill('#aaff6e' if sin(t*9)>0 else '#e8ffd6');g.circ(100,100,18);g.fs(GRN,INK,6)
        for i,(s,x,y,co) in enumerate(PL):
            t0=(.45+.13*i)*d;z=ramp(u,t0,.55)
            if u>t0:paper(g,lerp(540,x,z),lerp(1000,y+40,z)-120*sin(pi*z),lerp(.5,.52,z),(z*TAU if z<1 else .1*(i-1.5)))
        at(g,540,960,1.0,copier);head(g,'छुपाना क्यों?' if u<.38*d else 'कॉपी कहाँ-कहाँ?',u,-.1 if u<.38*d else .38*d,'#ffffff' if u<.38*d else YEL,size=150 if u<.38*d else 138)
    elif b==4:
        T=.45*d;bg(g,t,'#1a1436','#5c3d9e',mode=1);c.rectangle(0,1270,W,H);g.fill('#2b1b12')
        for i in range(7):paper(g,300+(i*83)%470+20,1120-i*34,1.0,.5*(rnd(i,4)-.5))
        z=ramp(u,T,.7);px,py=lerp(560,700,z),lerp(890,700,z)
        paper(g,px,py,1.45,lerp(-.05,.1,z))
        def hand():
            c.move_to(900,-330);c.curve_to(500,-250,300,-120,120,-60);c.line_to(180,110);c.curve_to(400,60,700,-20,960,-60);c.close_path();g.fs('#0d0a1c','#5a4b8f',9)
            g.ell(100,20,100,84);g.fs('#0d0a1c','#5a4b8f',9)
            for i in range(4):g.rr(-70,-46+i*36,130,32,16);g.fs('#0d0a1c','#5a4b8f',6)
        at(g,lerp(1500,860,z),lerp(560,700,z),1,hand)
        for i in range(3):g.text('?',170+i*130,640-40*(i==1)+20*sin(t*3+i),150,YEL,INK,13,k=pop(u,.7*d+.12*i))
        head(g,'हर कॉपी, पूरा नंबर' if u<T else 'किसके हाथ लगी?',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=130 if u<T else 142)
    elif b==5:
        T1,T2=.62*d,.77*d;bg(g,t,'#0b2f6b' if u<T2 else '#0a5a3c','#4f9bff' if u<T2 else '#7df0b0',mode=2)
        if u<T2:
            paper(g,540,920,2.05,.03*sin(t*3));cross(g,540,930,150,pop(u,T1,.3))
            trendu(g,175,1210,.62,t,talk=tk) if u<T1 else None
        else:
            s=u-T2;qr(g,540,880,470);y=880+230*sin(t*4);g.glow(540,y,330,'#7dffb0',.5);c.move_to(260,y);c.line_to(820,y);g.stroke(GRN,16)
            for a in(-1,1):
                for e in(-1,1):g.poly([(540+a*310,880+e*220),(540+a*310,880+e*310),(540+a*220,880+e*310)],False);g.stroke(YEL,24)
            tick(g,800,1190,76,pop(s,.25))
        head(g,'UIDAI ने कहा...' if u<T1 else 'कॉपी नहीं!' if u<T2 else 'QR स्कैन करो!',u,-.1 if u<T1 else T1 if u<T2 else T2,'#ffffff' if u<T2 else YEL,size=150)
    elif b==6:
        T=.55*d;bg(g,t,'#5b2a86','#ffb0a0',mode=0);z=ramp(u,T,.45)
        idc(g,540,800,1.22,0,0,1,0)
        # marker covers the first eight digits
        x0=540+1.22*(-348);x1=540+1.22*(108);y=800+1.22*156
        if z>0:g.rr(x0,y-54,(x1-x0)*z,108,14);g.fill(INK)
        mx=lerp(x0,x1,z) if u>T else x0-10
        def pen():g.rr(-28,-250,56,200,14);g.fs(RED,INK,10);g.poly([(-28,-50),(28,-50),(12,0),(-12,0)]);g.fs(INK,INK,6);g.rr(-28,-250,56,40,10);g.fs('#ffffff',INK,8)
        if u<.8*d:at(g,mx,y+(18*sin(t*40) if 0<z<1 else -10),1.1,pen,.35)
        def drawer():g.rr(-440,-60,880,190,24);g.fs('#8b93b8',INK,13);g.rr(-400,-28,800,126,16);g.fs('#a9b1d4',INK,8);g.rr(-90,10,180,40,20);g.fs('#ffffff',INK,9)
        at(g,540,1220,1,drawer)
        if u>.8*d:tick(g,880,640,66,pop(u,.8*d))
        head(g,'रखनी ही पड़े तो...' if u<T else 'नंबर छुपा हो',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=140 if u<T else 160)
    elif b==7:
        T1,T2=.3*d,.78*d;bg(g,t,'#006d77','#9be8c8',mode=1);phone(g,540,940,640,820,'#f3f8ff')
        g.rr(262,640,556,84,42);g.fs('#ffffff',INK,7);g.text('myaadhaar.uidai.gov.in',540,688,46,'#0b6b3a',k=pop(u,T1*.8))
        g.rr(292,770,496,120,30);g.fs(YEL if u<.55*d else '#ffe9a0',INK,9);g.text('डाउनलोड आधार',540,838,64,INK)
        g.rr(292,930,496,140,30);g.fs('#ffffff',INK,9);g.rr(322,960,80,80,14);g.fs(GRN if u>T2 else '#ffffff',INK,9);g.text('मास्क्ड आधार?',596,1008,62,INK)
        if u>T2:k=pop(u,T2,.3);at(g,362,1000,k,lambda:(g.poly([(-24,2),(-5,22),(28,-22)],False),g.stroke('#ffffff',14)))
        z=ramp(u,.6*d,.14*d);finger(g,lerp(700,385,z)-90*ramp(u,T2+.1,.25),lerp(890,1030,z)+(0 if z<1 else 8*sin(t*8))+60*ramp(u,T2+.1,.25),1.05)
        if u>T2+.3:idc(g,600,1205,.42*pop(u,T2+.3),8)
        head(g,'सरकारी वेबसाइट' if u<.6*d else 'मास्क्ड चुनो!',u,-.1 if u<.6*d else .6*d,'#ffffff' if u<.6*d else YEL,size=140 if u<.6*d else 165)
    elif b==8:
        T=.5*d;bg(g,t,'#6b1020','#ff9a5c',mode=0)
        g.rr(95,560,890,720,36);g.fs('#fffdf3',INK,13);g.rr(95,560,890,130,36);g.fs('#3f6fe0',INK,11);g.text('फ़ॉर्म',540,632,84,'#ffffff')
        g.text('पूरा आधार नंबर',540,765,70,INK)
        for i in range(12):
            r,m=divmod(i,4);x=255+m*190;y=880+r*130;f=i>=8 or (u>T and u>T+.07*i+.25)
            bl=not f and sin(t*9)>0;g.rr(x-70,y-54,140,108,18);g.fs('#ffd3d3' if bl else '#ffffff',RED if not f else INK,9)
            if f:g.text(NUM[i],x,y+8,86,INK,k=1 if i>=8 else pop(u,T+.07*i+.25))
            else:g.text('?',x,y+8,80,RED)
        head(g,'हर जगह नहीं!' if u<T else 'यहाँ पूरे 12',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=155)
    else:
        bg(g,t,'#ff3d7f','#ffb84d',mode=2);z=(t*.45)%1
        trendu(g,300,920,1.15,t,talk=tk);mask(g,300,900,.62,t,.05*sin(t*2.6),'#4b2bd6')
        g.arrow(520,900,690,900,'#ffffff',26);phone(g,860,930,300,560,'#dff4ff')
        at(g,lerp(500,860,ramp(u,.3*d,.5)),920,pop(u,.3*d),lambda:(g.rr(-105,-70,210,140,18),g.fs('#ffffff',INK,9),g.poly([(-36,-38),(44,0),(-36,38)]),g.fs(RED,INK,8)))
        g.tag('पूरी कॉपी वाला दोस्त',540,1275,68,bg='#ffffff',k=pop(u,.5*d));head(g,'उसे भेजो!',u,-.1,size=185)
if __name__=='__main__':run('masked',draw)
