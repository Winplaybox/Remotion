from tk import *
def bot(g,x,y,k,t,col,arms=0,talk=0,look=0):
    c=g.c;c.save();c.translate(x,y+8*sin(t*3));c.scale(k,k)
    for s in(-1,1):
        a=30*sin(t*7+s) if arms else 0;c.move_to(s*110,60);c.curve_to(s*190,60,s*200,10-a,s*(215),-40-a);g.stroke(INK,20);g.circ(s*217,-46-a,28);g.fs('#ffffff',INK,8)
    g.rr(-115,20,230,170,50);g.fs(col,INK,10);c.move_to(0,-150);c.line_to(0,-195);g.stroke(INK,12);g.circ(0,-205,20);g.fs('#ffe14d',INK,8)
    g.rr(-150,-150,300,200,70);g.fs(col,INK,10);g.rr(-118,-118,236,136,46);g.fill(INK)
    for s in(-1,1):g.ell(s*52+look*14,-58,20,26*(.12 if t%2.7<.1 else 1));g.fill('#7dfbff')
    o=10+26*talk;g.rr(-26,-16-o/2+4,52,o,8);g.fill('#7dfbff');c.restore()
def bubble(g,x,y,w,h,s,k,col='#ffffff',size=62,tail=-1):
    if k<=.01:return
    c=g.c;c.save();c.translate(x,y);c.scale(k,k);c.move_to(tail*w*.3,h/2-14);c.line_to(tail*w*.42,h/2+58);c.line_to(tail*w*.12,h/2-14);g.fs(col,INK,9);g.rr(-w/2,-h/2,w,h,46);g.fs(col,INK,9);g.rr(tail*w*.3-60 if tail<0 else w*.1,h/2-26,w*.2,20,4);g.fill(col);g.text(s,0,8,size,INK,maxw=w-50);c.restore()
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,t,'#00143d','#0a7cff',mode=2);head(g,'सिर्फ़ जवाब नहीं' if u<3 else 'सीधा काम!',u,0 if u<3 else 3,'#ffffff' if u<3 else '#7dfbff',size=140)
        bot(g,540,900,1.5,t,'#ff8a3d',1 if u>2.8 else 0,tk)
        if u>2.9:
            for i,(s,co) in enumerate((('ईमेल','#ffd23f'),('टिकट','#8ff0a4'),('फ़ॉर्म','#ff9ecb'),('शॉपिंग','#b7a5ff'))):
                a=t*1.4+i*TAU/4;g.tag(s,540+390*cos(a),900+330*sin(a),58,bg=co,k=pop(u,2.9+.12*i))
    elif b==1:
        bg(g,t,'#3a0a6b','#c04bff');g.text('MUSE',540,400,250,'#ffffff',INK,20,k=pop(u,.35));g.tag('AI एजेंट, Meta का',540,590,66,k=pop(u,1.4))
        n=int(46*ramp(u,2.2,2))+1;p=[(130+i*18,1230-440*(i/46)**3-24*abs(sin(i*.6))) for i in range(n)]
        if n>1:g.poly(p,False);g.stroke('#ffe14d',24)
        g.circ(*p[-1],28);g.fs('#ffffff');bot(g,300,900,.95,t,'#ff8a3d',1,tk)
        g.tag('भारत: दिसंबर 2026',660,1310,56,bg='#ffffff',k=pop(u,2.7))
    elif b==2:
        bg(g,t,'#33415c','#8fa6c9',mode=1);head(g,'चैटबॉट',u,.3,size=160);bot(g,255,1190,.95,t,'#a9b7c9',0,tk)
        bubble(g,720,640,560,150,'टिकट चाहिए',pop(u,1),'#c9f7d5',tail=1)
        k=pop(u,2.6);bubble(g,680,850,680,180,'ऐसे बुक करो: 1, 2, 3...',k,size=64)
        if u>3.6:g.tag('करना तुम्हें है',760,1180,66,bg='#ffd3d3',k=pop(u,3.6))
    elif b==3:
        bg(g,t,'#003b2e','#00c08b',mode=1);head(g,'एजेंट',u,.1,'#7dfbff',size=170);bot(g,250,1130,.9,t,'#ff8a3d',1,tk)
        for i,s in enumerate(('प्लान बनाया','वेबसाइट खोली','फ़ॉर्म भरा')):
            k=pop(u,.6+1.1*i);y=600+i*165;c.save();c.translate(630,y);c.scale(k,k);g.rr(-330,-66,660,132,36);g.fs('#ffffff',INK,9);g.text(s,40,8,74,INK);c.restore();tick(g,360,y,36,pop(u,1.1+1.1*i))
    elif b==4:
        bg(g,t,'#7a1030' if u<3.1 else '#0b4f3a','#ff7a5a' if u<3.1 else '#41d694')
        if u<3.1:
            head(g,'बिना पूछे खर्च?',u,.2,'#ffe14d',size=132);bot(g,540,990,1.35,t,'#ff8a3d',1,0,1)
            for i in range(7):p=(u*.7+i/7)%1;x=540+(330 if i%2 else -330)*(.7+.4*rnd(i));y=1150-560*p;g.circ(x,y,46);g.fs('#ffd23f',INK,8,);g.text('₹',x,y+6,60,INK,a=1)
        else:
            head(g,'पहले पूछता है',u,3.1,'#ffffff',size=140);phone(g,540,900,660,760,'#ffffff');g.text('खरीद लूँ?',540,760,110,INK,k=pop(u,3.3));g.rr(280,900,240,130,40);g.fs('#e6e6ee',INK,8);g.text('नहीं',400,972,72,INK)
            s=1+.06*sin(t*9);c.save();c.translate(680,965);c.scale(s,s);g.rr(-120,-65,240,130,40);g.fs('#17b26a',INK,8);g.text('हाँ',0,7,76,'#ffffff');c.restore();g.tag('Meta के अनुसार',540,1190,46,bg='#ffffff')
    elif b==5:
        bg(g,t,'#0d1b4c','#4d7bff');head(g,'कहाँ मिलेगा?',u,.05,size=140)
        for i,(s,ok,co) in enumerate((('WhatsApp',1,'#c9f7d5'),('iPhone',1,'#ffffff'),('Android ऐप',0,'#e2e2ea'))):
            k=pop(u,[.9,1.7,3.3][i]);y=670+i*220;c.save();c.translate(540,y);c.scale(k,k);g.rr(-420,-88,840,176,44);g.fs(co,INK,10);g.text(s,-70,8,92,INK);c.restore()
            if ok:tick(g,850,y,46,k)
            else:g.tag('बाद में',820,y+6,50,k=k,rot=.05)
    elif b==6:
        bg(g,t,'#6b3a00','#ffb52e',mode=2);head(g,'कितने पैसे?',u,.05,size=150)
        for i,(a_,b_,co) in enumerate((('आम इस्तेमाल','मुफ़्त','#8ff0a4'),('ज़्यादा इस्तेमाल','पेड प्लान','#ffd3d3'))):
            k=pop(u,.3+1.3*i);x=300+i*480;c.save();c.translate(x,840);c.scale(k,k);g.rr(-215,-220,430,440,50);g.fs(co,INK,10);g.text(a_,0,-120,60,INK,maxw=380);g.text(b_,0,60,104,INK,maxw=400);c.restore()
        if u>3.6:g.circ(540,1210,125*pop(u,3.6));g.fs('#ff2d3d',INK,10);g.text('18+',540,1218,120,'#ffffff',k=pop(u,3.6))
    elif b==7:
        bg(g,t,'#1b1035','#6a3fd1');head(g,'जितनी चाबी, उतने कमरे' if u<4.4 else 'पहले सोच लो',u,1.2 if u<4.4 else 4.4,'#ffe14d',size=104 if u<4.4 else 150)
        for i,s in enumerate(('Gmail','कैलेंडर','फ़ोटो')):
            x=220+i*320;k=ramp(u,1.7+.75*i,.5);g.rr(x-125,640,250,440,20);g.fs('#ffd98a' if k>.05 else '#2c2050',INK,10)
            if k>.05:g.text(s,x+18,860,60,INK,a=k)
            w=250*(1-.82*k);g.poly([(x-125,640),(x-125+w,640+40*k),(x-125+w,1080+40*k),(x-125,1080)]);g.fs('#a35a2a',INK,10)
            if k<.5:g.circ(x-125+w-38,865,15);g.fs('#ffd23f',INK,5)
        bot(g,540,1240,.62,t,'#ff8a3d',1,tk)
    elif b==8:
        bg(g,t,'#083a4f','#35c4d9',mode=1);head(g,'सेटिंग्स में जाओ',u,.1,size=126);phone(g,540,890,680,720,'#ffffff');g.text('मेरी बातचीत से AI की ट्रेनिंग',540,790,66,INK,maxw=560)
        k=ramp(u,2.4,.4);g.rr(410,960,260,130,65);g.fs('#17b26a' if k<.5 else '#b9bcc9',INK,10);g.circ(lerp(605,475,k),1025,50);g.fs('#ffffff',INK,8);g.tag('बंद' if k>.5 else 'चालू',540,1165,60,k=1);trendu(g,900,1240,.62,t,talk=tk)
    else:
        bg(g,t,'#ff3d7f','#ffb03d',mode=2);head(g,'पहला काम कौन सा?',u,.1,'#ffffff',size=112);trendu(g,300,960,1.25,t,talk=tk);bot(g,780,970,1.1,t,'#4d7bff',1);bubble(g,540,620,520,140,'कमेंट करो!',pop(u,1.2),'#ffe14d',72,1)
if __name__=='__main__':run('muse',draw)
