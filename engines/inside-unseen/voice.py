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
'phone':('am_michael',1.08,[
"Press your phone as hard as you like. The touch screen can't feel it.",
"What it feels is a tiny theft.",
"Under the glass hides a grid so thin, you look right through it.",
"Columns, then rows. And every crossing holds a little pocket of electric charge.",
"Your finger conducts electricity. So when it lands, it pulls some of that charge away.",
"The crossings right under it go weak.",
"A chip checks the whole grid over a hundred times a second, and finds the middle of the dip.",
"That's your tap. And the app opens.",
"But wear a wool glove, and the charge stays put. To your phone, you're not there.",
"Send this to someone who types with their nose in winter."]),
'fridge':('am_michael',1.08,[
"Leave your fridge open on a hot day, and your kitchen gets hotter.",
"Because a fridge doesn't make cold. It carries heat out.",
"Follow the liquid inside. It squeezes through a thin tube, and its pressure crashes.",
"So it starts to boil. Freezing cold, and boiling.",
"Boiling needs heat. And it steals that heat from your food.",
"Now it's a gas. This pump crushes it, and it gets hot.",
"Hotter than your kitchen. So in the outside coils, the heat pours into the room.",
"The gas turns back to liquid, and goes around again.",
"So the warm air behind your fridge? Some of that heat was in your milk.",
"Be honest. What's the oldest thing in yours?"]),
'gearbox':('am_michael',1.08,[
"An automatic car changes gear. But its gears never let go of each other.",
"One sun gear. Planets around it. And a ring around them all.",
"The engine spins the sun. Your speed depends on which part you stop.",
"Squeeze a band around the ring, and it freezes.",
"Now the planets crawl around it. Three engine turns, one turn out.",
"To go faster, oil squeezes these plates together.",
"They lock the ring to the sun, and it all spins as one.",
"Freeze the planets' frame instead, and the ring runs backwards. That's reverse.",
"Same gears. The car just picks which one to hold.",
"So, automatic or manual?"]),
'vending':('am_michael',1.08,[
"Your snack is stuck. Don't shake the machine. It may already know.",
"Behind the glass, every row sits in a steel spiral.",
"You pay, and a motor at the back turns your spiral.",
"One full turn moves every snack forward by one gap.",
"So the front one runs out of spiral, and drops.",
"But sometimes a corner catches, and it just hangs there.",
"Here's the secret. A curtain of invisible light crosses the bottom.",
"A falling snack breaks it. No break? The machine knows you got nothing.",
"So many machines keep turning until it falls. And if it never does, you get your money back.",
"Has one ever eaten your money?"]),
'toilet':('am_michael',1.08,[
"Pour a bucket into a toilet, and it flushes itself. No handle.",
"No motor. No power. So what's pulling?",
"Look behind the bowl. The drain climbs up, over a hump, then drops.",
"Add just a cup, and it dribbles over. No flush.",
"But pour fast, and water fills the whole tube. The air gets shoved out.",
"Now the water falling down the back drags the rest up and over. That's a siphon.",
"The bowl empties, until the tube gulps air. That's the gurgle.",
"Your handle does the same trick, with a whole tank at once.",
"And the water left behind? It blocks the smell from the sewer.",
"So, lid up or lid down when you flush?"]),
'jet':('am_michael',1.08,[
"Most of the air entering this jet engine never touches the fire.",
"About nine parts in ten go around it.",
"The giant fan throws that air out the back, and that's most of the push.",
"So why burn anything? Something has to spin the fan.",
"The rest goes down the middle, where rows of blades squeeze it tight.",
"Add fuel, and it burns nonstop.",
"Now the gas is hotter than the melting point of these blades.",
"So cooler air leaks from tiny holes, and wraps them like a blanket.",
"The gas spins the last wheels. One long shaft turns the fan.",
"Fire turns the fan. The fan moves you. Window, or aisle?"]),
'nozzle':('am_michael',1.08,[
"A gas pump can't see inside your tank. So how does it know when to stop?",
"The secret is a tiny hole, right at the tip.",
"Squeeze, and gas rushes through a narrow gap. That makes suction.",
"The suction sips air through the hole, up a thin tube.",
"Then the tank fills up, and gas covers the hole.",
"No more air. So the suction lifts this rubber disc instead.",
"The disc pulls up a pin, and the lever loses its grip.",
"A spring slams the valve shut. Click. Even if you're still squeezing.",
"No computer. Just a straw with its end covered.",
"Do you stop at the click, or add a little more?"]),
'diff':('am_michael',1.08,[
"In every turn, one wheel must outrun the other. But one engine drives both.",
"On one solid axle, a tire has to skid.",
"So cars cut the axle in two, and add this. The differential.",
"The engine turns this big ring, and the ring carries small gears along.",
"Going straight, those gears don't spin. They just push both sides.",
"But in a turn, the inside wheel slows down, and the small gears roll.",
"Whatever speed one wheel loses, the other one gains.",
"One weakness. Put a wheel on ice, and it takes all the spin.",
"The other one just sits there. And so do you.",
"Ever been stuck like that?"]),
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
