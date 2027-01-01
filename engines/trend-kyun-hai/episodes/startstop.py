from tk import *
def gear(g,x,y,r,n,a,col):
    c=g.c;c.save();c.translate(x,y);c.rotate(a);p=[]
    for i in range(n):
        for q,rr in((-.28,r),(-.17,r*1.2),(.17,r*1.2),(.28,r)):z=(i+q)*TAU/n;p.append((rr*cos(z),rr*sin(z)))
    g.poly(p);g.fs(col,INK,10);g.circ(0,0,r*.55);g.stroke(INK,8);g.circ(0,0,r*.2);g.fs('#ffffff',INK,8);c.restore()
def wheel(g,x,y,r,a):
    g.circ(x,y,r);g.fs('#2a2540',INK,8);g.circ(x,y,r*.62);g.fs('#dfe4ee',INK,6)
    for i in range(5):z=a+i*TAU/5;g.c.move_to(x,y);g.c.line_to(x+r*.58*cos(z),y+r*.58*sin(z));g.stroke('#7d859c',9)
    g.circ(x,y,r*.16);g.fill(INK)
def scooter(g,x,y,k,t,col,dark,roll=0,shake=0,rider=1,on=0):
    c=g.c;c.save();c.translate(x+shake*3*sin(t*70),y+shake*4*sin(t*57));c.scale(k,k);g.ell(-10,4,350,22);g.fill(INK,.28)
    wheel(g,-205,-72,72,roll);wheel(g,282,-72,72,roll)
    c.move_to(222,-330);c.line_to(282,-72);g.stroke(INK,26);c.move_to(222,-330);c.line_to(282,-72);g.stroke('#c9cfdd',12)
    c.arc(282,-72,92,pi*1.02,pi*1.75);g.stroke(INK,34);c.arc(282,-72,92,pi*1.04,pi*1.73);g.stroke(col,20)
    g.rr(-330,-92,190,34,17);g.fs('#9aa2b8',INK,7)
    c.move_to(-325,-215);c.curve_to(-230,-262,-110,-258,-35,-238);c.line_to(5,-112);c.line_to(140,-112);c.line_to(185,-345);c.curve_to(200,-385,250,-380,252,-335);c.line_to(222,-125);c.curve_to(212,-66,175,-56,140,-56);c.line_to(-95,-56);c.curve_to(-112,-165,-270,-180,-300,-130);c.close_path();g.fs(col,INK,10)
    c.move_to(-270,-205);c.curve_to(-190,-232,-110,-225,-60,-205);g.stroke(dark,14)
    g.rr(-312,-292,285,54,27);g.fs('#33294f',INK,8);g.ell(-324,-206,14,20);g.fs('#ff2d3d',INK,6)
    c.move_to(218,-360);c.line_to(205,-440);g.stroke(INK,28);g.ell(238,-420,44,38);g.fs(col,INK,8);g.ell(260,-418,20,26);g.fs('#fff3b0' if on else '#d9dde8',INK,6)
    if rider:
        for col2,w in((INK,64),('#2c5bd8',48)):c.move_to(-130,-300);c.curve_to(-40,-330,20,-320,50,-300);c.line_to(75,-138);g.stroke(col2,w)
        g.rr(45,-142,96,34,16);g.fs('#ffffff',INK,8)
        for col2,w in((INK,136),('#ffd23f',118)):c.move_to(-128,-345);c.line_to(-100,-485);g.stroke(col2,w)
        for col2,w in((INK,48),('#ffb52e',32)):c.move_to(-90,-490);c.curve_to(-30,-390,60,-410,160,-440);g.stroke(col2,w)
        g.circ(-78,-625,86);g.fs('#ff3d7f',INK,10);c.save();g.circ(-78,-625,80);c.clip();g.rr(-60,-668,120,72,30);g.fs('#bdefff',INK,8);c.restore();g.circ(-20,-632,8);g.fill(INK)
    c.move_to(205,-440);c.line_to(150,-446);g.stroke(INK,30);c.restore()
def signal(g,x,y,k,on,t):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-16,120,32,560,8);g.fs('#4a4668',INK,8);g.rr(-82,-190,164,390,44);g.fs('#2a2540',INK,10)
    for i,(co,n) in enumerate((('#ff2d3d','r'),('#ffc02e','y'),('#1fd07a','g'))):
        if n==on:g.glow(0,-120+i*122,150,co,.5+.1*sin(t*6))
        g.circ(0,-120+i*122,48);g.fs(co if n==on else '#4b4760',INK,7)
    c.restore()
def street(g,t,sky,sky2,scroll=0):
    c=g.c;c.rectangle(0,0,W,H);g.grad(sky,sky2,0,1200);c.fill()
    for i in range(9):
        x=(i*165-scroll*.35)%1485-200;h=260+260*rnd(i,2);g.rr(x,1160-h,150,h+20,8);g.fill(INK,.33)
        for a in range(2):
            for b in range(int(h/85)):
                if rnd(i*50+a*20+b,5)>.4:g.rr(x+28+a*56,1185-h+b*82,34,42,5);g.fill('#ffe58a',.55)
    c.rectangle(0,1160,W,60);g.fill('#cfc7dd');c.rectangle(0,1220,W,H);g.fill('#453f63')
    for i in range(6):x=(i*260-scroll)%1560-240;g.rr(x,1395,150,20,6);g.fill('#ffffff',.6)
def rotor(g,x,y,r,a,hot=0):
    c=g.c;g.circ(x,y,r);g.fs('#cfd6e6',INK,12)
    for i in range(12):
        z=i*TAU/12;c.save();c.translate(x+r*.74*cos(z),y+r*.74*sin(z));c.rotate(z);g.rr(-r*.15,-r*.11,r*.3,r*.22,8);g.fs('#ff9a3d' if hot else '#e0843a',INK,6);c.restore()
    g.circ(x,y,r*.53);g.fs('#6d49e0',INK,9)
    for i in range(6):z=a+i*TAU/6;g.circ(x+r*.35*cos(z),y+r*.35*sin(z),r*.1);g.fs('#ff5c7a' if i%2 else '#7de3ff',INK,5)
    g.circ(x,y,r*.13);g.fs('#ffffff',INK,7)
def engine(g,x,y,k,a,fire=0,drops=0,t=0):
    """cylinder cut open: piston, rod, crank turned by angle a"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.circ(0,300,185);g.fs('#8e97b3',INK,12);g.circ(0,300,150);g.fs('#e9edf7',INK,8)
    for i in range(5):g.rr(-215,-300+i*78,430,40,14);g.fs('#8e97b3',INK,8)
    g.rr(-150,-330,300,480,22);g.fs('#f3f6ff',INK,12);cx,cy=95*sin(a),300-95*cos(a);py=cy-math.sqrt(290**2-cx**2)
    if fire>0:g.rr(-138,-318,276,max(10,py-60+318),14);g.fill('#ff8a1a',fire)
    c.move_to(0,py);c.line_to(cx,cy);g.stroke(INK,50);c.move_to(0,py);c.line_to(cx,cy);g.stroke('#b9c1d6',28)
    g.rr(-136,py-62,272,120,18);g.fs('#5a6484',INK,10)
    for q in(-34,-10):g.rr(-136,py+q,272,10,3);g.fill(INK)
    g.circ(0,300,40);g.fs('#b9c1d6',INK,9);c.move_to(0,300);c.line_to(cx,cy);g.stroke('#ff3d7f',34);g.circ(cx,cy,26);g.fs('#ffffff',INK,8);c.restore()
def drop(g,x,y,r,col='#ffb31a',a=1):
    c=g.c;c.move_to(x,y-r*1.7);c.curve_to(x+r*.4,y-r*.8,x+r,y-r*.3,x+r,y+r*.1);c.arc(x,y+r*.1,r,0,pi);c.curve_to(x-r,y-r*.3,x-r*.4,y-r*.8,x,y-r*1.7);c.close_path();g.fs(col,INK,7)
def battery(g,x,y,k,f):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    for s in(-1,1):g.rr(s*70-28,-150,56,40,8);g.fs('#8e97b3',INK,8)
    g.rr(-140,-115,280,240,26);g.fs('#ffffff',INK,12);h=205*f;g.rr(-122,108-h,244,h,14);g.fill('#22c97a');g.text('+',70,-60,90,INK);g.text('-',-70,-60,90,INK);c.restore()
def flow(g,x0,y0,x1,y1,t,col):
    g.c.move_to(x0,y0);g.c.line_to(x1,y1);g.stroke(INK,40);g.c.move_to(x0,y0);g.c.line_to(x1,y1);g.stroke('#ffffff',24)
    for i in range(4):q=(t*1.5+i/4)%1;g.circ(lerp(x0,x1,q),lerp(y0,y1,q),17);g.fs(col,INK,5)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        off=u>1.7;street(g,t,'#3a1c71','#ff8f5a');signal(g,900,700,.95,'r',t);scooter(g,470,1330,1.05,t,'#1fb8a6','#0d7f73',0,0 if off else 1,on=not off)
        if not off:
            for i in range(5):p=(u*1.5+i/5)%1;g.puff(100-130*p,1235-90*p,18+40*p,.75*(1-p))
        if u<1.7:head(g,'लाल बत्ती...',u,-.4,size=160)
        elif q<.6:head(g,'इंजन खुद बंद!',u,1.7,'#ffe14d',size=148)
        else:head(g,'ख़राब नहीं हुआ!',u,d*.6,'#7dfbc4',size=138)
        g.tag('OFF' if off else 'ON',160,610,84,bg='#ff2d3d' if off else '#1fd07a',fg='#ffffff',k=1 if not off else pop(u,1.7),rot=-.06)
    elif b==1:
        street(g,t,'#0b6fb8','#c9f2ff',t*520);scooter(g,500,1335,.92,t,'#1fb8a6','#0d7f73',t*13,.35,on=1)
        for i in range(5):p=(t*2.2+rnd(i))%1;y=850+i*85;c.move_to(1080-1200*p,y);c.line_to(1200-1200*p,y);g.stroke('#ffffff',9,.7)
        g.tag('TVS Jupiter जैसे स्कूटर',540,555,58,bg='#ffffff',k=pop(u,.15))
        if q<.52:head(g,'इसका नाम?',u,.1,size=140)
        else:head(g,'ऑटो स्टार्ट-स्टॉप',u,d*.52,'#ffe14d',size=128)
    elif b==2:
        bg(g,t,'#0a1f33','#137a8c',mode=1);head(g,'कंप्यूटर की जाँच',u,.2,'#7dfbff',size=128)
        for i in range(6):
            for s in(-1,1):c.move_to(540+s*170,570+i*42);c.line_to(540+s*235,570+i*42);g.stroke('#ffd23f',15)
        g.rr(365,530,350,290,34);g.fs('#24304d',INK,12)
        for s in(-1,1):g.ell(540+s*72,640,32,40*(.12 if t%2.6<.12 else 1));g.fs('#ffffff',INK,6);g.circ(540+s*72+12*sin(t*2),648,14);g.fill(INK)
        g.rr(480,725,120,14+34*tk,12);g.fill('#7dfbff')
        for i,s in enumerate(('स्पीड ज़ीरो?','एक्सीलरेटर छूटा?')):
            at=d*(.53,.72)[i];k=pop(u,at-.15);y=965+i*225
            if k<.01:continue
            c.save();c.translate(540,y);c.scale(k,k);g.rr(-460,-95,920,190,44);g.fs('#ffffff',INK,10);g.text(s,20,8,74,INK)
            if i==0:
                c.arc(-365,25,62,pi,TAU);g.stroke(INK,16);a=pi+pi*.75*(1-ramp(u,at,.7));c.move_to(-365,25);c.line_to(-365+50*cos(a),25+50*sin(a));g.stroke('#ff2d3d',12)
            else:
                g.rr(-425,-26,120,52,20);g.fs('#33294f',INK,7);z=ramp(u,at,.6)
                for j in range(4):yy=-18+((j*13+z*26)%52)-4;c.move_to(-415,cl(yy,-20,20));c.line_to(-315,cl(yy,-20,20));g.stroke('#8a7fb0',5)
            tick(g,372,0,40,pop(u,at+.55));c.restore()
        if u<d*.5:n=min(5,int(u/(d*.09))+1);g.tag('खड़ा है: '+'12345'[n-1]+' सेकंड',540,1090,78,k=pop(u,.5))
    elif b==3:
        s=ramp(u,d*.28,.7);bg(g,t,'#7a2b00' if s<.5 else '#173a5e','#ffb04d' if s<.5 else '#7fb6d9');st=d*.28+.35;a=min(u,st)*13;fi=(1-s)*.8*max(0,cos(a%TAU))
        engine(g,390,880,.84,a,fi)
        for i in range(4):
            p=(min(u,st)*1.3+i/4)%1
            if s<.6:drop(g,850,620+420*p,30*(1-.5*p)+6)
        g.rr(770,520,160,70,18);g.fs('#ffd23f',INK,9);g.text('पेट्रोल',850,560,46,INK)
        if s>.5:cross(g,850,790,70,pop(u,st+.3));g.tag('खर्च बंद',850,1010,70,bg='#ffffff',k=pop(u,d*.62))
        head(g,'इंजन चालू' if s<.5 else 'इंजन बंद!',u,-.3 if s<.5 else st,'#ffffff' if s<.5 else '#ffe14d',size=160)
    elif b==4:
        t1,t2,t3,t4=d*.2,d*.33,d*.53,d*.72;on=u>t3
        bg(g,t,'#04663f','#5fe39a',line='#ffffff',mode=2 if on else 0);sh=5*sin(t*60) if on else 0
        head(g,'हरी बत्ती!' if u<t1 else 'ब्रेक + एक्सीलरेटर' if u<t3 else 'इंजन चालू!',u,0 if u<t1 else t1 if u<t3 else t3,'#ffffff' if u<t3 else '#ffe14d',size=160 if u<t1 or on else 112)
        c.save();c.translate(sh,sh*.6)
        g.rr(190,905,700,54,27);g.fs('#8e97b3',INK,11);g.rr(330,700,420,330,90);g.fs('#1fb8a6',INK,12);g.rr(395,750,290,170,34);g.fs('#10192e',INK,9)
        g.text('ON' if on else 'OFF',540,842,110,'#5dffa8' if on else '#ff6b6b')
        for s in(-1,1):
            z=ramp(u,t1,.35) if s<0 else 0;x=540+s*375;hot=(s<0 and u>t1) or (s>0 and u>t2)
            if hot:g.glow(x,930,230,'#ffe14d',.75)
            g.rr(x-125,890,250,84,34);g.fs('#33294f',INK,11);rot=ramp(u,t2,.6) if s>0 else 0
            for j in range(6):yy=898+(j*14+rot*42)%70;c.move_to(x-105,yy);c.line_to(x+105,yy);g.stroke('#7a6ca8',6)
            c.move_to(540+s*250,865);c.curve_to(540+s*300,820+50*z,540+s*400,810+62*z,540+s*495,825+58*z);g.stroke(INK,36);c.move_to(540+s*250,865);c.curve_to(540+s*300,820+50*z,540+s*400,810+62*z,540+s*495,825+58*z);g.stroke('#ff3d7f' if s<0 and hot else '#dfe4ee',18)
        c.restore()
        g.tag('1. ब्रेक',200,1090,72,k=pop(u,t1));g.tag('2. घुमाओ',860,1090,72,k=pop(u,t2))
        if u>t2 and not on:
            c.new_path();c.arc(890,930,215,-2,-1.1);g.stroke('#ffffff',18);g.arrow(890+215*cos(-1.9),930+215*sin(-1.9),890+215*cos(-2.05),930+215*sin(-2.05),'#ffffff',18)
        if u>t4:
            k=pop(u,t4);c.save();c.translate(540,1270);c.scale(k,k);g.rr(-330,-85,660,170,60);g.fs('#ffffff',INK,10);g.circ(-235,0,52);g.fs('#ff2d3d',INK,8);g.text('सेल्फ़ बटन',60,8,86,INK);c.restore();cross(g,305,1270,46,pop(u,t4+.35))
    elif b==5:
        bg(g,t,'#2b2b38','#7c7f93',mode=1);z=1-ramp(u,d*.72,.4);w=9*sin(t*63)*z;a=min(u,d*.76)*7
        gear(g,400+w,900-w,190,14,a,'#b98a4a');gear(g,725-w,1040+w,120,9,-a*14/9+.18,'#d9b36b')
        for i in range(8):
            p=(t*2.4+rnd(i))%1;an=rnd(i,3)*TAU
            if z>.3:g.circ(610+190*p*cos(an),985+190*p*sin(an),11*(1-p)+3);g.fill('#ffe14d')
        if z>.05:
            for i,(x,y) in enumerate(((250,620),(800,760),(300,1240))):g.text('घर्र!',x+w,y-w,100,'#ffe14d',INK,14,k=pop(u,.5+.35*i),a=z,rot=(-.15,.12,.08)[i])
        if z<1:c.rectangle(0,0,W,H);g.fill(INK,.5*(1-z))
        g.text('?',540,960,620,'#ffffff',INK,26,k=pop(u,d*.76));head(g,'पुराना स्टार्टर' if z>.5 else 'आवाज़ कहाँ गई?',u,.3 if z>.5 else d*.74,size=140)
    elif b==6:
        p2=u>d*.63;bg(g,t,'#2a0f57' if not p2 else '#06423a','#9b6bff' if not p2 else '#3ed0a0');a=t*7
        if u<d*.22:head(g,'असली राज़',u,.1,'#ffe14d',size=170)
        else:head(g,'काम 1: इंजन घुमाना' if not p2 else 'काम 2: बैटरी चार्ज',u,d*.22 if not p2 else d*.63,'#ffffff' if not p2 else '#ffe14d',size=108)
        if u>d*.22:
            f=.45 if not p2 else lerp(.45,1,ramp(u,d*.63,d*.34))
            if not p2:flow(g,540,1190,540,1000,t,'#ffd23f');flow(g,520,790,330,790,t,'#ff3d7f')
            else:flow(g,330,790,520,790,t,'#ff3d7f');flow(g,540,1000,540,1190,t,'#5dffa8')
            engine(g,215,730,.6,a);battery(g,540,1230,.72,f)
        x=lerp(540,740,ramp(u,d*.2,.35));y=lerp(900,790,ramp(u,d*.2,.35))
        if u>d*.22:c.move_to(540,1000);c.line_to(740,960);g.stroke(INK,40);c.move_to(540,1000);c.line_to(740,960);g.stroke('#ffffff',24)
        rotor(g,x,y,235,a,1);g.tag('एक ही मशीन',x if u<d*.22 else 770,1090 if u>d*.22 else 1210,66,bg='#ffffff',k=pop(u,d*.16))
    elif b==7:
        bg(g,t,'#0b2a8a','#58c4ff',mode=2)
        g.text('ISG',540,385,230,'#ffe14d',INK,20,k=pop(u,.1))
        for i,(e,h) in enumerate((('I','इंटीग्रेटेड'),('S','स्टार्टर'),('G','जनरेटर'))):
            k=pop(u,d*(.17+.09*i));c.save();c.translate(715,600+i*125);c.scale(k,k);g.rr(-290,-54,580,108,30);g.fs('#ffffff',INK,9);g.text(e,-225,6,84,'#ff3d7f');g.text(h,50,7,74,INK);c.restore()
        rotor(g,220,725,165,t*6,1)
        if u>d*.5:
            k=pop(u,d*.5);c.save();c.translate(270,1130);c.scale(k,k);gear(g,-55,0,86,10,.1,'#c9b48a');gear(g,92,45,55,7,.5,'#e0cfa8');c.restore();cross(g,290,1140,64,pop(u,d*.6))
            g.tag('गियर नहीं टकराते',270,1310,50,bg='#ffffff',k=pop(u,d*.6))
        if u>d*.76:
            k=pop(u,d*.76);c.save();c.translate(800,1130);c.scale(k,k);g.poly([(-150,-35),(-95,-35),(-30,-90),(-30,90),(-95,35),(-150,35)]);g.fs('#ffffff',INK,11)
            for i in range(4):h=(18+5*sin(t*9+i))*1;g.rr(20+i*42,-h/2,22,h,8);g.fill('#ffffff')
            c.restore();g.tag('लगभग चुप',800,1310,58,k=k)
    elif b==8:
        bg(g,t,'#a34700','#ffc65c',mode=1);head(g,'हर स्कूटर में नहीं',u,.3,size=134)
        for i,(co,dk,s) in enumerate((('#1fb8a6','#0d7f73','है'),('#8a63e8','#5a36b5','नहीं है'))):
            k=pop(u,.35+.75*i);y=830+i*430;c.save();c.translate(0,y);c.scale(1,k);g.rr(70,-265,940,370,50);g.fs('#fff6e2' ,INK,10);c.restore()
            if k>.5:
                scooter(g,370,y+78,.72,t,co,dk,0,0,0,1-i);(tick if i==0 else cross)(g,810,y-130,60,pop(u,.7+.75*i));g.text(s,810,y+20,96,INK,k=k)
    else:
        bg(g,t,'#c2185b','#ff9d5c',mode=2);on=(u*1.1)%2<1;head(g,'चालू या बंद?',u,.1,'#ffe14d',size=160)
        trendu(g,300,900,1.3,t,talk=tk);k=1;g.rr(610,690,330,440,60);g.fs('#ffffff',INK,12);g.rr(665,745,220,330,40);g.fs('#33294f',INK,9);g.rr(680,760 if on else 910,190,150,30);g.fs('#1fd07a' if on else '#ff2d3d',INK,9);g.text('ON' if on else 'OFF',775,842 if on else 992,82,'#ffffff')
        g.tag('अपना मॉडल कमेंट करो',540,1270,66,bg='#ffffff',k=pop(u,.8))
if __name__=='__main__':run('startstop',draw)
