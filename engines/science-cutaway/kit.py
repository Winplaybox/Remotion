import cairocffi as C, numpy as np, math, json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, features
W,H=1080,1920; FPS=30; TAU=math.tau
sin,cos,pi=math.sin,math.cos,math.pi
def hx(h,a=1):
    h=h.lstrip('#');return (int(h[0:2],16)/255,int(h[2:4],16)/255,int(h[4:6],16)/255,a)
def cl(x,a=0,b=1):return max(a,min(b,x))
def sm(x):x=cl(x);return x*x*(3-2*x)
def ramp(t,a,d=.5):return sm((t-a)/d)
def pop(t,a,d=.45):
    x=cl((t-a)/d)
    return .002 if x<=0 else 1+2.2*(x-1)**3+1.2*(x-1)**2
def lerp(a,b,k):return a+(b-a)*k
def tri(x):x=x%2;return x if x<1 else 2-x
import random as _r
_h={}
def rnd(i,s=0):
    k=(i,s)
    if k not in _h:_h[k]=_r.Random(i*7919+s*104729+17).random()
    return _h[k]
_c={}
def sprite(s,size,col,stroke=None,sw=0,maxw=None):
    k=(s,size,col,stroke,sw,maxw)
    if k in _c:return _c[k]
    f=ImageFont.truetype('Mukta.ttf',size)
    lines=[s]
    if maxw:
        lines=[];cur=''
        for w in s.split():
            n=(cur+' '+w).strip()
            if f.getlength(n)>maxw and cur:lines.append(cur);cur=w
            else:cur=n
        lines.append(cur)
    lh=int(size*1.3);w=int(max(f.getlength(l) for l in lines))+2*sw+20;h=lh*len(lines)+2*sw+int(size*.35)
    im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im)
    for i,l in enumerate(lines):
        d.text((w/2,sw+i*lh),l,font=f,fill=col,anchor='ma',stroke_width=sw,stroke_fill=stroke,language='hi')
    a=np.asarray(im).astype(np.float32);al=a[...,3:]/255
    b=np.dstack([a[...,2:3]*al,a[...,1:2]*al,a[...,0:1]*al,a[...,3:]]).astype(np.uint8).copy()
    st=C.ImageSurface.format_stride_for_width(C.FORMAT_ARGB32,w)
    sf=C.ImageSurface(C.FORMAT_ARGB32,w,h,bytearray(b.tobytes()),st);_c[k]=(sf,w,h);return _c[k]
class G:
    def __init__(s):s.sf=C.ImageSurface(C.FORMAT_RGB24,W,H);s.c=C.Context(s.sf)
    def fill(s,col,a=1):s.c.set_source_rgba(*hx(col,a));s.c.fill()
    def stroke(s,col,w=6,a=1):
        s.c.set_line_width(w);s.c.set_line_cap(1);s.c.set_line_join(1);s.c.set_source_rgba(*hx(col,a));s.c.stroke()
    def fs(s,f,st='#2b1d14',w=7):s.c.set_source_rgba(*hx(f));s.c.fill_preserve();s.stroke(st,w)
    def rr(s,x,y,w,h,r):
        c=s.c;r=max(0,min(r,w/2,h/2));c.new_sub_path();c.arc(x+w-r,y+r,r,-pi/2,0);c.arc(x+w-r,y+h-r,r,0,pi/2);c.arc(x+r,y+h-r,r,pi/2,pi);c.arc(x+r,y+r,r,pi,1.5*pi);c.close_path()
    def circ(s,x,y,r):s.c.new_sub_path();s.c.arc(x,y,max(r,.01),0,TAU)
    def ell(s,x,y,a,b):
        c=s.c;c.save();c.translate(x,y);c.scale(max(a,.01),max(b,.01));c.new_sub_path();c.arc(0,0,1,0,TAU);c.restore()
    def poly(s,p,close=True):
        s.c.move_to(*p[0]);[s.c.line_to(*q) for q in p[1:]]
        if close:s.c.close_path()
    def grad(s,c0,c1,y0=0,y1=H):
        g=C.LinearGradient(0,y0,0,y1);g.add_color_stop_rgba(0,*hx(c0));g.add_color_stop_rgba(1,*hx(c1));s.c.set_source(g)
    def glow(s,x,y,r,col,a=.5):
        g=C.RadialGradient(x,y,0,x,y,r);g.add_color_stop_rgba(0,*hx(col,a));g.add_color_stop_rgba(1,*hx(col,0));s.c.set_source(g);s.circ(x,y,r);s.c.fill()
    def text(s,t,x,y,size,col='#ffffff',stroke=None,sw=0,k=1,a=1,maxw=None,rot=0):
        if k<=0 or a<=0:return
        sf,w,h=sprite(t,size,col,stroke,sw,maxw);c=s.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.set_source_surface(sf,-w/2,-h/2);c.paint_with_alpha(a);c.restore()
    def tag(s,t,x,y,size=54,bg='#ffd23f',fg='#1b1b1b',k=1,rot=0):
        if k<=0:return
        sf,w,h=sprite(t,size,fg);c=s.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);s.rr(-w/2-24,-h/2+2,w+48,h-6,26);s.fs(bg,'#1b1b1b',6);c.set_source_surface(sf,-w/2,-h/2+6);c.paint();c.restore()
    def arrow(s,x0,y0,x1,y1,col,w=12,a=1):
        an=math.atan2(y1-y0,x1-x0);s.c.move_to(x0,y0);s.c.line_to(x1,y1);s.stroke(col,w,a)
        for d in(2.5,-2.5):s.c.move_to(x1,y1);s.c.line_to(x1+w*2.6*cos(an+d),y1+w*2.6*sin(an+d));s.stroke(col,w,a)
    def flame(s,x,y,h,t,i=0):
        for sc,co in((1,'#ff7a1a'),(.68,'#ffb31a'),(.38,'#6fd3ff')):
            hh=h*sc*(1+.13*sin(t*17+i*2.1));ww=h*.33*sc;sw=8*sin(t*11+i)
            s.c.move_to(x-ww,y);s.c.curve_to(x-ww*1.2,y-hh*.45,x-ww*.2+sw,y-hh*.55,x+sw,y-hh);s.c.curve_to(x+ww*.3+sw,y-hh*.55,x+ww*1.2,y-hh*.45,x+ww,y);s.c.close_path();s.fill(co)
    def puff(s,x,y,r,a=.6,col='#ffffff'):
        for dx,dy,q in((0,0,1),(-.7,.25,.7),(.7,.2,.75),(.1,-.55,.7)):s.circ(x+dx*r,y+dy*r,q*r)
        s.fill(col,a)
    def thermo(s,x,y,h,frac,label,col='#ff4b3e',k=1):
        c=s.c;c.save();c.translate(x,y);c.scale(k,k)
        s.rr(-24,-h,48,h+20,24);s.fs('#ffffff','#1b1b1b',7);s.circ(0,30,46);s.fs(col,'#1b1b1b',7)
        s.rr(-11,-h*frac+10*(1-frac)-4,22,h*frac+20,11);s.fill(col)
        for i in range(6):s.c.move_to(24,-h*i/6-14);s.c.line_to(38,-h*i/6-14);s.stroke('#1b1b1b',4)
        c.restore();s.tag(label,x,y-h-62,56,k=k)
    def seetu(s,x,y,k,t,mood='ok',talk=0):
        """mascot: a small pressure cooker with a face"""
        c=s.c;c.save();c.translate(x,y);c.scale(k,k);c.rotate(.04*sin(t*3));b=4*sin(t*6)
        for sx in(-1,1):
            c.move_to(sx*60,95);c.line_to(sx*64,135);s.stroke('#2b1d14',13);s.ell(sx*76,140,26,12);s.fill('#2b1d14')
            c.move_to(sx*112,20);c.curve_to(sx*160,20,sx*165,-10-20*sin(t*5),sx*172,-50-22*sin(t*5+sx));s.stroke('#2b1d14',13);s.circ(sx*172,-54-22*sin(t*5+sx),17);s.fs('#ffd9a8')
        s.rr(-118,-50,236,150,46);s.fs('#e8483f')
        s.rr(-100,-34,26,100,13);s.fill('#ffffff',.3)
        c.move_to(-128,-46);c.curve_to(-110,-118,110,-118,128,-46);c.close_path();s.fs('#c9d3dc')
        s.rr(-17,-142+b,34,44,9);s.fs('#3b3f46')
        if mood=='steam' or talk>.6:s.puff(0,-172+b,20+6*sin(t*9),.8)
        bl=.12 if (t%3.1)<.12 else 1
        for sx in(-1,1):
            s.ell(sx*42,0,26,30*bl);s.fs('#ffffff',w=5);s.ell(sx*42+5*sin(t*1.3),3,12,14*bl);s.fill('#1b1b1b')
            s.ell(sx*80,38,17,10);s.fill('#ff9d8f',.9)
        if mood=='shock':s.ell(0,56,17,20);s.fill('#5a1410')
        else:
            o=8+20*talk;c.move_to(-28,44);c.curve_to(-20,44+o*1.7,20,44+o*1.7,28,44);c.close_path();s.fs('#5a1410',w=5)
        c.restore()
def chunks(line,a,b,n=4):
    w=line.split();out=[];i=0
    while i<len(w):
        j=min(len(w),i+n)
        if 0<len(w)-j<2:j=len(w)
        for q in range(i+1,j):
            if w[q-1][-1] in '।?!':j=q;break
        out.append(' '.join(w[i:j]));i=j
    tot=sum(len(o) for o in out);t=a;r=[]
    for o in out:d=(b-a)*len(o)/tot;r.append((t,t+d,o));t+=d
    return r
class Video:
    def __init__(s,name):
        s.n=name;d=json.load(open(name+'.json'));s.T=d['T'];s.end=d['end'];s.S=[x[0] for x in s.T]+[s.end]
        s.cap=[c for l,(a,b) in zip(d['lines'],s.T) for c in chunks(l,a,b)]
        import soundfile as sf
        x,sr=sf.read(name+'_vo.wav');h=sr//FPS;m=len(x)//h;e=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1));s.env=e/e.max()
    def talk(s,t):i=int(t*FPS);return float(s.env[i]) if i<len(s.env) else 0
    def beat(s,t):
        for i in range(len(s.T)-1,-1,-1):
            if t>=s.S[i]-.1:return i,t-s.S[i]
        return 0,t
    def caption(s,g,t):
        for a,b,o in s.cap:
            if a<=t<b+.12:cur=(a,o)
        try:a,o=cur
        except UnboundLocalError:return
        g.text(o,540,1500,84,'#ffffff','#141414',12,k=.85+.15*pop(t,a,.18),maxw=900)
def run(name,draw):
    v=Video(name);g=G()
    if len(sys.argv)>1 and sys.argv[1]=='still':
        ims=[]
        for i in range(len(v.T)):
            for f in(.35,.85):
                t=lerp(v.T[i][0],v.T[i][1],f);frame(g,v,draw,t);b=np.frombuffer(g.sf.get_data(),np.uint8).reshape(H,W,4)[...,2::-1]
                ims.append(Image.fromarray(b.copy()).resize((360,640)))
        n=len(ims);c=7;sh=Image.new('RGB',(c*360,-(-n//c)*640))
        for i,m in enumerate(ims):sh.paste(m,(i%c*360,i//c*640))
        sh.save(name+'_sheet.jpg',quality=85);return
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr0 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p {name}_tmp.mp4'.split(),stdin=subprocess.PIPE)
    for i in range(int(v.end*FPS)):frame(g,v,draw,i/FPS);p.stdin.write(bytes(g.sf.get_data()))
    p.stdin.close()
    if p.wait()==0:os.rename(name+'_tmp.mp4',name+'_v.mp4');print(name,'done')
def frame(g,v,draw,t):
    c=g.c;c.identity_matrix();c.reset_clip();draw(g,v,t);c.identity_matrix();c.reset_clip();v.caption(g,t)
    g.text('@ScienceKiSeeti',540,1390,34,'#ffffff',None,0,a=.55)
    g.sf.flush()
