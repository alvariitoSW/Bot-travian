# marcas.py imagen salida.npz [recortes...]: 478 puntos de la cara (MediaPipe, Apache 2.0) en cada vista. Solo mide.
import sys,os;os.environ['GLOG_minloglevel']='3';os.environ['TF_CPP_MIN_LOG_LEVEL']='3'
import numpy as np,mediapipe as mp;from PIL import Image
def marca(im,box,esc=3):# box en píxeles de la imagen → 478×3 en píxeles de la imagen
    x0,y0,x1,y1=box;c=im.crop(box).resize(((x1-x0)*esc,(y1-y0)*esc),Image.LANCZOS)
    with mp.solutions.face_mesh.FaceMesh(static_image_mode=True,max_num_faces=1,refine_landmarks=True,min_detection_confidence=.2) as f:r=f.process(np.asarray(c))
    if not r.multi_face_landmarks:return None
    L=np.array([[p.x,p.y,p.z] for p in r.multi_face_landmarks[0].landmark]);return L*[x1-x0,y1-y0,x1-x0]+[x0,y0,0]
if __name__=='__main__':
    im=Image.open(sys.argv[1]).convert('RGB');R={}
    for k,b in (('f',(0,30,448,600)),('t',(448,30,896,600)),('p',(896,30,1344,600))):
        L=marca(im,b)
        if L is None:L=marca(im,b,2)
        print(k,None if L is None else (L[:,:2].min(0).round(),L[:,:2].max(0).round()))
        if L is not None:R[k]=L
    np.savez(sys.argv[2],**R)
