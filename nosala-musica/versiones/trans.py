"""Audio -> notas (basic-pitch, Spotify, Apache 2.0) y de ahí a números"""
import sys,json,numpy as np,soundfile as sf,onnxruntime as ort,basic_pitch,os
from scipy.signal import resample_poly
from basic_pitch import note_creation as nc
P=os.path.dirname(basic_pitch.__file__)+'/saved_models/icassp_2022/nmp.onnx';o=ort.SessionOptions();o.intra_op_num_threads=2;S=ort.InferenceSession(P,o)
def trans(f,on=.5,fr=.3,minl=120):
    x,s=sf.read(f);x=resample_poly(x.mean(1),1,2).astype('float32');W=22050*2-256;ov=30*256;hop=W-ov;y=np.concatenate([np.zeros(ov//2,'f4'),x,np.zeros(W,'f4')]);R=[]
    for i in range(0,len(x)+ov//2,hop):
        w=y[i:i+W]
        if len(w)<W:w=np.pad(w,(0,W-len(w)))
        R.append(S.run(None,{S.get_inputs()[0].name:w[None,:,None]}))
    nm=[q.name for q in S.get_outputs()];sh=[r.shape for r in R[0]];Z=[np.concatenate([r[k][0,15:-15] for r in R]) for k in range(3)];ix={}
    for k in range(3):
        if Z[k].shape[1]>88:ix['contour']=Z[k]
    r=[z for z in Z if z.shape[1]==88];r.sort(key=lambda z:z.mean());ix['onset'],ix['note']=r  # los ataques son más escasos
    n=nc.output_to_notes_polyphonic(ix['note'],ix['onset'],onset_thresh=on,frame_thresh=fr,min_note_len=int(minl/1000*86),infer_onsets=True,max_freq=2000,min_freq=50,melodia_trick=True)
    t=lambda i:i/86.1328;L=sorted((round(t(a),3),round(t(b),3),int(p),round(float(v),2)) for a,b,p,v in [q[:4] for q in n]);return L,nm,sh
if __name__=='__main__':
    for f in sys.argv[1:]:
        L,nm,sh=trans(f);json.dump(L,open(f[:-4]+'.json','w'));print(f,len(L),nm,sh,L[:12],flush=True)
