#!/usr/bin/env python3
"""v161. The three public pages Apple asks for (privacy, terms, support), in every language of the app, from the same words the app shows (src/v110.js DOC).
  python3 src/pages.py <repository>      writes privacy/index.html, terms/index.html, support/index.html there (GitHub Pages)."""
import sys,os,re,json,html
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import words
OUT=sys.argv[1];KO,L=words.lists(H+'/');LANGS=words.LANGS;N=words.names(H)
s=open(H+'/v110.js',encoding='utf8').read();i=s.index('const DOC=[[');j=s.index(']]];',i);D=json.loads('['+s[i+len('const DOC=['):j+3].replace("'",'"')+']') if False else None
doc=re.findall(r"\['(privacy|terms)','([^']+)',\[(.*?)\]\]",s[i:j+4],re.S);DOC={k:(h,re.findall(r"'([^']*)'",b)) for k,h,b in doc};assert len(DOC)==2 and all(len(v[1])==6 for v in DOC.values()),DOC
def say(ko,c):
    if c=='ko':return ko
    t=L[c][KO.index(ko)] or L['en'][KO.index(ko)];return t.replace('책일기',N.get(c,'책일기'))
SUP=dict(x.split(':') for x in 'ko:고객 지원|en:Support|ja:サポート|zh-Hans:支持|zh-Hant:支援|es:Soporte|fr:Assistance|de:Support|it:Assistenza|pt-BR:Suporte|pt-PT:Suporte|nl:Ondersteuning|ru:Поддержка|uk:Підтримка|pl:Pomoc|cs:Podpora|sk:Podpora|hu:Támogatás|ro:Asistență|hr:Podrška|sl:Podpora|el:Υποστήριξη|tr:Destek|da:Support|sv:Support|nb:Støtte|fi:Tuki|ca:Assistència|ar:الدعم|he:תמיכה|ur:مدد|hi:सहायता|bn:সহায়তা|gu:સહાય|kn:ಸಹಾಯ|ml:സഹായം|mr:मदत|or:ସହାୟତା|pa:ਸਹਾਇਤਾ|ta:உதவி|te:సహాయం|th:ช่วยเหลือ|vi:Hỗ trợ|id:Bantuan|ms:Bantuan'.split('|'))
HOW=[k for k,e in zip(KO,L['en']) if e in ('Scan the barcode and the book appears at its real size.','Photograph the cover and the spine matches.','Notes go in your books, a page a day in your diary.','Hold a book to move it. Zoom with two fingers.')]
assert len(HOW)==4,HOW
def data(kind):
    o={}
    for c,name in LANGS:
        if kind=='support':o[c]=dict(n=N.get(c,'책일기'),h=SUP[c],p=[say(k,c) for k in HOW]+[say(DOC['terms'][1][4],c),say(DOC['terms'][1][5],c)],l=name)
        else:o[c]=dict(n=N.get(c,'책일기'),h=say(DOC[kind][0],c),p=[say(k,c) for k in DOC[kind][1]],l=name)
    return o
T='''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>책일기 · %(title)s</title>
<style>
:root{--bg:#fff;--t1:#1c1c1e;--t2:#48484d;--line:#dcdce0;--box:#f1f1f3}
@media (prefers-color-scheme:dark){:root{--bg:#131315;--t1:#f2f2f4;--t2:#b6b6bd;--line:#333338;--box:#222225;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--t1);font:17px/1.6 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Hiragino Sans",sans-serif;overflow-wrap:anywhere}
:lang(ko){word-break:keep-all}
main{max-width:640px;margin:0 auto;padding:40px max(20px,env(safe-area-inset-right)) 64px max(20px,env(safe-area-inset-left))}
.n{margin:0 0 4px;color:var(--t2);font-size:15px}
h1{margin:0 0 24px;font-size:28px;line-height:1.25;text-wrap:balance}
ul{margin:0;padding:0;list-style:none}
li{padding:14px 0;border-top:1px solid var(--line);color:var(--t2)}
a{color:inherit}
nav{margin-top:28px;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:15px}
select{font:inherit;font-size:15px;color:var(--t1);background:var(--box);border:0;border-radius:10px;padding:10px 12px;max-width:100%%}
.top{display:flex;justify-content:flex-end;margin-bottom:28px}
</style>
</head>
<body>
<main>
<div class="top"><select id="l" aria-label="Language"></select></div>
<p class="n" id="n">책일기</p>
<h1 id="h">%(h)s</h1>
<ul id="p">%(p)s</ul>
%(more)s
<nav>%(nav)s</nav>
</main>
<script>
(()=>{const T=%(data)s,$=i=>document.getElementById(i),OLD={zh:'zh-Hans','zh-cn':'zh-Hans','zh-tw':'zh-Hant','zh-hk':'zh-Hant',pt:'pt-BR',no:'nb'},
fit=x=>{const s=String(x||''),l=s.toLowerCase(),k=Object.keys(T);return k.find(c=>c.toLowerCase()===l)||OLD[l]||(/^zh-hant/.test(l)?'zh-Hant':/^zh/.test(l)?'zh-Hans':/^pt/.test(l)?'pt-BR':k.find(c=>c===l.split('-')[0])||OLD[l.split('-')[0]])};
let l=fit(new URLSearchParams(location.search).get('l'));if(!l)for(const x of navigator.languages||[navigator.language]){l=fit(x);if(l)break}l=l||'en';
for(const c in T){const o=document.createElement('option');o.value=c;o.textContent=T[c].l;$('l').append(o)}
const show=c=>{const t=T[c];document.documentElement.lang=c;document.documentElement.dir=/^(ar|he|ur)$/.test(c)?'rtl':'ltr';$('n').textContent=t.n;$('h').textContent=t.h;$('p').replaceChildren(...t.p.map(x=>{const e=document.createElement('li');e.textContent=x;return e}));document.title=t.n+' · '+t.h;$('l').value=c;for(const a of document.querySelectorAll('nav a[data-k]')){a.href='../'+a.dataset.k+'/?l='+c;a.textContent=(window.W&&W[a.dataset.k]||{})[c]||a.textContent}};
window.W=%(w)s;show(l);$('l').onchange=()=>show($('l').value)})();
</script>
</body>
</html>
'''
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
A={k:data(k) for k in ('privacy','terms','support')};W={k:{c:A[k][c]['h'] for c,_ in LANGS} for k in A}
for k in A:
    d=A[k]['ko'];os.makedirs(f'{OUT}/{k}',exist_ok=True)
    nav=' '.join(f'<a data-k="{x}" href="../{x}/">{html.escape(A[x]["ko"]["h"])}</a>' for x in A if x!=k)
    more='<p style="margin:24px 0 0"><a href="https://github.com/Moku143/sai-test/issues">GitHub Issues</a></p>' if k=='support' else ''
    open(f'{OUT}/{k}/index.html','w',encoding='utf8').write(T%dict(title=d['h'],h=html.escape(d['h']),p=''.join(f'<li>{html.escape(x)}</li>' for x in d['p']),more=more,nav=nav,data=J(A[k]),w=J({x:W[x] for x in A if x!=k})))
print({k:os.path.getsize(f'{OUT}/{k}/index.html') for k in A})
