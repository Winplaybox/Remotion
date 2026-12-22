from kit import *
INK='#33102f'
def bg(g,a='#6d2a63',b='#2a0f33'):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def onion(g,x,y,s,t,cut=0,mood=0,tear=0):
    c=g.c;c.save();c.translate(x,y);c.scale(s,s);c.rotate(.03*sin(t*2))
    for i in range(5):c.move_to(-30+15*i,150);c.line_to(-50+25*i,205);g.stroke('#d9c28f',7)
    c.move_to(0,-235);c.curve_to(-30,-150,-190,-120,-190,20);c.curve_to(-190,130,-80,165,0,165);c.curve_to(80,165,190,130,190,20);c.curve_to(190,-120,30,-150,0,-235);c.close_path();g.fs('#f7dff0' if cut else '#b8327f',INK,11)
    if cut:
        for i in range(5):q=1-.18*(i+1);c.save();c.translate(0,18*(1-q));c.scale(q,q);c.move_to(0,-190);c.curve_to(-30,-140,-180,-110,-180,20);c.curve_to(-180,125,-80,158,0,158);c.curve_to(80,158,180,125,180,20);c.curve_to(180,-110,30,-140,0,-190);c.close_path();c.restore();g.stroke('#c0579a',9)
    else:
        for d in(-1.25,-.62,0,.62,1.25):c.move_to(0,-190);c.curve_to(d*60,-120,d*140,-20,d*70,160);g.stroke('#8d1f5d',6,.55)
        for d in(-1,1):
            g.ell(d*62,0,36,42);g.fs('#ffffff',INK,7);g.circ(d*62+7*sin(t*1.7),6,17);g.fill(INK);c.move_to(d*100,-66);c.line_to(d*30,-50+(14 if mood else -8));g.stroke(INK,12)
        c.move_to(-44,74);c.curve_to(-20,74+(34 if not mood else 20),20,74+(34 if not mood else 20),44,74-(18 if mood else 0));g.stroke(INK,11)
    c.restore()
def eye(g,x,y,s,t,red=0,wet=0):
    c=g.c;c.save();c.translate(x,y);c.scale(s,s)
    c.move_to(-240,0);c.curve_to(-130,-170,130,-170,240,0);c.curve_to(130,140,-130,140,-240,0);c.close_path();c.set_source_rgba(*hx('#ffffff'));c.fill_preserve();c.save();c.clip()
    if red:
        for i in range(16):an=i*TAU/16;c.move_to(240*cos(an),150*sin(an));c.line_to(125*cos(an+.12),105*sin(an+.12));g.stroke('#e8483f',6,red)
    dx=16*sin(t*2);g.circ(dx,-6,92);g.fs('#7a4a22',INK,8);g.circ(dx,-6,44);g.fill('#120810');g.circ(dx-28,-36,18);g.fill('#ffffff')
    if wet:c.rectangle(-260,120-110*wet+6*sin(t*5),520,200);g.fill('#69c9f5',.75)
    c.restore();c.move_to(-240,0);c.curve_to(-130,-170,130,-170,240,0);c.curve_to(130,140,-130,140,-240,0);c.close_path();g.stroke(INK,14)
    for i in range(6):q=-150+60*i;c.move_to(q,-112+abs(q)*.28);c.line_to(q*1.25,-176+abs(q)*.3);g.stroke(INK,10)
    c.restore()
def gas(g,x,y,r,t,i=0,a=.8):g.puff(x,y,r,a,'#b9f24a')
def tear(g,x,y,r):
    c=g.c;c.move_to(x,y-r*1.7);c.curve_to(x-r*.4,y-r,x-r,y-r*.4,x-r,y);c.curve_to(x-r,y+r*1.3,x+r,y+r*1.3,x+r,y);c.curve_to(x+r,y-r*.4,x+r*.4,y-r,x,y-r*1.7);c.close_path();g.fs('#69c9f5','#14547d',max(3,r*.12))
def cell(g,x,y,w,h,t,i,broken=0,mix=0):
    c=g.c;c.save();c.translate(x,y)
    if broken:c.rotate(.1*(-1)**i)
    g.rr(-w/2,-h/2,w,h,44);c.set_source_rgba(*hx('#f3c5e4'));c.fill_preserve();c.set_dash([26,34] if broken else []);g.stroke('#a13b7d',16);c.set_dash([])
    if not mix:g.ell(-w*.14,0,w*.23,h*.3);g.fs('#ffe9a6','#a8741a',8)
    for j in range(5):
        an=j*TAU/5+t*.7;px,py=(-w*.14+w*.12*cos(an),h*.15*sin(an));ex,ey=(w*.32+w*.06*cos(an*1.3),h*.3*sin(an+1))
        if mix:px,py=w*.36*cos(an+i),h*.32*sin(an*1.3);ex,ey=px+26,py+16
        g.circ(px,py,17);g.fs('#ffc21a','#7d5205',5)
        g.rr(ex-15,ey-15,30,30,7);g.fs('#33b6e8','#0d4a68',5)
    c.restore()
def knife(g,x,y,rot,s=1,sharp=1):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.move_to(0,0);c.line_to(-360,-20);c.curve_to(-430,-20,-470,-70,-480,-110);c.line_to(0,-110);c.close_path();g.fs('#e4edf5',INK,10)
    c.move_to(-10,-14);c.line_to(-370,-34);g.stroke('#ffffff' if sharp else '#8b95a3',10)
    g.rr(0,-112,230,76,30);g.fs('#7a4a22',INK,10);[(g.circ(50+60*i,-74,10),g.fill('#e6c79c')) for i in range(3)];c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#ffcf4d','#e8663c')
        for i in range(12):an=i*TAU/12+t*.12;g.poly([(540,930),(540+1500*cos(an),930+1500*sin(an)),(540+1500*cos(an+.26),930+1500*sin(an+.26))]);g.fill('#ffffff',.12)
        onion(g,540,960,1.75,t,0,1)
        g.text('मैं बेकसूर हूँ!',540,360,150,'#ffffff',INK,16,k=.8+.2*pop(t,0,.3),rot=-.04)
        if u>1.5:g.tag('रुलाने वाली गैस: 0',540,540,66,bg='#b9f24a',k=pop(u,1.5))
    elif b==1:
        bg(g);z=1+4*ramp(u,2.4,1.5)**2;c.save();c.translate(540,960);c.scale(z,z);onion(g,0,0,1.7,t,1);c.restore()
        if u<2.6:
            for s in(-1,1):p=(t*.8+.5*(s>0))%1;tear(g,540+s*390,560+520*p,34)
        g.text('तो आँसू क्यों?' if u<2.2 else 'अंदर चलो',540,370,150,'#ffffff','#8d1f5d',16,k=pop(u,.1 if u<2.2 else 2.2))
    elif b in(2,3):
        bg(g,'#f9e4f3','#d79ac4');br=b==3 and u>.5
        if b==2:c.save();c.translate(540,930);c.scale(2.1,2.1);cell(g,0,0,440,310,t*.6,0);c.restore()
        else:
          for i in range(6):cell(g,290+500*(i%2),640+290*(i//2),440,250,t,i,br and i//2==1 or (br and u>1.1),br and (u>1.3))
        if b==2:
            g.text('अलग-अलग बंद',540,330,130,'#ffffff','#8d1f5d',16,k=pop(u,.4));
            for lab,co,x,a in(('सल्फर वाला','#ffc21a',400,2.0),('एंज़ाइम','#5fd0f7',820,3.4)):g.tag(lab,x,700,62,bg=co,k=pop(u,a))
        else:
            y=lerp(300,1010,ramp(u,.15,.35));knife(g,760,y if u<1.2 else lerp(1010,300,ramp(u,1.2,.5)),-.05,1.25)
            if u>1.2:g.text('मिल गए!',540,380,170,'#ffffff','#c0261b',18,k=pop(u,1.2),rot=-.05)
    elif b==4:
        bg(g,'#3a1650','#160820');c.rectangle(0,1300,W,H);g.fill('#a5713d');onion(g,240,1160,.8,t,1);onion(g,430,1210,.6,t,1)
        for i in range(24):
            p=(t*.38+i/24)%1;x=lerp(300,800,sm(p))+40*sin(p*9+i);y=1100-560*p+30*sin(i*2+t*2);gas(g,x,y,16+34*p,t,i,.55*(1-p*.5))
        eye(g,790,560,.95,t,ramp(u,3,1));g.text('नई गैस',330,360,130,'#b9f24a',INK,16,k=pop(u,.7))
        g.tag('सीधे आँख तक',700,820,62,bg='#ffffff',k=pop(u,2.6))
    elif b==5:
        bg(g,'#ffd8c9','#e98f7c');eye(g,540,800,1.75,t,1-ramp(u,2,1.6),ramp(u,1.3,1.2))
        for i in range(8):
            a=1.8+.28*i;p=cl((u-a)/1.0)
            if 0<p<1:tear(g,300+480*rnd(i),980+420*p*p,40)
        for i in range(8):gas(g,180+720*rnd(i,1),520+60*sin(t*2+i),26,t,i,.6*(1-ramp(u,2,1.5)))
        g.text('जलन!' if u<1.4 else 'आँसू से धुलाई',540,360,150,'#ffffff','#a3271b',16,k=pop(u,.2 if u<1.4 else 1.4))
    elif b==6:
        c.rectangle(0,0,W,H);g.grad('#aee3f5','#e9f7d9',0,1000);c.fill();c.rectangle(0,1120,W,H);g.grad('#8a5a33','#4c2d16',1120,H);c.fill();c.rectangle(0,1105,W,22);g.fill('#5fa838')
        for i in range(4):c.move_to(700,960);c.curve_to(690+30*i,800,640+60*i,700,600+80*i,620+30*(i%2));g.stroke('#4d9a3a',20)
        onion(g,700,1130,.95,t,0,1)
        for i in range(12):p=(t*.5+i/12)%1;gas(g,600-230*p,1080-110*p+30*sin(i),12+30*p,t,i,.6*(1-p))
        x=lerp(340,240,ramp(u,2.4,1.0))+5*sin(t*20)*(u>2.2) # goat
        c.save();c.translate(x,960);g.rr(-190,-30,250,150,60);g.fs('#f4efe6',INK,9)
        for q in(-150,-90,0,40):c.move_to(q,110);c.line_to(q,205);g.stroke(INK,20);c.move_to(q,110);c.line_to(q,195);g.stroke('#f4efe6',9)
        g.ell(100,-50,86,62);g.fs('#f4efe6',INK,9);c.move_to(70,-105);c.curve_to(60,-170,20,-170,10,-190);g.stroke('#8b7355',18);g.ell(118,-66,16,18);g.fs('#ffffff',INK,5);g.circ(122,-64,8);g.fill(INK);c.move_to(130,-10);c.line_to(120,50);g.stroke('#c9bca4',16);c.restore()
        if u>2.2:p=(t*1.2)%1;tear(g,x+130,960+120*p,18)
        g.text('प्याज का हथियार',540,340,130,'#ffffff','#2d6b1f',16,k=pop(u,.4))
    elif b==7:
        for y0,A,B,L,sh in((0,'#d9f7c4','#6fb84a','तेज़ चाकू',1),(790,'#ffd0c4','#d3553f','कुंद चाकू',0)):
            c.save();c.rectangle(0,y0,W,H);c.clip();c.rectangle(0,y0,W,H);g.grad(A,B,y0,y0+900);c.fill()
            cy=650 if sh else 1210;d=60*abs(sin(t*3.2));sq=1-(0 if sh else .22*abs(cos(t*3.2)))
            for i in range(4):c.save();c.translate(300+i*160,cy+80);c.scale(1/sq if not sh else 1,sq);cell(g,0,-60,150,130,t,i,not sh,not sh);c.restore()
            knife(g,800,cy-60-d,0,.95,sh)
            for i in range(3 if sh else 14):p=(t*.5+i/14*(1 if not sh else 4.6))%1;gas(g,250+600*rnd(i,3),cy-120-240*p,14+26*p,t,i,.7*(1-p))
            g.tag(L,270,320 if sh else 880,64,bg='#ffffff');g.text('गैस कम' if sh else 'गैस ज़्यादा',760,320 if sh else 880,92,'#ffffff','#1d5c22' if sh else '#8c1d12',13,k=pop(u,1.9 if sh else 2.4));c.restore()
        c.rectangle(0,783,W,14);g.fill('#ffffff')
    else:
        bg(g,'#7a2f70','#2a0f33');onion(g,330,1050,1.15,t,0,0);g.seetu(770,1090,1.35,t,'shock' if u<1 else 'ok',tk)
        for i,s in enumerate(('पंखा?','चश्मा?','फ्रिज में रखा?')):g.tag(s,(300,780,540)[i],(560,560,700)[i],66,bg=('#ffd23f','#5fd0f7','#b9f24a')[i],k=pop(u,.5+.35*i),rot=(-.05,.05,0)[i])
        g.text('तुम्हारा जुगाड़?',540,380,150,'#ffffff',INK,16,k=pop(u,.1))
if __name__=='__main__':run('pyaaz',draw)
