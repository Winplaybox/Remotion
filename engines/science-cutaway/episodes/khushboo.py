from kit import *
INK='#2a1710';GO='#ffd23f';WA='#5cc0f2';WL='#d3f1ff';SO='#a8683c';SD='#7c4526'
def bg(g,a,b):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def T(g,s,col,k=1,mx=180,y=350):
    f=ImageFont.truetype('Mukta.ttf',100).getlength(s);g.text(s,540,y,min(mx,int(95000/f)),col,INK,21,k=k)
def rain(g,t,n=34,a=.45,bot=1250,sp=1.5,col='#ffffff'):
    for i in range(n):
        x=1120*rnd(i,1)-20;y=(bot+200)*((rnd(i,2)+t*sp*(.7+.5*rnd(i,3)))%1)-100
        if y<bot-60:g.c.move_to(x,y);g.c.line_to(x,y+58);g.stroke(col,7,a)
def whiff(g,x,y,l,t,col=GO,w=15,a=1,ph=0):
    """a curl of smell rising"""
    c=g.c
    for ww,co in((w+12,INK),(w,col)):
        for i in range(15):
            k=i/14;xx=x+34*sin(k*7-t*4+ph)*(.35+k);(c.move_to if i==0 else c.line_to)(xx,y-l*k)
        g.stroke(co,ww,a)
def dot(g,x,y,r=15):g.circ(x,y,r);g.fs(GO,INK,max(4,r*.32));g.circ(x-r*.3,y-r*.3,r*.25);g.fill('#ffffff',.9)
def nose(g,x,y,k,t,sn=0,happy=0):
    """a cartoon nose, seen from the front, with two eyes; sn = sniff 0..1"""
    c=g.c;c.save();c.translate(x,y);c.scale(k*(1+.05*sn),k*(1-.04*sn))
    c.move_to(-58,-250);c.curve_to(-62,-110,-120,-60,-172,10);c.curve_to(-235,95,-140,165,-75,125);c.curve_to(-40,160,40,160,75,125);c.curve_to(140,165,235,95,172,10);c.curve_to(120,-60,62,-110,58,-250);c.curve_to(30,-275,-30,-275,-58,-250);c.close_path();g.fs('#f2b183',INK,13)
    c.move_to(-22,-200);c.curve_to(-26,-90,-40,-50,-46,-10);g.stroke('#ffd9b8',20)
    for s in(-1,1):
        g.ell(s*88,92,(38+12*sn),(25+10*sn));g.fill(INK);c.move_to(s*150,-5);c.curve_to(s*112,10,s*102,35,s*112,58);g.stroke(INK,9)
        if happy:c.new_sub_path();c.arc(s*128,-165,44,pi*1.1,pi*1.9);g.stroke(INK,14)
        else:g.ell(s*128,-175,48,54 if t%2.7>.12 else 6);g.fs('#ffffff',INK,10);g.circ(s*128+12*sin(t*1.5),-168,20);g.fill(INK)
    c.restore()
def soil(g,y,dry=1,deep='#5b301b'):
    c=g.c;c.rectangle(0,y,W,H-y);g.grad(SO,deep,y,H);c.fill();c.rectangle(0,y-6,W,13);g.fill(INK)
    for i in range(46):
        x=1080*rnd(i,1);yy=y+40+(H-y-60)*rnd(i,2);g.ell(x,yy,10+22*rnd(i,3),8+13*rnd(i,4));g.fill('#d19a66' if i%3 else '#4a2513',.55)
    if dry:
        for i in range(8):
            x=70+140*i;c.move_to(x,y);c.line_to(x+25*(rnd(i,5)-.5)*2,y+45);c.line_to(x+45*(rnd(i,6)-.5)*2,y+85+40*rnd(i,7));g.stroke(INK,8,.8)
def hypha(g,x,y,an,l,k,sd,d=0,w=17,sp=1):
    """branching thread of Streptomyces with a chain of spores on its tip"""
    if k<=0:return
    c=g.c;n=7;P=[(x,y)];a=an
    for i in range(n):a+=.55*(rnd(i,sd)-.5);P.append((P[-1][0]+l/n*cos(a),P[-1][1]+l/n*sin(a)))
    m=max(2,int(1+n*min(1,k*1.2)))
    for ww,co in((w+13,INK),(w,'#e8c6ff')):g.poly(P[:m],False);g.stroke(co,ww)
    if d<1:
        for j,s in((3,-1),(5,1)):
            if m>j:hypha(g,*P[j],an+s*.85,l*.55,k*1.5-.5,sd+j*7,d+1,w*.75,sp)
    if sp and k>.75:
        for i in range(4):
            r=w*.72;q=pop(k,.75+.05*i,.15);g.circ(P[-1][0]+(i+.4)*r*1.8*cos(a),P[-1][1]+(i+.4)*r*1.8*sin(a),r*q);g.fs('#b06cf0',INK,5)
def bact_face(g,x,y,k,t):
    g.circ(x,y,62*k);g.fs('#c98bff',INK,10)
    for s in(-1,1):g.ell(x+s*22*k,y-8*k,14*k,17*k if t%2.3>.1 else 2);g.fs('#ffffff',INK,5);g.circ(x+s*22*k+3,y-6*k,6*k);g.fill(INK)
    g.c.new_sub_path();g.c.arc(x,y+14*k,17*k,.1*pi,.9*pi);g.stroke(INK,7)
def hopper(g,x,y,k,t,spores=0,fl=1,walk=1):
    """springtail: six legs, long antennae, forked tail; not any known character"""
    c=g.c;c.save();c.translate(x,y);c.scale(k*fl,k)
    for i in range(3):
        for s in(0,1):
            q=12*sin(t*16+i*2+s*pi)*walk;c.move_to(25+i*34,32);c.line_to(20+i*38+q+s*12,86);g.stroke(INK if s else '#5b6f9e',12)
    c.move_to(-120,18);c.curve_to(-165,50,-130,78,-80,70);g.stroke(INK,12)
    for i,(xx,r) in enumerate(((-105,42),(-55,54),(0,58),(55,52))):g.ell(xx,0,r,r*.86);g.fs('#8fb0f0' if i%2 else '#a9c4ff',INK,10)
    g.circ(118,-22,50);g.fs('#a9c4ff',INK,10)
    for s in(0,1):c.move_to(135,-62);c.curve_to(165,-115-15*s,205,-120+10*sin(t*9+s),235-25*s,-100-45*s+10*sin(t*9+s));g.stroke(INK,10)
    g.circ(134,-30,17);g.fs('#ffffff',INK,6);g.circ(140,-29,7);g.fill(INK);c.new_sub_path();c.arc(140,0,13,.05*pi,.8*pi);g.stroke(INK,6)
    for i in range(int(spores*9)):g.circ(-110+26*i,-44-9*sin(i*1.9),14);g.fs('#b06cf0',INK,5)
    c.restore()
def dome(g,x,y,w,h,top=0):
    c=g.c;c.move_to(x-w,y);c.curve_to(x-w*1.05,y-h*1.3,x+w*1.05,y-h*1.3,x+w,y);c.curve_to(x+w*.5,y+26,x-w*.5,y+26,x-w,y);c.close_path();g.fs(WA,INK,13)
def bub(g,x,y,r):g.circ(x,y,r);g.c.set_source_rgba(*hx('#ffffff',.55));g.c.fill_preserve();g.stroke('#ffffff',7);g.circ(x-r*.3,y-r*.3,r*.22);g.fill('#ffffff')
def drop(g,x,y,r,col=WA):
    g.c.save();g.c.translate(x,y);g.circ(0,0,r);g.fs(col,INK,max(5,r*.1));g.ell(-r*.35,-r*.35,r*.16,r*.24);g.fill('#ffffff',.9);g.c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        B=2.15
        if u<B:
            bg(g,'#4f9fb0','#bfe3b4');rain(g,t,40);soil(g,1180);sn=max(0,sin(t*7))
            for i in range(4):whiff(g,140+265*i,1170,210+70*sin(i*2)+20*sin(t*3+i),t,ph=i,a=ramp(u,-.2+.08*i,.25))
            nose(g,540,lerp(980,860,ramp(u,-.2,.35)),1.25,t,sn,1)
            if u<1.1:T(g,'बारिश की खुशबू?','#ffffff',pop(u,-.3,.2))
            else:T(g,'बारिश की है ही नहीं!',GO,pop(u,1.1,.2),200)
        else:
            q=u-B;bg(g,'#2f6fd0','#9fd8ff');c.rectangle(0,1230,W,700);g.fill('#1f4a94');c.rectangle(0,1224,W,12);g.fill(INK)
            gx=330;c.move_to(gx-165,760);c.line_to(gx-130,1225);c.line_to(gx+130,1225);c.line_to(gx+165,760);c.close_path();g.fs('#e9f8ff',INK,14)
            l=880+8*sin(t*5);c.move_to(gx-152,l);c.curve_to(gx-60,l-18*sin(t*5),gx+60,l+18*sin(t*5),gx+152,l);c.line_to(gx+124,1212);c.line_to(gx-124,1212);c.close_path();g.fill(WA)
            for i in range(3):yy=1180-(t*120+i*100)%280;g.circ(gx-60+55*i,yy,11);g.fill('#ffffff',.8)
            nose(g,lerp(1000,760,ramp(q,0,.35)),960,1.0,t,max(0,sin(t*9)))
            g.tag('गंध = 0',540,1300,66,bg='#ffffff',k=pop(q,.75,.25));T(g,'साफ़ पानी...','#ffffff',pop(q,0,.25))
    elif b==1:
        B=1.05
        if u<B:
            bg(g,'#f0a04b','#ffd98a');soil(g,900);k=ramp(u,.1,.6)
            for i in range(14):x=40+78*i;c.move_to(x,896);c.curve_to(x+4,860,x+14*sin(t*3+i),835,x+22*sin(t*3+i),815);g.stroke('#4f8f3a',13)
            x,y=lerp(200,540,k),lerp(700,1110,k);c.move_to(x+150,y+150);c.line_to(x+270,y+270);g.stroke(INK,58);c.move_to(x+155,y+155);c.line_to(x+268,y+268);g.stroke('#e0453a',36)
            g.circ(x,y,185);g.fs('#fff3d6',INK,18);c.save();g.circ(x,y,172);c.clip();c.rectangle(x-200,y-200,400,400);g.fill('#6b3a20')
            for i in range(5):hypha(g,x,y,i*TAU/5+.3,170,1,i+3,1,15,0)
            bact_face(g,x,y,.9,t);c.restore();T(g,'तो किसकी है?','#ffffff',pop(u,0,.2))
        else:
            q=u-B;bg(g,'#5b2f1c','#2e150c')
            for i in range(26):g.circ(1080*rnd(i,1),470+880*rnd(i,2),40+60*rnd(i,3));g.fill('#8a5230' if i%2 else '#a56a3f',.55)
            z=.82+.05*q;c.translate(540,920);c.scale(z,z);c.translate(-540,-920)
            for i in range(6):hypha(g,540,930,i*TAU/6+.25,400,ramp(q,0,1.0),i*3+2)
            bact_face(g,540,930,1.5*pop(q,0,.3),t)
            if q>1.05:
                for i in range(20):f=(t*.5+rnd(i,4))%1;a=TAU*rnd(i,5);dot(g,540+(110+370*f)*cos(a),930+(110+330*f)*sin(a)-60*f,17*min(1,(1-f)*4)*ramp(q,1.05,.3)+.1)
            c.identity_matrix()
            if q<1.35:T(g,'बैक्टीरिया की!','#e8c6ff',pop(q,0,.25),200)
            else:T(g,'जियोस्मिन',GO,pop(q,1.35,.25),210);g.tag('मिट्टी की महक वाला कण',540,1320,54,k=pop(q,1.5,.3))
    elif b==2:
        bg(g,'#7fc4c0','#e9e2b0');L=1060;soil(g,L);F=.75
        for i in range(8):dot(g,120+125*i,L+75+50*rnd(i,8),14)
        if u<F:y=lerp(600,L-150,(cl(u/F))**2);drop(g,540,y,165);[(c.move_to(540+s*120,y-230),c.line_to(540+s*120,y-330),g.stroke('#ffffff',14,.8)) for s in(-.7,0,.7)]
        else:
            q=u-F;e=1+.35*math.exp(-q*5)*cos(q*22);w,h=330*e,290/e;dome(g,540,L,w,h)
            for s in(-1,1):
                for j in range(3):
                    f=cl(q/.55);x=540+s*(330+(170+60*j)*f);yy=L-20-(260+50*j)*sin(pi*f)*.7
                    if f<1:drop(g,x,yy,18)
            n=7
            for i in range(n):
                x=540+(i-3)*78;r=(20+12*rnd(i,3))*pop(q,.35+.1*i,.3);bub(g,x,L-22-r+3*sin(t*7+i),max(.5,r))
            if q>1.0:
                for s in(-1,1):g.arrow(540+s*400,L-215,540+s*250,L-50,'#ff4f5e',17,ramp(q,1.0,.25))
            if q>1.1:g.tag('फँसी हुई हवा',540,1305,60,k=pop(q,1.1,.3))
        if u<F+.5:T(g,'सूखी मिट्टी, 1 बूंद','#ffffff',pop(u,0,.25))
        else:T(g,'बुलबुले फँसे!',GO,pop(u,F+.5,.25),200)
    elif b==3:
        B=2.35
        if u<B:
            bg(g,'#7fc4c0','#e9e2b0');L=1180;soil(g,L);dome(g,540,L,430,400)
            for i in range(15):
                f=(t*.95+rnd(i,2))%1;x=540+(rnd(i,1)-.5)*600;top=L-365*math.sqrt(max(.02,1-((x-540)/430)**2))*.93;y=lerp(L-20,top,f);r=16+20*f;bub(g,x,y,r);dot(g,x,y,8+3*f)
                z=(f+.55)%1
                if z<.55:
                    for s in(-1,0,1):xx=x+s*85*z/.55;yy=top-330*(z/.55)+190*(z/.55)**2;g.circ(xx,yy,13*(1-z));g.fs(WL,INK,5)
                    dot(g,x+20*s,top-300*(z/.55),13)
            T(g,'फूटे, सोडे की तरह!' if u>.9 else 'ऊपर आए...',GO if u>.9 else '#ffffff',pop(u,.9 if u>.9 else 0,.22),195)
        else:
            q=u-B;bg(g,'#5aa6a8','#f3d79a');rain(g,t,26,.6,1180);soil(g,1180)
            for i in range(7):
                x=75+155*i;f=(t*1.1+rnd(i,3))%1;dome(g,x,1180,46,34)
                for s in(-1,0,1):g.circ(x+s*50*f,1150-230*f+90*f*f,10*(1-f)+1);g.fs(WL,INK,4)
            for i in range(26):f=(t*.33+rnd(i,6))%1;dot(g,1080*rnd(i,7)+60*sin(t*1.5+i),1150-650*f,(13+6*rnd(i,8))*min(1,(1-f)*4)+.1)
            for i in range(3):whiff(g,230+310*i,1120,430*ramp(q,.1*i,.6)+1,t,ph=i*2)
            T(g,'खुशबू उड़ी!',GO,pop(q,0,.25),210)
            if q>.4:g.tag('MIT की रिसर्च का इशारा',540,1320,54,bg='#ffffff',k=pop(q,.4,.3))
    elif b==4:
        B=1.35
        if u<B:
            bg(g,'#ff8f6b','#ffd58a')
            for i in range(14):q=i*TAU/14+t*.35;g.poly([(540,900),(540+1300*cos(q),900+1300*sin(q)),(540+1300*cos(q+.2),900+1300*sin(q+.2))]);g.fill('#ffffff',.2)
            nose(g,540,960,1.55*(1+.04*sin(t*9)),t,max(0,sin(t*9)),1);c.save();c.translate(540,590);c.rotate(.05*sin(t*6));g.poly([(-120,20),(-150,-90),(-70,-35),(0,-125),(70,-35),(150,-90),(120,20)]);g.fs(GO,INK,13);c.restore()
            T(g,'तुम्हारी नाक!','#ffffff',pop(u,0,.25),195,y=320)
        else:
            q=u-B;bg(g,'#123f7a','#2f8fc0')
            for i in range(10):
                k=pop(q,.07*i,.25);x=300+480*(i%2);y=620+118*(i//2);c.save();c.translate(x,y);c.scale(k,k);g.rr(-215,-50,430,100,14);g.fs('#f4f0e2',INK,9);g.rr(-198,-36,396,72,6);g.fill('#3fb6ee')
                for j in range(3):c.move_to(-190,-16+17*j);c.line_to(190,-16+17*j);g.stroke('#ffffff',3,.7)
                g.ell(-90+30*sin(t*2+i),8,40,6);g.fill('#ffffff',.45);c.restore()
            s=ramp(q,1.15,.3)
            if s>0:
                sx,sy=lerp(1300,690,s),585;tl=-.5*ramp(q,1.6,.3);c.save();c.translate(sx,sy+10);c.rotate(tl);c.move_to(60,0);c.line_to(260,-25);g.stroke(INK,40);c.move_to(60,0);c.line_to(260,-25);g.stroke('#dfe5ee',20);g.ell(0,4,78,36);g.fs('#dfe5ee',INK,11);g.ell(0,-4,56,20);g.fs(GO,INK,5);c.restore()
                for i in range(6):
                    f=(q-1.7)*1.6-i*.16
                    if 0<f<1:dot(g,sx-65-10*i%3,sy+30+95*f,13)
            k=ramp(q,2.15,.35)
            if k>0:
                nose(g,540,lerp(1900,1180,k),.95,t,max(0,sin(t*10)),1);k>.9 and [whiff(g,540+x,1010,170,t,ph=x) for x in(-290,290)]
            if q<1.2:T(g,'10 ओलंपिक पूल','#ffffff',pop(q,0,.25))
            elif q<2.35:T(g,'बस 1 चम्मच',GO,pop(q,1.2,.22),200)
            else:T(g,'फिर भी पकड़ लिया!',GO,pop(q,2.35,.22),200)
    elif b==5:
        B=1.35;bg(g,'#3c5a2c','#a9b45a');soil(g,1120,0)
        for i in range(5):hypha(g,830,1120,-pi/2+(i-2)*.42,230+30*(i%2),1,i*5+1,1,15,1 if u<B+1.5 else 0)
        for i in range(8):f=(t*.5+rnd(i,2))%1;dot(g,830-560*f,930-90*sin(f*5+i)-60*rnd(i,3),15*min(1,(1-f)*5)+.1)
        if u<B:
            hopper(g,lerp(-200,330,ramp(u,0,1.3)),1030,1.15,t);T(g,'खुशबू = न्योता!','#ffffff',pop(u,0,.25),195);u>.55 and g.tag('स्प्रिंगटेल, 1-2 mm',330,1310,50,k=pop(u,.55,.3))
        elif u<B+1.35:
            q=u-B;hopper(g,lerp(330,640,ramp(q,0,.6)),1030,1.15,t,ramp(q,.5,.7));T(g,'बीज चिपक गए!','#e8c6ff',pop(q,0,.25),195);g.tag('स्पोर = बीज जैसे कण',540,1310,54,bg='#e8c6ff',k=pop(q,.3,.3))
        else:
            q=u-B-1.35;f=(q/.62)%1;n=int(q/.62);x0=640-230*n;x=x0-230*sm(f);y=1030-330*sin(pi*f);c.save();c.translate(x,y);c.rotate(-.5*sin(pi*2*f));hopper(g,0,0,1.15,t,1,-1,0);c.restore()
            for i in range(3):
                if q>.62*i+.3:
                    xx=560-215*i;k=ramp(q,.62*i+.3,.7)
                    for j in range(3):hypha(g,xx,1122,-pi/2+(j-1)*.6,120*k+1,k,i*9+j,1,11,1)
            T(g,'दूर तक डिलीवरी!',GO,pop(q,0,.25),200)
    elif b==6:
        # clay still: copper pot on fire, bamboo pipe, receiver in a water tank
        bg(g,'#3b1f4f','#d9693f');c.rectangle(0,1250,W,700);g.fill('#4a2416');c.rectangle(0,1244,W,12);g.fill(INK)
        B=2.05
        if u<B:
            g.rr(150,1120,330,130,14);g.fs('#8c4a32',INK,12);[g.flame(215+65*i,1250,105,t,i) for i in range(4)]
            c.move_to(130,900);c.curve_to(90,1165,540,1165,500,900);c.close_path();g.fs('#d9813f',INK,14);c.move_to(170,940);c.curve_to(165,1010,200,1060,225,1080);g.stroke('#ffc48a',18)
            g.rr(105,868,420,46,20);g.fs('#e99a58',INK,12)
            for i in range(5):
                f=cl((u-.1-.13*i)/.45)
                if f<1:x=200+55*i;y=lerp(560,870,f*f);c.save();c.translate(x,y);c.rotate(t*5+i);g.poly([(-45,-20),(25,-38),(48,14),(-20,34)]);g.fs('#c9633a',INK,9);c.restore()
            if u>.85:
                k=pop(u,.85,.25);c.move_to(150,868);c.curve_to(170,868-165*k,460,868-165*k,480,868);c.close_path();g.fs('#d9813f',INK,13)
                for ww,co in((56,INK),(34,'#b9c25a')):c.move_to(390,775);c.line_to(390+ (790-390)*ramp(u,1.0,.3),775+215*ramp(u,1.0,.3));g.stroke(co,ww)
                if u>1.3:
                    for i in range(6):f=(t*.9+i/6)%1;dot(g,lerp(390,790,f),lerp(775,990,f),12)
            g.rr(640,1060,330,190,16);g.fs('#7d8fa8',INK,12);c.rectangle(654,1092,302,146);g.fill('#4fb0e0');g.circ(805,1085,112);g.fs('#e99a58',INK,13);g.rr(772,950,66,50,10);g.fs('#e99a58',INK,11)
            T(g,'कन्नौज में...' if u<.95 else 'पकी मिट्टी से!','#ffffff' if u<.95 else GO,pop(u,0 if u<.95 else .95,.25),200)
        else:
            q=u-B;k=pop(q,0,.35);g.glow(540,930,480,GO,.5)
            for i in range(12):a=i*TAU/12+t*.6;c.move_to(540+330*cos(a),930+330*sin(a));c.line_to(540+410*cos(a),930+410*sin(a));g.stroke(GO,15,k)
            c.save();c.translate(540,960);c.scale(k,k);g.rr(-50,-300,100,110,26);g.fs('#8a4b2a',INK,12);g.rr(-62,-205,124,50,12);g.fs(GO,INK,12)
            c.move_to(-60,-155);c.curve_to(-250,-90,-220,220,-110,232);c.line_to(110,232);c.curve_to(220,220,250,-90,60,-155);c.close_path();g.fs('#fff0d2',INK,14)
            z=10*sin(t*5);c.move_to(-184,40+z);c.curve_to(-60,20-z,60,60+z,184,40-z);c.curve_to(190,140,160,215,100,218);c.line_to(-100,218);c.curve_to(-160,215,-190,140,-184,40+z);g.fill('#e89a3a');c.restore();g.tag('मिट्टी',540,960,70,bg='#c9633a',fg='#ffffff',k=pop(q,.15,.3))
            for x in(-330,330):whiff(g,540+x,1230,330,t,ph=x)
            T(g,'मिट्टी का इत्र!',GO,pop(q,0,.25),205)
    else:
        B=2.35
        bg(g,'#4f9fb0','#bfe3b4');e=ramp(u,B,.6)
        if u<B:rain(g,t,36)
        if e>0:
            g.glow(540,1180,900,'#fff2b0',.5*e)
            for i,co in enumerate(('#ff3b4e','#ff9a2e','#ffe14d','#4cc96b','#3aa0ff','#6a5cff','#a64dff')):c.new_sub_path();c.arc(540,1190,510-44*i,pi,pi+pi*cl(e*1.25-.04*i));g.stroke(co,45)
        soil(g,1180,0)
        for i in range(14):x=40+78*i;c.move_to(x,1176);c.curve_to(x+4,1140,x+14*sin(t*3+i),1115,x+22*sin(t*3+i),1095);g.stroke('#4f8f3a',13)
        g.seetu(540,1060,1.25,t,'ok',tk)
        if u<B:
            # umbrella
            c.move_to(752,1000);c.line_to(752,700);g.stroke(INK,16);c.move_to(480,715);c.curve_to(520,520,985,520,1025,715);
            for i in range(4):x1=1025-136*(i+1);c.curve_to(x1+100,680,x1+36,680,x1,715)
            c.close_path();g.fs('#ff5f7a',INK,13)
            for i in range(3):whiff(g,110+120*i,1150,260,t,ph=i)
            T(g,'पहली बारिश किसे पसंद?','#ffffff',pop(u,0,.25));g.tag('उसे भेजो',300,1305,62,bg='#ff5f7a',fg='#ffffff',k=pop(u,1.6,.3))
        else:T(g,'कल: इंद्रधनुष!',GO,pop(u,B,.25),205);g.tag('फॉलो करो',540,1310,64,bg='#ff5f7a',fg='#ffffff',k=pop(u,B+.7,.3))
if __name__=='__main__':run('khushboo',draw)
