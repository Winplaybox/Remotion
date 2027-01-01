from kit import *
INK='#1b2530'
def bg(g,t):
    g.c.rectangle(0,0,W,H);g.grad('#0f4c5c','#0a2a36');g.c.fill()
    for r in range(9):
        for q in range(7):g.rr(q*170-60+(r%2)*85,120+r*140,160,130,12);g.fill('#ffffff',.028)
    g.c.rectangle(0,1290,W,H);g.fill('#5b3a29');g.c.rectangle(0,1290,W,22);g.fill('#8a5a3c')
def stove(g,t,h):
    g.rr(250,1262,580,44,14);g.fs('#2c3238',INK)
    for i in range(7):g.flame(330+i*70,1264,h,t,i)
def body(g,t,cut,lid=0,water=1,open_=False,lift=0,mol=0,sp=1,boil=1):
    c=g.c;x0,x1,y0,y1=250,830,800,1175
    # handle
    g.rr(820,850,190,56,22);g.fs('#22262b',INK)
    g.rr(x0,y0,x1-x0,y1-y0,60);g.fs('#c4ced6',INK,9)
    g.rr(x0+26,y0+40,34,250,17);g.fill('#ffffff',.45)
    if not open_ or lid<1:
        c.save();c.translate(0,-lid*340);c.rotate(0)
        c.move_to(x0-14,y0+22);c.curve_to(x0+60,y0-135,x1-60,y0-135,x1+14,y0+22);c.close_path();g.fs('#aab6bf',INK,9)
        g.rr(830,y0-20,190,50,20);g.fs('#22262b',INK)
        if cut>0:
            c.move_to(x0+22,y0+14);c.curve_to(x0+85,y0-102,x1-85,y0-102,x1-22,y0+14);c.close_path();c.set_source_rgba(*hx('#12303c',cut));c.fill()
        g.rr(518,y0-140,44,50,8);g.fs('#7b8791',INK,7)
        c.restore()
    if cut>0:
        c.save();g.rr(x0+24,y0+(0 if not open_ else 4),x1-x0-48,y1-y0-24,42);c.clip()
        c.rectangle(x0,y0-10,700,500);c.set_source_rgba(*hx('#12303c',cut));c.fill()
        wy=y0+165;c.move_to(x0,wy)
        for i in range(30):c.line_to(x0+i*20,wy+7*sin(i*.8+t*7*boil))
        c.line_to(x1,y1);c.line_to(x0,y1);c.close_path();c.set_source_rgba(*hx('#3aa0d8',.85*cut));c.fill()
        for i in range(34):
            g.ell(x0+50+rnd(i)*480,y1-48-rnd(i,1)*52+6*sin(t*5+i)*boil,15,10);g.fill('#f4b93a',cut)
        for i in range(int(26*boil)):
            p=(t*(.7+rnd(i,2))+rnd(i,3))%1;g.circ(x0+50+rnd(i,4)*480,y1-40-p*170,4+9*p);g.stroke('#dff4ff',3,.8*cut)
        c.restore()
        c.save()
        if not open_:
            c.move_to(x0+24,y0+162);c.line_to(x0+24,y0+14);c.curve_to(x0+85,y0-100,x1-85,y0-100,x1-24,y0+14);c.line_to(x1-24,y0+162);c.close_path();c.clip()
        for i in range(int(mol)):
            vx=(.5+rnd(i,5))*sp;vy=(.6+rnd(i,6))*sp
            if open_:
                p=(t*.45*(.6+rnd(i,7))+rnd(i,8))%1;x=x0+60+rnd(i,5)*460+30*sin(p*6+i);y=y0+150-p*520;a=(1-p)*cut
            else:
                x=x0+42+tri(rnd(i,7)*2+vx*t)*496;u=(x-540)/280;top=y0-78+88*u*u;y=lerp(top,y0+150,tri(rnd(i,8)*2+vy*t));a=cut
            g.circ(x,y,13);g.fill('#ff8f5a' if sp>1.5 else '#bfe9ff',a);g.circ(x-4,y-4,4);g.fill('#ffffff',.8*a)
        c.restore()
def weight(g,t,lift,steam):
    y=640-lift
    if steam>0:
        for i in range(16):
            p=(t*1.6+i/16)%1
            for s in(-1,1):g.puff(540+s*(30+p*240),690-lift*.3-p*150+20*sin(i*3+t*4),(12+46*p),.55*(1-p)*steam)
    g.rr(500,y-30,80,92,16);g.fs('#30363d',INK,8);g.rr(514,y-14,16,60,8);g.fill('#ffffff',.25);g.rr(484,y-44,112,28,12);g.fs('#d9483b',INK,7)
def draw(g,v,t):
    b,u=v.beat(t);d=v.T[b][1]-v.T[b][0];c=g.c;bg(g,t);tk=v.talk(t)
    if b==0:
        sh=5*sin(t*60);c.save();z=1.12-.1*ramp(t,0,2);c.translate(540+sh,960);c.scale(z,z);c.translate(-540,-960)
        stove(g,t,86);body(g,t,0);weight(g,t,26+8*sin(t*40),1);c.restore()
        g.text('सीटी = खाना तैयार?',540,330,104,'#ffd23f','#141414',14,k=.9+.1*pop(t,0,.3),maxw=900)
        if u>2.3:
            k=pop(u,2.3,.35);g.text('ग़लत!',540,520,190,'#ff4b3e','#ffffff',14,k=k,rot=-.08)
    elif b==1:
        stove(g,t,80);k=ramp(u,.7,.9);body(g,t,k,mol=22*k,sp=1);weight(g,t,0,0)
        xx=lerp(120,960,cl((u-.1)/.9))
        if u<1.4:
            g.poly([(120,560),(xx,lerp(560,1230,(xx-120)/840))],False);g.stroke('#ffffff',14);g.glow(xx,lerp(560,1230,(xx-120)/840),150,'#fff3b0',.9)
        g.text('काट के देखो!',540,360,130,'#ffffff','#141414',14,k=pop(u,.3))
    elif b==2:
        lid=ramp(u,0,.7);f=70+75*ramp(u,3.6,1.2);stove(g,t,f);body(g,t,1,lid=lid,open_=True,mol=26,boil=1.1)
        g.thermo(150,1140,420,.62,'100°C',k=pop(u,.6))
        g.text('खुला बर्तन',600,330,110,'#ffffff','#141414',12,k=pop(u,.4))
        if u>4.2:g.tag('आँच बढ़ी, पर तापमान वही!',560,470,60,k=pop(u,4.2))
    elif b==3:
        k=1-ramp(u,0,.6);stove(g,t,90);body(g,t,1,lid=k,mol=22+75*ramp(u,1.4,3.6),sp=1+.9*ramp(u,1.4,3.6));weight(g,t,0 if k<.05 else k*340,0)
        gauge(g,540,430,1+ramp(u,1.4,3.6),pop(u,.8))
        if u>2.6:
            for i in range(6):
                a=pi+ (i+.5)*pi/6;q=14*sin(t*9);g.arrow(540+(210+q)*cos(a),955+(130+q)*sin(a)*1.0,540+(262+q)*cos(a),955+(185+q)*sin(a),'#ffd23f',9)
    elif b==4:
        stove(g,t,95);body(g,t,1,mol=97,sp=1.9);weight(g,t,0,0);p=ramp(u,1.2,2.4)
        g.thermo(150,1140,420,.62+.3*p,f'{int(100+21*p)}°C',k=1);gauge(g,600,420,2,1)
    elif b==5:
        g.text('दाल गलने की रेस',540,300,110,'#ffffff','#141414',12,k=pop(u,.1))
        p=cl((u-.5)/3.4)
        for y,n,s,co,T in((640,'खुला बर्तन',1/3,'#bfe9ff','100°C'),(1010,'कुकर',1,'#ff8f5a','121°C')):
            g.text(n,330,y-95,76,'#ffffff');g.tag(T,820,y-95,54)
            g.rr(120,y,840,110,55);g.fs('#0b2029',INK,8);q=cl(p*s);g.rr(128,y+8,max(94,824*q),94,47);g.fill(co)
            for i in range(10):
                g.ell(200+i*76,y+55,23-6*(q>i/10),16+(8*sin(i) if q>i/10 else 0));g.fill('#f4b93a' if q<=i/10 else '#c98a14')
        if p>=1:g.text('3 गुना तक तेज़!',540,1240,130,'#ffd23f','#141414',14,k=pop(u,3.9),rot=-.04)
    elif b==6:
        z=lerp(1,1.75,ramp(u,.2,.9));c.save();c.translate(540,820);c.scale(z,z);c.translate(-540,-lerp(960,740,ramp(u,.2,.9)))
        L=ramp(u,3.1,.35);stove(g,t,95);body(g,t,1,mol=97,sp=2.1);weight(g,t,(34+7*sin(t*42))*L,L);c.restore()
        if 1<u<3.2:g.arrow(300,470,440,560,'#ffd23f',14);g.tag('ये भार (weight)',310,410,58,k=pop(u,1))
        if u>4.9:g.text('सीईईई!',800,380,140,'#ffffff','#d9483b',16,k=pop(u,4.9)*(1+.04*sin(t*50)),rot=.12)
    elif b==7:
        stove(g,t,80);p=.5+.5*sin(t*4);body(g,t,1,mol=80,sp=1.6);weight(g,t,26*p,p)
        g.text('सीटी = प्रेशर कंट्रोलर',540,370,112,'#ffd23f','#141414',14,k=pop(u,.6),maxw=900)
    elif b==8:
        c.save();c.translate(7*sin(t*70),5*cos(t*63));stove(g,t,110);body(g,t,1,mol=120,sp=2.7);weight(g,t,0,0)
        c.set_line_width(20);c.move_to(450,600);c.line_to(630,730);c.move_to(630,600);c.line_to(450,730);g.stroke('#ff4b3e',22);c.restore()
        c.rectangle(0,0,W,H);g.fill('#ff1e10',.16+.12*sin(t*9));g.text('सीटी जाम? रुको!',540,360,130,'#ffffff','#b3160c',18,k=pop(u,.1),maxw=950)
    else:
        g.text('कितनी सीटी?',540,350,150,'#ffd23f','#141414',14,k=pop(u,.1))
        g.seetu(540,900,2.5,t,'steam',tk)
        for i in range(4):
            if u>.5+i*.45:g.tag(['2','3','4','5+'][i],210+i*220,1260,80,bg=['#ffd23f','#7fe0b0','#ff9d8f','#bfe9ff'][i],k=pop(u,.5+i*.45))
def gauge(g,x,y,val,k):
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);g.circ(0,0,150);g.fs('#ffffff',INK,12)
    for i in range(9):
        a=pi*.8+i*pi*1.4/8;c.move_to(116*cos(a),116*sin(a));c.line_to(136*cos(a),136*sin(a));g.stroke('#d9483b' if i>5 else INK,8)
    a=pi*.8+pi*1.4*(val-.6)/1.7;c.move_to(0,0);c.line_to(104*cos(a),104*sin(a));g.stroke('#d9483b',14);g.circ(0,0,18);g.fill(INK);c.restore()
    g.text('दबाव',x,y+72*k,46,INK,k=k);g.tag(f'{val:.1f}x',x+235,y,70,k=k)
if __name__=='__main__':run('cooker',draw)
