import numpy as np
from PIL import Image
rng=np.random.default_rng(955)
N=1024
def noise(beta=1.6,sx=1,sy=1,n=N,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng
    f=np.fft.fft2(r.standard_normal((n,n)));fy=np.fft.fftfreq(n)[:,None]*n*sy;fx=np.fft.fftfreq(n)[None]*n*sx
    k=np.sqrt(fx**2+fy**2);k[0,0]=1e9;v=np.fft.ifft2(f/k**beta).real;return (v-v.mean())/v.std()
def shade(h,s=1.0):  # light from above
    dy=np.roll(h,1,0)-np.roll(h,-1,0);dx=np.roll(h,1,1)-np.roll(h,-1,1);return 1+s*(-dy*.9+dx*.25)
def hx(c):return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])**2.2
def save(a,f,q=84):Image.fromarray((np.clip(a,0,1)**(1/2.2)*255+rng.uniform(-.5,.5,a.shape)).clip(0,255).astype('uint8')).save(f,quality=q)
Y,X=np.mgrid[0:N,0:N]/N
# brick 8 x 24
rows,cols=24,8;r=(Y*rows).astype(int);off=(r%2)*.5;u=(X*cols+off)%cols;c=u.astype(int);fu=(u%1)*.24;fv=((Y*rows)%1)*.078
wob=noise(1.3,seed=1)*.0011;m=.0065;d=np.minimum(np.minimum(fu,.24-fu),np.minimum(fv,.078-fv))+wob
edge=np.clip((d-m*.5)/.004,0,1);edge=edge*edge*(3-2*edge)
tone=rng.uniform(0,1,(rows,cols))[r,c];val=rng.uniform(.62,1.16,(rows,cols))[r,c];burn=(rng.uniform(0,1,(rows,cols))<.09)[r,c]
B=hx('#8b5b49')*(1-tone[...,None])+hx('#6a4336')*tone[...,None];B=B*val[...,None];B[burn]*=.42
g=noise(1.0,seed=2);G=noise(1.9,seed=3);B*=(1+.13*g+.12*G)[...,None]
wash=np.clip(noise(1.7,seed=4)-1.05,0,1)[...,None]*.35;B=B*(1-wash)+hx('#b9a591')*wash
M=hx('#4a413a')*(1+.16*noise(.9,seed=5))[...,None]
h=edge*.9+.10*g*edge+rng.uniform(-.12,.12,(rows,cols))[r,c]*edge
save((M*(1-edge[...,None])+B*edge[...,None])*shade(h,.55)[...,None],'brick.jpg')
# charred boards, 7 across 1.75m, grain running up
n=7;b=(X*n).astype(int);fx=(X*n)%1;gr=np.zeros((N,N));bt=rng.uniform(.75,1.25,n)[b]
base=noise(1.25,sx=.05*20/20,sy=9,seed=6)  # long vertical streaks
base=(base-base.mean())/base.std()
for i in range(n):
    s=np.roll(base,(int(rng.integers(N)),int(rng.integers(N))),(0,1));gr[b==i]=s[b==i]
crk=np.clip(noise(1.0,sx=.6,sy=3.2,seed=7)-1.1,0,1)
C=(hx('#1e1713')*(1-np.clip(.5+.3*gr,0,1))[...,None]+hx('#48392e')*np.clip(.5+.3*gr,0,1)[...,None])*bt[...,None];C*=(1-.75*crk)[...,None]
gap=np.clip(np.minimum(fx,1-fx)/.02,0,1);C*=(.06+.94*gap)[...,None];save(C*shade(gr*.22+gap*.6-crk,.32)[...,None],'char.jpg')
# beam and bench wood, grain along x
w=noise(1.25,sx=9,sy=.05,seed=8);w=(w-w.mean())/w.std();w2=noise(1.8,sx=3,sy=.7,seed=9);t=np.clip(.5+.26*w+.12*w2,0,1)[...,None]
save((hx('#483323')*(1-t)+hx('#86684a')*t)*shade(w*.16,.3)[...,None],'wood.jpg')
# polished concrete
a=noise(1.75,seed=10);b2=noise(1.1,seed=11);sp=rng.standard_normal((N,N));F=hx('#6f675f')*(1+.17*a+.07*b2+.03*sp)[...,None];warm=np.clip(noise(1.9,seed=12),-1.5,1.5)[...,None]*.05;F*=1+warm*np.array([1,.2,-.7])
cr=np.abs(noise(1.9,seed=13));F*=(1-.35*np.clip(1-cr/.012,0,1)*(noise(1.8,seed=14)>.7))[...,None]
j=np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))*3;F*=(.45+.55*np.clip(j/.009,0,1))[...,None];save(F,'floor.jpg')
