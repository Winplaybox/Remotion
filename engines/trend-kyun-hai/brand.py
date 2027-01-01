"""logo.png (800x800) and banner.png (2048x1152, safe area 1235x338 in the middle)"""
import kit,cairocffi as C
from tk import *
def save(w,h,fn,p):
    kit.W,kit.H=w,h;g=G();g.sf=C.ImageSurface(C.FORMAT_RGB24,w,h);g.c=C.Context(g.sf);fn(g);g.sf.write_to_png(p)
def logo(g):
    g.c.rectangle(0,0,800,800);g.grad('#ffd23f','#ff8a3d',0,800);g.c.fill()
    g.poly([(40,640),(190,590),(300,620),(470,470),(600,430),(760,170)],False);g.stroke('#ffffff',46);trendu(g,400,385,1.75,.6,talk=.5)
def banner(g):
    g.c.rectangle(0,0,2048,1152);g.grad('#5b2bd6','#ff5c8a',0,1152);g.c.fill()
    for j in range(3):g.poly([(i*90,1050-j*260-i*16+70*sin(i*.9+j*2)*(.4+rnd(i,j))) for i in range(25)],False);g.stroke('#ffffff',12,.15)
    trendu(g,520,560,.95,.6,talk=.5);g.text('Trend Kyun Hai',1170,515,128,'#ffffff',INK,14);g.text('हर ट्रेंड के पीछे का "क्यों"',1170,655,60,'#ffe14d',INK,8)
save(800,800,logo,'out/tkh-logo.png');save(2048,1152,banner,'out/tkh-banner.png')
