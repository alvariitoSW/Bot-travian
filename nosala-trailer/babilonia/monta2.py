# corta y une: python monta2.py salida [borrador]
import subprocess as sp,sys,os
from edl import C,T,TOT
o=sys.argv[1];R='/home/user/t/rodaje2/';D='/tmp/seg2';os.makedirs(D,exist_ok=True);lento='borrador' not in sys.argv;L=[]
F={n:f for n,f,_,_ in T}
EQ=dict(p8='1.22',p9='1.2')
BL=dict(b1='fade=in:0:22',p1='fade=in:0:12',p8='fade=in:0:8',p9='fade=out:{u}:16',b4='fade=in:0:10',b7='fade=out:{u}:14')
for n,f,a,d in C:
    s=f'{D}/{n}.mp4';p=R+f+'.mp4'
    if os.path.exists(p):
        ent=['-i',p];v=f'trim=start_frame={a}:end_frame={a+d},setpts=PTS-STARTPTS,'
        if n!='fin':v+='scale=1920:816:flags=lanczos,'+(f'eq=gamma={EQ[n]}:saturation=1.04,' if n in EQ else '')
        if n in BL:q=BL[n].format(u=d-int(BL[n].split(':')[-1]));v+=q+','
        if n!='fin':v+='pad=1920:1080:0:132,'
    else:print('falta',n);ent=['-f','lavfi','-i','color=c=0x402020:s=1920x1080:r=24'];v=''
    v+=f'tpad=stop_mode=clone:stop=60,trim=end_frame={d},setsar=1,format=yuv420p'
    fc=['-vf',v]
    if n=='b1':ent+=['-loop','1','-framerate','24','-t','9','-i','/home/user/t/tit2/carta.png'];fc=['-filter_complex',f'[0:v]{v}[a];[1:v]fade=in:st=1.4:d=0.9:alpha=1,fade=out:st=5.2:d=0.9:alpha=1[b];[a][b]overlay=0:0:shortest=0,trim=end_frame={d},format=yuv420p']
    if os.path.exists(s) and os.path.exists(ent[1]) and os.path.getmtime(s)>os.path.getmtime(ent[1]) and '--todo' not in sys.argv and n not in sys.argv:L.append(f"file '{s}'");continue
    sp.run(['ffmpeg','-v','error','-y',*ent,*fc,'-r','24','-c:v','libx264','-preset','veryfast','-crf','12' if lento else '24',s],check=True);L.append(f"file '{s}'")
open(D+'/l.txt','w').write('\n'.join(L))
sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'/l.txt','-i','mezcla3.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','fast' if lento else 'ultrafast','-crf','21' if lento else '26','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o],check=True)
print(sp.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',o],capture_output=True,text=True).stdout,TOT)
