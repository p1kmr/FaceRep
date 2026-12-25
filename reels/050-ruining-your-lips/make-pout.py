# Makes Cole's pout (art/08-pout, 08-pout-cut, 09-pout-lips) from pictures he already has: 042's 01-front with the lips of 047's fish face.
#   python3 make-pout.py <repo>/reels <this folder>          needs numpy and Pillow; run it again only if those pictures change
import sys
import numpy as np
from PIL import Image
A=np.asarray(Image.open(sys.argv[1]+'/042-ugly-in-photos/art/01-front.png').convert('RGB')).astype(float)
C=np.asarray(Image.open(sys.argv[2]+'/art/01-front-cut.png').convert('RGBA')).astype(float)
B=np.asarray(Image.open(sys.argv[1]+'/047-useless-workout/art/05-fish.png').convert('RGB')).astype(float)
h,w=A.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
def ell(cx,cy,rx,ry): return np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2)
def fill(I,mask):   # skin over a mask: spread the colours at its edge inwards
    I=I.copy(); y,x=np.where(mask); y0,y1,x0,x1=y.min()-3,y.max()+4,x.min()-3,x.max()+4
    P=I[y0:y1,x0:x1]; M=mask[y0:y1,x0:x1]; P[M]=np.array([249,186,150])
    for _ in range(3000):
        Q=(np.roll(P,1,0)+np.roll(P,-1,0)+np.roll(P,1,1)+np.roll(P,-1,1))/4; P[M]=Q[M]
    rng=np.random.default_rng(1); P[M]+=rng.normal(0,1.0,(M.sum(),1)); I[y0:y1,x0:x1]=P; return I
# the smudges of the old mouth's corners, and the tail under the lower lip
rng=np.random.default_rng(1)
def columns(I,x0,x1,y0,y1,soft):   # each column between the skin above and the skin below it
    I=I.copy()
    for x in range(x0,x1):
        t=I[y0-4:y0,x].mean(0); u=I[y1:y1+4,x].mean(0); k=np.linspace(0,1,y1-y0)[:,None]
        q=t*(1-k)+u*k+rng.normal(0,.8,(y1-y0,1)); e=min(1,(x1-x)/soft if soft>0 else (x-x0+1)/-soft)
        I[y0:y1,x]=I[y0:y1,x]*(1-e)+q*e
    return I
F=columns(B,352,380,814,846,2); F=columns(F,487,514,811,843,-2)
F=fill(F,((ell(399,887,10,8)<1)&(xx<405)))
r=ell(433,826,128,72); an=(r>.8)&(r<1.05)&(yy>800)&(np.abs(A-F).max(2)<14); off=np.median((A-F)[an],0); print('skin offset',off); F=F+off
m=np.clip((1-ell(433,826,128,72))*72/12,0,1)[...,None]      # under the nose, wider than either mouth
# keep 01-front above y 762
m*=np.clip((yy-748)/10,0,1)[...,None]
O=A*(1-m)+F*m; O2=C.copy(); O2[...,:3]=C[...,:3]*(1-m)+F*m
o=sys.argv[2]+'/art/'
Image.fromarray(O.clip(0,255).astype('uint8')).save(o+'08-pout.png')
Image.fromarray(O2.clip(0,255).astype('uint8')).save(o+'08-pout-cut.png')
# the lips alone, soft at the edge
a=np.clip((1-ell(433,833,74,62))*62/14,0,1)[...,None]
Image.fromarray(np.concatenate([F,a*255],2).clip(0,255).astype('uint8')[760:900,350:516]).save(o+'09-pout-lips.png')
