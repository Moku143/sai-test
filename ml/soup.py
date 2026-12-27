# average several checkpoints' weights into one: python3 soup.py out.pt a.pt b.pt … (raw=1 in the environment: the raw weights instead of the smoothed ones)
import torch,sys,os
out,fs=sys.argv[1],sys.argv[2:];k='raw' if os.environ.get('raw')=='1' else 'net';C=[torch.load(f,map_location='cpu') for f in fs];S={n:v.clone() for n,v in C[0][k].items()}
for n,v in S.items():
    if v.is_floating_point():S[n]=sum(c[k][n] for c in C)/len(C)
torch.save({'net':S,'width':C[0].get('width','large'),'from':[os.path.basename(f) for f in fs],'steps':[c.get('step') for c in C]},out);print('ok',out,[c.get('step') for c in C])
