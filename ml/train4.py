# Fine-tuning on the hand-held scenes (gen4.py) with a share of the earlier ones, against the clock: several machines each
# draw their own scenes and train from the same start; their averaged weights are taken together afterwards (soup.py).
import torch,numpy as np,time,math,copy,argparse,os,glob
from model import RWSeg
from train import DS,losses
ap=argparse.ArgumentParser();ap.add_argument('--start',required=True);ap.add_argument('--out',default='ck4.pt');ap.add_argument('--minutes',type=float,default=45);ap.add_argument('--lr',type=float,default=1e-3)
ap.add_argument('--bs',type=int,default=8);ap.add_argument('--seed',type=int,default=0);ap.add_argument('--threads',type=int,default=4);ap.add_argument('--steps',type=int,default=10**9);ap.add_argument('--shelf',type=float,default=.2);a=ap.parse_args()
torch.set_num_threads(a.threads);torch.manual_seed(a.seed);rng=np.random.default_rng(1000+a.seed)
held=DS('held');shelf=DS('shelf') if os.path.isdir('shelf') else None
def split(ds):
    return {k:[f for f in ds.items if os.path.basename(f).startswith(k)] for k in ('spine','cover')} if ds else {}
HI,SI=split(held),split(shelf);print({k:len(v) for k,v in HI.items()},{k:len(v) for k,v in SI.items()},flush=True)
net=RWSeg(width='large',pretrained=False);net.load_state_dict(torch.load(a.start,map_location='cpu')['net']);net.train();ema=copy.deepcopy(net).eval()
opt=torch.optim.AdamW([{'params':[p for n,p in net.named_parameters() if n.startswith('b')],'lr':a.lr*.5},{'params':[p for n,p in net.named_parameters() if not n.startswith('b')],'lr':a.lr}],weight_decay=5e-4)
t0=time.time();T=a.minutes*60;acc=np.zeros(4);it=0
def r32(v):return int(round(v/32))*32
while time.time()-t0<T and it<a.steps:
    f=(time.time()-t0)/T;sch=min(1.,(it+1)/150)*max(.03,.5*(1+math.cos(math.pi*f)))
    for pg,base in zip(opt.param_groups,(a.lr*.5,a.lr)):pg['lr']=base*sch
    kind='spine' if rng.random()<.5 else 'cover';old=shelf is not None and rng.random()<a.shelf and SI[kind];pool=SI[kind] if old else HI[kind];s=rng.choice([.7,.8,.9,1.])
    H,W=((640,320) if old else (640,480)) if kind=='spine' else (512,384);size=(r32(H*s),r32(W*s));xs,ts=[],[]
    for f_ in rng.choice(pool,a.bs):x,gb,gc,gm=held.load(f_,size,rng);xs.append(x);ts.append((gb,gc,gm))
    raws,proto=net(torch.stack(xs));lc,lb,lm=losses(raws,proto,ts,net);loss=lc+5*lb+3*lm
    if not torch.isfinite(loss):opt.zero_grad();print('skip',it,flush=True);continue
    opt.zero_grad();loss.backward();torch.nn.utils.clip_grad_norm_(net.parameters(),10.);opt.step();it+=1
    d=min(.998,(1+it)/(10+it))
    with torch.no_grad():
        for (k,v),(k2,w) in zip(ema.state_dict().items(),net.state_dict().items()):
            if v.dtype.is_floating_point:v.mul_(d).add_(w,alpha=1-d)
            else:v.copy_(w)
    acc+=[float(lc),float(lb),float(lm),1]
    if it%25==0:print(f'{it} cls {acc[0]/acc[3]:.3f} box {acc[1]/acc[3]:.3f} mask {acc[2]/acc[3]:.3f} {(time.time()-t0)/it:.2f}s/it {(time.time()-t0)/60:.1f}min',flush=True);acc[:]=0
    if it%200==0:torch.save({'net':ema.state_dict(),'raw':net.state_dict(),'step':it,'width':'large'},a.out)
torch.save({'net':ema.state_dict(),'raw':net.state_dict(),'step':it,'width':'large'},a.out);print('done',it,flush=True)
