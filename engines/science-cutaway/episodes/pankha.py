from kit import *
INK='#1c2541'
def wall(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def cfan(g,x,y,L,a,rod=70,col='#f4efe6'):
    """ceiling fan seen from the side: blades foreshorten as they turn"""
    c=g.c;hy=y+rod;c.move_to(x,y);c.line_to(x,hy);g.stroke(INK,L*.11);c.move_to(x,y);c.line_to(x,hy);g.stroke('#8d99ae',L*.05)
    B=sorted((sin(a+k*TAU/3),cos(a+k*TAU/3)) for k in range(3))
    def blade(s,q):
        ex=x+q*L;ey=hy+s*L*.13;px=x+q*L*.24;py=hy+s*L*.03;w=L*.045+L*.05*abs(s);g.poly([(px,py-w*.6),(ex,ey-w),(ex,ey+w),(px,py+w*.6)]);g.fs(col,INK,6)
    for s,q in B:
        if s<0:blade(s,q)
    g.ell(x,hy,L*.27,L*.15);g.fs('#e07a5f',INK,7);g.ell(x,hy+L*.05,L*.15,L*.08);g.fs('#f2cc8f',INK,5)
    for s,q in B:
        if s>=0:blade(s,q)
def breeze(g,x,y,w,h,t,n=6,a=.8,col='#ffffff'):
    for i in range(n):
        p=(t*.8+rnd(i,3))%1;xx=x-w/2+w*(i+.5)/n;yy=y+h*p
        g.c.move_to(xx,yy);g.c.curve_to(xx+18,yy+25,xx-18,yy+50,xx,yy+76);g.stroke(col,8,a*sin(pi*p))
def heat(g,x,y,r,t,i=0,a=1):
    c=g.c;c.move_to(x-r*.5,y+r)
    for s,(dx,w) in enumerate(((-.7,1),(0,1.25),(.7,1))):
        q=r*w;c.move_to(x+dx*r,y+q);c.curve_to(x+dx*r+r*.55,y+q*.35,x+dx*r-r*.55,y-q*.35,x+dx*r+6*sin(t*6+i),y-q);g.stroke('#ff5a2e',max(5,r*.24),a)
def boy(g,x,y,k,t,mood=1,shirt='#3d9be9',arm=0):
    """round-headed cartoon kid, feet at y"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);sk='#c98b5e'
    for d in(-1,1):g.rr(d*38-24,-150,48,140,18);g.fs('#33415c',INK,8);g.ell(d*46,-6,38,18);g.fs('#7a4a2a',INK,7)
    for d in(-1,1):
        yy=-190-arm*150*(d>0);c.move_to(d*74,-300);c.line_to(d*140,yy);g.stroke(INK,52);c.move_to(d*74,-300);c.line_to(d*140,yy);g.stroke(sk,36)
    g.rr(-88,-340,176,210,54);g.fs(shirt,INK,9);g.rr(-24,-366,48,50,10);g.fs(sk,INK,7)
    g.circ(-108,-460,22);g.fs(sk,INK,7);g.circ(108,-460,22);g.fs(sk,INK,7);g.circ(0,-462,108);g.fs(sk,INK,9)
    c.new_sub_path();c.arc(0,-468,112,pi*1.02,pi*1.98);c.curve_to(70,-520,20,-500,-20,-520);c.curve_to(-50,-500,-90,-500,-110,-476);c.close_path();g.fs('#22181c',INK,7)
    bl=.1 if t%2.7<.12 else 1
    for d in(-1,1):
        if mood==2:c.new_sub_path();c.arc(d*40,-446,17,pi,TAU);g.stroke(INK,8)
        else:g.ell(d*40,-450,13,17*bl);g.fill(INK)
    if mood:c.new_sub_path();c.arc(0,-428,32,.15*pi,.85*pi);g.stroke(INK,9)
    else:c.new_sub_path();c.arc(0,-388,26,1.15*pi,1.85*pi);g.stroke(INK,9);[(g.ell(q[0],q[1]+10*sin(t*3+q[0]),8,13),g.fs('#7fd8ff',INK,4)) for q in((-72,-480),(76,-470))]
    c.restore()
def rooms(g,t,u):
    wall(g,'#fbe7c6','#f0b67f')
    for x0,co,on in((40,'#a8dadc',1),(550,'#f7d1cd',0)):
        g.rr(x0,650,490,690,10);g.fs(co,INK,14);g.c.rectangle(x0+7,1270,476,64);g.fill('#b08968');xx=x0+245
        cfan(g,xx,657,195,t*13 if on else .5)
        if on:breeze(g,xx,790,360,300,t,6,.75)
        g.tag('पंखा चालू' if on else 'पंखा बंद',xx,598,58,bg='#ffd23f' if on else '#ffffff')
def tick(g,x,y,k,ok):
    if k<=0:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.circ(0,0,74);g.fs('#2a9d5c' if ok else '#e3342b','#ffffff',10)
    if ok:c.move_to(-32,2);c.line_to(-8,28);c.line_to(36,-26)
    else:c.move_to(-26,-26);c.line_to(26,26);c.move_to(26,-26);c.line_to(-26,26)
    g.stroke('#ffffff',17);c.restore()
def skin(g,y,t,cool=0):
    c=g.c
    def edge(dy):
        c.move_to(-20,H)
        for i in range(37):x=-20+i*32;c.line_to(x,y+dy+10*sin(i*.9))
        c.line_to(W+20,H);c.close_path()
    edge(0);g.fs('#d39a6c',INK,10);edge(70);g.fill('#e8836b');edge(200);g.fill('#c95f55')
    if cool:edge(0);g.fill('#6fb7e8',.38*cool)
def quilt(g,dx,t,lift=0):
    c=g.c;c.save();c.translate(dx,-lift);c.rotate(-.0002*lift);top=[(i*60-30,800+16*sin(i*1.1+t*2)) for i in range(20)]
    c.move_to(-40,1078);[c.line_to(*p) for p in top];c.line_to(W+40,1078);c.close_path();c.set_source_rgba(*hx('#ff9f5a',.88));c.fill_preserve();g.stroke('#b5441f',10);c.save();c.move_to(-40,1078);[c.line_to(*p) for p in top];c.line_to(W+40,1078);c.close_path();c.clip()
    for i in range(-3,12):
        for d in(-1,1):
            c.move_to(i*130+(0 if d>0 else 200),830);c.line_to(i*130+(200 if d>0 else 0),1060);c.set_dash([22,20]);g.stroke('#fff0d0',6,.75);c.set_dash([])
    c.restore()
    for i in range(20):g.circ(60+960*rnd(i,5)+10*sin(t*2+i),850+190*rnd(i,6)+9*cos(t*2.3+i),11);g.fs('#8fe0ff','#2b6f94',4)
    c.restore()
def sweat(g,x,y,r,hl=1):
    c=g.c;c.move_to(x-r,y);c.curve_to(x-r,y-r*1.25,x+r,y-r*1.25,x+r,y);c.close_path();g.fs('#7fd8ff','#1f5f8b',7);g.ell(x-r*(.35 if hl else .62),y-r*(.5 if hl else .42),r*(.16 if hl else .07),r*(.24 if hl else .15));g.fill('#ffffff',.85)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b in(0,1):
        rooms(g,t,u)
        if b==0:
            g.text('कौन सा ठंडा?',540,370,165,'#ffffff',INK,20,k=.85+.15*pop(t,0,.25))
            for i,x in enumerate((285,795)):g.text('?',x,1060+14*sin(t*5+i),300,'#ffffff',INK,20,k=pop(u,1.2+i*1))
        else:
            up=ramp(u,5,1.4);g.thermo(285,1240,270,.62+.07*up,'32°C' if up<.5 else '32°C से ज़्यादा',k=pop(u,.5));g.thermo(795,1240,270,.62,'32°C',k=pop(u,.7))
            c.save();c.translate(540,1190);g.circ(0,0,84);g.fs('#ffffff',INK,11)
            for i in range(12):a=i*TAU/12;c.move_to(66*cos(a),66*sin(a));c.line_to(74*cos(a),74*sin(a));g.stroke(INK,5)
            m=TAU*ramp(u,.2,1.8)-pi/2;hh=-pi/2+TAU/12*(3+ramp(u,.2,1.8));c.move_to(0,0);c.line_to(58*cos(m),58*sin(m));g.stroke('#e3342b',8);c.move_to(0,0);c.line_to(38*cos(hh),38*sin(hh));g.stroke(INK,10);c.restore()
            if u<2.7:g.text('1 घंटे बाद',540,370,165,'#ffffff',INK,20,k=pop(u,.1))
            else:g.text('ठंडा हुआ ही नहीं!',540,370,138,'#ffffff','#b3261e',19,k=pop(u,2.7))
            if up>.2:heat(g,130,1010,34,t,0,up);heat(g,440,1050,34,t,1,up)
    elif b==2:
        wall(g,'#31456b','#131c33');h=ramp(u,.6,2);c.save();c.translate(540,960);c.scale(.76,.76);c.translate(-540,-940)
        c.save();c.translate(540,940);c.rotate(t*2.2)
        for k in range(3):c.save();c.rotate(k*TAU/3);g.rr(270,-62,330,124,26);g.fs('#f4efe6',INK,11);c.restore()
        g.circ(0,0,300);g.fs('#e07a5f',INK,14)
        for k in range(12):a=k*TAU/12;c.new_sub_path();c.arc(0,0,268,a+.05,a+TAU/12-.05);g.stroke('#8d99ae' if k%2 else '#5c6b8a',30)
        c.restore()
        g.circ(540,940,238);g.fs('#26334f',INK,10)
        for k in range(12):
            a=k*TAU/12+.13;c.save();c.translate(540+150*cos(a),940+150*sin(a));c.rotate(a);g.rr(-62,-25,124,50,10);g.fs('#c0762c' ,INK,6)
            g.rr(-62,-25,124,50,10);g.fill('#ff3d12',.75*h)
            for j in range(5):c.move_to(-46+23*j,-22);c.line_to(-46+23*j,22);g.stroke('#ffd9a0',5,.8)
            c.restore()
        g.circ(540,940,72);g.fs('#8d99ae',INK,10);g.glow(540,940,330,'#ff5a2e',.35*h)
        for i in range(10):
            p=(t*.45+i/10)%1;a=i*TAU/10+.3;q=300+190*p;heat(g,540+q*cos(a),940+q*.92*sin(a),34,t,i,h*sin(pi*p))
        c.restore();g.text('मोटर भी गरम!',540,360,160,'#ffd23f',INK,19,k=pop(u,.6));g.tag('गर्मी कमरे में ही रही',540,508,60,bg='#ff9c6b',k=pop(u,2.7))
    elif b==3:
        z=1+1.5*sm((u-2)/1.5);wall(g,'#a8dadc','#5fa8b5');c.rectangle(0,1330,W,H);g.fill('#b08968')
        c.save();c.translate(lerp(540,540,1),lerp(960,1060,sm((u-2)/1.5)));c.scale(z,z);c.translate(-lerp(540,662,sm((u-2)/1.5)),-lerp(960,1140,sm((u-2)/1.5)))
        c.rectangle(-900,1330,W+1800,900);g.fill('#b08968');cfan(g,540,600,330,t*13,60);breeze(g,540,740,560,360,t,7,.85);boy(g,540,1340,.92,t,2);c.restore()
        if u<2:g.text('फिर ठंडा क्यों?',540,370,155,'#ffffff',INK,19,k=pop(u,.1))
        else:
            c.save();r=lerp(60,215,sm((u-2)/1.5));c.set_fill_rule(1);c.rectangle(0,0,W,H);g.circ(540,1060,r);c.set_source_rgba(*hx('#10203a',.72*sm((u-2)/.6)));c.fill();c.set_fill_rule(0);g.circ(540,1060,r);g.stroke(INK,44);g.circ(540,1060,r);g.stroke('#ffd23f',26);c.restore();g.text('त्वचा को ज़ूम करो',540,320,132,'#ffffff',INK,18,k=pop(u,2.1))
    elif b in(4,5):
        wall(g,'#d7f0fa','#8fcbe6');off=0 if b==4 else 1500*ramp(u,.5,1.7);skin(g,1080,t,.0 if b==4 else .5*ramp(u,2,2))
        for i,(x,r) in enumerate(((170,46),(400,62),(650,50),(890,66))):
            q=r*(1 if b==4 else lerp(1,.35,ramp(u,2.2,2.4)));sweat(g,x,1084+9*sin(i*2),q)
        if b==4:
            k=ramp(u,.2,1);c.save();c.rectangle(0,0,W,H);c.clip();quilt(g,0,t,(1-k)*700);c.restore();[sweat(g,x,1084+9*sin(i*2),q) for i,(x,q) in enumerate(((170,46),(400,62),(650,50),(890,66)))];g.text('गरम, नम हवा',540,350,160,'#ffffff','#b5441f',19,k=pop(u,.9));g.tag('पतली रजाई',540,500,68,bg='#ffd23f',k=pop(u,2.6))
        else:
            quilt(g,off,t,off*.12)
            for i in range(9):
                p=(t*1.3+rnd(i,2))%1;y=690+42*i;x=-260+1500*p;c.move_to(x,y);c.curve_to(x+80,y-26,x+150,y+26,x+240,y);g.stroke('#ffffff',13,.9)
            if u>2:
                for i in range(22):
                    p=(t*.75+rnd(i,4))%1;x0=(170,400,650,890)[i%4];g.circ(x0+420*p*p+20*sin(i),1030-330*p,14*(1-.4*p));g.fs('#8fe0ff','#2b6f94',4)
            g.text('रजाई उड़ गई!' if u<2.3 else 'पसीना बना भाप',540,370,160 if u<2.3 else 138,'#ffffff',INK,19,k=pop(u,.4 if u<2.3 else 2.3))
        g.text('त्वचा',540,1318,64,'#ffffff',INK,10)
    elif b==6:
        wall(g,'#bfe6f7','#5fa9d3');k=ramp(u,.5,2.8);skin(g,1130,t,k);r=lerp(270,205,k);sweat(g,540,1140,r,0)
        for d in(-1,1):g.ell(540+d*70,1010+20*k,20,27);g.fill(INK)
        c.new_sub_path();c.arc(540,1045+20*k,42,.12*pi,.88*pi);g.stroke(INK,11)
        for i in range(11):
            p=(t*.42+i/11)%1;a=lerp(-.9,.9,rnd(i,8));x=540+a*(190+330*p);y=930-330*p;al=sin(pi*p);g.circ(x,y,30);g.fill('#ffffff',.9*al);g.circ(x,y,30);g.stroke('#2b6f94',6,al);heat(g,x+44,y-10,24,t,i,al)
        for i in range(5):x=130+205*i;q=(t*.9+i*.2)%1;heat(g,lerp(x,540+(x-540)*.35,q),1300-120*q,28,t,i,(1-.75*k)*sin(pi*q))
        g.text('गर्मी साथ ले गया',540,370,142,'#ffffff','#b3261e',19,k=pop(u,1))
    elif b==7:
        c.rectangle(0,0,540,H);g.grad('#f7d1cd','#e09f8f');c.fill();c.rectangle(540,0,540,H);g.grad('#b8f0e0','#4fb39a');c.fill();c.rectangle(0,1330,W,H);g.fill('#7f5539');c.rectangle(532,0,16,H);g.fill('#ffffff')
        g.poly([(80,900),(270,740),(460,900)]);g.fs('#e07a5f',INK,12);g.rr(110,900,320,425,8);g.fs('#fff3df',INK,12);g.rr(130,1090,100,232,8);g.fs('#a4714a',INK,8);g.thermo(330,1230,190,.62,'32°C')
        cfan(g,810,600,215,t*13,50);breeze(g,810,700,330,160,t,5,.9);boy(g,810,1335,.82,t,2,arm=.9)
        g.text('कमरा',270,600,120,'#ffffff',INK,16,k=pop(u,.3));tick(g,100,720,pop(u,1.3),0);tick(g,985,1010,pop(u,2.2),1)
        g.text('सिर्फ़ तुम्हें!',540,370,175,'#ffd23f',INK,20,k=pop(u,1.8))
    elif b==8:
        off=ramp(u,1.6,.12);wall(g,'#a8dadc','#6db6be') ;c.rectangle(0,1330,W,H);g.fill('#b08968')
        g.rr(70,800,270,532,8);g.fs('#5b3a29',INK,14);g.rr(94,824,222,506,4);g.fill('#fff2c9')
        w=ramp(u,.1,1.6)
        if w<1:c.save();g.rr(94,824,900,506,4);c.clip();boy(g,lerp(420,140,w),1335,.72,t,1);c.restore()
        a=13*min(u,1.7)+(13*1.4*(1-math.exp(-(u-1.7)/1.4)) if u>1.7 else 0);cfan(g,640,600,290,a,60)
        if u<1.8:breeze(g,640,740,480,360,t,6,.85)
        g.rr(790,930,220,300,26);g.fs('#ffffff',INK,12);c.save();c.translate(900,1080);g.rr(-52,-92,104,184,14);g.fs('#e8edf2',INK,8);g.rr(-52,-92 if off<.5 else 0,104,92,14);g.fs('#2a9d5c' if off<.5 else '#e3342b',INK,8);c.restore()
        g.text('OFF' if off>.5 else 'ON',900,1275,62,'#ffffff',INK,9)
        g.rr(420,1010,270,190,22);g.fs('#33415c',INK,11);g.rr(444,1034,222,74,10);g.fs('#cfe8c9',INK,6);g.text('%05d'%int(4210+min(u,1.7)*46),555,1078,66,INK);g.text('बिजली',555,1158,52,'#ffffff')
        g.text('खाली कमरा?' if u<1.5 else 'पंखा बंद करो',540,370,160 if u<1.5 else 148,'#ffffff',INK if u<1.5 else '#b3261e',19,k=pop(u,.1 if u<1.5 else 1.5))
    else:
        wall(g,'#f2cc8f','#e07a5f');c.rectangle(0,1330,W,H);g.fill('#7f3f32')
        g.rr(130,640,640,660,60);g.fs('#fffaf0',INK,15);n=min(5,int(max(0,u-.2)/.62));tx=(-1+2*min(5,max(0,u-.2)/.62)/5)
        for i in range(6):a=-pi/2+(-1+2*i/5)*2.1;on=i==n;g.text(str(i),450+245*cos(a),985+245*sin(a),110 if on else 76,'#e3342b' if on else INK)
        a=-pi/2+(-1+2*n/5)*2.1;g.circ(450,985,160);g.fs('#33415c',INK,13);c.move_to(450+40*cos(a),985+40*sin(a));c.line_to(450+125*cos(a),985+125*sin(a));g.stroke('#ffd23f',26)
        g.seetu(915,1190,.9,t,'ok',tk);g.text('किस नंबर पर?',540,370,155,'#ffffff',INK,19,k=pop(u,.1))
if __name__=='__main__':run('pankha',draw)
