from pc import *
from scenes.seeds import look
# joke: the care box is full of shy things waiting for company: a soup can holding a FREE HUGS card, a teddy, odd socks; a raccoon shovels the same pile of snow all morning. The winged note lights the whole box up
X,Y,ROT=540,962,0; PASSES=[98,82,64,56]; LIFT=128; LEAN=20; SIDE=1; AMP=352; HEAD=['SHARE KINDNESS','PAUSE IN THE BOX']
SAY="Somebody needs this kind note today. Can you deliver it?"; VOICE='am_michael'; ROOT=233; SEQ=[0,7,9,4]
def path(g):
    c=g.c; c.new_path(); c.move_to(-112,-78); c.line_to(112,-78); c.curve_to(124,-78,128,-70,128,-60)
    for s in(1,-1):
        if s==1:
            c.line_to(128,-46); c.curve_to(150,-92,196,-104,206,-74); c.curve_to(212,-58,202,-46,196,-42); c.curve_to(210,-34,204,-10,184,-8); c.curve_to(188,10,164,24,128,14); c.line_to(128,72); c.curve_to(128,84,120,88,110,88); c.line_to(-110,88); c.curve_to(-120,88,-128,84,-128,72)
        else:
            c.line_to(-128,14); c.curve_to(-164,24,-188,10,-184,-8); c.curve_to(-204,-10,-210,-34,-196,-42); c.curve_to(-202,-46,-212,-58,-206,-74); c.curve_to(-196,-104,-150,-92,-128,-46); c.line_to(-128,-60); c.curve_to(-128,-70,-124,-78,-112,-78)
    c.close_path()
def shape(g): path(g)
def heart(g,x,y,k): c=g.c; c.new_sub_path(); c.move_to(x,y+30*k); c.curve_to(x-62*k,y-6*k,x-34*k,y-46*k,x,y-18*k); c.curve_to(x+34*k,y-46*k,x+62*k,y-6*k,x,y+30*k); c.close_path()
ST=[0,0]
def obj(g,t):
    c=g.c; good,dx=ST; path(g); g.fs('#ffffff',INK,11)
    for s in(-1,1):
        c.move_to(s*136,-30); c.curve_to(s*156,-50,s*176,-54,s*194,-44); g.stroke('#9fc4f5',6); c.move_to(s*136,-4); c.curve_to(s*152,-16,s*168,-16,s*182,-10); g.stroke('#9fc4f5',6)
    c.save(); g.rr(-128,-78,256,166,14); c.clip(); c.rectangle(-130,-80,260,170); g.grad('#fff6d8','#ffdf9a',-80,90); c.fill()
    for s in(-1,1): c.move_to(s*130,92); c.line_to(s*22,10); g.stroke('#d99a4e',6)
    c.restore()
    c.move_to(-124,-72); c.line_to(-12,26); c.curve_to(-5,32,5,32,12,26); c.line_to(124,-72); c.close_path(); g.fs('#ffeebb',INK,8); g.rr(-128,-78,256,166,14); g.stroke(INK,10)
    for s in(-1,1):
        if good: c.arc(s*36,-36,17,pi*1.1,pi*1.9); g.stroke(INK,9)
        else: look(g,s*36,-42,22,-dx,40,.12 if 2.3<t%5<2.43 else 1)
        g.ell(s*72,-34,11,8); g.fill('#ff8a7a',.85)
    if good: c.arc(0,-26,13,0,pi); c.close_path(); g.fs('#8a1f38',INK,5)
    else: c.move_to(-9,-20); c.curve_to(-3,-13,3,-13,9,-20); g.stroke(INK,6)
    heart(g,0,36,1.02); g.fs('#ff3f6a',INK,8); g.ell(-15,24,8,5,-.6); g.fill('#ffffff',.8)
def house(g,x,w,h,co,roof,base=1210):
    c=g.c; c.rectangle(x,base-h,w,h+40); g.fs(co,INK,8); g.poly([(x-24,base-h),(x+w/2,base-h-w*.52),(x+w+24,base-h)]); g.fs(roof,INK,8); g.curve([(x-26,base-h+4),(x+w*.2,base-h-w*.26),(x+w/2,base-h-w*.58),(x+w*.8,base-h-w*.26),(x+w+26,base-h+4),(x+w*.78,base-h-w*.16),(x+w/2,base-h-w*.36),(x+w*.22,base-h-w*.16)]); g.fs('#ffffff',INK,7)
def back(g):
    c=g.c; c.rectangle(0,0,W,H); g.grad('#ff6f7d','#ffdf9e',0,1120); c.fill(); g.glow(540,900,760,'#fff2b0',.75)
    g.curve([(-60,1260),(-60,1010),(120,930),(330,1010),(540,950),(780,1020),(960,930),(1140,1000),(1140,1260)]); g.fill('#f79a9a',.75)
    house(g,-70,230,290,'#ffb35c','#b8436a'); house(g,912,250,330,'#f58aa8','#8a4aa8')
    # snow street
    g.curve([(-80,2000),(-80,1210),(160,1184),(420,1214),(700,1190),(940,1206),(1160,1184),(1160,2000)]); g.gfs('#ffffff','#b9b6f2',1190,1700,INK,10)
    g.curve([(-80,2000),(-80,1640),(240,1596),(600,1652),(900,1612),(1160,1650),(1160,2000)]); g.gfs('#a9a4ee','#7d78d8',1600,1920,INK,9)
    # paw prints up to the box
    for i in range(7): x=250+i*52; y=1880-i*44; s=22-i*1.6; r=(-1)**i*16; g.ell(x+r,y,s,s*.8); g.fill('#5d57bd',.7); [(g.circ(x+r+q*s*.72,y-s*1.05+abs(q)*5,s*.3),g.fill('#5d57bd',.7)) for q in(-1,0,1)]
    g.text('BE THE GOOD PART',660,1752,54,'#ffffff','#5d57bd',6,rot=-.05); g.text("OF SOMEONE'S DAY",684,1816,54,'#ffffff','#5d57bd',6,rot=-.05)
    # post and box
    g.shadow(540,1352,300,26,.35); g.rr(494,1240,92,112,8); g.gfs('#b5713f','#7d4526',1240,1350,INK,10)
    g.curve([(430,1362),(470,1326),(540,1336),(612,1322),(654,1362)]); g.fs('#ffffff',INK,8)
    g.rr(262,664,556,600,22); g.gfs('#18b7a6','#0b7f8a',664,1264,INK,11)
    for q in range(1,4): c.move_to(274,664+q*150); c.line_to(300,664+q*150); c.move_to(780,664+q*150); c.line_to(806,664+q*150); g.stroke('#075f6c',6,.6)
def snowcap(g): 
    g.poly([(214,690),(540,548),(866,690),(866,716),(214,716)]); g.gfs('#ff5d5d','#c92d4f',548,716,INK,11)
    g.curve([(206,690),(330,620),(540,528),(750,620),(874,690),(846,706),(800,676),(740,690),(690,640),(620,650),(540,598),(470,646),(400,640),(350,686),(286,676),(238,706)]); g.fs('#ffffff',INK,9)
def face(g,x,y,d,r,ox,oy,good,t,j):
    for s in(-1,1): look(g,x+s*d,y,r,ox,oy,.12 if 1.5+j<t%5<1.63+j else 1)
    if good: g.c.arc(x,y+r*.9,r*.7,0,pi); g.c.close_path(); g.fs('#7a1a2c',INK,5)
    else: g.c.move_to(x-7,y+r*1.35); g.c.line_to(x+7,y+r*1.35); g.stroke(INK,5)
def live(g,t,ox,oy,sc):
    c=g.c; good=sc>=95; ST[0]=good; ST[1]=ox-X; hop=lambda j:-14*abs(sin(TAU*t*2+j)) if good else 0
    # house windows, chimney smoke
    for i,(x,y) in enumerate(((26,990),(104,990),(26,1090),(950,960),(1036,960),(1036,1070))): on=good or (int(t/2.5)+i)%4; g.rr(x-24,y-28,48,56,8); g.fs('#fff3a0' if on else '#7a5a9a',INK,6); c.move_to(x,y-28); c.line_to(x,y+28); g.stroke(INK,4)
    # inside of the box: warm light, two shelves
    g.rr(304,728,472,500,14); g.fs('#ffd98a' if good else '#8a4a2c',INK,9); g.glow(540,962,300,'#fff6c0',.75 if good else .22+.06*sin(TAU*t*.4))
    c.save(); c.translate(X,Y); path(g); g.fill('#3a1530',.55); c.restore()
    for y in(856,1070): g.rr(304,y,472,20,4); g.fs('#d98a4a',INK,7)
    # upper shelf: teddy, beans, book
    y=854+hop(0)
    for s in(-1,1): g.circ(368+s*27,y-84,16); g.fs('#c98146',INK,6)
    g.ell(368,y-26,35,28); g.fs('#c98146',INK,7); g.circ(368,y-60,36); g.fs('#e09a58',INK,7); face(g,368,y-64,14,11,ox,oy,good,t,0)
    y=854+hop(1); g.rr(432,y-94,92,92,10); g.fs('#ff8a3d',INK,8); g.rr(428,y-102,100,16,7); g.fs('#dfe7f5',INK,6); g.text('BEANS',478,y-20,27,'#ffffff',INK,3); face(g,478,y-62,18,13,ox,oy,good,t,1)
    y=854+hop(2); [(g.rr(546+q*36,y-(104,90,110)[q],34,(104,90,110)[q]-2,5),g.fs(('#7b61ff','#3fc46e','#ff6fa0')[q],INK,7),g.rr(554+q*36,y-(84,72,90)[q],18,10,4),g.fill('#ffffff',.8)) for q in range(3)]
    y=854+hop(.5); g.curve([(682,y-98),(732,y-98),(734,y-50),(764,y-30),(758,y-4),(700,y-4),(680,y-34)]); g.fs('#4f8dff',INK,7); g.rr(676,y-104,62,24,9); g.fs('#ffe14d',INK,6); face(g,707,y-50,13,10,ox,oy,good,t,2)
    # lower shelf: soup with a card, apples, mitten
    y=1224+hop(.3); g.rr(326,y-116,100,114,10); g.fs('#ff4f5e',INK,8); g.rr(330,y-62,92,40,4); g.fill('#fff6e0'); g.text('SOUP',376,y-42,36,'#c92d4f',INK,0); g.rr(322,y-124,108,18,8); g.fs('#dfe7f5',INK,6); face(g,376,y-90,19,13,ox,oy,good,t,.6)
    a=.05*sin(TAU*t*.4); c.save(); c.translate(508,1180+hop(.3)); c.rotate(a-.04); g.rr(-66,-44,132,82,10); g.fs('#ffffff',INK,8); g.text('FREE',0,-22,32,INK,INK,0); g.text('HUGS',0,12,42,'#ff3f6a',INK,0); c.restore()
    for q,(x,co) in enumerate(((612,'#ff5f63'),(664,'#8fd63c'))): y=1196+hop(q+1.4); g.circ(x,y,27); g.fs(co,INK,7); c.move_to(x,y-26); c.line_to(x+6,y-40); g.stroke(INK,6); face(g,x,y-5,11,9,ox,oy,good,t,q)
    y=1224+hop(2.2); c.move_to(704,y-4); c.line_to(704,y-70); c.curve_to(704,y-112,760,y-112,760,y-70); c.line_to(760,y-4); c.close_path(); g.fs('#b06aff',INK,7); g.rr(698,y-24,68,22,8); g.fs('#ffffff',INK,6); face(g,732,y-68,13,10,ox,oy,good,t,1.7)
    g.rr(304,728,472,500,14); g.stroke(INK,9)
    # open glass door on the left, roof, name board, bird
    snowcap(g); g.rr(388,654,304,64,14); g.fs('#fff3cf',INK,9); g.text('CARE BOX',540,686,52,'#0b7f8a',INK,0)
    b=-16*abs(sin(TAU*t*2)) if good else 3*sin(TAU*t*.8); x,y=742,596+b
    c.move_to(x+20,y+6); c.line_to(x+74,y+22); c.line_to(x+66,y+38); c.line_to(x+14,y+26); c.close_path(); g.fs('#c9234a',INK,6); g.curve([(x-34,y-10),(x-16,y-36),(x+2,y-66),(x+14,y-32),(x+34,y-2),(x+22,y+30),(x-16,y+32),(x-36,y+12)]); g.fs('#ff4a5e',INK,8); look(g,x-12,y-10,13,ox,oy); g.poly([(x-34,y-8),(x-58,y+2),(x-32,y+10)]); g.fs('#ffb02e',INK,6)
    # raccoon with a snow shovel, bottom left
    x,y=142,1216; sh=sin(TAU*t*.4); b=-24*abs(sin(TAU*t*2)) if good else 0; g.shadow(x,1362,110,18,.35); y+=b
    for q in range(4): g.ell(x-92-q*9,y+92-q*30,30-q*3,23); g.fs(('#8d8fa8','#3d3b57')[q%2],INK,7)
    for s in(-1,1): g.ell(x+s*30,1352+b,30,16); g.fs('#3d3b57',INK,7)
    g.ell(x,y+74,66,62); g.fs('#ffcf3f',INK,9); [(c.move_to(x,y+40+q*26),c.line_to(x,y+52+q*26),g.stroke(INK,8)) for q in range(3)]
    for s in(-1,1): g.ell(x+s*50,y-66,22,25,s*.4); g.fs('#8d8fa8',INK,8); g.ell(x+s*50,y-64,10,13,s*.4); g.fill('#ff9db5')
    g.ell(x,y-14,78,62); g.gfs('#b9bbd0','#8d8fa8',y-76,y+48,INK,9)
    for s in(-1,1): g.ell(x+s*36,y-12,35,23,s*.35); g.fill('#3d3b57'); look(g,x+s*31,y-16,19,ox,oy,.12 if 3.4<t%5<3.53 else 1)
    g.ell(x,y+18,28,19); g.fill('#ffffff'); g.ell(x,y+9,11,8); g.fill(INK)
    if good: c.arc(x,y+21,12,0,pi); c.close_path(); g.fs('#7a1a2c',INK,5)
    g.rr(x-60,y+36,120,26,12); g.fs('#ff4f6e',INK,8)
    c.save(); c.translate(x+72,y+76); c.rotate(-.25+.14*sh); g.rr(-8,-90,16,170,6); g.fs('#d98a4a',INK,7); g.rr(-34,70,68,56,10); g.fs('#4fb7ff',INK,8); g.ell(0,76-8*max(0,sh),30,16); g.fs('#ffffff',INK,6); c.restore(); g.ell(x+40,y+74,19,17); g.fs('#3d3b57',INK,7)
    # bunny with a lantern, bottom right
    x,y=946,1230+(-24*abs(sin(TAU*t*2+1)) if good else 4*sin(TAU*t*.4)); g.shadow(x,1362,100,18,.35)
    for s in(-1,1): e=.1*sin(TAU*t*.4+s); g.ell(x+s*26,y-106,19,58,s*.16+e); g.fs('#fff6f0',INK,8); g.ell(x+s*26,y-102,8,38,s*.16+e); g.fill('#ffa9c0'); g.ell(x+s*26,1350,28,15); g.fs('#fff6f0',INK,7)
    g.ell(x,y+68,58,56); g.fs('#7b61ff',INK,9); g.ell(x,y-16,68,58); g.fs('#fff6f0',INK,9)
    for s in(-1,1): look(g,x+s*26,y-20,20,ox,oy,.12 if 1.1<t%5<1.23 else 1); g.ell(x+s*50,y+6,11,8); g.fill('#ff9db5')
    g.ell(x,y+2,8,6); g.fs('#ff7f9f',INK,4)
    if good: c.arc(x,y+10,13,0,pi); c.close_path(); g.fs('#7a1a2c',INK,5)
    else: c.move_to(x-9,y+16); c.curve_to(x-3,y+21,x+3,y+21,x+9,y+16); g.stroke(INK,5)
    g.rr(x-52,y+32,104,24,11); g.fs('#3fd08a',INK,8)
    lx,ly=x-82,y+72+4*sin(TAU*t*.8); g.glow(lx,ly+10,110,'#fff0a0',.55+.2*sin(TAU*t*.6)); c.arc(lx,ly-22,18,pi,TAU); g.stroke(INK,7); g.rr(lx-26,ly-24,52,66,12); g.fs('#ffe96b',INK,8); heart(g,lx,ly+10,.5); g.fill('#ff3f6a'); g.ell(x-50,y+60,18,16); g.fs('#fff6f0',INK,7)
def over(g,t,ox,oy,sc):
    c=g.c
    # snowfall: every flake ends where it began
    for i in range(46):
        n=1+i%2; u=(t*n/10+rnd(i,1))%1; x=rnd(i,2)*1120-20+26*sin(TAU*u*2+i); y=-30+1980*u
        if 225<y<535 and 120<x<960 or 720<y<1240 and 290<x<790 or 1385<y<1625 and 230<x<850: continue
        g.circ(x,y,4+6*rnd(i,3)); g.fill('#ffffff',.9)
    if sc>=88:
        for i in range(10): q=i//2; x=X+(1 if i%2 else -1)*(318+34*(q%2)+8*sin(TAU*t*2+i)); heart(g,x,1100-q*92,.6+.2*(q%2)); g.fs(('#ff3f6a','#ffe14d','#ffffff')[(i+q)%3],INK,6)
