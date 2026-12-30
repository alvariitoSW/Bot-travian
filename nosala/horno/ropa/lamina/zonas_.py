import numpy as np
linea=lambda ax,zf:np.where(zf>-53,np.interp(zf,[-52,-40,-32,-28,-19,-7,2,8,16],[-24,-23,-11,4,18,33,52,66,74])-3*np.exp(-(ax/10)**2)*(zf>16),np.where(zf>-104,14+(-62-zf)*-.2,-96.))
