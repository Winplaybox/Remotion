"""Pause Challenge engine: an object flies on a closed loop and matches a dashed outline on exactly ONE frame.
A live FIT % is printed on every frame, so a paused frame (or screenshot) shows the player's score."""
import cairocffi as C, numpy as np, math, random, subprocess, sys, os, json, importlib
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import CubicSpline
W,H,FPS=1080,1920,30; TAU=math.tau; sin,cos,pi=math.sin,math.cos,math.pi
INK='#1c1330'
def hx(h,a=1): h=h.lstrip('#'); return (int(h[0:2],16)/255,int(h[2:4],16)/255,int(h[4:6],16)/255,a)
def rnd(i,s=0): return random.Random(i*7919+s*104729+17).random()
_s={}
def sprite(s,size,col,st,sw):
    k=(s,size,col,st,sw)
    if k in _s: return _s[k]
    f=ImageFont.truetype(os.environ.get('PC_FONT','LilitaOne-Regular.ttf'),size); w=int(f.getlength(s))+2*sw+20; h=int(size*1.3)+2*sw
    im=Image.new('RGBA',(w,h),(0,0,0,0)); ImageDraw.Draw(im).text((w/2,h/2),s,font=f,fill=col,anchor='mm',stroke_width=sw,stroke_fill=st)
    a=np.asarray(im).astype(np.float32); al=a[...,3:]/255
    b=np.dstack([a[...,2:3]*al,a[...,1:2]*al,a[...,0:1]*al,a[...,3:]]).astype(np.uint8)
    _s[k]=(C.ImageSurface(C.FORMAT_ARGB32,w,h,bytearray(b.tobytes()),w*4),w,h); return _s[k]
class G:
    def __init__(s): s.sf=C.ImageSurface(C.FORMAT_RGB24,W,H); s.c=C.Context(s.sf)
    def fill(s,col,a=1): s.c.set_source_rgba(*hx(col,a)); s.c.fill()
    def stroke(s,col,w=6,a=1): c=s.c; c.set_line_width(w); c.set_line_cap(1); c.set_line_join(1); c.set_source_rgba(*hx(col,a)); c.stroke()
    def fs(s,f,st=INK,w=7): s.c.set_source_rgba(*hx(f)); s.c.fill_preserve(); s.stroke(st,w)
    def gfs(s,a,b,y0,y1,st=INK,w=7): s.grad(a,b,y0,y1); s.c.fill_preserve(); s.stroke(st,w)
    def grad(s,a,b,y0=0,y1=H,x0=0,x1=0):
        g=C.LinearGradient(x0,y0,x1,y1); g.add_color_stop_rgba(0,*hx(a)); g.add_color_stop_rgba(1,*hx(b)); s.c.set_source(g)
    def glow(s,x,y,r,col,a=.5):
        g=C.RadialGradient(x,y,0,x,y,r); g.add_color_stop_rgba(0,*hx(col,a)); g.add_color_stop_rgba(1,*hx(col,0)); s.c.set_source(g); s.circ(x,y,r); s.c.fill()
    def shadow(s,x,y,a,b,al=.4):
        c=s.c; c.save(); c.translate(x,y); c.scale(1,b/a); s.glow(0,0,a,'#000000',al); c.restore()
    def rr(s,x,y,w,h,r):
        c=s.c; r=max(0,min(r,w/2,h/2)); c.new_sub_path(); c.arc(x+w-r,y+r,r,-pi/2,0); c.arc(x+w-r,y+h-r,r,0,pi/2); c.arc(x+r,y+h-r,r,pi/2,pi); c.arc(x+r,y+r,r,pi,1.5*pi); c.close_path()
    def circ(s,x,y,r): s.c.new_sub_path(); s.c.arc(x,y,max(r,.01),0,TAU)
    def ell(s,x,y,a,b,rot=0):
        c=s.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(max(a,.01),max(b,.01)); c.new_sub_path(); c.arc(0,0,1,0,TAU); c.restore()
    def poly(s,p,close=True):
        s.c.move_to(*p[0]); [s.c.line_to(*q) for q in p[1:]]
        if close: s.c.close_path()
    def curve(s,p,close=True):
        """smooth closed curve through points"""
        n=len(p); s.c.move_to(*p[0])
        for i in range(n if close else n-1):
            a,b,c,d=p[(i-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]
            s.c.curve_to(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,*c)
        if close: s.c.close_path()
    def text(s,t,x,y,size,col='#ffffff',st=INK,sw=0,k=1,a=1,rot=0):
        sf,w,h=sprite(t,size,col,st,sw); c=s.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(k,k); c.set_source_surface(sf,-w/2,-h/2); c.paint_with_alpha(a); c.restore()
class Motion:
    """keys: (second, dx, dy, degrees) relative to the target; the first key repeats at the end, so the video loops."""
    def __init__(s,keys,D,turns=0):
        s.D=D; k=sorted(keys); t=[q[0] for q in k]; assert t[0]==0
        v=np.array([[q[1],q[2],q[3]-360*turns*q[0]/D] for q in k]); s.sp=CubicSpline(t+[D],np.vstack([v,v[:1]]),bc_type='periodic'); s.turns=turns
    def at(s,t): x,y,r=s.sp(t%s.D); return float(x),float(y),float(r)+360*s.turns*(t%s.D)/s.D
def score(dx,dy,rot):
    r=abs((rot+180)%360-180); return max(0,min(100,int(round(100*(1-math.hypot(math.hypot(dx,dy)/330,r/75))))))
class Ch:
    def __init__(s,name):
        s.name=name; m=s.m=importlib.import_module('scenes.'+name); s.D=m.D; s.N=int(round(m.D*FPS)); s.mo=Motion(m.KEYS,m.D,getattr(m,'TURNS',0))
        s.sc=[score(*s.mo.at(i/FPS)) for i in range(s.N)]; g=G(); m.back(g); s.bg=g.sf
    def check(s):
        hit=[i for i,v in enumerate(s.sc) if v==100]; assert len(hit)==1,('perfect frames',hit,max(s.sc))
        near=[i for i,v in enumerate(s.sc) if v>=90]
        x=[s.m.X+s.mo.at(i/FPS)[0] for i in range(s.N)]; y=[s.m.Y+s.mo.at(i/FPS)[1] for i in range(s.N)]
        print(s.name,'perfect frame',hit[0],'at %.2fs'%(hit[0]/FPS),'| 90%+ frames',near,'| x %d..%d y %d..%d'%(min(x),max(x),min(y),max(y))); return hit[0]
    def frame(s,g,i):
        m=s.m; c=g.c; t=i/FPS; dx,dy,rot=s.mo.at(t); sc=s.sc[i%s.N]; c.identity_matrix(); c.set_source_surface(s.bg,0,0); c.paint()
        ox,oy=m.X+dx,m.Y+dy; m.live(g,t,ox,oy,sc)
        good=sc>=95
        c.save(); c.translate(m.X,m.Y); c.rotate(math.radians(m.ROT)); m.shape(g); c.set_source_rgba(1,1,1,.16); c.fill_preserve()
        c.set_line_width(17); c.set_source_rgba(*hx(INK,.55)); c.stroke_preserve(); c.set_line_width(9); c.set_line_cap(1); c.set_dash([24,20],(-t/s.D*44*8)); c.set_source_rgba(*hx('#4dff88' if good else '#ffffff')); c.stroke(); c.set_dash([]); c.restore()
        if good: g.glow(m.X,m.Y,340,'#7dffa8',.2)
        c.save(); c.translate(ox,oy); c.rotate(math.radians(m.ROT+rot)); m.obj(g,t); c.restore()
        if hasattr(m,'over'): m.over(g,t,ox,oy,sc)
        # headline, level, score
        g.rr(540-190,232,380,66,33); g.fs({'EASY':'#23c16b','MEDIUM':'#ffb020','HARD':'#ff4d5e'}[m.LEVEL],INK,6); g.text(m.LEVEL+' LEVEL',540,267,42)
        k=1+.025*sin(TAU*t*2/ (s.D/round(s.D)))
        for j,l in enumerate(m.HEAD): g.text(l,540,366+j*104,104 if len(l)<17 else 88,'#ffffff' if j else '#ffe14d',INK,13,k=k)
        col='#4dff88' if good else '#ffe14d' if sc>=70 else '#ffffff'
        g.rr(540-250,1392,500,136,68); g.fill(INK,.88); g.rr(540-226,1500,452,12,6); g.fill('#ffffff',.2)
        if sc: g.rr(540-226,1500,452*sc/100,12,6); g.fill(col)
        g.text('FIT',400,1446,60,'#ffffff'); g.text(f'{sc}%',600,1446,92,col)
        g.text('NAILED IT!' if good else 'PAUSE + COMMENT YOUR %',540,1580,72 if good else 50,col if good else '#ffffff',INK,9); g.sf.flush()
    def img(s,g): return Image.fromarray(np.frombuffer(g.sf.get_data(),np.uint8).reshape(H,W,4)[...,2::-1].copy())
if __name__=='__main__':
    n=sys.argv[1]; ch=Ch(n); hit=ch.check(); g=G()
    if 'still' in sys.argv:
        fr=[0,ch.N//6,ch.N//3,hit,hit+2,ch.N*5//6]; sh=Image.new('RGB',(6*432,768))
        for j,i in enumerate(fr): ch.frame(g,i%ch.N); sh.paste(ch.img(g).resize((432,768)),(j*432,0))
        sh.save(n+'_sheet.jpg',quality=88); sys.exit()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr0 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart {n}_v.mp4'.split(),stdin=subprocess.PIPE)
    for i in range(ch.N): ch.frame(g,i); p.stdin.write(bytes(g.sf.get_data()))
    p.stdin.close(); assert p.wait()==0; ch.frame(g,hit); ch.img(g).save(n+'_win.png')
    json.dump({'D':ch.D,'hit':hit/FPS,'peaks':[i/FPS for i in range(1,ch.N-1) if ch.sc[i]>55 and ch.sc[i]>=ch.sc[i-1] and ch.sc[i]>ch.sc[i+1]],'say':ch.m.SAY,'root':ch.m.ROOT,'seq':ch.m.SEQ},open(n+'.json','w'))
