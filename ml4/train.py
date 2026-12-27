# Training RW-Seg on the synthetic scenes (gen.py). Task-aligned assignment (TOOD-style) for the boxes and classes,
# YOLACT-style prototype masks. Written for a CPU.
import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2,json,glob,os,sys,time,math,random
from model import RWSeg,decode
torch.set_num_threads(2)
GRAY=114
class DS:
    def __init__(s,root,kinds=('spine','cover')):
        s.items=sorted(sum([glob.glob(os.path.join(r,'*.json')) for r in root.split(',')],[]));s.items=[f for f in s.items if os.path.basename(f).split('_')[0] in kinds]
    def load(s,f,size,rng):
        base=f[:-5];img=cv2.imread(base+'.jpg')[...,::-1];idm=cv2.imread(base+'.png',0);J=json.load(open(f))
        H,W=size;h0,w0=img.shape[:2]
        # letterbox like the app: the crop is not always the net's aspect; sometimes shrink one side and pad grey
        k=min(H/h0,W/w0);sx=sy=k
        if rng.random()<.45:
            if rng.random()<.5:sx*=rng.uniform(.62,1)
            else:sy*=rng.uniform(.62,1)
        nw,nh=max(8,int(round(w0*sx))),max(8,int(round(h0*sy)));px,py=(W-nw)//2,(H-nh)//2
        if rng.random()<.5:px=int(rng.integers(0,W-nw+1));py=int(rng.integers(0,H-nh+1))
        out=np.full((H,W,3),GRAY,np.uint8);out[py:py+nh,px:px+nw]=cv2.resize(img,(nw,nh),interpolation=cv2.INTER_AREA)
        idr=np.zeros((H,W),np.uint8);idr[py:py+nh,px:px+nw]=cv2.resize(idm,(nw,nh),interpolation=cv2.INTER_NEAREST)
        boxes,cls,masks=[],[],[]
        for t in J['inst']:
            m=idr==t['id']
            if m.sum()<20:continue
            ys,xs=np.nonzero(m);boxes.append([xs.min(),ys.min(),xs.max()+1,ys.max()+1]);cls.append(t['cls']);masks.append(m)
        x=torch.from_numpy(out).permute(2,0,1).float()/255.
        return x,torch.tensor(boxes,dtype=torch.float32).reshape(-1,4),torch.tensor(cls,dtype=torch.long),(torch.from_numpy(np.stack(masks)) if masks else torch.zeros((0,H,W),dtype=torch.bool))
def box_iou(a,b):  # a [k,4], b [n,4] → [k,n]
    lt=torch.max(a[:,None,:2],b[None,:,:2]);rb=torch.min(a[:,None,2:],b[None,:,2:]);wh=(rb-lt).clamp(min=0);inter=wh[...,0]*wh[...,1]
    aa=(a[:,2]-a[:,0])*(a[:,3]-a[:,1]);ab=(b[:,2]-b[:,0])*(b[:,3]-b[:,1]);return inter/(aa[:,None]+ab[None]-inter+1e-7)
def giou_loss(p,g):
    lt=torch.max(p[:,:2],g[:,:2]);rb=torch.min(p[:,2:],g[:,2:]);wh=(rb-lt).clamp(min=0);inter=wh[:,0]*wh[:,1]
    ap=(p[:,2]-p[:,0])*(p[:,3]-p[:,1]);ag=(g[:,2]-g[:,0])*(g[:,3]-g[:,1]);u=ap+ag-inter+1e-7;iou=inter/u
    clt=torch.min(p[:,:2],g[:,:2]);crb=torch.max(p[:,2:],g[:,2:]);cwh=(crb-clt).clamp(min=0);c=cwh[:,0]*cwh[:,1]+1e-7
    return 1-(iou-(c-u)/c),iou
def losses(raws,proto,targets,net,topk=10):
    P,S,C,B,M=decode(raws,net.strides);bs=C.shape[0];nc=C.shape[2]
    lc=lb=lm=0.;norm=0.;npos=0
    for b in range(bs):
        gb,gc,gm=targets[b];logit=C[b];ltrb=B[b];pb=torch.cat([P-ltrb[:,:2],P+ltrb[:,2:]],1)
        tcls=torch.zeros_like(logit)
        if len(gb):
            with torch.no_grad():
                inside=(P[None,:,0]>gb[:,None,0])&(P[None,:,0]<gb[:,None,2])&(P[None,:,1]>gb[:,None,1])&(P[None,:,1]<gb[:,None,3])
                iou=box_iou(gb,pb.detach());sc=torch.sigmoid(logit.detach())[:,gc].T  # [k,N]
                t=sc.pow(1.)*iou.pow(6.)*inside
                k=min(topk,t.shape[1]);top=t.topk(k,1).indices;pos=torch.zeros_like(t,dtype=torch.bool);pos.scatter_(1,top,True);pos&=inside
                # a point claimed by two books goes to the one it overlaps most
                multi=pos.sum(0)>1
                if multi.any():
                    best=iou.argmax(0);fix=torch.zeros_like(pos);fix[best,torch.arange(pos.shape[1])]=True;pos=torch.where(multi[None],fix&pos,pos)
                tm=t*pos;mx=tm.amax(1,keepdim=True)+1e-9;mi=(iou*pos).amax(1,keepdim=True);normt=(tm/mx*mi).amax(0)  # [N]
                gi=pos.float().argmax(0);fg=pos.any(0)
            if fg.any():
                tcls[fg,gc[gi[fg]]]=normt[fg]
                l,iouv=giou_loss(pb[fg],gb[gi[fg]]);w=normt[fg];lb=lb+(l*w).sum();norm+=float(w.sum())
                # masks: up to 48 positives, BCE inside each book's box, at prototype resolution
                idx=torch.nonzero(fg).squeeze(1)
                if len(idx)>48:idx=idx[torch.randperm(len(idx))[:48]]
                pr=proto[b];Hp,Wp=pr.shape[-2:];H,W=gm.shape[-2:]
                gmd=F.interpolate(gm[None].float(),size=(Hp,Wp),mode='area')[0]  # [k,Hp,Wp]
                ml=(M[b][idx]@pr.reshape(pr.shape[0],-1)).reshape(-1,Hp,Wp);tg=(gmd[gi[idx]]>.5).float()
                bx=gb[gi[idx]]*torch.tensor([Wp/W,Hp/H,Wp/W,Hp/H]);yy=torch.arange(Hp).view(1,-1,1)+.5;xx=torch.arange(Wp).view(1,1,-1)+.5
                inb=((xx>=bx[:,0,None,None]-1)&(xx<=bx[:,2,None,None]+1)&(yy>=bx[:,1,None,None]-1)&(yy<=bx[:,3,None,None]+1)).float()
                bce=F.binary_cross_entropy_with_logits(ml,tg,reduction='none')
                lm=lm+((bce*inb).sum((1,2))/inb.sum((1,2)).clamp(min=1)).mean();npos+=1
        # varifocal-style classification loss: positives weighted by their target, negatives by p^2
        p=torch.sigmoid(logit);wgt=torch.where(tcls>0,tcls,.75*p.detach().pow(2))
        lc=lc+(F.binary_cross_entropy_with_logits(logit,tcls,reduction='none')*wgt).sum()
    norm=max(norm,1.);return lc/norm,lb/norm,(lm/max(npos,1)) if npos else torch.tensor(0.)
def batches(ds,bs,size_for,rng,steps):
    idx=list(range(len(ds.items)))
    for _ in range(steps):
        kinds=[k for k in ('spine','cover') if any(os.path.basename(f).startswith(k) for f in ds.items[:1]+ds.items[-1:])]
        kind=rng.choice(['spine','cover'],p=[.6,.4]) if len(kinds)==2 else kinds[0];pool=[i for i in rng.choice(idx,size=bs*6) if os.path.basename(ds.items[i]).startswith(kind)][:bs]
        while len(pool)<bs:
            i=int(rng.integers(0,len(idx)))
            if os.path.basename(ds.items[i]).startswith(kind):pool.append(i)
        size=size_for(kind);xs,ts=[],[]
        for i in pool:
            x,gb,gc,gm=ds.load(ds.items[i],size,rng);xs.append(x);ts.append((gb,gc,gm))
        yield torch.stack(xs),ts
if __name__=='__main__':
    import argparse;ap=argparse.ArgumentParser()
    ap.add_argument('--data',default='data');ap.add_argument('--steps',type=int,default=4000);ap.add_argument('--bs',type=int,default=8)
    ap.add_argument('--lr',type=float,default=2e-3);ap.add_argument('--scale',type=float,default=.6);ap.add_argument('--width',default='large')
    ap.add_argument('--resume',default='');ap.add_argument('--out',default='ck.pt');ap.add_argument('--start',type=int,default=0);ap.add_argument('--total',type=int,default=0)
    a=ap.parse_args();rng=np.random.default_rng(int(time.time()))
    ds=DS(a.data);print('items',len(ds.items),flush=True)
    net=RWSeg(width=a.width)
    if a.resume:net.load_state_dict(torch.load(a.resume,map_location='cpu')['net'])
    net.train()
    opt=torch.optim.AdamW([{'params':[p for n,p in net.named_parameters() if n.startswith('b')],'lr':a.lr*.5},{'params':[p for n,p in net.named_parameters() if not n.startswith('b')],'lr':a.lr}],weight_decay=5e-4)
    total=a.total or a.steps
    def sz(kind):
        H,W=(640,320) if kind=='spine' else (512,384);return (int(round(H*a.scale/32))*32,int(round(W*a.scale/32))*32)
    t0=time.time();acc=[0,0,0,0]
    for it,(x,ts) in enumerate(batches(ds,a.bs,sz,rng,a.steps)):
        g=a.start+it;f=min(1.,(g+1)/300)*.5*(1+math.cos(math.pi*min(1.,g/total)))
        for pg,base in zip(opt.param_groups,(a.lr*.5,a.lr)):pg['lr']=base*max(f,.02)
        raws,proto=net(x);lc,lb,lm=losses(raws,proto,ts,net);loss=lc+5*lb+3*lm
        opt.zero_grad();loss.backward();torch.nn.utils.clip_grad_norm_(net.parameters(),10.);opt.step()
        acc=[acc[0]+float(lc),acc[1]+float(lb),acc[2]+float(lm),acc[3]+1]
        if (it+1)%25==0:
            n=acc[3];print(f'{g+1} cls {acc[0]/n:.3f} box {acc[1]/n:.3f} mask {acc[2]/n:.3f} {(time.time()-t0)/(it+1):.2f}s/it',flush=True);acc=[0,0,0,0]
        if (it+1)%250==0 or it+1==a.steps:torch.save({'net':net.state_dict(),'step':g+1,'width':a.width},a.out)
