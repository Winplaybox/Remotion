"""python3 render.py <episode> still t1 t2 ...  -> <episode>_sheet.jpg ;  python3 render.py <episode> -> <episode>_v.mp4 (two workers)"""
import sys,json,base64,subprocess,threading,http.server,functools,io,time,os
from concurrent.futures import ProcessPoolExecutor
FPS=30;CH=os.environ.get('CHROME') or (sorted(__import__('glob').glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')) or [None])[-1]
HTML='''<!doctype html><style>@font-face{font-family:"Saira Condensed";font-weight:800;src:url(/node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-800-normal.woff2)}@font-face{font-family:"Saira Condensed";font-weight:700;src:url(/node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-700-normal.woff2)}</style><body><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module">import {run} from '/core.js';import ep from '/episodes/%s.js';const d=await (await fetch('/%s.json')).json();run(ep,d).catch(e=>{window.err=String(e.stack)})</script>'''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.startswith('/ep/'):
            n=s.path[4:];b=(HTML%(n,n)).encode();s.send_response(200);s.send_header('content-type','text/html');s.end_headers();s.wfile.write(b)
        else:super().do_GET()
def serve():
    h=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=h.serve_forever,daemon=True).start();return h.server_port
def page(p,port,n):
    b=p.chromium.launch(executable_path=CH,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page();g.on('console',lambda m:print('JS',m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0);g.on('pageerror',lambda e:print('ERR',e))
    g.goto(f'http://127.0.0.1:{port}/ep/{n}');g.wait_for_function('window.ready||window.err',timeout=120000);e=g.evaluate('window.err')
    if e:raise SystemExit(e)
    return b,g
def part(a):
    n,k,f0,f1=a
    from playwright.sync_api import sync_playwright
    port=serve();tmp=f'{n}_p{k}.tmp.mp4'
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','6M','-bufsize','12M','-r',str(FPS),tmp],stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b,g=page(p,port,n);t0=time.time()
        for f in range(f0,f1):
            ff.stdin.write(base64.b64decode(g.evaluate(f'shot({f/FPS})')))
            if (f-f0)%150==149:print(k,f-f0+1,round((time.time()-t0)/(f-f0+1),2),'s/frame',flush=True)
        b.close()
    ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'{n}_p{k}.mp4');return f'{n}_p{k}.mp4'
if __name__=='__main__':
    n=sys.argv[1];d=json.load(open(n+'.json'))
    if len(sys.argv)>2:
        from playwright.sync_api import sync_playwright
        from PIL import Image
        ts=[float(x) for x in sys.argv[3:]];port=serve()
        with sync_playwright() as p:
            b,g=page(p,port,n);im=[]
            for t in ts:
                s=time.time();im.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate(f'shot({t})')))).convert('RGB'));print(t,round(time.time()-s,2))
            b.close()
        c=min(5,len(im));w,h=(432,768);S=Image.new('RGB',(c*w,-(-len(im)//c)*h))
        for i,x in enumerate(im):S.paste(x.resize((w,h)),(i%c*w,i//c*h))
        S.save(n+'_sheet.jpg',quality=88);im[0].save(n+'_f0.jpg',quality=92)
    else:
        N=round(d['end']*FPS);K=2;e=[N*i//K for i in range(K+1)]
        with ProcessPoolExecutor(K) as x:P=list(x.map(part,[(n,i,e[i],e[i+1]) for i in range(K)]))
        open(n+'.txt','w').write(''.join(f"file '{q}'\n" for q in P))
        subprocess.check_call(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',n+'.txt','-c','copy',n+'_v.mp4']);print(n+'_v.mp4')
