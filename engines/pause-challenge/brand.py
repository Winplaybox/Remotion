"""Logo (800x800) and YouTube banner (2560x1440, text inside the 1546x423 safe area)."""
from pc import *; from scenes import star,pizza
def canvas(w,h): g=G(); g.sf=C.ImageSurface(C.FORMAT_RGB24,w,h); g.c=C.Context(g.sf); return g
def save(g,w,h,f): Image.fromarray(np.frombuffer(g.sf.get_data(),np.uint8).reshape(h,w,4)[...,2::-1].copy()).save(f)
def rays(g,w,h,x,y):
    g.c.rectangle(0,0,w,h); g.grad('#6a2cff','#ff3d8b',0,h); g.c.fill()
    for i in range(18): a=i*TAU/18; g.c.move_to(x,y); [g.c.line_to(x+3000*cos(a+q),y+3000*sin(a+q)) for q in(0,TAU/36)]; g.fill('#ffffff',.08)
def mark(g,x,y,k):
    c=g.c; c.save(); c.translate(x,y); c.scale(k,k); g.glow(0,0,330,'#ffffff',.35)
    c.new_path(); g.circ(0,0,250); g.fs('#ffe14d',INK,22); c.set_dash([44,36]); g.circ(0,0,292); g.stroke('#ffffff',14); c.set_dash([])
    for s in(-1,1): g.rr(s*72-42,-122,84,200,30); g.fs('#ffffff',INK,18); g.ell(s*72+8,-40,17,23); g.fill(INK); g.circ(s*72+14,-48,6); g.fill('#ffffff')
    c.move_to(-80,118); c.curve_to(-50,190,50,190,80,118); c.close_path(); g.fs('#e0305a',INK,14); c.restore()
g=canvas(800,800); rays(g,800,800,400,400); mark(g,400,400,1.12); save(g,800,800,'logo.png')
w,h=2560,1440; g=canvas(w,h); rays(g,w,h,1280,720); mark(g,760,720,.6)
g.text('NAIL THE PAUSE',1430,650,150,'#ffffff',INK,16); g.text('ONE PERFECT FRAME. CAN YOU HIT 100%?',1430,790,54,'#ffe14d',INK,9); g.text('NEW CHALLENGE EVERY DAY',1430,870,44,'#ffffff',INK,8)
g.c.save(); g.c.translate(330,400); g.c.rotate(-.3); star.obj(g,0); g.c.restore(); g.c.save(); g.c.translate(2250,1050); pizza.obj(g,0); g.c.restore(); save(g,w,h,'banner.png')
