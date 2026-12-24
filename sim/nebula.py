# A star-forming cloud: noise density, a cavity blown by the hot stars, light traced outward from them through the dust.
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
n=128;rng=np.random.default_rng(5)
g=(np.arange(n)+.5)/n-.5;X,Y,Z=np.meshgrid(g,g,g,indexing='ij');X=X.astype('f4');Y=Y.astype('f4');Z=Z.astype('f4')
lat=[rng.random((32,32,32)).astype('f4') for _ in range(12)]
def vn(x,y,z,s):return map_coordinates(lat[s%12],[x%32,y%32,z%32],order=1,mode='grid-wrap')
def rot(x,y,z):return .36*x+.48*y-.80*z,-.80*x+.60*y+0*z,.48*x+.64*y+.60*z
def fb(x,y,z,s,o,ridge=False):
    a=.5;r=0;t=0
    for i in range(o):
        v=vn(x+31*i,y+17*i,z+7*i,s+i);v=1-abs(v*2-1) if ridge else v
        r=r+a*v;t+=a;a*=.52;x,y,z=rot(x,y,z);x=x*2.03;y=y*2.03;z=z*2.03
    return r/t
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
w=3.4;f0=4.4
wx=X*f0+w*(fb(X*2.2+9,Y*2.2,Z*2.2,0,3)-.5);wy=Y*f0+w*(fb(X*2.2,Y*2.2+9,Z*2.2,3,3)-.5);wz=Z*f0+w*(fb(X*2.2,Y*2.2,Z*2.2+9,6,3)-.5)
R=np.sqrt((X*1.0)**2+(Y*1.22)**2+(Z*1.05)**2)
edge=ss(.50,.20,R+.34*(fb(X*3+4,Y*3,Z*3,8,4)-.5))
c0=np.array([.05,.05,.02]);C=np.sqrt((X-c0[0])**2+((Y-c0[1])*1.15)**2+(Z-c0[2]-.05)**2)
cav=ss(.06,.21,C+.20*(fb(X*6+3,Y*6,Z*6+4,2,4)-.5))
rd=fb(wx,wy,wz,4,6,True);fbm=fb(wx*1.5+5,wy*1.5,wz*1.5,7,6)
q=rd*.60+fbm*.55;print('q',np.percentile(q,[5,25,50,75,95]))
lo,hi=np.percentile(q,[52,90])
den=edge*(.0+1.0*cav)*np.clip((q-lo)/(hi-lo),0,1.3)**1.2
shell=np.exp(-((C-.20-.30*(fbm-.5))/.030)**2)*edge
den=np.clip(den+.9*shell*np.clip((q-np.percentile(q,38))/(hi-lo),0,1),0,1.4)
tau=np.zeros_like(X);S=44;rr=np.sqrt((X-c0[0])**2+(Y-c0[1])**2+(Z-c0[2])**2)
for i in range(S):
    t=(i+.5)/S;tau+=map_coordinates(den,[((c0[k]+(q_-c0[k])*t)+.5)*n-.5 for k,q_ in enumerate((X,Y,Z))],order=1)*rr/S
lit=np.exp(-tau*34);fall=.030/(rr**2+.030)
hal=den*lit*fall*3.0
oxy=np.exp(-(rr/.13)**2)*edge*(.05+.20*fbm)*np.exp(-tau*20)
ref=den*np.exp(-tau*11)*fall*.42
deep=den*.012
em=np.stack([hal*1.0+oxy*.22+ref*.22+deep*1.6,hal*.20+oxy*.62+ref*.26+deep*.5,hal*.26+oxy*.70+ref*.80+deep*1.0],-1)
em+=(hal*np.exp(-(rr/.17)**2))[...,None]*np.array([.7,.80,.62])*1.5
em=np.clip(em/np.percentile(em,99.8),0,1)**.5
ext=np.clip(den,0,1)
print('den',den.mean(),'em',em.mean(0).mean(0).mean(0),'filled',(em.max(-1)>.1).mean())
cols=12;rows=11
def atlas(v):
    o=np.zeros((rows*n,cols*n)+v.shape[3:],'f4')
    for k in range(n):o[(k//cols)*n:(k//cols+1)*n,(k%cols)*n:(k%cols+1)*n]=np.swapaxes(v[:,:,k],0,1)
    return (o*255).astype('u1')
Image.fromarray(atlas(em)).save('/home/claude/hg/assets/neb.jpg',quality=84);Image.fromarray(atlas(ext)).save('/home/claude/hg/assets/nebd.jpg',quality=78)
# quick look
T=np.ones((n,n));L=np.zeros((n,n,3))
for k in range(n-1,-1,-1):
    e=em[:,:,k]**2;L+=T[...,None]*e*.30;T*=np.exp(-ext[:,:,k]*.30)
Image.fromarray((np.clip(L.swapaxes(0,1)[::-1],0,1)**(1/2.2)*255).astype('u1')).resize((512,512)).save('/tmp/neb.png')
