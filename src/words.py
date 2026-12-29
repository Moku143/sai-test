# src/i18n: words.txt (한국어 ‖ English ‖ 日本語) and one file for every other language, all put into the page as lists in the same order (src/v99.js reads the one
# that is chosen). A language file holds the phrases of words.txt down to the line "# ==== 여기부터는 영어로만", in blocks of ten headed "#1", "#2" …, one phrase a line;
# "-" leaves a phrase to English. names.txt: what the app is called on the Home Screen in each language.
import json,os,re,sys
LANGS=[('ko','한국어'),('en','English'),('ja','日本語'),('zh-Hans','简体中文'),('zh-Hant','繁體中文'),('es','Español'),('fr','Français'),('de','Deutsch'),('it','Italiano'),('pt-BR','Português (Brasil)'),('pt-PT','Português (Portugal)'),('nl','Nederlands'),
 ('ru','Русский'),('uk','Українська'),('pl','Polski'),('cs','Čeština'),('sk','Slovenčina'),('hu','Magyar'),('ro','Română'),('hr','Hrvatski'),('sl','Slovenščina'),('el','Ελληνικά'),('tr','Türkçe'),('da','Dansk'),('sv','Svenska'),('nb','Norsk'),('fi','Suomi'),('ca','Català'),
 ('ar','العربية'),('he','עברית'),('ur','اردو'),('hi','हिन्दी'),('bn','বাংলা'),('gu','ગુજરાતી'),('kn','ಕನ್ನಡ'),('ml','മലയാളം'),('mr','मराठी'),('or','ଓଡ଼ିଆ'),('pa','ਪੰਜਾਬੀ'),('ta','தமிழ்'),('te','తెలుగు'),('th','ไทย'),('vi','Tiếng Việt'),('id','Bahasa Indonesia'),('ms','Bahasa Melayu')]
MARK='# ==== 여기부터는 영어로만'
def names(src):
    p=os.path.join(src,'i18n/names.txt');return dict(l.rstrip('\n').split('‖') for l in open(p,encoding='utf8') if '‖' in l) if os.path.exists(p) else {}
def samples(src):
    return json.dumps([l.rstrip('\n').split('‖') for l in open(os.path.join(src,'i18n/samples.txt'),encoding='utf8') if l.strip()],ensure_ascii=False,separators=(',',':'))
def held(k):return k.count('{')
def right(t,k,where):
    ids={int(i) for i in re.findall(r'\{(\d)[}|]',t)};n=held(k)
    assert not ids or max(ids)<=n,(where,'no such place',t)
    assert '{' not in re.sub(r'\{\d(\|[^|}]*\|[^}]*)?\}','',t),(where,'braces',t)
    return ids
def master(src):
    out=[];seen={};live=None
    for n,l in enumerate(open(os.path.join(src,'i18n/words.txt'),encoding='utf8'),1):
        l=l.rstrip('\n')
        if l.startswith(MARK):live=len(out);continue
        if not l.strip() or l.startswith('#'):continue
        p=[x.strip() for x in l.split('‖')];assert len(p)==3 and all(p),(n,l)
        if p[0] in seen:
            assert seen[p[0]]==p[1:],('twice, differently',n,l);continue
        for t in p[1:]:right(t,p[0],n)
        seen[p[0]]=p[1:];out.append(p)
    return out,(len(out) if live is None else live)
def other(src,lang,M,live):
    p=os.path.join(src,'i18n/%s.txt'%lang)
    if not os.path.exists(p):return None
    out=[];b=0
    for n,l in enumerate(open(p,encoding='utf8'),1):
        l=l.rstrip('\n').strip()
        if not l:continue
        m=re.match(r'#(\d+)$',l)
        if m:
            assert int(m.group(1))==b+1 and len(out)==b*10,(lang,n,l,'the block before holds',len(out)-(b-1)*10);b+=1;continue
        if l.startswith('# '):continue
        k=M[len(out)] if len(out)<live else None;assert k,(lang,n,'one too many',l)
        t='' if l=='-' else l;
        if t:
            ids=right(t,k[0],(lang,n));lost={i for i in range(1,held(k[0])+1)}-ids-({i for i in range(1,held(k[0])+1) if '{%d'%i not in k[1]})
            assert not lost,(lang,n,'left out',lost,k[1],t)
        out.append(t)
    assert len(out)==live,(lang,'phrases',len(out),'of',live)
    # French puts a space before ? ! ; : » and after «: one a line never breaks at
    if lang=='fr':out=[re.sub(r' (?=[?!;:»])','\u00a0',t).replace('« ','«\u00a0') for t in out]
    return out
def lists(src):
    M,live=master(src);c={'en':[m[1] for m in M],'ja':[m[2] for m in M]}
    for l,_ in LANGS[3:]:c[l]=(other(src,l,M,live) or [])+['']*len(M)
    return [m[0] for m in M],c
def tags(src):
    M,live=master(src);N=names(src);h=[];J=lambda L:json.dumps(L,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    app=lambda t,l:t.replace('책일기',N.get(l,'책일기')) if l!='ko' else t
    cols={'ko':[m[0] for m in M],'en':[app(m[1],'en') for m in M],'ja':[app(m[2],'ja') for m in M]};have=['ko','en','ja']
    for l,_ in LANGS[3:]:
        o=other(src,l,M,live)
        if o is None:continue
        cols[l]=[app(t,l) for t in o];have.append(l)
    for l in have:h.append('<script type="text/plain" id="w-%s">%s</script>'%(l,J(cols[l])))
    return ''.join(h),[(c,n) for c,n in LANGS if c in have]
if __name__=='__main__':
    src=os.path.dirname(os.path.abspath(__file__));M,live=master(src);h,L=tags(src);print(len(M),'phrases,',live,'of them in every language;',len(L),'languages;',len(h.encode()),'bytes');print(' '.join(c for c,_ in L))
