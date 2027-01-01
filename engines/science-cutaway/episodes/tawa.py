from kit import *
INK='#2a1710'
def bg(g,t,a='#f4a259',b='#7a2e1d'):
    g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
    for i in range(12):
        an=i*TAU/12+t*.05;g.poly([(540,900),(540+1500*cos(an),900+1500*sin(an)),(540+1500*cos(an+.26),900+1500*sin(an+.26))]);g.fill('#ffffff',.045)
def drop(g,x,y,r,t,face=1,sq=0,mood='happy',a=1,talk=0):
    c=g.c;c.save();c.translate(x,y);c.scale(1+sq+.03*sin(t*11),1-sq-.03*sin(t*11))
    c.new_sub_path();n=40
    for i in range(n+1):
        an=i*TAU/n;q=r*(1+.035*sin(3*an+t*9)+.02*sin(5*an-t*13));yy=q*sin(an)*(.86 if sin(an)>0 else .95);(c.line_to if i else c.move_to)(q*cos(an),yy)
    c.close_path();c.set_source_rgba(*hx('#4cc3f0',.93*a));c.fill_preserve();g.stroke('#0f4d70',max(4,r*.05),a)
    g.ell(-r*.42,-r*.5,r*.2,r*.12);g.fill('#ffffff',.9*a)
    if face:
        for s in(-1,1):
            g.ell(s*r*.3,-r*.08,r*.16,r*.19);g.fs('#ffffff',INK,max(3,r*.03));g.circ(s*r*.3+r*.04*sin(t*2),-r*.05,r*.08);g.fill(INK)
        if mood=='happy':c.move_to(-r*.22,r*.24);c.curve_to(-r*.12,r*(.46+.2*talk),r*.12,r*(.46+.2*talk),r*.22,r*.24);c.close_path();g.fs('#5a1410',INK,max(3,r*.03))
        else:g.ell(0,r*.36,r*.12,r*.16);g.fs('#5a1410',INK,max(3,r*.03))
    c.restore()
def tawa(g,cx,cy,w,t,hot=1,fl=90,n=7):
    for i in range(n):g.flame(cx-w*.36+i*w*.72/(n-1),cy+w*.2+60,fl,t,i)
    g.c.move_to(cx-w/2,cy);g.c.curve_to(cx-w*.4,cy+w*.16,cx+w*.4,cy+w*.16,cx+w/2,cy);g.c.close_path();g.fs('#23262b',INK,8)
    g.ell(cx,cy,w/2,w*.12);g.fs('#3a3f46',INK,8);g.ell(cx,cy,w*.43,w*.095);g.fill('#ff5a1f' if hot>1 else '#8a4a2a',.28*hot)
def steam(g,x,y,t,s=1,a=.5,n=10):
    for i in range(n):p=(t*.7+i/n)%1;g.puff(x+(rnd(i)-.5)*160*s,y-p*320*s,(10+34*p)*s,a*(1-p))
def path(t):return 540+270*sin(t*1.9)+60*sin(t*4.3),40*sin(t*2.7+1)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b in(0,8):
        bg(g,t);tawa(g,540,1040,900,t,1.6,120,9);x,y=path(t*1.25);ho=26*abs(sin(t*8));
        for i in range(1,9):xx,yy=path((t-i*.05)*1.25);g.ell(xx,1030+yy,46-4*i,14);g.fill('#ffffff',.13*(1-i/9))
        g.ell(x,1046+y,78,18);g.fill('#000000',.35);drop(g,x,955+y-ho,92,t,sq=.1*cos(t*16),talk=tk)
        if b==0:g.text('पानी नाच क्यों रहा है?',540,340,112,'#ffffff','#7a1c10',16,k=.9+.1*pop(t,0,.3),maxw=850)
        else:
            g.text('बूंद नाची =',540,320,110,'#ffffff','#7a1c10',14,k=pop(u,.6));g.text('तवा ~200°C+',540,490,140,'#ffe14d','#7a1c10',16,k=pop(u,2.3))
    elif b==1:
        for s,(x0,a_,b_,T,h) in enumerate(((0,'#7fb7be','#34515e','~120°C',1),(540,'#f4a259','#7a2e1d','~220°C',1.7))):
            c.save();c.rectangle(x0,0,540,H);c.clip();c.rectangle(x0,0,540,H);g.grad(a_,b_);c.fill();cx=x0+270
            tawa(g,cx,1060,470,t,h,55 if s==0 else 110,5);g.tag(T,cx,700,76,k=pop(u,.6+.2*s))
            lt=u-1.3
            if lt>0:
                life=1-ramp(lt,.5,1.3) if s==0 else 1-.12*cl(lt/5)
                y=lerp(780,1000,cl(lt/.35)**2)
                if s==0:
                    if life>.03:drop(g,cx,1040-58*life+(y-1000),max(6,72*life),t,sq=.3*cl(lt/.5),mood='shock')
                    if lt>.35:steam(g,cx,1020,t,1,.75*(1-ramp(lt,3.4,1)),16)
                    if lt>1.9:g.text('ग़ायब!',cx,430,120,'#ffffff','#b3160c',14,k=pop(lt,1.9),rot=-.06)
                else:
                    drop(g,cx+110*sin(lt*3),970+(y-1000)-14*abs(sin(t*8)),72*life,t)
                    if lt>2.6:g.text('ज़िंदा!',cx,430,120,'#ffe14d','#7a1c10',14,k=pop(lt,2.6),rot=.06)
            c.restore()
        c.rectangle(534,0,12,H);g.fill('#ffffff')
        g.text('दो तवे, एक जैसी बूंद',540,250,86,'#ffffff','#141414',12,k=pop(u,.1))
    elif b==2:
        bg(g,t);z=1+5*ramp(u,.9,2.0)**2;c.save();c.translate(540,lerp(1000,1060,ramp(u,.9,2)));c.scale(z,z);c.translate(-540,-1030)
        tawa(g,540,1040,900,t,1.6,120,9);drop(g,540,952,92,t,mood='shock');c.restore()
        g.circ(540,1000,330);g.stroke('#ffffff',22,pop(u,.7));c.move_to(780,1235);c.line_to(900,1355);g.stroke('#ffffff',46,pop(u,.7))
        g.text('नीचे ज़ूम करो',540,350,130,'#ffffff','#7a1c10',16,k=pop(u,1))
    elif b in(3,4,5,6):
        bg(g,t,'#33203b','#8a2f1a');Y=1120;gap={3:70*ramp(u,2.4,1.6),4:70+25*ramp(u,.3,1),5:95,6:95}[b]
        slide=0 if b<6 else 210*sin(u*2.6)
        g.c.rectangle(0,Y,W,H);g.grad('#ff6a2b','#5d2114',Y,Y+500);c.fill();g.c.rectangle(0,Y,W,16);g.fill('#ffc061')
        for i in range(12):g.c.rectangle((i*110-(t*0+(slide*1.0)))%1320-120,Y+50,60,10);g.fill('#ffffff',.12)
        # big drop
        x=540+slide*.5;yb=Y-gap+4*sin(t*7);c.save();c.move_to(x-400,yb-330)
        c.curve_to(x-430,yb-60,x-300,yb,x-200,yb);c.line_to(x+200,yb);c.curve_to(x+300,yb,x+430,yb-60,x+400,yb-330);c.curve_to(x+370,yb-620,x-370,yb-620,x-400,yb-330);c.close_path();g.fs('#4cc3f0','#0f4d70',10);c.restore()
        g.ell(x-210,yb-450,80,36);g.fill('#ffffff',.85)
        for s in(-1,1):
            g.ell(x+s*110,yb-300,50,60);g.fs('#ffffff',INK,7);g.circ(x+s*110,yb-280,25);g.fill(INK)
        m=.4+tk;c.move_to(x-70,yb-190);c.curve_to(x-40,yb-190+70*m,x+40,yb-190+70*m,x+70,yb-190);c.close_path();g.fs('#5a1410',INK,7)
        for i in range(60):
            p=(rnd(i)*2+t*(.6+rnd(i,1))*1.1);xx=x+(tri(p)-.5)*620;yy=Y-12-tri(rnd(i,2)*2+t*(2+2*rnd(i,3)))*max(4,gap-22)
            if gap>14:g.circ(xx,yy,9);g.fill('#fff3d6',.95*cl(gap/60))
        if b==3:
            for i in range(16):
                p=(t*1.2+rnd(i,4))%1;sd=1 if i%2 else -1;g.puff(x+sd*(260+p*260),Y-40-p*120,14+30*p,.5*(1-p)*cl(gap/50))
            g.thermo(130,900,330,.85,'200°C+',k=pop(u,.5)*.9);g.text('छूते ही भाप!',600,330,120,'#ffffff','#141414',14,k=pop(u,3.4),maxw=800)
        if b==4:
            g.text('भाप का गद्दा',540,310,140,'#ffe14d','#141414',14,k=pop(u,.6))
            if u>1:g.arrow(960,1010,860,1070,'#ffe14d',14);g.tag('भाप',960,950,58,k=pop(u,1))
            for i in range(5):g.arrow(x-240+i*120,Y-8,x-240+i*120,Y-gap+22-10*sin(t*6+i),'#ff4b3e',9)
            if u>3.6:g.text('तैर रही है!',540,460,100,'#ffffff','#141414',12,k=pop(u,3.6))
        if b==5:
            g.text('गर्मी धीरे पहुँचती है',540,320,110,'#ffffff','#141414',14,k=pop(u,.3),maxw=950)
            for i in range(7):
                xx=x-270+i*90;p=(t*.35+i*.17)%1;g.arrow(xx,Y+150-30,xx,Y+50,'#ffe14d',12);g.circ(xx,Y-p*gap,10);g.fill('#ff4b3e',1-p*.6)
            g.tag('भाप = गर्मी का ब्रेक',540,460,62,k=pop(u,1.4))
        if b==6:
            g.text('रगड़ ≈ 0',540,320,170,'#ffe14d','#141414',16,k=pop(u,.5))
            s=cos(u*2.6);sg=1 if s>0 else -1;g.arrow(x-sg*120,570,x+sg*(120+120*abs(s)),570,'#ffffff',18)
    elif b==7:
        bg(g,t);g.rr(90,520,900,640,60);g.fs('#fff4dc',INK,12);g.text('लाइडेनफ्रॉस्ट',540,680,150,'#c22d14',k=pop(u,.7));g.text('इफ़ेक्ट',540,850,150,'#c22d14',k=pop(u,1.1));g.text('Leidenfrost, 1756',540,1030,72,'#5b3a29',k=pop(u,1.4))
        drop(g,540+200*sin(t*3),425-20*abs(sin(t*8)),90,t)
if __name__=='__main__':run('tawa',draw)
