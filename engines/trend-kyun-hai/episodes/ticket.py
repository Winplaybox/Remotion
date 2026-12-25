from tk import *
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def strip(g,x,y,w,h,col,s,size=90,k=1,rot=0,l=1,r=1,sub='',fg=INK):
    """piece of a cinema ticket; l/r=1 notched end, 0 straight cut"""
    c=g.c
    def f():
        a,b,q=-w/2,-h/2,26
        def path():
            c.new_path();c.move_to(a,b);c.line_to(-a,b)
            if r:c.line_to(-a,-q);c.arc_negative(-a,0,q,-pi/2,pi/2)
            c.line_to(-a,-b);c.line_to(a,-b)
            if l:c.line_to(a,q);c.arc_negative(a,0,q,pi/2,-pi/2)
            c.close_path()
        c.save();c.translate(12,16);path();g.fill(INK,.28);c.restore();path();g.fs(col,INK,11)
        n=max(1,int((w-40)/44))
        for i in range(n):
            for sg in(-1,1):g.rr(-w/2+w*(i+.5)/n-9,sg*(h/2-24)-6,18,12,4);g.fill('#ffffff',.75)
        g.text(s,0,8-(38 if sub else 0),size,fg)
        if sub:g.text(sub,0,h*.27+2,int(size*.42),fg)
    at(g,x,y,k,f,rot)
def scissors(g,x,y,k,o,rot=0):
    """tip at x,y pointing up; o = opening angle"""
    c=g.c
    def f():
        for s in(-1,1):
            c.save();c.translate(0,170);c.rotate(s*o);g.poly([(-15,0),(0,-190),(17,0)]);g.fs('#e8edf7',INK,9);c.move_to(0,0);c.line_to(-s*46,95);g.stroke(INK,34);c.move_to(0,0);c.line_to(-s*46,95);g.stroke('#ff3d7f',16);g.ell(-s*62,150,44,58);g.stroke(INK,36);g.ell(-s*62,150,44,58);g.stroke('#ff3d7f',18);c.restore()
        g.circ(0,170,13);g.fs('#ffd23f',INK,6)
    at(g,x,y,k,f,rot)
def curtain(g,t,o=1,floor='#5a1a2e'):
    c=g.c;c.rectangle(0,0,W,H);g.grad('#2a0d3f','#7b2a63');c.fill();c.rectangle(0,1240,W,H);g.fill(floor)
    for i in range(9):c.move_to(i*140-20,1240);c.line_to((i*140-540)*1.9+540,H);g.stroke('#000000',5,.18)
    for s in(-1,1):
        for j in range(4):
            x=540+s*(540-j*46*o)+4*sin(t*1.5+j);c.move_to(540+s*560,0);c.line_to(x-s*30,0);c.curve_to(x-s*50,600,x+s*20,900,x-s*10,1260);c.line_to(540+s*560,1260);c.close_path();g.fs(['#8f0f2b','#c2183c','#e0304f','#c2183c'][j],INK,5) if j<1 else g.fs(['#8f0f2b','#a81433','#c2183c','#e0304f'][3-j],INK,5)
def hall(g,x,y,k,t,mouth=0,name='सिनेमा हॉल',col='#e0304f'):
    c=g.c
    def f():
        g.rr(-190,-330,380,330,14);g.fs('#ffd98a',INK,11);g.rr(-225,-425,450,120,22);g.fs(col,INK,11);g.text(name,0,-360,64,'#ffffff')
        for i in range(9):g.circ(-200+i*50,-436,11);g.fs('#fff3a0' if (i+int(t*5))%2 else '#ff9d3d',INK,5)
        for s in(-1,1):g.ell(s*62,-235,25,31*(.12 if (t+x)%2.9<.12 else 1));g.fill(INK);g.circ(s*62+7,-246,8);g.fill('#ffffff')
        h=26+130*mouth;g.rr(-90,-150-h*.2,180,h,min(40,h/2-1));g.fs('#7a1230',INK,9)
        if mouth>.3:g.rr(-60,-150-h*.2+h-34,120,26,13);g.fill('#ff7f9f')
        for s in(-1,1):g.rr(s*155-24,-90,48,90,8);g.fs('#b5552f',INK,7)
    at(g,x,y,k,f)
def person(g,x,y,k,t,kind,arm=0,mood='ok',talk=0):
    """original cartoons: 'p' producer (beret, scarf), 'd' distributor (cap, reel)"""
    c=g.c;sh,skin=('#7a4bd8','#b97a4b') if kind=='p' else ('#1f9fae','#d09a68')
    def f():
        for s in(-1,1):c.move_to(s*34,-90);c.line_to(s*38,0);g.stroke(INK,56);c.move_to(s*34,-90);c.line_to(s*38,-6);g.stroke('#2f3560',38);g.ell(s*46,4,40,18);g.fs('#ffffff',INK,7)
        for s in(-1,1):
            a=arm if s>0 else -arm*.4;ex,ey=s*(110+30*abs(a)),-150-110*a
            c.move_to(s*66,-250);c.line_to(ex,ey);g.stroke(INK,48);c.move_to(s*66,-250);c.line_to(ex,ey);g.stroke(sh,32);g.circ(ex,ey,22);g.fs(skin,INK,7)
        g.rr(-88,-290,176,220,48);g.fs(sh,INK,10)
        if kind=='p':g.rr(-70,-300,140,38,19);g.fs('#ffd23f',INK,8);g.rr(20,-285,34,110,14);g.fs('#ffd23f',INK,8)
        else:
            g.circ(0,-170,44);g.fs('#cfd6e6',INK,8)
            for i in range(5):z=t+i*TAU/5;g.circ(25*cos(z),-170+25*sin(z),9);g.fill(INK)
        g.circ(0,-375,88);g.fs(skin,INK,10)
        if kind=='p':c.save();c.translate(-12,-446);c.rotate(-.16);g.ell(0,0,100,38);g.fs('#e0304f',INK,9);g.circ(0,-40,10);g.fs('#e0304f',INK,7);c.restore()
        else:c.arc(0,-385,88,pi,TAU);c.close_path();g.fs('#ff8a2f',INK,9);g.rr(-10,-398,126,26,13);g.fs('#ff8a2f',INK,8)
        for s in(-1,1):g.ell(s*30,-374,9,13*(.12 if (t+x)%3.3<.12 else 1));g.fill(INK)
        if mood=='sad':c.arc(0,-300,22,pi*1.15,pi*1.85);g.stroke(INK,8)
        elif mood=='shock':g.ell(0,-318,14,19);g.fill('#7a1230')
        else:o=8+30*talk;c.move_to(-32,-334);c.curve_to(-22,-334+o*1.5,22,-334+o*1.5,32,-334);c.close_path();g.fs('#7a1230',INK,7)
    at(g,x,y,k,f)
def confetti(g,t,n=26):
    c=g.c
    for i in range(n):x=1080*rnd(i,7);y=(500+t*260*(1+rnd(i,8))+900*rnd(i,9))%900+440;at(g,x,y,1,lambda:(g.rr(-10,-16,20,32,4),g.fill(['#ffd23f','#5fd6c4','#ff6fa3','#8fb7ff'][i%4])),t*3+i)
def stamp(g,s,x,y,k,col,size=150):
    def f():w=sprite(s,size,col)[1];g.rr(-w/2-32,-104,w+64,208,26);g.fs('#ffffff',INK,20);g.rr(-w/2-32,-104,w+64,208,26);g.stroke(col,11);g.text(s,0,14,size,col)
    at(g,x,y,k,f,-.08)
YEL='#ffd23f'
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0];q=u/d
    if b==0:
        curtain(g,t);no=q>.72;s=6*sin(t*60) if no and u<.72*d+.3 else 0
        def board():
            g.rr(-370,-150,740,300,40);g.fs('#ffd23f',INK,14);g.rr(-325,-108,650,216,24);g.fs('#fffbe8',INK,9)
            for i in range(24):
                X=-348+i*63.2 if i<12 else -348+(i-12)*63.2;Y=-129 if i<12 else 129;g.circ(X,Y,12);g.fs('#ffffff' if (i+int(t*6))%2 else '#ff5a3d',INK,4)
            g.text('₹100 करोड़',0,14,140,'#e0243a')
        at(g,540+s,690,pop(u,-.4),board);person(g,540,1335,1.0,t,'p',1.1 if not no else .1,'ok' if not no else 'shock',.6)
        if not no:
            confetti(g,t);head(g,'सब प्रोड्यूसर का?',u,.35*d,'#ffffff',size=126) if q>.35 else head(g,'फ़िल्म ने कमाए',u,-.5,size=140)
        else:stamp(g,'बिल्कुल नहीं!',540,380,pop(u,.72*d,.28),'#e0243a',130)
    elif b==1:
        c.rectangle(0,0,W,H);g.grad('#1b1250','#ff7a6b',0,1300);c.fill()
        for i in range(30):g.circ(1080*rnd(i,1),250+500*rnd(i,2),3+4*abs(sin(t*2+i)));g.fill('#ffffff',.7)
        c.rectangle(0,1130,W,H);g.fill('#3a2a58');T=.52*d
        if u<T:
            hall(g,540,1140,1.35,t)
            for i in range(6):
                x=(i*200+u*60)%1240-80;y=1260+22*(i%2);g.rr(x-46,y-60,92,130,40);g.fs(['#1fb8a6','#ff8a2f','#7a4bd8','#ffd23f','#2f7bff','#ff6fa3'][i],INK,8);g.circ(x,y-96-5*abs(sin(t*6+i)),44);g.fs('#2a1c22',INK,8)
            head(g,'King का बॉक्स ऑफ़िस',u,-.1,'#ffe14d',size=102)
        else:
            k=pop(u,T);strip(g,540,820,760,330,YEL,'एक टिकट',130,k,-.05);scissors(g,800,lerp(1130,1010,ramp(u,T+.4,.8)),1.0,.1+.28*abs(sin(t*7)),-.12);trendu(g,250,1170,.75,t,talk=tk);head(g,'चलो, इसे काटें!',u,T,size=140)
    elif b==2:
        bg(g,t,'#0b5c86','#58d3e6',mode=1);g1=.6*d;k=pop(u,-.15)
        strip(g,540,800,880,340,YEL,'₹236',210,k,.012*sin(t*3));trendu(g,540,1200,.62,t,talk=tk)
        if u>g1:
            z=ramp(u,g1,.4);
            for s in(-1,1):c.move_to(540,560);c.line_to(540+s*430*z,560);c.line_to(540+s*430*z,600);g.stroke('#ffffff',14)
            head(g,'पूरा = ग्रॉस',u,g1,'#ffe14d',size=165)
        else:head(g,'मान लो...',u,-.2,size=160)
    elif b==3:
        T1,T2=.2*d,.62*d;bg(g,t,'#8a1f4d','#ff9a6b');s=ramp(u,T1+.35,.6);w1=135;w2=745;y=790
        x1=540+880/2-w1/2;strip(g,lerp(100+w2/2,540,ramp(u,T2,.4)),y,w2,330,YEL if u<T2 else '#8ff0a4','₹200' if u>T1+.35 else '₹236',190,1,0,1,0 if u>T1 else 0,'नेट' if u>T2 else '')
        px,py=lerp(x1,800,s),lerp(y,1105,s)-120*sin(pi*s);s<1 and strip(g,px,py,w1,330 if s<.02 else lerp(330,150,s),'#ff8f9f','₹36' if u>T1+.3 else '',62,1,.5*sin(pi*s),0,1)
        if u<T1+.75:scissors(g,x1-w1/2,lerp(1040,650,ramp(u,-.1,T1+.4)),.95,.06+.3*abs(sin(t*9)))
        def box():
            g.rr(-190,-70,380,210,22);g.fs('#ffffff',INK,11);g.rr(-110,-52,220,24,10);g.fill(INK);g.text('GST (टैक्स)',0,52,64,INK)
        at(g,800,1190,pop(u,T1),box);g.tag('₹36',800,1060,76,bg='#ff8f9f',k=pop(u,T1+.95))
        if u>T2:tick(g,270,1150,70,pop(u,T2+.3))
        else:trendu(g,270,1160,.72,t,mood='shock' if s>.2 else 'ok',talk=tk)
        head(g,'पहला कट: टैक्स' if u<T2 else 'बचा = नेट',u,-.2 if u<T2 else T2,'#ffffff' if u<T2 else '#ffe14d',size=134 if u<T2 else 170)
    elif b==4:
        T1=.38*d;T2=.62*d;bg(g,t,'#3d0f6b','#d14b9a',mode=2);cut=ramp(u,T1,.35);e=ramp(u,T2,.8);m=pop(u,T2-.35,.3)*(1-ramp(u,T2+.75,.2)) if u>T2-.35 else 0
        hall(g,300,1335,.98,t,m)
        strip(g,770+20*cut,700,370,300,'#8ff0a4','₹100',130,1,.05*cut,0,1)
        X,Y,K=lerp(395-30*cut,300,e),lerp(700,1160,e)-110*sin(pi*e),lerp(1,.18,e)
        if e<1:strip(g,X,Y,370,300,'#8ff0a4','₹100',130,K,-.05*cut-.5*e,1,0)
        if u<T1+.5:scissors(g,580,lerp(1010,540,ramp(u,-.1,T1+.3)),1.05,.06+.3*abs(sin(t*9)))
        if e>=1:g.tag('करीब आधा',300,850,70,k=pop(u,T2+.8),rot=-.05)
        g.tag('पहला हफ़्ता',790,1010,62,bg='#ffffff',k=pop(u,T1));trendu(g,800,1190,.6,t,mood='shock' if u>T2 else 'ok',talk=tk)
        head(g,'दूसरा, बड़ा कट!' if u<T2 else 'हॉल का हिस्सा',u,-.2 if u<T2 else T2,'#ffffff' if u<T2 else '#ffe14d',size=136)
    elif b==5:
        T1,T2=.36*d,.72*d;bg(g,t,'#084a52','#6fe0b0',mode=1);c.rectangle(0,1300,W,40);g.fs('#2b3f58',INK,8)
        person(g,250,1300,1.0,t,'d',.9 if u<T1 else .5,talk=.5 if u<T2 else 0);person(g,840,1300,1.0,t,'p',1.0 if u>T2 else -.05,'ok' if u>T2 else 'sad',.5)
        a=ramp(u,-.1,.8);bt=ramp(u,T1+.3,.3);mv=ramp(u,T2,.8);w=lerp(400,320,bt)
        strip(g,lerp(lerp(-200,300,a),780,mv),700-90*sin(pi*mv),w,230,'#8ff0a4','₹100' if bt<.5 else 'बाकी',110,1,.03*sin(t*4),1,0)
        if bt>0:
            strip(g,lerp(480,385,bt),lerp(700,1080,bt),84,120,'#ffb067','₹',56,1,.3*bt,0,1)
        g.tag('डिस्ट्रीब्यूटर',250,1375,50,bg='#ffffff',k=pop(u,.1));g.tag('प्रोड्यूसर',840,1375,50,bg='#ffffff',k=pop(u,.1))
        head(g,'डिस्ट्रीब्यूटर के पास' if u<T1 else 'उसका हिस्सा कटा' if u<T2 else 'अब प्रोड्यूसर!',u,-.2 if u<T1 else T1 if u<T2 else T2,'#ffffff' if u<T2 else '#ffe14d',size=118 if u<T2 else 150)
    elif b==6:
        bg(g,t,'#13235f','#4a78e8');head(g,'हॉल का हिस्सा बढ़ा' if q<.55 else 'पहला हफ़्ता कीमती!',u,-.1 if q<.55 else .55*d,'#ffffff' if q<.55 else '#ffe14d',size=116)
        g.rr(110,1130,860,18,9);g.fs('#ffffff',INK,6)
        for i,f in enumerate((.5,.575,.625,.7)):
            k=ramp(u,.1+.42*i,.45);x=225+i*210;h=520*k
            if k<=.01:continue
            if i==0 and q>.55:g.glow(x,870,270,'#fff3a0',.7+.2*sin(t*6))
            g.rr(x-75,1130-h,150,h,12);g.fs('#8ff0a4',INK,10);hh=h*f;g.rr(x-75,1130-hh,150,hh,12);g.fs('#e0304f',INK,10);g.text('हफ़्ता '+str(i+1),x,1190,50,'#ffffff',INK,8)
        for i,(co,s) in enumerate((('#e0304f','हॉल'),('#8ff0a4','फ़िल्म वाले'))):x=300+i*330;g.rr(x-90,1256,46,46,10);g.fs(co,INK,7);g.text(s,x+50+i*50,1284,52,'#ffffff',INK,8)
        g.text('आम चलन, हर सौदा अलग',540,530,46,'#ffffff',INK,7)
    elif b==7:
        ok=q>.52;bg(g,t,'#7a1c1c' if not ok else '#0a6644','#ff9a5a' if not ok else '#7be8a0',mode=2 if ok else 0);T=.52*d
        a=.17*(1-ramp(u,T,.5))+.012*sin(t*3)
        g.rr(522,640,36,600,10);g.fs('#ffd23f',INK,10);g.rr(380,1225,320,50,20);g.fs('#ffd23f',INK,10)
        P=[(540+s*330*cos(a),660+s*330*sin(a)) for s in(-1,1)];c.move_to(*P[0]);c.line_to(*P[1]);g.stroke(INK,38);c.move_to(*P[0]);c.line_to(*P[1]);g.stroke('#ffd23f',20);g.circ(540,650,34);g.fs('#ff8a2f',INK,9)
        for i,(x,y) in enumerate(P):
            for s in(-1,1):c.move_to(x,y);c.line_to(x+s*130,y+270);g.stroke(INK,8)
            net=(i==1 and not ok);strip(g,x,y+190,270,140,YEL if not net else '#8ff0a4','नेट' if net else 'ग्रॉस',84,1,0)
            c.move_to(x-165,y+270);c.curve_to(x-120,y+345,x+120,y+345,x+165,y+270);c.close_path();g.fs('#ffffff',INK,10);g.text('फ़िल्म '+'AB'[i],x,y+301,42,INK)
        if ok:tick(g,540,890,70,pop(u,T+.3))
        else:cross(g,540,890,70,pop(u,.22*d))
        head(g,'ऐसे मत मिलाओ' if not ok else 'बराबर का मुकाबला',u,-.1 if not ok else T,'#ffffff' if not ok else '#ffe14d',size=136 if not ok else 116)
    else:
        bg(g,t,'#ff8a1f','#e8337a',mode=1);w=24*sin(t*6);head(g,'बड़ा हिस्सा किसे?',u,-.1,'#ffffff',size=130)
        hall(g,230,1300,.86,t,.25+.2*abs(sin(t*6)));person(g,865,1300,.98,t,'p',.45+.1*sin(t*6),talk=.6)
        strip(g,540+w,740,430,220,YEL,'₹',130,1,.05*sin(t*6))
        for s in(-1,1):g.arrow(540+w+s*250,740,540+w+s*340,740,'#ffffff',20)
        trendu(g,545,1060,.62,t,talk=tk);g.tag('हॉल',230,560,84,bg='#ffffff',k=pop(u,.45*d),rot=-.06);g.tag('फ़िल्म वाले',840,560,70,bg='#ffffff',k=pop(u,.62*d),rot=.06)
if __name__=='__main__':run('ticket',draw)
