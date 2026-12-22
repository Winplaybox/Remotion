from kit import *
INK='#142036'
NA,CL='#b06bff','#37c978'
def bg(g,a='#e7f6ff',b='#9cc9ea'):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def glass(g,x,y,w,h,lev,t,salt=0,spoon=0,liq='#7fcdf2'):
    c=g.c;c.move_to(x-w/2,y-h);c.line_to(x-w*.42,y);c.line_to(x+w*.42,y);c.line_to(x+w/2,y-h);c.close_path();g.fill('#ffffff',.35)
    q=lev/h;c.move_to(x-w*(.42+.08*q),y-lev+6*sin(t*4));c.line_to(x-w*.42,y);c.line_to(x+w*.42,y);c.line_to(x+w*(.42+.08*q),y-lev-6*sin(t*4));c.close_path();g.fill(liq,.85)
    if spoon:a=t*6;sx=x+w*.2*cos(a);c.move_to(sx,y-90);c.line_to(x+w*.35+30*cos(a),y-h-190);g.stroke(INK,30);c.move_to(sx,y-90);c.line_to(x+w*.35+30*cos(a),y-h-190);g.stroke('#cfd9e6',16);g.ell(sx,y-80,54,30);g.fs('#cfd9e6',INK,8)
    for i in range(70):
        if salt<=0:break
        k=salt*1.3-rnd(i,4)*.3
        if k<=0:continue
        px=x+(rnd(i)-.5)*w*.7;py=y-14-rnd(i,1)*36
        if spoon:a=t*6+i;px=x+cos(a)*w*.34*rnd(i,2);py=y-30-rnd(i,1)*lev*.6
        r=9*cl(k);g.c.rectangle(px-r,py-r,2*r,2*r);g.fs('#ffffff','#7d93ad',3)
    c.move_to(x-w/2,y-h);c.line_to(x-w*.42,y);c.line_to(x+w*.42,y);c.line_to(x+w/2,y-h);g.stroke(INK,16)
def ion(g,x,y,r,na,sign=1,face=0,t=0,a=1):
    g.circ(x,y,r);g.fs(NA if na else CL,INK,max(4,r*.09));g.ell(x-r*.35,y-r*.42,r*.24,r*.15);g.fill('#ffffff',.6)
    if face:
        for d in(-1,1):g.circ(x+d*r*.32,y-r*.05,r*.11);g.fill(INK)
        g.c.move_to(x-r*.24,y+r*.28);g.c.curve_to(x-r*.1,y+r*.45,x+r*.1,y+r*.45,x+r*.24,y+r*.28);g.stroke(INK,r*.08)
    elif sign:g.text('+' if na else '−',x,y-r*.02,int(r*1.35),'#ffffff')
def mol(g,x,y,r,a):
    c=g.c;c.save();c.translate(x,y);c.rotate(a)
    for d in(-1,1):g.circ(d*r*.8,r*.72,r*.52);g.fs('#ffffff',INK,4)
    g.circ(0,0,r);g.fs('#ff5a4d',INK,5);c.restore()
def shell(g,x,y,R,r,na,t,n=6,k=1):
    # oxygen faces Na+, hydrogens face Cl-
    for i in range(n):
        a=i*TAU/n+t*.35;q=lerp(R*2.6,R,k);mol(g,x+q*cos(a),y+q*sin(a),r,(a-pi/2) if na else (a+pi/2))
def grid(g,cx,cy,n,m,s,r,t,sign=1,face=0,miss=()):
    for j in range(m):
        for i in range(n):
            if (i,j) in miss:continue
            ion(g,cx+(i-(n-1)/2)*s,cy+(j-(m-1)/2)*s,r*(.86 if (i+j)%2==0 else 1.08),(i+j)%2==0,sign,face,t)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#ffe9a8','#f3a25a');glass(g,540,1330,520,600,440,t,cl(1.25-u*.55) if u>.6 else 1,u>.5)
        g.text('नमक गया कहाँ?',540,350,150,'#ffffff','#a8431a',16,k=.85+.15*pop(t,0,.3))
        if u>2.1:g.text('ग़ायब!',540,540,150,'#ffe14d',INK,16,k=pop(u,2.1),rot=-.06)
    elif b==1:
        bg(g,'#ff8a5c','#a31f2f');c.save();c.translate(400,1010);c.rotate(.06*sin(t*3));g.rr(-190,-190,380,380,40);g.fs('#ffffff',INK,12);g.rr(-150,-150,120,300,26);g.fill('#dbe9f7')
        for d in(-1,1):g.ell(d*66+20,-10,30,38);g.fill(INK)
        c.move_to(-20,80);c.curve_to(6,64,34,64,60,80);g.stroke(INK,11);c.restore()
        g.thermo(850,1170,520,lerp(.05,.97,ramp(u,.8,1.8)),'800°C',k=pop(u,.3));g.text('पिघला? नहीं!',540,350,155,'#ffffff',INK,18,k=pop(u,.1))
        for i in range(4):g.flame(230+110*i,1350,120*ramp(u,.8,1),t,i)
    elif b==2:
        bg(g,'#1f3b66','#0b1730');z=ramp(u,.5,1.1)
        if z<.99:c.save();c.translate(540,900);k=1+2.2*z;c.scale(k,k);c.rotate(.2*(1-z));g.rr(-90,-90,180,180,10);g.fs('#ffffff','#7d93ad',6);c.restore()
        if z>.35:
            c.push_group();grid(g,540,955,5,5,176,82,t,0,1);c.pop_group_to_source();c.paint_with_alpha(ramp(z,.35,.5))
        g.text('एक दाने के अंदर',540,300,125,'#ffffff',INK,16,k=pop(u,.6))
        for L,co,x,a in(('सोडियम',NA,320,1.9),('क्लोराइड',CL,760,2.4)):g.tag(L,x,445,60,bg=co,k=pop(u,a))
    elif b==3:
        bg(g,'#2d4f86','#101f3f');d=150+18*sin(t*4)*0;p=1-ramp(u,2.0,.35);q=130*p+0
        ion(g,540-145-q,900,150,1);ion(g,540+175+q,900,180,0)
        for i in range(4):
            a=(t*1.8+i/4)%1
            if p>.05:g.arrow(540-60+20*a,820+50*i,540+20,820+50*i,'#ffe14d',9,.0)
        if p<.1:
            for i in range(10):an=i*TAU/10;c.move_to(545+90*cos(an)*1.2,900+250*sin(an));c.line_to(545+130*cos(an)*1.2,900+300*sin(an));g.stroke('#ffe14d',12,1-ramp(u,2.4,.5))
        g.tag('सोडियम +',330,1190,66,bg=NA,fg='#ffffff',k=pop(u,.2));g.tag('क्लोराइड −',770,1190,66,bg=CL,k=pop(u,.8));g.text('चिपक गए',540,370,165,'#ffe14d',INK,18,k=pop(u,2))
    elif b==4:
        bg(g,'#bfe9ff','#4fa8dc');k=ramp(u,.6,1.2);pl=26*sin(t*6)*(k>.9)
        ion(g,350-pl*.4,900,120,1);ion(g,730+pl*.4,900,136,0)
        for i,dy in enumerate((-190,0,190)):
            mol(g,lerp(-160,190 if dy else 150,k),900+dy*.8,56,(pi-dy*.004)-pi/2) ;x2=lerp(1240,900 if dy else 945,k);mol(g,x2,900+dy*.8,56,(dy*.004)+pi/2+0)
        if k>.9:g.arrow(350,1130,180,1130,'#c0261b',20);g.arrow(730,1130,900,1130,'#c0261b',20)
        g.text('पानी की खींचातानी',540,360,125,'#ffffff','#0f4a78',16,k=pop(u,.3));g.tag('लाल सिरा: सोडियम',330,1270,46,bg='#ffffff',k=pop(u,1.6));g.tag('सफ़ेद सिरा: क्लोराइड',760,1340,46,bg='#ffffff',k=pop(u,2.8))
    elif b==5:
        bg(g,'#8fd3f4','#1d6fa8');T=[(0,0),(4,0),(0,1),(4,1),(1,0),(3,0)];mi=[q for i,q in enumerate(T) if u>.4+.5*i];grid(g,540,1130,5,3,130,58,t,1,0,mi)
        for i,(a,b_) in enumerate(T):
            k=ramp(u,.4+.5*i,1.2)
            if k<=0:continue
            x0=540+(a-2)*130;y0=1130+(b_-1)*130;X,Y=((170,620),(900,600),(190,880),(890,880),(420,700),(660,690))[i];x=lerp(x0,X,k);y=lerp(y0,Y,k)+8*sin(t*2+i);na=(a+b_)%2==0;ion(g,x,y,42 if na else 50,na);shell(g,x,y,92,22,na,t+i,6,k)
        g.text('एक-एक करके चोरी',540,340,130,'#ffffff','#0f3a63',16,k=pop(u,.2))
    elif b==6:
        bg(g,'#ffe3ec','#e88aa6')
        if u<2.1:
            glass(g,400,1290,420,560,430,t);c.save();c.translate(700,900);c.rotate(.12*sin(t*2));g.circ(0,0,190);g.fill('#dff3ff');g.circ(0,0,190);g.stroke(INK,30);c.move_to(136,136);c.line_to(270,290);g.stroke(INK,50);g.text('?',0,0,220,'#7d93ad');c.restore();g.text('दिखता नहीं',540,370,150,'#ffffff','#8c1d47',16,k=pop(u,.1))
        else:
            c.move_to(250,700);c.curve_to(240,1100,360,1340,540,1340);c.curve_to(720,1340,840,1100,830,700);c.close_path();g.fs('#ff6f7f',INK,14);c.move_to(540,740);c.line_to(540,1200);g.stroke('#c93c52',14)
            for i in range(26):g.circ(300+480*rnd(i),760+430*rnd(i,1)*(1-.5*abs(rnd(i)-.5)),15);g.fill('#ff9aa5')
            for i in range(9):y=lerp(500,820+330*rnd(i,2),ramp(u,2.1+.12*i,.5));ion(g,360+360*rnd(i,3),y,30,i%2)
            g.text('जीभ ने पकड़ लिया!',540,370,130,'#ffffff','#8c1d47',16,k=pop(u,2.1))
    elif b==7:
        bg(g,'#7fd0ff','#ffe7a3');g.glow(830,360,420,'#ffd23f',.8);g.circ(830,360,120);g.fs('#ffd23f','#c98400',10)
        for i in range(12):a=i*TAU/12+t*.5;c.move_to(830+150*cos(a),360+150*sin(a));c.line_to(830+200*cos(a),360+200*sin(a));g.stroke('#ffb400',14)
        L=1-ramp(u,.7,1.6);c.move_to(140,1040);c.curve_to(200,1290,880,1290,940,1040);c.close_path();g.fs('#e8eef6',INK,14);c.save();c.move_to(140,1040);c.curve_to(200,1290,880,1290,940,1040);c.close_path();c.clip();c.rectangle(0,1230-150*L,W,300*(L>.01));g.fill('#5fc0ee',.9)
        c.restore();q=1-L
        for i in range(90):
            if rnd(i,5)<q:x=540+(rnd(i)-.5)*440;y=1208-55*((x-540)/220)**2*.6-70*rnd(i,1)*(1-abs(x-540)/230);r=9+7*rnd(i,2);c.rectangle(x-r,y-r,2*r,2*r);g.fs('#ffffff','#7d93ad',3)
        for i in range(9):p=(t*.6+i/9)%1;g.puff(260+560*rnd(i),1020-330*p,16+30*p,.7*(1-p)*(L>.03))
        if u>2.1:g.text('नमक वापस!',430,600,150,'#ffffff','#1d4f7a',18,k=pop(u,2.1),rot=-.04)
        else:g.text('सबूत',400,420,170,'#ffffff','#1d4f7a',18,k=pop(u,.1))
    else:
        bg(g,'#ffcf6b','#d9702e');g.ell(540,1110,380,250);g.fs('#dfe7f0',INK,14);g.ell(540,1090,310,190);g.fs('#f5b81e','#b06b00',9);[(g.circ(540+260*(rnd(i)-.5)*1.7,1090+240*(rnd(i,1)-.5),13),g.fill('#d98a10')) for i in range(24)]
        for i,s in enumerate(('पानी?','नींबू?','आलू?')):g.tag(s,(220,540,860)[i],(720,640,720)[i],76,bg=('#8fd3f4','#ffe14d','#ffffff')[i],k=pop(u,.7+.3*i),rot=(-.06,0,.06)[i])
        for i in range(8):p=(t*.5+i/8)%1;g.puff(330+420*rnd(i),960-240*p,14+26*p,.5*(1-p))
        g.text('दाल में नमक ज़्यादा?',540,370,125,'#ffffff','#8c2f10',16,k=pop(u,.1),maxw=1000)
if __name__=='__main__':run('namak',draw)
