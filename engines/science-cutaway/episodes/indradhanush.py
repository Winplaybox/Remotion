from kit import *
INK='#1d2440';GO='#ffd94a';RC=('#ff3b4e','#ff8f2e','#ffe14d','#3fc96b','#2fa8ff','#5a55e8','#a24df0')
def bg(g,a,b,y1=H):g.c.rectangle(0,0,W,H);g.grad(a,b,0,y1);g.c.fill()
def T(g,s,col,k=1,mx=185,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def bow(g,x,y,R,w,f=1,a=1,a0=pi,a1=TAU,sec=0):
    """rainbow with red outside; f = how much of it is drawn; sec=1 reverses the colours (second bow)"""
    if f<=0 or a<=0:return
    s=w/7;cs=RC[::-1] if sec else RC
    for i,co in enumerate(cs):
        c=g.c;c.new_sub_path();c.arc(x,y,max(1,R-s*(i+.5)),a0,a0+(a1-a0)*cl(f*1.2-.03*i));c.set_line_cap(0);c.set_line_width(s+1.5);c.set_source_rgba(*hx(co,a));c.stroke()
def drop(g,x,y,r,col='#8fdcff',sh=1):
    g.circ(x,y,r);g.fs(col,INK,max(4,r*.07))
    if sh:g.ell(x-r*.38,y-r*.42,r*.15,r*.22);g.fill('#ffffff',.9)
def sun(g,x,y,r,t,a=1):
    g.glow(x,y,r*2.6,'#fff2a8',.7*a)
    for i in range(12):q=i*TAU/12+t*.6;g.c.move_to(x+r*1.25*cos(q),y+r*1.25*sin(q));g.c.line_to(x+r*1.55*cos(q),y+r*1.55*sin(q))
    g.stroke(GO,r*.16,a);g.circ(x,y,r);g.fs(GO,INK,10)
def kid(g,x,y,k,coat,hair,t,pt=0,girl=0,look=0):
    """a child seen from behind, in a raincoat; feet at y. pt = pointing arm 0..1"""
    c=g.c;c.save();c.translate(x,y+4*sin(t*5+x));c.scale(k,k)
    for s in(-1,1):g.rr(s*34-24,-70,48,72,16);g.fs('#2f6f8f',INK,9)
    c.move_to(-62,-250);c.curve_to(-85,-180,-105,-110,-112,-55);c.line_to(112,-55);c.curve_to(105,-110,85,-180,62,-250);c.close_path();g.fs(coat,INK,11)
    c.move_to(0,-245);c.line_to(0,-62);g.stroke(INK,5,.35)
    for s in(-1,1):
        an=lerp(1.25,-.95+.06*sin(t*7),pt) if s==1 else 1.25;x1,y1=s*(70+115*cos(an)),-215+115*sin(an)
        c.move_to(s*70,-215);c.line_to(x1,y1);g.stroke(INK,54);c.move_to(s*70,-215);c.line_to(x1,y1);g.stroke(coat,34);g.circ(x1+s*14*cos(an),y1+14*sin(an),19);g.fs('#d99a6c',INK,7)
    for s in(-1,1):g.circ(s*72+look*10,-320,19);g.fs('#d99a6c',INK,8)
    g.circ(0,-325,78);g.fs(hair,INK,11)
    if girl:
        for s in(-1,1):c.move_to(s*60,-320);c.curve_to(s*120,-290,s*112,-220,s*100,-190);g.stroke(INK,44);c.move_to(s*60,-320);c.curve_to(s*120,-290,s*112,-220,s*100,-190);g.stroke(hair,26);g.circ(s*74,-300,15);g.fs('#ff5f8a',INK,6)
    else:c.move_to(-12,-395);c.curve_to(-4,-430,26,-428,34,-412);g.stroke(INK,13)
    c.restore()
def field(g,y,a='#6fc36a',b='#2f7f57'):
    c=g.c;c.move_to(0,y);c.curve_to(300,y-45,760,y+35,W,y-20);c.line_to(W,H);c.line_to(0,H);c.close_path();c.save();c.clip_preserve();g.grad(a,b,y,H);c.paint();c.restore();c.move_to(0,y);c.curve_to(300,y-45,760,y+35,W,y-20);g.stroke(INK,12)
    for i in range(22):
        x=1080*rnd(i,61);yy=y+70+(H-y-90)*rnd(i,62)
        for s in(-1,0,1):c.move_to(x+s*9,yy);c.line_to(x+s*17,yy-26)
        g.stroke('#1f6a48',6,.5)
def rain(g,t,n=40,a=.5,top=0,bot=1200,x0=0,x1=W):
    for i in range(n):
        x=lerp(x0,x1,rnd(i,1));y=top+(bot-top+80)*((rnd(i,2)+t*1.2*(.7+.5*rnd(i,3)))%1)-60;g.c.move_to(x,y);g.c.line_to(x-5,y+44)
    g.stroke('#ffffff',5,a)
def shade(g,x,y,k):g.ell(x,y,130*k,24*k);g.fill('#123f38',.45)
def trace(n,b=.86):
    """a ray that enters a unit drop at height b: points entry, back, exit (y up) and the exit direction"""
    i=math.asin(b);r=math.asin(b/n);p=pi-i;P=[(cos(p),sin(p))];st=pi-2*r
    for q in(1,2):P.append((cos(p-q*st),sin(p-q*st)))
    d=-pi+(4*r-2*i)  # leaves towards the sun side, 4r-2i below the horizontal
    return P,(cos(d),sin(d))
def ray(g,P,f,col,w=10,a=1):
    """draw a polyline up to fraction f of its length"""
    L=[math.dist(P[i],P[i+1]) for i in range(len(P)-1)];d=cl(f)*sum(L);Q=[P[0]]
    for i,l in enumerate(L):
        if d>=l:Q.append(P[i+1]);d-=l
        else:
            if l:Q.append((lerp(P[i][0],P[i+1][0],d/l),lerp(P[i][1],P[i+1][1],d/l)))
            break
    if len(Q)>1:g.poly(Q,False);g.stroke(col,w,a)
    return Q[-1]
def plane(g,x,y,k):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.poly([(-20,10),(-90,120),(-40,120),(60,10)]);g.fs('#b9cbe6',INK,10)
    c.move_to(-210,-20);c.line_to(-245,-105);c.line_to(-195,-105);c.line_to(-130,-38);c.line_to(130,-38);c.curve_to(190,-38,225,-8,225,8);c.curve_to(200,36,150,38,110,38);c.line_to(-140,38);c.curve_to(-180,34,-205,8,-210,-20);c.close_path();g.fs('#ffffff',INK,11)
    for i in range(6):g.rr(-110+42*i,-18,22,24,8);g.fill('#2fa8ff')
    c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        B=1.2;bg(g,'#3f8fd6','#d7f2e6',1300);rain(g,t,30,.4);z=1+.035*u;c.translate(540,1000);c.scale(z,z);c.translate(-540,-1000)
        bow(g,540,1215,500,150,ramp(u,-.35,.75));field(g,1200);shade(g,540,1315,1);kid(g,540,1310,1.25,'#ffc21a','#3a2418',t,ramp(u,.1,.4))
        if u>B:
            for i in range(14):q=i*TAU/14+t*.8;r=560+20*sin(t*8);c.move_to(540+r*cos(q),1215+r*sin(q)) if sin(q)<0 else None;sin(q)<0 and c.line_to(540+(r+55)*cos(q),1215+(r+55)*sin(q))
            g.stroke(GO,15,ramp(u,B,.2))
        c.identity_matrix()
        if u<B:T(g,'तुम्हारा इंद्रधनुष','#ffffff',pop(u,-.3,.2))
        else:T(g,'सिर्फ़ तुम्हारा है!',GO,pop(u,B,.2),205)
    elif b==1:
        B=1.55;bg(g,'#2f76bd','#c4ecec',1300);e=ramp(u,0,.5);d=215*e
        on=int(u/.45)%2 if u<B else 2
        for s,i in((-1,0),(1,1)):bow(g,540+s*d,1215,470,110,1,(.95 if on in(i,2) else .28) if u>.3 else .9)
        if u>B:
            # the two children get their light from different drops
            for s,co in((-1,GO),(1,'#ff7ab0')):
                for j in range(5):
                    q=-pi/2+(j-2)*.42;x=540+s*d+415*cos(q);y=1215+415*sin(q);k=pop(u,B+.07*j,.25);hx0,hy0=540+s*d,930
                    c.set_dash([22,16],-t*90);c.move_to(x,y);c.line_to(lerp(x,hx0,.82*k),lerp(y,hy0,.82*k));g.stroke(co,8,.9);c.set_dash([]);drop(g,x,y,30*k,co)
        field(g,1200)
        for s,co,hr,gl in((-1,'#ffc21a','#3a2418',0),(1,'#ff6f9f','#201a2e',1)):shade(g,540+s*d,1315,.95);kid(g,540+s*d,1310,1.12,co,hr,t,ramp(u,.3,.3)*(1 if s>0 or u>.3 else 0),gl)
        if u<B:g.tag('तुम',540-d,1365-45,52,k=pop(u,.25));g.tag('दोस्त',540+d,1365-45,52,bg='#ff7ab0',k=pop(u,.45));T(g,'दो लोग, दो इंद्रधनुष','#ffffff',pop(u,0,.25))
        else:T(g,'बूंदें ही अलग!',GO,pop(u,B,.22),205)
    elif b==2:
        # cut-away drop: real refraction angles, colour spread exaggerated
        bg(g,'#16306b','#3f78b8');cx,cy,R=600,850,300
        for i in range(14):q=(t*.12+rnd(i,2))%1;g.circ(1080*rnd(i,1),500+900*q,10+14*rnd(i,3));g.fill('#9fd6ff',.16)
        g.glow(cx,cy,430,'#bfeaff',.35);g.circ(cx,cy,R);g.fs('#4fb4ea',INK,15);g.circ(cx,cy,R-26);g.stroke('#ffffff',8,.25);g.ell(cx-95,cy-190,60,30);g.fill('#ffffff',.5)
        f1=ramp(u,0,.45);f2=ramp(u,.7,.5);f3=ramp(u,1.3,.55);f4=ramp(u,2.0,.7);N=[1.305+.013*i for i in range(7)]
        pt=lambda p:(cx+R*p[0],cy-R*p[1])
        for i,n in enumerate(N):
            P,dr=trace(n);A,Bk,E=map(pt,P);col=RC[i]
            if f2>0:ray(g,[A,Bk],f2,col,9)
            if f3>0:ray(g,[Bk,E],f3,col,9)
            if f4>0:ray(g,[E,(E[0]+385*dr[0],E[1]-385*dr[1])],f4,col,13)
        A=pt(trace(1.33)[0][0]);e=ray(g,[(-40,A[1]),A],f1,'#ffffff',26);g.glow(*e,90,'#ffffff',.9 if f1<1 else .5)
        M=pt(trace(1.33)[0][1])
        for k,(x,y),s,tx,ty,c0 in((.55,A,'1. मुड़ी',165,690,'#ffffff'),(1.3,M,'2. टकराई',890,620,'#ffffff'),(2.15,(0,0),'3. रंग निकले',800,1260,GO)):g.tag(s,tx,ty,56,bg=c0,k=pop(u,k,.25))
        if 1.15<u<1.75:
            for j in range(8):q=j*TAU/8;c.move_to(M[0]+35*cos(q),M[1]+35*sin(q));c.line_to(M[0]+80*cos(q),M[1]+80*sin(q))
            g.stroke(GO,11,1-abs(u-1.45)/.3)
        if u<2.1:T(g,'बूंद के अंदर...','#ffffff',pop(u,0,.25))
        else:T(g,'7 रंग बाहर!',GO,pop(u,2.1,.22),205)
    elif b==3:
        # side view: the higher drop sends red, the lower one violet
        bg(g,'#2b6fb0','#bfe6ee',1300);field(g,1240);rain(g,t,16,.35,480,1180,650,1060);ex,ey=268,1003
        D=[(880,580,0),(880,790,3),(880,985,6)]
        for i in range(3):yy=560+200*i;q=(t*.9+i*.3)%1;c.move_to(-60,yy);c.line_to(820,yy);g.stroke('#fff6c8',7,.35);c.move_to(820*q-60,yy);c.line_to(820*q+40,yy);g.stroke('#ffffff',10,.9)
        for j,(x,y,ci) in enumerate(D):
            # fan of colours leaves each drop, only one of them meets the eye
            k=ramp(u,.15+.12*j,.4);an=math.atan2(ey-y,ex-x);l=math.dist((x,y),(ex+55,ey))
            for i in range(7):
                if i!=ci:q=an+(i-ci)*.085;c.move_to(x,y);c.line_to(x+250*k*cos(q),y+250*k*sin(q));g.stroke(RC[i],8,.55)
            on={0:u>2.05,3:u>1.2,6:u>3.2}[ci];r=ramp(u,{0:.7,3:.9,6:1.1}[ci],.5);P=(x+(l-25)*r*cos(an),y+(l-25)*r*sin(an));c.move_to(x,y);c.line_to(*P);g.stroke(INK,30 if on else 20,.9);c.move_to(x,y);c.line_to(*P);g.stroke(RC[ci],19 if on else 11)
            hot=(ci==0 and 2.05<u<3.2) or (ci==6 and u>3.2);drop(g,x,y,(62+(10*sin(t*12) if hot else 0))*pop(u,0,.25),'#a9e4ff')
        # the viewer in profile
        g.rr(90,1120,190,150,60);g.fs('#ffc21a',INK,12);g.circ(185,1010,112);g.fs('#d99a6c',INK,12);c.move_to(290,1020);c.curve_to(325,1040,322,1066,288,1064);g.fs('#d99a6c',INK,10)
        c.new_sub_path();c.arc(178,1000,116,pi*.72,pi*1.78);c.curve_to(215,960,150,985,95,1085);c.close_path();g.fs('#3a2418',INK,11)
        g.ell(ex-16,ey,30,34 if t%2.6>.12 else 5);g.fs('#ffffff',INK,8);g.circ(ex-4,ey-4,14);g.fill(INK);c.move_to(255,1082);c.curve_to(270,1094,285,1092,295,1084);g.stroke(INK,8)
        if u>2.05:g.tag('लाल',700,535,56,bg=RC[0],fg='#ffffff',k=pop(u,2.05,.25))
        if u>3.2:g.tag('बैंगनी',735,1090,56,bg=RC[6],fg='#ffffff',k=pop(u,3.2,.25))
        if u<2.05:T(g,'1 बूंद = 1 रंग','#ffffff',pop(u,0,.25),200)
        else:T(g,'ऊपर लाल, नीचे बैंगनी',GO,pop(u,2.05,.25))
    elif b==4:
        # the ground drops away and the circle closes
        k=ramp(u,.25,.75);P0=2.55;q=ramp(u,P0,.5);bg(g,'#3a86cf','#cdeef2',1400);hy=lerp(930,1750,k);rain(g,t,26,.35,450,1350)
        if u>P0:
            for i in range(6):x=(1300*rnd(i,1)-t*150*(1+.3*rnd(i,4)))%1400-160;y=560+150*i;g.puff(x,y,58+20*rnd(i,3),.5)
        R=395;bow(g,540,930,R,125,1,1,pi,TAU)
        bow(g,540,930,R,125,1,1,0,pi)
        if k<1:field(g,hy)
        if u>P0:
            # the plane's own shadow sits in the exact middle
            c.save();c.translate(540,930);c.scale(.42,.42);g.poly([(-210,0),(190,-16),(230,0),(190,16)]);g.poly([(20,0),(-60,-190),(-20,-190),(90,0),(-20,190),(-60,190)]);g.fill(INK,.55*q);c.restore()
            g.tag('प्लेन की परछाई',540,1040,44,bg='#ffffff',k=pop(u,P0+.35,.25));plane(g,lerp(-300,290,q),1235+10*sin(t*3),.85)
        elif u>.7:
            for s in(0,1):q2=t*2.2+s*pi;g.circ(540+(R+35)*cos(q2),930+(R+35)*sin(q2),15);g.fs(GO,INK,6)
        if u<1.3:T(g,'पूरा गोला है!',GO,pop(u,0,.25),205)
        elif u<P0:T(g,'आधा ज़मीन के पीछे','#ffffff',pop(u,1.3,.25))
        else:T(g,'प्लेन से पूरा!',GO,pop(u,P0,.22),205)
    elif b==5:
        # the lower the sun, the higher the bow
        S0=1.55;e=lerp(78,16,sm((u-S0)/1.7));L=1150;bg(g,'#4a9ae0','#f6e3b0',1250)
        ox,oy=480,L;R=520;an=math.radians(e);f=1-e/42
        c.save();c.rectangle(0,0,W,L);c.clip();rain(g,t,14,.4,560,L,620,1060)
        if f>0:bow(g,830,L+270*(1-f)+20,270,80,1,1)
        c.restore();field(g,L)
        # protractor opens to the left, where the sun is
        c.move_to(ox,oy);c.arc(ox,oy,190,pi,pi+math.radians(42));c.close_path();g.c.set_source_rgba(*hx('#35c46a',.75));c.fill_preserve();g.stroke(INK,8)
        c.move_to(ox,oy);c.arc(ox,oy,190,pi+math.radians(42),pi*1.5);c.close_path();g.c.set_source_rgba(*hx('#ff5f5f',.6));c.fill_preserve();g.stroke(INK,8)
        g.text('42°',ox-128,oy-52,56,'#ffffff',INK,9)
        rr_=min(560,372/max(.05,cos(an)));sx,sy=ox-rr_*cos(an),oy-rr_*sin(an)
        c.move_to(ox,oy);c.line_to(sx,sy);g.stroke(GO,13);sun(g,sx,sy,60,t)
        kid(g,ox+10,L+90,.5,'#ffc21a','#3a2418',t,1)
        if u<S0:T(g,'सूरज सिर पर?','#ffffff',pop(u,0,.25));kx=pop(u,.75,.2);g.tag('इंद्रधनुष नहीं',780,900,58,bg='#ff4b55',fg='#ffffff',k=kx)
        else:T(g,'42° से नीचे!',GO,pop(u,S0,.22),205)
        if f>.35:g.tag('अब दिखेगा',820,1265,58,bg='#35c46a',fg='#ffffff',k=pop(u,S0+1.35,.3))
    elif b==6:
        bg(g,'#59b6e8','#fff0c2',1250);sun(g,115,800,66,t);field(g,1190,'#86cf6a','#3c8f58');L=1190
        # pot plants, pipe, spray
        for x in(950,1040):g.rr(x-35,L-10,70,62,8);g.fs('#c96a3f',INK,9);[(c.move_to(x,L-8),c.curve_to(x+s*12,L-50,x+s*35,L-70,x+s*42+5*sin(t*3),L-92),g.stroke('#2f8a4f',13)) for s in(-1,0,1)]
        hx0,hy0=520,985;k=ramp(u,.9,.5)
        if k>0:
            for i in range(90):
                f=(t*1.25+rnd(i,1))%1;sp=-.75+.8*rnd(i,2);d=430*f*k;g.circ(hx0+d*cos(sp),hy0+d*sin(sp)+230*f*f*k,5+8*rnd(i,3));g.fill('#ffffff' if i%3 else '#9fdcff',.9*(1-f*.6))
            bow(g,790,1120,225,70,ramp(u,1.35,.6),.92,pi*1.08,pi*1.92)
        c.move_to(-20,1290);c.curve_to(200,1380,420,1290,400,1110);g.stroke(INK,40);c.move_to(-20,1290);c.curve_to(200,1380,420,1290,400,1110);g.stroke('#36b56a',22)
        g.seetu(345,1080,1.25,t,'ok',tk);c.move_to(440,1040);c.line_to(hx0,hy0);g.stroke(INK,42);c.move_to(440,1040);c.line_to(hx0-4,hy0+3);g.stroke(GO,22)
        for i in range(3):q=(t*1.1+i/3)%1;c.move_to(185+50*q,800+45*i+38*q);c.line_to(222+50*q,828+45*i+38*q);g.stroke('#ffffff',11,sin(pi*q))
        g.tag('सूरज पीठ पीछे',270,1310,54,k=pop(u,.95,.25))
        T(g,'घर पर बनाओ!' if u<1.9 else 'फुहार में देखो!','#ffffff' if u<1.9 else GO,pop(u,0 if u<1.9 else 1.9,.25),195)
    else:
        B=2.45;bg(g,'#5a4bb0','#ffc7a1',1300);e=ramp(u,B,.45);field(g,1200,'#58a87c','#23604f')
        if u<B:
            bow(g,540,1215,490,140,1);field(g,1200,'#58a87c','#23604f')
            for s,co,hr,gl in((-1,'#ffc21a','#3a2418',0),(1,'#ff6f9f','#201a2e',1)):shade(g,540+s*150,1315,.9);kid(g,540+s*150,1310,1.1,co,hr,t,(s>0)*.9,gl)
            # paper planes carry the video to the friend
            f=((u-.9)%.8)/.8
            if u>.9:x=lerp(330,790,f);y=880-200*sin(pi*f);c.save();c.translate(x,y);c.rotate(lerp(-.6,.6,f));g.poly([(-62,38),(72,0),(-62,-38),(-36,0)]);g.fs('#ffffff',INK,9);c.restore()
            T(g,'किसके साथ देखा था?','#ffffff',pop(u,0,.25));g.tag('उसे भेजो',540,1310,62,bg='#ff4b78',fg='#ffffff',k=pop(u,1.35,.25))
        else:
            c.rectangle(0,0,540,H);c.clip();bg(g,'#3f8fd6','#d7f2e6',1300);bow(g,270,1215,255,92,e);field(g,1200);c.reset_clip()
            c.rectangle(540,0,540,H);c.clip();bg(g,'#d85f9a','#ffe0c0',1300);bow(g,810,1215,255,92,e);field(g,1200,'#58a87c','#23604f');c.reset_clip()
            x=540;c.move_to(x,480);[c.line_to(x+(16 if i%2 else -16),480+60*i) for i in range(1,15)];g.stroke('#ffffff',17)
            for s,co,hr,gl in((-1,'#ffc21a','#3a2418',0),(1,'#ff6f9f','#201a2e',1)):shade(g,540+s*270,1315,.9);kid(g,540+s*270,1310,1.05,co,hr,t,.9,gl)
            T(g,'तुम्हारा वाला अलग!',GO,pop(u,B,.22))
if __name__=='__main__':run('indradhanush',draw)
