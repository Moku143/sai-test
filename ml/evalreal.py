# Run a book net (ONNX, the app's output format) the way the app does, on real photos; compare two nets' corners.
import onnxruntime as ort,numpy as np,cv2,sys,os,json,glob
from PIL import Image,ImageOps
SIZE={'spine':(640,320),'cover':(512,384)}
import os as _o
MERGE=_o.environ.get('MERGE')=='1';PAR=_o.environ.get('PAR')=='1';CONF=float(_o.environ.get('CONF','.1'))
def letterbox(img,H,W):
    h,w=img.shape[:2];k=min(W/w,H/h);nw,nh=max(1,round(w*k)),max(1,round(h*k));px,py=(W-nw)//2,(H-nh)//2
    out=np.full((H,W,3),114,np.uint8);out[py:py+nh,px:px+nw]=cv2.resize(img,(nw,nh),interpolation=cv2.INTER_AREA);return out,k,px,py,nw,nh
def run(sess,img,mode,conf=None,iou=.5):
    conf=CONF if conf is None else conf
    H,W=SIZE[mode];lb,k,px,py,nw,nh=letterbox(img,H,W);x=(lb.astype(np.float32)/255.).transpose(2,0,1)[None]
    o0,o1=sess.run(None,{sess.get_inputs()[0].name:x});P=o0[0];C,N=P.shape;nc=C-4-32;want=0 if mode=='spine' else 1
    sc=P[4:4+nc];best=sc.max(0);bc=sc.argmax(0);ok=(best>=conf)&((bc==want) if nc>=2 else True)
    cand=[]
    for i in np.nonzero(ok)[0]:
        cx,cy,w,h=P[:4,i];cand.append(dict(x0=cx-w/2,y0=cy-h/2,x1=cx+w/2,y1=cy+h/2,conf=float(best[i]),co=P[4+nc:,i]))
    cand.sort(key=lambda c:-c['conf']);keep=[]
    for c in cand:
        good=True
        for q in keep:
            ix=max(0,min(c['x1'],q['x1'])-max(c['x0'],q['x0']));iy=max(0,min(c['y1'],q['y1'])-max(c['y0'],q['y0']));inter=ix*iy;ca=max(1e-6,(c['x1']-c['x0'])*(c['y1']-c['y0']));u=ca+(q['x1']-q['x0'])*(q['y1']-q['y0'])-inter
            if inter/u>iou or inter/ca>.85:good=False;break
        if good:keep.append(c)
        if len(keep)>=8:break
    return dict(lb=lb,k=k,px=px,py=py,nw=nw,nh=nh,keep=keep,protos=o1[0],H=H,W=W)
def mask(r,inst):
    pr=r['protos'];m=np.tensordot(inst['co'],pr,1);H,W=r['H'],r['W'];m=cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)
    out=np.zeros((H,W),np.uint8);x0,y0,x1,y1=[int(max(0,v)) for v in (inst['x0'],inst['y0'])]+[int(min(W,inst['x1'])),int(min(H,inst['y1']))];sub=m[y0:y1,x0:x1]>0;out[y0:y1,x0:x1][sub]=255;return out
def quad_from_mask(m,cx,cy):
    n,lab,st,ce=cv2.connectedComponentsWithStats(m,8)
    if n<=1:return None
    k=lab[min(m.shape[0]-1,max(0,int(cy))),min(m.shape[1]-1,max(0,int(cx)))]
    if not k:
        bd=1e18
        for i in range(1,n):
            if st[i,4]<m.size*.002:continue
            d=(ce[i,0]-cx)**2+(ce[i,1]-cy)**2
            if d<bd:bd=d;k=i
    if not k:return None
    comp=(lab==k).astype(np.uint8)*255;cs,_=cv2.findContours(comp,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);ct=max(cs,key=cv2.contourArea);pts=ct[:,0].astype(np.float32)
    if len(pts)<12:return None
    box=cv2.boxPoints(cv2.minAreaRect(ct));sides=[]
    for i in range(4):
        a,b=box[i],box[(i+1)%4];d=b-a;L=np.hypot(*d)+1e-6;sides.append((a,d/L,L))
    assign=[[] for _ in range(4)]
    for p in pts:
        best,bd=0,1e18
        for i,(a,u,L) in enumerate(sides):
            t=np.clip((p-a)@u,0,L);q=a+u*t;dd=((p-q)**2).sum()
            if dd<bd:bd=dd;best=i
        assign[best].append(p)
    lines=[]
    for i,(a,u,L) in enumerate(sides):
        q=np.array(assign[i]) if assign[i] else np.zeros((0,2))
        if len(q)>=6:
            band=max(2,.08*L);q=q[np.abs((q[:,0]-a[0])*(-u[1])+(q[:,1]-a[1])*u[0])<=band]
        if len(q)<6:lines.append((a,u));continue
        f=cv2.fitLine(q.astype(np.float32),cv2.DIST_HUBER,0,.01,.01).ravel();lines.append((np.array([f[2],f[3]]),np.array([f[0],f[1]])))
    def cross(l1,l2):
        den=l1[1][0]*l2[1][1]-l1[1][1]*l2[1][0]
        if abs(den)<1e-6:return None
        t=((l2[0][0]-l1[0][0])*l2[1][1]-(l2[0][1]-l1[0][1])*l2[1][0])/den;return l1[0]+l1[1]*t
    q=[cross(lines[(i+3)%4],lines[i]) for i in range(4)]
    if any(p is None for p in q):q=list(box)
    return np.array(q,np.float32)
def select(r,gx,gy):
    if not r['keep']:return None,None
    cx,cy=r['px']+gx*r['nw'],r['py']+gy*r['nh']
    sc=[(not(c['x0']<=cx<=c['x1'] and c['y0']<=cy<=c['y1']),(-c['conf'] if (c['x0']<=cx<=c['x1'] and c['y0']<=cy<=c['y1']) else np.hypot((c['x0']+c['x1'])/2-cx,(c['y0']+c['y1'])/2-cy)),i) for i,c in enumerate(r['keep'])]
    sc.sort();inst=r['keep'][sc[0][2]];m=mask(r,inst)
    if MERGE:  # pieces of one face (a spine split along its length, a cover split at its band) join the chosen one
        spine=r['H']/r['W']>1.6;ux0,uy0,ux1,uy1=inst['x0'],inst['y0'],inst['x1'],inst['y1']
        for c in r['keep']:
            if c is inst or c['conf']<.25:continue
            ov=min(c['x1'],ux1)-max(c['x0'],ux0);wmin=min(c['x1']-c['x0'],ux1-ux0);wmax=max(c['x1']-c['x0'],ux1-ux0);gap=max(c['y0'],uy0)-min(c['y1'],uy1)
            if not(ov>.7*wmin and wmax<1.6*wmin and gap<r['H']*.04):continue
            nx0,ny0,nx1,ny1=min(ux0,c['x0']),min(uy0,c['y0']),max(ux1,c['x1']),max(uy1,c['y1'])
            if not spine and (ny1-ny0)/max(1,nx1-nx0)>1.75:continue
            m=np.maximum(m,mask(r,c));ux0,uy0,ux1,uy1=nx0,ny0,nx1,ny1
    q=quad_from_mask(m,cx,cy)
    if q is None:return None,inst
    q=np.stack([(q[:,0]-r['px'])/r['k'],(q[:,1]-r['py'])/r['k']],1)
    if PAR and r['H']/r['W']>1.6:q=parallel(q)
    return q,inst
def order(q):
    c=q.mean(0);a=np.arctan2(q[:,1]-c[1],q[:,0]-c[0]);q=q[np.argsort(a)]  # clockwise from top-left in image coords
    i=np.argmin(q.sum(1));return np.roll(q,-i,0)
def parallel(q,lim=.05):
    tl,tr,br,bl=order(q);aL=np.arctan2(bl[0]-tl[0],bl[1]-tl[1]);aR=np.arctan2(br[0]-tr[0],br[1]-tr[1])
    if abs(aL-aR)<=lim:return np.array([tl,tr,br,bl])
    a=(aL+aR)/2;d=np.array([np.sin(a),np.cos(a)])
    def X(p1,d1,p2,d2):
        den=d1[0]*d2[1]-d1[1]*d2[0];t=((p2[0]-p1[0])*d2[1]-(p2[1]-p1[1])*d2[0])/den;return p1+d1*t
    mL,mR=(tl+bl)/2,(tr+br)/2;top=(tl,tr-tl);bot=(bl,br-bl)
    return np.array([X(mL,d,*top),X(mR,d,*top),X(mR,d,*bot),X(mL,d,*bot)])
def load(path):
    im=ImageOps.exif_transpose(Image.open(path)).convert('RGB');return np.array(im)
def crop_for(img,mode):
    h,w=img.shape[:2]
    if mode=='spine':x0,x1,y0,y1=.2,.8,.03,.97
    else:x0,x1,y0,y1=.04,.96,.06,.94
    return img[int(h*y0):int(h*y1),int(w*x0):int(w*x1)]
def qiou(a,b,shape):
    m1=np.zeros(shape[:2],np.uint8);m2=m1.copy();cv2.fillPoly(m1,[np.int32(a)],1);cv2.fillPoly(m2,[np.int32(b)],1);i=(m1&m2).sum();u=(m1|m2).sum();return i/max(u,1)
if __name__=='__main__':
    nets={n:ort.InferenceSession(p,providers=['CPUExecutionProvider']) for n,p in [a.split('=') for a in sys.argv[2:]]}
    cases=json.load(open(sys.argv[1]));out=[];os.makedirs('evalout',exist_ok=True);rows=[]
    for c in cases:
        img=crop_for(load(c['path']),c['mode']);res={}
        vis=[];gx,gy=.5,.5
        if _o.environ.get('AIM')=='1':  # the user aims at the book the old net found (its centre becomes the guide centre)
            r0=run(list(nets.values())[0],img,c['mode']);q0,_=select(r0,.5,.5)
            if q0 is not None:gx,gy=q0[:,0].mean()/img.shape[1],q0[:,1].mean()/img.shape[0]
        for n,s in nets.items():
            r=run(s,img,c['mode']);q,inst=select(r,gx,gy);res[n]=q
            v=img.copy()
            for k in r['keep']:
                b=np.array([(k['x0']-r['px'])/r['k'],(k['y0']-r['py'])/r['k'],(k['x1']-r['px'])/r['k'],(k['y1']-r['py'])/r['k']]).astype(int);cv2.rectangle(v,tuple(b[:2]),tuple(b[2:]),(255,200,0),3)
            if q is not None:cv2.polylines(v,[np.int32(q)],True,(0,255,0),6)
            cv2.putText(v,f"{n} n={len(r['keep'])} c={inst['conf'] if inst else 0:.2f}",(10,60),cv2.FONT_HERSHEY_SIMPLEX,2,(255,0,0),5)
            vis.append(cv2.resize(v,(int(v.shape[1]*500/v.shape[0]),500)))
        names=list(nets);iou=None
        if len(names)==2 and res[names[0]] is not None and res[names[1]] is not None:iou=qiou(res[names[0]],res[names[1]],img.shape)
        out.append(dict(name=os.path.basename(c['path']),mode=c['mode'],found={n:res[n] is not None for n in names},iou=iou))
        rows.append(np.hstack(vis))
        print(out[-1],flush=True)
    W=max(r.shape[1] for r in rows);rows=[np.pad(r,((0,0),(0,W-r.shape[1]),(0,0)),constant_values=255) for r in rows];cols=4 if len(nets)<2 else 3
    while len(rows)%cols:rows.append(np.full_like(rows[0],255))
    sheet=np.vstack([np.hstack(rows[i:i+cols]) for i in range(0,len(rows),cols)])
    cv2.imwrite('evalout/sheet.jpg',cv2.resize(sheet,None,fx=.5,fy=.5)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,80])
    ious=[o['iou'] for o in out if o['iou'] is not None];print('mean iou',np.mean(ious) if ious else None,'n',len(ious))
