# v165: the last picture's words about iCloud, and the small line about paid items, into ../text.json (after join.py)
import json,re
W={}
for f in 'abc':
    for b in re.split(r'^## ',open(f'/home/claude/words/cloud/{f}.txt',encoding='utf8').read(),flags=re.M)[1:]:
        L=[x.strip() for x in b.rstrip('\n').split('\n')];W[L[0]]=L[1:]
T=json.load(open('../text.json',encoding='utf8'))
for l,t in T.items():t['s'][9],t['bento']['local'],t['paid']=W[l][43],W[l][44],W[l][45]
T['ja']['bento']['local']='iPhoneと\u200biCloudにだけ保存'
for l in('ml','bn','hu','ro'):T[l]['s'][9]=re.sub(r'(iPhone|iCloud)-','\\1\u2011',T[l]['s'][9]);T[l]['bento']['local']=re.sub(r'(iPhone|iCloud)-','\\1\u2011',T[l]['bento']['local'])
T['ko']['bento']['local']='내 폰과 내\u00a0iCloud에만'
json.dump(T,open('../text.json','w',encoding='utf8'),ensure_ascii=False);print(len(T))
