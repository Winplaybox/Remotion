from tk import *
A,B='#5b2bd6','#ff5c8a'
def page(g,x,y,w,title='आवेदन करें'):
    g.rr(x-w/2,y,w,90,16);g.fill('#ff8a3d');g.text(title,x,y+50,50,'#ffffff')
    for i in range(3):g.rr(x-w/2,y+125+i*92,w,66,14);g.fs('#ffffff','#b9b4cf',5)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,t,A,B);q=u>2.5;s=9*sin(t*50)*(1-ramp(u,2.5,.5)) if q else 0;c.translate(s,0)
        phone(g,540,940,620,860,'#fff6ea');page(g,540,770,480);bar(g,540,660,540,[('cmkamal',INK),('yojna.com','#ff2d3d' if q else INK)],46,'#ff2d3d' if q else INK)
        c.identity_matrix()
        if q:cross(g,540,1050,130,pop(u,2.5));head(g,'ये नकली है!',u,2.5,'#ffe14d',size=150)
        else:head(g,'असली या नकली?',u,0,size=132)
    elif b==1:
        bg(g,t,'#141a4a','#3b57e0');k=ramp(u,.2,2.2);n=int(60*k)+1;pts=[(120+i*14,1240-620*(i/60)**2.6-30*sin(i*.7)*(i/60)) for i in range(n)]
        for i in range(5):c.move_to(110,1250-i*150);c.line_to(980,1250-i*150);g.stroke('#ffffff',4,.18)
        if n>1:g.poly(pts,False);g.stroke('#2be0a0',24)
        g.circ(*pts[-1],28);g.fs('#ffffff')
        head(g,'5 लाख+ सर्च',u,.8,'#2be0a0',size=140)
        if u>3.1:
            for i in range(3):
                k=pop(u,3.1+.22*i);x=240+i*200;y=1090+10*sin(t*5+i);c.save();c.translate(x,y);c.scale(k,k)
                c.move_to(-80,150);c.curve_to(-90,30,90,30,80,150);c.close_path();g.fs('#1c1c26');g.circ(0,-20,66);g.fs('#e9b98d');g.rr(-68,-44,136,42,16);g.fs('#1c1c26')
                for s in(-1,1):g.circ(s*26,-23,11);g.fill('#ffffff')
                c.restore()
            g.tag('ठग',440,900,80,bg='#ff2d3d',fg='#ffffff',k=pop(u,3.4),rot=-.06)
    elif b==2:
        bg(g,t,'#0f8f73','#8fe07a',mode=1);head(g,'₹20,000 तक',u,3.9,'#ffe14d',size=150)
        for i,s in enumerate(('#ff7a2f','#c22a8f','#2f6bff')):woman(g,240+i*300,770,1.35*pop(u,.7+.2*i),t,s,i)
        note(g,300,1230,pop(u,2.8),rot=-.06);note(g,780,1230,pop(u,3.5),rot=.06)
        if u>3.5:g.text('+',540,1225,130,'#ffffff',INK,12)
        if u<3.9:head(g,'योजना क्या है?',u,.05,size=130)
    elif b==3:
        bg(g,t,'#0b4f8a','#59c3ff');head(g,'22 दिसंबर से',u,.2,'#ffe14d',size=140)
        c.move_to(540,720);c.line_to(960,890);c.line_to(120,890);c.close_path();g.fs('#fff2d6',INK,10)
        for i in range(4):g.rr(200+i*190,900,90,280,12);g.fs('#ffffff',INK,9)
        g.rr(120,1180,840,70,12);g.fs('#fff2d6',INK,10)
        for i in range(4):
            p=((u-.5)*.55+i*.25)%1
            if u>.5:note(g,540+330*(1-p)*(1 if i%2 else -1),620+430*p-190*sin(pi*p),.62*(1-.55*p),rot=.2*sin(t*3+i))
        g.text('बैंक',540,835,84,INK)
        if u>2.4:g.tag('सीधे खाते में',540,1310,62,k=pop(u,2.4))
    elif b==4:
        bg(g,t,'#0a7a4b','#5be39a',mode=2);head(g,'आख़िर में देखो',u,.2,size=140)
        k=ramp(u,2.1,.7);bar(g,540,800,960,[('cmkamal.',INK),('up.gov.in','#0c9b57')],78,'#0c9b57')
        if k>0:
            w=370*k;g.rr(545,870,w,16,8);g.fs('#ffe14d',INK,5);g.text('.gov.in',540,1090,230*1,'#ffe14d',INK,18,k=pop(u,2.5));tick(g,900,680,62,pop(u,3.1))
        else:trendu(g,540+300*sin(t*2),1080,1.05,t,talk=tk)
    elif b==5:
        bg(g,t,'#8a1240','#ff6a5a')
        for i,s in enumerate(('kamal-****.com','kamal-****.in','kamal-****.xyz')):
            k=pop(u,.25+.4*i);y=690+i*200;c.save();c.translate(480,y);c.scale(k,k);c.translate(-480,-y);bar(g,480,y,740,[(s,INK)],62,'#ff2d3d');c.restore();cross(g,935,y,46,pop(u,1.6+.2*i))
        head(g,'नाम कोई भी खरीद ले',u,2.6,'#ffe14d',size=104);g.text('(उदाहरण)',540,1255,50,'#ffffff',INK,6)
    elif b==6:
        bg(g,t,'#2a1c78','#7a6bff',mode=1);phone(g,540,900,640,900,'#f3fff8');bar(g,540,590,560,[('cmkamal.',INK),('up.gov.in','#0c9b57')],46,'#0c9b57')
        hi=u>2.3;g.rr(290,700,500,130,30);g.fs('#0c9b57' if hi else '#cfe8da',INK,8);g.text('Application Status',540,772,54,'#ffffff' if hi else INK)
        if u>3.6:
            g.rr(290,900,500,120,20);g.fs('#ffffff',INK,8);g.text('आवेदन नंबर',540,868,42,INK);s='12345678'[:int((u-3.8)/.11)] if u>3.8 else ''
            g.text(s or ' ',540,968,70,INK);tick(g,540,1160,70,pop(u,5))
        else:
            X=lerp(760,640,ramp(u,1.4,.9));Y=lerp(1230,860,ramp(u,1.4,.9));c.save();c.translate(X,Y);c.scale(1.5,1.5);c.move_to(0,0);c.line_to(0,90);c.line_to(22,70);c.line_to(40,108);c.line_to(58,100);c.line_to(42,62);c.line_to(70,60);c.close_path();g.fs('#ffffff',INK,7);c.restore()
        head(g,'स्टेटस ऐसे देखो',u,.1,'#ffe14d',size=118,y=355)
    elif b==7:
        bg(g,t,'#a30f2d','#ff4d4d',mode=2);head(g,'यहीं रुक जाओ!',u,3.7,'#ffe14d',size=138)
        if u<3.7:head(g,'ये माँगे तो...',u,0,size=138)
        for i,(s,e) in enumerate((('फ़ीस','₹'),('फ़ोन पर OTP','***'),('ऐप फ़ाइल','.apk'))):
            k=pop(u,[.4,1.3,2.5][i]);y=660+i*220;c.save();c.translate(540,y);c.scale(k,k);g.rr(-430,-88,860,176,40);g.fs('#ffffff',INK,10);g.rr(-405,-63,230,126,26);g.fill('#ffd3d3');g.text(e,-290,6,80,'#a30f2d');g.text(s,70,6,82,INK);c.restore();cross(g,900,y,40,pop(u,[.7,1.7,2.9][i]))
    elif b==8:
        bg(g,t,'#0d2f6b','#2fa0ff');r=8*sin(t*45)*(1 if (t*1.4)%1<.5 else 0)
        for i in range(3):p=(t*.8+i/3)%1;g.circ(540,900,200+360*p);g.stroke('#ffffff',12,.5*(1-p))
        g.circ(540+r,900,215);g.fs('#17b26a',INK,12);c.save();c.translate(540+r,900);c.rotate(-.75);g.rr(-125,-40,250,64,32);g.fill('#ffffff');g.rr(-140,-20,84,96,24);g.fill('#ffffff');g.rr(56,-20,84,96,24);g.fill('#ffffff');c.restore()
        g.text('1930',540,390,280,'#ffe14d',INK,20,k=pop(u,1));g.tag('साइबर हेल्पलाइन',540,1230,66,k=pop(u,.5))
    else:
        bg(g,t,A,B,mode=2);head(g,'उसे भेजो',u,.1,'#ffe14d',size=170);trendu(g,330,930,1.35,t,talk=tk);woman(g,790,860,1.7*pop(u,.3),t)
        p=(t*.9)%1;g.arrow(520,770-20*sin(pi*p),640,770-20*sin(pi*p),'#ffffff',18);g.tag('ये सरकारी चैनल नहीं है',540,1290,46,bg='#ffffff')
if __name__=='__main__':run('kamal',draw)
