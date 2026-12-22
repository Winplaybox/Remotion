"""python3 voice.py <episode> -> <episode>.json (line times, caption chunks) + <episode>_vo.wav"""
import json,sys,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
# (spoken line, optional caption text when it differs)
S={
'elevator':('am_michael',1.08,[
"Every cable on this elevator just snapped. So why aren't these people falling?",
"Start with the cables. There are several, and usually any single one can hold the whole car.",
"But let's cut them all anyway.",
"The car drops, and it drags a loop of rope that spins this wheel. It's called the governor.",
"Fall about twenty percent too fast, and its weights swing out and jam the wheel.",
"The rope stops. The car doesn't. So the rope yanks a lever under the floor.",
"And steel wedges bite the rails.",
"The car locks itself in place. No power. No computer. Just the fall, stopping the fall.",
"So be honest. Elevator, or stairs?"]),
'engine':('am_michael',1.08,[
"This happens twenty-five times a second, right under your hood.",
"Let's make the engine see-through, and slow it way down.",
"A valve opens. The piston drops, and pulls in air and fuel.",
"The valve shuts. The piston squeezes that mix to about a tenth of its size.",
"Then, one spark.",
"The burning gas slams the piston down. That's the only stroke that makes power.",
"Another valve opens, and the piston pushes the exhaust out.",
"Four cylinders take turns. One, three, four, two. So one of them is always pushing.",
"And this twisted shaft turns all that up and down into spin. That spin moves your car.",
"What should we look inside next?"]),
'escalator':('am_michael',1.08,[
"Where do the stairs go, when an escalator swallows them?",
"They go right back under your feet. Upside down.",
"Every step is a link in one giant loop, like a bicycle chain.",
"Here's the clever part. Each step has two sets of wheels, on two separate tracks.",
"On the slope, those tracks hold every step perfectly level.",
"But at the top, the tracks shift, and the stairs melt into a flat floor.",
"Those grooves slide through a metal comb, so there's almost no gap to catch your shoe.",
"Then the step flips over, and rides back down in the dark.",
"So the step you're standing on was upside down, just moments ago.",
"Send this to someone who still jumps over the last step."]),
}
if __name__=='__main__':
    k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
    for n in sys.argv[1:]:
        vn,sp,L=S[n];out=[];T=[];C=[];t=0.12;SR=24000;out.append(np.zeros(int(t*SR)))
        for l in L:
            a,sr=k.create(l,voice=vn,speed=sp,lang='en-us')
            nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-400):nz[-1]+1200]
            d=len(a)/SR;T.append([t,t+d])
            w=l.split();ch=[];cur=[]
            for x in w:
                cur.append(x)
                if len(' '.join(cur))>15 or re.search(r'[.,?!]$',x):ch.append(' '.join(cur));cur=[]
            if cur:ch.append(' '.join(cur))
            i=1
            while i<len(ch):
                if ' ' not in ch[i] and ch[i-1][-1] not in '.,?!' and len(ch[i-1]+ch[i])<25:ch[i-1]+=' '+ch.pop(i)
                else:i+=1
            wt=[len(c)+(5 if c[-1] in '.?!' else 3 if c[-1]==',' else 0) for c in ch];s=t
            for c,g in zip(ch,wt):
                e=s+d*g/sum(wt);C.append([s,e,c]);s=e
            out+=[a,np.zeros(int(.16*SR))];t+=d+.16
        out.append(np.zeros(int(.7*SR)));sf.write(n+'_vo.wav',np.concatenate(out),SR)
        json.dump({'T':T,'C':C,'end':round(t+.7,3)},open(n+'.json','w'));print(n,round(t+.7,2),[round(x[0],2) for x in T])
