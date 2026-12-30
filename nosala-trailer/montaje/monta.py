# corta y une: python monta.py salida [borrador]
import subprocess as sp,sys,os
from edl import C,E,TOT
o=sys.argv[1];R='/home/user/t/rodaje/';os.makedirs('/tmp/seg',exist_ok=True);L=[];lento='borrador' not in sys.argv
EQ=dict(n7='1.28',f3='1.38',n5='1.16',f2='1.12',h1='1.12')
BL=dict(t1='fade=in:0:14',n1='fade=in:0:6',g1='fade=in:0:20',n7='fade=out:{u}:10')
for n,a,d in C:
    f=R+('loma3/' if n in('l1','l2') else '')+n+'.mp4';s=f'/tmp/seg/{n}.mp4'
    if os.path.exists(f):
        ent=['-i',f];v=f'trim=start_frame={a}:end_frame={a+d},setpts=PTS-STARTPTS,'
        if n!='fin':v+='scale=1920:816:flags=lanczos,'+(f'eq=gamma={EQ[n]}:saturation=1.06,' if n in EQ else '')+(BL[n].format(u=d-10)+',' if n in BL else '')+'pad=1920:1080:0:132,'
    else:print('falta',n);ent=['-f','lavfi','-i','color=c=0x402020:s=1920x1080:r=24'];v=f'trim=end_frame={d},drawtext=text={n}:fontsize=90:fontcolor=white:x=80:y=480,'
    v+='tpad=stop_mode=clone:stop=60,'+f'trim=end_frame={d},setsar=1,format=yuv420p'
    fc=['-vf',v]
    if n=='l1':ent+=['-loop','1','-framerate','24','-t','6','-i','/home/user/t/tit/carta.png'];fc=['-filter_complex',f'[0:v]{v}[a];[1:v]fade=in:st=0.05:d=0.7:alpha=1,fade=out:st=2.3:d=0.7:alpha=1[b];[a][b]overlay=0:0:shortest=0,trim=end_frame={d},format=yuv420p']
    if os.path.exists(s) and os.path.exists(ent[1]) and os.path.getmtime(s)>os.path.getmtime(ent[1]) and '--todo' not in sys.argv and n not in sys.argv:L.append(f"file '{s}'");continue
    sp.run(['ffmpeg','-v','error','-y',*ent,*fc,'-r','24','-c:v','libx264','-preset','veryfast','-crf','12' if lento else '24',s],check=True);L.append(f"file '{s}'")
open('/tmp/seg/l.txt','w').write('\n'.join(L))
sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','/tmp/seg/l.txt','-i','mezcla5.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','fast' if lento else 'ultrafast','-crf','21' if lento else '26','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o],check=True)
print(sp.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',o],capture_output=True,text=True).stdout,TOT)
