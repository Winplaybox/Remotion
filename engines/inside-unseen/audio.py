"""python3 audio.py <episode> -> <episode>_mix.wav  (cinematic bed + effects, all synthesised) """
import numpy as np,soundfile as sf,json,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;R=np.random.default_rng(3)
def flt(x,a,b=None,k='band',o=2):return sosfilt(butter(o,[a,b] if b else a,k,fs=SR,output='sos'),x)
def N_(d):return R.normal(size=int(d*SR))
def tt(d):return np.arange(int(d*SR))/SR
def env(n,a,r):e=np.ones(n);A=max(1,int(a*SR));B=max(1,int(r*SR));e[:A]*=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return e
_ir=N_(1.6)*np.exp(-tt(1.6)*4);_ir=flt(_ir,300,6000);_ir/=np.sqrt((_ir**2).sum())
def verb(x,w=.35):y=np.concatenate([x,np.zeros(SR)]);return y+w*fftconvolve(y,_ir)[:len(y)]
def boom(f=48,d=1.4):t=tt(d);return verb((np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*18))/18*3))*np.exp(-t*3.2)+.25*flt(N_(d),60,400)*np.exp(-t*14)),.25)
def whoosh(d=.8,lo=300,hi=4000):n=int(d*SR);return verb(flt(N_(d),lo,hi)*np.sin(np.pi*np.arange(n)/n)**2.4,.3)*.6
def clank(f=900,d=.9):t=tt(d);x=sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*k) for a,r,k in[(1,1,9),(.7,2.76,12),(.5,5.4,18),(.35,8.9,26)]);x[:400]+=R.normal(size=400)*.8;return verb(x*.35,.4)
def tick(f=2600):t=tt(.05);return np.sin(2*np.pi*f*t)*np.exp(-t*120)*.5
def snap():return verb(np.concatenate([flt(N_(.5),900,9000)*np.exp(-tt(.5)*22),np.zeros(200)]),.5)+0
def twang(f=170,d=1.2):t=tt(d);return verb(np.sin(2*np.pi*f*t+4*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*5))*np.exp(-t*4)*.35,.4)
def screech(d):t=tt(d);f=1900+500*np.sin(2*np.pi*3*t)-500*t/d;return verb((.35*np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*np.cumsum(f*1.51)/SR))+flt(N_(d),1800,8000)*.7)*env(len(t),.02,.25),.3)*.45
def rumble(d,f=38):t=tt(d);return (flt(N_(d),30,160)*1.6+.3*np.sin(2*np.pi*f*t))*env(len(t),.4,.5)*.5
def wind(d):t=tt(d);return flt(N_(d),250,1600)*np.linspace(.15,1,len(t))**1.5*env(len(t),.1,.12)*.55
def scan(d=1.8):t=tt(d);return verb((np.sin(2*np.pi*np.cumsum(300+1500*(t/d)**2)/SR)*.14+flt(N_(d),2500,7500)*.16)*env(len(t),.25,.3),.5)
def riser(d):t=tt(d);return (np.sin(2*np.pi*np.cumsum(90+380*(t/d)**2)/SR)*.25+flt(N_(d),700,5000)*.25)*(t/d)**2
def fire(g=1):d=.5;t=tt(d);return (np.sin(2*np.pi*(62*t+20*(1-np.exp(-t*30))/30*4))*np.exp(-t*9)+flt(N_(d),80,1400)*np.exp(-t*13)*.9)*.55*g
def hiss(d,lo=2500,hi=9000):return flt(N_(d),lo,hi)*env(int(d*SR),.15,.3)*.3
def hum(d,f=60):t=tt(d);return (np.sin(2*np.pi*f*t)*.4+.2*np.sin(2*np.pi*2*f*t)+.1*np.sin(2*np.pi*3*f*t)+flt(N_(d),200,900)*.12)*env(len(t),.4,.5)*.5
def bed(D,root,bpm,seq):
    n=int(D*SR);t=np.arange(n)/SR;o=np.zeros(n+SR*2);bar=240/bpm
    for i in range(int(D/bar)+1):
        c=root*2**(seq[i%len(seq)]/12);m=int(bar*1.15*SR);x=np.arange(m)/SR;e=env(m,.5,.7);j=int(i*bar*SR)
        if j>=n:break
        p=sum(np.sin(2*np.pi*c*r*x*(1+dt)+k)*a for k,(r,a,dt) in enumerate([(1,.5,0),(1,.3,.004),(1.5,.25,-.003),(2,.22,.002),(3,.08,.003)]))*e*.22;L=min(m,len(o)-j);o[j:j+L]+=p[:L]
    st=60/bpm/2
    for k in range(int(D/st)):
        c=root*2**((seq[int(k*st/bar)%len(seq)])/12)*[2,2,3,2,4,2,3,2][k%8];m=int(.3*SR);x=np.arange(m)/SR;j=int(k*st*SR);o[j:j+m]+=np.sin(2*np.pi*c*x+1.2*np.sin(2*np.pi*c*x)*np.exp(-x*20))*np.exp(-x*13)*.12
        if k%4==0:m=int(.35*SR);x=np.arange(m)/SR;o[j:j+m]+=np.sin(2*np.pi*(46*x+3.2*(1-np.exp(-x*30))))*np.exp(-x*11)*.42
        if k%2:m=int(.05*SR);o[j:j+m]+=flt(R.normal(size=m),6000,12000)*np.exp(-np.arange(m)/SR*90)*.12
    return o[:n]
def elevator(T,D):
    tc,tr,ts=T[2]+1.15,T[4]+3.55,T[6]+1.15
    return [(.4,snap(),1.2),(.45,twang(),.9),(.42,boom(),.9),(.6,wind(3.8),.8),(T[1]-.15,whoosh(),.8),(T[1]+.5,scan(1.9),.9)]+[(T[1]+2.2+.22*i,clank(1500+90*i,.35),.28) for i in range(6)]+[(T[1]+4.0,clank(700),.4),(tc-1.0,riser(1.0),.8),(tc,snap(),1.3),(tc+.03,boom(),1),(tc+.06,twang(140),.9),(tc+.2,wind(tr-tc-.3),.75)]+[(tc+(tr-tc)*(i/38)**.5,tick(1500+22*i),.35) for i in range(6,38)]+[(tr-.6,riser(.6),.6),(tr,clank(420,1.3),1.1),(tr+.02,boom(60),.8),(T[5]+.2,whoosh(1.0),.7),(T[5]+2.4,clank(1000,.5),.6),(T[6]+.02,screech(ts-T[6]+.2),.9),(T[6]+.02,rumble(ts-T[6]+.5),.9),(ts,boom(42,1.8),1.2),(ts+.05,clank(300,1.4),.7),(T[8],whoosh(.6),.5)]
def escalator(T,D):
    return [(0,hum(D,58),.32),(T[1]-.2,whoosh(1),.9),(T[1]+.2,scan(2.2),.9),(T[1]+1.9,boom(),.7),(T[2]+.4,whoosh(.7),.5),(T[3]+.1,whoosh(1.1),.7),(T[3]+2.1,clank(1200,.4),.45),(T[3]+2.5,clank(900,.4),.45),(T[4]+1.0,boom(70,.8),.5),(T[5]+.3,whoosh(1.2),.7),(T[5]+1.6,boom(55,1),.6)]+[(T[6]+.4+.24*i,clank(2100+(i%3)*160,.16),.16) for i in range(16)]+[(T[7]+.4,whoosh(1),.8),(T[7]+1.5,clank(380,1),.7),(T[7]+1.5,boom(50),.6)]+[(T[7]+.3+.33*i,clank(520,.3),.2) for i in range(9)]+[(T[8]-.1,whoosh(1.1),.8),(T[9],whoosh(.6),.5)]
def engine(T,D):
    w=json.load(open('engine.json'))['C'];w1=next(c for c in w if c[2]=='One,')[0];w4=next(c for c in w if c[2]=='two.')[0];dw=(w4-w1)/3
    K=[[0,-2700],[3.6,-560],[T[2]+.1,360],[T[3]-.15,534],[T[3]+.15,541],[T[4]-.25,712],[T[4]+.3,721],[T[5]-.1,742],[T[6]-.2,898],[T[7]-.15,1078],[w1,1440],[w1+dw,1620],[w1+2*dw,1800],[w4,1980],[T[8],1980+360*(T[8]-w4)],[T[9],4900],[D+.5,6400]]
    ts=np.linspace(0,D,20000);th=np.interp(ts,*zip(*K));ev=[]
    for q in range(-15,36):
        a=q*180
        if a<th[0] or a>th[-1]:continue
        t=float(np.interp(a,th,ts));solo=T[2]-.3<t<T[7]
        if not solo:ev.append((t,fire(),.8))
    return ev+[(0,boom(),.8),(T[1]-.15,whoosh(),.8),(T[1]+1.0,scan(1.8),.9),(T[2],whoosh(.8),.5),(T[2]+.3,hiss(2.6,500,3500),.7),(T[3],clank(800,.3),.4),(T[3]+.4,riser(T[4]-T[3]-.5),.8),(T[4]+.22,snap(),1.0),(T[4]+.3,boom(44,1.8),1.3),(T[4]+.3,rumble(4.5),.7),(T[6]-.1,clank(700,.3),.4),(T[6]+.2,hiss(3.0,700,5000),.7),(T[7]-.1,whoosh(1),.7),(T[8],whoosh(1),.7),(T[8]+.6,rumble(D-T[8]-.8,50),.6),(T[9],whoosh(.6),.5)]
def blip(f=1200,d=.16):t=tt(d);return verb(np.sin(2*np.pi*f*t)*np.exp(-t*26)*.5,.35)
def zap(d=1.4):t=tt(d);return verb((flt(N_(d),3000,9000)*(np.sin(2*np.pi*31*t)>.4)*.35+.2*np.sin(2*np.pi*np.cumsum(500+900*t/d)/SR))*env(len(t),.05,.4),.4)*.6
def bubbles(d,g=1):
    o=np.zeros(int(d*SR)+SR)
    for t0 in np.sort(R.uniform(0,d,int(d*15))):
        f=R.uniform(260,900);x=tt(.07);j=int(t0*SR);o[j:j+len(x)]+=np.sin(2*np.pi*(f*x+f*4*x*x))*np.exp(-x*45)*R.uniform(.2,.6)
    return verb(o,.25)*g
def thud(f=90):t=tt(.25);return (np.sin(2*np.pi*f*t)*np.exp(-t*22)+flt(N_(.25),100,900)*np.exp(-t*50)*.5)*.7
def phone(T,D):
    c=json.load(open('phone.json'))['C'];w=lambda s:next(x[0] for x in c if x[2].lower().startswith(s));tap=w('it pulls')-.25;op=w('and the app opens');nose=T[9]+1.0
    return [(0,boom(),.8),(.05,thud(),.9),(1.0,thud(80),.6),(2.0,thud(80),.6),(T[1]-.1,whoosh(.9),.7),(T[1]+.1,zap(1.6),.7),(T[2]-.15,whoosh(),.8),(T[2]+.3,scan(1.8),.9),(T[2]+1.6,whoosh(1.4,200,2500),.8)]+[(T[2]+1.9+.3*i,clank(1500+200*i,.3),.25) for i in range(4)]+[(T[3]+.05+.035*i,tick(1300+60*i),.4) for i in range(14)]+[(T[3]+.65+.02*i,tick(900+35*i),.35) for i in range(29)]+[(T[3]+1.9,riser(1.3),.4),(T[4]-.1,whoosh(1),.7),(tap,thud(75),1.1),(tap+.05,zap(1.8),.9),(T[5]-.1,boom(44,1.6),.9),(T[5]-.2,whoosh(1),.6)]+[(T[6]+.1+.0431*i,tick(700+(i%29)*70),.42) for i in range(66)]+[(T[6]+2.9,riser(.6),.6),(T[6]+3.5,blip(1568,.4),1.0),(T[6]+3.5,boom(58),.6),(T[7]-.5,whoosh(.7),.7),(op,blip(880,.3),.8),(op+.09,blip(1320,.4),.8),(T[8]-.1,whoosh(.8),.6)]+[(q,thud(60),.7) for q in(T[8]+.55,T[8]+2.4,T[8]+3.15,T[8]+3.85)]+[(T[8]+2.45,blip(220,.3),.6),(T[9]-.1,whoosh(1.0),.7),(nose,thud(85),1),(nose+.12,blip(880,.3),.8),(nose+.21,blip(1320,.4),.8)]
def fridge(T,D):
    return [(0,boom(),.8),(0,hum(D,50),.45),(T[1]-.15,whoosh(),.8),(T[1]+.3,scan(2.0),.9),(T[2]-.1,whoosh(1),.6),(T[2]+1.4,hiss(3.2,3000,9000),.8),(T[2]+3.6,snap(),.6),(T[3]-.1,whoosh(.8),.5),(T[3],bubbles(T[5]-T[3]),.9),(T[4]+1.0,riser(1.6),.4),(T[5]-.1,whoosh(1),.7),(T[5]+1.4,rumble(2.6,50),.9),(T[5]+2.0,riser(1.2),.5),(T[6]-.1,whoosh(1.1),.7),(T[6]+1.6,wind(2.6),.6),(T[7]-.1,whoosh(1),.6),(T[7]+1.4,bubbles(1.4),.5),(T[8]-.1,whoosh(1.1),.7),(T[8]+2.4,boom(55,1),.6),(T[9]-.1,whoosh(.7),.6),(T[9]+.4,clank(600,.5),.35)]+[(T[5]+.35+.72*i,thud(70),.8) for i in range(5)]
def gearbox(T,D):
    c=json.load(open('gearbox.json'))['C'];w=lambda s:next(x[0] for x in c if s in x[2].lower());hold=w('and it freezes');lock=T[6]+.15
    whirr=lambda d,f,g=1:(sum(np.sin(2*np.pi*f*k*tt(d)+k)/k for k in(1,2,3))*(.6+.4*np.sin(2*np.pi*9*tt(d)))*.12+flt(N_(d),400,1800)*.10)*env(int(d*SR),.15,.25)*g
    return [(0,boom(),.8),(0,whirr(T[1]-.9,92),1.1)]+[(.1+.111*i,tick(1500+(i%3)*160),.16) for i in range(33)]+[(T[1]-1.05,whoosh(),.8),(T[1]-.7,scan(1.4),.9)]+[(w(q),clank(f,.4),.3) for q,f in(('one sun',700),('planets around',950),('and a ring',500))]+[(T[2]-.1,whoosh(.9),.7),(T[2],rumble(1.6,55),.6),(T[2]+.2,whirr(hold-T[2]-.2,110),1.0),(w('the sun')-.15,whoosh(.7),.6),(T[3]-.1,whoosh(.9),.6),(hold-.45,screech(.7),.5),(hold+.2,clank(320,1.1),.9),(hold+.2,boom(56),.8),(T[4]-.1,whoosh(.8),.6),(hold+.3,whirr(T[5]-hold,84),1.1)]+[(T[4]+.139*i,tick(1200+(i%3)*140),.2) for i in range(int((T[5]-T[4])/.139))]+[(w('one turn out')+.8,clank(1200,.5),.5),(T[5]-.1,whoosh(.9),.7),(T[5]+1.0,hiss(1.5,900,5000),.8),(T[5]+1.2,riser(lock-T[5]-1.35),.6),(lock-.12,clank(380,1.2),1.0),(lock-.1,boom(50),1.0),(T[6]+.6,whirr(T[7]-T[6]-.7,132),1.1),(T[6]+1.0,whoosh(1),.5),(T[7]-.1,whoosh(.9),.7),(T[7]+.35,screech(.5),.35),(T[7]+.65,clank(420,.9),.7),(T[7]+.7,whirr(T[8]-T[7]-.8,74),1.1),(w("that's reverse"),boom(46),.8),(T[8]-.1,whoosh(1.4),.9),(T[8]+.6,rumble(D-T[8]-.7,52),.7),(T[9]-.05,whoosh(.6),.5)]
def crinkle(d=.5,g=1):
    o=np.zeros(int(d*SR)+SR//4)
    for t0 in np.sort(R.uniform(0,d,int(d*70))):x=flt(R.normal(size=int(.012*SR)),2500,11000)*np.exp(-np.arange(int(.012*SR))/SR*380)*R.uniform(.3,1);j=int(t0*SR);o[j:j+len(x)]+=x
    return verb(o,.15)*g
def coin(f=3300):t=tt(.5);return verb(sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*k)*a for a,r,k in[(1,1,11),(.6,1.52,15),(.4,2.41,22)])*.3,.3)
def vending(T,D):
    c=json.load(open('vending.json'))['C'];w=lambda s:next(x[0] for x in c if s in x[2].lower());mot,tF,tS,tR,pay,shk=w('and a motor'),w('and drops')-.35,w('catches'),w('it falls')-.25,w('money back'),w("don't shake")
    mtr=lambda d,g=1:(np.sign(np.sin(2*np.pi*118*tt(d)))*.05+np.sin(2*np.pi*236*tt(d))*.10+flt(N_(d),500,2600)*.10*(.6+.4*np.sin(2*np.pi*22*tt(d))))*env(int(d*SR),.06,.12)*g
    land=lambda q:[(q,thud(80),1.1),(q,crinkle(.3),.9)]
    return [(0,mtr(.95),1.6),(.75,crinkle(.5),1.1),(.95,twang(260,.7),.5),(.9,boom(52),.7)]+[(shk+.08*i,thud(65+8*(i%2)),.55) for i in range(12)]+[(T[1]-.12,whoosh(),.8),(T[1]+.3,scan(1.5),.9),(w('a steel spiral')-.1,twang(320,.9),.35),(T[2]-.1,whoosh(.6),.6),(T[2]+.12,coin(),.9),(T[2]+.34,coin(2900),.8),(T[2]+.44,blip(1400,.15),.5),(mot-.05,whoosh(.6),.5),(mot,mtr(T[3]-mot-.05),1.7),(T[3]-.1,whoosh(.7),.6),(T[3]+.15,mtr(w('by one gap')+.35-T[3]),1.5),(w('by one gap')+.4,clank(1500,.3),.4),(tF,crinkle(.4),1.0),(tF+.1,whoosh(1,250,2200),.6)]+land(tF+1.18)+[(T[5]-.1,whoosh(.6),.5),(T[5]-.05,mtr(tS-T[5]+.05),1.5),(tS-.1,crinkle(.5),1.1),(tS,twang(240,.7),.45),(tS+.5,boom(46),.6),(T[6]-.1,whoosh(1.1),.8),(T[6]+1.0,zap(1.8),.9),(T[6]+1.0,hum(T[7]-T[6]-1.0,120),.5),(T[7]-.1,whoosh(.6),.5),(T[7]+1.02,zap(.5),.8),(T[7]+1.02,blip(1320,.3),.9)]+land(T[7]+1.45)+[(w('no break')-.05,whoosh(.6),.5),(w('no break')+.1,blip(240,.3),.9),(w('no break')+.4,blip(190,.4),.9),(T[8],mtr(tR-T[8]+.2),1.7),(tR,crinkle(.4),1.0),(tR+.1,whoosh(1,250,2200),.6),(tR+.78,blip(1320,.3),.8)]+land(tR+.88)+[(pay-.6,whoosh(.6),.6)]+[(pay+.05+.17*i,coin(3000+240*i),.9) for i in range(4)]+[(T[9]-.1,whoosh(1.1),.8),(T[9]+.3,boom(50),.5)]
def pour(d,g=1):return (flt(N_(d),350,2600)*.5+flt(N_(d),2600,9000)*.18)*env(int(d*SR),.12,.25)*(.8+.2*np.sin(2*np.pi*6.3*tt(d)))*.5*g+bubbles(d,.5)[:int(d*SR)]
def rush(d,g=1):t=tt(d);return verb((flt(N_(d),120,900)*1.1+flt(N_(d),900,5000)*.35)*np.interp(t/d,[0,.25,.75,1],[.1,1,.8,.05]),.25)*.6*g
def gurgle(d):
    t=tt(d);f=150+60*np.sin(2*np.pi*5.1*t)+90*(t/d);am=np.clip(np.sin(2*np.pi*(6*t+3.5*t*t/d)),0,1)**1.5
    return verb((np.sin(2*np.pi*np.cumsum(f)/SR)*.7+.35*np.sin(2*np.pi*np.cumsum(f*2.3)/SR)+flt(N_(d),200,1400)*.6)*am*env(len(t),.05,.4),.35)*.8
def toilet(T,D):
    c=json.load(open('toilet.json'))['C'];w=lambda s:next(x[0] for x in c if s in x[2].lower());fast,fill,gu,sm=w('but pour fast'),w('and water fills'),w('until the tube'),w('it blocks')
    return [(0,pour(2.3),1.2),(0,boom(),.7),(.5,rush(3.0),1.1),(3.2,gurgle(.8),.9),(T[1]-.12,whoosh(),.7),(T[1]+.75,scan(1.6),.9),(T[2]-.1,whoosh(.9),.6),(w('the drain climbs')-.1,riser(1.4),.5),(w('over a hump')+.25,blip(1100,.3),.8),(w('then drops'),whoosh(.8,200,2200),.7),(T[3]-.05,whoosh(.6),.4),(T[3]+.25,pour(.9),.7),(T[3]+1.2,bubbles(1.6),.6),(w('no flush'),blip(230,.35),.9),(fast-.1,whoosh(.6),.6),(fast,pour(T[6]-fast),.85),(fill,rush(T[5]-fill+.3),1.0),(fill+.1,bubbles(3.0),1.0),(T[5]-.1,boom(44,1.6),1.0),(T[5],rush(T[6]-T[5]+.4),1.0),(w("that's a siphon"),boom(52),.7),(T[6]-.1,whoosh(.8),.6),(T[6],rush(1.4),1.1),(gu+.15,gurgle(1.9),1.5),(gu+.2,bubbles(2.0),.8),(T[7]-.1,whoosh(.7),.5),(T[7]+.32,clank(620,.6),.8),(T[7]+.42,thud(70),1),(T[7]+.45,rush(3.0),1.4),(T[8]-.1,whoosh(.8),.5),(T[8]-.1,pour(1.3),.5),(sm-.2,hiss(1.8,900,3500),.5),(sm+.3,boom(50),.5),(T[9]-.1,whoosh(.8),.6),(T[9]+1.0,whoosh(.7,200,1500),.5),(T[9]+1.68,thud(95),1.4),(T[9]+1.7,clank(300,.4),.35)]
def jet(T,D):
    c=json.load(open('jet.json'))['C'];w=lambda q,n=0:[x[0] for x in c if q in x[2].lower()][n];ign=w('add fuel')+.3
    def whine(d,f0,f1,g=1):t=tt(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)*.10+.06*np.sin(p*2.51)+.04*np.sin(p*3.98)+flt(N_(d),300,2600)*.16+flt(N_(d),60,300)*.35)*env(len(t),.12,.3)*g
    blow=lambda d,g=1:(flt(N_(d),400,3200)*.6+flt(N_(d),80,400)*.5)*env(int(d*SR),.25,.35)*.6*g
    burn=lambda d,g=1:(flt(N_(d),50,420)*1.1+flt(N_(d),420,2200)*.25*(.7+.3*np.sin(2*np.pi*13*tt(d))))*env(int(d*SR),.06,.3)*.7*g
    return [(0,whine(T[1],520,640),1.3),(0,boom(),.8),(.1,blow(T[1]-.2),.8),(T[1]-.12,whoosh(),.8),(T[1],whine(T[2]-T[1],420,440),.6),(T[1]+.5,scan(1.5),.9),(T[2]-.1,whoosh(1),.7),(T[2],blow(T[3]-T[2]),1.4),(w("that's most")-.05,boom(46),1.0),(T[3]-.1,whoosh(.7),.6),(T[3],burn(1.3),.7),(T[3]+1.25,whoosh(.7),.6),(T[3]+1.35,whine(T[4]-T[3]-1.35,480,430),.9),(T[4]-.1,whoosh(1.1),.6),(T[4],whine(T[5]-T[4],600,1300),1.0),(T[4]+1.2,riser(T[5]-T[4]-1.2),.5)]+[(T[4]+1.0+.12*i,tick(900+70*i),.22) for i in range(24)]+[(T[5]+.05,hiss(.5),.8),(ign,snap(),.6),(ign+.03,boom(42,1.6),1.2),(ign,burn(T[7]-ign+.2),1.1),(T[6]+.15,whoosh(.8),.6),(w('than the melting')-.05,boom(50),.7),(T[7]-.1,whoosh(.8),.5),(T[7]+.1,burn(T[8]-T[7]),.45),(T[7]+.2,hiss(T[8]-T[7]-.3,1800,8000),1.3)]+[(w('from tiny')+.07*i,blip(900+90*i,.12),.25) for i in range(8)]+[(w('a blanket'),boom(58),.6),(T[8]-.1,whoosh(.9),.7),(T[8],whine(T[9]-T[8],460,620),1.1),(w('one long'),clank(420,.9),.6),(w('the fan',1),boom(50),.7),(T[9]-.05,whoosh(.7),.6),(T[9],burn(1.0),.5),(T[9]+.7,whoosh(1.4,200,2600),1.0),(T[9]+.6,whine(D-T[9]-.7,380,300),.7),(T[9]+.6,blow(D-T[9]-.7),.7),(w('window'),blip(660,.4),.7)]
def nozzle(T,D):
    c=json.load(open('nozzle.json'))['C'];w=lambda q,n=0:[x[0] for x in c if q in x[2].lower()][n];cov,lift,slip,shut=w('and gas covers')+.75,w('so the suction'),w('and the lever'),w('valve shut')-.15
    gas=lambda d,g=1:(flt(N_(d),180,1100)*.6+flt(N_(d),1100,5200)*.22)*env(int(d*SR),.12,.06)*(.85+.15*np.sin(2*np.pi*11*tt(d)))*.55*g
    sip=lambda d,g=1:flt(N_(d),1600,4200)*env(int(d*SR),.2,.15)*(.7+.3*np.sin(2*np.pi*7*tt(d)))*.3*g
    fill=lambda d:(np.sin(2*np.pi*np.cumsum(170+420*(tt(d)/d)**1.6)/SR)*.16+flt(N_(d),300,1500)*.35)*env(int(d*SR),.2,.1)
    return [(0,gas(T[2]-.1),.9),(0,boom(),.7),(.3,fill(T[1]-.6),.8),(T[1]-.12,whoosh(),.8),(T[1]+.1,scan(1.3),.9),(w('hole')-.05,blip(1320,.35),.8),(T[2]-.1,whoosh(.6),.6),(T[2]+.1,clank(700,.35),.5),(T[2]+.15,gas(shut-T[2]-.15),1.0),(w('a narrow')-.1,whoosh(.7),.5),(w('a narrow')+.1,riser(1.0),.35),(w('that makes'),sip(1.3),1.3),(T[3]-.1,whoosh(.6),.5),(T[3],sip(3.0),1.6),(T[4]-.1,whoosh(.8),.6),(T[4]+.05,fill(cov-T[4]),1.2),(T[4]+.2,bubbles(1.9),.6),(cov-.05,blip(300,.4),1.0),(cov,boom(50),.8),(T[5]-.1,whoosh(.6),.5),(lift,riser(T[6]-lift),.6),(w('this rubber'),twang(120,.8),.45),(T[6]-.1,whoosh(.6),.5),(T[6]+.45,clank(1500,.4),.6),(slip+.1,clank(800,.5),.7),(slip+.15,screech(.35),.18),(T[7]-.1,whoosh(.5),.5),(shut-.5,riser(.45),.5),(shut,clank(430,1.1),1.5),(shut,thud(80),1.5),(shut,snap(),.8),(shut+.02,boom(44,1.5),1.0),(w('even if')+.25,thud(120),.5),(T[8]-.1,whoosh(1.0),.6),(w('just a straw'),whoosh(.8),.5),(T[9]-.1,whoosh(.9),.7),(T[9]+1.25,clank(620,.35),.6),(T[9]+1.27,thud(110),.8)]
def diff(T,D):
    c=json.load(open('diff.json'))['C'];w=lambda q,n=0:[x[0] for x in c if q in x[2].lower()][n];eng,skd,cut,add,roll,ice=w('but one engine'),w('a tire'),w('in two'),w('and add'),w('and the small gears roll'),w('put a wheel')
    road=lambda d,g=1:(flt(N_(d),60,420)*.9+flt(N_(d),420,1600)*.18)*env(int(d*SR),.2,.2)*.5*g
    motor=lambda d,f0,f1,g=1:(lambda p:(np.sin(p)+.6*np.sin(2*p+.4)+.35*np.sin(3*p)+.2*np.sin(4.02*p))*.13*(.8+.2*np.sin(p/2)))(2*np.pi*np.cumsum(np.linspace(f0,f1,int(d*SR)))/SR)*env(int(d*SR),.15,.2)*g
    mesh=lambda a,b,st,f=1500,g=.2:[(a+st*i,tick(f+(i%4)*130),g) for i in range(int((b-a)/st))]
    return [(0,road(T[1]),1.0),(0,motor(T[1],62,70),.9),(0,boom(),.7),(eng-.1,whoosh(.9),.7),(eng+.1,motor(1.6,80,110),.9),(T[1]-.1,whoosh(.7),.6),(T[1],road(T[2]-T[1]),.9),(skd-.6,screech(T[2]-skd+.5),1.1),(skd+.1,rumble(1.4,46),.7),(T[2]-.1,whoosh(.6),.6),(cut,snap(),1.1),(cut+.02,clank(620,1.0),1.0),(add-.05,whoosh(.6),.7),(add+.45,clank(300,1.3),1.2),(add+.45,boom(48),1.0),(add+.65,scan(1.5),.9),(T[3]-.1,whoosh(1),.7),(T[3],motor(T[4]-T[3],70,76),1.0),(w('this big ring'),clank(520,.6),.5),(w('small gears along'),clank(900,.4),.4),(T[4]-.1,whoosh(.8),.5),(T[4],motor(T[5]-T[4],76,76),.6),(w('those gears')+.1,blip(700,.3),.6),(w('they just'),whoosh(.6),.4),(T[5]-.1,whoosh(.9),.6),(T[5],road(T[6]-T[5]),.8),(w('slows'),motor(1.4,84,58),.7),(roll-.1,whoosh(.6),.5),(roll,boom(54),.6)]+mesh(T[3]+.3,T[4],.096,1100,.18)+mesh(roll,T[6],.11,1900,.34)+[(T[6]-.1,whoosh(1),.7),(T[6],road(T[7]-T[6]),1.0),(T[6]+.1,riser(1.8),.45),(T[6]+1.9,blip(1320,.35),.8),(T[7]-.1,whoosh(1),.7),(T[7]+.1,boom(44),.8),(ice+.4,motor(T[8]-ice-.3,60,190),1.3),(ice+.5,hiss(T[8]-ice-.4,900,5200),1.0),(T[8]-.1,whoosh(.7),.5),(T[8],motor(T[9]-T[8],185,185),.55),(T[8]+.1,blip(230,.45),1.0),(w('and so do')-.1,whoosh(.7),.5),(w('and so do')+.4,boom(42),.7),(T[9]-.1,whoosh(.9),.7),(T[9],motor(D-T[9]-.3,150,200),.9),(T[9],hiss(D-T[9]-.3,900,5200),.8)]
CFG={'diff':(48.9,104,[0,5,-4,-2],diff),'nozzle':(51.9,102,[0,-3,4,-1],nozzle),'jet':(46.25,106,[0,-4,3,-2],jet),'toilet':(55,104,[0,4,-3,2],toilet),'vending':(49,108,[0,5,-3,2],vending),'gearbox':(43.65,100,[0,3,5,-2],gearbox),'phone':(51.9,100,[0,-2,3,-4],phone),'fridge':(46.2,90,[0,5,3,-2],fridge),'elevator':(55,92,[0,0,-4,-2],elevator),'engine':(49,104,[0,3,-4,-2],engine),'escalator':(58.3,96,[0,-3,-5,2],escalator)}
if __name__=='__main__':
    for n in sys.argv[1:]:
        root,bpm,seq,fx=CFG[n];d=json.load(open(n+'.json'));D=d['end'];T=[a for a,b in d['T']];N=int(D*SR);v,sr=sf.read(n+'_vo.wav');v=np.interp(np.arange(N)/SR,np.arange(len(v))/sr,v,right=0);v/=np.abs(v).max()
        act=np.convolve(np.abs(v)>.02,np.ones(9600)/9600,'same');duck=1-.35*np.clip(act*2,0,1)
        f=np.zeros(N)
        for t,x,g in fx(T,D):
            i=max(0,int(t*SR));m=min(len(x),N-i)
            if m>0:f[i:i+m]+=x[:m]*g
        mix=v*.9+duck*(bed(D,root,bpm,seq)*.42+f*.40);mix=np.tanh(mix*1.1);k=int(.3*SR);mix[-k:]*=np.linspace(1,0,k);sf.write(n+'_mix.wav',mix/np.abs(mix).max()*.93,SR);print(n,'speech rms',round(float(np.sqrt((v**2).mean())),3),'bg rms',round(float(np.sqrt(((duck*(f*.4))**2).mean())),3))
