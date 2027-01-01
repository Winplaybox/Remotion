from kit import *
INK='#4a2a14'
def bg(g,t,a='#fff0cf',b='#f0b35c'):
    g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
    for i in range(40):g.circ(rnd(i)*W,(rnd(i,1)*H+t*12)%H,5+9*rnd(i,2));g.fill('#ffffff',.35)
def flat(g,x,y,w,puff,t,spots=1,face=0,talk=0,mood='ok'):
    """whole roti seen from the side"""
    c=g.c;h=20+puff*w*.33;c.move_to(x-w/2,y);c.curve_to(x-w*.42,y-h*1.5,x+w*.42,y-h*1.5,x+w/2,y);c.curve_to(x+w*.4,y+22+h*.12,x-w*.4,y+22+h*.12,x-w/2,y);c.close_path();g.fs('#eec58a',INK,9)
    c.save()
    for i in range(int(13*spots)):
        px=(rnd(i)-.5)*w*.72;q=1-(2*px/w)**2;g.ell(x+px,y-h*q*(.15+.75*rnd(i,1)),12+14*rnd(i,2),6+8*rnd(i,3)*(.3+puff));g.fill('#8a4b1e',.6)
    c.restore()
    if face and puff>.25:
        yy=y-h*.55
        for s in(-1,1):g.ell(x+s*70,yy,30,36*(.12 if t%2.9<.1 else 1));g.fs('#ffffff',INK,6);g.circ(x+s*70+6*sin(t*2),yy+4,15);g.fill(INK);g.ell(x+s*130,yy+44,24,13);g.fill('#ff9d6b',.8)
        if mood=='sad':c.move_to(x-36,yy+74);c.curve_to(x-20,yy+48,x+20,yy+48,x+36,yy+74);g.stroke(INK,9)
        else:o=22+55*talk;c.move_to(x-42,yy+46);c.curve_to(x-28,yy+46+o,x+28,yy+46+o,x+42,yy+46);c.close_path();g.fs('#7a2412',INK,6)
def tawa(g,y,t,fl=90):
    for i in range(9):g.flame(220+i*80,y+150,fl,t,i)
    g.c.move_to(80,y);g.c.curve_to(180,y+110,900,y+110,1000,y);g.c.close_path();g.fs('#2c3036','#1b1b1b',9);g.rr(960,y-14,220,40,18);g.fs('#2c3036','#1b1b1b',8)
def section(g,x,y,w,gap,t,crust=0,water=0,stm=0,net=0,leak=0):
    """cutaway: two layers with a pocket"""
    c=g.c;th=74
    def lay(sgn,off,amp):
        top=[];bot=[]
        for i in range(41):
            f=i/40;q=(1-(2*f-1)**2)**.8;xx=x-w/2+f*w;yy=y+sgn*amp*q*.5*(1 if sgn<0 else .35);top.append((xx,yy+(-th if sgn<0 else 0)*min(1,.35+q)));bot.append((xx,yy+(0 if sgn<0 else th)*min(1,.35+q)))
        return top,bot
    if gap>4:
        a=lay(-1,0,gap)[1];b=lay(1,0,gap)[0];g.poly(a+b[::-1]);g.fill('#ff9a4d',.55)
    for sgn in(-1,1):
        tp,bt=lay(sgn,0,gap);g.poly(tp+bt[::-1]);g.fs('#f3d3a0',INK,8)
        out=tp if sgn<0 else bt
        if crust>0:
            c.new_path();g.poly(out,False);g.stroke('#a85f25',22*crust)
        if net>0:
            for i in range(2,38,2):
                p,q=tp[i],bt[min(40,i+2)];z=8*sin(t*8+i);c.move_to(p[0],p[1]+10);c.curve_to(p[0]+20,p[1]+22+z,q[0]-20,q[1]-22-z,q[0],q[1]-10);g.stroke('#7a3fb0',7,net)
        for i in range(int(26*water)):
            j=3+int(rnd(i,sgn+5)*34);f=.2+.6*rnd(i,sgn+7);px=tp[j][0]+4*sin(t*(6+8*stm)+i);py=lerp(tp[j][1],bt[j][1],f)+4*cos(t*(7+8*stm)+i);g.circ(px,py,12);g.fs('#3fa9e8','#0f4d70',4)
    if stm>0 and gap>10:
        for i in range(int(80*stm)):
            f=.06+.88*tri(rnd(i,11)*2+t*(.25+.3*rnd(i,12)));q=(1-(2*f-1)**2)**.8;yt=y-gap*.5*q+14;yb=y+gap*.175*q-14
            if leak:
                k=(t*.8+rnd(i,13))%1
                if i%3==0:f=lerp(f,.86,k)
            if yb>yt:g.circ(x-w/2+f*w,lerp(yt,yb,tri(rnd(i,14)*2+t*(.7+rnd(i,15)))),10);g.fill('#ffffff',.95)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,t);tawa(g,1130,t,110);p=ramp(t,.25,1.3);flat(g,540,1110,820,p*1.0+.03*sin(t*10)*p,t,1,1,tk)
        g.text('अंदर हवा कौन भरता है?',540,360,122,'#c8371a','#ffffff',16,k=.9+.1*pop(t,0,.3),maxw=880)
    elif b==1:
        bg(g,t)
        for i,(n,x) in enumerate((('सोडा',300),('यीस्ट',780))):
            k=pop(u,.15+.75*i);c.save();c.translate(x,600);c.scale(k,k);g.rr(-130,-150,260,300,34);g.fs(['#7fc8f0','#c9a4ee'][i],INK,9);g.text(n,0,0,90,'#ffffff',INK,8);c.restore()
            q=ramp(u,.6+.75*i,.25)
            if q>0:c.move_to(x-150,440);c.line_to(x-150+300*q,440+320*q);c.move_to(x+150,440);c.line_to(x+150-300*q,440+320*q);g.stroke('#e0321c',30)
        tawa(g,1180,t,90);flat(g,540,1160,760,ramp(u,1.9,1.2),t,1,1,tk);g.text('फिर भी गुब्बारा!',540,310,120,'#c8371a','#ffffff',14,k=pop(u,2.3))
    elif b==2:
        bg(g,t);z=1+.25*ramp(u,.2,1.6);c.translate(540,850);c.scale(z,z);c.translate(-540,-850);section(g,540,850,860,0,t,0,1)
        c.identity_matrix();g.text('राज़ = पानी',540,360,160,'#1678b8','#ffffff',16,k=pop(u,.5))
        if u>.8:g.arrow(300,1130,390,950,'#1678b8',14);g.tag('पानी की बूंदें',310,1190,62,bg='#9fdcff',k=pop(u,.8))
    elif b==3:
        bg(g,t);tawa(g,1130,t,110);section(g,540,1000,860,0,t,ramp(u,1.3,2.2),1,0)
        g.text('ऊपर-नीचे सील',540,340,130,'#8a4b1e','#ffffff',16,k=pop(u,2.6))
        if u>2.6:g.arrow(250,700,330,880,'#a85f25',14);g.tag('पकी परत',250,640,62,k=pop(u,2.6))
    elif b==4:
        bg(g,t,'#ffe1a8','#e8793a')
        if u<2.6:
            section(g,540,900,900,70*ramp(u,.5,1.8),t,1,1-.7*ramp(u,.6,1.6),ramp(u,.6,1.6));g.text('पानी बना भाप',540,360,150,'#c8371a','#ffffff',16,k=pop(u,.3));g.tag('100°C',540,560,76,k=pop(u,1))
        else:
            q=ramp(u,3.4,1.5);s=lerp(40,40*11.7,q);g.text('1600 गुना जगह!',540,330,132,'#c8371a','#ffffff',16,k=pop(u,3.9))
            cx,cy=600,930;hf=s/2
            if s>60:
                g.poly([(cx-hf,cy-hf),(cx-hf+s*.25,cy-hf-s*.22),(cx+hf+s*.25,cy-hf-s*.22),(cx+hf,cy-hf)]);g.fs('#ffffff',INK,8);g.poly([(cx+hf,cy-hf),(cx+hf+s*.25,cy-hf-s*.22),(cx+hf+s*.25,cy+hf-s*.22),(cx+hf,cy+hf)]);g.fs('#ffd9b0',INK,8)
            c.rectangle(cx-hf,cy-hf,s,s);g.fs('#fff2df',INK,8)
            for i in range(int(50*q)):g.circ(cx-hf+18+tri(rnd(i)*2+t*(.5+rnd(i,1)))*(s-36),cy-hf+18+tri(rnd(i,2)*2+t*(.5+rnd(i,3)))*(s-36),10);g.fill('#ff8f5a')
            c.rectangle(130,1124,40,40);g.fs('#3fa9e8',INK,6);g.tag('पानी',150,1230,54,bg='#9fdcff',k=pop(u,2.7));g.tag('भाप',cx,1255,60,k=pop(u,3.6))
    elif b==5:
        bg(g,t,'#ffe1a8','#e8793a');k=ramp(u,.8,2.8);section(g,540,960,920,60+430*k,t,1,.25,1)
        for i in range(5):
            x=240+i*150;q=(1-((x-540)/460)**2)**.8;y=960-(60+430*k)*.5*q+30;g.arrow(x,y+110+8*sin(t*9),x,y+34+8*sin(t*9),'#c8371a',14,a=k)
        g.text('भाप का धक्का!',540,340,140,'#c8371a','#ffffff',16,k=pop(u,1.4))
    elif b==6:
        bg(g,t,'#f1e2ff','#d79be0');s=1+.08*sin(t*5);section(g,540,960,860*s,380+60*sin(t*5),t,1,0,.7,net=ramp(u,.3,.6))
        g.text('ग्लूटेन = रबर बैंड',540,350,118,'#7a3fb0','#ffffff',16,k=pop(u,.4),maxw=1000)
    elif b==7:
        bg(g,t,'#dfe9ee','#8fa9b5');k=1-ramp(u,2.3,1.9);section(g,540,980,900,40+360*k,t,1,0,1,leak=1)
        if u>1.8:
            hx_=540-450+.86*900;q=(1-(2*.86-1)**2)**.8;hy=980-(40+360*k)*.5*q-50
            g.circ(hx_,hy+15,24);g.fs('#3a1d0c',INK,5)
            for i in range(18):p=(t*1.5+i/18)%1;g.puff(hx_+p*150+14*sin(i*4),hy-10-p*300,10+34*p,.8*(1-p))
            g.tag('छेद!',hx_-190,hy-130,76,bg='#ff6b57',fg='#ffffff',k=pop(u,1.9),rot=-.08)
        g.text('रोटी नहीं फूली?',540,330,128,'#24424f','#ffffff',16,k=pop(u,.1))
    else:
        bg(g,t);g.text('सबसे गोल रोटी किसकी?',540,350,120,'#c8371a','#ffffff',16,k=pop(u,.1),maxw=850)
        g.seetu(325,900,1.55,t,'steam',tk);j=70*abs(sin(t*4));c.save();c.translate(800,850-j);r=210*pop(u,.4)
        g.circ(0,0,r);g.fs('#eec58a',INK,10)
        for i in range(16):a=rnd(i)*TAU;d=r*.88*rnd(i,1)**.5;g.ell(d*cos(a),d*sin(a),r*.09,r*.06);g.fill('#8a4b1e',.55)
        for s in(-1,1):g.ell(s*r*.32,-r*.08,r*.13,r*.16);g.fs('#ffffff',INK,6);g.circ(s*r*.32,-r*.05,r*.07);g.fill(INK)
        c.move_to(-r*.26,r*.26);c.curve_to(-r*.15,r*.55,r*.15,r*.55,r*.26,r*.26);c.close_path();g.fs('#7a2412',INK,6);c.restore();g.ell(800,1130,170-j,24);g.fill('#7a3a10',.3)
if __name__=='__main__':run('roti',draw)
