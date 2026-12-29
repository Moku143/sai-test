# The books of the first pages and of the little bookcase in 꾸미기 are real ones: bindings of 1873–1900, scanned by the Baldwin Library of Historical
# Children's Literature, University of Florida (each record: "presumed to be in the public domain"). python3 mk_old.py <folder with picks.json and cut/> → old_books.js
import sys,io,json,base64
from PIL import Image
D=sys.argv[1].rstrip('/')+'/';P=json.load(open(D+'picks.json',encoding='utf-8'))
STAR='moon'
ROW=['strogoff','odyssey','arthur','nights','northpole','grimm15','gulliver','andersen19','snow','quixote','leagues2','nursery','slav','coral','twilight','heroes']
def img(n,k):return Image.open(f'{D}cut/{n}_{k}.jpg').convert('RGB')
def url(im,h,q):
    w=max(1,round(im.width*h/im.height));o=io.BytesIO();im.resize((w,h),Image.LANCZOS).save(o,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
def tint(im):
    r=im.resize((1,1),Image.BOX).getpixel((0,0));return '#%02x%02x%02x'%r
def mm(n,im):h=int(P[n]['cm'])*10;return [round(h*im.width/im.height),h]
f,b,s=(img(STAR,k) for k in('front','back','spine'));s=s.crop((0,round(s.height*.011),s.width,round(s.height*.987)))   # (the frayed cloth at its head and foot)
w,h=mm(STAR,f)
out={'star':{'mm':[w,h,mm(STAR,s)[0]],'c':tint(s),'front':url(f,665,82),'back':url(b,480,74),'spine':url(s,665,80)},'row':[]}
for n in ROW:
    im=img(n,'spine');w,h=mm(n,im);out['row'].append([w,h,tint(im),url(im,round(h*2.4),76)])
t='window.RWOLD='+json.dumps(out,separators=(',',':'))+';\n';open(__file__.rsplit('/',1)[0]+'/old_books.js' if '/' in __file__ else 'old_books.js','w').write(t)
print(len(t)//1024,'KB',out['star']['mm'],[(n,r[0],r[1],len(r[3])//1024) for n,r in zip(ROW,out['row'])],[len(out['star'][k])//1024 for k in('front','back','spine')])
# what they are, for whoever asks
print('\n'.join(f"{n}: {P[n]['title']} ({P[n]['year']}), {', '.join(P[n]['pub'])}, ufdc.ufl.edu/{P[n]['bib']}/{P[n]['vid']}" for n in [STAR,*ROW]))
