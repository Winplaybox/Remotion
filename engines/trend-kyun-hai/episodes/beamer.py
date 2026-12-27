from tk import *
YEL='#ffd23f';RED='#ff4157';GRN='#22c983'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def limb(g,p,col,w=30):
    g.poly(p,False);g.stroke(INK,w+16);g.poly(p,False);g.stroke(col,w)
def ball(g,x,y,r=26,t=0,trail=None,col='#ffffff'):
    if trail:
        for j in range(6):g.circ(x-trail[0]*(j+1),y-trail[1]*(j+1),r*(1-.13*j));g.fill('#ffffff',.3-.045*j)
    c=g.c;g.circ(x,y,r);g.fs(col,INK,8);c.save();c.translate(x,y);c.rotate(t*9);c.new_path();c.arc(0,0,r*.72,-.9,.9);g.stroke(RED,5);c.restore()
def ground(g,t,sky=('#0c2f66','#5fb7f2'),y=1130,crowd=1):
    """side-on stadium"""
    c=g.c;c.rectangle(0,0,W,H);g.grad(sky[0],sky[1],0,y);c.fill()
    if crowd:
        c.rectangle(0,y-250,W,250);g.fill('#2a2f66')
        for r in range(5):
            for i in range(23):g.circ(i*50+25*(r%2),y-225+r*46-5*abs(sin(t*5+i*1.7+r)),16);g.fill(['#ff8a5c','#ffd23f','#6fd3ff','#ffffff','#8de88f'][(i*3+r)%5],.75)
        g.rr(-20,y-26,1120,30,4);g.fs('#ffffff',INK,7)
    c.rectangle(0,y,W,H);g.grad('#37b35a','#1a7a3c',y,H);c.fill()
def pitch(g,y=1240):g.rr(-40,y,1160,90,10);g.fs('#e3bd7c',INK,9)
def stumps(g,x,y,k=1):
    def f():
        for i in(-1,0,1):g.rr(i*24-7,-150,14,150,5);g.fs('#ffe7b0',INK,6)
        g.rr(-34,-162,68,14,6);g.fs(RED,INK,5)
    at(g,x,y,k,f)
def batter(g,x,y,k,t,pose='stand',col='#2f7bff',mood='ok'):
    """faces left. feet at y. waist about y-235*k. pose stand/duck/hit"""
    c=g.c
    def f():
        lean=.0 if pose!='duck' else .35;hy=-235
        for a,b,e in((-30,-62,-70),(34,64,58)):
            limb(g,[(a*.6,hy),(b,-120),(e,-14)],'#f3f6ff',40);g.rr(e-31,-128,62,108,16);g.fs('#ffffff',INK,8)
            for j in range(3):c.move_to(e-22,-104+j*28);c.line_to(e+22,-104+j*28);g.stroke('#a9b4d6',5)
            g.ell(e-12,-8,42,17);g.fs('#ffffff',INK,7)
        c.save();c.translate(0,hy);c.rotate(lean)
        g.rr(-62,-190,124,205,44);g.fs(col,INK,10);g.rr(-62,-14,124,28,10);g.fs('#1b2b66',INK,7)
        hx,hyy=-12,-262
        limb(g,[(6,-206),(-4,-226)],'#c98a5b',30)
        g.circ(hx,hyy,62);g.fs('#c98a5b',INK,9)
        c.new_path();c.arc(hx,hyy-6,68,pi*.98,TAU*1.03);c.close_path();g.fs('#1b2b66',INK,9);g.rr(hx-106,hyy-24,66,22,10);g.fs('#1b2b66',INK,7)
        bl=.12 if t%3.1<.12 else 1;wide=1.45 if mood=='shock' else 1
        for s in(-46,-12):g.ell(hx+s+12,hyy+10,8*wide,12*bl*wide);g.fill(INK)
        if mood=='shock':g.ell(hx-22,hyy+38,10,12);g.fill('#7a1230')
        else:c.new_path();c.arc(hx-20,hyy+26,14,.1*pi,.9*pi);g.stroke(INK,6)
        for j in range(3):c.move_to(hx-64,hyy+8+j*17);c.line_to(hx-20,hyy+20+j*17);g.stroke('#dfe6fb',4,.8)
        if pose=='hit':hnd=(-60,-300);bang=-.55
        elif pose=='duck':hnd=(-70,-120);bang=.6
        else:hnd=(-96,-46);bang=pi+.12
        c.save();c.translate(*hnd);c.rotate(bang);g.rr(-9,-70,18,76,8);g.fs('#33324a',INK,6);g.rr(-25,-262,50,196,14);g.fs('#f0c27a',INK,9);c.restore()
        limb(g,[(34,-160),(-20,(-160+hnd[1])/2+10),hnd],col,30);g.circ(*hnd,24);g.fs('#ffffff',INK,7);c.restore()
    at(g,x,y,k,f)
def bowler(g,x,y,k,t,arm=0,col='#f28a1e',mood='ok',ballin=1):
    """front view, right arm angle"""
    c=g.c
    def f():
        for s in(-1,1):limb(g,[(s*26,-210),(s*34,-14)],'#f28a1e',38);g.ell(s*42,-6,40,17);g.fs('#ffffff',INK,7)
        limb(g,[(-52,-370),(-108,-290),(-92,-220)],col,32);g.circ(-92,-216,22);g.fs('#a96d42',INK,7)
        ex,ey=64+130*cos(arm),-370-130*sin(arm);limb(g,[(52,-370),(ex,ey)],col,32);g.circ(ex,ey,23);g.fs('#a96d42',INK,7)
        if ballin:ball(g,ex,ey-34,25,0)
        g.rr(-78,-405,156,215,46);g.fs(col,INK,10);g.rr(-14,-405,28,215,2);g.fill('#ffffff',.5)
        g.circ(0,-480,78);g.fs('#a96d42',INK,10);c.new_path();c.arc(0,-486,80,pi*1.0,TAU);c.close_path();g.fs('#2b1a14',INK,8);g.rr(-82,-506,164,26,13);g.fs('#ffffff',INK,7)
        for s in(-1,1):g.ell(s*27,-464,9,13*(.12 if (t+.8)%3.4<.12 else 1));g.fill(INK)
        if mood=='sad':c.new_path();c.arc(0,-414,20,pi*1.15,pi*1.85);g.stroke(INK,8)
        elif mood=='shock':g.ell(0,-426,13,17);g.fill('#6a1230')
        else:c.new_path();c.arc(0,-446,24,.12*pi,.88*pi);g.stroke(INK,8)
    at(g,x,y,k,f)
def umpire(g,x,y,k,t,sig='no',talk=0):
    """white coat, wide hat. sig: no (one arm level), free (arm circling above), warn (finger up)"""
    c=g.c
    def f():
        for s in(-1,1):limb(g,[(s*28,-190),(s*32,-14)],'#2b2f4d',38);g.ell(s*42,-6,40,17);g.fs('#17132b',INK,7)
        def arm(s,p):limb(g,p,'#ffffff',36);g.circ(*p[-1],24);g.fs('#d79a68',INK,7)
        arm(-1,[(-66,-390),(-118,-300),(-104,-220)])
        g.poly([(-86,-400),(86,-400),(104,-160),(-104,-160)]);g.fs('#ffffff',INK,11);c.move_to(0,-392);c.line_to(0,-166);g.stroke('#b9c2dc',7)
        for j in range(3):g.circ(20,-350+j*62,7);g.fill('#7d87ab')
        if sig=='no':arm(1,[(66,-385),(150,-388),(245,-388+4*sin(t*8))])
        elif sig=='free':
            a=t*7;arm(1,[(66,-390),(108,-520),(108+34*cos(a),-640+14*sin(a))])
        else:
            arm(1,[(66,-385),(158,-420),(168,-520)]);limb(g,[(168,-540),(168+5*sin(t*14),-592)],'#d79a68',15)
        g.circ(0,-482,76);g.fs('#d79a68',INK,10);c.move_to(-30,-442);c.curve_to(-14,-456,14,-456,30,-442);g.stroke('#6b6f88',14)
        for s in(-1,1):
            g.ell(s*27,-482,9,13*(.12 if (t+.3)%3.2<.12 else 1));g.fill(INK)
            if sig=='warn':c.move_to(s*44,-512);c.line_to(s*14,-500);g.stroke(INK,8)
        g.ell(0,-422,12,5+12*talk);g.fill('#7a1230')
        g.ell(0,-532,128,24);g.fs('#fff3d0',INK,9);g.rr(-68,-606,136,76,30);g.fs('#fff3d0',INK,9);g.rr(-66,-560,132,24,4);g.fill(RED)
    at(g,x,y,k,f)
def board(g,x,y,k,runs,balls,flash=0):
    def f():
        g.rr(-420,-170,840,340,40);g.fs('#141a3c',INK,14);g.rr(-396,-146,792,292,26);g.stroke(YEL,7)
        for i,(l,val,co) in enumerate((('गिनी गई गेंद',balls,'#7fe9ff'),('रन',runs,YEL))):
            X=-198+i*396;g.rr(X-172,-120,344,240,20);g.fill('#27306b');g.text(l,X,-74,58,'#ffffff');g.text(str(val),X,48,170,co,k=1+.35*(flash if i else 0))
    at(g,x,y,k,f)
def dash(g,x0,x1,y,col='#ffffff',w=9):
    x=x0
    while x<x1:g.c.move_to(x,y);g.c.line_to(min(x+26,x1),y);g.stroke(col,w);x+=48
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        ground(g,t);pitch(g);T=.5*d;r=0 if u<.12*d else 7 if u<T else 13;lt=u-(.12*d if r==7 else T);board(g,540,625,.88,r,1 if u>=T else 0,max(0,1-lt*4) if r else 0)
        stumps(g,930,1300,.78);batter(g,800,1300,.72,t,'hit' if u>.1*d else 'stand')
        for t0 in(.05*d,T-.05):
            z=(u-t0)/.75
            if 0<z<1:ball(g,730-900*z,1010-560*z+120*z*z,28,t,(-26,-15))
        head(g,'1 गेंद = 13 रन?!',u,-.6,YEL,size=140)
        if q>.8:trendu(g,250,1130,.72,t,mood='shock',talk=tk)
    elif b==1:
        T=.58*d;ground(g,t,('#20104f','#c65ac0'))
        if u<T:
            z=ramp(u,.1,.42*d);n=int(33*z);g.glow(540,790,380,'#ffe98a',.6);g.text(str(n),540,770,430,YEL,INK,26,k=1+.05*sin(t*12)*(z<1));
            for i in range(4):
                zz=(u*1.1+i*.25)%1;ball(g,120+i*270+60*zz,1330-900*zz+260*zz*zz,24,t,(5,-13))
            g.tag('एक ओवर में रन',540,1015,66,bg='#ffffff',k=pop(u,.1))
            head(g,'पुणे, IND vs SL',u,-.1,size=120)
        else:
            pitch(g);stumps(g,1000,1300,.95);batter(g,830,1300,1.0,t,'duck',mood='shock');w=ramp(u,T,1.3);bowler(g,190,1290,.95,t,lerp(1.9,.2,ramp(u,T,.3)),ballin=0,mood='shock')
            bx=lerp(300,700,w);ball(g,bx,860-30*sin(pi*w),32,t,(18,0),RED);head(g,'और एक बीमर!',u,T,YEL,size=150)
    elif b==2:
        ground(g,t);pitch(g);stumps(g,1010,1300,1);batter(g,850,1300,1.12,t,mood='shock' if q>.8 else 'ok');wy=1300-235*1.12
        T=.42*d;k1=ramp(u,.05,T-.2)
        P=[(40,800),(500,1262),(730,1130)]
        def path(z):
            if z<.65:e=z/.65;return lerp(40,500,e),lerp(800,1262,e**1.4)
            e=(z-.65)/.35;return lerp(500,735,e),1262-150*sin(e*pi/2)
        for j in range(int(26*k1)):x,y=path(j/26);g.circ(x,y,8);g.fill('#ffffff',.85)
        if k1<1:ball(g,*path(k1),28,t)
        g.tag('आम गेंद: टप्पा',350,1375,52,bg='#ffffff',k=pop(u,.25*d))
        if u>T:
            kk=ramp(u,T,1.0);f2=lambda z:(lerp(40,745,z),700+150*z*z)
            for j in range(int(26*kk)):x,y=f2(j/26);g.circ(x,y,9);g.fill(RED)
            ball(g,*f2(kk),32,t,None,'#ffe0e4')
        kw=ramp(u,.68*d,.35)
        if kw>0:
            dash(g,lerp(1080,130,kw),1080,wy,YEL,11);g.tag('कमर',200,wy-62,60,k=pop(u,.68*d+.2))
        head(g,'बीमर क्या है?' if u<T else 'टप्पा ही नहीं!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=140)
    elif b==3:
        T=.44*d;ground(g,t,('#5a1030','#ff8a5c') if u>T else ('#0c2f66','#5fb7f2'));pitch(g);stumps(g,1010,1300,1);duck=u>T+.42
        batter(g,840,1300,1.15,t,'duck' if duck else 'stand',mood='shock' if u>T else 'ok')
        # expected bounce spot
        for j in range(3):g.ell(430,1272,(60+j*34)*(1+.1*sin(t*6)),(15+j*8));g.stroke('#ffffff',7,.85-.25*j)
        for j in range(12):
            x,y=lerp(735,450,j/11),lerp(935,1250,j/11);g.circ(x,y,6);g.fill(YEL if u<T else '#ffffff',.9 if u<T else .35)
        def cloud():
            g.circ(80,120,14);g.fs('#ffffff',INK,6);g.circ(50,92,22);g.fs('#ffffff',INK,7);g.rr(-230,-95,460,170,80);g.fs('#ffffff',INK,10);g.text('टप्पा यहाँ?',0,2,80,INK)
        if u<T+.3:at(g,440,760,pop(u,.15),cloud)
        else:
            z=ramp(u,T+.2,.75);
            if z<1:ball(g,lerp(-60,745,z),lerp(700,875,z*z),lerp(22,48,z),t,(30,5),'#ffe0e4')
            else:
                g.tag('शरीर की तरफ़!',330,850,74,bg=YEL,k=pop(u,T+.95),rot=-.05)
                ball(g,lerp(760,1150,cl((u-T-.95)*2)),lerp(860,800,cl((u-T-.95)*2)),48,t)
        head(g,'नज़र टप्पे पर' if u<T else 'सीधे शरीर पर!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=146)
    elif b==4:
        T=.68*d;ground(g,t,('#0b4a4f','#74e0c4'));pitch(g)
        if u<T:
            stumps(g,1010,1300,1);batter(g,850,1300,1.12,t);wy=1300-235*1.12;dash(g,40,1080,wy,YEL,11);g.tag('कमर',160,wy+66,56);z=u/T;x,y=lerp(120,690,z),850+14*sin(t*4)
            ball(g,x,y,40,t*.15);
            for s in(-1,1):c.save();c.translate(x-10,y-36);c.rotate(s*.5+.25*sin(t*22)-.2);g.ell(s*20,-36,18,40);g.fs('#ffffff',INK,6);c.restore()
            def gauge():
                c.new_path();c.arc(0,0,120,pi,TAU);g.stroke(INK,46);
                for j,co in enumerate((GRN,YEL,RED)):c.new_path();c.arc(0,0,120,pi+j*pi/3+.03,pi+(j+1)*pi/3-.03);c.set_line_cap(0);c.set_line_width(30);c.set_source_rgba(*hx(co));c.stroke()
                a=pi+.35+.06*sin(t*9);c.move_to(0,0);c.line_to(92*cos(a),92*sin(a));g.stroke(INK,16);g.circ(0,0,20);g.fs('#ffffff',INK,7)
            at(g,300,690,pop(u,.05),gauge);g.text('धीमी गेंद',575,650,82,'#ffffff',INK,12,k=pop(u,.12));head(g,'धीमी हो तब भी!',u,-.1,size=140)
        else:g.glow(540,850,480,'#fff3a0',.6);umpire(g,500,1310,1.12,t,'no',tk);head(g,'नो बॉल!',u,T,YEL,size=200)
    elif b==5:
        T1,T2,T3=.27*d,.5*d,.68*d;bg(g,t,'#13235f','#4a78e8',mode=1)
        def chip(x,y,s,sub,co,k,w=250):
            def f():g.rr(-w/2,-125,w,250,34);g.fs(co,INK,12);g.text(s,0,-14,150,INK);g.text(sub,0,82,46,INK)
            at(g,x,y,k,f)
        chip(185,720,'1','नो बॉल',RED if 0 else '#ff9daa',pop(u,T1),270);g.text('+',362,720,130,'#ffffff',INK,12,k=pop(u,T2-.15))
        chip(540,720,'6','छक्का',YEL,pop(u,T2-.1),270);g.text('=',718,720,130,'#ffffff',INK,12,k=pop(u,T3-.15));chip(895,720,'7','रन','#8ff0a4',pop(u,T3-.05),270)
        g.text('इस ओवर की गेंदें',540,965,66,'#ffffff',INK,9)
        for i in range(6):g.circ(165+i*150,1100,58);g.fs('#0d1a4a','#ffffff',8)
        kx=ramp(u,T3+.25,.5)
        if u>T1:ball(g,165,lerp(1290,1100,ramp(u,T1,.4))+(300*kx*kx if kx else 0),46,t)
        g.tag('गिनी ही नहीं गई!',600,1270,72,bg='#ffffff',k=pop(u,T3+.5),rot=-.03);head(g,'पहला हिसाब' if u<T3 else 'गेंद नहीं गिनी!',u,-.1 if u<T3 else T3+.3,'#ffffff' if u<T3 else YEL,size=140)
    elif b==6:
        T1,T2,T3=.27*d,.42*d,.6*d;ground(g,t,('#3b0f6b','#ff7ab0'))
        if u<T1:umpire(g,540,1340,1.02,t,'free',tk);head(g,'फ़्री हिट!',u,-.1,YEL,size=190)
        else:
            pitch(g);stumps(g,930,1300,.78);batter(g,800,1300,.72,t,'hit');r=13 if u>T2 else 7
            if u>T3:
                for i in range(24):x=1080*rnd(i,7);y=(500+u*300*(1+rnd(i,8))+900*rnd(i,9))%820+500;at(g,x,y,1,lambda:(g.rr(-10,-16,20,32,4),g.fill([YEL,'#5fd6c4','#ff6fa3','#8fb7ff'][i%4])),t*3+i)
            board(g,540,625,.88,r,1 if u>T3 else 0,max(0,1-(u-T2)*4) if r==13 else 0)
            z=(u-T1)/.8
            if 0<z<1:ball(g,720-820*z,1000-560*z+120*z*z,28,t,(-26,-15))
            trendu(g,260,1120,.72,t,talk=tk);head(g,'7 + 6 = 13' if u<T3 else 'गिनी सिर्फ़ 1!',u,T1 if u<T3 else T3,'#ffffff' if u<T3 else YEL,size=160)
    elif b==7:
        T=.38*d;bg(g,t,'#5b1020','#ff8a4a',mode=2);c.rectangle(0,1310,W,H);g.fill('#1f7d40')
        umpire(g,300,1330,1.0,t,'warn',tk if u>T else 0);bowler(g,830,1330,1.0,t,-1.2,mood='sad',ballin=0)
        def slip():g.rr(-150,-190,300,380,24);g.fs('#ffe14d',INK,12);g.text('चेतावनी',0,-120,72,INK);g.text('1',0,20,210,RED);g.text('आख़िरी भी!',0,142,52,INK)
        if u>T:at(g,830,620,.76*pop(u,T+.6),slip,.06*sin(t*4))
        head(g,'असली सज़ा...' if u<T else 'पहली और आख़िरी!',u,-.1 if u<T else T+.3,'#ffffff' if u<T else YEL,size=136 if u<T else 112)
    elif b==8:
        T=.5*d;bg(g,t,'#1a1530','#6a5a9a',mode=0);c.rectangle(0,1310,W,H);g.fill('#1f5d3a');bowler(g,540,1330,1.15,t,1.2 if u<T else -1.2,mood='shock' if u<T else 'sad',ballin=u<T)
        if u<T:
            for i in(0,1):at(g,230 if i==0 else 850,720,pop(u,.05+i*.3*d),lambda:(g.circ(0,0,95),g.fs(YEL if i==0 else RED,INK,12),g.text(str(i+1),0,8,140,INK if i==0 else '#ffffff')))
        else:
            z=ramp(u,T,.7);ball(g,lerp(780,1200,z),lerp(700,520,z),32,t)
            def stamp():g.rr(-400,-120,800,240,30);g.fs('#ffffff',INK,20);g.rr(-400,-120,800,240,30);g.stroke(RED,12);g.text('गेंदबाज़ी बंद',0,14,150,RED)
            at(g,540,1030,lerp(1.8,1,ramp(u,T,.22)),stamp,-.07);g.text('सिर्फ़ इस पारी के लिए',540,1245,64,'#ffffff',INK,9,k=pop(u,T+.4))
        head(g,'दोबारा बीमर?' if u<T else 'दूसरी गलती भारी!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=150 if u<T else 124)
    else:
        c.rectangle(0,0,W,H);g.grad('#ff9f5a','#ffd98a',0,1150);c.fill();c.rectangle(0,560,W,600);g.fill('#c9674a')
        for r in range(9):
            for i in range(8):g.rr(i*160-(80 if r%2 else 0)+5,566+r*66,150,56,6);g.stroke('#a24a33',6)
        c.rectangle(0,1150,W,H);g.fill('#8d8a98')
        for i in(-1,0,1):c.move_to(540+i*46,1140);c.line_to(540+i*46,860);g.stroke('#ffffff',14,.9)
        c.move_to(480,856);c.line_to(600,856);g.stroke('#ffffff',14,.9)
        bowler(g,215,1345,.88,t,1.0+.5*sin(t*7),col='#1fb8a6',mood='shock',ballin=0);batter(g,870,1345,1.0,t,'stand',col='#e0337a',mood='shock');trendu(g,540,1190,.72,t,talk=tk)
        k1,k2=pop(u,.52*d),pop(u,.7*d);g.tag('नो बॉल',280,640,96,bg='#ffffff',k=k1,rot=-.06);g.tag('झगड़ा',800,640,96,bg=YEL,k=k2*(1+.05*sin(t*20)),rot=.06);head(g,'गली का नियम?',u,-.1,size=150)
if __name__=='__main__':run('beamer',draw)
