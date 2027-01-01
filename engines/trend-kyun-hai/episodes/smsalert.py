from tk import *
YEL='#ffd23f';GRN='#22c983';RED='#ff4157';SKY='#8fe6ff'
def at(g,x,y,k,f,rot=0):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()
def envl(g,x,y,k,col='#ffffff',flap='#dfe9ff',mark=None,rot=0):
    def f():
        g.rr(-150,-95,300,200,18);g.fs(col,INK,11);g.poly([(-146,-88),(0,40),(146,-88)]);g.fs(flap,INK,10)
        if mark:g.circ(0,8,52);g.fs(YEL,INK,8);g.text(mark,0,14,64,INK)
    at(g,x,y,k,f,rot)
def bell(g,x,y,k,t,on=1,shake=1):
    def f():
        c=g.c;col=YEL if on else '#9a9ab0'
        g.circ(0,92,24);g.fs('#c77d12' if on else '#6f6f86',INK,8)
        c.move_to(-110,72);c.curve_to(-70,40,-80,-10,-72,-40);c.curve_to(-60,-120,60,-120,72,-40);c.curve_to(80,-10,70,40,110,72);c.close_path();g.fs(col,INK,11)
        g.circ(0,-108,17);g.fs(col,INK,8)
        if not on:c.move_to(-120,-120);c.line_to(120,110);g.stroke(INK,34);c.move_to(-120,-120);c.line_to(120,110);g.stroke(RED,18)
        elif shake:
            for s in(-1,1):
                for i in range(2):c.new_path();c.arc(0,-20,135+34*i,(0 if s>0 else pi)-.35,(0 if s>0 else pi)+.35);g.stroke('#ffffff',11)
    at(g,x,y,k,f,(.16*sin(t*26) if on and shake else 0))
def bank(g,x,y,k,col='#f4ead2',roof='#3f6fe0',s='बैंक'):
    def f():
        g.c.rectangle(-150,-60,300,190);g.fs(col,INK,11)
        for i in range(4):g.rr(-128+i*72,-50,40,170,8);g.fs('#ffffff',INK,7)
        g.rr(-172,122,344,38,8);g.fs('#cfc5ab',INK,9);g.poly([(-185,-60),(0,-175),(185,-60)]);g.fs(roof,INK,11);g.text(s,0,-90,54,'#ffffff')
    at(g,x,y,k,f)
def coin(g,x,y,r,s='₹'):
    g.circ(x,y,r);g.fs('#ffc830',INK,8);g.circ(x,y,r*.74);g.stroke('#c98a10',5);g.text(s,x,y+r*.06,int(r*1.05),INK)
def cal(g,x,y,k,top,num,rot=0,col=RED):
    def f():
        g.rr(-218,-210,460,480,36);g.fill(INK,.25);g.rr(-230,-225,460,480,36);g.fs('#ffffff',INK,13);g.rr(-230,-225,460,130,36);g.fs(col,INK,11)
        for s in(-1,1):g.rr(s*120-14,-262,28,80,14);g.fs('#d8dbe8',INK,8)
        g.text(top,0,-150,86,'#ffffff');g.text(num,0,95,270,INK)
    at(g,x,y,k,f,rot)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t);d=v.T[b][1]-v.T[b][0]
    if b==0:
        T=.72*d;bg(g,t,'#1b1464','#c2185b',mode=2);phone(g,540,960,560,760,'#eef3ff')
        g.rr(312,660,456,170,26);g.fs('#ffd9de',INK,8);g.text('₹100 कटे',540,752,100,'#c4122c')
        for i in range(5):
            z=(t*.55+i/5)%1;coin(g,780+230*z,700-330*z*(1-z)*2+430*z*z,46*(1-.3*z))
        c.save();c.set_dash([26,20],-t*40);g.rr(312,880,456,300,26);g.stroke('#6a6f93',9);c.restore()
        if u<T:g.text('SMS?',540,1035,140+0,'#6a6f93',k=1+.05*sin(t*8))
        else:g.text('?',540,1040,260,RED,INK,12,k=pop(u,T,.3))
        trendu(g,165,1180,.72,t,'shock',talk=tk)
        head(g,'मैसेज नहीं आया!' if u<T else 'ठगी हुई?',u,-.6 if u<T else T,'#ffffff' if u<T else YEL,size=150 if u<T else 185)
    elif b==1:
        T=.3*d;bg(g,t,'#00695c','#a5f06b',mode=0);z=ramp(u,T,.5)
        cal(g,540,930,1.28,'जनवरी','1',.03*sin(t*2))
        if z<1:at(g,540-1150*z,930+60*z,1,lambda:cal(g,0,0,1.28,'दिसंबर','31',0,'#5b6ee1'),-.7*z)
        g.tag('RBI का नया नियम',540,1290,74,k=pop(u,.5*d));head(g,'घबराओ मत' if u<.45*d else 'नियम बदला!',u,-.1 if u<.45*d else .45*d,'#ffffff' if u<.45*d else YEL,size=165)
    elif b==2:
        T=.5*d;bg(g,t,'#0b2f6b','#4fc3ff',mode=1)
        # a measuring pole with the 500 line
        g.rr(120,560,90,760,30);g.fs('#ffffff',INK,11);z=ramp(u,.12*d,.3*d);h=620*z
        g.rr(138,1302-h,54,h,18);g.fill(GRN if z>.55 else YEL)
        c.move_to(90,1000);c.line_to(990,1000);c.save();c.set_dash([34,24]);g.stroke('#ffffff',12);c.restore();g.tag('₹500',880,1000,76,bg='#ffffff')
        y=lerp(1240,760,z);g.rr(270,y-85,370,170,30);g.fs('#a9e5b8',INK,11);g.text('₹800',455,y+8,118,'#0e5a33')
        if u>T:
            envl(g,lerp(620,845,ramp(u,T,.4)),760,1.05*pop(u,T,.35),mark='!',rot=.05*sin(t*6));tick(g,930,620,52,pop(u,T+.35))
        g.tag('तुरंत SMS ज़रूरी',560,1215,72,bg=YEL,k=pop(u,.68*d)) if u>.68*d else None
        head(g,'₹500 से ऊपर',u,-.1,size=170)
    elif b==3:
        T=.52*d;bg(g,t,'#4a148c','#ff8a65',mode=2);bank(g,540,790,1.55)
        z=ramp(u,T,.25);z=z if u<T+.6 else .5+.5*cos((u-T-.6)*6)
        g.rr(300,1120,480,190,95);g.fs(GRN if z<.5 else '#9a9ab0',INK,13);g.circ(lerp(685,395,z),1215,78);g.fs('#ffffff',INK,11)
        g.text('SMS',450 if z<.5 else 620,1224,92,'#ffffff') if z<.2 or z>.8 else None
        head(g,'₹500 या कम?' if u<T else 'बैंक की मर्ज़ी!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=160)
    elif b==4:
        bg(g,t,'#263238','#ffb74d',mode=0)
        P=((280,830,'#3f6fe0',.3),(800,830,'#c2185b',.42),(280,1210,'#00897b',.68),(800,1210,'#7c4dff',9))
        for i,(x,y,co,q) in enumerate(P):
            bank(g,x,y,.82*pop(u,.06*i,.3),roof=co);bell(g,x+135,y-150,.62,t+i,u<q*d)
        head(g,'कुछ ने बंद किया' if u<.58*d else 'कुछ इसी महीने',u,-.1 if u<.58*d else .58*d,'#ffffff' if u<.58*d else YEL,size=150)
    elif b==5:
        A,Z=.3*d,.56*d;bg(g,t,'#5d0c1e','#ff7043',mode=1);n=int(cl((u-A)/((Z-A)/5)+1,0,5)) if u>A else 0
        def purse():
            c.move_to(-250,-80);c.curve_to(-300,200,300,200,250,-80);c.close_path();g.fs('#8d4a22',INK,13);g.rr(-262,-120,524,80,30);g.fs('#b8662f',INK,12);g.circ(0,-20,30);g.fs(YEL,INK,8)
            g.ell(0,122,54,22);g.fill(INK)
        at(g,540,690,1.05+.02*sin(t*9),purse)
        for i in range(5):
            s=(u-A)/((Z-A)/5)-i
            if s>0:
                x=180+i*180;z=sm(s/1.1);coin(g,lerp(540,x,z),lerp(820,1010,z)+0,74,'400')
        if u>Z+.1*d*.3:g.tag('₹2,000 गए',540,1160,80,bg='#ffffff',fg='#c4122c',k=pop(u,Z+.05*d))
        g.tag('SMS: 0?',540,1300,74,bg=YEL,k=pop(u,.76*d))
        head(g,'असली ख़तरा' if u<A else '₹400 × %d'%max(n,1),u,-.1 if u<A else A,'#ffffff' if u<A else YEL,size=170)
    elif b==6:
        T=.56*d;bg(g,t,'#01579b','#80deea',mode=2)
        if u<T:
            bank(g,790,1010,1.25);z=ramp(u,.3*d,.22*d);envl(g,lerp(250,690,z),lerp(900,900,z)-190*sin(pi*z),lerp(1.35,.55,z),mark='@',rot=.2*sin(pi*z));trendu(g,230,1190,.78,t,talk=tk)
        else:
            for i,(s,m) in enumerate((('₹20','₹20'),('₹150','₹150'),('₹900','₹900'))):
                y=680+i*250;k=pop(u,T+.13*i,.35)
                def row(s=s):
                    g.rr(-420,-98,840,196,34);g.fs('#ffffff',INK,11);g.text(s,-240,10,118,INK);g.arrow(-90,0,40,0,'#7a86b8',16);envl(g,170,0,.66,mark='@');tick(g,345,0,42)
                at(g,540,y,k,row)
        head(g,'ईमेल जुड़वाओ' if u<T else 'हर रकम पर!',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=165)
    elif b==7:
        T=.55*d;bg(g,t,'#33691e','#fff176',mode=0);phone(g,540,930,620,800,'#f3f8ff')
        if u<T:
            bell(g,540,790,1.5,t);z=ramp(u,.28*d,.2);g.rr(400,1060,280,130,65);g.fs(GRN if z>.5 else '#b9b9c4',INK,11);g.circ(lerp(465,615,z),1125,50);g.fs('#ffffff',INK,9)
        else:
            g.text('इस हफ़्ते',540,650,72,INK)
            for i,(s,q) in enumerate((('चाय',20),('रिचार्ज',299),('???',400),('किराना',450))):
                y=755+i*130;bad=i==2 and u>.78*d;g.rr(268,y-52,544,108,20);g.fs('#ffc9cf' if bad else '#ffffff',RED if bad else INK,8);g.text(s,400,y+6,64,INK);g.text('₹%d'%q,690,y+6,68,'#c4122c')
            z=ramp(u,T+.1*d,.24*d);trendu(g,955,lerp(760,1060,z),.58,t,'shock' if u>.78*d else 'ok',talk=tk)
        head(g,'अलर्ट चालू रखो' if u<T else 'हर हफ़्ते हिसाब',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=145)
    elif b==8:
        T=.56*d;bg(g,t,'#0d1b4c','#ef5350',mode=2)
        if u<T:
            g.rr(170,620,520,190,30);g.fs('#ffc9cf',RED,12);g.text('₹400 ???',430,722,118,'#c4122c');bank(g,690,1060,1.45);g.arrow(300,850,430,960+8*sin(t*8),'#ffffff',24)
        else:
            def hs():
                c.move_to(-210,-60);c.curve_to(-130,-170,130,-170,210,-60);g.stroke(INK,104);c.move_to(-210,-60);c.curve_to(-130,-170,130,-170,210,-60);g.stroke(GRN,78)
                for s in(-1,1):g.rr(s*205-75,-75,150,120,34);g.fs(GRN,INK,13)
            at(g,540,770,1.35,hs,.07*sin(t*24));g.text('1930',540,1060,330,'#ffffff',INK,20,k=pop(u,T,.35))
            g.tag('साइबर ठगी हेल्पलाइन',540,1275,68,k=pop(u,T+.3))
        head(g,'उसी दिन बताओ' if u<T else 'कॉल करो',u,-.1 if u<T else T,'#ffffff' if u<T else YEL,size=160)
    else:
        T=.55*d;bg(g,t,'#6a1b9a','#26c6da',mode=1);trendu(g,540,700,1.0,t,talk=tk)
        for x,on,s,q,co in((285,1,'हर मैसेज',.2,'#ffffff'),(795,0,'कम शोर',.66,'#ffffff')):
            k=pop(u,q*d)
            def card(on=on,s=s):
                g.rr(-215,-190,430,420,44);g.fs('#ff6f91' if on else '#3949ab',INK,13);bell(g,0,-40,1.05,t,on);g.text(s,0,168,82,'#ffffff')
            at(g,x,1090,k,card)
        head(g,'तुम्हें क्या चाहिए?',u,-.1,size=145)
if __name__=='__main__':run('smsalert',draw)
