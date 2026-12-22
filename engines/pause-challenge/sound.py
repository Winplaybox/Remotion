"""Hook voice + looping music + whooshes at every near pass. Usage: sound.py <scene>"""
import sys,json,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','science-cutaway'))
from audio import *
from kokoro_onnx import Kokoro
W=os.environ.get('PC_WORK','/tmp/pc'); n=sys.argv[1]; d=json.load(open(n+'.json')); D=d['D']; N=int(D*SR)
v,sr=Kokoro(W+'/kokoro-v1.0.onnx',W+'/voices-v1.0.bin').create(d['say'],voice=d.get('voice','am_puck'),speed=1.08,lang='en-us')
v=np.interp(np.arange(int(len(v)/sr*SR))/SR,np.arange(len(v))/sr,v); print('voice %.2fs'%(len(v)/SR)); assert len(v)/SR<5
# 8 steps a bar; bpm chosen so whole bars fill the loop exactly
bars=5; bpm=bars*8*30/D; m=music(D*2,d['root'],bpm,d['seq'][:0] or d['seq'])
m=m[:N].copy(); m[:4800]*=np.linspace(0,1,4800)**.5; m[-2400:]*=np.linspace(1,.2,2400)
mix=m*.16; a=int(.15*SR); mix[a:a+len(v)]+=v[:N-a]*1.0; mix[a:a+len(v)]-=m[a:a+len(v)]*.05
def ding(f=1175): k=int(.45*SR); t=np.arange(k)/SR; return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*9)*.4
def add(t,x,g): i=max(0,int(t*SR)); k=min(len(x),N-i); mix[i:i+k]+=x[:k]*g
for p in d['peaks']: add(p-.35,whoosh(.7),.35)
add(d['hit'],ding(),.5); sf.write(n+'_mix.wav',mix/np.abs(mix).max()*.95,SR)
