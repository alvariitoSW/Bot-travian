# python mon/monta6.py salida [borrador] — corta y une «Más mundo»
import subprocess as sp,sys,os
sys.path.insert(0,'/home/user/t/mon')
from edl6 import C,E,TOT,MEZ
o=sys.argv[1];lento='borrador' not in sys.argv;D='/tmp/seg6/';os.makedirs(D,exist_ok=True);L=[]
for n,f,a,d,ex in C:
    s=f'{D}{n}.mp4';ok=f=='negro' or os.path.exists(f)
    key=repr((f,a,d,ex,lento));kf=s+'.k'
    if ok and os.path.exists(s) and os.path.exists(kf) and open(kf).read()==key and (f=='negro' or os.path.getmtime(s)>os.path.getmtime(f)):L.append(f"file '{s}'");continue
    z=ex.get('zoom');v=''
    if f=='negro' or not ok:
        if not ok:print('falta',n,f)
        ent=['-f','lavfi','-i',f'color=c={"black" if f=="negro" else "0x402020"}:s=1920x1080:r=24'];v=f'trim=end_frame={d},'
    else:
        ent=['-i',f];v=f'trim=start_frame={a}:end_frame={a+d},setpts=PTS-STARTPTS,'
        if ex.get('lento'):v+=f"setpts=PTS*{ex['lento']},minterpolate=fps=24:mi_mode=blend,"
        if not ex.get('lleno'):
            if z:v+=f"crop=iw/{z[0]}:ih/{z[0]}:(iw-iw/{z[0]})*{z[1]}:(ih-ih/{z[0]})*{z[2]},"
            v+='scale=1920:816:flags=lanczos,'
            if ex.get('eq'):v+=ex['eq']+','
            if ex.get('tiembla'):
                k=ex['tiembla'];v+=f"scale=1968:836,crop=1920:816:'24+{k}*sin(n*2.3)*exp(-n/9)':'10+{k*.6}*sin(n*3.1+1)*exp(-n/9)',"
            if ex.get('fade'):v+=ex['fade'].format(u=d-(ex.get('fo',10)))+','
            v+='pad=1920:1080:0:132,'
    v+=f'tpad=stop_mode=clone:stop=80,trim=end_frame={d},setsar=1,format=yuv420p';fc=['-vf',v]
    if ex.get('carta'):ent+=['-loop','1','-framerate','24','-t','8','-i','/home/user/t/tit/carta6.png'];q=ex['carta'];fc=['-filter_complex',f'[0:v]{v}[a];[1:v]fade=in:st={q}:d=0.7:alpha=1,fade=out:st={q+2.4}:d=0.7:alpha=1[b];[a][b]overlay=0:0:shortest=0,trim=end_frame={d},format=yuv420p']
    sp.run(['ffmpeg','-v','error','-y',*ent,*fc,'-r','24','-c:v','libx264','-preset','veryfast','-crf','12' if lento else '24',s],check=True);open(kf,'w').write(key);L.append(f"file '{s}'")
open(D+'l.txt','w').write('\n'.join(L))
sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'l.txt','-i',MEZ,'-map','0:v','-map','1:a','-c:v','libx264','-preset','fast' if lento else 'ultrafast','-crf','20' if lento else '27','-maxrate','10M','-bufsize','20M','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o],check=True)
print(sp.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',o],capture_output=True,text=True).stdout,TOT)
