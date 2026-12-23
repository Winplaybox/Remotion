from audio import *
import sys
def ding(f=880):n=int(.5*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*8)*.45
def buzz(d=.45):n=int(d*SR);t=np.arange(n)/SR;return np.sign(np.sin(2*np.pi*115*t))*.28*env(n,.01,.1)
def thud():n=int(.25*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(120*t-140*t*t))*np.exp(-t*18)*.9
def key():n=int(.05*SR);return bp(R.normal(size=n),1500,6000)*np.exp(-np.arange(n)/SR*90)*.9
def scratch(d=.35):n=int(d*SR);return bp(R.normal(size=n),900,5000)*env(n,.01,.25)*.7
def engine(d,f=24):
    n=int(d*SR);t=np.arange(n)/SR;ph=(t*f)%1;return (np.sin(2*np.pi*70*t)*.8+bp(R.normal(size=n),80,700)*.9)*np.exp(-ph*4)*env(n,.03,.18)
def grind(d=.5):n=int(d*SR);t=np.arange(n)/SR;return bp(np.sign(np.sin(2*np.pi*95*t))+R.normal(size=n)*.8,300,3000)*(.55+.45*np.sign(np.sin(2*np.pi*17*t)))*env(n,.02,.08)*.6
def crowd(d):n=int(d*SR);return bp(R.normal(size=n),350,2200)*env(n,.08,d*.6)*(.8+.2*np.sin(np.arange(n)/SR*31))*.8
def boing(f=280,d=.32):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+f*1.1*t*t))*np.exp(-t*9)*.6
X={'kamal':(233,118,[0,3,-2,5],lambda S:[(S[0]+2.6,buzz(),1),(S[1]+.2,whoosh(1.4),.8),(S[2]+2.8,ding(),.7),(S[2]+3.5,ding(1040),.7),(S[3]+.5,whoosh(),.7),(S[4]+2.6,ding(),.9),(S[5]+1.6,buzz(.3),.7),(S[6]+1.2,key(),1),(S[6]+2.4,key(),1)]+[(S[6]+3.8+.11*i,key(),.9) for i in range(8)]+[(S[7]+.6,buzz(.25),.9),(S[7]+1.5,buzz(.25),.9),(S[7]+2.7,buzz(.25),.9),(S[8]+1.2,ding(660),.8),(S[8]+1.5,ding(660),.8),(S[9]+.5,whoosh(),.8)]),
'muse':(196,96,[0,7,5,-2],lambda S:[(S[0]+.2,ding(660),.6),(S[0]+2.6,whoosh(),.8),(S[1]+.5,popp(),.8)]+[(S[2]+1+.12*i,key(),.8) for i in range(10)]+[(S[3]+.5+.9*i,popp(500+150*i),.8) for i in range(4)]+[(S[4]+.8,buzz(.3),.7),(S[4]+3.6,ding(),.9),(S[5]+1,popp(),.8),(S[5]+1.6,popp(700),.8),(S[6]+.4,ding(),.7),(S[7]+1.6,popp(400),.9),(S[7]+2.2,popp(500),.9),(S[7]+2.8,popp(600),.9),(S[8]+1.8,key(),1),(S[9]+.4,ding(990),.7)]),
'spin':(147,124,[0,0,5,7],lambda S:[(S[0]+.1,whoosh(1.1),.9),(S[0]+1.2,thud(),1),(S[0]+1.25,whoosh(.6),.9),(S[2]+.8,whoosh(1.2),.7),(S[2]+2.2,whoosh(.8),.7),(S[3]+.2,whoosh(2),.8),(S[4]+1.9,thud(),1),(S[4]+1.95,scratch(),.9),(S[5]+.9,thud(),.9),(S[6]+.9,thud(),1),(S[6]+.95,scratch(.5),1),(S[7]+.6,popp(300),.8),(S[7]+1.5,popp(400),.8),(S[7]+2.4,popp(500),.8),(S[8]+.4,ding(),.7)]),
'boundary':(208,120,[0,4,-3,5],lambda S:(lambda L:[(0,crowd(2.6),.9),(S[0]+.52*L(0),thud(),1),(S[0]+.52*L(0),buzz(.35),.8),(S[1]+.1,whoosh(),.7),(S[1]+.5*L(1),popp(),.8),(S[2]+.2*L(2),whoosh(.6),.7)]+[(S[2]+L(2)*(.34+.22*(i+.5)),popp(420+160*i),1) for i in range(3)]+[(S[3]+.3*L(3)+.37*i,boing(260+50*i),.8) for i in range(4)]+[(S[4]+.05,buzz(.3),.8),(S[4]+.42*L(4),thud(),1),(S[4]+.56*L(4)+.3,key(),1),(S[4]+.8*L(4),buzz(.4),.9),(S[5]+.08*L(5),whoosh(.9),.7),(S[5]+.38*L(5),thud(),.9),(S[5]+.45*L(5),ding(),.7),(S[6]+.27*L(6),popp(400),.8),(S[6]+.5*L(6),popp(500),.8),(S[6]+.66*L(6),popp(620),.8),(S[6]+.86*L(6),ding(990),.8),(S[7]+.05,whoosh(.6),.9),(S[7]+.34*L(7),whoosh(.9),.7),(S[7]+.52*L(7),ding(),.8),(S[7]+.7*L(7),thud(),1),(S[7]+.86*L(7),buzz(.4),.9),(S[7]+.87*L(7),crowd(1.2),.7),(S[8]+.02,popp(),.8),(S[8]+.52*L(8),popp(640),.8),(S[9]+.05,boing(300),.7),(S[9]+.68*L(9),ding(880),.7),(S[9]+.84*L(9),ding(660),.7)])(lambda i:(S+[D])[i+1]-S[i]-.22)),
'startstop':(174,112,[0,5,3,-2],lambda S:[(0,engine(1.8),1),(S[0]+1.7,thud(),1),(S[1]+.05,engine(S[2]-S[1]-.2,34),.4),(S[2]+.52*(S[3]-S[2])+.5,ding(),.7),(S[2]+.71*(S[3]-S[2])+.5,ding(1040),.7),(S[3],engine(.28*(S[4]-S[3])+.35,26),.8),(S[3]+.28*(S[4]-S[3])+.35,thud(),.9),(S[4]+.02,ding(990),.7),(S[4]+.2*(S[5]-S[4]),key(),1),(S[4]+.33*(S[5]-S[4]),whoosh(.5),.8),(S[4]+.52*(S[5]-S[4]),engine(1.9,30),.9),(S[5]+.5,grind(.6),.7),(S[5]+1.3,grind(.6),.7),(S[6]+.2,popp(400),.8),(S[6]+.22*(S[7]-S[6]),whoosh(.8),.7),(S[6]+.62*(S[7]-S[6]),ding(660),.8),(S[7]+.1,popp(),.8),(S[7]+.58*(S[8]-S[7]),buzz(.2),.5),(S[8]+.7,ding(),.7),(S[8]+1.4,buzz(.25),.7)]+[(S[9]+.9*i+.05,key(),1) for i in range(3)])}
n=sys.argv[1];root,bpm,seq,fx=X[n]
d=json.load(open(n+'.json'));D=d['end'];S=[a for a,b in d['T']];N=int(D*SR)
v,sr=sf.read(n+'_vo.wav');v=np.interp(np.arange(N)/SR,np.arange(len(v))/sr,v,right=0)
mix=v+music(D,root,bpm,seq)*.13
for t,x,g in fx(S):
    i=int(t*SR);m=max(0,min(len(x),N-i));mix[i:i+m]+=x[:m]*g*.36
sf.write(n+'_mix.wav',mix/np.abs(mix).max()*.95,SR)
