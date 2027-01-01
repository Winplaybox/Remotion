from tk import *
SKIN='#b97a4b'
def wball(g,x,y,r,a=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(a);g.circ(0,0,r);g.fs('#ffffff',INK,max(5,r*.13));c.arc(-r*.95,0,r*.95,-.75,.75);g.stroke('#e0243a',max(3,r*.13));c.arc(r*.95,0,r*.95,pi-.75,pi+.75);g.stroke('#e0243a',max(3,r*.13));c.restore()
def limb(g,x,y,a1,a2,l,w,c1,c2,shoe=None):
    """two-part limb; angles from straight down, + = to the right"""
    c=g.c;kx,ky=x+l*sin(a1),y+l*cos(a1);ex,ey=kx+l*sin(a2),ky+l*cos(a2)
    c.move_to(x,y);c.line_to(kx,ky);c.line_to(ex,ey);g.stroke(INK,w+16)
    if shoe:g.ell(ex+12*shoe,ey+6,32,18);g.fs('#ffffff',INK,8)
    c.move_to(kx,ky);c.line_to(ex,ey);g.stroke(c2,w);c.move_to(x,y);c.line_to(kx,ky);g.stroke(c1,w)
    if not shoe:g.circ(ex,ey,w*.62);g.fs(SKIN,INK,7)
    return ex,ey
def man(g,x,y,k,shirt,al,ar,ll,lr,rot=0,face=1,ears=0,mood='ok',cap='#ffd23f'):
    """original cartoon fielder. x,y = hips; al/ar arms, ll/lr legs = (upper angle, lower angle)"""
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k)
    limb(g,-28,0,*ll,82,40,'#31407a','#31407a',face);limb(g,28,0,*lr,82,40,'#31407a','#31407a',face)
    limb(g,-56,-150,*al,72,32,shirt,SKIN);g.rr(-68,-186,136,200,46);g.fs(shirt,INK,10);g.rr(-68,-70,136,24,4);g.fill('#ffffff',.55)
    if ears:
        for s in(-1,1):
            c.save();c.translate(s*36,-325);c.rotate(s*.17);g.ell(0,-85*ears,27,100*ears);g.fs('#ffffff',INK,9);g.ell(0,-80*ears,12,70*ears);g.fill('#ff9db8');c.restore()
    g.circ(0,-258,80);g.fs(SKIN,INK,10)
    c.arc(0,-266,80,pi,TAU);c.close_path();g.fs(cap,INK,9);g.rr(-10 if face>0 else -100,-280,110,24,12);g.fs(cap,INK,8)
    for s in(-1,1):g.circ(s*26+14*face,-236,9);g.fill(INK)
    if mood=='sad':c.arc(12*face,-188,20,pi*1.15,pi*1.85);g.stroke(INK,8)
    elif mood=='shock':g.ell(12*face,-202,12,16);g.fill('#7a1230')
    else:c.arc(12*face,-216,24,.15*pi,.85*pi);g.stroke(INK,8)
    limb(g,56,-150,*ar,72,32,shirt,SKIN);c.restore()
UP=(2.7,2.95);UPL=(-2.7,-2.95)
def ground(g,t,rx=560,night=1,lab=1):
    """side view: inside of the field left of the rope, outside right of it"""
    c=g.c;c.rectangle(0,0,W,H);g.grad(*(('#141a4d','#5a4bb0') if night else ('#54b9f5','#d8f3ff')),0,1000);c.fill()
    for i in range(2):
        x=150+i*780;g.rr(x-9,470,18,480,5);g.fill(INK,.6);g.rr(x-80,440,160,78,14);g.fs('#fff6c8',INK,7);g.glow(x,480,230,'#fff6c8',.35)
    c.rectangle(0,860,W,260);g.fill('#2b2358' if night else '#7d6fb8')
    for j in range(5):
        for i in range(30):
            g.circ(18+i*37+(j%2)*18,880+j*42+5*sin(t*6+i*1.7+j),14);g.fill(['#ff7a4d','#ffd23f','#5fd6c4','#f3f0ff','#ff6fa3'][int(rnd(i*7+j,3)*5)],.75)
    for i in range(6):g.rr(i*182-6,1080,176,74,8);g.fs(['#ff3d7f','#1fb8a6','#ffb52e'][i%3],INK,6)
    c.rectangle(0,1150,W,H);g.fill('#3fae52')
    for i in range(0,6):c.move_to(i*120-60,1150);c.line_to(i*120,1150);c.line_to(i*120-120,H);c.line_to(i*120-240,H);c.close_path();g.fill('#ffffff',.09)
    p=[(rx,1150),(W,1150),(W,H),(rx-90,H)];g.poly(p);g.fill('#c98a52')
    n=14
    for i in range(n):
        a,b=i/n,(i+1)/n;c.move_to(rx-90*a,1150+770*a);c.line_to(rx-90*b,1150+770*b);c.set_line_cap(0);c.set_line_width(34);c.set_source_rgba(*hx('#ffffff' if i%2 else '#e0243a'));c.stroke()
    if lab:g.tag('अंदर',150,1395,50,bg='#c9f5cf');g.tag('बाहर',900,1395,50,bg='#ffe0c2')
def rope_arc(g,cx,cy,r,a0,a1,n=30,w=30):
    for i in range(n):
        g.c.new_path();g.c.arc(cx,cy,r,lerp(a0,a1,i/n),lerp(a0,a1,(i+1)/n));g.c.set_line_cap(0);g.c.set_line_width(w);g.c.set_source_rgba(*hx('#ffffff' if i%2 else '#e0243a'));g.c.stroke()
def foot(g,x,y,a,col,k=1):
    c=g.c;c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);g.ell(0,-18,23,36);g.fs(col,INK,6);g.ell(0,34,17,19);g.fs(col,INK,6);c.restore()
def stamp(g,s,x,y,k,col,size=150):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(-.09);c.scale(k,k);w=sprite(s,size,col)[1];g.rr(-w/2-34,-105,w+68,210,26);g.fs('#ffffff',INK,20);g.rr(-w/2-34,-105,w+68,210,26);g.stroke(col,11);g.text(s,0,14,size,col);c.restore()
def lock(g,x,y,k,shut):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);h=-62-34*(1-shut);c.move_to(-38,-20);c.line_to(-38,h);c.arc(0,h,38,pi,TAU);c.line_to(38,-20);g.stroke(INK,34);c.move_to(-38,-20);c.line_to(-38,h);c.arc(0,h,38,pi,TAU);c.line_to(38,-20);g.stroke('#dfe4ee',16)
    g.rr(-72,-30,144,118,20);g.fs('#ffc02e',INK,10);g.circ(0,20,15);g.fill(INK);g.rr(-6,22,12,36,4);g.fill(INK);c.restore()
def hand(g,x,y,k,a):
    c=g.c;c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
    c.move_to(0,120);c.line_to(0,420);g.stroke(INK,150);c.move_to(0,190);c.line_to(0,440);g.stroke('#ff8a3d',124);c.move_to(0,110);c.line_to(0,200);g.stroke(SKIN,110)
    F=[(-84,40,-190,-30),(-58,-40,-92,-190),(-14,-60,-18,-232),(34,-50,56,-210),(72,-20,122,-140)]
    for f in F:c.move_to(*f[:2]);c.line_to(*f[2:]);g.stroke(INK,66)
    g.rr(-104,-70,208,220,70);g.fs(SKIN,INK,11)
    for f in F:c.move_to(*f[:2]);c.line_to(*f[2:]);g.stroke(SKIN,46)
    c.arc(0,60,58,pi*1.15,pi*1.8);g.stroke('#8a5230',8);c.restore()
def cal(g,x,y,k,top,big,col):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-185+12,-190+14,370,380,30);g.fill(INK,.3);g.rr(-185,-190,370,380,30);g.fs('#ffffff',INK,11);g.rr(-185,-190,370,122,30);g.fs(col,INK,11);g.text(top,0,-120,66,'#ffffff')
    for s in(-1,1):g.rr(s*100-11,-222,22,62,10);g.fs('#dfe4ee',INK,7)
    g.text(big,0,75,142,INK);c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        ground(g,t,620,lab=0);j=abs(sin(t*7))
        man(g,140,1130-46*j,.78,'#1f8fe0',UPL,UP,(-.3,-.1),(.3,.1),cap='#ffffff')
        man(g,390,1140-24*abs(sin(t*7+1)),1,'#1f8fe0',UPL,UP,(-.25,-.05),(.25,.05),cap='#ffffff');wball(g,425,820-24*abs(sin(t*7+1)),36,t)
        man(g,860,1290,.82,'#1f8fe0',(-1.3,-1.6),(1.1,1.5),(-1.35,-1.5),(1.2,1.45),rot=.12,face=-1,mood='shock',cap='#ffffff')
        if q<.52:head(g,'कैच पकड़ लिया!',u,-.4,'#ffe14d',size=140)
        else:stamp(g,'आउट नहीं!',540,420,pop(u,.52*d,.3),'#e0243a',160)
        if q>.8:g.text('?',830,820,260,'#ffe14d',INK,18,k=pop(u,.8*d))
    elif b==1:
        c.rectangle(0,0,W,H);g.grad('#0b6b4f','#22b573');c.fill();y0=930
        g.ell(540,y0,500,400);g.fill('#46c264')
        for i in range(5):g.ell(540,y0,470-90*i,376-72*i);g.fill('#ffffff',.05 if i%2 else .1)
        for i in range(56):
            a=i*TAU/56+t*.12;a2=a+TAU/56*1.02;c.move_to(540+500*cos(a),y0+400*sin(a));c.line_to(540+500*cos(a2),y0+400*sin(a2));g.stroke('#ffffff' if i%2 else '#e0243a',26)
        head(g,'IND vs SL ट्रेंड में',u,-.2,'#ffe14d',size=118)
        bar(g,540,600,800,[('ind vs sl series',INK)],60);x=875;g.circ(x-8,592,24);g.stroke(INK,10);c.move_to(x+10,610);c.line_to(x+28,628);g.stroke(INK,12)
        c.save();c.translate(560,960);c.rotate(.55+.35*sin(t*4));g.rr(-16,-190,32,120,12);g.fs('#e0243a',INK,8);g.rr(-44,-90,88,250,26);g.fs('#f0c987',INK,10);c.restore()
        trendu(g,360,940,1.05,t,talk=tk);wball(g,800+90*sin(t*2),880-90*abs(sin(t*4)),40,t*5)
        g.tag('नियम: बाउंड्री कैच',540,1270,70,bg='#ffffff',k=pop(u,.5*d))
    elif b==2:
        rx=430;ground(g,t,rx,0);T=.34*d
        if u<T:
            k=u/T;x=lerp(130,330,sm(k));y=1120;man(g,x,y,.95,'#ff7a2f',(-.8,-.2),UP,(.5*sin(u*14),.2),(-.5*sin(u*14),-.2));kk=cl((k-.55)/.45)
            bx,by=(x+60,850) if kk<=0 else (lerp(390,700,kk*.6),850-190*sin(pi*kk*.6));n=0
        else:
            z=(u-T)/(d-T)*3;n=min(3,int(z)+1);f=min(z-int(z),1) if z<3 else 1;x=640+min(z,3)*85;y=1130-120*sin(pi*f)
            hit=abs(f-.5);man(g,x,y,.95,'#ff7a2f',(-.9,-1.5),UP,(-.5,.2),(.4,-.3),mood='shock' if hit<.2 else 'ok')
            bx=x+45;by=785-30-150*(abs(f-.5)*2)**1.0
            for i in range(n):
                if z>i+.5:g.tag(str(i+1),300+i*150,540,100,bg='#ffd23f',k=pop(z-i-.5,0,.25))
        wball(g,bx,by,36,t*8);head(g,'पहले: बार-बार छुओ' if u>T else 'पहले का नियम',u,T if u>T else -.1,size=112,y=360)
    elif b==3:
        bg(g,t,'#7b2ff0','#ff8fc4',mode=2);hh=abs(sin(t*4.2));y=1130-130*hh;e=pop(u,.3*d,.5)
        g.ell(540,1345,210-90*hh,26);g.fill(INK,.3)
        for i in range(4):g.c.new_path();g.c.arc(120+i*280,1350,140,pi*1.08,pi*1.92);c.set_dash([18,22]);g.stroke('#ffffff',9,.6);c.set_dash([])
        man(g,540,y,1.05,'#ff7a2f',(-1.2,-2.0),(1.2,2.0),(-.7+.4*(1-hh),.5),(.7-.4*(1-hh),-.5),ears=max(.01,e))
        if q>.3:head(g,'बनी हॉप',u,.3*d,'#ffe14d',size=190,y=390)
        for i,(x,yy) in enumerate(((150,760),(930,700))):g.text('*',x,yy+20*sin(t*4+i),150,'#ffffff',INK,10,k=pop(u,.5*d+i*.2))
    elif b==4:
        bg(g,t,'#8c0f2e','#ff5a4d',mode=1);T1=.56*d;T2=.8*d
        if q<.17:head(g,'अब ये बंद!',u,-.1,size=175);cross(g,540,900,170,pop(u,.05,.35))
        else:
            head(g,'सिर्फ़ 1 बार!' if u>T1 else 'बाहर जाकर, हवा में',u,T1 if u>T1 else .17*d,'#ffe14d' if u>T1 else '#ffffff',size=165 if u>T1 else 112)
            hx_=330;hy=1000;T0=.42*d;k=cl((u-T0)/.9)
            by=lerp(560,745,cl(u-.17*d)/max(.01,T0-.17*d) if u<T0 else 1) if u<T0 else 745-150*sin(pi*k*.5)
            hand(g,hx_,hy+18*sin(t*3)-(30*max(0,1-abs(u-T0)/.15)),.95,.06);wball(g,hx_-10,by,64,t*4)
            if 0<u-T0<.4:
                for i in range(8):a=i*TAU/8;r0=100+160*(u-T0);c.move_to(hx_+r0*cos(a),745+r0*sin(a));c.line_to(hx_+(r0+50)*cos(a),745+(r0+50)*sin(a));g.stroke('#ffe14d',12)
            g.rr(600,620,370,440,40);g.fs('#ffffff',INK,13);g.rr(600,620,370,110,40);g.fs(INK,INK,13);g.text('टच',785,682,72,'#ffffff')
            wob=0 if not T2<u<T2+.45 else 16*sin(u*70);g.text('1' if u>T0 else '0',785+wob,900,270,'#e0243a' if u>T0 else INK)
            lock(g,945,1060,1.0*pop(u,T1),ramp(u,T1+.25,.15))
            if u>T2:g.tag('2',690,1240,100,bg='#ffffff',k=pop(u,T2));cross(g,840,1235,48,pop(u,T2+.2))
    elif b==5:
        c.rectangle(0,0,W,H);g.fill('#c98a52');cx,cy,r=300,1560,900
        for i in range(60):g.circ(rnd(i)*W,rnd(i,1)*1100,6+8*rnd(i,2));g.fill('#a96d3a',.5)
        g.circ(cx,cy,r);g.fill('#3fae52')
        for i in range(5):g.circ(cx,cy,r-90-i*170);g.fill('#ffffff',.06)
        z=.5+.5*sin(t*5);c.arc(cx,cy,r-150,-1.55,-.5);g.stroke('#d6ff5c',210,.25+.2*z*(q<.6));rope_arc(g,cx,cy,r,-2.2,0,44)
        g.tag('बाहर',880,560,56,bg='#ffe0c2');g.tag('अंदर',150,1350,56,bg='#c9f5cf')
        P=lambda k:(lerp(860,560,k),lerp(720,1010,k)-150*sin(pi*k));k=cl((u-.08*d)/(.3*d))
        foot(g,835,700,-.6,'#ffffff',.9);foot(g,895,735,-.6,'#ffffff',.9)
        for i in range(12):
            if i/12<k:p=P(i/12);g.circ(*p,9);g.fill('#ffffff')
        if k<1:p=P(k);g.circ(*p,58);g.fs('#ff7a2f',INK,9);g.circ(p[0],p[1],36);g.fs('#ffd23f',INK,8)
        else:
            kk=pop(u,.38*d,.3);foot(g,525,1010,-.5,'#d6ff5c',1.5*kk);foot(g,610,1045,-.5,'#d6ff5c',1.5*kk);tick(g,760,1130,58,pop(u,.45*d))
        head(g,'उतरो अंदर ही' if q<.56 else 'और वहीं रहो!',u,.0 if q<.56 else .56*d,'#ffffff' if q<.56 else '#ffe14d',size=150)
        if q>.62:g.tag('गेंद डेड होने तक',330,1230,64,bg='#ffffff',k=pop(u,.62*d))
    elif b==6:
        bg(g,t,'#0b7a4b','#a8e05f',mode=2);head(g,'ये अब भी आउट है',u,-.1,'#ffe14d',size=128)
        for i,(s,at) in enumerate((('अंदर से उछालो',.27),('बाहर जाओ',.5),('लौटकर पकड़ो',.66))):
            k=pop(u,at*d,.3)
            if k<=.01:continue
            c.save();c.translate(540,625+i*285);c.scale(k,k);g.rr(-450,-130,900,260,34);g.fs('#c98a52',INK,12);c.save();g.rr(-444,-124,888,248,28);c.clip();c.rectangle(-450,-130,900,150);g.fill('#bfeaff')
            g.poly([(-450,20),(170,20),(130,130),(-450,130)]);g.fill('#3fae52')
            for j in range(4):c.move_to(170-10*j,20+27*j);c.line_to(160-10*j,47+27*j);c.set_line_cap(0);c.set_line_width(20);c.set_source_rgba(*hx('#ffffff' if j%2 else '#e0243a'));c.stroke()
            hop=8*abs(sin(t*7));mx=(20,320,20)[i]
            if i==1:man(g,mx,50,.42,'#ff7a2f',(-.8,-1.4),(.8,1.4),(-.5,.1),(.5,.1),face=-1);wball(g,90,-85+hop,20,t*6)
            else:man(g,mx,45-hop*(i==2),.42,'#ff7a2f',UPL if i==2 else(-.5,-.2),UP,(-.25,-.05),(.25,.05));wball(g,mx+24,(-88 if i==2 else -100)-hop,20,t*6)
            c.restore();g.circ(-395,-75,38);g.fs('#ffd23f',INK,8);g.text(str(i+1),-395,-69,56,INK);g.text(s,-235,75,54,'#ffffff',INK,9);c.restore()
        if q>.85:tick(g,900,1195,52,pop(u,.86*d))
    elif b==7:
        A=.17*d;F=.86*d
        if u<A:bg(g,t,'#0f2f86','#35b6ff',mode=2);trendu(g,540,860,1.9,t,mood='shock');head(g,'अब ट्विस्ट!',u,-.1,'#ffe14d',size=175)
        else:
            rx=600;ground(g,t,rx,1);tb=.34*d;tc=.52*d;tl=.7*d
            k=cl((u-tb)/(tc-tb));air=u<tl;yy=1080-150*(1-ramp(u,tl-.35,.35)) if air else 1285
            if air:man(g,800,yy,.9,'#1f8fe0',UPL,(.8,1.2),(-.6,.3),(.5,-.2),face=-1,cap='#ffffff')
            else:man(g,850,1290,.88,'#1f8fe0',(-1.3,-1.6),(1.1,1.5),(-1.35,-1.5),(1.2,1.45),rot=.1,face=-1,mood='shock',cap='#ffffff')
            man(g,260,1130,.95,'#1f8fe0',UPL if u>tb else(-.5,-.2),UP if u>tb else(.5,.2),(-.2,-.05),(.2,.05),cap='#ffffff')
            if u<tb:bx,by=700,yy-300
            else:bx,by=lerp(700,300,k),lerp(640,800,k)-170*sin(pi*k)
            wball(g,bx,by,36,t*9 if k<1 else 0)
            if u>tc:tick(g,110,760,46,pop(u,tc))
            if u>tl:cross(g,985,900,50,pop(u,tl));g.puff(850,1370,60*(1+u-tl),max(0,.7-(u-tl)))
            if u>F:stamp(g,'बाउंड्री!',540,470,pop(u,F,.3),'#e0243a',190)
            elif u>tl:head(g,'तुम गिरे बाहर',u,tl,size=130)
            elif u>tc:head(g,'साथी ने पकड़ ली',u,tc,'#ffe14d',size=125)
            else:head(g,'गेंद साथी को उछाली',u,A,size=112)
    elif b==8:
        bg(g,t,'#14304a','#2f9c95');head(g,'कब से लागू?',u,-.1,size=140);cal(g,290,760,pop(u,-.2),'इंटरनेशनल','2025','#1f8fe0')
        cal(g,790,760,pop(u,.52*d),'अक्टूबर','2026','#e0243a')
        c.save();c.translate(540,1180);kb=pop(u,.12*d);c.scale(kb,kb);g.rr(-330,-120,660,260,18);g.fs('#7a3b0e',INK,11)
        for s in(-1,1):c.move_to(0,-112);c.curve_to(s*90,-160,s*230,-150,s*310,-118);c.line_to(s*310,112);c.curve_to(s*230,80,s*90,76,0,120);c.close_path();g.fs('#fff7e0',INK,8)
        g.text('क्रिकेट के',-160,-45,58,INK);g.text('कानून',-160,28,76,'#e0243a')
        for i in range(4):c.move_to(50,-82+i*42);c.curve_to(110,-100+i*42,190,-100+i*42,270,-82+i*42);g.stroke('#b8a888',9)
        c.restore();tick(g,440,945,36,pop(u,.4*d));tick(g,940,945,36,pop(u,.8*d))
    else:
        bg(g,t,'#ff9d2e','#ff4f7b',mode=1);head(g,'बनी हॉप वापस?',u,-.1,size=140);y=930-50*abs(sin(t*4))
        for s in(-1,1):c.save();c.translate(540+s*60,y-155);c.rotate(s*.2+.05*sin(t*8));g.ell(0,-70,36,115);g.fs('#ffffff',INK,11);g.ell(0,-62,16,80);g.fill('#ff9db8');c.restore()
        trendu(g,540,y,1.3,t,talk=tk)
        for i,(s,co) in enumerate((('हाँ','#17b26a'),('ना','#e0243a'))):
            k=pop(u,(.68+.16*i)*d,.3)
            if k>.01:c.save();c.translate(300+480*i,1230);c.scale(k,k);g.rr(-180,-90,360,180,60);g.fs(co,INK,13);g.text(s,0,12,120,'#ffffff');c.restore()
if __name__=='__main__':run('boundary',draw)
