import numpy as np,soundfile as sf,json,subprocess,sys
from scipy.signal import butter,sosfilt
SR=48000;R=np.random.default_rng(5)
def bp(x,a,b):return sosfilt(butter(3,[a,b],'band',fs=SR,output='sos'),x)
def env(n,a,r):e=np.ones(n);A=int(a*SR);B=int(r*SR);e[:A]=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return e
def whistle(d):n=int(d*SR);t=np.arange(n)/SR;return (bp(R.normal(size=n),3000,9000)*.5+.25*np.sin(2*np.pi*np.cumsum(2350+60*np.sin(2*np.pi*7*t))/SR))*env(n,.12,.35)
def sizzle(d):n=int(d*SR);x=bp(R.normal(size=n),2500,11000)*.35;x*=.6+.4*np.interp(np.arange(n),np.arange(0,n+600,600),R.random(n//600+2)[:len(np.arange(0,n+600,600))]);return x*env(n,.05,.4)
def popp(f=520):n=int(.12*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*34)*.5
def whoosh(d=.7):n=int(d*SR);return bp(R.normal(size=n),500,3500)*np.sin(np.pi*np.arange(n)/n)**2*.6
def hum(d):n=int(d*SR);t=np.arange(n)/SR;return (.4*np.sin(2*np.pi*100*t)+.25*np.sin(2*np.pi*200*t+.4)+.12*np.sin(2*np.pi*300*t))*env(n,.1,.4)
def fan(d):n=int(d*SR);t=np.arange(n)/SR;return bp(R.normal(size=n),150,1400)*(.6+.4*np.sin(2*np.pi*9*t))*.6*env(n,.2,.5)
def click():n=int(.05*SR);t=np.arange(n)/SR;return (bp(R.normal(size=n),1500,7000)*1.2+.4*np.sin(2*np.pi*900*t))*np.exp(-t*120)
def rr_(i):return (i*137)%260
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
C.update({
'doodh':(233,106,[0,-5,-3,2],lambda S:[(S[0]+2.6,sizzle(2),.6),(S[2]+1.8,popp(700),.8),(S[2]+2.6,popp(600),.8),(S[3]+1.3,popp(420),.7),(S[4]+.4,whoosh(1),.5)]+[(S[4]+1+.35*i,popp(480+60*i),.5) for i in range(7)]+[(S[5]+.8,popp(260),.9),(S[6]+.4,whoosh(1.6),.9),(S[6]+2.6,sizzle(2.4),.9),(S[7]+.5,popp(800),.7),(S[8]+.4,popp(700),.7)]),
'pyaaz':(208,100,[0,3,-4,-2],lambda S:[(.5,popp(300),.8),(S[1]+1.8,whoosh(1.1),.9),(S[2]+2.1,popp(520),.7),(S[2]+3.6,popp(720),.7),(S[3]+.3,whoosh(.35),1.2),(S[3]+1.2,popp(260),1),(S[4]+.5,sizzle(1.2),.4),(S[4]+2,whoosh(1.2),.8),(S[5]+1.6,popp(900),.6),(S[5]+2.1,popp(1000),.6),(S[7]+.6,whoosh(.35),1),(S[8]+.4,popp(700),.7)]),
'popcorn':(277,118,[0,-3,-5,2],lambda S:[(.6,popp(420),.8),(S[1]+1,whoosh(),.8),(S[2]+.8,popp(240),.9),(S[2]+1.3,popp(240),.9),(S[3]+.4,sizzle(3),.35),(S[4]+.1,popp(900),1),(S[4]+1.5,sizzle(3),.55),(S[5]+.1,popp(200),1.6),(S[5]+.15,whoosh(1.2),1.2)]+[(S[6]+.4+.33*i,popp(300+rr_(i)),.9) for i in range(9)]+[(S[7]+1.6,sizzle(2.2),.5)]+[(S[8]+.3*i,popp(350+rr_(i+4)),.8) for i in range(9)]),
'microwave':(196,110,[0,5,3,-2],lambda S:[(0,hum(3.4),.5),(S[0]+2.4,popp(240),1),(S[1]+.2,hum(3),.45),(S[2]+1.2,popp(600),.7),(S[2]+2.4,popp(420),.7),(S[3],hum(4),.6),(S[4]+1.2,popp(500),.5),(S[4]+1.6,popp(620),.5),(S[4]+2,popp(560),.5),(S[5]+1.5,popp(300),.9),(S[7]+1.9,popp(260),.8),(S[8]+.1,popp(1200),.6),(S[8]+.5,popp(1200),.6)]),
'induction':(220,120,[0,-2,-4,3],lambda S:[(0,hum(3),.35),(.4,sizzle(2.4),.35),(S[1]+1.6,whoosh(1),.9),(S[2]+.8,popp(420),.7),(S[3]+.6,whoosh(1.2),.6),(S[4]+1.2,whoosh(1.4),.7),(S[5]+2,sizzle(2.4),.5),(S[6]+3,popp(240),1),(S[7]+1.5,popp(220),1.2),(S[7]+2.2,popp(900),.7),(S[8]+.3,popp(700),.7)]),
'namak':(262,98,[0,5,-3,-5],lambda S:[(.8,sizzle(.8),.4),(S[0]+2.3,popp(900),.8),(S[1]+.5,popp(240),1),(S[2]+.4,whoosh(1),.9),(S[3]+.3,popp(620),.7),(S[3]+1.4,popp(400),.7),(S[4]+.2,whoosh(1.2),.6)]+[(S[5]+.5+.5*i,popp(450+70*i),.6) for i in range(6)]+[(S[7]+1.6,sizzle(1.4),.4),(S[7]+2.8,popp(900),.9),(S[8]+.4,popp(600),.7)]),
'fridge':(185,108,[0,3,-2,-4],lambda S:[(0,hum(2),.5),(.9,popp(240),1),(S[1]+.3,whoosh(),.7),(S[1]+2.6,sizzle(1.4),.4),(S[2]+1,popp(500),.7),(S[2]+2,whoosh(1),.9),(S[3]+1.5,whoosh(1.4),.5),(S[4]+.3,hum(3.6),.7),(S[4]+1.4,popp(200),1),(S[5]+.6,sizzle(3),.35),(S[6]+.7,whoosh(.8),1),(S[7]+1.2,popp(260),.8),(S[8]+.4,popp(700),.7)]),
'pankha':(247,102,[0,-3,2,-5],lambda S:[(0,fan(4),.5),(S[0]+3.6,popp(520),.8),(S[1]+.3,whoosh(1),.6),(S[1]+3,popp(240),1),(S[2]+.2,hum(3.2),.55),(S[2]+2.4,popp(420),.6),(S[3]+2,whoosh(.9),1),(S[4]+1.4,popp(330),.7),(S[5]+.3,whoosh(1.5),1.2),(S[5]+2.2,sizzle(1.6),.35),(S[6]+.8,popp(620),.6),(S[6]+1.5,popp(740),.6),(S[6]+2.2,popp(860),.6),(S[7]+1.2,popp(240),1),(S[7]+2.2,popp(900),.8),(S[8],fan(2.2),.45),(S[8]+1.7,click(),1.2),(S[9]+.3,click(),1),(S[9]+1.2,click(),1),(S[9]+2,click(),1),(S[9]+2.7,click(),1)]),
'led':(208,116,[0,4,-3,5],lambda S:[(.05,click(),1.2),(.2,hum(2.6),.4),(S[0]+2.2,sizzle(1.4),.4),(S[1]+1.6,whoosh(1),.7),(S[1]+3.6,popp(900),.8),(S[2]+.6,hum(3.4),.6),(S[2]+2.6,sizzle(2),.35),(S[3]+.4,whoosh(.6),1),(S[3]+3.4,popp(800),.8)]+[(S[4]+1.2+.5*i,popp(560+80*i),.55) for i in range(7)]+[(S[5]+.2,popp(260),1),(S[6]+1,whoosh(.8),.8),(S[6]+3,popp(1000),.8),(S[7]+1.6,popp(700),.8),(S[8]+2.2,sizzle(1.8),.5),(S[8]+3.4,popp(220),1.2),(S[9]+.4,click(),1.2)]),
'ac':(233,114,[0,-5,4,-2],lambda S:[(0,fan(3.6),.4)]+[(.25+.6*i,popp(620+70*(i%3)),.8) for i in range(6)]+[(S[1]+.3,whoosh(.9),.8),(S[1]+1.7,popp(900),.6),(S[2]+.2,fan(3),.55),(S[2]+3.1,popp(520),.8),(S[2]+3.6,popp(640),.8),(S[2]+4.1,popp(760),.8),(S[3]+.5,whoosh(1.2),.8),(S[3]+2.8,hum(2),.5),(S[4]+.3,popp(240),1),(S[4]+1.6,popp(200),1.1),(S[4]+3.5,whoosh(1.6),.7),(S[5]+.9,click(),1.3),(S[5]+1.9,popp(880),.8),(S[6]+1.5,click(),1.2),(S[6]+2.2,click(),1.2)]),
'thermos':(196,108,[0,3,5,-4],lambda S:[(0,whoosh(.6),1.1),(1.5,popp(260),1),(S[1]+.6,popp(500),.7),(S[1]+2.2,whoosh(1.8),1),(S[2]+.4,popp(420),.7),(S[2]+.8,popp(470),.7),(S[2]+1.6,popp(210),1.1),(S[3]+.8,whoosh(.6),.8)]+[(S[3]+2.4+.45*i,popp(980+60*i),.6) for i in range(5)]+[(S[4]+.2,popp(300),1),(S[4]+2.2,sizzle(2.4),.45),(S[5]+1.8,whoosh(1),.9),(S[5]+2.8,popp(720),.8),(S[6]+.3,popp(620),.7),(S[6]+2,click(),1.3),(S[6]+2.3,click(),1.3)]),
'taala':(220,118,[0,-4,5,-2],lambda S:[(.05,click(),1.3),(.35,click(),1.3),(.65,click(),1.3),(S[0]+.75,whoosh(1.1),1)]+[(S[0]+1.9+.17*i,click(),1.1) for i in range(5)]+[(S[1]+.6,popp(420),.9),(S[1]+1.7,whoosh(.6),.6),(S[1]+3.15,popp(190),1.4),(S[2]+.1,whoosh(1.5),.6)]+[(S[2]+.5+.24*i,click(),1.2) for i in range(5)]+[(S[2]+1.8,popp(880),.9),(S[2]+3,click(),1.5),(S[2]+3.5,popp(700),1),(S[3]+.1,whoosh(.6),.7),(S[3]+1.6,popp(300),.9),(S[3]+2.9,popp(180),1.4)]+[(S[4]+.6+.3*i,popp(520+70*i),.7) for i in range(5)]+[(S[5]+.1,whoosh(1.2),.8),(S[5]+2.5,popp(330),.9),(S[5]+3.3,whoosh(.8),.8),(S[5]+4.1,popp(230),1)]+[(S[6]+.1+.13*i,click(),1.1) for i in range(7)]+[(S[6]+1.7,popp(500),.8)]),
'matka':(247,104,[0,5,-3,3],lambda S:[(.12+.42*i,popp(560+90*(i%3)),.8) for i in range(5)]+[(S[0]+2.2,popp(860),.8),(S[1]+.1,whoosh(.8),1),(S[1]+1.4,popp(420),.7)]+[(S[1]+2.6+.4*i,popp(640+60*i),.7) for i in range(5)]+[(S[2]+.3,sizzle(1.8),.4),(S[2]+2.2,popp(300),.9)]+[(S[2]+3+.45*i,whoosh(.35),.8) for i in range(5)]+[(S[3]+.1,whoosh(1),.7)]+[(S[3]+2.6+.26*i,popp(900-70*i),.6) for i in range(7)]+[(S[3]+5.2,click(),1.4),(S[4],sizzle(5),.55),(S[4]+1.2,popp(230),1.1),(S[4]+3.2,popp(260),.8),(S[4]+3.9,popp(220),.8),(S[5]+.5,whoosh(1.1),.9),(S[5]+1.6,whoosh(1.4),.9),(S[5]+2.4,popp(820),.9),(S[6]+.3,sizzle(1.4),.3),(S[6]+1,popp(660),.7),(S[6]+2.1,popp(1000),.9),(S[6]+3,popp(760),.8)]),
'barf':(262,120,[0,4,-3,5],lambda S:[(.02,whoosh(.35),1.2),(.3,popp(170),1.6),(.4,sizzle(.9),.5),(.75,popp(520),.7),(S[0]+1.75,whoosh(.5),.8),(S[0]+2.9,popp(190),1.3)]+[(S[1]+.1+.32*i,click(),1) for i in range(8)]+[(S[1]+1,popp(300),.8),(S[2]+.35,whoosh(1.3),.7)]+[(S[2]+1+.14*i,popp(620+70*i),.45) for i in range(6)]+[(S[2]+2.4+.08*i,popp(900+40*i),.5) for i in range(7)]+[(S[3]+.9,sizzle(1.3),.3),(S[3]+1.1,popp(700),.9),(S[3]+3,whoosh(1.2),1),(S[3]+4.3,popp(880),.8),(S[4]+.3,hum(2.4),.3),(S[4]+1,popp(230),1.2)]+[(S[4]+1.9+.24*i,click(),1.5) for i in range(5)]+[(S[4]+3.25,popp(150),1.8),(S[4]+3.27,sizzle(.7),1.1),(S[5]+.1,whoosh(1.2),.5),(S[5]+.9,popp(760),.8),(S[5]+1.9,sizzle(1.6),.3),(S[5]+2.5,popp(420),.8),(S[5]+3.6,popp(560),.8),(S[6]+.2,popp(500),.8),(S[6]+2.3,popp(660),1),(S[6]+2.7,click(),1.3),(S[6]+3.4,click(),1.3)]),
'bottle':(208,112,[0,-3,5,2],lambda S:[(.02,popp(240),1.3)]+[(.3+.34*i,popp(560+80*(i%4)),.7) for i in range(6)]+[(S[0]+2.4,popp(210),1.2),(S[1]+.6,whoosh(1.4),.9),(S[1]+.9,sizzle(1.2),.35),(S[1]+2.2,whoosh(.7),.9),(S[1]+3.2,popp(860),.9),(S[2]+.1,popp(330),1),(S[2]+1.2,whoosh(1.6),.7)]+[(S[2]+1.4+.3*i,popp(800+50*i),.4) for i in range(8)]+[(S[3]+.3+.36*i,click(),.9) for i in range(8)]+[(S[3]+3.5,popp(260),1.4),(S[4],popp(150),1.7),(S[4]+.05,whoosh(.4),1.1),(S[4]+1.2,sizzle(1.8),.45)]+[(S[5]+.5+.4*i,popp(420+60*(i%3)),.5) for i in range(6)]+[(S[5]+3.2,whoosh(1),1),(S[5]+4.3,popp(820),1),(S[6]+.15,whoosh(.7),1.1),(S[6]+.85,popp(220),1.2),(S[6]+1.8,popp(760),.7),(S[7]+.2,popp(560),.7),(S[7]+1.3,whoosh(.5),.8)]+[(S[7]+2.3+.17*i,popp(640+80*i),.6) for i in range(7)]),
})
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
