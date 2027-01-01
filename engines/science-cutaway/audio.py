import numpy as np,soundfile as sf,json,subprocess,sys
from scipy.signal import butter,sosfilt
SR=48000;R=np.random.default_rng(5)
def bp(x,a,b):return sosfilt(butter(3,[a,b],'band',fs=SR,output='sos'),x)
def env(n,a,r):e=np.ones(n);A=int(a*SR);B=int(r*SR);e[:A]=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return e
def whistle(d):n=int(d*SR);t=np.arange(n)/SR;return (bp(R.normal(size=n),3000,9000)*.5+.25*np.sin(2*np.pi*np.cumsum(2350+60*np.sin(2*np.pi*7*t))/SR))*env(n,.12,.35)
def sizzle(d):n=int(d*SR);x=bp(R.normal(size=n),2500,11000)*.35;x*=.6+.4*np.interp(np.arange(n),np.arange(0,n+600,600),R.random(n//600+2)[:len(np.arange(0,n+600,600))]);return x*env(n,.05,.4)
def popp(f=520):n=int(.12*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*34)*.5
def whoosh(d=.7):n=int(d*SR);return bp(R.normal(size=n),500,3500)*np.sin(np.pi*np.arange(n)/n)**2*.6
def music(D,root,bpm,seq):
    n=int(D*SR);o=np.zeros(n+SR*2);st=60/bpm/2;k=0
    while k*st<D:
        ch=seq[(k//8)%len(seq)];f=root*2**((ch+[0,7,12,16,19,12,7,16][k%8])/12);m=int(.5*SR);t=np.arange(m)/SR;i=int(k*st*SR)
        o[i:i+m]+=(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*7)*.3
        if k%4==0:
            m=int(.22*SR);t=np.arange(m)/SR;o[i:i+m]+=np.sin(2*np.pi*(95*t*np.exp(-t*3)+30*t))*np.exp(-t*14)*.55
            m=int(.9*SR);t=np.arange(m)/SR;o[i:i+m]+=np.sin(2*np.pi*root/2*2**(ch/12)*t)*np.exp(-t*3)*.3
        if k%2:m=int(.04*SR);o[i:i+m]+=R.normal(size=m)*np.exp(-np.arange(m)/SR*110)*.09
        k+=1
    return o[:n]
C={'cooker':(220,104,[0,-4,3,-2],lambda S:[(0,whistle(2.2),.5),(S[1]+.1,whoosh(),.8),(S[2]+4.2,popp(),.7),(S[3]+1.4,popp(400),.6),(S[4]+1.2,popp(700),.7),(S[5]+3.9,popp(900),.8),(S[6]+3.1,whistle(3),.55),(S[8]+.1,popp(260),1),(S[8]+.4,popp(260),1)]+[(S[9]+.5+.45*i,popp(500+90*i),.7) for i in range(4)]),
'tawa':(247,112,[0,5,-3,2],lambda S:[(0,sizzle(4),.45),(S[1]+1.3,sizzle(2.2),.8),(S[1]+3.2,popp(300),.8),(S[1]+3.9,popp(800),.8),(S[2]+.9,whoosh(1.1),.9),(S[3]+2.4,sizzle(2),.5),(S[4]+.6,popp(),.7),(S[4]+3.6,popp(800),.7),(S[6]+.5,popp(600),.7),(S[7]+.7,popp(700),.8),(S[8],sizzle(4),.35),(S[8]+2.3,popp(900),.8)]),
'roti':(262,100,[0,-3,5,-5],lambda S:[(.2,whoosh(1.2),.7),(S[1]+.6,popp(300),.8),(S[1]+1.35,popp(300),.8),(S[2]+.5,popp(800),.7),(S[3]+.2,sizzle(4),.3),(S[4]+3.4,whoosh(1.5),.9),(S[5]+.8,whoosh(2),.6),(S[6]+.4,popp(500),.7),(S[7]+1.8,popp(240),1),(S[7]+1.9,sizzle(2.8),.35),(S[8]+.4,popp(700),.8)])}
if __name__=="__main__":
  for n,(root,bpm,seq,fx) in C.items():
      if len(sys.argv)>1 and n not in sys.argv[1:]:continue
      d=json.load(open(n+'.json'));D=d['end'];S=[a for a,b in d['T']];N=int(D*SR)
      v,sr=sf.read(n+'_vo.wav');v=np.interp(np.arange(N)/SR,np.arange(len(v))/sr,v,right=0)
      mix=v+music(D,root,bpm,seq)*.13
      for t,x,g in fx(S):
          i=int(t*SR);m=min(len(x),N-i)
          duck=.55 if len(x)>SR else .8
          mix[i:i+m]+=x[:m]*g*duck*.45
      sf.write(n+'_mix.wav',mix/np.abs(mix).max()*.95,SR)
