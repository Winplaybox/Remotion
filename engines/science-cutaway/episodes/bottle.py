from kit import *
INK='#14202c';WA='#46b4f2';COLD='#7fd0ff';RED='#e8364f';HOT='#ff7a3c'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def body(g,m=0):
    """steel-free plain plastic bottle, base at y=0, 640 tall, 270 wide; m insets the wall"""
    c=g.c;w=135-m;c.new_path();c.move_to(-w+34,-m);c.curve_to(-w,-m,-w,-20-m,-w,-50);c.line_to(-w,-170);c.curve_to(-w+16,-195,-w+16,-215,-w,-240);c.line_to(-w,-390)
    c.curve_to(-w,-500,-48+m*.6,-500,-48+m*.6,-560);c.line_to(-48+m*.6,-610);c.line_to(48-m*.6,-610);c.line_to(48-m*.6,-560);c.curve_to(48-m*.6,-500,w,-500,w,-390)
    c.line_to(w,-240);c.curve_to(w-16,-215,w-16,-195,w,-170);c.line_to(w,-50);c.curve_to(w,-20-m,w,-m,w-34,-m);c.close_path()
def bottle(g,x,y,k,t,liq=WA,lev=.86,cap='#2f6fd0',rot=0,face=None):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);body(g);g.fs('#e8f7ff',INK,13);c.save();body(g,13);c.clip();yy=-600*lev;c.move_to(-140,yy)
    for i in range(15):c.line_to(-140+20*i,yy+5*sin(t*5+i*.9))
    c.line_to(140,10);c.line_to(-140,10);c.close_path();g.fill(liq)
    g.rr(-104,-400,24,150,12);g.fill('#ffffff',.6);g.rr(-104,-150,24,90,12);g.fill('#ffffff',.6);c.restore();body(g);g.stroke(INK,13);g.rr(-64,-682,128,82,14);g.fs(cap,INK,11)
    for i in range(-2,3):c.move_to(i*22,-664);c.line_to(i*22,-618)
    g.stroke(INK,5,.5)
    if face:
        for s in(-1,1):g.circ(s*48,-330,24);g.fs('#ffffff',INK,6);g.circ(s*48+5,-326,11);g.fill(INK)
        c.new_sub_path()
        if face=='happy':c.arc(0,-285,34,.1*pi,.9*pi);g.stroke(INK,9)
        elif face=='sad':c.arc(0,-235,32,1.15*pi,1.85*pi);g.stroke(INK,9)
        else:c.arc(0,-265,18,0,TAU);g.fs('#5a1410',INK,6)
    c.restore()
def half(yy):
    """half width of the bottle at height yy (units of body)"""
    if yy>-390:return 135
    if yy>-500:return lerp(66,135,(yy+500)/110)
    return 52
def drop(g,x,y,r,col='#c9f0ff',a=1):
    c=g.c;c.new_path();c.move_to(x,y-r*1.7);c.curve_to(x+r*.4,y-r,x+r,y-r*.5,x+r,y);c.arc(x,y,r,0,pi);c.curve_to(x-r,y-r*.5,x-r*.4,y-r,x,y-r*1.7);c.close_path();c.set_source_rgba(*hx(col,a));c.fill_preserve();g.stroke(INK,max(3,r*.2),a);g.circ(x-r*.3,y,r*.22);g.fill('#ffffff',a)
def dew(g,x,y,k,t,n=26,col='#c9f0ff',s=0,grow=1,slide=1,clear=0):
    """drops sitting on and sliding down the outside of the bottle"""
    for i in range(n):
        y0=-30-440*rnd(i,s+1);xx=(rnd(i,s+2)*2-1)*(half(y0)-14);r=(8+11*rnd(i,s+3))*grow
        if slide and i%4==0:y0=-470+450*((t*(.35+.3*rnd(i,s+4))+rnd(i,s+5))%1);xx=(rnd(i,s+2)*2-1)*(half(y0)-14)
        if clear and -385<y0<-190 and abs(xx)<108:continue
        if r>1:drop(g,x+xx*k,y+y0*k,r*k,col)
def mol(g,x,y,r,an,col='#ff8a5c',a=1):
    c=g.c
    for d in(-.92,.92):g.circ(x+r*1.02*cos(an+d),y+r*1.02*sin(an+d),r*.55);c.set_source_rgba(1,1,1,a);c.fill_preserve();g.stroke(INK,max(3,r*.12),a)
    g.circ(x,y,r);c.set_source_rgba(*hx(col,a));c.fill_preserve();g.stroke(INK,max(3,r*.13),a);g.circ(x-r*.3,y-r*.34,r*.22);g.fill('#ffffff',.8*a)
def mix(a,b,k):
    p,q=hx(a),hx(b);return '#%02x%02x%02x'%tuple(int(255*lerp(p[i],q[i],k)) for i in range(3))
def spark(g,x,y,r,a=1):
    g.glow(x,y,r*2.4,HOT,.6*a);g.circ(x,y,r);g.c.set_source_rgba(*hx(HOT,a));g.c.fill_preserve();g.stroke(INK,r*.2,a)
    g.poly([(x-r*.45,y+r*.1),(x+r*.2,y-r*.55),(x+r*.02,y-r*.05),(x+r*.45,y-r*.1),(x-r*.2,y+r*.55),(x-r*.02,y+r*.05)]);g.fill('#ffe14d',a)
def table(g,y,a,b):g.c.rectangle(0,y,W,H-y);g.fill(a);g.c.rectangle(0,y,W,16);g.fill(b);g.c.rectangle(0,y-6,W,10);g.fill(INK)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#ffe27a','#ff9d5c');table(g,1290,'#8c4f2c','#b56b3f')
        for i in range(12):an=i*TAU/12+t*.25;g.poly([(540,900),(540+1300*cos(an),900+1300*sin(an)),(540+1300*cos(an+.24),900+1300*sin(an+.24))]);g.fill('#ffffff',.16)
        table(g,1290,'#8c4f2c','#b56b3f');g.ell(540,1312,190+70*cl(u/3),27);g.fs('#a9e2ff',INK,8)
        z=1.28-.12*sm(u/.5);bottle(g,540,1305,z,t,lev=.86,rot=.012*sin(t*30)*(1-cl(u/.5)));dew(g,540,1305,z,t,34)
        if u<2.3:T(g,'बोतल लीक है?','#ffffff',pop(u,-.1,.25))
        else:
            # the level inside has not moved
            p=pop(u,2.3,.3);yy=1305-600*.86*z;c.move_to(270,yy);c.line_to(810,yy);c.set_dash([26,18]);g.stroke('#ff3b52',10,cl(p));c.set_dash([]);g.tag('पानी उतना ही',895,yy-60,46,bg='#ffffff',k=p)
            T(g,'एक बूंद नहीं!','#ffe14d',p,195)
    elif b==1:
        bg(g,'#3b2a7a','#1b1144');table(g,1290,'#5a3d8a','#7a57b3');f=sm((u-.55)/1.35)
        # sherbet poured from a jug through the open mouth
        x0,y0,k=470,1300,.95
        c.save();c.translate(x0,y0);c.scale(k,k);body(g);g.fs('#e8f7ff',INK,13);c.save();body(g,13);c.clip();yy=lerp(-10,-510,f);c.rectangle(-140,yy,280,520);g.fill(RED);c.move_to(-140,yy)
        if .5<u<1.95:c.new_path();c.rectangle(-13,-640,26,yy+640);g.fill(RED)
        c.new_path();g.rr(-104,-400,24,150,12);g.fill('#ffffff',.45);c.restore();body(g);g.stroke(INK,13);c.restore()
        if u<2.15:
            q=sm(u/.4)*(1-ramp(u,1.9,.25));c.save();c.translate(lerp(1250,690,q),600);c.rotate(-.95*q);g.poly([(-95,-130),(95,-130),(80,130),(-80,130)]);g.fs('#ffd9e0',INK,11);g.poly([(-90,-60 if q>.5 else -90),(90,-90),(78,122),(-78,122)]);g.fill(RED);c.new_sub_path();c.arc(98,0,62,-.45*pi,.45*pi);g.stroke(INK,30);c.new_sub_path();c.arc(98,0,62,-.45*pi,.45*pi);g.stroke('#ffd9e0',14);c.restore()
            if .5<u<1.95:c.move_to(534,606);c.curve_to(490,606,x0,640,x0,730);g.stroke(RED,24)
        dew(g,x0,y0,k,t,30,s=7,grow=ramp(u,.9,.9))
        if u>2.15:
            # tissue wipes the outside and comes away wet but white
            q=ramp(u,2.2,.35);sw=ramp(u,2.6,.7);x=lerp(1250,560,q)+(270 if u>3.2 else 0)*ramp(u,3.2,.3);y=lerp(900,1140,sw)-230*ramp(u,3.2,.3)
            c.save();c.translate(x,y);c.rotate(.05*sin(t*9));g.poly([(-120,-105),(-30,-122),(60,-100),(128,-112),(118,0),(130,100),(30,120),(-60,104),(-124,116),(-112,0)]);g.fs('#ffffff',INK,10)
            for i in range(7):
                if u>2.6+.09*i:g.ell(-75+50*(i%4)+8*rnd(i,1),-40+72*(i//4)+16*rnd(i,2),24,19);g.fill('#a9dcf5',.85)
            c.restore()
        if u<2.15:T(g,'लाल शरबत टेस्ट','#ff8b9b',pop(u,.05,.3))
        else:T(g,'बूंदें लाल नहीं!','#ffffff',pop(u,2.9,.3) if u>2.9 else 0,185)
        if 2.15<=u<2.9:T(g,'बाहर पोंछो...','#9fe3ff',pop(u,2.15,.25))
    elif b==2:
        # plain room; a magnifier shows what the air is carrying
        bg(g,'#bfe8d8','#8fcdb8');c.rectangle(0,1290,W,700);g.fill('#6d4a3a');c.rectangle(0,1282,W,12);g.fill(INK)
        g.rr(90,560,300,330,14);g.fs('#ffffff',INK,12);g.rr(118,588,244,274,8);g.fs('#8fdcff',INK,8);c.move_to(240,588);c.line_to(240,862);c.move_to(118,725);c.line_to(362,725);g.stroke(INK,8)
        g.poly([(650,1130),(1060,1130),(1040,1290),(1000,1290),(1000,1180),(710,1180),(710,1290),(670,1290)]);g.fs('#b87842',INK,11);bottle(g,860,1132,.62,t);dew(g,860,1132,.62,t,18)
        k=pop(u,.95,.35);mx=lerp(330,440,sm((u-1.1)/2.6))+30*sin(t*1.4);my=960+60*sin(t*1.9);R=235
        if u>.95:
            c.save();c.translate(mx,my);c.scale(k,k);c.move_to(R*.72,R*.72);c.line_to(R*1.28,R*1.28);g.stroke(INK,66);c.move_to(R*.72,R*.72);c.line_to(R*1.28,R*1.28);g.stroke('#ff6f86',42)
            g.circ(0,0,R);g.fs('#0e2f57',INK,40);c.save();g.circ(0,0,R-4);c.clip()
            for i in range(34):
                x=((rnd(i,1)*900+t*(120+170*rnd(i,2))*(1 if i%2 else -1)-mx)%640)-320;y=((rnd(i,3)*900+t*(90+120*rnd(i,4))*(1 if i%3 else -1)-my)%640)-320
                if i%3:g.circ(x,y,12);g.fill('#6d8bb0',.8)
                else:mol(g,x,y,27,t*3+i,'#ff5f57')
            c.restore();g.circ(0,0,R);g.stroke('#ffffff',22);c.new_sub_path();c.arc(0,0,R-46,1.1*pi,1.4*pi);g.stroke('#ffffff',15,.6);c.restore()
        if u<2.2:T(g,'पानी हवा का है!','#ffe14d',pop(u,.0,.3))
        else:T(g,'छुपा हुआ पानी','#ffffff',pop(u,2.2,.3))
        if u>2.4:g.tag('पानी के कण',215,1335,52,bg='#ffd2c9',k=pop(u,2.4))
    elif b==3:
        # close-up: cold wall on the left, vapour flies in from the right and sticks
        bg(g,'#ffb15c','#f2764a');c.rectangle(0,0,250,H);g.fill('#2a8fd6')
        for i in range(12):q=(t*.12+rnd(i,3))%1;g.circ(40+130*rnd(i,1),560+820*((rnd(i,2)+q)%1),14);g.fs('#8fd8ff',INK,5)
        c.rectangle(210,0,84,H);g.fs('#e8f7ff',INK,12);g.tag('ठंडी बोतल',160,520,46,bg='#ffffff',k=pop(u,.1));g.tag('गरम हवा',860,520,50,bg='#ffe14d',k=pop(u,.25))
        R=lerp(40,270,sm((u-.6)/3.1));cy=960
        c.save();c.rectangle(300,0,800,H);c.clip();g.ell(300,cy,R*.92,R);g.fs('#a9e2ff',INK,13);g.ell(300+R*.35,cy-R*.45,R*.16,R*.12);g.fill('#ffffff');c.restore()
        for i in range(int(4+R/17)):
            q=math.sqrt(rnd(i,21))*R*.76;an=(rnd(i,22)-.5)*pi*.8;mol(g,325+q*cos(an)+4*sin(t*5+i),cy+q*sin(an)*1.1+4*cos(t*4+i),23,i*2.2,'#4aa8ff')
        for i in range(9):
            q=(t*.62+i/9)%1;s=1-(1-q)**1.9;a0=(i%5-2)*175+40*sin(i*5);ye=cl(a0/400,-.9,.9)*R;x=lerp(1160,300+.92*math.sqrt(R*R-ye*ye),s);y=cy+lerp(a0,ye,s);co=mix('#ff5f3c','#4aa8ff',s)
            for m in range(3):
                l=(1-q)*150;c.move_to(x+50,y-18+18*m);c.line_to(x+50+l*(.6+.4*(m%2)),y-18+18*m)
            g.stroke('#ffffff',7,.8*(1-q));mol(g,x,y,31,t*(9*(1-q)+1)+i,co)
        if u<1.3:T(g,'टकराए...','#ffffff',pop(u,.0,.25))
        elif u<3.4:T(g,'सुस्त, चिपक गए','#9fe3ff',pop(u,1.3,.3))
        else:T(g,'बूंद बन गई!','#ffe14d',pop(u,3.4,.25),195)
    elif b==4:
        fl=max(0,1-u*3);bg(g,'#8a1230','#2c0616');c.rectangle(0,0,W,H);g.fill('#ffffff',fl*.8);table(g,1290,'#4a1020','#6d1a30')
        h=ramp(u,.7,2);g.glow(440,960,560,HOT,.35+.3*h+.08*sin(t*9));sh=7*sin(t*45)*fl
        bottle(g,440+sh,1300,1.12,t,mix(WA,'#ff8f8a',.8*h),face='shock' if u<1.5 else 'sad')
        dew(g,440+sh,1300,1.12,t,44,mix('#c9f0ff','#ffa04d',ramp(u,.5,.7)),s=3,slide=0,clear=1)
        g.thermo(890,1210,430,lerp(.14,.6,h),'बोतल',mix('#2f9be8','#ff4b3e',h),k=1.05*pop(u,.1,.3))
        if u<.75:T(g,'झटका!','#ffe14d',pop(u,-.05,.2),215)
        else:T(g,'बूंदें गरम करती हैं!','#ffb14a',pop(u,.75,.3))
    elif b==5:
        if u<3.2:
            # each molecule that turns liquid hands a spark of heat to the bottle
            bg(g,'#134a5c','#071f2b');table(g,1290,'#0d2f3a','#17505f');x0,y0,k=540,1300,1.15;h=ramp(u,.6,2.6);bottle(g,x0,y0,k,t,mix(WA,'#ff8f8a',.75*h))
            for i in range(14):
                s=1 if i%2 else -1;yy=-60-400*((i//2)/6.5);xe=x0+s*half(yy)*k;ye=y0+yy*k;q=(t*.62+rnd(i,2))%1
                drop(g,xe,ye+8,17+5*sin(pi*q),'#c9f0ff')
                if q<.5:z=q/.5;mol(g,lerp(x0+s*560,xe+s*24,z),ye+30*sin(z*6+i),25,t*4+i,'#ff7a5c',min(1,z*5))
                else:
                    z=(q-.5)/.5;spark(g,lerp(xe-s*10,x0+s*18,z),ye-10*z,27,min(1,(1-z)*3))
            for i,(yy) in enumerate((760,980)):
                g.arrow(170,yy+60,300,yy+60,'#ffb14a',16,.9);g.arrow(910,yy+60,780,yy+60,'#ffb14a',16,.9)
            if u<1.3:T(g,'भाप से बूंद बनी','#9fe3ff',pop(u,0,.3))
            else:T(g,'गर्मी अंदर!','#ffb14a',pop(u,1.3,.3),195)
        else:
            q=u-3.2;bg(g,'#ffd166','#f08a4b');c.rectangle(0,1240,W,800);g.fill('#7a3f22');c.rectangle(0,1234,W,12);g.fill(INK)
            f=ramp(q,.1,.7);e=ramp(q,.5,.9);ha=270*f;hb=390*e
            c.rectangle(170,1234-ha,290,ha);g.fs('#ffe9b0',INK,13);c.rectangle(620,1234-hb,290,max(1,hb));g.fs('#46b4f2',INK,13)
            for i in range(3):yy=1200-ha+50+62*i;c.move_to(215,yy);c.curve_to(270,yy-24,330,yy+24,410,yy);g.stroke('#e08a2c',12,f)
            for i in range(7):drop(g,675+85*(i%3)-20*(i//3%2),1234-hb+90+105*(i//3),24,a=e)
            g.tag('हवा से गर्मी',315,1295,50,bg='#ffffff',k=pop(q,.1));g.tag('बूंदों से गर्मी',765,1295,50,bg='#ffffff',k=pop(q,.4));g.tag('35°C और 60% से ज़्यादा नमी में',540,560,50,bg='#fff3d6',k=pop(q,.3))
            T(g,'हवा से भी ज़्यादा!','#ffffff',pop(q,.0,.3))
    elif b==6:
        bg(g,'#6fe0c0','#2a9d8f');table(g,1290,'#1d5f5a','#2f8379');x0,y0,k=460,1300,1.12;d=sm((u-.1)/.7);bottle(g,x0,y0,k,t);dew(g,x0,y0,k,t,24,s=4,grow=1-ramp(u,.3,.6),slide=0)
        # padded sleeve pulled up from below the table edge: drawn dropping over the bottle
        yy=lerp(-1150,0,d);c.save();c.translate(x0,y0+yy);c.scale(k,k);g.rr(-168,-452,336,462,44);g.fs('#ff8a5c',INK,13);c.save();g.rr(-168,-452,336,462,44);c.clip()
        for i in range(-2,12):
            for j in(-1,1):c.move_to(-168 if j>0 else 168,-500+80*i);c.line_to(168 if j>0 else -168,-332+80*i)
        g.stroke('#ffc49e',9);c.rectangle(-170,-452,340,46);g.fs('#ffe1cc',INK,8);c.restore();g.rr(-168,-452,336,462,44);g.stroke(INK,13)
        for s in(-1,1):g.circ(s*52,-250,26);g.fs('#ffffff',INK,7);g.circ(s*52+5,-246,12);g.fill(INK)
        c.new_sub_path();c.arc(0,-205,38,.1*pi,.9*pi);g.stroke(INK,10);c.restore()
        if d>.95:
            for i in range(6):
                q=(t*.8+i/6)%1;s=1 if i%2 else -1;yy=850+140*(i//2);x=(690 if s>0 else 230)+s*(230*abs(q-.5)*2-0);mol(g,x+s*10,yy,25,t*3+i,'#ff7a5c',sin(pi*q)**.4)
            g.thermo(935,1190,330,.2+.02*sin(t*4),'ठंडा',"#2f9be8",k=pop(u,1.5,.3)) if u>1.5 else None
        if u<1.35:T(g,'मोटा कवर!','#ffffff',pop(u,.05,.3),200)
        else:T(g,'देर तक ठंडा','#ffe14d',pop(u,1.35,.3),195)
    else:
        if u<2.2:
            bg(g,'#ff9ec4','#b04fd0');table(g,1290,'#5b2370','#7d3a96');g.ell(330,1318,190,26);g.fs('#a9e2ff',INK,8);bottle(g,330,1306,1.0,t);dew(g,330,1306,1.0,t,26,s=2)
            g.seetu(820,1150,1.05,t,'shock' if u<1.1 else 'ok',tk);p=pop(u,.15,.3);c.save();c.translate(790,770);c.scale(p,p);g.rr(-215,-105,430,190,50);g.fs('#ffffff',INK,11);g.poly([(20,80),(100,80),(70,150)]);g.fs('#ffffff',INK,11);c.rectangle(22,66,76,20);g.fill('#ffffff');g.text('लीक है!',0,-6,104,'#e8364f');c.restore()
            if u>1.1:
                q=pop(u,1.1,.25);c.save();c.translate(790,760);c.scale(q,q);c.move_to(-190,70);c.line_to(190,-80);g.stroke(INK,34);c.move_to(-190,70);c.line_to(190,-80);g.stroke('#ff3b52',20);c.restore()
            T(g,'उसे ये भेजो','#ffffff',pop(u,.0,.3),190)
        else:
            q=u-2.2;bg(g,'#28c3d4','#0c5f8f')
            for i in range(26):z=(t*(.16+.14*rnd(i,1))+rnd(i,2))%1;r=22+52*rnd(i,3);x=1080*rnd(i,4)+26*sin(t*2+i);y=1420-960*z;g.circ(x,y,r);g.fill('#ffffff',.18);g.circ(x,y,r);g.stroke('#ffffff',6,.8);g.circ(x-r*.35,y-r*.35,r*.17);g.fill('#ffffff',.9)
            k=pop(q,0,.35);c.save();c.translate(540,960+12*sin(t*3));c.rotate(-.1+.05*sin(t*2));c.scale(k,k);g.rr(-270,-120,540,280,110);g.fs('#ff8fb0',INK,14);g.rr(-270,-150,540,260,110);g.fs('#ffb9cd',INK,14);g.rr(-190,-95,380,150,64);g.stroke('#ff8fb0',11);g.text('साबुन',0,-14,120,'#c43d6b');c.restore()
            T(g,'कल: साबुन!','#ffe14d',k,195);g.seetu(890,1240,.62,t,'ok',tk);g.tag('फॉलो करो',290,1290,66,bg='#ff6f86',fg='#ffffff',k=pop(q,1.0))
if __name__=='__main__':run('bottle',draw)
