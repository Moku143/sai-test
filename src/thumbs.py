# v154: the patterns as small pictures, for the rows of swatches (the wood itself is painted from the large ones). Run once: python3 src/thumbs.py
import re,json,base64,io,os
from PIL import Image
src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'../v89.html',encoding='utf8').read()
i=s.index('WOOD_TEX={');o=json.loads(s[i+9:s.index('};',i)+1]);out={}
for k,v in o.items():
    if k=='back':continue
    im=Image.open(io.BytesIO(base64.b64decode(v.split(',',1)[1]))).convert('RGB')
    if k=='oak':im=im.crop((0,0,512,512))      # (the swatch of the oak shows a part of it, larger: background-size 260 %)
    b=io.BytesIO();im.resize((216,216),Image.LANCZOS).save(b,'JPEG',quality=80);out[k]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
open(src+'v103_th.js','w',encoding='utf8').write('window.WOOD_THUMB='+json.dumps(out)+';\n');print(len(out),sum(map(len,out.values()))//1024,'KB')
