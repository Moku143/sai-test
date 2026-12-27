# Practice scenes, part 4: a book HELD IN A HAND in front of a wall (or lying on a desk), taken with a phone held upright.
# The camera is a pinhole, the book a box with six faces, the hand a set of rounded limbs shaded by their own height.
# Everything is drawn here; no photograph is used. What the earlier scenes did not have:
#   · hands: arm, sleeve, palm behind the book, fingers round its sides, a thumb on the cover;
#   · covers with a printed panel, a frame, a picture of a notebook: a rectangle inside the rectangle (the net took the
#     inner one for the book);
#   · the whole upright 3:4 photo with the book somewhere in it, thin spines included;
#   · masks of the WHOLE face, also where a finger lies over it (the corners are wanted, not what is visible).
import numpy as np,cv2,json,os,sys,math
import gen as G
from gen import rcolor,contrast,words,text_on,perlin,illustration,lineart,painted,spine_texture,cover_texture,wood,fabric,background,font,FONTS,HANGUL,KANA
H,W=640,480
def rot(yaw,pitch,roll):
    cy,sy,cp,sp,cr,sr=math.cos(yaw),math.sin(yaw),math.cos(pitch),math.sin(pitch),math.cos(roll),math.sin(roll)
    Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);P=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);R=np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]]);return R@P@Y
# ---------------------------------------------------------------- skin and cloth: limbs with a height, lit from one side
def limbs(parts,h,w,k=6.):
    # parts: [(x0,y0,r0,x1,y1,r1)…] in pixels. → height field (0 outside) of their smooth union
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);z=None
    for part in parts:
        x0,y0,r0,x1,y1,r1=[float(v) for v in part];dx,dy=x1-x0,y1-y0;L2=dx*dx+dy*dy+1e-6;t=np.clip(((xx-x0)*dx+(yy-y0)*dy)/L2,0,1);r=r0+(r1-r0)*t
        d2=(xx-x0-t*dx)**2+(yy-y0-t*dy)**2;f=(r*r-d2)/np.maximum(r,1)      # >0 inside, about 2*(distance to the edge)
        z=f if z is None else np.maximum(z,f)+np.maximum(k-np.abs(z-f),0)**2/(4*k)
    return z.astype(np.float32)
def lit(z,rng,light,scale):
    # z: field; brightness from the slope of a rounded height
    scale=float(scale);hgt=np.sqrt(np.maximum(z,0)*scale).astype(np.float32);hgt=cv2.GaussianBlur(hgt,(0,0),max(.8,scale*.03));gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)/8
    n=1/np.sqrt(gx*gx+gy*gy+1);return np.clip((light[2]-gx*light[0]-gy*light[1])*n,0,1.4)
SKINS=[((236,196,170),(214,150,126)),((226,182,152),(200,136,110)),((214,164,130),(184,118,92)),((186,134,102),(150,92,68)),((140,96,72),(108,66,48)),((92,62,48),(70,42,32)),((244,208,186),(226,160,140))]
def paint(img,z,col,shade,soft=1.):
    a=np.clip(z/(2*soft)+.5,0,1)[...,None];img[:]=(img*(1-a)+np.clip(col*shade[...,None],0,255)*a).astype(np.uint8)
class Hand:
    def __init__(s,rng,mm,light):
        s.rng,s.mm,s.light=rng,mm,light;a,b=SKINS[int(rng.choice(len(SKINS),p=[.24,.22,.2,.12,.07,.05,.1]))];s.a,s.b=np.float32(a)*rng.uniform(.9,1.05),np.float32(b)*rng.uniform(.9,1.05)
    def tex(s,h,w):
        p=cv2.resize(s.rng.random((max(2,h//24),max(2,w//24))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);q=s.rng.normal(0,1.6,(h,w,1)).astype(np.float32);t=np.clip(p*.7,0,1)[...,None];return s.a*(1-t)+s.b*t+q
    def draw(s,img,parts,nails=()):
        h,w=img.shape[:2];z=limbs(parts,h,w,k=max(2.,8*s.mm));sh=.45+.62*lit(z,s.rng,s.light,14*s.mm);paint(img,z,s.tex(h,w),sh,.8)
        for (x,y,r,ang) in nails:
            m=np.zeros((h,w),np.uint8);cv2.ellipse(m,(int(x),int(y)),(max(1,int(r*1.0)),max(1,int(r*.72))),math.degrees(ang),0,360,255,-1,cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),max(.6,r*.1))[...,None]/255.*.6
            img[:]=np.clip(img*(1-m)+np.float32([246,214,204])*m*s.rng.uniform(.85,1.05),0,255).astype(np.uint8)
        # creases across the joints
        for (x0,y0,r0,x1,y1,r1) in parts:
            if r0>14*s.mm or s.rng.random()<.4:continue
            for t in (.45,.52):
                cx,cy=x0+(x1-x0)*t,y0+(y1-y0)*t;L=math.hypot(x1-x0,y1-y0)+1e-6;nx,ny=-(y1-y0)/L,(x1-x0)/L;r=r0*.62;cv2.line(img,(int(cx-nx*r),int(cy-ny*r)),(int(cx+nx*r),int(cy+ny*r)),tuple(float(v)*.72 for v in s.b),1,cv2.LINE_AA)
        return z>0
def sleeve(img,rng,p0,r0,p1,r1,light,mm):
    h,w=img.shape[:2];z=limbs([(p0[0],p0[1],r0,p1[0],p1[1],r1)],h,w);z=z+cv2.resize(rng.normal(0,1,(max(2,h//40),max(2,w//40))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*6*mm
    c=rcolor(rng);yy,xx=np.mgrid[0:h,0:w].astype(np.float32);d=np.float32([p1[0]-p0[0],p1[1]-p0[1]]);L=float(np.linalg.norm(d))+1e-6;d/=L;t=(xx-p0[0])*d[0]+(yy-p0[1])*d[1];n=-(xx-p0[0])*d[1]+(yy-p0[1])*d[0]
    k=rng.random();per=max(2.,rng.uniform(2,6)*mm);col=np.zeros((h,w,3),np.float32)+np.float32(c)
    if k<.35:col*=(1+.16*np.sin(n/per*2*math.pi))[...,None]                       # ribs along the arm
    elif k<.6:                                                                    # quilting: stitched lines, soft swells
        g=rng.uniform(16,34)*mm;u=np.abs(((t+n)/g)%1-.5)*2;v=np.abs(((t-n)/g)%1-.5)*2;col*=(.8+.28*np.sqrt(np.clip(np.minimum(u,v),0,1)))[...,None]
    elif k<.75:col*=(1+.1*np.sin((t+n)/per*2*math.pi)*np.sin((t-n)/per*2*math.pi))[...,None]
    sh=.5+.6*lit(z,rng,light,26*mm);col+=rng.normal(0,rng.uniform(2,7),(h,w,1));paint(img,z,col,sh,1.)
    if rng.random()<.6:                                                           # the cuff
        q=limbs([(p1[0]-d[0]*22*mm,p1[1]-d[1]*22*mm,r1*.98,p1[0]+d[0]*4*mm,p1[1]+d[1]*4*mm,r1*.92)],h,w);cc=np.float32(c)*rng.uniform(.75,1.1) if rng.random()<.7 else np.float32(rcolor(rng))
        col=np.zeros((h,w,3),np.float32)+cc;col*=(1+.2*np.sin(n/max(1.5,3*mm)*2*math.pi))[...,None];paint(img,q,col,.5+.6*lit(q,rng,light,22*mm),1.)
# ---------------------------------------------------------------- walls and rooms, the far end out of focus
def wall(rng):
    v=rng.uniform(120,240);c=np.float32([v,v,v])*(1+rng.uniform(-.09,.09,3));img=np.zeros((H,W,3),np.float32)+c
    k=rng.random();amp=rng.uniform(1.5,11)
    if k<.45:                                                                      # woven wallpaper: short threads both ways
        a=rng.normal(0,1,(H,W)).astype(np.float32);b=cv2.blur(a,(int(rng.integers(5,15)),1))*3+cv2.blur(rng.normal(0,1,(H,W)).astype(np.float32),(1,int(rng.integers(5,15))))*3;img+=(b*amp*.7)[...,None]
    elif k<.75:img+=(cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),rng.uniform(.7,2.4))*amp*2.2)[...,None]   # plaster
    elif k<.85:                                                                    # stripes, tiles
        g=int(rng.integers(20,120));xx=np.arange(W)[None,:];yy=np.arange(H)[:,None];m=(xx%g<rng.integers(1,4))|((yy%g<rng.integers(1,4)) if rng.random()<.5 else False);img[np.broadcast_to(m,(H,W))]*=rng.uniform(.8,.95)
    img*=(1+(perlin(H,W,rng,2)-.5)*rng.uniform(0,.35))[...,None]
    gx,gy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));a=rng.uniform(0,2*math.pi);img*=(1+rng.uniform(0,.35)*(np.cos(a)*gx+np.sin(a)*gy))[...,None]
    for _ in range(int(rng.integers(0,4)) if rng.random()<.35 else 0):              # marks on the wall
        cv2.ellipse(img,(int(rng.uniform(0,W)),int(rng.uniform(0,H))),(int(rng.uniform(1,5)),int(rng.uniform(2,14))),rng.uniform(0,180),0,360,tuple(float(x) for x in c*rng.uniform(.3,.75)),-1,cv2.LINE_AA)
    img=np.clip(img,0,255).astype(np.uint8)
    if rng.random()<.75:                                                            # furniture at the side or the foot of the picture
        L=img.copy()
        for _ in range(int(rng.integers(1,5))):
            c2=tuple(int(x) for x in rcolor(rng,'dark' if rng.random()<.6 else None));side=rng.random()<.5;x=rng.uniform(.55,1.05)*W if side else rng.uniform(-.05,.45)*W;y=rng.uniform(.45,1.0)*H
            q=np.float32([[x,y],[x+(1 if side else -1)*W*.8,y+rng.uniform(-.25,.25)*H],[x+(1 if side else -1)*W*.8,H*1.4],[x+rng.uniform(-.1,.1)*W,H*1.4]]);cv2.fillPoly(L,[q.astype(np.int32)],c2,cv2.LINE_AA)
            if rng.random()<.5:cv2.line(L,tuple(int(v) for v in q[0]),tuple(int(v) for v in q[1]),tuple(int(x) for x in rcolor(rng)),int(rng.integers(1,9)),cv2.LINE_AA)
            if rng.random()<.35:cv2.circle(L,(int(x),int(y)),int(rng.uniform(8,60)),tuple(int(v) for v in rcolor(rng,'dark')),int(rng.integers(3,20)),cv2.LINE_AA)
        s=rng.uniform(.6,6);img=cv2.GaussianBlur(L,(0,0),s) if rng.random()<.7 else L
        if rng.random()<.7:img=np.clip(img+rng.normal(0,rng.uniform(1,4),(H,W,1)),0,255).astype(np.uint8)
    return img
def room(rng):
    k=rng.random()
    if k<.58:return wall(rng)
    if k<.72:                                                                       # a room far behind, blurred
        img=background(H,W,rng);G.clutter(img,rng,int(rng.integers(4,14)));return cv2.GaussianBlur(img,(0,0),rng.uniform(3,14))
    return background(H,W,rng)
# ---------------------------------------------------------------- printed faces
def stacked(img,s,box,col,rng,path=None):
    # words set upright one under the other, as on Korean and Japanese spines
    x,y,w,h=box;n=len(s)
    if n<1 or w<5:return
    path=path or rng.choice([f for f in FONTS if 'CJK' in f]);size=int(min(w*.95,h/n*.98))
    if size<5:return
    f=font(path,size);step=min(h/n,size*rng.uniform(1.0,1.25))
    from PIL import Image,ImageDraw
    P=Image.new('L',(int(w),int(h)),0);d=ImageDraw.Draw(P)
    for i,ch in enumerate(s):
        tw=f.getlength(ch);d.text(((w-tw)/2,i*step-size*.12),ch,font=f,fill=255)
    a=np.array(P,np.float32)[...,None]/255.;x,y=int(x),int(y);r=img[y:y+a.shape[0],x:x+a.shape[1]];a=a[:r.shape[0],:r.shape[1]];r[:]=(r*(1-a)+np.float32(col)*a).astype(np.uint8)
def spine4(h,w,rng):
    k=rng.random()
    if k<.42:return spine_texture(h,w,rng)
    base=rcolor(rng,'light' if rng.random()<.5 else None);img=np.zeros((h,w,3),np.uint8);img[:]=base;ink=contrast(base,rng)
    if rng.random()<.35:bh=int(h*rng.uniform(.01,.06));img[:bh]=rcolor(rng,'dark' if rng.random()<.6 else None)      # a cap of colour
    if rng.random()<.25:bh=int(h*rng.uniform(.01,.06));img[h-bh:]=rcolor(rng)
    y=h*rng.uniform(.03,.1);ko=''.join(rng.choice(HANGUL if rng.random()<.75 else KANA,int(rng.integers(3,16))))
    if rng.random()<.4:
        r=int(w*rng.uniform(.3,.46));cv2.circle(img,(w//2,int(y+r)),r,tuple(int(v) for v in rcolor(rng,'dark')),-1,cv2.LINE_AA);y+=2.4*r
    up=rng.random()<.5
    if rng.random()<.6:
        s=words(rng)[:8];hh=h*rng.uniform(.08,.22);stacked(img,s,(w*.2,y,w*.6,hh),ink,rng) if up else text_on(img,s,(w*.22,y,w*.56,hh),ink,rng,vertical=True);y+=hh+h*.02
    hh=(h-y)*rng.uniform(.4,.75);stacked(img,ko,(w*.12,y,w*.76,hh),ink if rng.random()<.7 else rcolor(rng,'dark'),rng) if up else text_on(img,ko,(w*.12,y,w*.76,hh),ink,rng,vertical=True)
    if rng.random()<.6:text_on(img,words(rng)[:7],(w*.25,h*.86,w*.5,h*.1),ink,rng,vertical=True)
    return img
def inner_object(img,rng,x,y,w,h):
    # a picture of something four-sided inside the cover: a notebook, a card, a window, a photo in a frame
    x,y,w,h=int(x),int(y),int(w),int(h)
    if w<12 or h<12:return
    k=rng.random();c=rcolor(rng,'light' if rng.random()<.6 else None);t=np.zeros((h,w,3),np.uint8);t[:]=c
    if k<.35:t=cv2.resize(illustration(max(8,h//2),max(8,w//2),rng),(w,h))
    elif k<.55:t=cv2.resize(lineart(max(16,h//2),max(16,w//2),rng),(w,h))
    ink=contrast(t.reshape(-1,3).mean(0),rng)
    for i in range(int(rng.integers(1,8))):text_on(t,words(rng),(w*rng.uniform(.05,.2),h*(.06+i*.12),w*rng.uniform(.4,.75),h*rng.uniform(.04,.1)),ink if rng.random()<.6 else rcolor(rng,'vivid'),rng)
    if rng.random()<.3:
        g=max(4,int(w*rng.uniform(.03,.08)))
        t[::g]=(t[::g]*.88).astype(np.uint8);t[:,::g]=(t[:,::g]*.88).astype(np.uint8)
    a=rng.uniform(-9,9) if rng.random()<.35 else 0;R=cv2.getRotationMatrix2D((w/2,h/2),a,1.);q=np.float32([[0,0],[w,0],[w,h],[0,h]]);q=(np.hstack([q,np.ones((4,1),np.float32)])@R.T).astype(np.float32)+np.float32([x,y])
    if rng.random()<.45:                                                            # its shadow on the picture
        m=np.zeros(img.shape[:2],np.uint8);cv2.fillPoly(m,[(q+np.float32([w*.02,h*.02])).astype(np.int32)],255);m=cv2.GaussianBlur(m,(0,0),max(1,w*.02))[...,None]/255.;img[:]=(img*(1-m*.35)).astype(np.uint8)
    G.paste_quad(img,None,t,q,0)
    if rng.random()<.3:
        for i in range(12):                                                         # a spiral binding
            yy=int(y+h*(i+.5)/12);cv2.ellipse(img,(x,yy),(max(2,int(w*.045)),max(1,int(h*.008))),0,0,360,(25,25,25),max(1,w//90),cv2.LINE_AA)
def cover4(h,w,rng,back):
    k=rng.random()
    if k<.3:img=cover_texture(h,w,rng,back)
    elif k<.68:                                                                      # a frame round a panel
        base=rcolor(rng);img=np.zeros((h,w,3),np.uint8);img[:]=base
        if rng.random()<.3:img=cv2.resize(illustration(max(8,h//3),max(8,w//3),rng),(w,h))
        mx,mt,mb=w*rng.uniform(.04,.24),h*rng.uniform(.03,.22),h*rng.uniform(.03,.24);x0,y0,x1,y1=int(mx),int(mt),int(w-(mx if rng.random()<.8 else w*rng.uniform(.03,.2))),int(h-mb)
        c=rcolor(rng);pc=np.zeros((max(4,y1-y0),max(4,x1-x0),3),np.uint8);pc[:]=c;r=rng.random()
        if r<.25:pc=cv2.resize(illustration(max(8,pc.shape[0]//2),max(8,pc.shape[1]//2),rng),(pc.shape[1],pc.shape[0]))
        elif r<.4:pc=cv2.resize(painted(max(16,pc.shape[0]//2),max(16,pc.shape[1]//2),rng),(pc.shape[1],pc.shape[0]))
        ink=contrast(pc.reshape(-1,3).mean(0),rng);ph,pw=pc.shape[:2]
        n=int(rng.integers(4,16)) if back else int(rng.integers(1,5));s=rng.uniform(.02,.035) if back else rng.uniform(.05,.12)
        yy=ph*rng.uniform(.05,.25)
        for i in range(n):text_on(pc,words(rng)+(' '+words(rng) if back else ''),(pw*.07,yy,pw*rng.uniform(.4,.86),ph*s),ink,rng);yy+=ph*s*rng.uniform(1.1,1.6)
        if not back and rng.random()<.4:                                             # a drawing in a few strokes
            p=np.float32([pw*rng.uniform(.2,.6),ph*rng.uniform(.5,.75)])
            for _ in range(int(rng.integers(6,24))):
                a=p+rng.normal(0,pw*.1,2);cv2.polylines(pc,[np.int32([a,a+rng.normal(0,pw*.07,2),a+rng.normal(0,pw*.12,2)])],False,(20,20,20),int(rng.integers(1,3)),cv2.LINE_AA)
        img[y0:y0+ph,x0:x0+pw]=pc[:max(0,h-y0),:max(0,w-x0)]
        if rng.random()<.35:cv2.rectangle(img,(x0,y0),(x0+pw,y0+ph),tuple(int(v) for v in contrast(base,rng)),max(1,w//120))
    else:                                                                            # a picture with things in it, bands above and below
        img=cv2.resize(wood(max(16,h//2),max(16,w//2),rng) if rng.random()<.35 else illustration(max(16,h//2),max(16,w//2),rng) if rng.random()<.6 else fabric(max(16,h//2),max(16,w//2),rng),(w,h))
        for _ in range(int(rng.integers(1,4))):
            iw,ih=w*rng.uniform(.25,.75),h*rng.uniform(.18,.7);inner_object(img,rng,rng.uniform(.03,.9)*(w-iw),rng.uniform(.05,.95)*(h-ih),iw,ih)
        if rng.random()<.6:
            bh=int(h*rng.uniform(.12,.3));img[:bh]=rcolor(rng,'light' if rng.random()<.6 else None);ink=contrast(img[2,2].astype(float),rng);text_on(img,words(rng),(w*.2,bh*.25,w*.72,bh*.6),ink,rng)
        if rng.random()<.4:bh=int(h*rng.uniform(.12,.3));img[h-bh:]=rcolor(rng,'dark' if rng.random()<.6 else None);[text_on(img,words(rng),(w*.07,h-bh*(.9-.25*i),w*.8,bh*.18),contrast(img[h-3,3].astype(float),rng),rng) for i in range(3)]
        if rng.random()<.35:cv2.rectangle(img,(0,0),(int(w*rng.uniform(.03,.25)),h),tuple(int(v) for v in rcolor(rng,'dark')),-1)
    if rng.random()<.3:img[:int(h*rng.uniform(.01,.04))]=rcolor(rng,'dark' if rng.random()<.6 else None)                                                      # a thin cap of colour along the head
    if back and rng.random()<.7:
        bx,by,bw,bh=int(w*rng.uniform(.04,.6)),int(h*rng.uniform(.06,.86)),int(w*rng.uniform(.2,.36)),int(h*rng.uniform(.06,.12));cv2.rectangle(img,(bx,by),(bx+bw,by+bh),(250,250,250),-1);x=bx+3
        while x<bx+bw-3:t=int(rng.integers(1,4));cv2.rectangle(img,(x,by+3),(x+t-1,by+int(bh*.75)),(10,10,10),-1);x+=t+int(rng.integers(1,4))
    if rng.random()<.2:                                                              # a sticker
        s=w*rng.uniform(.12,.3);inner_object(img,rng,rng.uniform(0,w-s),rng.uniform(0,h*.85),s,s*rng.uniform(.4,1))
    if rng.random()<.35:cv2.line(img,(int(w*rng.uniform(.02,.06)),0),(int(w*rng.uniform(.02,.06)),h),tuple(int(v*.8) for v in img[h//2,int(w*.05)]),1,cv2.LINE_AA)   # the fold beside the spine
    return img
def pages(h,w,rng,across):
    c=rng.uniform([205,196,176],[250,246,236]);img=np.zeros((h,w,3),np.float32)+c;n=rng.normal(0,rng.uniform(3,11),(h if across else 1,1 if across else w,1));img+=n;return np.clip(img,0,255).astype(np.uint8)
# ---------------------------------------------------------------- the box and the camera
def corners(R,T,f,x0,y0,x1,y1,z):
    P=np.array([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],float)@R.T+T;return np.float32(np.stack([W/2+f*P[:,0]/P[:,2],H/2+f*P[:,1]/P[:,2]],1)),P
def faces(R,T,f,w,h,t,ox=0,oy=0):
    # the box: front face z=0 (towards the camera), depth t away from it. → visible faces, far ones first
    out=[]
    def add(name,p,nrm):
        P=np.array(p,float)@R.T+T;n=R@np.array(nrm,float)
        if n@P.mean(0)<0:out.append((P[:,2].mean(),name,np.float32(np.stack([W/2+f*P[:,0]/P[:,2],H/2+f*P[:,1]/P[:,2]],1))))
    x0,x1,y0,y1=ox-w/2,ox+w/2,oy-h/2,oy+h/2
    add('left',[[x0,y0,t],[x0,y0,0],[x0,y1,0],[x0,y1,t]],[-1,0,0]);add('right',[[x1,y0,0],[x1,y0,t],[x1,y1,t],[x1,y1,0]],[1,0,0])
    add('top',[[x0,y0,t],[x1,y0,t],[x1,y0,0],[x0,y0,0]],[0,-1,0]);add('bottom',[[x0,y1,0],[x1,y1,0],[x1,y1,t],[x0,y1,t]],[0,1,0])
    add('front',[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]],[0,0,-1]);out.sort(key=lambda o:(o[1]=='front',-o[0]));return out
def put(img,tex,q,shade=1.):
    if cv2.contourArea(q)<4 or np.abs(q).max()>6000:return
    if shade!=1.:tex=np.clip(tex.astype(np.float32)*shade,0,255).astype(np.uint8)
    G.paste_quad(img,None,tex,q,0)
def contact(img,q,rng,k,s):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[(q+np.float32([rng.uniform(-.3,.3)*s,rng.uniform(0,.8)*s])).astype(np.int32)],255);m=cv2.GaussianBlur(m,(0,0),max(.8,s))[...,None]/255.;img[:]=(img*(1-m*k)).astype(np.uint8)
def light_dir(rng):a=rng.uniform(0,2*math.pi);return (math.cos(a)*.55,math.sin(a)*.4-.25,.9)
def soft(v):return int(max(8,min(900,v)))
def spine_held(rng):
    img=room(rng);L=light_dir(rng);n=int(rng.choice([1,2,3],p=[.66,.24,.1]));bk=[]
    for i in range(n):h=rng.uniform(120,290);bk.append([h,h*rng.uniform(.6,.82),float(np.clip(rng.gamma(2.2,8)+4,4,75))])
    hm=max(b[0] for b in bk);f=W*rng.uniform(.95,1.5);frac=rng.uniform(.42,.97) if rng.random()<.85 else rng.uniform(.3,.5);Z=f*hm/(H*frac)
    R=rot(rng.normal(0,.16),rng.normal(0,.13),rng.normal(0,.09) if rng.random()<.85 else rng.uniform(-.5,.5));cx,cy=rng.normal(0,.09)*W,rng.normal(0,.05)*H;T=np.array([cx*Z/f,cy*Z/f,Z]);mm=f/Z
    held=rng.random()<.82;tot=sum(b[2] for b in bk);x=-tot/2;pl=[]
    for h,w,t in bk:pl.append((x+t/2,(hm-h)/2*rng.choice([1,-1,rng.uniform(-1,1)]),h,w,t));x+=t+(rng.uniform(0,3) if rng.random()<.5 else 0)
    c2=lambda X,Y,Zz=0.:(lambda P:(W/2+f*P[0]/P[2],H/2+f*P[1]/P[2]))(R@np.array([X,Y,Zz],float)+T)
    sd=rng.choice([-1,1]);y0=rng.uniform(-.05,.42)*hm                                 # the side the arm comes from; how high the hand holds
    hand=Hand(rng,mm,L)
    if held:
        wr=c2(sd*(tot/2+rng.uniform(20,60)),y0+rng.uniform(60,120),rng.uniform(30,90));el=(W/2+sd*rng.uniform(.15,.75)*W,H*rng.uniform(1.02,1.35)) if rng.random()<.85 else (W/2+sd*W*.9,wr[1]+rng.uniform(-.1,.3)*H)
        pm=c2(sd*(tot/2+rng.uniform(5,30)),y0+rng.uniform(5,40),60);rw=rng.uniform(26,34)*mm
        hand.draw(img,[(el[0],el[1],rw*1.25,wr[0],wr[1],rw),(wr[0],wr[1],rw,pm[0],pm[1],rng.uniform(34,46)*mm)])
        if rng.random()<.9:
            u=rng.uniform(.25,.8);p=(el[0]+(wr[0]-el[0])*u,el[1]+(wr[1]-el[1])*u);sleeve(img,rng,el,rw*rng.uniform(1.6,2.7),p,rw*rng.uniform(1.25,1.9),L,mm)
    fr=[]
    for ox,oy,h,w,t in pl:
        F=faces(R,T,f,t,h,w,ox,oy);tc=rcolor(rng)
        for z,name,q in F:
            if name=='front':fr.append((q,h,t));continue
            if name in('left','right'):put(img,cover4(soft(h*mm),soft(w*mm*.5),rng,rng.random()<.5) if rng.random()<.6 else np.zeros((8,8,3),np.uint8)+np.uint8(np.clip(tc,0,255)),q,rng.uniform(.5,.95))
            else:put(img,pages(soft(w*mm*.3),soft(t*mm),rng,False),q,rng.uniform(.6,1.))
    if held:
        # fingers round the far side, the thumb along the near one: on the covers, behind the spine's own plane
        r=rng.uniform(8,10.5)
        for i in range(int(rng.integers(2,5))):
            y=y0-rng.uniform(0,18)+i*rng.uniform(17,22);out=rng.uniform(12,52);tip=c2(-sd*(tot/2+rng.uniform(-6,out*.4)),y+rng.uniform(-12,12),rng.uniform(4,40));base=c2(-sd*(tot/2+out),y+rng.uniform(-6,20),rng.uniform(40,90))
            a=math.atan2(tip[1]-base[1],tip[0]-base[0]);hand.draw(img,[(base[0],base[1],r*1.06*mm,tip[0],tip[1],r*.92*mm)],[(tip[0]+math.cos(a)*r*.1*mm,tip[1]+math.sin(a)*r*.1*mm,r*.62*mm,a)] if rng.random()<.6 else ())
        b=c2(sd*(tot/2+rng.uniform(16,44)),y0+rng.uniform(10,50),50);tp=c2(sd*(tot/2+rng.uniform(-3,16)),y0-rng.uniform(15,75),rng.uniform(5,40));hand.draw(img,[(b[0],b[1],13*mm,tp[0],tp[1],9.6*mm)],())
    ids=np.zeros((H,W),np.uint8);inst=[]
    for i,(q,h,t) in enumerate(fr):
        if rng.random()<.6:contact(img,q,rng,rng.uniform(.1,.45),rng.uniform(1.5,8)*mm)
        put(img,spine4(soft(h*mm*1.3),max(6,soft(t*mm*1.3)),rng),q,rng.uniform(.8,1.05));m=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(m,np.int32(np.round(q*8)),1,cv2.LINE_8,shift=3);ids[m>0]=i+1;inst.append({'id':i+1,'cls':0,'quad':q.tolist()})
    if held and rng.random()<.14:                                                      # the foot of the spine between finger and thumb
        q=fr[int(rng.integers(0,len(fr)))][0];e=(q[2]+q[3])/2;up=(q[0]+q[1])/2-e;up/=np.linalg.norm(up)+1e-6;s=rng.choice([-1,1]);a=e+np.float32([s*45*mm,30*mm]);tp=e+up*rng.uniform(2,22)*mm+np.float32([s*rng.uniform(-6,14)*mm,0]);hand.draw(img,[(a[0],a[1],11*mm,tp[0],tp[1],9.5*mm)],[(tp[0],tp[1],6*mm,math.atan2(tp[1]-a[1],tp[0]-a[0]))])
    return img,ids,[t for t in inst if visible(t,ids)]
def visible(t,ids):
    q=np.float32(t['quad']);a=cv2.contourArea(q)
    return a>30 and (ids==t['id']).sum()>.55*a
def cover_held(rng):
    img=room(rng) if rng.random()<.72 else background(H,W,rng);L=light_dir(rng);h=rng.uniform(120,300);w=h*(rng.uniform(.58,.86) if rng.random()<.93 else rng.uniform(.86,1.2));t=float(np.clip(rng.gamma(2.2,8)+3,3,70))
    f=W*rng.uniform(.95,1.5);frac=rng.uniform(.45,.96);Z=max(f*h/(H*frac),f*w/(W*rng.uniform(.8,.98)))
    R=rot(rng.normal(0,.13),rng.normal(0,.13),rng.normal(0,.06) if rng.random()<.85 else rng.uniform(-.6,.6));T=np.array([rng.normal(0,.05)*W*Z/f,rng.normal(0,.05)*H*Z/f,Z]);mm=f/Z
    c2=lambda X,Y,Zz=0.:(lambda P:(W/2+f*P[0]/P[2],H/2+f*P[1]/P[2]))(R@np.array([X,Y,Zz],float)+T)
    grip=rng.choice(['below','side','two','none'],p=[.42,.24,.1,.24]);hand=Hand(rng,mm,L);r=rng.uniform(8,10.5);front=[]
    def arm(sx,sy,ex,ey):
        rw=rng.uniform(26,34)*mm;hand.draw(img,[(ex,ey,rw*1.25,sx,sy,rw),(sx,sy,rw,(sx*.4+c2(0,0,30)[0]*.6),(sy*.6+c2(0,0,30)[1]*.4),rng.uniform(36,48)*mm)])
        if rng.random()<.9:u=rng.uniform(.1,.75);p=(ex+(sx-ex)*u,ey+(sy-ey)*u);sleeve(img,rng,(ex,ey),rw*rng.uniform(1.6,2.8),p,rw*rng.uniform(1.25,2.),L,mm)
    if grip=='below':
        p=c2(rng.uniform(-.3,.3)*w,h/2+rng.uniform(-30,55),t+10);arm(p[0],p[1],W/2+rng.uniform(-.7,.7)*W,H*rng.uniform(1.05,1.4))
        for sd in ((-1,1) if rng.random()<.6 else (int(rng.choice([-1,1])),)):          # fingertips looking out from behind the sides
            y=rng.uniform(-.05,.35)*h
            for i in range(int(rng.integers(1,4))):
                b=c2(sd*(w/2-30),y+i*rng.uniform(18,34)+rng.uniform(0,20),t+12);e=c2(sd*(w/2+rng.uniform(-4,42)),y+i*20+rng.uniform(-25,8),t+rng.uniform(4,14));a=math.atan2(e[1]-b[1],e[0]-b[0]);hand.draw(img,[(b[0],b[1],r*1.06*mm,e[0],e[1],r*.92*mm)],[(e[0],e[1],r*.6*mm,a)] if rng.random()<.25 else ())
        if rng.random()<.45:x=rng.uniform(-.38,.38)*w;front.append(((x+rng.uniform(-25,25),h/2+rng.uniform(18,50)),(x,h/2-rng.uniform(6,60)),11.5))
    elif grip in('side','two'):
        for sd in ((-1,1) if grip=='two' else (int(rng.choice([-1,1])),)):
            y=rng.uniform(-.1,.42)*h;p=c2(sd*(w/2+rng.uniform(5,40)),y+rng.uniform(20,60),t+10);arm(p[0],p[1],W/2+sd*rng.uniform(.4,1.1)*W,H*rng.uniform(.9,1.4))
            for i in range(int(rng.integers(0,4))):b=c2(sd*(w/2+22),y+i*20,t+8);e=c2(sd*(w/2-15),y+i*20-8,t+8);hand.draw(img,[(b[0],b[1],r*1.06*mm,e[0],e[1],r*.92*mm)],())
            if rng.random()<.8:front.append(((sd*(w/2+rng.uniform(16,40)),y+rng.uniform(0,30)),(sd*(w/2-rng.uniform(5,48)),y-rng.uniform(0,30)),11.5))
            if rng.random()<.2:
                for i in range(3):front.append(((sd*(w/2+30),y+34+i*20),(sd*(w/2-rng.uniform(3,28)),y+30+i*20),r))
    if grip=='none' and rng.random()<.24 or rng.random()<.02:                           # lying on a bigger book or a magazine: the one on top is meant
        w2,h2,a2=w*rng.uniform(1.12,1.9),h*rng.uniform(1.06,1.5),rng.uniform(3,14)*rng.choice([-1,1])*math.pi/180;ox,oy=rng.uniform(-.14,.14)*w,rng.uniform(-.1,.1)*h;ca,sa=math.cos(a2),math.sin(a2)
        q2=np.float32([c2(ox+x*ca-y*sa,oy+x*sa+y*ca,t) for x,y in ((-w2/2,-h2/2),(w2/2,-h2/2),(w2/2,h2/2),(-w2/2,h2/2))]);contact(img,q2,rng,.4,6*mm);put(img,cover4(soft(h2*mm*.8),soft(w2*mm*.8),rng,rng.random()<.4),q2,rng.uniform(.75,1.02))
        contact(img,np.float32([c2(x,y,t) for x,y in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]),rng,rng.uniform(.35,.7),rng.uniform(3,9)*mm)
    tc=rcolor(rng)
    for z,name,q in faces(R,T,f,w,h,t):
        if name=='front':fq=q;continue
        side=rng.random()
        if name in('left','right'):put(img,pages(soft(h*mm),max(4,soft(t*mm)),rng,False) if side<.6 else spine4(soft(h*mm),max(6,soft(t*mm)),rng),q,rng.uniform(.6,1.02))
        else:put(img,pages(max(4,soft(t*mm)),soft(w*mm),rng,True),q,rng.uniform(.6,1.02))
    if rng.random()<.7:contact(img,fq,rng,rng.uniform(.1,.5),rng.uniform(2,12)*mm)
    tex=cover4(soft(h*mm*1.2),soft(w*mm*1.2),rng,rng.random()<.35)
    if rng.random()<.25:tex=np.clip(tex.astype(np.float32)*.25+rng.uniform(150,215),0,255).astype(np.uint8)                       # a pale cover on a pale wall
    put(img,tex,fq,rng.uniform(.8,1.05))
    if rng.random()<.5:cv2.polylines(img,[np.int32(np.round(fq*8))],True,tuple(float(v) for v in (rng.uniform(200,250,3) if rng.random()<.5 else rng.uniform(5,60,3))),1,cv2.LINE_AA,shift=3)     # the board's cut edge
    ids=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(ids,np.int32(np.round(fq*8)),1,cv2.LINE_8,shift=3)
    for a,b,rr in front:
        p,q=c2(a[0],a[1],-6),c2(b[0],b[1],-9);ang=math.atan2(q[1]-p[1],q[0]-p[0])
        if rng.random()<.8:m=np.zeros((H,W),np.uint8);cv2.line(m,(int(p[0]+3*mm),int(p[1]+4*mm)),(int(q[0]+3*mm),int(q[1]+4*mm)),255,max(1,int(2*rr*mm)),cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),max(.8,4*mm))[...,None]/255.;img[:]=(img*(1-m*.4)).astype(np.uint8)
        hand.draw(img,[(p[0],p[1],rr*1.1*mm,q[0],q[1],rr*.95*mm)],[(q[0],q[1],rr*.66*mm,ang)] if rng.random()<.75 else ())
    inst=[{'id':1,'cls':1,'quad':fq.tolist()}]
    # another book lying about, on its own
    return img,ids,[t for t in inst if visible(t,ids)]
def phone(img,rng):
    # what a phone does last: the edges are sharpened, with a pale and a dark halo
    if rng.random()<.6:
        f=img.astype(np.float32);b=cv2.GaussianBlur(f,(0,0),rng.uniform(.7,1.8));img=np.clip(f+(f-b)*rng.uniform(.3,1.4),0,255).astype(np.uint8)
    return img
def make(i,outdir,kind):
    rng=np.random.default_rng(7000003*i+(17 if kind=='spine' else 29))
    img,ids,inst=spine_held(rng) if kind=='spine' else cover_held(rng)
    if not inst:return False
    img=phone(img,rng);img=G.photometric(img,rng)
    if rng.random()<.5:
        img=img[:,::-1].copy();ids=ids[:,::-1].copy()
        for t in inst:q=np.float32(t['quad']);q[:,0]=W-q[:,0];t['quad']=q[[1,0,3,2]].tolist()
    name=f'{kind}_h{i:06d}'
    cv2.imwrite(os.path.join(outdir,name+'.jpg'),img[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,93]);cv2.imwrite(os.path.join(outdir,name+'.png'),ids);json.dump({'inst':inst},open(os.path.join(outdir,name+'.json'),'w'));return True
if __name__=='__main__':
    outdir,kind,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);os.makedirs(outdir,exist_ok=True);cv2.setNumThreads(1)
    for i in range(a,b):
        try:make(i,outdir,kind)
        except Exception as e:print('fail',i,repr(e)[:200],flush=True)
