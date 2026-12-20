# Synthetic training scenes for RW-Seg: rows of book spines and single book covers, all drawn here from procedural
# textures, random text in free fonts (Noto CJK, DejaVu) and procedural backgrounds. No photographs of real books are
# used, so the training data carries no third-party artwork. Each scene comes with instance masks (visible part only)
# and the four corners of every book face.
import numpy as np,cv2,json,os,sys,random,math
from PIL import Image,ImageDraw,ImageFont
V2=os.environ.get('GEN_V2')=='1' or os.environ.get('GEN_V3')=='1'
V3=os.environ.get('GEN_V3')=='1'
FONTS=[f for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
  '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'] if os.path.exists(f)]
_fc={}
def font(path,size):
    k=(path,size)
    if k not in _fc:
        try:_fc[k]=ImageFont.truetype(path,size,index=1 if path.endswith('.ttc') else 0)
        except Exception:_fc[k]=ImageFont.truetype(path,size)
    return _fc[k]
HANGUL=[chr(c) for c in range(0xAC00,0xD7A4)]
KANA=[chr(c) for c in range(0x3041,0x3097)]+[chr(c) for c in range(0x30A1,0x30FB)]
LAT='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
def words(rng):
    k=rng.random()
    if k<.5:n=rng.integers(2,9);s=''.join(rng.choice(HANGUL,n))
    elif k<.7:n=rng.integers(2,9);s=''.join(rng.choice(KANA,n))
    else:
        s=' '.join(''.join(rng.choice(list(LAT),rng.integers(2,9))).capitalize() for _ in range(rng.integers(1,4)))
    if rng.random()<.35:s+=' '+str(rng.integers(1,40))
    return s
def rcolor(rng,mode=None):
    m=mode or rng.choice(['light','dark','vivid','muted'],p=[.28,.2,.32,.2])
    if m=='light':v=rng.uniform(200,252,3);v=v*0+v.mean()+rng.uniform(-12,12,3)
    elif m=='dark':v=rng.uniform(10,70,3)
    elif m=='vivid':
        h=rng.uniform(0,180);hsv=np.uint8([[[h,rng.uniform(140,255),rng.uniform(120,250)]]]);v=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)[0,0].astype(float)
    else:
        h=rng.uniform(0,180);hsv=np.uint8([[[h,rng.uniform(30,120),rng.uniform(70,200)]]]);v=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)[0,0].astype(float)
    return np.clip(v,0,255)
def contrast(c,rng):
    l=c@[.299,.587,.114]
    return np.array([20,20,25.])+rng.uniform(0,30,3) if l>140 else np.array([235,232,225.])+rng.uniform(-20,15,3)
def perlin(h,w,rng,oct=4):
    out=np.zeros((h,w),np.float32);amp=1.;tot=0
    for o in range(oct):
        gh,gw=max(2,int(h/(80/(2**o)))+2),max(2,int(w/(80/(2**o)))+2)
        g=rng.random((gh,gw)).astype(np.float32);out+=cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)*amp;tot+=amp;amp*=.5
    return out/tot
def blobs(img,rng,n):
    h,w=img.shape[:2]
    for _ in range(n):
        c=tuple(int(x) for x in rcolor(rng));k=rng.random()
        cx,cy=int(rng.uniform(0,w)),int(rng.uniform(0,h));r=int(rng.uniform(.05,.45)*max(h,w))
        if k<.4:cv2.circle(img,(cx,cy),r,c,-1,cv2.LINE_AA)
        elif k<.7:
            pts=np.array([[cx+rng.normal()*r,cy+rng.normal()*r] for _ in range(rng.integers(3,8))],np.int32);cv2.fillPoly(img,[pts],c,cv2.LINE_AA)
        elif k<.85:cv2.ellipse(img,(cx,cy),(r,max(2,int(r*rng.uniform(.2,1)))),rng.uniform(0,180),0,360,c,-1,cv2.LINE_AA)
        else:
            for j in range(rng.integers(3,12)):
                y=int(rng.uniform(0,h));cv2.line(img,(0,y),(w,int(y+rng.normal()*h*.2)),c,int(rng.uniform(1,max(2,h*.03))),cv2.LINE_AA)
def illustration(h,w,rng):
    img=np.zeros((h,w,3),np.uint8);img[:]=rcolor(rng)
    k=rng.random()
    if k<.35:
        p=perlin(h,w,rng);c1,c2=rcolor(rng),rcolor(rng);img=(c1*p[...,None]+c2*(1-p[...,None])).astype(np.uint8)
    elif k<.5:
        g=np.linspace(0,1,h)[:,None,None];img=(rcolor(rng)*g+rcolor(rng)*(1-g)).repeat(w,1).astype(np.uint8)
    blobs(img,rng,rng.integers(2,14))
    if rng.random()<.5:  # a "character": a head and body of soft shapes with outlines
        cx,cy=int(w*rng.uniform(.3,.7)),int(h*rng.uniform(.3,.7));r=int(min(h,w)*rng.uniform(.1,.25));skin=tuple(int(x) for x in rng.uniform([200,160,130],[255,220,190]))
        cv2.ellipse(img,(cx,cy+int(r*2.2)),(int(r*1.3),int(r*1.6)),0,0,360,tuple(int(x) for x in rcolor(rng)),-1,cv2.LINE_AA)
        cv2.circle(img,(cx,cy),r,skin,-1,cv2.LINE_AA);cv2.circle(img,(cx,cy),r,(20,20,20),max(1,r//12),cv2.LINE_AA)
        cv2.ellipse(img,(cx,cy-r//3),(r,int(r*.7)),0,180,360,tuple(int(x) for x in rcolor(rng,'dark')),-1,cv2.LINE_AA)
    if rng.random()<.4:
        n=(rng.random((h,w,1))*rng.uniform(10,40)).astype(np.float32);img=np.clip(img+n-n.mean(),0,255).astype(np.uint8)
    return img

def lineart(h,w,rng):
    img=np.full((h,w,3),rng.uniform(225,252),np.float32);img+=rng.uniform(-8,8,3)
    if rng.random()<.6:  # screentone areas
        m=np.zeros((h,w),np.uint8)
        for _ in range(rng.integers(1,5)):cv2.ellipse(m,(int(rng.uniform(0,w)),int(rng.uniform(0,h))),(int(rng.uniform(.1,.5)*w),int(rng.uniform(.1,.4)*h)),rng.uniform(0,180),0,360,1,-1)
        sp=int(rng.integers(3,7));yy,xx=np.mgrid[0:h,0:w];dots=(((xx%sp)-sp/2)**2+((yy%sp)-sp/2)**2)<(sp*rng.uniform(.12,.3))**2
        img[(m>0)&dots]=rng.uniform(20,90)
    for _ in range(rng.integers(1,4)):  # flat colour fills
        c=rcolor(rng,'vivid');pts=np.int32([[rng.uniform(0,w),rng.uniform(0,h)] for _ in range(rng.integers(3,7))]);cv2.fillPoly(img,[pts],tuple(float(v) for v in c),cv2.LINE_AA)
    ink=(rng.uniform(5,40),)*3
    for _ in range(rng.integers(15,60)):  # strokes
        p0=np.float32([rng.uniform(0,w),rng.uniform(0,h)]);pts=[p0]
        for k in range(rng.integers(2,8)):p0=p0+rng.normal(0,min(h,w)*.08,2).astype(np.float32);pts.append(p0)
        cv2.polylines(img,[np.int32(pts)],False,ink,int(rng.integers(1,4)),cv2.LINE_AA)
    return np.clip(img,0,255).astype(np.uint8)
def painted(h,w,rng):
    img=illustration(h,w,rng).astype(np.float32)
    for s in (rng.uniform(1,4),rng.uniform(6,15)):
        layer=illustration(h,w,rng).astype(np.float32);m=perlin(h,w,rng,3)[...,None];img=img*(1-m*.6)+cv2.GaussianBlur(layer,(0,0),s)*m*.6
    return np.clip(img,0,255).astype(np.uint8)
def text_on(img,s,box,col,rng,vertical=False,path=None):
    # draw s into box=(x,y,w,h) of img (RGB uint8), fitted; vertical: rotated 90° clockwise (reads top→bottom)
    x,y,w,h=[int(v) for v in box]
    if w<4 or h<4 or not s:return
    cjk=any(ord(ch)>0x2000 for ch in s)
    path=path or rng.choice([f for f in FONTS if ('CJK' in f or not cjk)])
    L,S=(h,w) if vertical else (w,h)
    size=max(6,int(S*rng.uniform(.55,.9)));f=font(path,size)
    try:tw=f.getlength(s)
    except Exception:tw=size*len(s)
    if tw>L*.95:size=max(6,int(size*L*.95/max(tw,1)));f=font(path,size);tw=f.getlength(s)
    t=Image.new('L',(int(tw)+4,size+int(size*.45)+4),0);ImageDraw.Draw(t).text((2,2),s,font=f,fill=255)
    a=np.array(t)
    if vertical:a=np.rot90(a,-1)
    ah,aw=a.shape
    if ah>h or aw>w:a=cv2.resize(a,(min(aw,w),min(ah,h)));ah,aw=a.shape
    ox=x+(w-aw)//2 if vertical or rng.random()<.6 else x+int(rng.uniform(0,max(1,w-aw)))
    oy=y+int(rng.uniform(0,max(1,h-ah))) if vertical else y+(h-ah)//2
    reg=img[oy:oy+ah,ox:ox+aw];al=(a[:reg.shape[0],:reg.shape[1]]/255.)[...,None]
    img[oy:oy+ah,ox:ox+aw]=(reg*(1-al)+np.array(col)*al).astype(np.uint8)
def spine_texture(h,w,rng):
    base=rcolor(rng);img=np.zeros((h,w,3),np.uint8);img[:]=base
    if rng.random()<.3:img=cv2.resize(illustration(max(8,h//4),max(4,w//2),rng),(w,h))
    elif V2 and rng.random()<.25:img=cv2.resize(lineart(max(16,h//2),max(8,w),rng),(w,h))
    ink=contrast(base,rng)
    # bands: a coloured block at the top (series logo) and/or bottom (publisher)
    y=0
    if rng.random()<.55:
        bh=int(h*rng.uniform(.08,.3));bc=rcolor(rng);img[:bh]=bc
        if rng.random()<.6:img[:bh]=cv2.resize(illustration(max(4,bh//2),max(4,w//2),rng),(w,bh))
        text_on(img,str(rng.integers(1,60)),(0,bh*.55,w,bh*.4),contrast(bc,rng),rng);y=bh
    if rng.random()<.6:
        bh=int(h*rng.uniform(.06,.16));bc=rcolor(rng);img[h-bh:]=bc
        text_on(img,words(rng)[:4],(w*.1,h-bh*.9,w*.8,bh*.8),contrast(bc,rng),rng,vertical=rng.random()<.5)
    # title down the spine, author below
    tl=int((h-y)*rng.uniform(.35,.65))
    text_on(img,words(rng),(w*.12,y+h*.03,w*.76,tl),ink,rng,vertical=True)
    if rng.random()<.7:text_on(img,words(rng)[:6],(w*.25,y+tl+h*.05,w*.5,(h-y)*.25),ink,rng,vertical=True)
    if rng.random()<.4:
        for _ in range(rng.integers(1,4)):
            yy=int(rng.uniform(0,h));cv2.line(img,(0,yy),(w,yy),tuple(int(v) for v in contrast(base,rng)),max(1,h//200))
    if rng.random()<.3:cv2.rectangle(img,(1,1),(w-2,h-2),tuple(int(v) for v in ink),max(1,w//25))
    if V3 and rng.random()<.5:  # rules running down the spine, a little in from each edge
        c=tuple(int(v) for v in (rcolor(rng,'vivid') if rng.random()<.6 else ink));t=max(1,int(w*rng.uniform(.03,.1)));o=int(w*rng.uniform(.04,.2))
        cv2.rectangle(img,(o,0),(o+t,h),c,-1);cv2.rectangle(img,(w-o-t,0),(w-o,h),c,-1)
    if V3 and rng.random()<.35:  # a split colour: the spine's art changes colour half way
        y0=int(h*rng.uniform(.3,.7));img[y0:]=(img[y0:]*.4+rcolor(rng)*.6).astype(np.uint8)
    return img
def cover_texture(h,w,rng,back=False):
    k=rng.random();base=rcolor(rng)
    if back:
        img=np.zeros((h,w,3),np.uint8);img[:]=base
        if rng.random()<.5:img=illustration(h,w,rng)
        ink=contrast(img.reshape(-1,3).mean(0),rng)
        for i in range(rng.integers(2,8)):text_on(img,words(rng),(w*.1,h*(.08+i*.07),w*.8,h*.05),ink,rng)
        # a barcode box
        bx,by,bw,bh=int(w*rng.uniform(.05,.55)),int(h*rng.uniform(.65,.85)),int(w*.38),int(h*.11)
        cv2.rectangle(img,(bx,by),(bx+bw,by+bh),(250,250,250),-1)
        x=bx+4
        while x<bx+bw-4:
            t=int(rng.integers(1,4));cv2.rectangle(img,(x,by+4),(x+t-1,by+int(bh*.75)),(10,10,10),-1);x+=t+int(rng.integers(1,4))
    else:
        img=(illustration(h,w,rng) if k<.4 else lineart(h,w,rng) if k<.65 else painted(h,w,rng) if k<.85 else np.full((h,w,3),base,np.uint8)) if V2 else (illustration(h,w,rng) if k<.75 else np.full((h,w,3),base,np.uint8))
        if rng.random()<.25:  # white or coloured border
            m=int(min(h,w)*rng.uniform(.03,.1));fr=img.copy();img[:]=rcolor(rng,'light' if rng.random()<.6 else None)
            img[m:h-m,m:w-m]=cv2.resize(fr,(w-2*m,h-2*m))
        ink=contrast(img[:h//4].reshape(-1,3).mean(0),rng)
        ty=h*rng.uniform(.04,.5)
        text_on(img,words(rng),(w*.06,ty,w*.88,h*rng.uniform(.08,.18)),ink,rng,vertical=rng.random()<.15)
        text_on(img,words(rng)[:8],(w*.2,ty+h*.2,w*.6,h*.05),ink,rng)
        if rng.random()<.5:text_on(img,str(rng.integers(1,60)),(w*rng.uniform(.6,.85),h*.04,w*.14,h*.1),ink,rng)
    if V3 and rng.random()<.4:  # two-tone: the lower part of the cover is a different block (white, a photo strip, a colour)
        y0=int(h*rng.uniform(.45,.8));c=rcolor(rng,'light' if rng.random()<.5 else None);img[y0:]=c
        if rng.random()<.6:img[y0:]=cv2.resize(illustration(max(8,(h-y0)//2),max(8,w//2),rng),(w,h-y0))
        for i in range(rng.integers(0,3)):text_on(img,words(rng),(w*.08,y0+(h-y0)*(.15+i*.3),w*.84,(h-y0)*.2),contrast(np.array(c,float),rng),rng)
    if rng.random()<(.5 if V3 else .3):  # obi band
        bh=int(h*rng.uniform(.18,.35));bc=rcolor(rng);img[h-bh:]=bc;inkb=contrast(bc,rng)
        for i in range(rng.integers(1,4)):text_on(img,words(rng),(w*.06,h-bh+bh*(.1+i*.28),w*.88,bh*.22),inkb,rng)
        cv2.line(img,(0,h-bh),(w,h-bh),tuple(int(v*.7) for v in bc),max(1,h//150))
    return img
def wood(h,w,rng):
    base=rng.uniform([70,40,20],[190,130,80]);p=perlin(h,w,rng,3)
    xs=np.linspace(0,rng.uniform(10,60),w)[None,:]+p*rng.uniform(5,25)
    g=(np.sin(xs+np.linspace(0,3,h)[:,None])*.5+.5)**2
    img=base*(.7+.3*g[...,None]);img*=rng.uniform(.5,1.1)
    if rng.random()<.5:img=np.transpose(cv2.resize(img.astype(np.float32),(h,w)),(1,0,2)) if False else img
    return np.clip(img,0,255).astype(np.uint8)
def fabric(h,w,rng):
    c1,c2=rcolor(rng,'muted'),rcolor(rng,'muted');n=rng.integers(3,9)
    yy,xx=np.mgrid[0:h,0:w];k=rng.random()
    if k<.35:pat=((xx//n+yy//n)%2).astype(np.float32)
    elif k<.6:pat=(np.sin((xx+yy)*rng.uniform(.3,1.2))*.5+.5).astype(np.float32)
    elif k<.8:pat=((xx%(2*n)<n)^(yy%(2*n)<n)).astype(np.float32)*.6+perlin(h,w,rng)*.4
    else:pat=perlin(h,w,rng,5)
    img=c1*pat[...,None]+c2*(1-pat[...,None]);img+=rng.normal(0,rng.uniform(4,18),(h,w,1))
    return np.clip(img,0,255).astype(np.uint8)
def clutter(img,rng,n):
    h,w=img.shape[:2]
    for _ in range(n):
        c=tuple(int(x) for x in rcolor(rng));x0,y0=int(rng.uniform(-.2,1)*w),int(rng.uniform(-.2,1)*h);ww,hh=int(rng.uniform(.05,.6)*w),int(rng.uniform(.03,.5)*h)
        k=rng.random()
        if k<.5:
            box=cv2.boxPoints(((x0+ww/2,y0+hh/2),(ww,hh),rng.uniform(-30,30))).astype(np.int32);cv2.fillPoly(img,[box],c,cv2.LINE_AA)
            if rng.random()<.5:cv2.polylines(img,[box],True,tuple(int(v*.6) for v in c),2,cv2.LINE_AA)
        elif k<.7:  # keyboard-like grid of keys
            kc=tuple(int(x) for x in rcolor(rng,'dark'));cv2.rectangle(img,(x0,y0),(x0+ww,y0+hh),tuple(int(v*.6) for v in kc),-1)
            s=max(6,int(rng.uniform(8,22)))
            for yy in range(y0+3,y0+hh-s,s+3):
                for xx in range(x0+3,x0+ww-s,s+3):cv2.rectangle(img,(xx,yy),(xx+s,yy+s),kc,-1)
        elif k<.85:cv2.circle(img,(x0,y0),int(min(ww,hh)/2),c,-1,cv2.LINE_AA)
        else:cv2.line(img,(x0,y0),(x0+ww,y0+hh),c,int(rng.uniform(2,12)),cv2.LINE_AA)
def background(h,w,rng,kind=None):
    k=kind or rng.choice(['wood','fabric','flat','dark','shelf'],p=[.3,.25,.15,.15,.15])
    if k=='wood':img=wood(h,w,rng)
    elif k=='fabric':img=fabric(h,w,rng)
    elif k=='flat':
        g=np.linspace(0,1,h)[:,None,None];img=np.clip(rcolor(rng,'light' if rng.random()<.5 else 'muted')*(1-g*rng.uniform(0,.4))+rng.normal(0,4,(h,w,1)),0,255).astype(np.uint8)
    elif k=='dark':img=np.clip(rng.uniform(5,45,3)+perlin(h,w,rng)[...,None]*rng.uniform(5,40)+rng.normal(0,5,(h,w,1)),0,255).astype(np.uint8)
    else:img=np.clip(wood(h,w,rng)*rng.uniform(.2,.5),0,255).astype(np.uint8)
    if rng.random()<.6:clutter(img,rng,int(rng.integers(1,7)))
    return img
# ---------------------------------------------------------------- composition
def paste_quad(canvas,ids,tex,quad,iid):
    h,w=tex.shape[:2];src=np.float32([[0,0],[w,0],[w,h],[0,h]]);M=cv2.getPerspectiveTransform(src,np.float32(quad))
    H,W=canvas.shape[:2];warped=cv2.warpPerspective(tex,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    m=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(m,np.int32(np.round(np.float32(quad)*8)),255,cv2.LINE_8,shift=3)
    al=cv2.GaussianBlur(m,(3,3),0).astype(np.float32)[...,None]/255.
    canvas[:]=(canvas*(1-al)+warped*al).astype(np.uint8)
    if ids is not None:ids[m>127]=iid
def side_face(canvas,quad,dirv,t,col):
    # the book's thickness: a strip beside an edge, drawn before the face (pages or the board), not part of any mask
    q=np.float32(quad);d=np.float32(dirv)*t
    for a,b in [(0,1),(1,2),(2,3),(3,0)]:
        e=q[b]-q[a];n=np.float32([e[1],-e[0]]);n/=np.linalg.norm(n)+1e-6
        if (n@d)>0:
            poly=np.int32(np.round(np.float32([q[a],q[b],q[b]+d,q[a]+d])*8));cv2.fillConvexPoly(canvas,poly,tuple(int(c) for c in col),cv2.LINE_AA,shift=3)
def homog(W,H,rng,rot=8,persp=.08):
    src=np.float32([[0,0],[W,0],[W,H],[0,H]]);j=np.float32([[rng.uniform(-persp,persp)*W,rng.uniform(-persp,persp)*H] for _ in range(4)])
    M=cv2.getPerspectiveTransform(src,src+j);a=math.radians(rng.uniform(-rot,rot));R=cv2.getRotationMatrix2D((W/2,H/2),math.degrees(a),1.)
    R3=np.vstack([R,[0,0,1]]);return R3@M
def tp(M,pts):
    p=np.hstack([np.float32(pts),np.ones((len(pts),1),np.float32)])@M.T;return p[:,:2]/p[:,2:3]
def photometric(img,rng):
    f=img.astype(np.float32)
    h,w=f.shape[:2]
    if rng.random()<.8:  # light falling across the scene
        gx,gy=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h));a=rng.uniform(0,2*math.pi)
        g=1+rng.uniform(0,.45)*(np.cos(a)*gx+np.sin(a)*gy);f*=g[...,None]
    if rng.random()<.35:  # a shadow
        pts=np.int32([[rng.uniform(-.2,1.2)*w,rng.uniform(-.2,1.2)*h] for _ in range(rng.integers(3,6))]);m=np.zeros((h,w),np.float32);cv2.fillPoly(m,[pts],1.)
        m=cv2.GaussianBlur(m,(0,0),rng.uniform(3,25));f*=(1-m*rng.uniform(.2,.55))[...,None]
    if rng.random()<.25:  # glare
        m=np.zeros((h,w),np.float32);cv2.ellipse(m,(int(rng.uniform(0,w)),int(rng.uniform(0,h))),(int(rng.uniform(10,w*.4)),int(rng.uniform(5,h*.15))),rng.uniform(0,180),0,360,1.,-1)
        m=cv2.GaussianBlur(m,(0,0),rng.uniform(4,20));f=f+(255-f)*m[...,None]*rng.uniform(.3,.85)
    f=f*rng.uniform(.6,1.25)+rng.uniform(-25,25)
    f=f*rng.uniform(.85,1.15,3)  # white balance
    if rng.random()<.3:f=255*(np.clip(f,0,255)/255)**rng.uniform(.7,1.4)
    f=np.clip(f,0,255).astype(np.uint8)
    k=rng.random()
    if k<.35:f=cv2.GaussianBlur(f,(0,0),rng.uniform(.4,1.8))
    elif k<.5:
        L=int(rng.integers(3,9));kern=np.zeros((L,L),np.float32);kern[L//2]=1/L;kern=cv2.warpAffine(kern,cv2.getRotationMatrix2D((L/2,L/2),rng.uniform(0,180),1),(L,L));f=cv2.filter2D(f,-1,kern/max(kern.sum(),1e-6))
    if rng.random()<.6:f=np.clip(f+rng.normal(0,rng.uniform(2,9),f.shape),0,255).astype(np.uint8)
    if rng.random()<.4:s=rng.uniform(.4,.8);sm=cv2.resize(f,(int(w*s),int(h*s)),interpolation=cv2.INTER_AREA);f=cv2.resize(sm,(w,h),interpolation=cv2.INTER_LINEAR)
    ok,b=cv2.imencode('.jpg',f[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,int(rng.uniform(45,95))]);f=cv2.imdecode(b,1)[...,::-1]
    return np.ascontiguousarray(f)
def spine_scene(rng,H=640,W=320):
    # a shelf row in "shelf plane" coordinates, then one camera homography for the whole picture
    PW,PH=W*3,int(H*1.25);plane=background(PH,PW,rng,rng.choice(['shelf','wood','fabric','dark','flat'],p=[.35,.2,.15,.15,.15]))
    ids=np.zeros((PH,PW),np.int32);quads={}
    target_h=H*(rng.uniform(.7,1.0) if V3 else rng.uniform(.55,.95));floor=PH*rng.uniform(.82,.95)
    if rng.random()<.7:  # the shelf board the books stand on
        cv2.rectangle(plane,(0,int(floor)),(PW,PH),tuple(int(v) for v in rng.uniform([60,35,15],[200,150,100])),-1)
    x=PW/2-target_h/rng.uniform(6,16)*rng.uniform(.3,.7)-rng.uniform(0,PW*.35);books=[];n=0
    hs=rng.uniform(.7,1.15)
    while x<PW*1.02 and n<40:
        h=target_h*rng.uniform(.8,1.12)*(hs if rng.random()<.5 else 1);asp=rng.uniform(4.5,22);w=h/asp
        if rng.random()<.1:x+=rng.uniform(w*.5,w*3)  # a gap
        tilt=0.
        if rng.random()<.18:tilt=rng.uniform(-14,14)
        books.append((x,w,h,tilt));x+=w*math.cos(math.radians(abs(tilt)))+rng.uniform(-.5,2.5)+(abs(math.sin(math.radians(tilt)))*h if tilt else 0);n+=1
    # the target: the book whose centre is nearest the plane centre
    order=list(range(len(books)))
    sparse=rng.random()<(.55 if V3 else .3)
    if sparse:  # one to three books standing apart (held, leaning on something, on a desk)
        keep=sorted(rng.choice(len(books),size=min(len(books),int(rng.integers(1,4))),replace=False).tolist());mid=min(range(len(books)),key=lambda j:abs(books[j][0]-PW/2))
        if mid not in keep:keep[0]=mid
        order=sorted(set(keep))
    series=None;run=0
    for i in order:
        bx,bw,bh,tilt=books[i];base=floor+rng.uniform(-3,3)
        q=np.float32([[bx,base-bh],[bx+bw,base-bh],[bx+bw,base],[bx,base]])
        if tilt:
            piv=q[3] if tilt<0 else q[2];R=cv2.getRotationMatrix2D((float(piv[0]),float(piv[1])),tilt,1.);q=(np.hstack([q,np.ones((4,1),np.float32)])@R.T).astype(np.float32)
        if run<=0 and rng.random()<.35:series=(int(rng.integers(0,1<<30)),bh,bw);run=int(rng.integers(2,9))
        if run>0 and series:
            run-=1;bh,bw=series[1]*rng.uniform(.99,1.01),series[2]*rng.uniform(.97,1.03)
            q=np.float32([[bx,base-bh],[bx+bw,base-bh],[bx+bw,base],[bx,base]])
            if tilt:
                piv=q[3] if tilt<0 else q[2];R=cv2.getRotationMatrix2D((float(piv[0]),float(piv[1])),tilt,1.);q=(np.hstack([q,np.ones((4,1),np.float32)])@R.T).astype(np.float32)
            tex=spine_texture(max(8,int(bh)),max(4,int(bw)),np.random.default_rng(series[0]))
            text_on(tex,str(int(rng.integers(1,40))),(0,bh*.8,bw,bh*.08),contrast(tex[int(bh*.84)].mean(0),rng),rng)
        else:tex=spine_texture(max(8,int(bh)),max(4,int(bw)),rng)
        if rng.random()<.5:  # the cover board or pages seen at the side
            col=np.clip(tex.reshape(-1,3).mean(0)*rng.uniform(.35,.8),0,255) if rng.random()<.6 else rng.uniform([200,190,170],[245,238,220])
            side_face(plane,q,(rng.choice([-1,1])*1.,rng.uniform(-.3,0)),bw*rng.uniform(.08,.5),col)
        paste_quad(plane,ids,tex,q,i+1);quads[i+1]=q
        if rng.random()<.5:cv2.line(plane,tuple(np.int32(q[0])),tuple(np.int32(q[3])),(0,0,0),1,cv2.LINE_AA)
    # camera: scale so the plane's centre band fills the picture, then a small homography
    s=1.;cx,cy=PW/2+rng.uniform(-.05,.05)*W,floor-target_h/2+rng.uniform(-.05,.05)*H
    A=np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s],[0,0,1]]);M=homog(W,H,rng,rot=7,persp=.07)@A
    img=cv2.warpPerspective(plane,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    idm=cv2.warpPerspective(ids.astype(np.float32),M,(W,H),flags=cv2.INTER_NEAREST,borderValue=0).astype(np.int32)
    inst=[]
    for k,q in quads.items():
        vis=int((idm==k).sum())
        if vis<60:continue
        qq=tp(M,q);full=cv2.contourArea(qq.astype(np.float32))
        if full<1 or vis/full<.35:continue
        inst.append({'id':k,'cls':0,'quad':qq.tolist()})
    return img,idm,inst
def cover_scene(rng,H=512,W=384):
    img=background(H*2,W*2,rng,rng.choice(['wood','fabric','flat','dark'],p=[.3,.35,.2,.15]));ids=np.zeros(img.shape[:2],np.int32);quads={}
    PH,PW=img.shape[:2];k=0
    def book(cx,cy,ch,ang,asp,back=False,extra=True):
        nonlocal k
        cw=ch*asp;q=cv2.boxPoints(((cx,cy),(cw,ch),ang)).astype(np.float32)
        # order: top-left, top-right, bottom-right, bottom-left in the book's own frame
        c=q.mean(0);a=math.radians(ang);u=np.float32([math.cos(a),math.sin(a)]);v=np.float32([-math.sin(a),math.cos(a)])
        q=np.float32([c-u*cw/2-v*ch/2,c+u*cw/2-v*ch/2,c+u*cw/2+v*ch/2,c-u*cw/2+v*ch/2])
        tex=cover_texture(max(16,int(ch)),max(12,int(cw)),rng,back)
        if extra and rng.random()<.75:
            pages=rng.uniform([215,205,185],[248,242,228]);d=(rng.uniform(-1,1),rng.uniform(-.2,1));t=ch*rng.uniform(.015,.06)
            side_face(img,q,d,t,pages)
        k+=1;paste_quad(img,ids,tex,q,k);quads[k]=q
    # other books first (under or beside), then the main one
    for _ in range(rng.integers(0,3)):
        ch=PH*rng.uniform(.3,.6);book(rng.uniform(0,PW),rng.uniform(0,PH),ch,rng.uniform(-40,40),rng.uniform(.62,.78),rng.random()<.3)
    main_h=PH*rng.uniform(.42,.88);book(PW/2+rng.uniform(-.08,.08)*PW,PH/2+rng.uniform(-.06,.06)*PH,main_h,rng.uniform(-12,12) if rng.random()<.8 else rng.uniform(-30,30),rng.uniform(.6,.8),rng.random()<.3)
    if rng.random()<.25:  # a hand holding it
        skin=rng.uniform([190,140,110],[245,205,175]);q=quads[k];e=int(rng.integers(0,4));p=(q[e]+q[(e+1)%4])/2
        ang=float(rng.uniform(0,180));ax=(int(main_h*.18),int(main_h*.09));ctr=tuple(int(v) for v in p)
        cv2.ellipse(img,ctr,ax,ang,0,360,tuple(int(v) for v in skin),-1,cv2.LINE_AA)
        ids[cv2.ellipse(np.zeros(ids.shape,np.uint8),ctr,ax,ang,0,360,1,-1)>0]=0
    A=np.float32([[.5,0,0],[0,.5,0],[0,0,1]]);M=homog(W,H,rng,rot=6,persp=.13)@A
    out=cv2.warpPerspective(img,M,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT)
    idm=cv2.warpPerspective(ids.astype(np.float32),M,(W,H),flags=cv2.INTER_NEAREST,borderValue=0).astype(np.int32)
    inst=[]
    for kk,q in quads.items():
        vis=int((idm==kk).sum());qq=tp(M,q);full=cv2.contourArea(qq.astype(np.float32))
        if vis<200 or full<1 or vis/full<.5:continue
        inst.append({'id':kk,'cls':1,'quad':qq.tolist()})
    return out,idm,inst
def make(i,outdir,kind):
    rng=np.random.default_rng(1000003*i+(7 if kind=='spine' else 13))
    if kind=='spine':img,idm,inst=spine_scene(rng)
    else:img,idm,inst=cover_scene(rng)
    img=photometric(img,rng)
    if rng.random()<.5:  # mirror
        img=img[:,::-1].copy();idm=idm[:,::-1].copy();W=img.shape[1]
        for t in inst:q=np.float32(t['quad']);q[:,0]=W-q[:,0];t['quad']=q[[1,0,3,2]].tolist()
    name=f'{kind}_{i:06d}'
    cv2.imwrite(os.path.join(outdir,name+'.jpg'),img[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,92])
    cv2.imwrite(os.path.join(outdir,name+'.png'),np.clip(idm,0,255).astype(np.uint8))
    with open(os.path.join(outdir,name+'.json'),'w') as f:json.dump({'inst':inst},f)
if __name__=='__main__':
    outdir,kind,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);os.makedirs(outdir,exist_ok=True)
    for i in range(a,b):
        try:make(i,outdir,kind)
        except Exception as e:print('fail',i,e,flush=True)
