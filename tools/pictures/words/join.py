# a.txt, b.txt, c.txt + what the app and the older pictures already say → ../text.json
import json,sys,re
sys.path.insert(0,'/home/claude/next163/src');import words
S='/home/claude/next163/src/';M,live=words.master(S);K=[m[0] for m in M]
W={'en':[m[1] for m in M],'ja':[m[2] for m in M]}
for l,_ in words.LANGS[3:]:W[l]=words.other(S,l,M,live)
say=lambda l,k:(W[l][K.index(k)] or W['en'][K.index(k)])
D={'oak':'나뭇결','najeon':'자개','marble':'마블','rattan':'라탄','burl':'버얼','tartan':'타탄','velvet':'벨벳','terrazzo':'테라조','denim':'데님','leopard':'레오파드','floral':'플로럴','checker':'체커보드','houndstooth':'하운드투스','croc':'크로커다일','paisley':'페이즐리'}
PG=json.load(open('/home/claude/v90/store/page.json',encoding='utf8'));NM=json.load(open('/home/claude/v90/store/names.json',encoding='utf8'))
T=json.load(open('../text.json',encoding='utf8'));ko=T['ko'];out={'ko':ko}
EN={'a':['“Come, let’s hear some of your adventures,” said the Gryphon.'],'q':'“I could tell you my adventures—beginning from this morning,” said Alice a little timidly: “but it’s no use going back to yesterday, because I was a different person then.”','b':['“Explain all that,” said the Mock Turtle.','“No, no! The adventures first,” said the Gryphon in an impatient tone: “explanations take such a dreadful time.”','So Alice began telling them her adventures from the time when she first saw the White Rabbit.'],'p':121}
raw={}
D2=dict(l.rstrip('\n').split('|') for l in open('d2.txt',encoding='utf8') if l.strip())
# only the name in the answer: the rest ran under the diary lying between the two phones
def first(t,l):
    if l=='ja' or l.startswith('zh'):return t
    m=re.match(r'^.*?[?؟;]',t);return m.group(0) if m else t.split(' ')[0]
for f in 'abc':
    for b in re.split(r'^@',open(f+'.txt',encoding='utf8').read(),flags=re.M)[1:]:
        L=b.strip().split('\n');raw[L[0].strip()]=[x.split('|') for x in L[1:]]
for l,_ in words.LANGS[1:]:
    r=raw[l];assert [len(x) for x in r]==[6,10,4,4,5],(l,[len(x) for x in r])
    st=dict(x.split(': ',1) for x in open(f'/home/claude/next163/store/texts/{l}.txt',encoding='utf8').read().split('\ndesc:')[0].split('\n') if ': ' in x)
    c=lambda n:st[n].replace('/','\n');h=[x.replace('/','\n') for x in r[0]]
    p=EN if l=='en' else PG[l];q=[[r[2][2],9,'2027-01-03'],[r[2][3],142,'2027-01-08'],['It’s no use going back to yesterday, because I was a different person then.' if l=='en' else p['q'],p.get('p') or 9,'2027-01-11']]
    r[3][1]=D2[l];r[3][3]=first(r[3][3],l)
    out[l]={'h':[c('c1'),h[0],h[1],c('c5'),c('c2'),h[2],h[3],c('c3'),h[4],h[5]],'s':r[1],'designs':{k:say(l,v) for k,v in D.items()},'t':{'snow':r[2][0],'diary':r[2][1]},'quotes':q,'diary':r[3][:2],'two':r[3][2:],'name':NM[l],'page':p,'bento':{'looks':[say(l,'라이트'),say(l,'다크'),say(l,'우드')],'icons':r[4][0],'langs':r[4][1],'noacc':r[4][2],'noad':r[4][3],'local':r[4][4]}}
def nb(x):
    if isinstance(x,str):return re.sub(r' (?=[?!;:»])','\u00a0',x).replace('« ','«\u00a0')
    if isinstance(x,list):return [nb(y) for y in x]
    if isinstance(x,dict):return {k:nb(v) for k,v in x.items()}
    return x
out['fr']=nb(out['fr'])
# heading 8 breaks before its little words, not after them (… / sur l'étagère)
tie=lambda x:re.sub(r'((?: \S{1,3}){1,2}) (\S+)$',lambda m:' '+m.group(1)[1:].replace(' ','\u00a0')+'\u00a0'+m.group(2),x)
for l,t in out.items():
    if l!='ko':t['h'][7]='\n'.join(tie(x) for x in t['h'][7].split('\n'))
out['hu']['bento']['local']=out['hu']['bento']['local'].replace('iPhone-','iPhone\u2011')
out['da']['h'][3]='Markér dine\nyndlingssætninger'
out['ca']['h'][3]='Marca les frases\nque t’agraden'
out['uk']['h'][0]='Ваша книжкова\nполиця в телефоні'
for l,t in out.items():
    for q in t['quotes']:
        if l!='el' and isinstance(q[0],str) and q[0].rstrip()[-1:] in ',;':q[0]=q[0].rstrip()[:-1]+('.' if l=='ta' else '...')
json.dump(out,open('../text.json','w',encoding='utf8'),ensure_ascii=False,indent=0);print(len(out),'languages')
for l in ('de','ar','th','fr'):print(l,out[l]['h'],list(out[l]['designs'].values())[:6],out[l]['bento']['looks'])
