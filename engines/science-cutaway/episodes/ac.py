from kit import *
INK='#10202e';WA='#2f9be8';HOT='#ff5533'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def drop(g,x,y,r,col=WA,a=1):
    c=g.c;c.move_to(x,y-r*1.7);c.curve_to(x+r*.5,y-r*.8,x+r,y-r*.3,x+r,y+r*.1);c.arc(x,y+r*.1,r,0,pi);c.curve_to(x-r,y-r*.3,x-r*.5,y-r*.8,x,y-r*1.7);c.close_path()
    c.set_source_rgba(*hx(col,a));c.fill_preserve();g.stroke(INK,max(3,r*.2),a);g.circ(x-r*.35,y,r*.2);g.fill('#ffffff',a)
def blade(g,x,y,r,t,sp=9,n=5,col='#5f7386'):
    for i in range(n):
        an=t*sp+i*TAU/n;g.poly([(x+r*.12*cos(an-.9),y+r*.12*sin(an-.9)),(x+r*cos(an-.28),y+r*sin(an-.28)),(x+r*cos(an+.28),y+r*sin(an+.28)),(x+r*.12*cos(an+.9),y+r*.12*sin(an+.9))]);g.fs(col,INK,5)
    g.circ(x,y,r*.2);g.fs('#dfe8ee',INK,5)
def outdoor(g,x,y,k,t,hot=0):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-230,-160,460,320,24);g.fs('#e9eef1',INK,10)
    g.circ(-50,0,128);g.fs('#26343f',INK,9);blade(g,-50,0,114,t)
    for r in(60,95):g.circ(-50,0,r);g.stroke('#c8d3da',5,.8)
    for i in range(6):c.move_to(118,-100+38*i);c.line_to(200,-100+38*i);g.stroke('#93a4b1',9)
    for d in(-150,150):g.rr(d-34,158,68,26,6);g.fs('#7b8a95',INK,7)
    if hot:g.rr(-230,-160,460,320,24);g.fill(HOT,.3*hot)
    c.restore()
def split(g,x,y,k,t,disp=None,face=0,flap=1):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-300,-95,600,190,46);g.fs('#ffffff',INK,10);g.rr(-250,52,500,26,12);g.fs('#33485a',INK,6)
    if flap:g.poly([(-245,80),(245,80),(225,112),(-225,112)]);g.fs('#dbe6ed',INK,6)
    if disp:g.text(disp,205,-24,62,'#1aa86b')
    if face:
        for d in(-1,1):g.circ(d*60,-28,15);g.fill(INK)
        c.new_sub_path();c.arc(0,-14,30,.1*pi,.9*pi);g.stroke(INK,9)
    c.restore()
def bucket(g,x,y,k,f,t):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    P=[(-150,-130),(150,-130),(112,130),(-112,130)];g.poly(P);g.fs('#ffd9df',INK,10)
    if f>0:
        c.save();g.poly(P);c.clip();yy=125-215*f;c.move_to(-200,yy)
        for i in range(21):c.line_to(-200+20*i,yy+7*sin(t*7+i*.8))
        c.line_to(200,200);c.line_to(-200,200);c.close_path();g.fill(WA,.85);c.restore()
    g.poly(P);g.stroke(INK,11);g.rr(-166,-150,332,34,14);g.fs('#ff6f86',INK,8);c.restore()
def bricks(g,x0,y0,x1,y1,a='#c9714f',b='#b45f40'):
    c=g.c;c.save();c.rectangle(x0,y0,x1-x0,y1-y0);c.clip();c.rectangle(x0,y0,x1-x0,y1-y0);g.fill('#e4b79f')
    for j in range(int((y1-y0)/62)+1):
        for i in range(-1,int((x1-x0)/150)+2):g.rr(x0+i*150+(75 if j%2 else 0)+4,y0+j*62+4,142,54,6);g.fill(a if rnd(i*31+j,1)>.4 else b)
    c.restore()
def stream(g,p,t,col,w=10,n=3,a=.9,sp=.6):
    """short dashes flowing along polyline p, in its direction, last dash carries a head"""
    L=[0]
    for q,r in zip(p,p[1:]):L.append(L[-1]+math.hypot(r[0]-q[0],r[1]-q[1]))
    def at(s):
        s=cl(s,0,L[-1])
        for i in range(len(p)-1):
            if s<=L[i+1]:k=(s-L[i])/max(1e-6,L[i+1]-L[i]);return lerp(p[i][0],p[i+1][0],k),lerp(p[i][1],p[i+1][1],k)
    for i in range(n):
        q=(t*sp+i/n)%1;s=q*L[-1];f=sin(pi*q)
        A=[at(s-70+10*j) for j in range(8)];g.poly(A,False);g.stroke(col,w,a*f);x,y=A[-1];an=math.atan2(y-A[-2][1],x-A[-2][0]) if A[-1]!=A[-2] else 0
        for d in(2.5,-2.5):g.c.move_to(x,y);g.c.line_to(x+w*2.3*cos(an+d),y+w*2.3*sin(an+d))
        g.stroke(col,w,a*f)
def remote(g,x,y,k,t,num,press=0):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-150,-330,300,660,60);g.fs('#ffffff',INK,12);g.rr(-112,-285,224,210,24);g.fs('#bfe8d2',INK,8);g.text('%d°'%num,6,-184,130,INK)
    for i,(yy,s,co) in enumerate(((20,'+','#ff8a5c'),(160,'-','#6cc3f5'))):
        r=58-(8*press if i==0 else 0);g.circ(0,yy,r);g.fs(co,INK,9)
        c.move_to(-24,yy);c.line_to(24,yy);g.stroke('#ffffff',13)
        if i==0:c.move_to(0,yy-24);c.line_to(0,yy+24);g.stroke('#ffffff',13)
    for d in(-60,0,60):g.circ(d,270,17);g.fill('#aebbc5')
    c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        z=1+.05*ramp(u,0,4);c.translate(540,900);c.scale(z,z);c.translate(-540,-900)
        bricks(g,-60,-60,1140,1330);c.rectangle(-60,1330,1200,700);g.fill('#5d6b52');outdoor(g,540,745,.98,t)
        c.move_to(820,900);c.curve_to(900,930,900,980,830,1000);c.line_to(600,1005);c.curve_to(545,1006,540,1010,540,1040);g.stroke(INK,38);c.move_to(820,900);c.curve_to(900,930,900,980,830,1000);c.line_to(600,1005);c.curve_to(545,1006,540,1010,540,1040);g.stroke('#f2f6f8',22)
        f=.25+.13*u;top=1235-0;bucket(g,540,1262,.86,min(.8,f),t);yy=1262+.86*(125-215*min(.8,f))
        for i in range(3):
            q=(t*1.65+i/3)%1;y=lerp(1062,yy,q*q)
            drop(g,540,y,24+4*sin(i))
        for d in(-1,1):q=(t*1.65*3)%1;g.circ(540+d*(20+70*q),yy-60*sin(pi*q),9*(1-q)+.1);g.fill(WA)
        if u<2:g.text('ये पानी किसका?',540,370,155,'#ffffff',INK,20)
        else:g.text('कमरे की हवा का!',540,370,150,'#9fe3ff',INK,20,k=pop(u,2,.3))
    elif b==1:
        bg(g,'#ffe9c4','#f7c98a');c.rectangle(0,1250,W,700);g.fill('#a8683d');g.rr(80,640,250,330,14);g.fs('#8fd0f0',INK,11);c.move_to(205,640);c.line_to(205,970);g.stroke(INK,9)
        for d in(0,1):g.poly([(60+230*d,615),(125+230*d,615),(105+230*d+8*sin(t*2),1010),(50+240*d,1010)]);g.fs('#e8668a',INK,8)
        g.rr(480,1010,500,190,40);g.fs('#3f9c93',INK,11);g.rr(440,1090,580,170,40);g.fs('#53b8ad',INK,11);g.rr(560,1040,130,100,26);g.fs('#ffd23f',INK,8)
        lx=lerp(-250,560,ramp(u,.3,1.3))+70*sin(max(0,u-1.6)*1.3);ly=850+30*sin(u*2);R=235;q=ramp(u,.3,.6)
        c.save();g.circ(lx,ly,R);c.clip();c.rectangle(0,0,W,H);g.fill('#0f4a78',.94)
        for i in range(70):
            x=(rnd(i,1)*1200+40*sin(t*1.3+i))%1200-60;y=560+620*rnd(i,2)+30*sin(t*1.7+i*2);g.circ(x-13,y+12,10);g.circ(x+13,y+12,10);g.fill('#ffffff');g.circ(x,y,17);g.fill('#ff6a55')
        c.restore();c.move_to(lx+R*.72,ly+R*.72);c.line_to(lx+R*1.25,ly+R*1.25);g.stroke(INK,54);c.move_to(lx+R*.76,ly+R*.76);c.line_to(lx+R*1.23,ly+R*1.23);g.stroke('#d08a3e',32);g.circ(lx,ly,R);g.stroke(INK,34);g.circ(lx,ly,R);g.stroke('#dfe8ee',15)
        g.text('हवा खाली नहीं' if u<1.7 else 'इसमें पानी है!',540,370,150,'#ffffff' if u<1.7 else '#9fe3ff',INK,20,k=pop(u,.1 if u<1.7 else 1.7,.35));g.tag('पानी के अणु',lx,ly+R+75,56,bg='#9fe3ff',k=pop(u,1.6)) if u>1.6 else 0
    elif b==2:
        bg(g,'#d8f1ff','#8cc8ea');c.rectangle(0,0,130,H);g.fill('#e6c9a5');c.rectangle(118,0,14,H);g.fill(INK)
        # side section of the indoor unit: air in from the top, over the cold coil, blower, out at the bottom front
        c.move_to(132,700);c.line_to(560,700);c.curve_to(850,700,900,900,880,1110);c.line_to(620,1215);c.line_to(132,1215);c.close_path();g.fs('#f4fafd',INK,14)
        for i in range(5):c.move_to(230+75*i,688);c.line_to(262+75*i,688)
        g.stroke('#6cc3f5',18)
        blade(g,430,1050,92,t,7,10,'#93a9b8')
        A=(230,1010);B=(520,790);C_=(760,1000)
        for p,q in((A,B),(B,C_)):
            c.move_to(*p);c.line_to(*q);g.stroke(INK,104);c.move_to(*p);c.line_to(*q);g.stroke('#bfe6fa',84)
            for i in range(17):
                k=i/16;x,y=lerp(p[0],q[0],k),lerp(p[1],q[1],k);an=math.atan2(q[1]-p[1],q[0]-p[0])+pi/2;c.move_to(x-38*cos(an),y-38*sin(an));c.line_to(x+38*cos(an),y+38*sin(an));g.stroke('#6fb6d8',4)
            for i in range(4):k=.12+.25*i;g.circ(lerp(p[0],q[0],k),lerp(p[1],q[1],k),21);g.fs('#1d7fd0',INK,7)
        for i,x in enumerate((300,420,600)):stream(g,[(x,560),(x,700),(x+(20 if x<520 else 40),850)],t+i*.3,'#ff9a5c',11,2)
        stream(g,[(520,1090),(640,1150),(790,1270),(900,1340)],t,'#2f7fd8',12,3)
        # tray under both ends of the coil, joined to the drain pipe
        for x in(190,735):g.poly([(x-50,1050),(x-36,1086),(x+56,1086),(x+70,1050)],False);g.stroke(INK,16)
        k=ramp(u,2.6,.5)
        if u<2.7:
            for i in range(12):
                q=(t*.55+rnd(i,3))%1;x=280+380*rnd(i,4);g.circ(x+15*sin(t*3+i),580+230*q,8);g.fill('#ffffff',sin(pi*q))
        for i in range(12):
            q=(t*.5+i/12)%1;p,e=((B,A) if i%2 else (B,C_));dy=52
            if k>0:x,y=lerp(p[0],e[0],q),lerp(p[1],e[1],q)+dy;drop(g,x,y,(9+11*q)*k+.1)
        c.rectangle(140,1052,100,30*k);g.fill(WA)
        g.tag('गरम, नम हवा',760,620,54,bg='#ffb48a',k=pop(u,.4));g.tag('ठंडी नली',870,800,58,bg='#9fe3ff',k=pop(u,1.6)) if u>1.6 else 0;g.tag('ठंडी हवा',640,1310,54,bg='#9fe3ff',k=pop(u,2.1)) if u>2.1 else 0
        g.text('हवा अंदर!' if u<2.6 else 'भाप बन गई बूंद!',540,370,165 if u<2.6 else 150,'#ffffff',INK,20,k=pop(u,.1 if u<2.6 else 2.6,.35))
    elif b in(3,4):
        c.rectangle(0,0,600,H);k=ramp(u,.6,3) if b==3 else 1;c.set_source_rgba(lerp(1,.78,k),lerp(.8,.93,k),lerp(.62,1,k),1);c.fill();c.rectangle(600,0,480,H);g.grad('#ffcf87','#ff9d5c');c.fill();c.rectangle(0,1290,W,700);g.fill('#7b5236');bricks(g,585,0,655,1290);c.move_to(585,0);c.line_to(585,1290);c.move_to(655,0);c.line_to(655,1290);g.stroke(INK,10)
        split(g,300,700,.8,t);outdoor(g,868,1090,.74,t,.7*k if b==3 else .3)
        if b==3:
            P=[(480,700),(620,700),(700,700),(745,760),(745,985)]
            g.poly(P,False);g.stroke(INK,42);g.poly(P,False);g.stroke('#e9925f',24)
            for i in range(7):
                q=(t*.5+i/7)%1;s=q*4;j=min(3,int(s));x,y=lerp(P[j][0],P[j+1][0],s-j),lerp(P[j][1],P[j+1][1],s-j);g.circ(x,y,17);g.fs(HOT,INK,5)
            for i in range(9):
                q=(t*.45+i/9)%1;x0=70+440*rnd(i,5);x=lerp(x0,lerp(x0,300,.6),q);y=lerp(1230,790,q);g.circ(x,y,20*(1-.5*q));c.set_source_rgba(*hx(HOT,sin(pi*q)*(1-.55*k)));c.fill()
            if u>2.6:
                for i in range(7):q=(t*.7+i/7)%1;g.circ(835-20*sin(i)+(rnd(i,2)-.5)*260*q,960-300*q,20+8*q);g.fill(HOT,sin(pi*q))
            g.thermo(110,1190,230,lerp(.85,.35,k),'%d°'%round(lerp(35,25,k)),k=.8)
            g.tag('कमरा',330,1250,54,bg='#ffffff',k=pop(u,.2));g.tag('बाहर',868,1275,54,bg='#ffb48a',k=pop(u,.5));g.text('गर्मी सोखी' if u<2.6 else 'बाहर फेंकी!',540,370,165,'#ffffff' if u<2.6 else '#ffe14d','#7a1a08',20,k=pop(u,.1 if u<2.6 else 2.6,.35))
        else:
            for m in range(3):
                pts=[(300+(120+45*m)*sin(TAU*j/40)*1.05,1010-(95+45*m)*-cos(TAU*j/40)) for j in range(41)];stream(g,pts,t+m*.21,('#2f7fd8','#4fa7ea','#ff9a5c')[m],11,3,.95,.35)
            hit=abs(sin(u*3.4));x=720+75*hit
            for i in range(3):
                yy=560+115*i
                for q in(0,1,2):c.move_to(x+20,yy-26+26*q);c.curve_to(x+80,yy-50+26*q,x+120,yy+26*q,x+200,yy-26+26*q)
                g.stroke('#ffffff',11);c.move_to(x+20,yy);c.line_to(x+52,yy-22);c.move_to(x+20,yy);c.line_to(x+52,yy+22);g.stroke('#2a9d5c',11)
            kk=pop(u,1.5)
            if u>1.5:
                g.circ(620,680,72*kk);g.fs('#ffffff','#e3342b',16)
                for d in(-1,1):c.move_to(620-30*kk,680-30*kk*d);c.line_to(620+30*kk,680+30*kk*d)
                g.stroke('#e3342b',17)
            g.tag('ताज़ी हवा',868,890,56,bg='#b9f0c5',k=pop(u,.7));g.text('बाहर की हवा?' if u<3.4 else 'वही हवा, गोल-गोल',540,370,150 if u<3.4 else 128,'#ffffff' if u<3.4 else '#ffe14d',INK,20,k=pop(u,.1 if u<3.4 else 3.4,.35))
    elif b==5:
        bg(g,'#c9f3dc','#5dbb93');pr=1 if .9<u<1.15 else 0;n=24 if u<1 else 25;remote(g,310,930,.98,t,n,pr)
        fx=310+130*(1-ramp(u,.4,.5))+30*(1-pr);fy=965+130*(1-ramp(u,.4,.5))+20*(1-pr)
        c.move_to(fx,fy);c.line_to(fx+150,fy+190);g.stroke(INK,74);c.move_to(fx,fy);c.line_to(fx+150,fy+190);g.stroke('#f0b98a',56)
        k=ramp(u,1.5,.8);g.rr(690,620,240,660,26);g.fs('#ffffff',INK,12);hh=620;c.rectangle(710,640,200,hh);g.fill('#ffd23f');cut=hh*.06*k;c.rectangle(706,636,208,cut);g.fill('#ffffff')
        if k>0:c.move_to(700,640);c.line_to(920,640);g.stroke('#e3342b',7,k);g.arrow(985,560,985,560+110*k,'#e3342b',14,k)
        c.move_to(830,850);c.line_to(760,990);c.line_to(815,990);c.line_to(785,1110);c.line_to(870,950);c.line_to(812,950);c.close_path();g.fs('#ffffff',INK,9)
        g.tag('बिजली खर्च',810,1335,52,bg='#ffffff',k=pop(u,.2));g.text('1° बढ़ाओ' if u<1.5 else 'करीब 6% बचत!',540,370,165,'#ffffff' if u<1.5 else '#ffe14d',INK,20,k=pop(u,.1 if u<1.5 else 1.5,.35))
    else:
        c.rectangle(0,0,540,H);g.grad('#dff4ff','#4aa3e0');c.fill();c.rectangle(540,0,540,H);g.grad('#fff3c9','#f2b45a');c.fill();c.rectangle(533,0,14,H);g.fill('#ffffff');c.rectangle(0,1300,W,700);g.fill('#5b4636')
        w=1 if u<1.55 else 2
        for x,n,i in((270,'16',1),(810,'24',2)):
            s=1+.05*sin(t*9)*(int(u*1.7)%2==i-1);split(g,x,690,.76*s,t,None,1)
            g.text(n+'°',x,870,150,'#ffffff',INK,18,k=pop(u,1.4 if i==1 else 2.1,.3))
        for i in range(12):
            q=(t*.5+rnd(i,1))%1;x=60+420*rnd(i,2);y=800+440*q
            for j in range(3):an=j*pi/3+t;c.move_to(x-13*cos(an),y-13*sin(an));c.line_to(x+13*cos(an),y+13*sin(an))
            g.stroke('#ffffff',5,sin(pi*q))
        g.seetu(270+7*sin(t*45),1170,.8,t,'shock');g.text('16 या 24?',540,370,185,'#ffffff',INK,20,k=pop(u,.05,.3))
        c.move_to(1000,775);c.line_to(1000,960);g.stroke(INK,30);c.move_to(1000,775);c.line_to(1000,955);g.stroke('#f2f6f8',16);bucket(g,890,1190,.6,.6,t);c.move_to(1000,960);c.line_to(900,1000);g.stroke(INK,30);c.move_to(1000,960);c.line_to(900,1000);g.stroke('#f2f6f8',16)
        q=(t*1.6)%1;drop(g,890,lerp(1020,1180,q*q),17);g.tag('ये पानी पीना मत',800,1335,50,bg='#ff8a5c',k=pop(u,.5))
if __name__=='__main__':run('ac',draw)
