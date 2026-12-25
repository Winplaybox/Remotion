from kit import *
INK='#1c120d';CLAY='#c4633a';CL2='#a24a28';CL3='#e08a5a';WA='#38a9ee';HOT='#ff6a3c'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def pot(g,s=1.0,cut=0):
    """matka outline around (0,0), belly radius about 300"""
    c=g.c;c.new_sub_path();c.move_to(-125*s,-262*s);c.curve_to(-150*s,-215*s,-318*s,-150*s,-318*s,60*s);c.curve_to(-318*s,250*s,-170*s,322*s,0,322*s);c.curve_to(170*s,322*s,318*s,250*s,318*s,60*s);c.curve_to(318*s,-150*s,150*s,-215*s,125*s,-262*s);c.close_path()
def rim(g):g.rr(-165,-318,330,64,28);g.fs(CL3,INK,12)
def matka(g,x,y,k,wet=0,face=None,t=0):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);pot(g);g.fs(CLAY,INK,14);c.save();pot(g);c.clip()
    if wet:c.rectangle(-330,-60,660,400);g.fill('#7d3519',.5*wet)
    g.ell(-150,-40,60,130);g.fill('#ffffff',.16)
    for i in range(-6,7):c.move_to(i*56-28,-120);c.line_to(i*56,-85);c.line_to(i*56+28,-120)
    g.stroke('#ffe0b8',9);c.move_to(-330,-60);c.line_to(330,-60);g.stroke('#ffe0b8',9);c.restore();rim(g)
    if face:
        for s in(-1,1):
            if face=='sleepy':c.new_sub_path();c.arc(s*85,30,34,.1*pi,.9*pi);g.stroke(INK,11)
            else:g.circ(s*85,30,28);g.fs('#ffffff',INK,7);g.circ(s*85+5,34,13);g.fill(INK)
        c.new_sub_path()
        if face=='sleepy':c.arc(0,150,34,1.15*pi,1.85*pi)
        else:c.arc(0,95,46,.1*pi,.9*pi)
        g.stroke(INK,11)
    c.restore()
def cutpot(g,x,y,k,t,wcol=WA,lev=-120):
    """matka cut in half: clay wall, water inside"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);pot(g);g.fs(CLAY,INK,14);c.save();c.translate(0,6);pot(g,.84);g.fs('#ffe9cf',INK,9);pot(g,.83);c.clip();c.move_to(-320,lev)
    for i in range(33):c.line_to(-320+20*i,lev+7*sin(t*4+i*.6))
    c.line_to(320,400);c.line_to(-320,400);c.close_path();g.fill(wcol);c.restore();rim(g);c.restore()
def drop(g,x,y,r,col=WA,a=1):
    c=g.c;c.move_to(x,y-r*1.8);c.curve_to(x+r*.4,y-r,x+r,y-r*.5,x+r,y);c.arc(x,y,r,0,pi);c.curve_to(x-r,y-r*.5,x-r*.4,y-r,x,y-r*1.8);c.close_path();c.set_source_rgba(*hx(col,a));c.fill_preserve();g.stroke(INK,max(3,r*.22),a);g.circ(x-r*.3,y,r*.22);g.fill('#ffffff',a)
def spark(g,x,y,r,a=1):
    g.glow(x,y,r*2.4,HOT,.6*a);g.circ(x,y,r);c=g.c;c.set_source_rgba(*hx(HOT,a));c.fill_preserve();g.stroke(INK,r*.22,a);g.poly([(x-r*.45,y+r*.1),(x+r*.2,y-r*.55),(x+r*.02,y-r*.05),(x+r*.45,y-r*.1),(x-r*.2,y+r*.55),(x-r*.02,y+r*.05)]);g.fill('#ffe14d',a)
def vap(g,x,y,r,a=1):
    c=g.c
    for d in(-1,0,1):c.move_to(x+d*r*.8,y+r);c.curve_to(x+d*r*.8-r*.6,y+r*.3,x+d*r*.8+r*.6,y-r*.3,x+d*r*.8,y-r)
    g.stroke('#ffffff',r*.26,a)
def mix(a,b,k):
    p,q=hx(a),hx(b);return '#%02x%02x%02x'%tuple(int(255*lerp(p[i],q[i],k)) for i in range(3))
def ring(R,an):return (R*1.06*cos(an),30+R*.93*sin(an))
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#ffdf8e','#f2a24b');c.rectangle(0,1290,W,700);g.fill('#7b4a2e');c.rectangle(0,1284,W,14);g.fill(INK)
        # wooden stand and a puddle that keeps growing
        for s in(-1,1):c.move_to(540+s*190,1150);c.line_to(540+s*230,1310);g.stroke(INK,46);c.move_to(540+s*190,1150);c.line_to(540+s*230,1310);g.stroke('#9a6238',26)
        g.rr(300,1140,480,46,14);g.fs('#b87842',INK,11);g.ell(540,1325,120+75*cl(u/3),26);g.fs(WA,INK,8)
        matka(g,540,850,.94,.4+.6*ramp(u,0,1.5))
        for i in range(12):
            an=.12*pi+.76*pi*rnd(i,1);x0=540+270*cos(an)*.98;y0=700+250*rnd(i,2);q=(t*(.55+.4*rnd(i,3))+rnd(i,4))%1;yy=y0+(1120-y0)*q*q;w=290*math.sqrt(max(0,1-((yy-900)/262)**2));x=540+(x0-540)/270*w
            drop(g,x,yy,15+7*rnd(i,5),a=min(1,q*8)*(1 if q<.93 else 0))
        for i in range(2):q=(t*1.7+i*.5)%1;drop(g,540-40+80*i,lerp(1195,1318,q*q),16)
        if u<2:g.text('मटका लीक है!',540,350,175,'#ffffff',INK,21,k=1)
        else:g.text('इसीलिए ठंडा!',540,350,170,'#9fe3ff',INK,21,k=pop(u,2,.3));g.thermo(935,1080,300,lerp(.9,.3,ramp(u,2.1,1.6)),'पानी','#ff4b3e' if u<2.8 else '#2f9be8',k=.85*pop(u,2,.3))
    elif b==1:
        # inside the clay wall: water left, clay with pores, air right
        c.rectangle(0,0,W,H);g.fill('#ffe6b0');c.rectangle(0,0,310,H);g.grad('#59bdf5','#2380c4');c.fill()
        for i in range(22):q=(t*.12+rnd(i,3))%1;g.circ(20+250*rnd(i,1)+10*sin(t*3+i),560+820*((rnd(i,2)+q)%1),17);g.fs('#8fd8ff',INK,5)
        c.rectangle(300,0,480,H);g.fs(CLAY,INK,13)
        for i in range(170):
            x=325+430*rnd(i,5);y=20+1880*rnd(i,6);g.ell(x,y,15+13*rnd(i,7),10+8*rnd(i,8));g.fill(CL3 if i%3 else CL2,.75)
        P=[]
        for j in range(5):
            y0=610+165*j;P.append([(300,y0),(385,y0+45*(rnd(j,1)-.5)*2),(470,y0+50*(rnd(j,2)-.5)*2),(560,y0+55*(rnd(j,3)-.5)*2),(660,y0+45*(rnd(j,4)-.5)*2),(785,y0+20)])
        k=ramp(u,.25,.9)
        for p in P:
            c.save();c.rectangle(290,0,495*k,H);c.clip();g.poly(p,False);g.stroke(INK,50);g.poly(p,False);g.stroke('#ffe6b0',34);c.restore()
        fl=ramp(u,1.9,1.4)
        if fl>0:
            for p in P:c.save();c.rectangle(300,0,480*fl,H);c.clip();g.poly(p,False);g.stroke(WA,30);c.restore()
        for j,p in enumerate(P):
            for m in range(3):
                q=(t*.55+m/3+j*.13)%1
                if u<1.9 or q>fl:continue
                s=q*5;i=min(4,int(s));g.circ(lerp(p[i][0],p[i+1][0],s-i),lerp(p[i][1],p[i+1][1],s-i),13);g.fill('#ffffff',.85)
            if u>3:r=26*ramp(u,3+.12*j,.6)+3*sin(t*6+j);drop(g,808,p[-1][1]+14,max(1,r))
        g.tag('पानी',150,520,62,bg='#ffffff',k=pop(u,.1));g.tag('मिट्टी',540,520,62,bg='#ffd2b0',k=pop(u,.3));g.tag('हवा',930,520,62,bg='#ffffff',k=pop(u,.5))
        if u<2.3:g.text('बारीक छेद',540,340,190,'#ffffff',INK,21,k=pop(u,.1,.3))
        else:g.text('पानी रिस गया!',540,340,165,'#ffe14d',INK,21,k=pop(u,2.3,.3))
    elif b==2:
        bg(g,'#3a2a6b','#1a1238');cool=ramp(u,2.2,3);x0,y0,k=540,960,1.13;cutpot(g,x0,y0,k,t,mix('#e8a08a',WA,cool),-110)
        for i in range(12):
            an=lerp(-.12*pi,1.12*pi,(i+.5)/12);X,Y=ring(300,an);X=x0+X*k;Y=y0+Y*k;drop(g,X,Y+8,15);q=(t*.55+rnd(i,2))%1
            r=360+170*q;Xv,Yv=ring(r,an);Xv=x0+Xv*k;Yv=y0+Yv*k-130*q*q;Xv=cl(Xv,40,1040)
            vap(g,Xv,Yv,24,sin(pi*q)*.95)
            if u>1.9:
                # heat leaves the water together with the vapour
                q2=(t*.5+rnd(i,7))%1
                if q2<(u-1.9)*1.2:
                    r=lerp(90,430,q2);Xh,Yh=ring(r,an);spark(g,cl(x0+Xh*k,45,1035),y0+Yh*k-60*max(0,q2-.7),30,sin(pi*q2)**.45*(1-.2*cool))
        n=round(lerp(35,28,cool))
        if u<1.9:g.text('भाप बनकर उड़ा',540,340,155,'#ffffff',INK,20,k=pop(u,.05,.3))
        elif u<4.4:g.text('गर्मी भी ले गया',540,340,155,'#ffb14a',INK,20,k=pop(u,1.9,.3))
        else:g.text('गर्मी का चोर!',540,340,175,'#ffe14d',INK,21,k=pop(u,4.4,.3))
        if u>2.1:g.tag('गर्मी अंदर से बाहर',540,1010,50,bg='#ffe0c8',k=pop(u,2.1)*(1-ramp(u,3.4,.2)))
    elif b==3:
        c.rectangle(0,0,W,H);g.grad('#ffb04d','#ffe9a8',0,1300);c.fill();g.glow(850,640,420,'#fff2a0',.9)
        for i in range(12):an=i*TAU/12+t*.5;c.move_to(850+110*cos(an),640+110*sin(an));c.line_to(850+(150+12*sin(t*6+i))*cos(an),640+(150+12*sin(t*6+i))*sin(an))
        g.stroke('#ff8a2b',15);g.circ(850,640,88);g.fs('#ffd23f',INK,11)
        # generic old-city skyline
        for i,(x,w,h) in enumerate(((0,170,330),(160,150,220),(300,190,400),(480,150,260),(620,180,340),(790,140,230),(920,180,300))):
            c.rectangle(x,1200-h,w,h+10);g.fs(('#d9774a','#c56a55','#e39a5b')[i%3],INK,8)
            for a in range(2):
                for d in range(int(h/110)):g.rr(x+28+a*(w-90),1200-h+36+100*d,34,52,17);g.fs('#7a3a2a',INK,5)
        c.rectangle(0,1200,W,800);g.fs('#a8673f',INK,11)
        matka(g,540,1080,.62,1,'happy',t);k=ramp(u,2.4,1.9);n=round(lerp(35,28,k))
        for i in range(6):q=(t*.6+i/6)%1;vap(g,540+(-1 if i%2 else 1)*(215+60*q),1080-150*q-30*(i%3),20,sin(pi*q))
        g.thermo(130,1230,330,.86,'हवा 35°',k=.95);g.thermo(930,1230,330,lerp(.86,.5,k),'पानी %d°'%n,mix('#ff4b3e','#2f9be8',k),k=.95)
        if u<2.6:g.text('कोलकाता, 35°',540,340,160,'#ffffff',INK,20,k=pop(u,.05,.3))
        elif u<5.1:g.text('7° तक ठंडा!',540,340,185,'#9fe3ff',INK,21,k=pop(u,2.6,.3))
        else:g.text('बिजली: ज़ीरो!',540,340,170,'#ffe14d',INK,21,k=pop(u,5.1,.3))
    elif b==4:
        bg(g,'#4a6780','#22364a');c.rectangle(0,1300,W,700);g.fill('#3a4b3a')
        for i in range(70):q=(t*1.5+rnd(i,1))%1;x=1150*rnd(i,2)-20;y=430+900*q;c.move_to(x,y);c.line_to(x-13,y+52);g.stroke('#a9d8f5',6,.7)
        for x,s in((120,1),(470,1.25),(860,1.1)):g.puff(x+14*sin(t+x),500,105*s,1,'#8ea3b5')
        matka(g,540,1090,.74,1,'sleepy',t)
        for i in range(3):q=(t*.4+i/3)%1;g.text('z',760+90*q,930-170*q,70+int(3*i)*10,'#ffffff',INK,9,k=.6+.6*q,a=sin(pi*q))
        k=ramp(u,2.5,.6)
        for i in range(46):
            x=40+1000*rnd(i,3)+9*sin(t*4+i);y=600+700*rnd(i,4)+9*cos(t*3+i)
            if abs(x-540)<270 and y>830:continue
            q=pop(u,2.5+.8*rnd(i,5),.25)
            if u>2.5+.8*rnd(i,5):drop(g,x,y,13*q)
        if u>3.2:
            for s in(-1,1):
                h=abs(sin(u*4.5));X=540+s*(255+45*h);vap(g,X,1080,30);g.text('जगह नहीं',540+s*330,1200,50,'#ffffff',INK,9)
                c.move_to(540+s*375,985);c.line_to(540+s*375,1150);g.stroke('#ff5a4d',16)
        if u<2.6:g.text('बारिश में सुस्त',540,335,160,'#ffffff',INK,20,k=pop(u,.05,.3))
        else:g.text('हवा पहले से गीली',540,335,140,'#9fe3ff',INK,20,k=pop(u,2.6,.3))
    elif b==5:
        # slide the pot from a stuffy corner to the shade of a tree
        k=sm((u-.35)/1.0);c.save();c.translate(-1080*k,0);c.rectangle(0,0,1090,H);g.fill('#6b5a7d');g.poly([(0,0),(230,420),(230,1250),(0,1400)]);g.fill('#57486a');c.rectangle(0,1250,1090,800);g.fill('#46395a');c.move_to(230,420);c.line_to(230,1250);c.line_to(1090,1250);g.stroke(INK,9)
        g.rr(620,560,300,330,12);g.fs('#8a6242',INK,12);c.move_to(770,560);c.line_to(770,890);g.stroke(INK,10);c.restore()
        c.save();c.translate(1080*(1-k),0);c.rectangle(0,0,W,H);g.grad('#8fdcff','#e6f9d8',0,1250);c.fill();c.rectangle(0,1250,W,800);g.fs('#6fbf5a',INK,10)
        g.poly([(800,1260),(830,850),(900,850),(940,1260)]);g.fs('#8a5a34',INK,11);sw=14*sin(t*3)
        for x,y,r in((640,700,150),(800,610,185),(970,690,160),(860,780,150)):g.circ(x+sw,y,r);g.stroke(INK,22)
        for x,y,r in((640,700,150),(800,610,185),(970,690,160),(860,780,150)):g.circ(x+sw,y,r);g.fill('#3f9f4a')
        g.ell(560,1290,400,46);g.fill('#2f7a3d',.6);c.restore()
        matka(g,lerp(540,470,k),1050,.72,1,'sleepy' if k<.6 else 'happy',t)
        if k>.8:
            for i in range(7):
                q=(t*.8+i/7)%1;y=600+100*i;x=-250+1500*q;c.move_to(x,y);c.curve_to(x+80,y-34,x+150,y+34,x+240,y);g.stroke('#ffffff',13,.95*sin(pi*q))
            for i in range(5):q=(t*.7+i/5)%1;vap(g,640+330*q,1010-150*q-25*(i%3),23,sin(pi*q))
        if k<.5:g.text('बंद कोना?',540,340,190,'#ffffff',INK,21,k=pop(u,.02,.25))
        else:g.text('छाँव + हवा',540,340,190,'#ffe14d',INK,21,k=pop(u,.9,.3))
    else:
        if u<2.1:
            bg(g,'#ff9f8a','#d9567a');c.rectangle(0,1300,W,700);g.fill('#6a2745');matka(g,350,1010,.8,1,'happy',t)
            # ladle pours into a steel glass
            f=cl(u/1.7);g.poly([(690,1010),(910,1010),(880,1300),(720,1300)]);g.fs('#dfe8ef',INK,12);c.save();g.poly([(704,1022),(896,1022),(870,1288),(730,1288)]);c.clip();c.rectangle(690,1288-230*f,230,300);g.fill(WA);c.restore()
            c.move_to(700,780);c.curve_to(780,780,800,830,800,900);c.line_to(800,1280-220*f);g.stroke(INK,40);c.move_to(700,780);c.curve_to(780,780,800,830,800,900);c.line_to(800,1280-220*f);g.stroke(WA,24)
            c.move_to(700,760);c.line_to(960,640);g.stroke(INK,34);c.move_to(700,760);c.line_to(960,640);g.stroke('#c9d3dc',18);c.new_sub_path();c.arc(660,740,72,-.1*pi,.95*pi);c.close_path();g.fs('#c9d3dc',INK,11)
            g.text('मटके वाले को भेजो',540,340,132,'#ffffff',INK,20,k=pop(u,.05,.3))
        else:
            bg(g,'#1e6fb8','#0b2350');k=pop(u,2.1,.35);bob=16*sin(t*3);c.rectangle(0,900,W,1100);g.fill('#2f9be8',.75);c.save();c.translate(540,1030+bob);c.rotate(.07*sin(t*2));c.scale(.8*k,.8*k)
            g.poly([(-200,-150),(60,-210),(215,-120),(215,190),(-40,260),(-200,170)]);g.fs('#d8f4ff',INK,14);g.poly([(-200,-150),(60,-210),(215,-120),(-45,-55)]);g.fs('#ffffff',INK,9);c.move_to(-45,-55);c.line_to(-40,260);g.stroke(INK,9);g.rr(-165,-70,26,150,13);g.fill('#ffffff',.9);c.restore()
            c.move_to(0,900)
            for i in range(28):c.line_to(40*i,900+12*sin(t*4+i*.7))
            c.line_to(W,H);c.line_to(0,H);c.close_path();g.fill('#2f9be8',.45);g.text('कल: बर्फ!',540,340,195,'#ffe14d',INK,21,k=k);g.seetu(900,1230,.6,t,'ok',tk);g.tag('फॉलो करो',250,1320,66,bg='#ff6f86',fg='#ffffff',k=pop(u,3.1))
if __name__=='__main__':run('matka',draw)
