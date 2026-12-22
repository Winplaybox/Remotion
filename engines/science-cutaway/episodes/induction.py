from kit import *
INK='#0b1220'
def dark(g,a='#1f2a44',b='#0a0f1e'):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b);c.fill()
    for i in range(10):c.move_to(0,i*210);c.line_to(W,i*210-120);g.stroke('#ffffff',3,.05)
def vessel(g,cx,by,w,h,t,boil=0,hot=0,cut=1):
    c=g.c;g.rr(cx-w/2,by-h,w,h,26);c.set_source_rgba(*hx('#dfe7f0' if not cut else '#eaf6ff'));c.fill()
    if cut:
        c.save();g.rr(cx-w/2,by-h,w,h,26);c.clip();c.rectangle(cx-w/2,by-h*.66+5*sin(t*8),w,h);g.fill('#4cb8ea')
        if boil:
            for i in range(18):p=(t*1.1+rnd(i))%1;g.circ(cx-w*.44+w*.88*rnd(i,1),by-30-h*.6*p,8+14*p);g.fill('#ffffff',.75)
        c.restore()
    g.rr(cx-w/2,by-h,w,h,26);g.stroke(INK,26);g.rr(cx-w/2,by-h,w,h,26);g.stroke('#aebccd',13)
    g.rr(cx-w/2-6,by-34,w+12,44,16);g.fs('#7d8aa0',INK,9)
    if hot:g.rr(cx-w/2,by-28,w,32,12);g.fill('#ff4b1f',hot);g.glow(cx,by-10,w*.62,'#ff5a1f',.5*hot)
    g.rr(cx+w/2+6,by-h*.8,190,40,18);g.fs('#2c3345',INK,8)
def hob(g,y,t,on=1,cut=0):
    c=g.c;g.rr(70,y,940,34,14);g.fs('#9fd3e8' if cut else '#11161f',INK,9)
    if not cut:
        g.rr(70,y+30,940,130,30);g.fs('#262d3c',INK,9);g.text('ON' if on else 'OFF',860,y+92,60,'#ff5a4d');[(g.circ(180+80*i,y+96,20),g.fill('#48546b')) for i in range(4)]
    else:
        g.rr(70,y+30,940,250,30);g.fs('#262d3c',INK,9)
def coil_side(g,y,t,on=1):
    for i in range(10):
        x=210+i*73;g.circ(x,y,30);g.fs('#e08a3c','#5e2d0a',8);s=sin(t*9);q=1 if i<5 else -1
        if on:
            if s*q>0:g.circ(x,y,9*abs(s));g.fill('#fff2c2')
            else:r=13*abs(s);g.c.move_to(x-r,y-r);g.c.line_to(x+r,y+r);g.stroke('#fff2c2',6);g.c.move_to(x+r,y-r);g.c.line_to(x-r,y+r);g.stroke('#fff2c2',6)
def field(g,cx,cy,t,k=1,flip=0):
    s=sin(t*5)
    for i in range(4):
        for d in(-1,1):
            r=110+85*i;g.c.save();g.c.translate(cx+d*r,cy);g.c.scale(r,r*.95*k);g.c.new_sub_path();g.c.arc(0,0,1,0,TAU);g.c.restore();g.c.set_dash([34,26],-t*150*(1 if s>0 else -1)*d);g.stroke('#52e0ff',9,(.35+.6*abs(s))*(1-.13*i));g.c.set_dash([])
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        dark(g,'#7ed3e8','#1d5c86');vessel(g,500,1070,520,400,t,1,0);hob(g,1080,t)
        for i in range(10):p=(t*.7+i/10)%1;g.puff(300+400*rnd(i),640-260*p,18+40*p,.7*(1-p))
        g.text('आग कहाँ है?',540,350,170,'#ffffff',INK,18,k=.85+.15*pop(t,0,.3))
        if u>1:g.circ(500,1160,0);g.tag('आग: 0',300,1290,66,bg='#ff9c8f',k=pop(u,1))
    elif b==1:
        k=ramp(u,1.9,1.4);dark(g);c.save();c.translate(0,-230*k);vessel(g,500,1070,520,400,t,1,0);hob(g,1080,t,1,k>.05)
        if k>.05:g.rr(100,1120,880,230,22);g.fill('#0d1320',k);c.push_group();coil_side(g,1220,t);c.pop_group_to_source();c.paint_with_alpha(k)
        c.restore()
        g.text('ना लपट, ना तार' if u<2 else 'काँच के नीचे',540,340,135,'#ffffff',INK,16,k=pop(u,.1 if u<2 else 2))
        if u>3:g.tag('काँच',890,780,58,bg='#9fd3e8',k=pop(u,3))
    elif b==2:
        dark(g,'#12304a','#071320')
        c.move_to(540,920)
        for i in range(400):a=i*.1;r=16+i*.98;c.line_to(540+r*cos(a),930+r*sin(a))
        g.stroke('#5e2d0a',34);c.move_to(540,930)
        for i in range(400):a=i*.1;r=16+i*.98;c.line_to(540+r*cos(a),930+r*sin(a))
        g.stroke('#e08a3c',20)
        s=2.6*sin(t*2.2)
        for i in range(46):q=(i/46*400+s*60)%400;a=q*.1;r=16+q*.98;g.circ(540+r*cos(a),930+r*sin(a),9);g.fill('#fff27a')
        g.text('ताँबे की कॉइल',540,340,140,'#ffb066',INK,16,k=pop(u,.6))
        if u>2.6:
            d=1 if cos(t*2.2)>0 else -1;g.arrow(540-d*150,500,540+d*150,500,'#fff27a',20)
    elif b==3:
        dark(g,'#0d2b4d','#050c1a');field(g,540,1000,t);hob(g,1000,t,1,1);coil_side(g,1130,t)
        g.text('चुंबकीय क्षेत्र',540,340,150,'#52e0ff',INK,16,k=pop(u,.5));g.tag('हर पल पलटता',540,1330,62,bg='#ffffff',k=pop(u,2.4))
    elif b==4:
        dark(g,'#2b1f52','#0c0820');z=ramp(u,0,.8);g.ell(540,930,450,300);g.fs('#7d8aa0',INK,14);g.ell(540,930,410,268);g.fill('#a9b6c8')
        for x,y,r,d in((540,930,120,1),(300,900,84,-1),(780,900,84,1),(430,1090,70,1),(650,1090,70,-1),(430,770,66,-1),(650,770,66,1)):
            for j in range(3):
                q=r*(1-.28*j);c.new_sub_path();a0=t*7*d+j;(c.arc if d>0 else c.arc_negative)(x,y,q,a0,a0+4.6*d);g.stroke('#ffb52e' if j%2 else '#ff5a2e',12)
                a=a0+4.6*d;g.circ(x+q*cos(a),y+q*sin(a),13);g.fill('#fff27a')
        g.text('भँवर जैसी बिजली',540,350,130,'#ffd23f',INK,16,k=pop(u,1.6));g.tag('बर्तन का तला',540,1310,62,bg='#ffffff',k=pop(u,.4))
    elif b==5:
        dark(g,'#4a1a12','#140605');h=ramp(u,1.6,2);g.c.rectangle(0,700,W,520);g.fill('#7d8aa0');g.c.rectangle(0,700,W,520);g.fill('#ff3d12',.75*h)
        for i in range(6):
            for j in range(4):x=90+180*i+(j%2)*90+6*h*sin(t*31+i+j);y=770+130*j+6*h*sin(t*27+i*2+j);g.circ(x,y,42);g.fs('#c9d3e0' if h<.5 else '#ffc08a',INK,6);g.text('Fe',x,y-2,40,INK)
        for i in range(12):
            p=(t*.5*(1-.4*h)+rnd(i))%1;x=-40+1160*p;y=835+130*(i%3)+34*sin(p*38+i);g.circ(x,y,17);g.fs('#fff27a','#7a5b00',5)
        g.text('लोहा: रुको!' if u<2.4 else 'बर्तन खुद गरम',540,370,150,'#ffffff','#a3200d',16,k=pop(u,.3 if u<2.4 else 2.4))
        g.tag('बिजली',150,620,54,bg='#fff27a',k=pop(u,.6))
    elif b==6:
        dark(g,'#38537a','#101a30');vessel(g,500,1000,520,380,t,1,1);hob(g,1012,t)
        for i in range(5):g.arrow(320+i*92,1040-0,320+i*92,1110+10*sin(t*8+i),'#ff5a2e',16,cl((u-.8)*2))
        g.text('गर्मी: ऊपर से नीचे',540,350,122,'#ffffff',INK,16,k=pop(u,.6))
        if u>3.4:
            c.save();c.translate(850,820);k=pop(u,3.4);c.scale(k,k);g.circ(0,0,130);g.fs('#ffffff','#e3342b',24);g.rr(-34,-20,68,92,30);g.fill('#e8b48c')
            for i in range(4):g.rr(-36+19*i,-74+8*abs(i-1.5),16,80,8);g.fill('#e8b48c')
            g.rr(-62,-10,20,60,10);g.fill('#e8b48c');c.move_to(-88,-88);c.line_to(88,88);g.stroke('#e3342b',22);c.restore();g.tag('काँच मत छूना',540,1260,68,bg='#ffd23f',k=k)
    elif b==7:
        dark(g,'#d8f3dc','#5aa777')
        for i,(x,ok,L,co) in enumerate(((290,1,'लोहा','#8f9db3'),(790,0,'एल्युमिनियम','#dfe6ee'))):
            g.rr(x-190,700,380,240,30);g.fs(co,INK,12);g.rr(x-206,920,412,40,14);g.fs(co,INK,10);g.tag(L,x,620,56,bg='#ffffff')
            y=lerp(1230,1020,ramp(u,1.3+.3*i,.25)) if ok else 1185-80*abs(sin(min(u,3)*3))*cl(3-u)-0
            c.save();c.translate(x,y);c.scale(1,-1);c.new_sub_path();c.arc(0,0,72,0,pi);c.restore();g.stroke(INK,64);c.save();c.translate(x,y);c.scale(1,-1);c.new_sub_path();c.arc(0,0,72,0,pi);c.restore();g.stroke('#e3342b',44)
            for d in(-1,1):g.rr(x+d*72-22,y-0,44,46,4);g.fill('#e3342b');g.rr(x+d*72-22,y-26+0,44,26,4);g.fill('#f2f5f8')
            if u>2.1:g.text('चलेगा' if ok else 'नहीं चलेगा',x,1330,84,'#ffffff','#1d6b3a' if ok else '#a3200d',13,k=pop(u,2.1+.4*i))
        g.text('चुंबक टेस्ट',540,370,170,'#ffffff','#1d6b3a',18,k=pop(u,.1))
    else:
        c.rectangle(0,0,540,H);g.grad('#ffb84d','#d9502e');c.fill();c.rectangle(540,0,540,H);g.grad('#5fd0f7','#1d4f9c');c.fill();c.rectangle(533,0,14,H);g.fill('#ffffff')
        g.rr(90,1120,360,60,20);g.fs('#33383f',INK,9)
        for i in range(5):g.flame(140+65*i,1120,130,t,i)
        c.save();c.translate(540,150);c.scale(.5,.86);hob(g,1130,t);c.restore();g.seetu(270,860,.95,t,'steam',tk);g.seetu(810,980,.95,t+1,'ok',tk)
        g.text('गैस',270,560,150,'#ffffff','#8c2f10',16,k=pop(u,.3));g.text('इंडक्शन',810,560,120,'#ffffff','#123a75',14,k=pop(u,.8));g.text('तुम्हारे घर क्या?',540,330,130,'#ffffff',INK,16,k=pop(u,.1))
if __name__=='__main__':run('induction',draw)
