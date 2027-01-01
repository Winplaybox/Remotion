from kit import *
INK='#0e1a2b';WA='#2f9be8';ICE='#cfefff';OIL='#f2b632';OILB='#ffe9a6'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def surf(g,x0,x1,y,yb,t,col,a=1,amp=9):
    c=g.c;c.move_to(x0,y)
    n=max(4,int((x1-x0)/36))
    for i in range(n+1):c.line_to(x0+(x1-x0)*i/n,y+amp*sin(t*4+i*.7))
    c.line_to(x1,yb);c.line_to(x0,yb);c.close_path();g.fill(col,a)
def cube(g,x,y,s,rot=0,face=None,a='#e9f8ff',b=ICE,d='#a5dcf7',t=0):
    """block of side 2s centred on (x,y): front face plus a lit top edge"""
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);g.rr(-s,-s,2*s,2*s,s*.2);g.fs(b,INK,max(5,s*.07))
    g.rr(-s*.86,-s*.86,1.72*s,.42*s,s*.14);g.fill(a);g.poly([(s*.25,s*.8),(s*.8,s*.25),(s*.8,s*.55),(s*.55,s*.8)]);g.fill(d)
    c.move_to(-s*.62,s*.62);c.line_to(-s*.2,s*.2);g.stroke('#ffffff',s*.07,.9)
    if face:
        for q in(-1,1):g.circ(q*s*.32,-s*.02,s*.12);g.fill(INK);g.circ(q*s*.32+s*.03,-s*.06,s*.04);g.fill('#ffffff')
        c.new_sub_path()
        if face=='happy':c.arc(0,s*.2,s*.2,.1*pi,.9*pi)
        elif face=='o':c.arc(0,s*.36,s*.1,0,TAU)
        else:c.arc(0,s*.5,s*.2,1.15*pi,1.85*pi)
        g.stroke(INK,s*.06)
    c.restore()
def mol(g,x,y,r,an,cold=0):
    """water molecule: one O and two H about 105 degrees apart"""
    for d in(-.92,.92):g.circ(x+r*1.02*cos(an+d),y+r*1.02*sin(an+d),r*.56);g.fs('#ffffff',INK,max(3,r*.12))
    g.circ(x,y,r);g.fs('#ff5f57' if not cold else '#4aa8ff',INK,max(3,r*.13));g.circ(x-r*.3,y-r*.34,r*.22);g.fill('#ffffff',.75)
def fish(g,x,y,k,col,t,dr=1):
    c=g.c;c.save();c.translate(x,y);c.scale(k*dr,k);w=14*sin(t*8)
    g.poly([(-70,0),(-128,-46+w),(-112,0),(-128,46+w)]);g.fs(col,INK,8);g.ell(0,0,86,50);g.fs(col,INK,8);g.ell(-4,18,58,22);g.fill('#ffffff',.35)
    g.circ(44,-12,15);g.fs('#ffffff',INK,5);g.circ(48,-12,7);g.fill(INK);c.new_sub_path();c.arc(66,8,14,.3*pi,.95*pi);g.stroke(INK,6)
    c.move_to(-14,-6);c.curve_to(6,4,6,16,-14,24);g.stroke(INK,6);c.restore()
def glass(g,x,y0,y1,w0,w1):return [(x-w0,y0),(x+w0,y0),(x+w1,y1),(x-w1,y1)]
def lattice():
    """honeycomb: sites, neighbour bonds, cell centres"""
    L=132;S=[];Z=[]
    for r in range(-2,3):
        for q in range(-2,3):
            cx=540+(q+(r%2)*.5)*L*math.sqrt(3);cy=930+r*1.5*L
            Z.append((cx,cy))
            for i in range(6):
                p=(cx+L*cos(pi/6+i*pi/3),cy+L*sin(pi/6+i*pi/3))
                if not any(math.hypot(p[0]-a,p[1]-b)<9 for a,b in S):S.append(p)
    S=[p for p in S if 60<p[0]<1020 and 540<p[1]<1330];Z=[p for p in Z if 150<p[0]<930 and 640<p[1]<1220]
    B=[(i,j) for i in range(len(S)) for j in range(i) if abs(math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1])-L)<9]
    return S,B,Z
SITE,BOND,CELL=lattice()
def packed():
    # the same molecules squeezed together, matched to the nearest free lattice site
    P=[];R=80
    for r in range(-5,6):
        for q in range(-6,7):P.append((540+(q+(r%2)*.5)*R*1.0+16*(rnd(q*13+r,1)-.5),960+r*R*.88+16*(rnd(q*13+r,2)-.5)))
    P.sort(key=lambda p:math.hypot((p[0]-540)*.8,p[1]-960));P=P[:len(SITE)];out=[None]*len(SITE)
    for i in sorted(range(len(SITE)),key=lambda i:-math.hypot(SITE[i][0]-540,SITE[i][1]-930)):
        q=min(P,key=lambda p:math.hypot(p[0]-SITE[i][0],p[1]-SITE[i][1]));P.remove(q);out[i]=q
    return out
PACK=packed()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        if u<1.75:
            # a huge ice cube plunges in, goes under, and shoots back up
            bg(g,'#7fd6ff','#d9f6ff');d=cl((u+.12)/.42)
            y=lerp(420,1210,d*d) if d<1 else 1210-155*sm((u-.3)/.55)+22*sin((u-.3)*7)*math.exp(-max(0,u-.8)*2)
            surf(g,-10,1090,900,H,t,'#1f78c4');cube(g,540,y,200,.16*sin(t*4),'o' if d<1 or u<.5 else 'happy')
            surf(g,-10,1090,900,H,t,WA,.5,14)
            if .18<u<1.08:
                q=cl((u-.18)/.9)
                for i in range(16):
                    an=lerp(-.93*pi,-.07*pi,i/15);r=q*(120+520*rnd(i,1));g.circ(540+250*cos(an)+r*cos(an),900+r*1.5*sin(an)+620*q*q,(1-q)*(14+26*rnd(i,2))+4);g.fs('#8fd8ff',INK,5)
            for i in range(14):q=(t*.8+rnd(i,3))%1;g.circ(200+680*rnd(i,4),1360-440*q,9+10*rnd(i,5));g.stroke('#cdefff',5,.8*(1-q))
            T(g,'डूबी क्यों नहीं?','#ffffff',pop(u,-.1,.25))
        else:
            q=u-1.75;c.rectangle(0,0,540,H);g.grad('#7a3d12','#3d1c08');c.fill();c.rectangle(540,0,540,H);g.grad('#12548f','#0a2548');c.fill()
            for x,liq,lab in((270,OIL,'तेल'),(810,WA,'पानी')):
                P=glass(g,x,600,1330,215,180);c.save();g.poly(P);c.clip();surf(g,x-230,x+230,720,1400,t+x,liq);c.restore()
                if x<500:
                    f=sm(q/1.25);cube(g,x,lerp(650,1232,f*f),92,-.25*(1-f)+.06,'sad','#fff6d2',OILB,'#e8c35c')
                    for i in range(5):z=(t*.9+i/5)%1;g.circ(x-60+30*i,1180-420*z,9);g.stroke('#fff1bd',5,1-z)
                else:cube(g,x,720+92*.82+8*sin(t*4),92,.05*sin(t*3),'happy')
                c.save();g.poly(P);c.clip();surf(g,x-230,x+230,720,1400,t+x,liq,.38);c.restore()
                g.poly(P,False);c.new_path();c.move_to(x-215,600);c.line_to(x-180,1330);c.line_to(x+180,1330);c.line_to(x+215,600);g.stroke('#ffffff',14,.95)
                g.tag('जमा हुआ '+lab if x<500 else 'जमा पानी',x,535,52,bg='#ffe9a6' if x<500 else '#cfefff',k=pop(q,.05))
            c.move_to(540,470);c.line_to(540,1380);g.stroke('#ffffff',8,.6)
            T(g,'ज़्यादातर डूबते हैं!','#ffe14d',pop(q,0,.3))
    elif b==1:
        # crowded train coach full of water molecules
        bg(g,'#ffcf6b','#f08a4a')
        for i in range(9):x=1200-((t*900+i*170)%1530);g.rr(x,1250+(i%3)*30,120,12,6);g.fill('#ffffff',.55)
        c.rectangle(0,1310,W,30);g.fill('#5b3a2e');sh=5*sin(t*23)
        c.save();c.translate(0,sh);g.rr(40,520,1000,750,60);g.fs('#2f6fd0',INK,14);g.rr(40,1090,1000,34,8);g.fill('#ffe14d')
        for x in(210,430,650,870):g.circ(x,1282,46);g.fs('#59636e',INK,10);g.circ(x,1282,15);g.fill('#c9d3dc')
        g.rr(95,590,890,470,34);g.fs('#dff3ff',INK,11);c.save();g.rr(95,590,890,470,34);c.clip()
        for i in range(12):x=130+75*i;c.move_to(x,590);c.line_to(x,640);g.stroke('#8a98a6',7);g.circ(x,660,20);g.stroke('#8a98a6',8)
        n=0
        for r in range(5):
            for q in range(10):
                n+=1;s=pop(u,-.2+.05*(n%9),.25);x=140+92*q+(46 if r%2 else 0)+9*sin(t*13+n*1.7);y=690+84*r+9*cos(t*11+n*2.3);mol(g,x,y,38*s,n*2.1+t*(1 if n%2 else -1)*2)
        c.restore();g.rr(95,590,890,470,34);g.stroke(INK,11);c.restore()
        T(g,'पानी के कण' if u<1 else 'ठसाठस!','#ffffff' if u<1 else '#ffe14d',pop(u,0 if u<1 else 1,.25))
    elif b==2:
        bg(g,'#123a78','#071730');k=ramp(u,.35,1.25);e=ramp(u,2.35,.45)
        if e>0:
            for i,(x,y) in enumerate(CELL):
                p=pop(u,2.35+.06*i,.3)
                if u>2.35+.06*i:g.glow(x,y,150*p,'#ffe14d',.75);g.circ(x,y,58*p+5*sin(t*7+i));g.stroke('#ffe14d',9)
        P=[(lerp(a[0],z[0],k)+(1-k)*8*sin(t*14+i*1.9),lerp(a[1],z[1],k)+(1-k)*8*cos(t*12+i*2.7)) for i,(a,z) in enumerate(zip(PACK,SITE))]
        for i,j in BOND:c.move_to(*P[i]);c.line_to(*P[j])
        g.stroke('#bfe9ff',13,ramp(u,1.1,.5))
        for i,p in enumerate(P):mol(g,p[0],p[1],36,i*2.1+t*2*(1-k),k>.6)
        if u<.85:T(g,'जमते ही...','#ffffff',pop(u,0,.25))
        elif u<2.45:T(g,'6-6 के घेरे','#9fe3ff',pop(u,.85,.3),195)
        else:T(g,'खाली जगह!','#ffe14d',pop(u,2.45,.3),200)
    elif b==3:
        if u<3:
            # same water before and after: 100 becomes 109
            bg(g,'#c8f3ff','#7cc7ee');f=ramp(u,.9,1.3);base=1310;h=500
            c.rectangle(0,base,W,700);g.fill('#2d5f8a')
            for x,ic in((300,0),(780,1)):
                hh=h*(1+.09*(f if ic else 0));g.rr(x-150,base-hh,300,hh,16);g.fs(WA if not ic else '#%02x%02x%02x'%tuple(int(255*lerp(p,q,f)) for p,q in zip(hx(WA)[:3],hx(ICE)[:3])),INK,11)
                if ic and f>.3:
                    for i in range(7):x0=x-120+240*rnd(i,1);y0=base-60-380*rnd(i,2);c.move_to(x0,y0);c.line_to(x0+34,y0-40);g.stroke('#ffffff',8,f)
                c.move_to(x-150,650);c.line_to(x-150,base);c.line_to(x+150,base);c.line_to(x+150,650);g.stroke(INK,13)
                for i in range(5):yy=base-h*(i+1)/5;c.move_to(x+150,yy);c.line_to(x+(118 if i<4 else 96),yy);g.stroke(INK,7)
            c.move_to(110,base-h);c.line_to(970,base-h)
            c.set_dash([24,18]);g.stroke('#ff3b52',8);c.set_dash([])
            g.tag('पानी 100',300,590,56,bg='#ffffff',k=pop(u,.05));g.tag('बर्फ %d'%round(100+9*f),780,590,56,bg='#ffe14d',k=pop(u,.5))
            if f>.5:g.arrow(985,base-h-4,985,base-h*1.09-34,'#ff3b52',14)
            if u<1.1:T(g,'वही पानी...','#ffffff',pop(u,0,.25))
            else:T(g,'9% ज़्यादा जगह!','#ffe14d',pop(u,1.1,.3))
        else:
            q=u-3;bg(g,'#a6e6ff','#e8fbff');surf(g,-10,1090,760,H,t,'#1f78c4');f=sm(q/1.35);s=170;y=lerp(1200,760+s*.82,f)+8*sin(t*4)*f
            for i in range(12):z=(t*1.1+rnd(i,1))%1;g.circ(300+480*rnd(i,2),1370-560*z,8+10*rnd(i,3));g.stroke('#cdefff',5,.9*(1-z))
            cube(g,540,y,s,.07*sin(t*3),'happy');surf(g,-10,1090,760,H,t,WA,.42)
            for x in(230,850):yy=1180-40*sin(t*6)*.5-60*f;g.arrow(x,yy,x,yy-190,'#ffe14d',22)
            if f>.95:g.tag('सिर्फ़ 10% बाहर',540,615,52,bg='#ffffff',k=pop(q,1.4))
            T(g,'हल्की, तो ऊपर!','#ffffff',pop(q,0,.3))
    elif b==4:
        # freezer shelf, full glass bottle, crack, burst
        bg(g,'#dfeef7','#a9cadd');g.rr(60,500,960,850,50);g.fs('#f5fbff',INK,14);g.rr(110,550,860,750,30);g.fs('#8fc3e0',INK,9)
        for i in range(24):x=110+36*i;h=26+44*rnd(i,1);g.poly([(x,554),(x+36,554),(x+18,554+h)]);g.fill('#ffffff')
        for i in range(26):q=(t*.35+rnd(i,2))%1;g.circ(130+820*rnd(i,3)+14*sin(t*2+i),580+690*q,6+6*rnd(i,4));g.fill('#ffffff',.9*sin(pi*q))
        c.rectangle(114,1230,852,66);g.fill('#d7edf8');c.move_to(114,1230);c.line_to(966,1230);g.stroke(INK,8)
        x0,y0=540,1230;bang=u-3.25;fz=ramp(u,.3,2.4);shk=(5 if 2.4<u<3.25 else 0)*sin(t*70)
        def bot():
            c.new_path();c.move_to(-130,0);c.line_to(-130,-300);c.curve_to(-130,-400,-52,-400,-52,-480);c.line_to(-52,-560);c.line_to(52,-560);c.line_to(52,-480);c.curve_to(52,-400,130,-400,130,-300);c.line_to(130,0);c.close_path()
        if bang<0:
            c.save();c.translate(x0+shk,y0);bot();g.fs('#4db0ee',INK,12);c.save();bot();c.clip();c.rectangle(-140,-560+560*(1-fz),280,560*fz+5);g.fill(ICE)
            g.rr(-104,-330,26,280,13);g.fill('#ffffff',.6);c.restore();g.rr(-66,-606,132,56,12);g.fs('#ff5a4d',INK,10)
            if u>1.9:
                k=ramp(u,1.9,1.2);Z=[(-20,-140),(20,-190),(-14,-240),(34,-290),(4,-350),(40,-400)]
                c.save();bot();c.clip();n=1+int(k*5);g.poly(Z[:n+1][:max(2,n+1)],False);g.stroke(INK,11);g.poly([(-20,-140),(-70,-100),(-60,-50),(-120,-20)][:max(2,int(k*4))],False);g.stroke(INK,9);c.restore()
            c.restore()
            if u>.9:
                p=pop(u,1.0,.3);c.save();c.translate(800,1010);c.scale(p,p);g.circ(0,0,92);g.fs('#ffffff',INK,8);g.circ(0,0,76);g.stroke('#ff3b52',26);c.move_to(-52,-52);c.line_to(52,52);g.stroke('#ff3b52',26);c.restore()
        else:
            q=bang;g.glow(540,930,560,'#ffffff',max(0,.95-q*2.2))
            c.save();c.translate(540,1230);g.rr(-100,-430,200,430,40);g.fs(ICE,INK,10);g.rr(-72,-390,24,300,12);g.fill('#ffffff');c.restore()
            c.save();g.rr(110,550,860,750,30);c.clip();e=1-math.exp(-q*4)
            for i in range(26):
                an=rnd(i,5)*TAU;r=e*(150+330*rnd(i,6));x=540+r*cos(an);y=930+r*sin(an)+190*q*q;s=22+34*rnd(i,7);w=an+q*5*(rnd(i,8)-.5)
                g.poly([(x+s*cos(w),y+s*sin(w)),(x+s*.8*cos(w+2.2),y+s*.8*sin(w+2.2)),(x+s*.6*cos(w+3.9),y+s*.6*sin(w+3.9))]);g.fs('#5fc0f5',INK,6)
            c.restore()
        if u<1.3:T(g,'भरी काँच की बोतल','#ffffff',pop(u,0,.25))
        elif u<3.25:T(g,'फ्रीज़र में नहीं!','#ff6a5e',pop(u,1.3,.3))
        else:T(g,'फट सकती है!','#ffe14d',pop(u,3.25,.25),190)
    elif b==5:
        # lake cut open: ice lid on top, liquid water and fish under it
        c.rectangle(0,0,W,H);g.grad('#8fb6d6','#eef6fb',0,760);c.fill()
        for i,(x,h) in enumerate(((60,230),(230,300),(850,280),(1010,220))):
            for m in range(3):g.poly([(x-95+22*m,740-m*h*.27),(x+95-22*m,740-m*h*.27),(x,740-m*h*.27-h*.46)]);g.fs('#3f7d6a',INK,7)
            g.poly([(x-34,740-h*.8),(x+34,740-h*.8),(x,740-h)]);g.fill('#ffffff')
        c.rectangle(0,740,W,H);g.grad('#2b93dd','#0b3a78',740,1400);c.fill()
        th=150*ramp(u,1.9,1.6)
        c.rectangle(0,1330,W,700);g.fill('#6b5236')
        for i in range(10):x=60+110*i;c.move_to(x,1335);c.curve_to(x+24*sin(t*2+i),1290,x-24*sin(t*2+i),1250,x+18*sin(t*2+i),1205);g.stroke('#3fae6a',13)
        for i,(k,co,y,sp) in enumerate(((1.15,'#ff8a3c',1050,.12),(.85,'#ffd23f',1190,-.15),(.7,'#ff6f9c',980,.19))):
            q=(t*abs(sp)+rnd(i,9))%1;x=lerp(-150,1230,q);fish(g,x if sp>0 else W-x,y+14*sin(t*3+i),k,co,t+i,1 if sp>0 else -1)
        if u<2:c.move_to(0,740);c.line_to(W,740);g.stroke('#cdefff',9)
        if th>4:
            c.rectangle(-10,740,1100,th);g.fs('#dff5ff',INK,10)
            for i in range(9):x=60+120*i;c.move_to(x,760+20*rnd(i,1));c.line_to(x+40,760+(th-30)*rnd(i,2)+10);g.stroke('#ffffff',9)
        for i in range(40):q=(t*.3+rnd(i,1))%1;y=440+300*q;g.circ(1080*rnd(i,2)+16*sin(t*2+i),y,6+6*rnd(i,3));g.fill('#ffffff',.95)
        if u>2.4:g.tag('बर्फ',190,815,54,bg='#ffffff',k=pop(u,2.4))
        if u>3.6:g.tag('नीचे पानी, करीब 4°C',540,1270,54,bg='#ffe14d',k=pop(u,3.6))
        if u<2.5:T(g,'मछलियाँ बच गईं!','#ffe14d',pop(u,.9,.3) if u>.9 else 0)
        else:T(g,'बर्फ का कंबल','#ffffff',pop(u,2.5,.3))
        if u<.9:T(g,'वही उल्टी आदत','#ffffff',pop(u,0,.25))
    else:
        bg(g,'#ff8fb0','#8a4bd0');c.rectangle(0,1310,W,700);g.fill('#4a2470');c.rectangle(0,1304,W,12);g.fill(INK)
        P=glass(g,470,690,1310,250,205);m=ramp(u,1.2,3.2);s=lerp(108,58,m);c.save();g.poly(P);c.clip();surf(g,200,740,706,1400,t,WA,1,3);c.restore()
        for i,(x,r) in enumerate(((355,.05),(585,-.06))):cube(g,x,706+s*.82+3*sin(t*3+i),s,r+.03*sin(t*2+i),'o' if i else 'happy')
        c.save();g.poly(P);c.clip();surf(g,200,740,706,1400,t,WA,.42,3);c.restore()
        c.move_to(220,690);c.line_to(265,1310);c.line_to(675,1310);c.line_to(720,690);g.stroke('#ffffff',16)
        for i in range(4):
            q=(t*.7+i/4)%1
            if u>1.2:g.text('?',lerp(250,700,rnd(i,1)),640-90*q,90,'#ffe14d',INK,10,k=.6+.5*q,a=sin(pi*q))
        g.seetu(900,1165,.78,t,'shock' if u<2.2 else 'ok',tk)
        if u<2.3:T(g,'लबालब गिलास','#ffffff',pop(u,.1,.3))
        else:
            T(g,'छलकेगा?','#ffe14d',pop(u,2.3,.3),200)
            g.tag('हाँ',865,760,72,bg='#ff6a5e',fg='#ffffff',k=pop(u,2.7),rot=-.06);g.tag('नहीं',895,905,72,bg='#36c98a',fg='#ffffff',k=pop(u,3.4),rot=.05)
if __name__=='__main__':run('barf',draw)
