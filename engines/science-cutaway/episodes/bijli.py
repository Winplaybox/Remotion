from kit import *
INK='#0d0b24';Y='#ffe14d';PL='#ff6b8a';MI='#6fd0ff'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def zig(x0,y0,x1,y1,n,amp,sd):
    P=[]
    for i in range(n+1):
        k=i/n;j=0 if i in(0,n) else amp*(2*rnd(i,sd)-1)
        P.append((lerp(x0,x1,k)+j,lerp(y0,y1,k)+(0 if i in(0,n) else (y1-y0)/n*.5*(rnd(i,sd+50)-.5))))
    return P
def cut(P,a,b):
    """the part of a zig between fractions a and b"""
    n=len(P)-1;a=cl(a)*n;b=cl(b)*n
    if b-a<.01:return []
    def at(f):i=min(int(f),n-1);return (lerp(P[i][0],P[i+1][0],f-i),lerp(P[i][1],P[i+1][1],f-i))
    return [at(a)]+[P[i] for i in range(n+1) if a<i<b]+[at(b)]
def bolt(g,P,k=1,a=1,cols=('#7a8cff','#c9d8ff','#ffffff')):
    if len(P)<2:return
    for w,co,al in((58,cols[0],.28),(30,cols[1],.65),(13,cols[2],1)):g.poly(P,False);g.stroke(co,w*k,al*a)
def cloud(g,x,y,k,col='#5b558f',st=INK):
    L=((-330,0,105),(-205,-85,135),(-40,-125,165),(140,-80,145),(290,-10,115))
    for q in(1,0):
        for dx,dy,r in L:g.circ(x+dx*k,y+dy*k,r*k+(12 if q else 0));g.fill(st if q else col)
        e=12*q;g.rr(x-430*k-e,y-20*k-e,860*k+2*e,125*k+2*e,62*k+e);g.fill(st if q else col)
    g.circ(x-60*k,y-150*k,70*k);g.fill('#ffffff',.1);g.circ(x-215*k,y-105*k,50*k);g.fill('#ffffff',.1)
def sign(g,x,y,r,plus):
    g.circ(x,y,r);g.fs(PL if plus else MI,INK,max(4,r*.17));c=g.c;c.move_to(x-r*.5,y);c.line_to(x+r*.5,y)
    if plus:c.move_to(x,y-r*.5);c.line_to(x,y+r*.5)
    g.stroke('#ffffff',r*.27)
def tree(g,x,y,k,col='#2f8f63'):
    c=g.c;c.move_to(x-26*k,y);c.line_to(x-17*k,y-190*k);c.line_to(x+17*k,y-190*k);c.line_to(x+26*k,y);c.close_path();g.fs('#7a4a2e',INK,10)
    L=((-95,-215,78),(0,-310,105),(95,-215,78),(0,-205,80))
    for q in(1,0):
        for dx,dy,r in L:g.circ(x+dx*k,y+dy*k,r*k+(11 if q else 0));g.fill(INK if q else col)
    g.circ(x-25*k,y-345*k,36*k);g.fill('#ffffff',.18)
def house(g,x,y,k,lit=1,col='#e58f5a'):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-190,-290,380,292,8);g.fs(col,INK,12);g.rr(-215,-322,430,46,10);g.fs('#f6c68a',INK,12)
    g.rr(-145,-225,150,125,10);g.fs(Y if lit else '#39336b',INK,10);g.rr(50,-205,105,205,8);g.fs('#8a4b3a',INK,10);g.circ(135,-100,8);g.fill(Y)
    c.restore()
def land(g,y=1260,col='#1c1740'):
    c=g.c;c.move_to(0,y);c.curve_to(300,y-50,700,y+40,W,y-15);c.line_to(W,H);c.line_to(0,H);c.close_path();g.fs(col,INK,12)
def rain(g,t,n=30,a=.3):
    for i in range(n):x=1180*rnd(i,1)-40;y=2050*((rnd(i,2)+t*1.9*(.7+.5*rnd(i,3)))%1)-100;g.c.move_to(x,y);g.c.line_to(x-16,y+70);g.stroke('#c4d0ff',5,a)
def cross(g,x,y,r,k,w=34):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    for ww,co in((w+22,INK),(w,'#ff2f4d')):c.move_to(-r,-r);c.line_to(r,r);c.move_to(r,-r);c.line_to(-r,r);g.stroke(co,ww)
    c.restore()
def tick(g,x,y,r,k):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.circ(0,0,r);g.fs('#27b36a',INK,10);c.move_to(-r*.45,0);c.line_to(-r*.1,r*.38);c.line_to(r*.5,-r*.38);g.stroke('#ffffff',r*.24);c.restore()
def flake(g,x,y,r,a):
    c=g.c;c.save();c.translate(x,y);c.rotate(a)
    for ww,co in((r*.42,INK),(r*.2,'#e8fbff')):
        for i in range(6):
            q=i*TAU/6;c.move_to(0,0);c.line_to(r*cos(q),r*sin(q))
            for s in(-1,1):c.move_to(r*.58*cos(q),r*.58*sin(q));c.line_to(r*.58*cos(q)+r*.34*cos(q+s*.9),r*.58*sin(q)+r*.34*sin(q+s*.9))
        g.stroke(co,ww)
    c.restore()
def lump(g,x,y,r,a):
    c=g.c;c.save();c.translate(x,y);c.rotate(a);c.new_path()
    for i in range(12):q=i*TAU/12;z=r*(1+.13*(rnd(i,9)-.5)*2);c.line_to(z*cos(q),z*sin(q))
    c.close_path();g.fs('#b9c6dd',INK,8);g.circ(-r*.3,-r*.3,r*.2);g.fill('#ffffff',.8);g.circ(r*.35,r*.2,r*.12);g.fill('#8796b5');c.restore()
MAIN=zig(520,800,560,1250,9,62,3);TOP=zig(540,700,420,1030,7,60,11)
BR=[(3,zig(0,0,-150,190,4,26,21)),(5,zig(0,0,165,150,4,26,31))]
def branches(g,P,k,a):
    for i,B in BR:bolt(g,[(P[i][0]+x,P[i][1]+y) for x,y in B],k,a)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b in(0,7):
        bg(g,'#241a63','#e0587a');c.rectangle(0,0,W,H);g.fill('#ffffff',.5*max(0,1-abs(u-.12)*6) if b==0 else 0)
        for i in range(18):g.circ(1080*rnd(i,4),620*rnd(i,5),3);g.fill('#ffffff',.5)
    if b==0:
        land(g);tree(g,900,1262,.72);house(g,180,1262,.72);B=1.72
        q=u if u<B else (u-B)%.95
        bolt(g,MAIN,.55,.45);branches(g,MAIN,.35,.35)
        if u<B:
            bolt(g,cut(MAIN,0,ramp(u,-.1,.3)),1);branches(g,MAIN,.5,ramp(u,.05,.15))
            g.arrow(790,870,790,870+240*ramp(u,.0,.4),'#ffffff',30)
            T(g,'ऊपर से नीचे?','#ffffff',pop(u,-.25,.2));cross(g,790,1000,95,pop(u,1.05,.2))
        else:
            z=q/.5;bolt(g,cut(MAIN,1-z,1-z+.75),1.35,1 if z<1.7 else max(0,1-(z-1.7)*4),('#ffb300','#fff0a0','#ffffff'))
            g.glow(560,1250,260,Y,.7*max(0,1-q*1.5));g.glow(520,820,330,Y,.6*cl(z-.6)*max(0,1.9-z))
            for i in range(3):e=((u-B)*1.5+i/3)%1;yy=1180-400*e;c.move_to(725,yy+50);c.line_to(790,yy-20);c.line_to(855,yy+50);g.stroke(INK,46,sin(pi*e));c.move_to(725,yy+50);c.line_to(790,yy-20);c.line_to(855,yy+50);g.stroke(Y,26,sin(pi*e))
            T(g,'नीचे से ऊपर!',Y,pop(u,B,.2),200)
        cloud(g,520,750,.95)
    elif b==1:
        # slow motion: the leader feels its way down in steps
        bg(g,'#10204f','#1f4a78');land(g,1290,'#0d1a3a');N=7;st=.34;n=cl((u-.55)/st,0,N);i=int(n);f=sm((n-i)/.45);P=zig(470,760,610,1215,N,70,41)
        pass
        cloud(g,540,705,.95,'#47548c')
        for j in range(6):sign(g,235+122*j,735+7*sin(t*3+j),32,0)
        if n>0:
            Q=cut(P,0,min(1,(i+f)/N));bolt(g,Q,.75,.9,('#3f7bff','#7fc4ff','#e6f6ff'))
            for j in range(1,min(i,N-1)+1):
                s=1 if j%2 else -1;L=zig(P[j][0],P[j][1],P[j][0]+s*(95+50*rnd(j,2)),P[j][1]+95,3,16,60+j);bolt(g,cut(L,0,ramp(n,j+.1,.8)),.42,.6,('#3f7bff','#7fc4ff','#e6f6ff'))
            if Q:g.glow(*Q[-1],120,'#9fdcff',.8);sign(g,Q[-1][0],Q[-1][1],30,0)
            for j in range(1,i+1):
                y=lerp(760,1215,j/N);k=pop(n,j,.5);c.move_to(880,y);c.line_to(880+70*k,y);g.stroke(Y,12)
            c.move_to(880,760);c.line_to(880,lerp(760,1215,min(1,(i+f)/N)));g.stroke(Y,12)
        g.rr(60,900,250,66,33);g.fs('#ff3d5a',INK,7);g.circ(100,933,13);g.fill('#ffffff',.4+.6*(sin(t*6)>0));g.text('SLOW',200,928,46)
        g.tag('1 कदम = करीब 50 मीटर',540,1310,52,k=pop(u,1.9))
        T(g,'चार्ज उतर रहा है','#ffffff',pop(u,0,.3))
    elif b==2:
        M=2.0;meet=(560,905);rise=u-M
        bg(g,'#3a1458','#a8325e');land(g,1290,'#1e0f33');house(g,215,1292,.8,1,'#c97a4f');tree(g,845,1292,.86,'#2a7a5a')
        # mast in the middle is the tallest thing
        g.poly([(540,1292),(553,1085),(567,1085),(580,1292)]);g.fs('#cfd6e6',INK,9);g.circ(560,1080,14);g.fs('#ff5f6f',INK,7)
        D=zig(470,540,*meet,7,55,71);U=zig(560,1068,*meet,4,24,81)
        for (x,y,h,sd) in((215,1030,90,91),(845,945,80,95)):
            k=ramp(u,.25,.6)*(1-ramp(u,M,.25));p=.85+.15*sin(t*15+x)
            if k>0:bolt(g,cut(zig(x,y,x+18,y-h,3,16,sd),0,k*p),.6,k,('#ff3f6f','#ff9fb4','#ffffff'));sign(g,x,y+4,26*k,1)
        if rise<0:
            bolt(g,cut(D,0,lerp(.45,.97,sm(u/M))),.7,.85,('#3f7bff','#7fc4ff','#e6f6ff'));e=cut(D,0,lerp(.45,.97,sm(u/M)))[-1];sign(g,e[0],e[1],30,0)
            k=ramp(u,.25,1.6);Q=cut(U,0,k*(.93+.07*sin(t*16)))
            if Q:bolt(g,Q,.85,1,('#ff3f6f','#ff9fb4','#ffffff'));sign(g,Q[-1][0],Q[-1][1],30,1)
            T(g,'ज़मीन भी लपकी!','#ffffff',pop(u,0,.3))
        else:
            A=U+D[::-1];bolt(g,A,.7,.5);z=rise/.55;bolt(g,cut(A,z-.9,z),1.7,1 if z<1.9 else .55,('#ffb300','#fff0a0','#ffffff'))
            if z>1.5:bolt(g,A,1+.15*sin(t*20),.9,('#ffb300','#fff0a0','#ffffff'))
            e=cut(A,0,min(1,z+.02))
            if e:g.glow(*e[-1],330,Y,.7)
            g.glow(*meet,420,'#ffffff',max(0,.95-rise*2.2));g.arrow(760,1010,760,1010-330*ramp(rise,.1,.5),Y,30)
            T(g,'चमक सीधी ऊपर!',Y,pop(rise,0,.2),195)
    elif b==3:
        # inside the cloud
        bg(g,'#6f86c9','#39407f')
        for i in range(9):g.circ(1080*rnd(i,1),500+850*rnd(i,2)+20*sin(t+i),170+80*rnd(i,3));g.fill('#ffffff',.08)
        H0=1.75;hit=ramp(u,H0,.3)
        for i in range(7):
            x=150+130*i;f=(t*.42+rnd(i,7))%1;ym=930+120*(rnd(i,8)-.5)
            yf=1290-720*f;yl=590+700*f;flake(g,x-26,yf,46,t*1.2+i);lump(g,x+34,yl,40+8*rnd(i,5),t*.8+i)
            if u>H0:
                sign(g,x-26+34,yf-34,20*hit,1);sign(g,x+34+34,yl+30,20*hit,0)
            d=abs(yf-yl)
            if d<85:
                z=1-d/85
                for j in range(8):q=j*TAU/8+i;c.move_to(x+4+50*cos(q),(yf+yl)/2+50*sin(q));c.line_to(x+4+(50+60*z)*cos(q),(yf+yl)/2+(50+60*z)*sin(q))
                g.stroke(Y,10,z)
        if u>2.9:
            k=ramp(u,2.9,.35)
            for i in range(8):sign(g,120+120*i,575-30*(1-k)+6*sin(t*4+i),42*k,1);sign(g,120+120*i,1290+30*(1-k)+6*sin(t*4+i),42*k,0)
        if u<H0:T(g,'बादल के अंदर...','#ffffff',pop(u,0,.3))
        elif u<2.9:T(g,'बर्फ से बर्फ टकराई!',Y,pop(u,H0,.25))
        else:T(g,'चार्ज बँट गया!',Y,pop(u,2.9,.25),195)
    elif b==4:
        G2=v.T[4][1]-v.S[4]-1.95
        if u<G2:
            bg(g,'#2a0f4a','#5c1a5e');k=pop(u,.1,.4);r=150;g.glow(280,1010,330,'#ff9a1f',.5)
            for i in range(12):q=i*TAU/12+t*.5;c.move_to(280+(r+22)*k*cos(q),1010+(r+22)*k*sin(q));c.line_to(280+(r+62)*k*cos(q),1010+(r+62)*k*sin(q));g.stroke('#ffb31a',20)
            g.circ(280,1010,r*k);g.fs('#ffc21a',INK,13);g.circ(230,990,15);g.fill(INK);g.circ(330,990,15);g.fill(INK);g.ell(280,1060,20+6*sin(t*5),24);g.fill(INK)
            g.tag('सतह: 5,500°C',280,1290,50,k=pop(u,.5));n=cl((u-1.3)/.28,0,5)
            for i in range(5):
                z=cl(n-i)
                if z>0:y=1180-132*i;g.rr(640,y-112*z,290,112*z,20);g.fs(('#ffb31a','#ff8a1f','#ff5f3a','#ff3d6a','#ffffff')[i],INK,10);z>.8 and g.text('x%d'%(i+1),785,y-64,76,INK if i in(0,4) else '#ffffff')
            bolt(g,[(x+r_,y) for (x,y),r_ in zip(zig(785,520,785,1200,8,80,101),[5*sin(t*40+i) for i in range(9)])],.5,.55) if n<1 else None
            g.tag('बिजली: 28,000°C',785,1290,50,bg='#ff3d5a',fg='#ffffff',k=pop(u,2.6))
            if u<.8:T(g,'अब झटका!','#ffffff',pop(u,0,.2),200)
            else:T(g,'सूरज की सतह से 5 गुना!',Y,pop(u,.8,.25))
        else:
            q=u-G2;sh=14*max(0,1-abs(q-1.05)*1.6);c.translate(sh*sin(t*70),sh*cos(t*63));bg(g,'#ff7a3d','#c22f5f')
            for i in range(6):
                f=(q*.95-i*.16);f=f if f>0 else None
                if f:
                    f=f%1.1;r=60+620*f;c.save();c.rectangle(0,480,W,860);c.clip();g.rr(540-r,920-420-r*.25,2*r,840+r*.5,r);g.stroke('#ffffff',30*(1-f)+5,max(0,.85*(1-f)));c.restore()
            P=[(x+6*sin(t*45+i),y) for i,(x,y) in enumerate(zig(540,500,540,1330,10,60,111))];bolt(g,P,1.5,1,('#ffb300','#fff0a0','#ffffff'))
            for s in(-1,1):
                for y in(720,920,1120):g.arrow(540+s*130,y,540+s*(130+220*ramp(q,.05,.4)+12*sin(t*12)),y,INK,26)
            if q<1:T(g,'हवा फैली...','#ffffff',pop(q,0,.2))
            else:T(g,'यही गरज है!','#ffffff',pop(q,1,.2)*(1+.03*sin(t*40)),215)
    elif b==5:
        bg(g,'#12336b','#3f7fa8');land(g,1230,'#173a3f');cloud(g,860,640,.5,'#56648f');st=.25;f=.72;n=(u-st)/f;k=int(cl(n,0,3))
        L=zig(860,690,870,1205,7,40,121);a=1 if u<.5 else max(.25,1-(u-.5)*1.5);bolt(g,L,.9,a,('#ffb300','#fff0a0','#ffffff'));g.glow(868,950,330,Y,max(0,.6-u))
        g.seetu(185,1115,.92,t,'shock' if n>3 else 'ok',tk*.3)
        x=lerp(820,300,cl(n/3))
        if 0<n:
            for i in range(4):
                xx=x+i*48
                if xx<840:c.new_sub_path();c.arc(xx+95,1085,120,pi*.78,pi*1.22);g.stroke('#ffffff',16-3*i,1-.22*i)
        for i in range(1,4):
            z=pop(n,i-.95,.4);xx=250+(i-1)*200;on=n>=i-.95
            g.circ(xx,800,80);g.fs(Y if on else '#25507f',INK,11);g.text(str(i),xx,792,120,INK if on else '#5d86b5',k=1+.25*(z*(1-cl((n-i+.6)/.6)) if on else 0))
        if u>2.35:
            k=ramp(u,2.35,.4);c.move_to(300,1290);c.line_to(300+560*k,1290);g.stroke(INK,26);c.move_to(300,1290);c.line_to(300+560*k,1290);g.stroke(Y,13)
            for xx in(300,860):c.move_to(xx,1262);c.line_to(xx,1318);g.stroke(Y,13,k)
            g.tag('करीब 1 km',580,1290,64,k=pop(u,2.6))
        if u<2.35:T(g,'गिनो: 1, 2, 3...','#ffffff',pop(u,0,.3))
        else:T(g,'3 सेकंड = 1 km',Y,pop(u,2.35,.25),190)
    elif b==6:
        S2=2.05;bg(g,'#1f1a4d','#54408f');rain(g,t);land(g,1290,'#15113a')
        if u<S2:
            e=ramp(u,0,.4);house(g,540,1290,lerp(1.2,1.95,e),1,'#f0955c');c.save();k=1.95*e+1.2*(1-e);c.rectangle(540-145*k,1290-225*k,150*k,125*k);c.clip();g.seetu(540-70*k,1290-145*k,.85,t,'ok',tk);c.restore()
            tick(g,905,720,92,pop(u,.9,.3));T(g,'पक्के घर में जाओ','#7dffb0',pop(u,0,.25))
        else:
            q=u-S2;tree(g,540,1290,1.75,'#2a7a5a');bolt(g,cut(zig(700,480,560,700,5,45,131),0,ramp(q,.1,.15)),1.4,1 if q<.9 else .5,('#ffb300','#fff0a0','#ffffff'));g.glow(560,720,420,Y,max(0,.9-abs(q-.3)*2) if q>.1 else 0)
            cross(g,540,960,210,pop(q,.55,.25),52);T(g,'पेड़: कभी नहीं!','#ff8a9c',pop(q,0,.2),200)
    else:
        land(g);tree(g,900,1262,.72);house(g,180,1262,.72);cloud(g,520,750,.95);z=(u%.95)/.5;bolt(g,MAIN,.5,.4);bolt(g,cut(MAIN,1-z,1-z+.75),1.2,1 if z<1.7 else max(0,1-(z-1.7)*4),('#ffb300','#fff0a0','#ffffff'))
        # chat card slides up, message flies off
        e=pop(u,.15,.4);y=1030+500*(1-e);g.rr(250,y-250,580,470,46);g.fs('#ffffff',INK,13);g.rr(290,y-205,500,290,26);g.fs('#54408f',INK,8);c.save();g.rr(290,y-205,500,290,26);c.clip();tree(g,450,y+92,.72,'#2a7a5a');bolt(g,zig(640,y-205,560,y+60,5,25,141),.7,1,('#ffb300','#fff0a0','#ffffff'));c.restore();cross(g,450,y-60,70,pop(u,.8,.25),24)
        p=.06*sin(t*9);g.rr(430,y+112,360,86,43);g.fs('#27b36a',INK,9);g.text('अभी भेजो',610,y+146,56,k=1+p)
        if u>1.5:
            f=sm(((u-1.5)%.8)/.7);x=lerp(700,1180,f);yy=lerp(y+100,480,f);c.save();c.translate(x,yy);c.rotate(-.5);g.poly([(-75,45),(85,0),(-75,-45),(-45,0)]);g.fs('#ffffff',INK,10);c.restore()
        T(g,'पेड़ वाला दोस्त?',Y,pop(u,0,.25),190)
if __name__=='__main__':run('bijli',draw)
