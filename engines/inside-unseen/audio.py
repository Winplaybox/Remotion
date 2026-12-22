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
CFG={'elevator':(55,92,[0,0,-4,-2],elevator),'engine':(49,104,[0,3,-4,-2],engine),'escalator':(58.3,96,[0,-3,-5,2],escalator)}
if __name__=='__main__':
    for n in sys.argv[1:]:
        root,bpm,seq,fx=CFG[n];d=json.load(open(n+'.json'));D=d['end'];T=[a for a,b in d['T']];N=int(D*SR);v,sr=sf.read(n+'_vo.wav');v=np.interp(np.arange(N)/SR,np.arange(len(v))/sr,v,right=0);v/=np.abs(v).max()
        act=np.convolve(np.abs(v)>.02,np.ones(9600)/9600,'same');duck=1-.35*np.clip(act*2,0,1)
        f=np.zeros(N)
        for t,x,g in fx(T,D):
            i=max(0,int(t*SR));m=min(len(x),N-i)
            if m>0:f[i:i+m]+=x[:m]*g
        mix=v*.9+duck*(bed(D,root,bpm,seq)*.42+f*.40);mix=np.tanh(mix*1.1);k=int(.3*SR);mix[-k:]*=np.linspace(1,0,k);sf.write(n+'_mix.wav',mix/np.abs(mix).max()*.93,SR);print(n,'speech rms',round(float(np.sqrt((v**2).mean())),3),'bg rms',round(float(np.sqrt(((duck*(f*.4))**2).mean())),3))
