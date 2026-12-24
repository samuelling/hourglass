import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
X=np.load('web.npz')['X'].astype('f4');n=128;L=250.;u=X/L*n-.5;a=np.floor(u);f=u-a;j=a.astype('i8')%n;r=np.zeros(n**3,'f4')
for dx in(0,1):
  for dy in(0,1):
    for dz in(0,1):
      w=(f[:,0] if dx else 1-f[:,0])*(f[:,1] if dy else 1-f[:,1])*(f[:,2] if dz else 1-f[:,2])
      r+=np.bincount(((j[:,0]+dx)%n)*n*n+((j[:,1]+dy)%n)*n+(j[:,2]+dz)%n,weights=w,minlength=n**3).astype('f4')
d=gaussian_filter(r.reshape(n,n,n)/r.mean(),1.05,mode='wrap');v=np.clip(np.log10(np.maximum(d,.01)/.9)/np.log10(28/.9),0,1);print(np.percentile(d,[5,50,90,99,99.9]),v.mean())
o=np.zeros((11*n,12*n),'f4')
for k in range(n):o[(k//12)*n:(k//12+1)*n,(k%12)*n:(k%12+1)*n]=v[:,:,k].T
Image.fromarray((o*255).astype('u1')).save('/home/claude/hg/assets/webd.jpg',quality=80)
