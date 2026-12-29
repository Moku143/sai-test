#!/usr/bin/env python3
"""Store texts: every language has every line, and every line fits what App Store Connect allows."""
import sys,os
sys.path.insert(0,'/home/claude/next161/src')
import words
D='/home/claude/store/texts/'
MAX=dict(name=30,sub=30,key=100,promo=170,iap1n=30,iap1d=45,iap2n=30,iap2d=45)
KEYS='name sub key promo c1 c2 c3 c4 c5 c6 c7 c8 iap1n iap1d iap2n iap2d cam photos net doc shot none near desc'.split()
def u16(s):return len(s.encode('utf-16-le'))//2
def load(c):
    t=open(D+c+'.txt',encoding='utf8').read();o={};head,_,desc=t.partition('\ndesc:\n')
    for l in head.splitlines():
        if l.strip():
            k,_,v=l.partition(':');o[k.strip()]=v.strip()
    o['desc']=desc.strip();return o
if __name__=='__main__':
    names={};bad=0
    for L in words.LANGS:
        c=L if isinstance(L,str) else L[0]
        if not os.path.exists(D+c+'.txt'):print('no file',c);bad+=1;continue
        o=load(c)
        for k in KEYS:
            if not o.get(k):print(c,'missing',k);bad+=1
        for k,m in MAX.items():
            n=u16(o.get(k,''))
            if n>m:print(c,k,n,'>',m,o[k]);bad+=1
        ks=[x.strip() for x in o['key'].split(',')]
        d={x for x in ks if ks.count(x)>1}
        if d:print(c,'keyword twice',d)
        nm=(o['name']+' '+o['sub']).lower()
        r=[x for x in ks if x.lower() in nm.replace(':',' ').replace(',',' ').split()]
        if r:print(c,'keyword already in the name',r)
        if o['name'] in names:print(c,'same name as',names[o['name']])
        names[o['name']]=c
    print(len(names),'languages,',bad,'problems')
