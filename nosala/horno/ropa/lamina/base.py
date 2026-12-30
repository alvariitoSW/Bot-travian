# la malla de partida y las formas de MakeHuman, en milímetros desde el centro de los ojos de la malla de partida
import numpy as np,gzip,os,glob
from rayo import *
TD=os.environ.get('MPFB_TARGETS','targets/')
H=os.environ.get('HORNO','../horno')+'/'
Z=np.load(H+'persona0.npz',allow_pickle=True);P0=Z['P'];F=Z['F'];UV=Z['UV'];OL,OR=Z['l'],Z['r'];CE=(P0[OL].mean(0)+P0[OR].mean(0))/2;M0=(P0-CE)*1000;N0=13380
T=quads(F);UT=np.concatenate([UV[:,[0,1,2]],UV[:,[0,2,3]]]);CAB=(M0[:N0,1]>-205)&(np.abs(M0[:N0,0])<130);TK=np.where(CAB[T].all(1))[0]
def tg(f):
    D=np.zeros_like(P0)
    for l in gzip.open(TD+f+'.target.gz','rt'):
        q=l.split()
        if len(q)==4 and q[0].isdigit() and int(q[0])<len(D):D[int(q[0])]=[float(x) for x in q[1:]]
    return D*100.
