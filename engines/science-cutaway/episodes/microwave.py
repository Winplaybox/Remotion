from kit import *
INK='#0f1b33'
def room(g,a='#2f6fb0',b='#123055'):
    c=g.c;c.rectangle(0,0,W,H);g.grad(a,b);c.fill()
def oven(g,x,y,s,t,on=1,cut=0,food=None):
    c=g.c;c.save();c.translate(x,y);c.scale(s,s);g.rr(-430,-250,860,500,36);g.fs('#e9eef5',INK,12)
    g.rr(-390,-205,600,410,24);g.fs('#ffe7a3' if on else '#39465e',INK,10)
    if on:g.glow(-90,0,330,'#ffd34d',.55)
    if cut:
        c.save();g.rr(-390,-205,600,410,24);c.clip()
        for i in range(6):
            q=(t*1.4+i/6)%1;c.new_sub_path()
            for j in range(31):px=200-590*j/30;(c.line_to if j else c.move_to)(px,-150+i*62+22*sin(j*.8-t*14+i))
            g.stroke('#ff3d81',9,.55)
        c.restore()
    if food:food(g,-90,90)
    g.ell(-90,158,190,20);g.fs('#cfe3f2',INK,7)
    g.rr(250,-190,150,90,14);g.fill('#0c1f12');g.text('1:%02d'%(59-int(t*2)%59),325,-146,56,'#6dff8a')
    for i in range(6):g.rr(255+50*(i%3),-70+60*(i//3),40,44,9);g.fill('#aab6c8')
    g.rr(255,90,140,70,16);g.fs('#33c26b',INK,7);c.restore()
def samosa(g,x,y,s=1,cut=0,hot=0):
    c=g.c;c.save();c.translate(x,y);c.scale(s,s);c.move_to(0,-190);c.curve_to(60,-120,170,20,190,70);c.curve_to(120,100,-120,100,-190,70);c.curve_to(-170,20,-60,-120,0,-190);c.close_path();c.set_source_rgba(*hx('#e09a3a'));c.fill_preserve();g.stroke(INK,11)
    c.move_to(-150,62);c.curve_to(-60,84,60,84,150,62);g.stroke('#a8641a',7);[(g.circ(-60+50*i,10-24*(i%2),8),g.fill('#a8641a')) for i in range(4)];c.restore()
def mol(g,x,y,r,a,sign=0,face=0,t=0,hot=0):
    c=g.c;c.save();c.translate(x,y);c.rotate(a)
    for d in(-1,1):g.circ(d*r*.82,r*.72,r*.52);g.fs('#ffffff',INK,max(4,r*.07))
    g.circ(0,0,r);g.fs('#ff5a4d' if not hot else '#ff8a1f',INK,max(4,r*.07));c.restore()
    if sign:
        g.text('−',x-r*.75*sin(a)*-0+r*.0,y,int(r*1.2),'#ffffff')
        for d in(-1,1):px=d*r*.82;py=r*.72;g.text('+',x+px*cos(a)-py*sin(a),y+px*sin(a)+py*cos(a),int(r*.8),'#1a4fb0')
def slab(g,x,y,w,h,d,heat,t):
    c=g.c;g.rr(x-w/2,y-h/2,w,h,70);g.fs('#7aa7d9',INK,14);c.save();g.rr(x-w/2,y-h/2,w,h,70);c.clip()
    for i in range(14):q=d*(1-i/14);c.save();g.rr(x-w/2-10,y-h/2-10,w+20,h+20,70);g.rr(x-w/2+q,y-h/2+q,w-2*q,h-2*q,50);c.set_fill_rule(1);c.set_source_rgba(*hx('#ff4b1f',.16*heat));c.fill();c.set_fill_rule(0);c.restore()
    c.restore()
def wave(g,x0,x1,y,t,col='#ff3d81',amp=34,a=1,w=14,ph=0):
    n=int(abs(x1-x0)/12)+1;sg=1 if x1>x0 else -1
    for j in range(n+1):px=lerp(x0,x1,j/n);(g.c.line_to if j else g.c.move_to)(px,y+amp*sin(j*.42-t*15+ph))
    g.stroke(col,w,a)
def draw(g,v,t):
    b,u=v.beat(t);c=g.c;tk=v.talk(t)
    if b==0:
        room(g,'#ff8a5c','#b0305a');oven(g,540,960,1.12,t,1,0,lambda g,x,y:samosa(g,x+10*sin(t*2),y,.95))
        g.text('अंदर से गरम?',540,370,155,'#ffffff',INK,18,k=.85+.15*pop(t,0,.3))
        k=pop(u,2.4,.3)
        if u>2.4:c.save();c.translate(540,960);c.rotate(-.16);c.scale(k,k);g.rr(-300,-110,600,220,30);g.fs('#ffffff','#e3342b',22);c.restore();g.text('झूठ!',540,960,190,'#e3342b',k=k,rot=-.16)
    elif b==1:
        room(g);oven(g,540,1010,1.12,t,1,0,lambda g,x,y:samosa(g,x,y,.95))
        for i,(s,x) in enumerate((('आग',300),('तवा',780))):
            k=pop(u,.5+.6*i);c.save();c.translate(x,560);c.scale(k,k);g.circ(0,0,120);g.fs('#ffffff',INK,10)
            if i==0:g.flame(0,74,140,t)
            else:g.ell(0,10,80,24);g.fs('#33383f',INK,7);g.rr(70,2,60,18,8);g.fill(INK)
            c.move_to(-84,-84);c.line_to(84,84);g.stroke('#e3342b',22);c.restore()
        g.text('ना आग, ना तवा',540,340,125,'#ffffff',INK,16,k=pop(u,.2))
    elif b==2:
        room(g,'#d6f0ff','#8cc4ea');mol(g,540,850,250,.12*sin(t*2),1)
        g.text('पानी का अणु',540,350,140,'#ffffff','#14457a',16,k=pop(u,.2))
        if u>1.3:g.tag('प्लस सिरा',540,1300,70,bg='#ffffff',k=pop(u,1.3))
        if u>2.4:g.tag('माइनस सिरा',540,540,70,bg='#ff9c92',k=pop(u,2.4))
    elif b==3:
        room(g,'#2a1147','#0d0620')
        for i in range(5):wave(g,-20,1100,700+i*140,t,('#ff3d81','#ff7a3d','#ffd23f','#5fe0ff','#a06bff')[i],52,.95,20,i)
        g.text('ढाई अरब बार',540,340,150,'#ffe14d',INK,18,k=pop(u,1.6));g.text('हर सेकंड!',540,500,120,'#ffffff',INK,14,k=pop(u,2.4))
        if u<1.6:g.text('माइक्रोवेव तरंगें',540,340,120,'#ffffff',INK,14,k=pop(u,.1))
    elif b==4:
        h=ramp(u,1,3.6);c.rectangle(0,0,W,H);g.grad('#17396b','#0b1c38');c.fill();c.rectangle(0,0,W,H);g.fill('#d3341f',.75*h)
        wave(g,-20,1100,960,t,'#ff3d81',150,.35,26)
        for i in range(17):
            x=150+(i%4)*260+130*((i//4)%2);y=660+(i//4)*175;j=h*16;x+=j*sin(t*23+i*3);y+=j*sin(t*27+i*5)
            if x<1080:mol(g,x,y,58,2.6*sin(t*(3+5*h)+i*.35)+i*.2*(1-h),0,hot=h>.6)
            if h>.4 and (int(t*9)+i)%5==0:
                for q in range(6):an=q*TAU/6;c.move_to(x+80*cos(an),y+80*sin(an));c.line_to(x+112*cos(an),y+112*sin(an));g.stroke('#ffe14d',9)
        g.text('घूमो...' if u<1.7 else 'टकराओ!' if u<3.6 else 'गर्मी!',540,370,190,'#ffffff',INK,18,k=pop(u,.2 if u<1.7 else 1.7 if u<3.6 else 3.6,.3))
    elif b in(5,6):
        room(g,'#fff1d6','#f0bd7a');d=lerp(20,150,ramp(u,.8,1.2)) if b==5 else lerp(150,330,ramp(u,.6,3.2));slab(g,540,940,820,640,d,1,t)
        if b==5:
            for s in(-1,1):
                for i in range(3):wave(g,540+s*620,540+s*(410-130*ramp(u,.8,1.2)),760+i*180,t,'#ff3d81',24,1,13,i)
            g.text('बस कुछ सेंटीमीटर',540,370,120,'#ffffff','#8c2f10',16,k=pop(u,1.6));g.tag('बीच: ठंडा',540,940,74,bg='#bfe3ff',k=pop(u,2.6))
            g.arrow(130,1310,280,1310,'#c0261b',12,pop(u,1.8));g.arrow(280,1310,130,1310,'#c0261b',12,pop(u,1.8))
        else:
            for i in range(12):an=i*TAU/12;p=(t*.6+i*.08)%1;q=lerp(300,130,p);g.arrow(540+q*1.15*cos(an),940+q*.85*sin(an),540+(q-60)*1.15*cos(an),940+(q-60)*.85*sin(an),'#ffe14d',13,1-p*.6)
            g.text('बीच: धीरे-धीरे',540,370,135,'#ffffff','#8c2f10',16,k=pop(u,.3))
    elif b==7:
        room(g,'#2d8f7c','#0f4238');mx=ramp(u,3.0,1.0);g.ell(540,1000,430,330);g.fs('#ffffff',INK,14);R=C.RadialGradient(540,1000,30,540,1000,370);R.add_color_stop_rgba(0,*hx('#5aa9e6'));R.add_color_stop_rgba(.35,*hx('#8fc7ee'));R.add_color_stop_rgba(.8,*hx('#ff6a2b'));R.add_color_stop_rgba(1,*hx('#ff3d1f'))
        g.ell(540,1000,360,270);c.set_source(R);c.fill();g.ell(540,1000,360,270);g.fill('#ffa04d',mx)
        for i in range(26):an=i*2.4+2.6*sm(cl((u-2.6)/2))*(i%2+.5);r=math.sqrt(i/26);g.ell(540+320*r*cos(an),1000+235*r*sin(an),26,13);g.fs('#fff6dc','#b98a3a',3)
        if u>2.6:
            an=u*5;x,y=540+190*cos(an),1000+130*sin(an);g.ell(x,y,64,38);g.fs('#dfe7f0',INK,9);c.move_to(x+40,y-20);c.line_to(x+260,y-400);g.stroke(INK,34);c.move_to(x+40,y-20);c.line_to(x+260,y-400);g.stroke('#dfe7f0',18)
        else:g.tag('ठंडा',540,1000,66,bg='#bfe3ff',k=pop(u,1.4));g.tag('गरम',240,790,66,bg='#ff9c6b',k=pop(u,.6))
        g.text('किनारा गरम, बीच ठंडा' if u<2.6 else 'बीच में हिला दो',540,370,112 if u<2.6 else 145,'#ffffff',INK,16,k=pop(u,.2 if u<2.6 else 2.6),maxw=1000)
    else:
        room(g,'#ffb84d','#d9502e');oven(g,540,820,.95,t,1,0,lambda g,x,y:samosa(g,x,y,.8));g.seetu(540,1235,.95,t,'ok',tk)
        g.text('तुम क्या गरम करते हो?',540,370,118,'#ffffff',INK,16,k=pop(u,.1),maxw=900)
if __name__=='__main__':run('microwave',draw)
