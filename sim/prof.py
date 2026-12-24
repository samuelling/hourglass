import numpy as np
from scipy.interpolate import PchipInterpolator
h=.465; R=.205
ty=np.array([0,.1,.2,.35,.5,.62,.71,.80,.89,.95,.985,1.0]); tr=np.array([0,.17,.352,.628,.853,.962,1.0,.985,.905,.775,.63,.50])
P=PchipInterpolator(ty*h,tr*R)
def table(n=2048):
    y=np.linspace(0,h,n);return y,np.maximum(P(y),0)
if __name__=='__main__':
    y,r=table();np.savetxt('prof.txt',r,fmt='%.7f')
