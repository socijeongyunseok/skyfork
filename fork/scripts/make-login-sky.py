"""Draws fork/assets/login/sky.webp. The clouds are noise, so there is no photo to license.

Needs numpy and opencv-python-headless. Run from the repository root.
"""
import numpy as np, cv2
rng=np.random.default_rng(11)
W,H=1160,2160
def fbm(w,h,sx,sy,octs,seed,gain=0.5):
    r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); amp=1;tot=0
    for o in range(octs):
        gw=max(2,int(w/sx*2**o)+3); gh=max(2,int(h/sy*2**o)+3)
        if gw>w*1.5: break
        g=r.random((gh,gw),dtype=np.float32)
        out+=amp*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=gain
    return out/tot
# cloud plane in perspective: rows near the horizon are compressed
P=3000
plane=.62*fbm(P,P,520,430,8,23,0.55)+.38*fbm(P,P,150,130,6,31,0.6)
warp=fbm(P,P,900,900,5,9)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
hor=H*1.22
d=np.clip((hor-yy)/hor,0.02,1)
z=1/(d+0.22)
u=(xx-W/2)/W*z*760+P/2
v=z*620
u+= (cv2.remap(warp,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)-.5)*420
n=cv2.remap(plane,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
n=(n-n.min())/(n.max()-n.min())
# density: clear at the top (logo), more cloud lower down
t=yy/H
cover=0.66-0.17*np.clip((t-.12)/.6,0,1)
dens=np.clip((n-cover)/0.26,0,1); dens=dens*dens*(3-2*dens)
m=np.clip((t-.08)/.30,0,1); dens*=m*m*(3-2*m)
# light from upper left: compare with shifted density
sh=np.roll(np.roll(n,-14,0),-9,1); lit=np.clip(.5+(n-sh)*5.5,0,1)
thick=np.clip((n-cover)/0.5,0,1)
top=np.array([31,92,176],np.float32); mid=np.array([88,154,221],np.float32); low=np.array([190,220,242],np.float32)
g=t[...,None]
sky=np.where(g<.55, top+(mid-top)*(g/.55)**1.1, mid+(low-mid)*((g-.55)/.45))
white=np.array([255,254,251],np.float32); shade=np.array([176,192,214],np.float32)
k=(np.clip(1.05-0.85*thick,0,1)*0.55+lit*0.45)[...,None]
cloud=shade+(white-shade)*np.clip(k,0,1)
haze=np.clip((t-.7)/.3,0,1)[...,None]*.45
cloud=cloud*(1-haze)+low*haze
a=(dens*0.96)[...,None]
img=sky*(1-a)+cloud*a
img+=rng.normal(0,1.6,(H,W,1)).astype(np.float32)
img=np.clip(img,0,255).astype(np.uint8)
img=cv2.GaussianBlur(img,(0,0),0.7)[:,40:-40]; img=cv2.resize(img[:, :],(1080,2160))

cv2.imwrite('fork/assets/login/sky.webp',cv2.cvtColor(img,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,80])

