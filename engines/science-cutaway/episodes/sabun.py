from kit import *
INK='#1a1430';OIL='#ffb81f';OILD='#e08a00';HEAD='#2f7bf0';TAIL='#ff8a1f';WA='#5cc6f5'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def eyes(g,x,y,r,mood='ok',t=0):
    bl=.12 if t%2.7<.1 else 1
    for s in(-1,1):g.ell(x+s*r*.38,y-r*.08,r*.2,r*.24*bl);g.fs('#ffffff',INK,max(3,r*.06));g.ell(x+s*r*.38+r*.04,y-r*.04,r*.09,r*.11*bl);g.fill(INK)
    c=g.c;c.new_sub_path()
    if mood=='ok':c.arc(x,y+r*.22,r*.3,.1*pi,.9*pi)
    elif mood=='o':c.arc(x,y+r*.45,r*.13,0,TAU)
    else:c.arc(x,y+r*.72,r*.28,1.18*pi,1.82*pi)
    g.stroke(INK,max(4,r*.08))
def soapmol(g,x,y,r,an,t,ln=4.2,ph=0,face=None,a=1):
    """one soap molecule: round head at (x,y), wavy tail leaving at angle an"""
    c=g.c;ux,uy=cos(an),sin(an);n=14;P=[]
    for i in range(n+1):
        q=i/n;d=r*.8+q*r*ln;w=r*.34*sin(q*11-t*6+ph)*min(1,q*4);P.append((x+ux*d-uy*w,y+uy*d+ux*w))
    for w,co in((r*.62,INK),(r*.36,TAIL)):
        c.move_to(*P[0]);[c.line_to(*p) for p in P[1:]];g.stroke(co,w,a)
    g.circ(x,y,r);c.set_source_rgba(*hx(HEAD,a));c.fill_preserve();g.stroke(INK,max(3,r*.13),a);g.circ(x-r*.35,y-r*.42,r*.18);g.fill('#ffffff',.8*a)
    if face:eyes(g,x,y,r,face,t)
def bub(g,x,y,r,a=1,col='#ffffff'):
    g.circ(x,y,r);g.fill(col,.55*a);g.circ(x,y,r);g.stroke('#7aa9d6',max(3,r*.07),a);g.c.new_sub_path();g.c.arc(x,y,r*.68,1.05*pi,1.45*pi);g.stroke('#ffffff',max(3,r*.13),a)
def foam(g,x,y,w,h,n,t,s=0,grow=1):
    for i in range(n):
        q=rnd(i,s+1);xx=(rnd(i,s+2)*2-1)*w*(1-.55*q);yy=-q*h;r=(24+40*rnd(i,s+3))*cl(grow*1.6-q*.6)
        if r>3:bub(g,x+xx+4*sin(t*3+i),y+yy+4*cos(t*2.6+i*2),r)
def plate(g,x,y,k,rot=0,shine=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k)
    g.circ(0,0,330);g.fs('#ffffff',INK,13);g.circ(0,0,306);g.stroke('#ff7a90',12);g.circ(0,0,222);g.fs('#eef3fb','#c5d2e6',8)
    c.restore()
def blob(g,x,y,r,t,s=0,face=None):
    c=g.c;c.new_path()
    for i in range(24):
        an=i*TAU/24;q=r*(1+.1*sin(3*an+s)+.05*sin(5*an+t*2+s));c.line_to(x+q*cos(an),y+q*.86*sin(an))
    c.close_path();g.fs(OIL,INK,max(5,r*.09));g.ell(x-r*.42,y-r*.42,r*.2,r*.12);g.fill('#ffffff',.85)
    if face:eyes(g,x,y,r,face,t)
def drop(g,x,y,r,a=1,col=WA):
    g.circ(x,y,r);g.c.set_source_rgba(*hx(col,a));g.c.fill_preserve();g.stroke(INK,max(3,r*.14),a);g.circ(x-r*.35,y-r*.35,r*.2);g.fill('#ffffff',a)
def cross(g,x,y,s,k):
    if k<.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k)
    for w,co in((58,INK),(36,'#ff2f4d')):c.move_to(-s,-s);c.line_to(s,s);c.move_to(s,-s);c.line_to(-s,s);g.stroke(co,w)
    c.restore()
def micelle(g,x,y,R,n,t,rot=0,r=30,ln=1.9,face='sad'):
    for i in range(n):an=i*TAU/n+rot;soapmol(g,x+(R+r*1.1)*cos(an),y+(R+r*1.1)*sin(an),r,an+pi,t,ln,i)
    g.circ(x,y,R-r*.55);g.c.set_source_rgba(*hx(OIL,.86));g.c.fill_preserve();g.stroke(INK,6);g.ell(x-R*.32,y-R*.5,R*.16,R*.09);g.fill('#ffffff',.9)
    if face:eyes(g,x,y,R*.72,face,t)
def sponge(g,x,y,rot):
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);g.rr(-135,-75,270,150,34);g.fs('#ffd84a',INK,12);c.rectangle(-129,24,258,30);g.fill('#3fae6a');g.rr(-135,-75,270,150,34);g.stroke(INK,12)
    for i in range(9):g.ell(-105+rnd(i,81)*200,-48+rnd(i,82)*54,10,7);g.fill('#d9a512')
    c.restore()
def surf_y(x,ym=1130):return ym
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#35d0c0','#0f7f9c')
        for i in range(8):
            for j in range(12):g.rr(i*140-10+(j%2)*70-70,j*140,132,132,10);g.fill('#ffffff',.07)
        plate(g,540,930,1.12)
        for i,(x,y,r) in enumerate(((430,860,70),(650,820,54),(610,1010,80),(440,1060,46))):blob(g,x,y,r,t,i)
        sx=540+230*sin(t*7);sy=950+120*cos(t*5.2);foam(g,540,1150,330,430,46,t,0,cl(.35+u*.8));sponge(g,sx,sy,.25*sin(t*7))
        foam(g,sx,sy+95,150,90,9,t,60)
        if u<1.7:T(g,'झाग = सफ़ाई?','#ffffff',pop(u,-.2,.2))
        else:
            T(g,'झाग नहीं करता!','#ffe14d',pop(u,1.7,.25));cross(g,540,930,210,pop(u,1.7,.25))
        if u>2.7:
            k=pop(u,2.7,.3);c.save();c.translate(860,1190);c.scale(k,k);g.circ(0,0,150);g.fs('#2a1d5e',INK,14);g.circ(0,0,136);g.stroke('#ffe14d',10);g.text('?',0,-4,190,'#ffe14d');c.restore()
    elif b==1:
        # side view: tilted plate under the tap, water parts around the oil
        bg(g,'#ffd9a0','#ff9a76');c.save();c.translate(560,1060);c.rotate(.42)
        g.rr(-480,0,960,56,28);g.fs('#ffffff',INK,13);c.rectangle(-440,34,880,10);g.fill('#cdd8ea');c.restore()
        P=lambda d,h=0:(560+d*cos(.42)+h*sin(.42),1060+d*sin(.42)-h*cos(.42))
        g.rr(60,560,190,54,20);g.fs('#c3ccd8',INK,11);g.rr(200,560,56,110,16);g.fs('#c3ccd8',INK,11);g.rr(96,500,86,66,18);g.fs('#e8485f',INK,10)
        f=ramp(u,.25,.35)
        if f>0:c.rectangle(210,668,36,(P(-370)[1]-668)*f);g.fs(WA,INK,7)
        for i in range(46):
            q=(t*.55+i/46)%1
            if u<.6+.8*q:continue
            d=-360+860*q;hh=20+12*rnd(i,1)
            for bx,br in((-150,86),(150,104)):
                dd=abs(d-bx)
                if dd<br+30:hh+=math.sqrt(max(0,(br+30)**2-dd**2))*1.0
            x,y=P(d,hh)
            if d>470:y+=((d-470)/30)**2*60;x+=20
            drop(g,x,y,19+9*rnd(i,2))
        for i,(bx,br) in enumerate(((-150,86),(150,104))):x,y=P(bx,br*.55);blob(g,x,y,br,t,i*2,'ok')
        if u<2.3:T(g,'सिर्फ़ पानी?','#ffffff',pop(u,0,.3))
        else:T(g,'तेल वहीं बैठा!','#ffe14d',pop(u,2.3,.3));g.tag('हिलूंगा नहीं',800,850,54,k=pop(u,2.6),rot=.05)
    elif b==2:
        bg(g,'#4a2bb0','#1c0f55');k=pop(u,0,.4);wy=940
        for i in range(24):g.circ(1080*rnd(i,1),500+900*((rnd(i,2)+t*.04)%1),4+6*rnd(i,3));g.fill('#ffffff',.14)
        c.save();c.translate(0,wy);c.scale(1,1);c.restore()
        soapmol(g,360,wy+14*sin(t*3),150*k,.02,t,2.9,0,'ok')
        # water flocks to the head, oil sits at the tail
        if u>1.5:
            for i in range(9):
                an=pi*.62+i*pi*.76/8;q=ramp(u,1.5+.05*i,.55);R=lerp(700,232,q);drop(g,360+R*cos(an),wy+R*sin(an)+14*sin(t*3),36)
            g.tag('सिर: पानी पसंद',335,1235,54,bg='#9fe0ff',k=pop(u,1.7))
        if u>2.9:
            for i in range(5):
                q=ramp(u,2.9+.07*i,.5);blob(g,lerp(1300,[985,900,985,830,890][i],q),[850,790,1040,1080,1130][i],[74,54,68,46,40][i],t,i,'ok' if i==0 else None)
            g.tag('पूँछ: तेल पसंद',745,690,54,bg='#ffd23f',k=pop(u,3.0))
        if u<1.5:T(g,'साबुन का कण','#ffffff',pop(u,.0,.3))
        else:T(g,'दो-मुँहा कण!','#ffe14d',pop(u,1.5,.3))
    elif b==3:
        # macro: oil on the plate surface, molecules dive tails-first, then the oil is lifted
        bg(g,'#bdeaff','#4fa8e0');L=ramp(u,2.1,1.3);py=1270
        for i in range(16):x=(rnd(i,5)*1200+t*70)%1200-60;g.circ(x,520+700*rnd(i,6),9+12*rnd(i,7));g.stroke('#ffffff',5,.6)
        cx=540;R=235;cy=lerp(py-40,910,L);sq=lerp(.8,1,L);a0=lerp(1.02,0,L)
        n=15
        for i in range(n):
            f=i/n if L>0 else i/n
            open_=-pi+(i+.5)/n*pi;clos=-pi/2-pi+(i+.5)/n*TAU+0
            an=lerp(open_,clos,L);q=ramp(u,.05+.07*((i*7)%15),.7);D=lerp(950,R+36,q)
            soapmol(g,cx+D*cos(an)*lerp(1.12,1,L),cy+D*sin(an)*sq,33,math.atan2(-sin(an)*sq,-cos(an)),t,2.1,i)
        c.save();c.rectangle(0,0,W,py-6 if L<1 else H);c.clip();g.ell(cx,cy,(R-18)*lerp(1.12,1,L),(R-18)*sq);c.set_source_rgba(*hx(OIL,.86));c.fill_preserve();g.stroke(INK,11);g.ell(cx-80,cy-120*sq,40,20);g.fill('#ffffff',.9);c.restore()
        eyes(g,cx,cy-(70 if L<1 else 0)*(1-L),130,'ok' if u<.8 else 'o',t)
        c.rectangle(0,py,W,700);g.fill('#f4f7fd');c.rectangle(0,py,W,22);g.fill('#cfdcf0');c.rectangle(0,py-6,W,12);g.fill(INK)
        if L>.1:
            for s in(-1,1):g.arrow(cx+s*400,1200,cx+s*400,1000,'#ffffff',18,L)
        if u<2.1:T(g,'पूँछ तेल में घुसी','#ffffff',pop(u,.0,.3))
        else:T(g,'तेल उठ गया!','#ffe14d',pop(u,2.1,.3))
    elif b==4:
        if u<1.65:
            bg(g,'#1467c9','#0a2b78')
            for i in range(20):g.circ(1080*rnd(i,1),480+900*((rnd(i,2)-t*.08)%1),8+12*rnd(i,3));g.stroke('#8fd8ff',4,.5)
            micelle(g,540,930,235,18,t,t*.35,36,2.1);T(g,'तेल कैद!','#ffe14d',pop(u,0,.3),200)
            g.tag('पानी वाले सिर बाहर',540,1325,54,bg='#9fe0ff',k=pop(u,.4))
        else:
            q=u-1.65;bg(g,'#8ff0c8','#2bb39a');plate(g,540,930,1.12)
            f=ramp(q,.15,1.5);wx=lerp(-150,2150,f)
            for i in range(5):
                x0,y0=[(430,830),(660,800),(560,960),(400,1040),(690,1060)][i];d=max(0,wx-x0-60);micelle(g,x0+d*1.05,y0+20*sin(d*.02+i),58,10,t,t*2+i+d*.01,13,1.6,None)
            c.new_path();c.move_to(wx,-20)
            for i in range(21):c.line_to(wx+60*sin(i*.75+t*9)+80*sin(i/20*pi),-20+1960*i/20)
            [c.line_to(wx-900+60*sin(i*.75+t*9)+80*sin(i/20*pi),1940-1960*i/20) for i in range(21)];c.close_path();g.fill(WA,.55)
            for i in range(30):drop(g,wx-40-560*rnd(i,1)+30*sin(t*8+i),540+760*rnd(i,2),12+14*rnd(i,3),.85)
            if f>.75:
                for i,(x,y) in enumerate(((380,720),(720,780),(470,1090),(700,1080))):
                    s=46*pop(q,1.45+.1*i,.3);c.move_to(x,y-s);c.curve_to(x,y,x,y,x+s,y);c.curve_to(x,y,x,y,x,y+s);c.curve_to(x,y,x,y,x-s,y);c.curve_to(x,y,x,y,x,y-s);g.fill('#ffd21f')
            T(g,'बह गया!','#ffffff',pop(q,.1,.3),205)
    elif b==5:
        # foam bubble cut open: air inside, a thin water film with soap on both faces
        bg(g,'#ffc2df','#f06fae');P=u>2.75
        for i in range(14):bub(g,1080*rnd(i,1)+10*sin(t*2+i),520+820*rnd(i,2),26+34*rnd(i,3),.7)
        cx,cy,R=540,940,300
        if not P:
            k=pop(u,-.1,.4);c.save();c.translate(cx,cy);c.scale(k*(1+.012*sin(t*8)),k*(1-.012*sin(t*8)))
            g.circ(0,0,R+34);g.fs(WA,INK,7);g.circ(0,0,R-34);g.fs('#fff3fa',INK,7)
            for i in range(28):
                an=i*TAU/28+t*.12;soapmol(g,(R+20)*cos(an),(R+20)*sin(an),13,an,t,2.6,i);soapmol(g,(R-20)*cos(an),(R-20)*sin(an),13,an+pi,t,2.6,i)
            c.restore()
            g.text('हवा',540,930,170,'#f06fae',INK,14,k=pop(u,.8,.3))
            for i in range(5):an=i*TAU/5+t;c.new_sub_path();c.arc(540,940,205,an,an+.5);g.stroke('#f7a8cd',10)
            g.tag('साबुन वाला पानी',540,1330,54,bg='#9fe0ff',k=pop(u,1.3))
        else:
            q=u-2.75
            for i in range(26):an=i*TAU/26;D=R+520*(1-(1-cl(q*2))**2);drop(g,cx+D*cos(an),cy+D*sin(an),20*(1-.5*cl(q)),WA and 1-cl(q*1.6))
            g.text('फुस्स!',540,930,230,'#ffffff',INK,20,k=pop(q,0,.2),rot=-.08)
        T(g,'झाग = बस हवा','#ffffff' if u<1.4 else '#ffe14d',pop(u,0,.3))
    elif b==6:
        bg(g,'#d8c7ff','#7d5fe0')
        if u<2.35:
            c.rectangle(0,1250,W,800);g.fill('#4b3596');c.rectangle(0,1244,W,12);g.fill(INK)
            for x,col,n,lab,l2 in((290,WA,30,'आम पानी','#9fe0ff'),(790,'#a9c7bd',4,'हार्ड पानी','#ffd2c9')):
                foam(g,x,900,150,260 if n>5 else 20,n,t,int(x),cl(u*1.6))
                g.poly([(x-185,890),(x+185,890),(x+150,1246),(x-150,1246)]);g.fs('#ffffff',INK,12);c.save();g.poly([(x-176,900),(x+176,900),(x+142,1238),(x-142,1238)]);c.clip();c.new_path();c.rectangle(x-200,930+6*sin(t*5),400,330);g.fill(col);c.restore()
                if n<5:
                    for i in range(9):g.circ(x-120+240*rnd(i,71),960+240*rnd(i,72)+6*sin(t*3+i),10);g.fs('#ffffff',INK,4)
                g.tag(lab,x,1100,56,bg=l2,k=pop(u,.1 if n>5 else 1.1))
            T(g,'झाग नहीं बना?','#ffffff',pop(u,0,.3))
        else:
            q=u-2.35;c.rectangle(0,0,W,H);g.grad('#7fae9f','#2f5f58');c.fill()
            for i in range(3):
                x=[270,540,810][i];y=[820,1090,800][i];e=ramp(q,.1+.2*i,.5);bob=10*sin(t*4+i)
                for s in(-1,1):soapmol(g,x+s*lerp(230,104,e),y+bob,40,0 if s>0 else pi,t,2.0 if i!=1 else 3.2,i,None,cl(e*2))
                g.circ(x,y+bob,72);g.fs('#ffffff',INK,10);g.text('Ca',x,y+bob-3,72,'#c0392b')
            for i in range(26):
                z=ramp(q,.9+.03*i,.6);g.ell(60+960*rnd(i,1),lerp(1150,1290+40*rnd(i,3),z),46*z,20*z);g.fill('#d9d4c4')
            T(g,'कैल्शियम ने पकड़ा!','#ffe14d',pop(q,0,.3))
    else:
        bg(g,'#ffe27a','#ff8f5c')
        for i in range(12):an=i*TAU/12+t*.2;g.poly([(540,950),(540+1400*cos(an),950+1400*sin(an)),(540+1400*cos(an+.24),950+1400*sin(an+.24))]);g.fill('#ffffff',.17)
        c.rectangle(0,1290,W,800);g.fill('#c2553a');c.rectangle(0,1284,W,12);g.fill(INK)
        plate(g,370,1130,.52);gr=cl(.15+u*.42);foam(g,370,1270,250,560*gr,int(12+44*gr),t,9,1)
        # plain squeeze bottle, squirting when the foam looks low
        sq=.5+.5*sin(t*9) if u>1 else 0;c.save();c.translate(640,650+10*sin(t*3));c.rotate(-2.2);c.scale(1+.08*sq,1-.05*sq);g.rr(-80,-150,160,280,46);g.fs('#5fd07a',INK,12);g.rr(-52,-60,104,120,18);g.fs('#ffffff',INK,7);g.circ(0,0,30);g.fill('#5cc6f5');g.poly([(-34,-150),(34,-150),(16,-215),(-16,-215)]);g.fs('#ffffff',INK,10);c.restore()
        if u>.9:
            for i in range(7):z=(t*2.2+i/7)%1;g.circ(456-20*z,790+180*z,17);g.fs('#5fd07a',INK,5)
        g.seetu(830,1140,1.1,t,'ok',tk)
        if u<1.7:T(g,'झाग कम दिखा?','#ffffff',pop(u,0,.3))
        else:T(g,'और साबुन?','#ffe14d',pop(u,1.7,.3),200);g.tag('कमेंट करो',820,860,62,bg='#ff5f7a',fg='#ffffff',k=pop(u,2.0))
if __name__=='__main__':run('sabun',draw)
