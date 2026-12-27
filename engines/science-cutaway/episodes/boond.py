from kit import *
INK='#101a33';WA='#58c4f6';WL='#c4efff'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def outline(kind,n=72):
    """unit drop outline by angle: ball, tear, bun (domed top, flat dented base), para (thin hollow canopy)"""
    P=[]
    for i in range(n):
        a=i*TAU/n;x,y=cos(a),sin(a)
        if kind=='tear' and y<0:
            q=-y;x*=(1-q)**.45*(1+.1*q);y=-q*1.95
        elif kind=='bun':
            x*=1.2;y=y*.86 if y<0 else (abs(y)**.8*.4-.13*max(0,1-(x/.75)**2))
        elif kind=='para':
            x*=1.5;y=y*1.0 if y<0 else (.34*abs(y)**.6-1.0*max(0,1-(x/1.22)**2)**.6)
        P.append((x,y))
    return P
O={k:outline(k) for k in('ball','tear','bun','para')}
def shape(g,x,y,r,A,B,m,wob=0,col=WA,w=11,shine=1,rot=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.new_path()
    for i,(p,q) in enumerate(zip(O[A],O[B])):
        an=i*TAU/72;s=r*(1+wob*sin(3*an));c.line_to(lerp(p[0],q[0],m)*s,lerp(p[1],q[1],m)*s)
    c.close_path();g.fs(col,INK,w)
    if shine:g.ell(-r*.45,-r*.3,r*.13,r*.2);g.fill('#ffffff',.85);g.circ(-r*.3,-r*.02,r*.06);g.fill('#ffffff',.85)
    c.restore()
def face(g,x,y,r,t,mood='ok'):
    bl=.12 if t%2.9<.1 else 1
    for s in(-1,1):g.ell(x+s*r*.4,y,r*.17,r*.2*bl);g.fs('#ffffff',INK,max(4,r*.035));g.ell(x+s*r*.4+r*.03,y+r*.02,r*.08,r*.1*bl);g.fill(INK)
    c=g.c;c.new_sub_path()
    if mood=='ok':c.arc(x,y+r*.16,r*.2,.1*pi,.9*pi);g.stroke(INK,max(5,r*.05))
    else:c.arc(x,y+r*.32,r*.09,0,TAU);g.fs('#23407a',INK,max(4,r*.035))
def rain(g,t,n=34,col='#ffffff',a=.35,sp=2.2):
    for i in range(n):x=1140*rnd(i,1)-30;y=2100*((rnd(i,2)+t*sp*(.7+.5*rnd(i,3)))%1)-100;l=50+60*rnd(i,4);g.c.move_to(x,y);g.c.line_to(x,y+l);g.stroke(col,5,a)
def up(g,x,y,l,w=16,col='#ffffff',a=1):l>70 and a>.05 and g.arrow(x,y,x,y-l,col,w,a)
def cloud(g,x,y,k,col='#e9f0fb',st=INK):
    c=g.c;L=((-190,10,80),(-95,-55,105),(30,-85,125),(150,-20,95),(215,25,65))
    for q in(1,0):
        for dx,dy,r in L:g.circ(x+dx*k,y+dy*k,r*k+(11 if q else 0));g.fill(st if q else col)
        g.rr(x-(250 if not q else 261)*k,y-(5 if not q else 5)*k,(520 if not q else 542)*k,(98 if not q else 109)*k,50*k);g.fill(st if q else col)
def bun(g,x,y,k):
    """top half of a burger bun"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);c.move_to(-205,30);c.curve_to(-215,-190,215,-190,205,30);c.curve_to(200,66,-200,66,-205,30);c.close_path();g.fs('#e8963c',INK,12)
    c.move_to(-150,-50);c.curve_to(-110,-115,-40,-125,20,-125);g.stroke('#ffc97d',16)
    for a,b,r in((-90,-50,.4),(-20,-84,-.3),(60,-70,.5),(120,-22,-.4),(20,-24,.2),(-60,0,-.2)):c.save();c.translate(a,b);c.rotate(r);g.ell(0,0,17,9);g.fs('#fff3d2',INK,4);c.restore()
    c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#3a5fa8','#7fb4dc');rain(g,t,40);cloud(g,150,640,.75,'#c9d6ea');cloud(g,950,690,.62,'#c9d6ea')
        e=sm(u/.35);y=lerp(800,985,e)+14*sin(t*4);sh=12*sin(t*50)*max(0,1-abs(u-1.75)*4);shape(g,540+sh,y,235,'tear','tear',0,.012*sin(t*9),w=14);face(g,540+sh,y-10,235,t,'ok' if u<1.6 else 'o')
        if u<1.6:T(g,'बारिश की बूंद?','#ffffff',pop(u,-.2,.2))
        else:
            T(g,'ये झूठ है!','#ffe14d',pop(u,1.6,.22),200);k=pop(u,1.6,.22);c.save();c.translate(540,960);c.scale(k,k)
            for w,co in((62,INK),(38,'#ff2f4d')):c.move_to(-290,-290);c.line_to(290,290);c.move_to(290,-290);c.line_to(-290,290);g.stroke(co,w)
            c.restore()
    elif b==1:
        bg(g,'#ffcf5c','#ff7f50');m=sm((u-.25)/.6)
        for i in range(9):
            x=120*i+60;q=(t*1.3+rnd(i,1))%1;c.move_to(x,1420-1000*q);c.line_to(x,1420-1000*q+110);g.stroke('#ffffff',8,.4)
        s=ramp(u,1.5,.45);shape(g,540,lerp(930,760,s),lerp(270,190,s),'tear','bun',m,.012*sin(t*10)*m,w=14);face(g,540,lerp(900,735,s),lerp(210,150,s),t)
        if s>0:
            bun(g,540,lerp(1700,1225,s)+8*sin(t*5),1.12);[(g.rr(485,y,110*pop(u,1.9,.3),24,12),g.fs('#ffffff',INK,8)) for y in(948,988)]
        if u>2.9:
            k=ramp(u,2.9,.4);c.new_path();c.arc(540,765,275,-pi*.86,-pi*.86+k*pi*.6);g.stroke('#ffffff',12,.95);g.tag('ऊपर गोल',875,600,52,k=pop(u,2.9))
        if u>3.7:c.move_to(330,880);c.line_to(330+420*ramp(u,3.7,.35),880);g.stroke('#ffffff',12);g.tag('नीचे चपटी',900,880,52,k=pop(u,3.7))
        if u<1.5:T(g,'असली शक्ल!','#ffffff',pop(u,.3,.3))
        else:T(g,'बर्गर का बन!','#ffffff',pop(u,1.5,.3),195)
    elif b==2:
        # a ragged puddle of particles pulls itself into a ball
        bg(g,'#1a2f7d','#0a1240');m=sm((u-1.5)/1.5);cx,cy=540,905;R=305
        def rad(a):return R*lerp(1+.26*sin(2*a+.6)+.2*sin(3*a+1)+.09*sin(7*a),1,m)
        c.new_path()
        for i in range(90):a=i*TAU/90;r=rad(a)*(1+.012*sin(5*a+t*6));c.line_to(cx+r*cos(a),cy+r*sin(a))
        c.close_path();g.fs('#2f8fe0',INK,8);c.new_path()
        for i in range(90):a=i*TAU/90;r=rad(a)*(1+.012*sin(5*a+t*6));c.line_to(cx+r*cos(a),cy+r*sin(a))
        c.close_path();g.stroke(WL,9)
        Q=[]
        for ring,n in((.86,20),(.6,13),(.33,7),(0,1)):
            for i in range(n):a=i*TAU/n+ring*3;r=rad(a)*ring;Q.append((cx+r*cos(a)+4*sin(t*7+i*2),cy+r*sin(a)+4*cos(t*6+i*3),ring,a))
        for i,p in enumerate(Q):
            for q in Q[i+1:]:
                d=math.hypot(p[0]-q[0],p[1]-q[1])
                if d<150:c.move_to(p[0],p[1]);c.line_to(q[0],q[1]);g.stroke('#ffffff',5,.4*(1+sin(t*8+i))/2+.12)
        for x,y,ring,a in Q:g.circ(x,y,29);g.fs('#ff8a6b' if ring>.8 else '#7fe0ff',INK,6);g.circ(x-9,y-10,7);g.fill('#ffffff',.9)
        if u>.6:
            for i in range(10):
                a=i*TAU/10+.3;r=rad(a);k=ramp(u,.6+.04*i,.3);p=12*sin(t*8);g.arrow(cx+(r+128+p)*cos(a),cy+(r+128+p)*sin(a),cx+(r+128+p-85*k)*cos(a),cy+(r+128+p-85*k)*sin(a),'#ffe14d',14,k)
        if u<2.4:T(g,'अंदर खिंचाव','#ffffff',pop(u,0,.3))
        else:T(g,'बन गया गोला!','#ffe14d',pop(u,2.4,.3))
    elif b==3:
        if u<2.2:
            bg(g,'#8be3b4','#2f9e7a');c.rectangle(0,1240,W,700);g.fill('#1f6b55');c.rectangle(0,1234,W,12);g.fill(INK)
            e=ramp(u,0,.45);x=lerp(-200,300,e);c.save();c.translate(x,1078);c.rotate((x-300)/155);g.circ(0,0,155);g.fs('#ffd7ef',INK,13)
            for i in range(3):c.save();c.rotate(i*TAU/3);c.move_to(0,-20);c.curve_to(70,-60,60,-110,10,-128);c.curve_to(30,-90,0,-60,0,-20);g.fill(('#ff4f8b','#7a5cff','#ffb300')[i]);c.restore()
            c.restore();g.ell(x-55,1010,28,18);g.fill('#ffffff',.9)
            y=lerp(300,1010,ramp(u,.35,.5))+10*sin(t*5);shape(g,790,y,120,'ball','ball',0,.01*sin(t*9),w=12);face(g,790,y,100,t)
            g.tag('कंचा',300,1310,56,k=pop(u,.3));g.tag('छोटी बूंद',790,1310,56,bg='#c4efff',k=pop(u,.7));T(g,'दोनों गोल!','#ffffff',pop(u,.7,.3),200)
        else:
            # plain orbiting cabin: a big round window and a floating ball of water
            q=u-2.2;bg(g,'#d5dcea','#93a1bd')
            for i in range(5):c.rectangle(0,470+215*i,W,7);g.fill('#7885a3',.6)
            g.circ(540,900,400);g.fs('#5d6b8a',INK,14);g.circ(540,900,345);g.fs('#080c24',INK,12);c.save();g.circ(540,900,339);c.clip()
            for i in range(40):g.circ(200+680*rnd(i,1),560+680*rnd(i,2),2+3*rnd(i,3));g.fill('#ffffff',.9)
            g.circ(540,1560,560);g.fill('#2f86e8');g.circ(540,1560,560);g.stroke('#a8dcff',16)
            for i in range(5):g.ell(330+130*i+20*sin(t+i),1090+30*(i%2)+abs(i-2)*14,60,14);g.fill('#ffffff',.75)
            c.restore()
            for i in range(12):a=i*TAU/12;g.circ(540+372*cos(a),900+372*sin(a),11);g.fs('#c9d2e4',INK,4)
            k=pop(q,0,.45);x,y=400+40*sin(t*1.1),1060+30*sin(t*1.7);shape(g,x,y,185*k,'ball','ball',0,.022*sin(t*5),'#8fdcff',12);face(g,x,y,150*k,t)
            for i in range(4):z=t*.8+i*1.6;shape(g,[840,930,170,700][i]+30*cos(z),[1180,700,640,1010][i]+30*sin(z),30+9*i,'ball','ball',0,.02*sin(t*6+i),'#8fdcff',7)
            T(g,'स्पेस में भी गोल!','#ffe14d',pop(q,0,.3))
    elif b==4:
        bg(g,'#5a7fc4','#25407e');rain(g,-t,26,'#ffffff',.22,1.6);m=sm((u-1.1)/1.3);p=1+.06*sin(t*13)*m
        shape(g,540+5*sin(t*31),850,285*(1+.05*m),'ball','bun',m,.012*sin(t*12),w=14);face(g,540+5*sin(t*31),810,215,t,'ok' if u<1.4 else 'o')
        if u>1.0:
            for i in range(5):
                x=300+120*i;f=(t*1.8+i*.37)%1;y0=1320-70*f;up(g,x,y0,190*ramp(u,1.0+.07*i,.3)*p,20,'#ffe14d')
            for s in(-1,1):
                for j in range(2):
                    f=(t*1.5+j*.5)%1;c.move_to(540+s*(330+40*j),1090-160*f);c.curve_to(540+s*(400+40*j),980-160*f,540+s*(400+40*j),880-160*f,540+s*(350+40*j),760-160*f);g.stroke('#ffffff',9,.7*sin(pi*f))
        if u<1.9:T(g,'तेज़ गिरी...','#ffffff',pop(u,0,.3))
        else:T(g,'हवा ने दबा दी!','#ffe14d',pop(u,1.9,.3))
    elif b==5:
        bg(g,'#7a3fd0','#2a1168');rain(g,-t,20,'#ffffff',.2,1.8);B=2.75
        if u<B:
            m=sm((u-1.15)/1.4);r=lerp(200,265,sm(u/1.2));shape(g,540+7*sin(t*37)*m,960,r,'bun','para',m,.015*sin(t*14),w=13,shine=m<.4)
            if u<1.5:
                wd=r*1.2;c.move_to(540-wd,1130);c.line_to(540+wd,1130)
                for s in(-1,1):c.move_to(540+s*wd,1100);c.line_to(540+s*wd,1160)
                g.stroke('#ffffff',10);g.tag('9 mm',540,1200,62,k=pop(u,.2))
            else:
                for i in range(3):up(g,440+100*i,1330-20*sin(t*10+i),230,20,'#ffe14d',ramp(u,1.5,.3))
            if u<1.5:T(g,'हद पार!','#ffffff',pop(u,0,.3),205)
            else:T(g,'पैराशूट!','#ffffff',pop(u,1.5,.3),205)
        else:
            q=u-B
            g.c.rectangle(0,0,W,H);g.fill('#ffffff',max(0,.7-q*5))
            for i in range(26):
                a=i*TAU/26+rnd(i,1);z=1-(1-cl(q/.8))**3;d=(150+330*rnd(i,2))*z;rr=20+38*rnd(i,3);shape(g,540+d*1.05*cos(a),940+d*sin(a)*.95+60*q*q,rr,'ball','ball',0,.03*sin(t*12+i),w=7)
            T(g,'टुकड़े-टुकड़े!','#ffe14d',pop(q,0,.22))
    elif b==6:
        # coin close-up, drops pile into a dome
        bg(g,'#ffe08a','#ffb04d');c.rectangle(0,1180,W,800);g.fill('#a0522d');c.rectangle(0,1174,W,12);g.fill(INK)
        N=min(9,int(u/.33));fr=u/.33-int(u/.33);h=30+150*sm(min(u,3.0)/3.0)+5*sin(fr*pi*2)*(u<3)
        g.rr(230,1110,620,72,22);g.fs('#cfd6e0',INK,13)
        for i in range(20):c.move_to(262+29*i,1122);c.line_to(262+29*i,1170);g.stroke('#8e99ab',6)
        c.move_to(262,1108);c.curve_to(250,1108-h*1.25,830,1108-h*1.25,818,1108);c.close_path();g.fs(WA,INK,12);g.ell(420,1108-h*.55,46,h*.12);g.fill('#ffffff',.85)
        # dropper
        y0=600;c.save();c.translate(540,y0);g.rr(-52,-130,104,130,46);g.fs('#ff5f7a',INK,12);g.rr(-30,-8,60,120,12);g.fs('#e8f7ff',INK,10);c.rectangle(-22,50,44,54);g.fill(WA);g.poly([(-20,112),(20,112),(9,160),(-9,160)]);g.fs('#e8f7ff',INK,9);c.restore()
        if u<3.0:yy=lerp(785,1100-h,fr*fr);shape(g,540,yy,27,'ball','ball',0,w=8)
        g.circ(850,830,105);g.fs('#ffffff',INK,12);g.text(str(max(1,N)) if u<3 else '?',850,822,130,'#e8364f',k=1+.18*max(0,1-fr*4)*(u<3))
        T(g,'कितनी टिकीं?','#ffffff',pop(u,0,.3))
        if u>2.0:g.tag('गिनो, कमेंट करो',540,1310,60,bg='#ff5f7a',fg='#ffffff',k=pop(u,2.0))
    else:
        fl=1 if .25<u<.33 or .5<u<.62 else 0;bg(g,'#1a1240' if not fl else '#8f86e0','#4b2f8f' if not fl else '#d9d2ff');rain(g,t,30,'#b9c6ff',.35)
        c.rectangle(0,1290,W,700);g.fill('#120c2b');c.rectangle(0,1284,W,10);g.fill(INK)
        for x,w,h in((60,190,210),(280,150,140),(610,170,170)):
            c.rectangle(x,1290-h,w,h+4);g.fs('#2a2058',INK,10)
            for i in range(2):c.rectangle(x+30+(w-90)*i,1290-h+40,34,42);g.fill('#ffd23f')
        k=ramp(u,.2,.12)
        if k>0:
            P=[(560,700),(450,900),(545,900),(430,1120)];g.glow(500,900,380,'#ffe14d',.45);g.poly([(600,720),(420,935),(520,935),(440,1150),(665,865),(555,865),(660,720)]);g.fs('#ffe14d',INK,13)
        cloud(g,540,690,1.2,'#6b62a8');g.seetu(885,1140,.95,t,'shock' if u<1 else 'ok',tk)
        T(g,'कल: बिजली!','#ffe14d',pop(u,0,.25),200)
        g.tag('फॉलो करो',250,1335,62,bg='#ff5f7a',fg='#ffffff',k=pop(u,1.2)) if u>1.2 else None
if __name__=='__main__':run('boond',draw)
