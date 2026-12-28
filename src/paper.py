# v157: the grain of the diary's paper as a shadow (black, clearer the lighter the paper), so that it can lie on any colour as it is. It was a grey picture
# that had to be multiplied with the colour; on the iOS 26.2 simulator it was simply laid over it, and every paper was white. Run once: python3 src/paper.py
import re,base64,io,os
from PIL import Image
src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'../v89.html',encoding='utf8').read()
u=re.search(r'"paperN": "data:image/jpeg;base64,([A-Za-z0-9+/=]+)"',s).group(1)
g=Image.open(io.BytesIO(base64.b64decode(u))).convert('L');lo,hi=g.getextrema();n=hi-lo+1
im=g.point([max(0,min(n-1,hi-v)) for v in range(256)]);im=Image.frombytes('P',g.size,im.tobytes());im.putpalette([0]*(3*n))
b=io.BytesIO();im.save(b,'PNG',transparency=bytes(range(255-hi,255-lo+1)),bits=5 if n<=32 else 8,optimize=True)
o='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode();open(src+'v105_paper.txt','w').write(o);print(g.size,lo,hi,len(o)//1024,'KB')
