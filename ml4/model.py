# RW-Seg: a small instance-segmentation net for book faces (spine / cover). Our own code (MIT for Readwood); the backbone is
# torchvision's MobileNetV3 (BSD-3-Clause) with its ImageNet weights. Outputs match what the app already reads:
#   output0 [1, 4+nc+32, N]: cx, cy, w, h (input pixels), class scores (sigmoid), 32 mask coefficients
#   output1 [1, 32, H/4, W/4]: mask prototypes
import torch,torch.nn as nn,torch.nn.functional as F,torchvision
def cbr(i,o,k=3,s=1,g=1):return nn.Sequential(nn.Conv2d(i,o,k,s,k//2,groups=g,bias=False),nn.BatchNorm2d(o),nn.Hardswish())
class DW(nn.Module):
    def __init__(s,i,o):super().__init__();s.a=cbr(i,i,3,1,i);s.b=cbr(i,o,1)
    def forward(s,x):return s.b(s.a(x))
class RWSeg(nn.Module):
    def __init__(s,nc=2,nm=32,ch=96,width='large',pretrained=True):
        super().__init__()
        if width=='large':
            m=torchvision.models.mobilenet_v3_large(weights=torchvision.models.MobileNet_V3_Large_Weights.IMAGENET1K_V1 if pretrained else None).features;cut=(7,13,17);cs=(40,112,960)
        else:
            m=torchvision.models.mobilenet_v3_small(weights=torchvision.models.MobileNet_V3_Small_Weights.IMAGENET1K_V1 if pretrained else None).features;cut=(4,9,13);cs=(24,48,576)
        s.b1,s.b2,s.b3=m[:cut[0]],m[cut[0]:cut[1]],m[cut[1]:cut[2]]
        s.l1,s.l2,s.l3=cbr(cs[0],ch,1),cbr(cs[1],ch,1),cbr(cs[2],ch,1)
        s.t2,s.t1=DW(ch,ch),DW(ch,ch)            # top-down
        s.d1,s.d2=cbr(ch,ch,3,2,ch),cbr(ch,ch,3,2,ch)  # bottom-up downsample (depthwise stride 2)
        s.u2,s.u3=DW(ch,ch),DW(ch,ch)
        s.nc,s.nm=nc,nm
        s.cls=nn.ModuleList([nn.Sequential(DW(ch,ch),DW(ch,ch),nn.Conv2d(ch,nc,1)) for _ in range(3)])
        s.reg=nn.ModuleList([nn.Sequential(DW(ch,ch),DW(ch,ch),nn.Conv2d(ch,4+nm,1)) for _ in range(3)])
        s.proto=nn.Sequential(cbr(ch,ch),nn.Upsample(scale_factor=2,mode='nearest'),cbr(ch,ch),cbr(ch,nm,1))
        for c in s.cls:nn.init.constant_(c[-1].bias,-4.6)
        s.strides=(8,16,32)
    def feats(s,x):
        c1=s.b1(x);c2=s.b2(c1);c3=s.b3(c2)
        p3=s.l3(c3);p2=s.t2(s.l2(c2)+F.interpolate(p3,size=c2.shape[-2:],mode='nearest'));p1=s.t1(s.l1(c1)+F.interpolate(p2,size=c1.shape[-2:],mode='nearest'))
        n2=s.u2(p2+s.d1(p1));n3=s.u3(p3+s.d2(n2))
        return [p1,n2,n3]
    def forward(s,x):
        fs=s.feats(x);proto=s.proto(fs[0])
        raws=[]
        for i,f in enumerate(fs):raws.append((s.cls[i](f),s.reg[i](f)))
        return raws,proto
def grid(h,w,stride,device):
    ys,xs=torch.meshgrid(torch.arange(h,device=device),torch.arange(w,device=device),indexing='ij')
    return torch.stack([(xs+.5)*stride,(ys+.5)*stride],-1).reshape(-1,2)
def decode(raws,strides):
    # → per image: points [N,2], stride [N], cls logits [N,nc], ltrb [N,4] (pixels), coefs [N,nm]
    P,S,C,B,M=[],[],[],[],[]
    for (cl,rg),st in zip(raws,strides):
        n,_,h,w=cl.shape;pt=grid(h,w,st,cl.device)
        P.append(pt);S.append(torch.full((h*w,),float(st),device=cl.device))
        C.append(cl.flatten(2).transpose(1,2));r=rg.flatten(2).transpose(1,2)
        B.append(F.softplus(r[...,:4])*st*2);M.append(r[...,4:])
    return torch.cat(P),torch.cat(S),torch.cat(C,1),torch.cat(B,1),torch.cat(M,1)
class Export(nn.Module):
    # the graph that ships: same tensors as the YOLO-seg export the app was written for
    def __init__(s,net):super().__init__();s.net=net
    def forward(s,x):
        raws,proto=s.net(x);outs=[]
        for (cl,rg),st in zip(raws,s.net.strides):
            n,_,h,w=cl.shape
            ys=(torch.arange(h,dtype=x.dtype,device=x.device)+.5)*st;xs=(torch.arange(w,dtype=x.dtype,device=x.device)+.5)*st
            gx=xs.view(1,1,1,w).expand(1,1,h,w);gy=ys.view(1,1,h,1).expand(1,1,h,w)
            d=F.softplus(rg[:,:4])*st*2;l,t,r,b=d[:,0:1],d[:,1:2],d[:,2:3],d[:,3:4]
            x0,y0,x1,y1=gx-l,gy-t,gx+r,gy+b
            box=torch.cat([(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0],1)
            outs.append(torch.cat([box,torch.sigmoid(cl),rg[:,4:]],1).flatten(2))
        return torch.cat(outs,2),proto
if __name__=='__main__':
    import time
    for wd in ['large','small']:
        net=RWSeg(width=wd);n=sum(p.numel() for p in net.parameters());x=torch.randn(8,3,448,224)
        t=time.time();raws,pr=net(x);loss=sum(r[0].mean()+r[1].mean() for r in raws)+pr.mean();loss.backward();print(wd,n,'fwd+bwd b8 448x224',round(time.time()-t,2),'s',pr.shape)
        net.eval();e=Export(net);t=time.time();
        with torch.no_grad():o0,o1=e(torch.randn(1,3,640,320))
        print(' infer 640x320',round(time.time()-t,3),o0.shape,o1.shape)
