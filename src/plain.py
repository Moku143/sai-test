# v161 — the plain wording. 사용자: "말투를 좀 전체적으로 깔끔하게 손좀 봐줘 담백하게 필요한 문장만". The page v89.html, on which all this is built, keeps its old
# sentences; i18n/plain.txt says for each of them what is said now (old ‖ new; {} {*} {@} {n} stand for a ${…} of the page).
import re,os
Q='\'"`'
PH=re.compile(r'\{[n*@]?\}');EXPR=r'(\$\{(?:[^{}`]|\{[^{}]*\}|`[^`]*`)*?\})'
def lines(src):
    L=[l.rstrip('\n').split('‖') for l in open(os.path.join(src,'i18n/plain.txt'),encoding='utf8') if '‖' in l and not l.startswith('#')]
    for p in L:assert len(p)==2 and len(PH.split(p[0]))==len(PH.split(p[1])),p
    return sorted(L,key=lambda p:-len(p[0]))
def swap(t,L):
    n=0
    for old,new in L:
        a,b=PH.split(old),PH.split(new)
        if max(a,key=len) not in t:continue
        # (a whole sentence only: it begins and ends where a string or a tag does)
        t,k=re.subn('(?<=['+Q+'>])'+''.join((EXPR if i else '')+re.escape(x) for i,x in enumerate(a))+'(?=['+Q+'<])',lambda m:''.join((m.group(i) if i else '')+x for i,x in enumerate(b)),t);n+=k
    return t,n
