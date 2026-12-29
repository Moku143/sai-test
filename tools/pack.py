#!/usr/bin/env python3
"""texts/*.txt -> wt/store/data.json: one entry for every language of the App Store (some of ours serve two or four of them)."""
import sys,json;sys.path.insert(0,'/home/claude/store');sys.path.insert(0,'/home/claude/next161/src')
import check,words
TO=dict(ko=['ko'],en=['en-US','en-GB','en-AU','en-CA'],ja=['ja'],es=['es-MX','es-ES'],fr=['fr-FR','fr-CA'],de=['de-DE'],nl=['nl-NL'],nb=['no'],ar=['ar-SA'],sl=['sl-SI'],ur=['ur-PK'],bn=['bn-BD'],gu=['gu-IN'],kn=['kn-IN'],ml=['ml-IN'],mr=['mr-IN'],pa=['pa-IN'],ta=['ta-IN'],te=['te-IN']);TO['or']=['or-IN']
P='https://moku143.github.io/sai-test/'
D={}
for c,_ in words.LANGS:
    o=check.load(c)
    for l in TO.get(c,[c]):D[l]=dict(lang=c,name=o['name'],sub=o['sub'],key=o['key'],promo=o['promo'],desc=o['desc'],caps=[o['c%d'%i] for i in range(1,9)],iap=[[o['iap1n'],o['iap1d']],[o['iap2n'],o['iap2d']]],privacy=P+'privacy/?l='+c,support=P+'support/?l='+c)
json.dump(D,open('/home/claude/store/wt/store/data.json','w',encoding='utf8'),ensure_ascii=False,indent=0);print(len(D),'App Store languages')
