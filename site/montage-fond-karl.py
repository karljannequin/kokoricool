import cv2,numpy as np
from PIL import Image
from rembg import remove,new_session
S=new_session('isnet-general-use')
src=Image.open('fond-karl.webp').convert('RGB');W,H=src.size;im=np.array(src)
# ancien Karl -> fond sans Karl (tasse protégée)
a_old=np.array(Image.open('kmask.png'))
MU=np.zeros((H,W),np.uint8);MU[600:834,600:940]=np.array(Image.open('mugmask.png'));MU[:,:735]=0
m=((a_old>20)&(MU<128)).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((31,31),np.uint8));m[MU>200]=0
m[500:672,540:760]=255;m[MU>40]=0
sm=cv2.resize(im,(W//3,H//3));mm=cv2.resize(m,(W//3,H//3))
bg=cv2.inpaint(cv2.cvtColor(sm,cv2.COLOR_RGB2BGR),mm,15,cv2.INPAINT_TELEA)
bg=cv2.GaussianBlur(bg,(0,0),5);bg=cv2.cvtColor(cv2.resize(bg,(W,H),interpolation=cv2.INTER_CUBIC),cv2.COLOR_BGR2RGB)
mf=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),6)[...,None]
base=(im*(1-mf)+bg*mf).astype(np.float32)
# zone fantôme à droite du coude : on la repeint avec la couleur du mur juste au-dessus
y0r,y1r,x0r,x1r=420,690,480,800
top=np.repeat(base[430:600,820:980].reshape(-1,3).mean(axis=0)[None],x1r-x0r,axis=0)
fillz=np.repeat(top[None],y1r-y0r,axis=0)
desk=base[y1r:y1r+6].mean(axis=0)[x0r:x1r]
t=np.linspace(0,1,y1r-y0r)[:,None,None];t=np.clip((t-.82)/.18,0,1)
fillz=fillz*(1-t)+desk[None]*t
zm=np.zeros((H,W),np.float32);zm[y0r:y1r,x0r:x1r]=1;zm[MU>20]=0
zm=cv2.GaussianBlur(zm,(0,0),10)
full=base.copy();full[y0r:y1r,x0r:x1r]=fillz
base=base*(1-zm[...,None])+full*zm[...,None]
# guirlandes
lum=np.zeros((H,W,3),np.float32);fil=np.zeros((H,W),np.uint8);rng=np.random.default_rng(4)
def g(xa,ya,xb,yb,sag,n,r,blur):
    L=np.zeros((H,W,3),np.float32)
    xs=np.linspace(xa,xb,400);ts=(xs-xa)/(xb-xa);ys=ya+(yb-ya)*ts+sag*4*ts*(1-ts)
    cv2.polylines(fil,[np.int32(np.c_[xs,ys])],False,255,2,cv2.LINE_AA)
    for i in range(1,n):
        t=i/n;x=xa+(xb-xa)*t;y=ya+(yb-ya)*t+sag*4*t*(1-t)
        cv2.line(fil,(int(x),int(y)),(int(x),int(y+r)),255,2)
        c=np.array([255,205,120],np.float32)*rng.uniform(.85,1.05)
        cv2.ellipse(L,(int(x),int(y+r*2)),(r,int(r*1.25)),0,0,360,c.tolist(),-1,cv2.LINE_AA)
        cv2.circle(L,(int(x-r*.3),int(y+r*1.7)),max(2,r//3),(255,250,235),-1,cv2.LINE_AA)
    return cv2.GaussianBlur(L,(0,0),blur) if blur else L
lum+=g(-40,20,880,40,170,9,12,0);lum+=g(800,0,1720,30,150,9,12,0);lum+=g(-60,140,1720,110,110,16,8,1.6)
glow=cv2.GaussianBlur(lum,(0,0),22)*1.3+cv2.GaussianBlur(lum,(0,0),6)*.8+lum
w=cv2.GaussianBlur(fil.astype(np.float32)/255,(0,0),1.2)[...,None]
base=base*(1-.6*w)+np.array([22,18,18],np.float32)*(.6*w);base=np.clip(base+glow*.75,0,255)
# nouveau Karl (image 61)
k=Image.open('../images/61.webp').convert('RGB').crop((0,107,1671,941))
ka=np.array(remove(k,session=S))[:,:,3].astype(np.float32)/255
lim=np.zeros_like(ka)
lim[:380,:505]=1;lim[380:495,:640]=1;lim[495:590,:660]=1;lim[590:,:748]=1
ka*=cv2.GaussianBlur(lim,(0,0),2)
n,lab,st,_=cv2.connectedComponentsWithStats((ka>.4).astype(np.uint8))
big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]);keep=cv2.dilate((lab==big).astype(np.uint8),np.ones((9,9),np.uint8))
ka*=keep
ramp=np.clip((748-np.arange(ka.shape[1]))/26,0,1)[None,:];ka[590:]*=ramp
ka*=np.clip(np.arange(ka.shape[1])/60,0,1)[None,:]
kim=np.array(k).astype(np.float32)
s=0.84;KW,KH=int(W*s),int(H*s)
kim2=cv2.resize(kim,(KW,KH),interpolation=cv2.INTER_AREA);ka2=cv2.resize(ka,(KW,KH),interpolation=cv2.INTER_AREA)
x0,y0=125,H-KH
KA=np.zeros((H,W),np.float32);KA[y0:,x0:x0+KW]=ka2
KI=np.zeros((H,W,3),np.float32);KI[y0:,x0:x0+KW]=kim2
out=base*(1-KA[...,None])+KI*KA[...,None]
# tasse par-dessus
MA=MU.astype(np.float32)[...,None]/255;out=out*(1-MA)+im*MA
out=np.clip(out,0,255).astype(np.uint8)
Image.fromarray(out).save('fond-karl3.webp',quality=88);Image.fromarray(out).resize((1100,549)).save('chk-k3.png')
