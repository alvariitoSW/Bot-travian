from PIL import Image;import numpy as np,json,os,shutil,struct
G='../../guerrero/';A='/home/user/Bot-travian/assets/soldados/';O='../datos/';os.makedirs(O,exist_ok=True)
def r(f,o,n,q):
    im=Image.open(G+f).convert('RGB');im=im.resize((n,n),Image.LANCZOS) if im.size[0]!=n else im;im.save(O+o+'.webp',quality=q,method=6)
for f,o,n,q in[('are_c.jpg','are_c',1024,78),('are_n.jpg','are_n',1024,82),('mah_c.jpg','mah_c',512,78),('mah_n.jpg','mah_n',512,82),('hue_c.jpg','hue_c',512,78),('hue_n.jpg','hue_n',512,82),('pie_c.jpg','pie_c',512,78),('pie_n.jpg','pie_n',512,82),('esc_c.jpg','esc_c',1024,82),('esc_n.jpg','esc_n',512,84),('esc_o.jpg','esc_o',512,80)]:r(f,o,n,q)
for a,b in[('falangita_color','sol_c'),('falangita_normal','sol_n'),('falangita_orm','sol_o'),('falangita_lejos_color','lej_c'),('falangita_lejos_normal','lej_n')]:shutil.copy(A+a+'.webp',O+b+'.webp')
# cielo de ambiente en RGBE
o=np.fromfile('../cru/envd/env.f32',np.float32).reshape(-1,3);m=o.max(1);e=np.ceil(np.log2(np.maximum(m,1e-9)));s=np.exp2(-e)*255.99;b=np.zeros((len(o),4),np.uint8);b[:,:3]=np.clip(o*s[:,None],0,255);b[:,3]=np.clip(e+128,0,255);b.tofile(O+'env.rgbe');print(o.mean(0),o.max())
