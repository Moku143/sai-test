# src/i18n/words.txt → [[ko,en,ja],…]
import json,os
def samples(src):
    return json.dumps([l.rstrip('\n').split('‖') for l in open(os.path.join(src,'i18n/samples.txt'),encoding='utf8') if l.strip()],ensure_ascii=False,separators=(',',':'))
def words(src):
    out=[];seen={}
    for n,l in enumerate(open(os.path.join(src,'i18n/words.txt'),encoding='utf8'),1):
        l=l.rstrip('\n')
        if not l.strip() or l.startswith('#'):continue
        p=[x.strip() for x in l.split('‖')]
        assert len(p)==3 and all(p),(n,l)
        if p[0] in seen:
            assert seen[p[0]]==p[1:],('twice, differently',n,l)
            continue
        for t in p[1:]:
            k=p[0].count('{')
            import re
            ids={int(i) for i in re.findall(r'\{(\d)[}|]',t)}
            assert not ids or max(ids)<=k,(n,l)
        seen[p[0]]=p[1:];out.append(p)
    return json.dumps(out,ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    s=words(os.path.dirname(os.path.abspath(__file__)));print(len(json.loads(s)),'phrases',len(s),'letters')
