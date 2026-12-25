from tk import *
AC,BC='#2f7bff','#ff8a2f'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def coin(g,x,y,r,t=0,mood='ok'):
    c=g.c;g.circ(x+r*.09,y+r*.12,r);g.fill(INK,.25);g.circ(x,y,r);g.fs('#ffc21f',INK,max(6,r*.1));g.circ(x,y,r*.78);g.stroke('#fff0a8',max(4,r*.07));g.text('₹',x,y+r*.08,int(r*1.15),INK)
def bank(g,x,y,k,col,name,mood='ok',t=0,glow=0):
    """bank building with a face; x,y = middle of the ground line"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    if glow:g.glow(0,-190,330,'#fff3a0',.8)
    g.rr(-200,-34,400,34,8);g.fs('#e9e4f5',INK,9);g.rr(-170,-270,340,238,8);g.fs('#ffffff',INK,9)
    for i in(-1,1):g.rr(i*128-24,-262,48,226,8);g.fs(col,INK,8)
    c.move_to(-210,-268);c.line_to(0,-395);c.line_to(210,-268);c.close_path();g.fs(col,INK,10);g.text('बैंक',0,-303,54,'#ffffff')
    for s in(-1,1):g.ell(s*40,-190,17,22*(.12 if (t+x)%3.1<.12 else 1));g.fill(INK);g.circ(s*40+5,-197,6);g.fill('#ffffff')
    if mood=='ok':c.arc(0,-150,34,.12*pi,.88*pi);g.stroke(INK,10)
    elif mood=='shock':g.ell(0,-125,20,25);g.fill('#8a1240')
    else:c.arc(0,-108,30,pi*1.15,pi*1.85);g.stroke(INK,10)
    c.restore()
    if name:g.tag(name,x,y+52*k+8,int(54*k+8),bg='#ffffff')
def office(g,x,y,k):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.rr(-250,-190,500,190,8);g.fs('#ffe3b0',INK,10);g.rr(-90,-270,180,270,8);g.fs('#fff2d6',INK,10)
    for i in range(3):
        for s in(-1,1):g.rr(s*(130+i*0)-26+s*(i-1)*0+s*28,-160+i*48,52,30,5);g.fs('#7fc4ff',INK,5)
    g.rr(-34,-90,68,90,8);g.fs('#a35a2a',INK,8);g.text('सरकारी दफ़्तर',0,-226,30,INK,maxw=170);c.restore()
def road(g,p,w=120):
    c=g.c
    for col,ww in((INK,w+22),('#5a5478',w)):c.move_to(*p[0]);[c.curve_to(*p[i],*p[i+1],*p[i+2]) for i in range(1,len(p),3)];g.stroke(col,ww)
    c.move_to(*p[0]);[c.curve_to(*p[i],*p[i+1],*p[i+2]) for i in range(1,len(p),3)];c.set_dash([34,34]);g.stroke('#ffe58a',9);c.set_dash([])
def bez(p,k):
    n=(len(p)-1)//3;i=min(n-1,int(k*n));q=k*n-i;a=p[i*3:i*3+4]
    return tuple((1-q)**3*a[0][j]+3*(1-q)**2*q*a[1][j]+3*(1-q)*q*q*a[2][j]+q**3*a[3][j] for j in(0,1))
def sky(g,t,a='#4fb7ff',b='#e4f7ff',ground='#6fcf6a',y=1180):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b,0,1200);c.fill()
    for i in range(4):g.puff((i*340+t*22)%1400-150,600+90*rnd(i),52+22*rnd(i,1),.75)
    c.move_to(0,y);c.curve_to(300,y-70,760,y+50,W,y-30);c.line_to(W,H);c.line_to(0,H);c.close_path();g.fill(ground)
def page(g,x,y,w,h):
    g.rr(x-w/2+16,y-h/2+20,w,h,26);g.fill(INK,.3);g.rr(x-w/2-16,y-h/2-16,w+32,h+32,34);g.fs('#8a3b1c',INK,11);g.rr(x-w/2,y-h/2,w,h,18);g.fs('#fff8e3',INK,7)
    for i in range(6):yy=y-h/2+h*(i+.6)/6;g.circ(x-w/2+26,yy,11);g.fs('#8a3b1c',INK,4)
def stamp(g,s,x,y,k,col,size=130,rot=-.1):
    def f():w=sprite(s,size,col)[1];g.rr(-w/2-30,-94,w+60,188,24);g.fs('#ffffff',INK,20);g.rr(-w/2-30,-94,w+60,188,24);g.stroke(col,11);g.text(s,0,12,size,col)
    at(g,x,y,k,f,rot)
def aadhaar(g,x,y,k):
    def f():
        g.rr(-200,-120,400,240,26);g.fs('#ffffff',INK,10);g.rr(-200,-120,400,56,26);g.fs('#ffb067',INK,7);g.text('आधार',0,-88,44,INK)
        g.rr(-170,-42,92,104,12);g.fs('#d5ecff',INK,6);g.circ(-124,-8,22);g.fill('#7b8fb8');g.ell(-124,46,34,18);g.fill('#7b8fb8')
        for i in range(2):g.rr(-55,-30+i*34,(210,150)[i],16,8);g.fill('#c9c4d8')
        g.text('XXXX XXXX XXXX',0,92,42,INK)
    at(g,x,y,k,f)
def passbook(g,x,y,k,col,val,vc,op):
    def f():
        g.rr(-190,-240,380,480,26);g.fs('#ffffff',INK,11);g.text('बैलेंस',0,-160,56,INK)
        for i in range(3):g.rr(-140,-95+i*40,280,14,7);g.fill('#d9d4e6')
        g.text(val,0,120,100,vc)
        if op<1:
            w=380*(1-op);g.rr(-190,-240,max(20,w),480,26);g.fs(col,INK,11)
            if op<.35:g.text('पासबुक',-190+w/2,-60,70,'#ffffff',k=1-op)
    at(g,x,y,k,f)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        sky(g,t);T=1.25;hit=u>T
        bank(g,265,1190,1.12,AC,'तुम्हारा बैंक','sad' if hit else 'ok',t);bank(g,815,1190,1.12,BC,'दूसरा बैंक','shock' if hit and u<2.1 else 'ok',t,glow=hit)
        k=cl((u+.35)/(T+.35));P=[(150,480),(150,600),(200,700),(330,700),(520,700),(700,480),(815,760)]
        if k<1:
            for i in range(8):
                kk=k-.035*i
                if kk>0:p=bez(P,kk);g.circ(p[0],p[1],34-3.4*i);g.fill('#fff3a0',.55)
            coin(g,*bez(P,k),84)
        else:coin(g,815,690-26*abs(sin(t*5)),84)
        if q<.5:head(g,'ये पैसा कहाँ गया?',u,-.5,size=128)
        else:head(g,'दूसरे बैंक में!',u,.5*d,'#ffe14d',size=150)
        if q>.12 and q<.5:tick(g,265,655,44,pop(u,.12*d));g.tag('खाता नंबर सही',265,535,52,bg='#ffffff',k=pop(u,.12*d))
        if q>.5:g.text('?',265,640,250,'#ff2d3d','#ffffff',16,k=pop(u,.8*d))
    elif b==1:
        c.rectangle(0,0,W,H);g.grad('#157a5a','#7fdc8b');c.fill()
        for i in range(16):
            x,y=1080*rnd(i,4),520+820*rnd(i,5)
            if abs(x-540)>330:g.rr(x-8,y,16,40,4);g.fs('#8a5230',INK,5);g.circ(x,y-14,42);g.fs('#2fae62',INK,7)
        P=[(540,720),(1080,820),(900,980),(540,960),(120,940),(80,1150),(560,1230)];road(g,P);office(g,540,740,.95);bank(g,700,1330,.72,AC,'',t=t)
        for i in range(3):
            k=(u*.42+i/3)%1;p=bez(P,k);coin(g,p[0],p[1]-14,46)
        if u<1.9:bar(g,540,400,720,[('pfms dbt',INK)],64);x=835;g.circ(x-8,392,24);g.stroke(INK,10);c.move_to(x+10,410);c.line_to(x+30,430);g.stroke(INK,12)
        else:head(g,'पैसे का रास्ता',u,1.9,'#ffe14d',size=150)
    elif b==2:
        sky(g,t,'#5a3fd6','#f6b8ff','#6a5b9e',1130);c.rectangle(0,1170,W,150);g.fs('#4a4468',INK,9)
        for i in range(6):g.rr(i*200+20,1238,110,14,6);g.fill('#ffe58a')
        k=ramp(u,.0,.32*d);x=lerp(-60,300,k);a=x/90
        c.save();c.translate(x,1090);c.rotate(a);c.translate(-x,-1090);coin(g,x,1090,92);c.restore()
        g.rr(440,860,70,330,12);g.fs('#ffffff',INK,10);wob=.05*sin(u*20)*max(0,1-abs(u-.34*d)*2)
        c.save();c.translate(475,905);c.rotate(pi+wob);g.rr(-20,-22,390,44,12);g.fs('#ffffff',INK,9)
        for i in range(4):g.rr(40+i*88,-18,44,36,4);g.fill('#ff2d3d')
        c.restore();g.circ(475,850,34);g.fs('#ff2d3d',INK,8)
        o=ramp(u,.52*d,.5)
        def reg():
            g.rr(-190,-230,380,460,20);g.fs('#fff8e3',INK,11)
            for i in range(6):g.rr(-140,-160+i*62,280,16,8);g.fill('#d8cdb0')
            w=380*(1-o)
            if o<1:g.rr(-190,-230,max(16,w),460,20);g.fs('#c2452d',INK,11)
            if o<.4:g.text('लिस्ट',-190+w/2,0,110,'#ffffff')
        at(g,790,900,1.05*pop(u,.2*d),reg);trendu(g,790 if q<.55 else 700+190*sin(t*2),620 if q<.55 else 900+60*cos(t*2.4),.55 if q<.55 else .72,t,talk=tk)
        head(g,'आधार से भेजा पैसा' if q<.55 else 'पहले लिस्ट देखो',u,-.1 if q<.55 else .55*d,'#ffffff' if q<.55 else '#ffe14d',size=116 if q<.55 else 136)
    elif b==3:
        bg(g,t,'#0a2540','#1fa5a0',mode=2);z=1+.05*u
        def cover():
            g.rr(-330+22,-400+26,660,800,40);g.fill(INK,.35);g.rr(-330,-400,660,800,40);g.fs('#c2452d',INK,16);g.rr(-330,-400,84,800,40);g.fs('#8f2d1b',INK,12);g.rr(-205,-330,490,660,24);g.stroke('#ffd76a',10)
            g.text('NPCI',40,-150,190,'#ffe14d',INK,16);g.text('मैपर',40,60,200,'#ffffff',INK,16);g.text('आधार और बैंक की लिस्ट',40,250,50,'#ffffff',maxw=440)
        at(g,540,900,z*pop(u,-.15),cover,-.03);head(g,'लिस्ट का नाम',u,-.2,size=130)
    elif b==4:
        shake=14*sin(u*70)*max(0,1-abs(u-.62*d)*3.2);c.save();c.translate(shake,0)
        bg(g,t,'#4a0d3a' if q>.62 else '#3d2a8c','#ff5a6e' if q>.62 else '#8a7bff',mode=1);page(g,540,890,880,680)
        X=(270,540,815);N=('आधार','बैंक','खाता नंबर')
        for i in range(3):
            g.rr(X[i]-130,585,260,96,18);g.fs(('#ffb067','#9fd0ff','#ffd0d8')[i],INK,8);g.text(N[i],X[i],639,54,INK)
        for r in range(3):
            y=770+r*150;c.move_to(150,y+72);c.line_to(940,y+72);g.stroke('#d8cdb0',6);g.text('XXXX',270,y+6,62,INK);bank(g,540,y+48,.27,(AC,BC,'#1fae6a')[r],'',t=t+r)
            if q<.62:g.text('?',815,y+6,90,'#b9a9c9')
            else:g.rr(760,y-6,110,12,6);g.fill('#ff2d3d')
        c.restore()
        if q>.62:stamp(g,'होता ही नहीं!',650,1000,pop(u,.62*d,.28),'#e0243a',122)
        head(g,'अब ट्विस्ट!' if q<.35 else 'खाता नंबर?' if q<.62 else 'खाता नंबर नहीं!',u,-.2 if q<.35 else .35*d if q<.62 else .62*d,'#ffe14d' if q<.35 or q>.62 else '#ffffff',size=150 if q<.35 else 138)
    elif b==5:
        bg(g,t,'#064b57','#3fd0b6',mode=1);head(g,'सिर्फ़ इतना लिखा है',u,-.1,size=116);k=ramp(u,.3*d,.5)
        aadhaar(g,lerp(540,290,k),lerp(860,800,k),lerp(1.45,1.05,k))
        if k>0:
            bank(g,820,1000,1.0*max(.02,k),AC,'',t=t,glow=q>.75)
            for i in range(4):
                kk=pop(u,(.42+.05*i)*d,.25);x=515+i*32
                if kk>.01:g.ell(x,840,26*kk,17*kk if i%2 else 24*kk);g.stroke(INK,20);g.ell(x,840,26*kk,17*kk if i%2 else 24*kk);g.stroke('#ffd23f',10)
        g.tag('तुम्हारा आधार',290,1080,56,bg='#ffffff',k=pop(u,.45*d));g.tag('कौन सा बैंक',820,1080,56,bg='#ffffff',k=pop(u,.7*d))
        if q>.7:tick(g,540,1230,56,pop(u,.78*d))
    elif b==6:
        T1,T2,T3=.33*d,.55*d,.68*d;bg(g,t,'#2b1470' if u<T3 else '#0a5a3c','#a07bff' if u<T3 else '#5fe39a',mode=0 if u<T3 else 2);page(g,540,745,860,330)
        g.text('XXXX',305,751,84,INK);g.arrow(425,745,530,745,INK,13)
        w=ramp(u,T1,T2-T1)
        if w<1:
            c.save();c.rectangle(560+330*w,560,420,360);c.clip();bank(g,740,880,.68,AC,'',t=t);c.restore();
            if w>0:
                x=560+330*w;y=745+90*sin(u*22)
                for i in range(5):g.circ(x-20-22*i,870+10*rnd(i),8);g.fill('#ff9db8')
                at(g,x,y,1,lambda:(g.rr(-46,-80,92,160,20),g.fs('#ff7fa8',INK,10),g.rr(-46,-10,92,90,20),g.fs('#3f7bff',INK,8)),.3)
        else:bank(g,740,880,.68*pop(u,T2,.3),BC,'',t=t,glow=1)
        if u<T1:g.tag('पहले वाला बैंक',540,1010,64,bg='#ffffff',k=pop(u,.05*d))
        elif u<T3:g.tag('नया बैंक जुड़ा',540,1010,64,k=pop(u,T1))
        if u>T3:
            k=ramp(u,T3,.75);bank(g,240,1330,.62,AC,'','sad',t);bank(g,820,1330,.8,BC,'','ok',t,glow=k>=1)
            coin(g,lerp(540,820,k),lerp(980,1030,k)-60*sin(pi*k)-(12*abs(sin(t*6)) if k>=1 else 0),66)
        head(g,'पुरानी एंट्री' if u<T1 else 'मिट गई!' if u<T3 else 'आख़िर वाला बैंक',u,-.1 if u<T1 else T1 if u<T3 else T3,'#ffffff' if u<T1 else '#ffe14d',size=150 if u<T3 else 126)
    elif b==7:
        bg(g,t,'#8a3a00','#ffc04d',mode=2);head(g,'दूसरा खाता देखो',u,-.1,'#ffffff' if q<.5 else '#ffe14d',size=132)
        o1=ramp(u,.12*d,.4);o2=ramp(u,.58*d,.4)
        passbook(g,300,850,1.05,AC,'₹0','#e0243a',o1);passbook(g,780,850,1.05+.05*sin(t*8)*(o2>=1),BC,'₹ आया',"#0c9b57",o2)
        if o1>=1:cross(g,440,625,40,pop(u,.12*d+.4))
        if o2>=1:
            tick(g,935,625,44,pop(u,.58*d+.4));coin(g,500,1215-60*abs(sin(t*5)),58)
        trendu(g,lerp(300,700,ramp(u,.4*d,.5)),1215,.66,t,talk=tk)
    elif b==8:
        bg(g,t,'#0b2f8a','#4cc3ff',mode=1);head(g,'यहाँ देखो',u,-.1,'#ffe14d',size=160);phone(g,540,910,740,840,'#eef6ff')
        bar(g,540,650,664,[('myaadhaar.uidai',INK),('.gov.in','#0c9b57')],45,'#0c9b57')
        pr=u>.42*d;s=.95 if pr and u<.42*d+.18 else 1
        at(g,540,820,s,lambda:(g.rr(-300,-68,600,136,36),g.fs('#0c9b57' if pr else '#ffffff',INK,9),g.text('बैंक सीडिंग स्टेटस',0,7,64,'#ffffff' if pr else INK)))
        if u>.58*d:
            k=pop(u,.58*d);at(g,540,1075,k,lambda:(g.rr(-300,-155,600,310,34),g.fs('#ffffff',INK,9)));bank(g,390,1200,.55*k,BC,'',t=t);g.text('जुड़ा बैंक',650,1050,64,INK,k=k);tick(g,650,1140,38,pop(u,.7*d))
        else:
            X,Y=lerp(860,700,ramp(u,.15*d,.8)),lerp(1230,840,ramp(u,.15*d,.8));at(g,X,Y,1.5,lambda:(c.move_to(0,0),c.line_to(0,90),c.line_to(22,70),c.line_to(40,108),c.line_to(58,100),c.line_to(42,62),c.line_to(70,60),c.close_path(),g.fs('#ffffff',INK,7)))
    else:
        bg(g,t,'#c21f6b','#ffa04d',mode=2);head(g,'तुम्हें पता है?',u,-.1,'#ffe14d',size=150)
        j=26*abs(sin(t*5));bank(g,235,1120-j,.95,AC,'','ok',t);bank(g,845,1120-26+j,.95,BC,'','ok',t);trendu(g,540,800,1.0,t,talk=tk)
        g.tag('हाँ',235,640,100,bg='#8ff0a4',k=pop(u,.62*d),rot=-.08);g.tag('ना',845,640,100,bg='#ffb3bd',k=pop(u,.78*d),rot=.08)
        g.tag('कोई नंबर मत लिखना',540,1215,62,bg='#ffffff',k=pop(u,.3));g.tag('ये सरकारी चैनल नहीं है',540,1320,42,bg='#ffffff')
if __name__=='__main__':run('dbt',draw)
