from kit import *
INK='#17131c';BR='#f2b632';BR2='#c98a1b';STL='#cfd9e2';RED='#ff4d4d';BLU='#3aa0ff';GRN='#3ddc84'
# pin tumbler geometry: y=0 is the shear line, plug below, housing above
PX=[90,180,270,360,450];LEN=[96,126,78,118,88];FLOOR=190;DRV=150
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def cuts(wrong=0):return [l-(34 if wrong and i==2 else 0) for i,l in enumerate(LEN)]
def profile(cut):
    p=[(-330,64),(20,64)]
    for i,x in enumerate(PX):p+=[(x-13,cut[i]),(x+13,cut[i])]+([(x+45,min(cut[i],cut[i+1])-24)] if i<4 else [(x+42,cut[i]-14)])
    return p+[(545,FLOOR+4)]
def ytop(p,x):
    if x>=p[-1][0]:return FLOOR
    for a,b in zip(p,p[1:]):
        if a[0]<=x<=b[0]:return min(FLOOR,lerp(a[1],b[1],(x-a[0])/max(1e-6,b[0]-a[0])))
    return 64
def keypath(g,cut,off):
    p=[(x+off,y) for x,y in profile(cut)];g.poly(p+[(545+off,FLOOR+20),(500+off,232),(-330+off,232)])
def bow(g,x,y,r,col):
    g.circ(x,y,r);g.fs(col,INK,10);g.circ(x-r*.35,y,r*.3);g.fs('#ffffff',INK,8)
def spring(g,x,y0,y1,w=20,n=6):
    g.c.move_to(x,y0)
    for i in range(1,n*2):g.c.line_to(x+(w if i%2 else -w),lerp(y0,y1,i/(n*2)))
    g.c.line_to(x,y1);g.stroke(INK,13)
    g.c.move_to(x,y0)
    for i in range(1,n*2):g.c.line_to(x+(w if i%2 else -w),lerp(y0,y1,i/(n*2)))
    g.c.line_to(x,y1);g.stroke('#eef3f7',6)
def keypin(g,x,bot,L,col=BLU,w=24):
    g.poly([(x-w,bot-L),(x+w,bot-L),(x+w,bot-24),(x+9,bot),(x-9,bot),(x-w,bot-24)]);g.fs(col,INK,7)
def section(g,x,y,k,t,off=None,wrong=0,shake=0,line=0,hi=None,rot=0,keycol='#e8edf2'):
    """lock cut lengthwise. off = how far the key still has to travel (0 = fully in, None = no key)"""
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);c.rotate(rot);cut=cuts(wrong);P=profile(cut)
    g.rr(0,-300,550,620,30);g.fs(BR,INK,14)                       # housing
    dy=shake;c.rectangle(-26,0+dy,560,270);g.fs('#ffd978',INK,9)    # plug
    c.rectangle(-26,112+dy,545,126);g.fill('#5b4312')                # keyway
    for px in PX:
        c.rectangle(px-28,-262,56,262);g.fill('#4a3510');c.rectangle(px-28,dy,56,200);g.fill('#4a3510')
    if off is not None:
        keypath(g,cut,off);g.fs(keycol,INK,8);bow(g,-410+off,150,105,keycol)
        c.move_to(-300+off,200);c.line_to(440+off,200);g.stroke('#9fb0be',6)
    for i,px in enumerate(PX):
        b=FLOOR if off is None else min(FLOOR,ytop(P,px-off));top=b-LEN[i]
        spring(g,px,-258,top-DRV);g.rr(px-24,top-DRV,48,DRV,7);g.fs(RED,INK,7);keypin(g,px,b,LEN[i])
        if hi==i:p=.5+.5*sin(t*11);g.rr(px-46,top-DRV-14,92,DRV+LEN[i]+30,22);g.stroke('#ffffff',9,p)
    if line:
        c.set_dash([24,14]);c.move_to(-60,0);c.line_to(590,0);g.stroke(INK,16);c.move_to(-60,0);c.line_to(590,0);g.stroke(GRN if line==2 else '#ffffff',9);c.set_dash([])
    c.restore()
def shackle(g,x,y,k,up=0,sw=0):
    for w,co in((78,INK),(52,STL)):
        c=g.c;c.save();c.translate(x,y-up);c.scale(k,k);c.move_to(-190,60);c.line_to(-190,-130);c.new_sub_path();c.arc(0,-130,190,pi,TAU);c.move_to(190,-130);c.line_to(190,60 if not up else 0);c.set_line_cap(0);c.set_line_width(w);c.set_source_rgba(*hx(co));c.stroke();c.restore()
def cross(g,x,y,r,col='#ff3b30'):
    for w,co in((34,INK),(20,col)):
        for d in(-1,1):g.c.move_to(x-r,y-r*d);g.c.line_to(x+r,y+r*d)
        g.stroke(co,w)
def front(g,x,y,r,t,a,wrong=0):
    """plug seen from the front, turned by angle a; the red upper pin stays in the housing"""
    c=g.c;g.rr(x-r*1.45,y-r*2.35,r*2.9,r*3.8,40);g.fs(BR,INK,14)
    c.rectangle(x-26,y-r*2.1,52,r*1.2);g.fill('#4a3510');spring(g,x,y-r*2.08,y-r-120,18,4);g.rr(x-22,y-r-120,44,116,6);g.fs(RED,INK,7)
    g.circ(x,y,r);g.fs('#ffd978',INK,12);c.save();c.translate(x,y);c.rotate(a)
    c.rectangle(-24,-r+5,48,r*.95);g.fill('#4a3510');keypin(g,0,-r+118,110,BLU,21);g.rr(-20,-r+112,40,r*1.35,10);g.fs('#e8edf2',INK,8);c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#1f7a74','#0c3440');g.glow(540,900,700,'#46d6c4',.35);jx=10*sin(t*42)*(1 if u<1.1 else .15);x0=540+jx
        shackle(g,x0,740,.66);g.rr(x0-330,720,660,620,60);g.fs(BR,INK,16);g.rr(x0-300,748,40,540,20);g.fill('#ffffff',.35)
        k=sm((u-.75)/1.1)
        if k<1:
            g.circ(x0,1030,120);g.fs('#ffd978',INK,12);g.circ(x0,1030,88);g.stroke(BR2,9)
            for sx in(-1,1):
                for yy in(765,1295):g.circ(x0+sx*285,yy,13);g.fs(BR2,INK,6)
        if u<1.3:
            for s in(-1,1):g.arrow(540+s*240,680,540+s*240,680-90-30*sin(t*20),'#ffffff',15,1-ramp(u,1,.25))
        if k>0:
            # x-ray sweep from the top down
            c.save();c.rectangle(0,710,W,640*k);c.clip();g.rr(x0-330,720,660,620,60);g.fs('#0e2230',INK,16)
            section(g,x0+20,1308,1.0,t,None,rot=-pi/2);c.restore()
            if k<1:c.move_to(170,710+640*k);c.line_to(910,710+640*k);g.stroke('#8ffcf0',14)
        if u<1.0:g.text('लोहे से बंद?',540,350,170,'#ffffff',INK,20)
        else:
            g.text('5 पिनों से!',540,350,195,'#ffe14d',INK,22,k=pop(u,1.0,.3))
            for i,px in enumerate(PX):
                q=pop(u,1.9+.17*i,.25)
                if u>1.9+.17*i:g.circ(x0+262,1308-px,30*q);g.fs('#ffffff',INK,6);g.text(str(i+1),x0+262,1311-px,38,INK,k=q)
    elif b==1:
        bg(g,'#ffcf6b','#ef8f3a')
        if u<1.7:
            # one pin, huge, splitting in two
            s=ramp(u,.55,.5);g.rr(395,560,290,780,30);g.fill('#7a4a12',.35)
            spring(g,540,575,745-22*s,62,5);g.rr(462,745-22*s,156,300,18);g.fs(RED,INK,13);c.save();c.translate(540,1330+18*s);c.scale(3.2,3.2);keypin(g,0,0,84);c.restore()
            g.rr(486,775-22*s,24,220,12);g.fill('#ffffff',.45);g.text('1 पिन, 2 टुकड़े',540,350,150,'#ffffff',INK,20,k=pop(u,.05,.3))
            g.tag('ऊपर वाला',210,880,56,bg='#ffd3d3',k=pop(u,.6));g.tag('नीचे वाला',880,1200,56,bg='#cfe6ff',k=pop(u,.85))
            if .5<u<.95:c.move_to(380,1052);c.line_to(700,1052);g.stroke('#ffffff',12,1-ramp(u,.7,.25))
        else:
            jam=ramp(u,3.1,.2);z=lerp(1.75,1.5,ramp(u,1.7,1));section(g,540-275*z,935,z,t,None,shake=(5*sin(t*48)*jam),line=1,hi=(int(u*5)%5 if u<3 else None))
            g.text('बीच में अटका' if u<3.2 else 'जाम!',540,350,160 if u<3.2 else 230,'#ffffff' if u<3.2 else '#ff4d4d',INK if u<3.2 else '#ffffff',20,k=pop(u,1.7 if u<3.2 else 3.2,.3))
    elif b==2:
        if u<2.9:
            bg(g,'#5b4bd6','#231a66');off=-560*(1-sm(u/1.75));ok=off>-1;section(g,190,900,1.42,t,off,line=2 if ok else 1)
            if ok:g.glow(560,900,620,GRN,.13*(1-ramp(u,2,.8)))
            g.text('सही चाबी' if u<1.8 else 'एक लाइन!',540,350,190,'#ffffff' if u<1.8 else GRN,INK,21,k=pop(u,.05 if u<1.8 else 1.8,.3))
        else:
            bg(g,'#36c98a','#0f6b57');a=1.45*sm((u-2.95)/.6);op=60*pop(u,3.5,.35) if u>3.5 else 0
            shackle(g,540,724,.55,op);front(g,540,1080,160,t,a)
            for i in range(14):
                q=cl((u-3.5)/.8);an=i*TAU/14;r=330+260*q
                if q>0:g.circ(540+r*cos(an),950+r*sin(an),15*(1-q)+.1);g.fill('#ffe14d')
            c.new_sub_path();c.arc(540,1080,205,-1.2,-1.2+max(.05,a));g.stroke('#ffffff',14);g.text('घूम गया!',540,340,200,'#ffe14d',INK,22,k=pop(u,3.2,.3) if u>3.2 else 0)
    elif b==3:
        bg(g,'#7c1f3a','#2c0a1c');off=-430*(1-sm((u-.0)/.75));z=1.42+.2*ramp(u,1.1,.6);k=ramp(u,1.1,.6);sh=5*sin(t*50)*(1 if u>2.7 else 0)
        # zoom towards pin 3
        section(g,lerp(190,540-270*z,k),lerp(925,985,k),z,t,off,1,shake=sh,line=1,hi=2 if u>1.1 else None,keycol='#ffb3a7')
        if u>1.6:g.arrow(840,730,630,890,'#ffffff',18,ramp(u,1.6,.2));g.tag('ज़रा सी ऊँची',800,680,60,bg='#ffe14d',k=pop(u,1.6))
        if u>2.9:cross(g,540,1230,110*pop(u,2.9,.25))
        g.text('ग़लत चाबी' if u<2.7 else 'हिलेगा भी नहीं!',540,350,190 if u<2.7 else 150,'#ffffff' if u<2.7 else '#ff8f7a',INK,21,k=pop(u,.02 if u<2.7 else 2.7,.3))
    elif b==4:
        bg(g,'#fff1c9','#f6c453');c.save();c.translate(230,760);c.scale(1.5,1.5);keypath(g,LEN,0);g.fs('#e8edf2',INK,9);bow(g,-30,150,110,'#e8edf2');c.move_to(100,204);c.line_to(430,204);g.stroke('#9fb0be',7)
        for i,px in enumerate(PX):
            st=.35+.3*i;q=ramp(u,st,.3);y=LEN[i]-130*(1-q)
            if u>st:keypin(g,px,y,LEN[i])
        c.restore()
        if u>1.95:
            c.set_dash([26,16]);c.move_to(300,760);c.line_to(980,760);g.stroke('#16a35a',11);c.set_dash([])
        for i,px in enumerate(PX):
            x=230+1.5*px;q=pop(u,1.0+.3*i,.3)
            if u>1.0+.3*i:g.circ(x,1190,50*q);g.fs(BLU,INK,8);g.text(str([4,6,2,5,3][i]),x,1196,64,'#ffffff',INK,8,k=q)
        g.tag('गहराई का नंबर',640,1310,54,bg='#ffffff',k=pop(u,1.3))
        if u<1.9:g.text('ये डिज़ाइन नहीं',540,350,150,'#ffffff',INK,20,k=pop(u,.05,.3))
        else:g.text('पिनों का नाप!',540,350,170,'#ffe14d',INK,21,k=pop(u,1.9,.3))
    elif b==5:
        bg(g,'#ffb35c','#f7dc9a');g.glow(850,600,260,'#fff3b0',.95);g.circ(850,600,80);g.fill('#fff7d1')
        for x,s in((210,1.0),(480,.62)):g.poly([(x-230*s,850),(x,850-330*s),(x+230*s,850)]);g.fs('#d99a4e',INK,10);g.poly([(x,850-330*s),(x+230*s,850),(x+60*s,850)]);g.fill('#a96a2c',.6)
        c.rectangle(0,845,W,1100);g.fs('#c98b4a',INK,10)
        # wooden lock: bolt slides once the peg key lifts the pins
        L=ramp(u,2.5,.6);S=ramp(u,3.3,.8);bx=lerp(140,360,S);c.rectangle(90,930,900,420);g.fill('#6e4220');g.rr(230,925,520,150,16);g.fs('#a9682f',INK,12)
        g.rr(bx,1075,700,130,14);g.fs('#e0a055',INK,12)
        for i in range(3):c.move_to(bx+40,1100+38*i);c.line_to(bx+660,1096+38*i);g.stroke('#b87535',5)
        c.rectangle(bx-2,1106,610,99);g.fill('#4a2a10')
        for i in range(3):hx0=bx+190+150*i;c.rectangle(hx0-25,1072,50,80);g.fill('#4a2a10')
        lift=72*L
        for i in range(3):x=330+150*i;c.rectangle(x-26,945,52,130);g.fill('#4a2a10');g.rr(x-20,1000-lift*.95,40,138,8);g.fs(RED,INK,7)
        if u>1.7:
            kx=lerp(-560,0,ramp(u,1.7,.7))+(bx-140);ky=1178-68*L
            g.rr(kx-60,ky,740,34,12);g.fs('#ffe0a6',INK,8)
            for i in range(3):g.rr(kx+330+150*i-15,ky-46,30,50,7);g.fs('#ffe0a6',INK,7)
        g.tag('लकड़ी का ताला',540,1300,56,bg='#ffe0a6',k=pop(u,.7))
        n=int(4000*sm((u-.5)/2.2))
        if u<.9:g.text('मिस्र में भी!',540,340,185,'#ffffff',INK,21,k=pop(u,.05,.3))
        else:g.text('%d साल पहले'%(n if n<4000 else 4000),540,340,150,'#ffffff' if n<4000 else '#ffe14d',INK,20)
    else:
        bg(g,'#ff8fb1','#7a3fb0');cx,cy=440,690;g.circ(cx,cy,130);g.stroke(INK,40);g.circ(cx,cy,130);g.stroke(STL,20)
        cols=['#ffd23f','#7be0c3','#ff9d5c','#cfd9e2','#8ec5ff','#ffb3d1','#c6f27a']
        for i in range(7):
            q=pop(u,.08+.13*i,.3);an=(-.95+.32*i)+.09*sin(t*3.4+i*.8)
            if u<.08+.13*i:continue
            c.save();c.translate(cx,cy);c.rotate(an);c.translate(0,130);c.scale(q,q);bw=50;g.poly([(-17,80),(17,80),(17,170),(4,190),(17,215),(4,240),(17,265),(4,290),(17,315),(17,370),(-17,370)]);g.fs(cols[i],INK,8);g.circ(0,40,bw);g.fs(cols[i],INK,9);g.circ(0,14,15);g.fs('#ffffff',INK,6);c.restore()
        for i in range(4):
            q=ramp(u,1.7+.25*i,.3)
            if q>0:g.text('?',690+105*i,640-60*(i%2)-25*sin(t*4+i),130,'#ffe14d',INK,16,k=q)
        g.seetu(850,1130,1.0,t,'shock' if u>1.6 else 'ok',tk)
        if u<1.7:g.text('कितनी चाबियाँ?',540,345,160,'#ffffff',INK,20,k=pop(u,.05,.3))
        else:g.text('ताला याद नहीं?',540,345,155,'#ffe14d',INK,20,k=pop(u,1.7,.3))
if __name__=='__main__':run('taala',draw)
