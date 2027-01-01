from kit import *
INK='#1a1424';TEA='#c8692c';HOT='#ff5a36';SIL='#dfe7ef'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def body(g,w,h,nw,sh,top,r=40):
    """bottle outline centred on x=0: bottom at y=h, neck half-width nw starting at y=top"""
    c=g.c;c.new_sub_path();c.move_to(-nw,top);c.line_to(-nw,top+sh*.35);c.curve_to(-nw,top+sh*.8,-w,top+sh*.7,-w,top+sh*1.5);c.line_to(-w,h-r);c.curve_to(-w,h,-w+r*.3,h,-w+r,h);c.line_to(w-r,h);c.curve_to(w-r*.3,h,w,h,w,h-r);c.line_to(w,top+sh*1.5);c.curve_to(w,top+sh*.7,nw,top+sh*.8,nw,top+sh*.35);c.line_to(nw,top)
def shell(g,x,y,k,col='#e4574f'):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);body(g,190,430,92,120,-330);c.close_path();g.fs(col,INK,14);g.rr(-150,-120,30,430,15);g.fill('#ffffff',.35);g.rr(-190,120,380,46,0);g.fs('#ffd9a0',INK,9);cap(g,0);c.restore()
def cap(g,dy=0):g.rr(-104,-462+dy,208,140,30);g.fs('#3b4254',INK,12);[g.stroke('#6d768c',7) for i in range(5) if not (g.c.move_to(-70+35*i,-435+dy),g.c.line_to(-70+35*i,-350+dy))[0]]
def section(g,x,y,k,t,tea=.8,air=0,capk=1,liq=TEA,sil=1,vac='#120e2b',steam=1):
    """thermos cut in half: outer wall, gap, inner bottle, joined only at the neck"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    body(g,190,430,92,120,-330);c.close_path();g.fs(vac,INK,20);body(g,180,420,84,120,-330);c.close_path();c.save();c.set_source_rgba(*hx(SIL if sil else '#a9b4c2'));c.set_line_width(12);c.stroke();c.restore()
    if air>0:
        for i in range(60):
            s=-1 if i%2 else 1;yy=lerp(-90,395,rnd(i,1));q=cl(1.35*(1-air)-.35*rnd(i,3));xx=s*(147+20*sin(t*5+i)*.6);yy=lerp(yy,560,q*q);xx=lerp(xx,0,q*q) if yy>398 else xx
            if yy<540:g.circ(xx,yy,9);g.fill('#8fe0ff',1 if q<.8 else (1-q)*5)
    body(g,122,365,58,105,-330);c.close_path();g.fs('#fff6e6',INK,18);c.save();body(g,116,360,54,105,-330);c.close_path();c.clip();yy=360-640*tea;c.move_to(-200,yy)
    for i in range(21):c.line_to(-200+20*i,yy+6*sin(t*4+i*.7))
    c.line_to(200,400);c.line_to(-200,400);c.close_path();g.fill(liq)
    for i in range(10):q=(t*.35+rnd(i,6))%1;g.circ(-85+170*rnd(i,7),350-(350-yy)*q,7);g.fill('#ffffff',.35*sin(pi*q))
    c.restore();body(g,122,365,58,105,-330);g.stroke(SIL if sil else '#a9b4c2',9)
    for s in(-1,1):c.move_to(s*92,-330);c.line_to(s*58,-330);g.stroke(INK,20)
    if capk>0:
        dy=-130*(1-capk);g.rr(-52,-352+dy,104,76,14);g.fs('#e9b878',INK,10);cap(g,dy)
    c.restore()
def heat(g,x,y,k,t,mood='ok',leg=1):
    """little hot character"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    if leg:
        for s in(-1,1):c.move_to(s*20,50);c.line_to(s*20+16*sin(t*12+s*1.5),92);g.stroke(INK,12)
    g.glow(0,0,130,HOT,.5);c.move_to(0,-96);c.curve_to(20,-50,66,-30,62,20);c.curve_to(58,72,-58,72,-62,20);c.curve_to(-62,-20,-26,-30,0,-96);c.close_path();g.fs(HOT,INK,9)
    for s in(-1,1):g.circ(s*22,6,14);g.fs('#ffffff',INK,4);g.circ(s*22+5,8,6);g.fill(INK)
    if mood=='ok':c.new_sub_path();c.arc(0,26,16,.1*pi,.9*pi);g.stroke(INK,7)
    else:g.ell(0,40,11,13);g.fill(INK)
    c.restore()
def ray(g,x0,y0,x1,y1,t,col,w=12,a=1):
    L=math.hypot(x1-x0,y1-y0);an=math.atan2(y1-y0,x1-x0);c=g.c
    if L<12:return
    c.save();c.translate(x0,y0);c.rotate(an);c.move_to(0,0);n=int(L/8)
    for i in range(1,n):c.line_to(i*8,17*sin(i*.62-t*14))
    g.stroke(col,w,a);c.move_to(L+14,0);c.line_to(L-22,-24);c.line_to(L-22,24);c.close_path();g.fill(col,a);c.restore()
def lock(g,x,y,k,op=0):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);c.move_to(-70,0);c.line_to(-70,-90);c.new_sub_path();c.arc(0,-90,70,pi,TAU);c.move_to(70,-90);c.line_to(70,0);g.stroke(INK,46);c.move_to(-70,0);c.line_to(-70,-90);c.new_sub_path();c.arc(0,-90,70,pi,TAU);c.move_to(70,-90);c.line_to(70,0);g.stroke('#c9d3dc',24)
    g.rr(-125,-20,250,210,30);g.fs('#ffc53d',INK,13);g.circ(0,65,28);g.fill(INK);g.poly([(-14,75),(14,75),(22,135),(-22,135)]);g.fill(INK);c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#ffe0a3','#f0935a');c.rectangle(0,1340,W,700);g.fill('#6d3f2c');k=sm((u-.05)/1.1)
        section(g,540,900,.98,t,.75,0,1)
        # front half slides away
        c.save();c.rectangle(0,0,W,1340);c.clip();c.translate(760*k,-40*k);c.rotate(.18*k);shell(g,540,900,.98);c.restore()
        if u<1.1:c.move_to(540,430);c.line_to(540,1330);g.stroke('#ffffff',9,1-k)
        if u<1.5:g.text('चाय गरम कौन रखे?',540,350,132,'#ffffff',INK,19)
        else:
            g.text('कुछ भी नहीं!',540,350,185,'#ffe14d',INK,21,k=pop(u,1.5,.3));p=.5+.5*sin(t*9)
            for s in(-1,1):g.rr(540+s*151-26,880,52,390,24);g.stroke('#ffe14d',9,p)
            g.arrow(200,1000,345,1040,'#e3342b',15);g.arrow(880,1000,735,1040,'#e3342b',15)
    elif b==1:
        bg(g,'#cfeaf7','#6fa8cf');c.rectangle(0,1345,W,700);g.fill('#39506b');air=1 if u<2.4 else 1-ramp(u,2.4,1.8);section(g,540,880,.92,t,.7,max(air,.02),1)
        if u<2.3:
            g.text('बोतल में बोतल',540,340,150,'#ffffff',INK,20,k=pop(u,.1));g.tag('बाहर वाली',190,770,54,bg='#ffffff',k=pop(u,.35));g.arrow(190,820,335,900,'#e3342b',13,ramp(u,.4,.3));g.tag('अंदर वाली',890,820,54,bg='#ffd23f',k=pop(u,.9));g.arrow(860,870,640,960,'#e3342b',13,ramp(u,1,.3))
        else:
            g.text('हवा बाहर!' if u<3.7 else 'लगभग खाली',540,340,170,'#9fe8ff' if u<3.7 else '#ffe14d',INK,20,k=pop(u,2.3 if u<3.7 else 3.7,.35));g.tag('हवा',190,1080,56,bg='#8fe0ff',k=pop(u,2.4)*(1-ramp(u,3.5,.2))+.001)
            if u>3.7:g.tag('वैक्यूम',190,1080,62,bg='#ffe14d',k=pop(u,3.7));g.arrow(270,1080,365,1080,'#e3342b',13)
        g.tag('असली थर्मस मत काटना!',540,1318,46,bg='#ff9d8f',k=pop(u,.6))
    elif b==2:
        # a walk over stepping stones (air) vs a cliff (vacuum)
        c.rectangle(0,0,W,920);g.grad('#bfe9ff','#7cc3e6',0,920);c.fill();c.rectangle(0,920,W,1000);g.grad('#1b1440','#0a0719',920,1500);c.fill();c.rectangle(0,912,W,16);g.fill('#ffffff')
        for yy,co in((790,'#d98b4a'),(1240,'#d98b4a')):
            g.rr(-40,yy,250,90 if yy<900 else 140,16);g.fs(co,INK,11);g.rr(870,yy,260,90 if yy<900 else 140,16);g.fs('#a7b7c8',INK,11)
        for i in range(6):yy=815+9*sin(t*5+i*2);g.circ(262+112*i,yy,34);g.fs('#ffffff',INK,8)
        q=cl(u/2.0);x=lerp(90,960,q);heat(g,x,700-26*abs(sin(x/112*pi)),.95,t)
        x=lerp(60,172,ramp(u,.2,.8));sh=ramp(u,1.1,.3);heat(g,x+4*sin(t*30)*sh,1150,.95,t if u<1.1 else 0,'ok' if u<1.1 else 'shock')
        for i in range(24):g.circ(230+620*rnd(i,1),960+330*rnd(i,2),3);g.fill('#ffffff',.5)
        g.tag('हवा हो तो',540,545,58,bg='#ffffff',k=pop(u,.1));g.tag('वैक्यूम',540,1090,62,bg='#ffe14d',k=pop(u,.6));g.text('गर्मी फँस गई!' if u>1.2 else 'गर्मी चली...',540,370,165,'#ffffff' if u<=1.2 else '#ffe14d',INK,20,k=pop(u,1.2 if u>1.2 else .05,.3))
    elif b==3:
        bg(g,'#1b1440','#0a0719');c.rectangle(0,0,300,H);g.fill(TEA);g.glow(80,950,420,'#ffb066',.5)
        for i in range(16):g.circ(20+240*rnd(i,1)+8*sin(t*13+i),560+780*rnd(i,2)+8*cos(t*12+i),19);g.fs('#ffb066',INK,5)
        c.rectangle(290,0,34,H);g.fs('#fff6e6',INK,9);c.rectangle(860,0,46,H);g.fs('#f3f8fc',INK,10);c.rectangle(906,0,200,H);g.fill('#e4574f');c.rectangle(872,0,12,H);g.fill('#b9cbdc')
        sh=(t*500)%2600;c.save();c.rectangle(862,0,42,H);c.clip();g.poly([(850,sh-300),(920,sh-380),(920,sh-240),(850,sh-160)]);g.fill('#ffffff');c.restore()
        for i in range(4):
            y=640+185*i;p=((u-.3-.22*i)*.62)%1 if u>.3+.22*i else -1
            if p<0:continue
            if u<2 and p<.5 or u>=2 and p<.5:k=p/.5;x1=lerp(340,838,k);ray(g,max(340,x1-300),y-40+40*max(0,(x1-300-340)/498),x1,y-40+40*(x1-340)/498,t,HOT)
            else:
                k=(p-.5)/.5;x1=lerp(838,345,k);g.glow(860,y,120,'#ffffff',.8*(1-k));ray(g,min(838,x1+300),y+40*(838-min(838,x1+300))/498,x1,y+40*(838-x1)/498,t,'#ffb14a')
        g.tag('चाय',150,520,58,bg='#ffd9a0',k=pop(u,.1));g.tag('चमकीली दीवार',800,1335,54,bg='#ffffff',k=pop(u,2));g.text('किरण बनकर भागी' if u<2.3 else 'शीशे ने लौटा दी!',540,350,130,'#ffffff' if u<2.3 else '#ffe14d',INK,20,k=pop(u,.1 if u<2.3 else 2.3,.35))
    elif b==4:
        bg(g,'#d9d2f2','#8f86c9');c.rectangle(0,1300,W,700);g.fill('#5a3d2b');c.rectangle(0,1290,W,22);g.fill(INK)
        for yy in(760,):
            g.rr(60,yy,270,20,6);g.fs('#8a5a3a',INK,8)
            for i,co in enumerate(('#7bc67e','#ff9d5c','#6db2ff')):g.poly([(95+80*i,yy-90),(115+80*i,yy-90),(115+80*i,yy-55),(140+80*i,yy-4),(70+80*i,yy-4),(95+80*i,yy-55)]);g.fs(co,INK,7)
        fill=.25+.55*ramp(u,2,1.8)
        section(g,540,900,.86,t,fill,0,0,'#a9e6ff')
        if 1.9<u<4:
            for w,co in((44,INK),(28,'#a9e6ff')):c.move_to(770,560);c.curve_to(650,535,545,560,540,660);c.line_to(540,1000);g.stroke(co,w)
        g.poly([(740,505),(965,470),(1005,630),(775,625)]) if 1.6<u<4.2 else None
        if 1.6<u<4.2:g.fs('#c9d3dc',INK,11)
        if u>2:
            for i in range(12):q=(t*.35+i/12)%1;s=-1 if i%2 else 1;g.puff(540+s*(60+230*q),600+430*q*q,34+30*q,.55*sin(pi*q))
        if u<2:
            kk=pop(u,.2);g.c.save();c.translate(870,1170);c.scale(kk,kk);g.rr(-85,-70,170,150,34);g.fs('#ffffff',INK,11);g.circ(100,0,40);g.stroke(INK,14);g.ell(0,-66,82,20);g.fs(TEA,INK,9);c.restore()
            q=pop(u,.75)
            if u>.75:
                for s in(-1,1):c.move_to(870-105*q,1170-105*q*s);c.line_to(870+105*q,1170+105*q*s)
                g.stroke('#e3342b',24)
        g.text('चाय के लिए नहीं!' if u<2.1 else 'सन 1892',540,350,150 if u<2.1 else 190,'#ffffff' if u<2.1 else '#ffe14d',INK,20,k=pop(u,.1 if u<2.1 else 2.1,.35));g.tag('बेहद ठंडी तरल गैस',540,1325,56,bg='#a9e6ff',k=pop(u,2.8)) if u>2.8 else 0
    elif b==5:
        bg(g,'#3b2350','#170d24');z=1+.55*ramp(u,1.7,.9);c.save();c.translate(540,760);c.scale(z,z);c.translate(-540,-lerp(760,620,ramp(u,1.7,.9)));section(g,540,900,.9,t,.8,0,1)
        k=ramp(u,1.9,.4)
        for i in range(8):
            q=(t*.55+i/8)%1;s=-1 if i%2 else 1;x=540+s*(30+190*max(0,q-.35)*1.4);y=700-230*min(1,q*1.6)+(-40*max(0,q-.6));
            if k>0:g.glow(x,y,46,HOT,.9*k*sin(pi*q));g.circ(x,y,13);g.fill('#ffb14a',k*sin(pi*q))
        c.restore()
        if u<1.7:g.text('फिर ठंडी क्यों?',540,350,155,'#ffffff',INK,20,k=pop(u,.05,.3));g.thermo(900,1180,330,lerp(.9,.5,ramp(u,.2,1.4)),'चाय',k=.9)
        else:
            g.text('चोर रास्ता!',540,350,180,'#ffe14d',INK,20,k=pop(u,1.7,.3))
            if u>2.7:g.tag('ढक्कन',200,690,62,bg='#ffb14a',k=pop(u,2.7));g.arrow(290,690,395,650,'#ffe14d',14)
            if u>3.2:g.tag('गर्दन',890,960,62,bg='#ffb14a',k=pop(u,3.2));g.arrow(815,925,680,850,'#ffe14d',14)
    else:
        if u<2.1:
            bg(g,'#ffd0dc','#ee7f9b');c.rectangle(0,1330,W,700);g.fill('#6b2a45');shell(g,400,900,.9)
            for s in(-1,1):g.circ(400+s*52,850,19);g.fill(INK)
            c.new_sub_path();c.arc(400,885,38,.1*pi,.9*pi);g.stroke(INK,11);g.seetu(800,1180,.95,t,'steam',tk)
            k=ramp(u,.3,1.1);x=lerp(620,980,k);y=lerp(860,640,k);c.save();c.translate(x,y);c.rotate(-.3);g.poly([(-110,20),(110,-60),(40,90),(0,40)]);g.fs('#ffffff',INK,10);c.move_to(0,40);c.line_to(110,-60);g.stroke(INK,8);c.restore()
            g.text('दोस्त को भेजो',540,360,155,'#ffffff',INK,20,k=pop(u,.05,.3))
        else:
            bg(g,'#2a3f7a','#101a3a');g.glow(540,900,520,'#ffc53d',.4);k=pop(u,2.1,.3);lock(g,540+5*sin(t*30)*(u<2.6),880,1.75*k);q=ramp(u,2.7,.9);c.move_to(540,560);c.line_to(540,560+680*q);c.set_dash([34,22]);g.stroke('#ffffff',11);c.set_dash([])
            g.text('कल: ताला!',540,360,185,'#ffe14d',INK,20,k=k);g.seetu(880,1230,.62,t,'ok',tk);g.tag('फॉलो करो',300,1280,66,bg='#ff6f86',fg='#ffffff',k=pop(u,3.2))
if __name__=='__main__':run('thermos',draw)
