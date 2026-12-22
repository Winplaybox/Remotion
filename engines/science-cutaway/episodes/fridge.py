from kit import *
INK='#10203a'
def bg(g,a='#ffd9a8',b='#e88f5a'):g.c.rectangle(0,0,W,H);g.grad(a,b);g.c.fill()
def floor(g,y=1330,col='#8a5a3a'):g.c.rectangle(0,y,W,H);g.fill(col);g.c.rectangle(0,y,W,14);g.fill('#5d3a22')
def fridge(g,x,y,w,h,t,op=0,face=0,inside=1):
    c=g.c;g.rr(x-w/2,y-h,w,h,34);g.fs('#5fb6d9' if not op else '#eaf6ff',INK,13)
    if op:
        for i in range(3):c.move_to(x-w/2+14,y-h*.24*(i+1));c.line_to(x+w/2-14,y-h*.24*(i+1));g.stroke('#9cc3da',10)
        for i,(px,py,co) in enumerate(((-.25,.02,'#e8483f'),(.05,.02,'#ff9a2e'),(.28,.02,'#6fbf4a'),(-.2,.26,'#ffd23f'),(.2,.26,'#ffffff'),(0,.5,'#c98a5a'))):
            q=w*.11;g.rr(x+px*w-q,y-py*h-12-q*2.1,q*2,q*2,18);g.fs(co,INK,7)
        for d in(1,):c.move_to(x+w/2,y-h+16);c.line_to(x+w/2+w*.52,y-h+90);c.line_to(x+w/2+w*.52,y+50);c.line_to(x+w/2,y-14);c.close_path();g.fs('#5fb6d9',INK,13)
    else:
        c.move_to(x-w/2,y-h*.68);c.line_to(x+w/2,y-h*.68);g.stroke(INK,11);g.rr(x-w/2+26,y-h*.62,18,120,9);g.fill(INK);g.rr(x-w/2+26,y-h*.86,18,80,9);g.fill(INK)
    if face:
        for d in(-1,1):
            g.ell(x+d*w*.17+10,y-h*.46,34,42);g.fs('#ffffff',INK,8);g.circ(x+d*w*.17+10+8*sin(t*1.6),y-h*.455,17);g.fill(INK)
        if face==2:g.rr(x-w*.38,y-h*.46-44,w*.78,40,10);g.fill(INK)
        c.move_to(x-36,y-h*.33);c.curve_to(x-10,y-h*.33+30,x+30,y-h*.33+30,x+54,y-h*.33);g.stroke(INK,11)
def heat(g,x,y,r,t,i=0,face=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(.15*sin(t*5+i));c.move_to(0,-r*1.5);c.curve_to(r*.3,-r*.8,r,-r*.5,r,r*.2);c.curve_to(r,r*1.1,-r,r*1.1,-r,r*.2);c.curve_to(-r,-r*.5,-r*.5,-r*.7,0,-r*1.5);c.close_path();g.fs('#ff6a2b','#8c1d12',max(4,r*.1))
    if face:
        for d in(-1,1):g.circ(d*r*.34,r*.05,r*.13);g.fill('#3a0d06')
        g.ell(0,r*.45,r*.16,r*.12);g.fill('#3a0d06')
    c.restore()
def coil(g,x,y0,y1,w,col,n=5,wd=34):
    c=g.c;c.move_to(x-w/2,y0)
    for i in range(n):
        y=lerp(y0,y1,i/n);yn=lerp(y0,y1,(i+1)/n);sd=1 if i%2==0 else -1;c.line_to(x+sd*w/2,y);c.line_to(x+sd*w/2,yn)
    for co,q in((INK,wd+14),(col,wd)):g.c.set_line_join(1);g.c.set_line_cap(1);g.c.set_line_width(q);g.c.set_source_rgba(*hx(co));(g.c.stroke_preserve if co==INK else g.c.stroke)()
def coilpt(x,y0,y1,w,p,n=5):
    seg=[(x-w/2,y0)]
    for i in range(n):y=lerp(y0,y1,i/n);yn=lerp(y0,y1,(i+1)/n);sd=1 if i%2==0 else -1;seg+=[(x+sd*w/2,y),(x+sd*w/2,yn)]
    L=[math.dist(a,b) for a,b in zip(seg,seg[1:])];d=(p%1)*sum(L)
    for (a,b),l in zip(zip(seg,seg[1:]),L):
        if d<=l:return lerp(a[0],b[0],d/max(l,1e-6)),lerp(a[1],b[1],d/max(l,1e-6))
        d-=l
    return seg[-1]
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        bg(g,'#bfe9ff','#5aa3d6');floor(g,1330,'#c98f5a');fridge(g,540,1330,460,760,t,0,1)
        g.text('ठंडक',540,330,160,'#8fdcff',INK,18,k=.85+.15*pop(t,0,.25))
        if u>.8:c.move_to(330,345);c.line_to(750,320);g.stroke('#e3342b',26);g.text('नहीं बनाता!',540,490,120,'#ffffff','#c0261b',15,k=pop(u,.8,.3))
    elif b==1:
        k=ramp(u,1.4,2);bg(g,'#fff0c9','#f0b36a');c.rectangle(0,0,W,H);g.fill('#e3342b',.35*k);floor(g);fridge(g,360,1330,420,720,t,1);g.thermo(900,1040,430,lerp(.45,.9,k),'%d°C'%int(32+3*k),k=pop(u,.2))
        for i in range(6):p=(t*.7+i/6)%1;heat(g,90-30*p,1180-560*p+30*rnd(i),22+10*rnd(i),t,i)
        g.text('कमरा ठंडा?' if u<2 else 'और गरम!',540,360,160,'#ffffff','#a3271b',18,k=pop(u,.1 if u<2 else 2))
    elif b==2:
        bg(g,'#2b2f5e','#0d1030');floor(g,1330,'#3b2a4a');c.move_to(0,0);g.glow(300,900,420,'#8fdcff',.25);fridge(g,360,1330,440,760,t,0,2)
        for i in range(5):
            p=(u*.45+i/5)%1
            if u>.8:heat(g,lerp(360,960,p),1130-260*sin(pi*p),46,t,i,1)
        g.text('गर्मी चोर!',540,360,180,'#ffd23f',INK,20,k=pop(u,.7),rot=-.04);g.tag('बाहर',880,1260,62,bg='#ff9c6b',k=pop(u,2.4))
    elif b in(3,4,5,6):
        # cutaway: cabinet left, room right
        c.rectangle(0,0,W,H);g.grad('#fbe3c4','#f0a878');c.fill();floor(g,1360,'#8a5a3a');g.rr(50,590,560,790,34);g.fs('#dff3ff',INK,14)
        if b==3:c.rectangle(0,0,1,1);g.fill('#ffffff')
        g.rr(650,1190,330,190,40);sq=8*sin(t*26)*(b==4);g.fs('#ffb52e' if b==4 else '#56637a',INK,14)
        ev='#4cc3f0';hot='#ff5a2e'
        for co,w in((INK,44),('#7a8aa0',28)):
            c.move_to(190,660);c.line_to(190,625);c.line_to(700,625);c.line_to(700,670);g.stroke(co,w);c.move_to(470,1130);c.line_to(470,1300);c.line_to(650,1300);g.stroke(co,w);c.move_to(930,1190);c.line_to(930,1130);g.stroke(co,w)
        coil(g,320,680,1130,300,ev if b in(3,6) else '#9ad3ea',5);coil(g,810,680,1130,240,hot if b in(4,5) else '#e0a48c',5)
        for i in range(20):
            x,y=coilpt(320,680,1130,300,t*.16+i/20);gasy=((t*.16+i/20)%1);g.circ(x,y,7+6*gasy);g.fill('#ffffff' if gasy>.45 else '#0d5c92',.9)
        for i in range(16):x,y=coilpt(810,680,1130,240,1-((t*.16+i/16)%1));g.circ(x,y,9);g.fill('#fff27a' if b in(4,5) else '#ffffff',.9)
        g.text('कंप्रेसर',815,1290,60,'#ffffff' if b!=4 else INK)
        if b==3:
            for i in range(6):p=(t*.5+i/6)%1;a=i*TAU/6;heat(g,330+(250*(1-p)+60)*cos(a),1000+(200*(1-p)+40)*sin(a),30*(1-.5*p),t,i)
            g.text('तरल से भाप',540,340,150,'#ffffff','#0f4a78',16,k=pop(u,.6));g.tag('गर्मी सोख ली',330,500,62,bg='#8fdcff',k=pop(u,3))
        if b==4:
            g.arrow(565,1290,627,1290,'#c0261b',18)
            g.arrow(1015,1175,1015,1085+14*sin(t*8),'#c0261b',20);g.text('दबाया!',540,330,170,'#ffffff','#a3271b',18,k=pop(u,.5));g.text('अब कमरे से गरम',540,490,104,'#ffe14d',INK,14,k=pop(u,2.6))
        if b==5:
            for i in range(8):p=(t*.5+i/8)%1;heat(g,860+190*p,700+420*rnd(i)-60*p,34*(1-.4*p),t,i)
            g.text('गर्मी बाहर',540,330,165,'#ffffff','#a3271b',18,k=pop(u,.6));g.tag('गैस फिर तरल',770,500,62,bg='#ffffff',k=pop(u,3.6))
        if b==6:
            for i in range(9):p=(t*1.4+i/9)%1;g.circ(lerp(690,195,p),625,8);g.fill('#ffffff')
            g.circ(440,625,60+8*sin(t*8));g.stroke('#e3342b',14);g.text('पतली नली',440,330,130,'#ffffff','#0f4a78',16,k=pop(u,.1));g.tag('दबाव गिरा, ठंडा!',470,490,66,bg='#8fdcff',k=pop(u,1.4))
            for i in range(14):x,y=60+520*rnd(i),700+600*((rnd(i,1)+t*.12)%1);[(c.move_to(x-13*cos(a),y-13*sin(a)),c.line_to(x+13*cos(a),y+13*sin(a)),g.stroke('#5aa3d6',4,ramp(u,1.6,1))) for a in(0,pi/3,2*pi/3)]
    elif b==7:
        gp=lerp(0,190,ramp(u,.9,.9));bg(g,'#d5f3d8','#74b98a');floor(g);c.rectangle(0,560,120,770);g.fs('#c96a4a',INK,10)
        for j in range(9):c.move_to(0,560+85*j);c.line_to(120,560+85*j);g.stroke('#8c3f28',7)
        fridge(g,370+gp,1330,420,700,t,0,1)
        if gp>60:
            for i in range(7):p=(t*.6+i/7)%1;heat(g,215+30*sin(i),1230-640*p,26*(1-.3*p),t,i)
            g.arrow(130,1385 if 0 else 560,125+gp+35,560,'#1d6b3a',12)
        g.text('दीवार से दूर',540,370,155,'#ffffff','#1d6b3a',18,k=pop(u,.3))
    else:
        bg(g,'#ffb3c7','#c94a78');floor(g,1330,'#7a2f4a');n=int(u*2.2)%2;fridge(g,390,1330,400,700,t,n,0 if n else 1);g.seetu(925,1215,.78,t,'ok',tk)
        g.text('कौन खोलता है?',540,370,150,'#ffffff','#7a1540',18,k=pop(u,.1));g.tag('मम्मी? भाई? मैं?',540,530,64,bg='#ffe14d',k=pop(u,1))
if __name__=='__main__':run('fridge',draw)
