# Particle-mesh gravity in an expanding universe: 176^3 particles, 250 Mpc periodic box, CDM starting spectrum.
import numpy as np, numba as nb, time, gzip, scipy.fft as sf
n=176;L=250.;rng=np.random.default_rng(12);k1=2*np.pi*np.fft.fftfreq(n,L/n);kz=2*np.pi*np.fft.rfftfreq(n,L/n);KX,KY,KZ=np.meshgrid(k1,k1,kz,indexing='ij');k2=KX**2+KY**2+KZ**2;k=np.sqrt(k2);k[0,0,0]=1
h=.68;q=k/h/(.31*h);Tk=np.log(1+2.34*q)/(2.34*q)*(1+3.89*q+(16.1*q)**2+(5.46*q)**3+(6.71*q)**4)**-.25;P=k**.965*Tk**2
W=sf.rfftn(rng.standard_normal((n,n,n)).astype(np.float32),workers=2)*np.sqrt(P);W[0,0,0]=0
R=8/h;x=k*R;win=3*(np.sin(x)-x*np.cos(x))/x**3;s8=sf.irfftn(W*win,(n,n,n),workers=2).std();W*=.95/s8
k2[0,0,0]=1;psi=[sf.irfftn(1j*K/k2*W,(n,n,n),workers=2).astype(np.float32) for K in(KX,KY,KZ)]
g=(np.arange(n)+.5)*L/n;Q=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).reshape(-1,3).astype(np.float32);S=np.stack([p.ravel() for p in psi],1);del psi
a=.04;X=(Q+a*S)%L;V=a**1.5*S
@nb.njit(fastmath=True)
def cic(X,n,L):
    r=np.zeros((n,n,n),np.float32)
    for i in range(len(X)):
        u=X[i]/L*n-.5;a=np.floor(u);f=u-a;j=a.astype(np.int64)
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1):r[(j[0]+dx)%n,(j[1]+dy)%n,(j[2]+dz)%n]+=(f[0] if dx else 1-f[0])*(f[1] if dy else 1-f[1])*(f[2] if dz else 1-f[2])
    return r
@nb.njit(fastmath=True)
def pick(F,X,n,L):
    o=np.empty(len(X),np.float32)
    for i in range(len(X)):
        u=X[i]/L*n-.5;a=np.floor(u);f=u-a;j=a.astype(np.int64);s=0.
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1):s+=F[(j[0]+dx)%n,(j[1]+dy)%n,(j[2]+dz)%n]*(f[0] if dx else 1-f[0])*(f[1] if dy else 1-f[1])*(f[2] if dz else 1-f[2])
        o[i]=s
    return o
m=256;k1=2*np.pi*np.fft.fftfreq(m,L/m);kz=2*np.pi*np.fft.rfftfreq(m,L/m);KX,KY,KZ=np.meshgrid(k1,k1,kz,indexing='ij');k2=KX**2+KY**2+KZ**2;k2[0,0,0]=1
A=np.linspace(np.sqrt(.04),1,34)**2;t=time.time()
def acc(X):
    d=cic(X,m,L);d=d/d.mean()-1;D=sf.rfftn(d,workers=2);return np.stack([pick(sf.irfftn(1j*K/k2*D*1.5,(m,m,m),workers=2).astype(np.float32),X,m,L) for K in(KX,KY,KZ)],1),d
F,d=acc(X)
for i in range(len(A)-1):
    a0,a1=A[i],A[i+1];am=(a0+a1)/2;V+=F*(2*(np.sqrt(am)-np.sqrt(a0)));X=(X+V*(2*(a0**-.5-a1**-.5)))%L;F,d=acc(X);V+=F*(2*(np.sqrt(a1)-np.sqrt(am)))
    if i%8==0:print(i,'a=%.2f'%a1,'rms %.2f'%d.std(),f'{time.time()-t:.0f}s',flush=True)
from scipy.ndimage import gaussian_filter
ds=gaussian_filter(d+1,.9,mode='wrap');den=pick(ds.astype(np.float32),X.astype(np.float32),m,L);np.savez('web.npz',X=X.astype(np.float32),d=den)
w=np.clip(den,0,60)**.10*(den>1.6);w/=w.sum();N=130000;sel=rng.choice(len(X),N,replace=False,p=w);o=np.empty((N,4),'<u2');o[:,:3]=np.round(X[sel]/L*65535);o[:,3]=np.round(np.clip(np.log10(np.maximum(den[sel],.1))+1,0,4)/4*65535);z=gzip.compress(o.tobytes(),9);open('/home/claude/hg/assets/web.bin','wb').write(z);print('web',len(z))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
c=X[(X[:,2]<30)];H=np.histogram2d(c[:,0],c[:,1],700)[0];plt.imsave('/tmp/web.png',np.log1p(H),cmap='magma')
