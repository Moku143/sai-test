#!/usr/bin/env python3
"""v161. The words the iPhone itself says, in every language of the app: the name under the icon, why the camera, the photos and the local network are
asked for, and the few words the camera pages write by themselves. Made from src/i18n (what the page says) and store/texts (what only the phone says).
  python3 src/native.py <app/ios folder> <store/texts folder>
writes App/<lang>.lproj/InfoPlist.strings, App/Words.swift, the list of languages in Info.plist and the files of the project."""
import sys,os,re,json
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import words
IOS,TXT=sys.argv[1],sys.argv[2];APP=IOS+'/App'
L=[x if isinstance(x,str) else x[0] for x in words.LANGS]
W=words.table(H) if hasattr(words,'table') else None
def store(c):
    o={}
    for l in open(f'{TXT}/{c}.txt',encoding='utf8').read().partition('\ndesc:\n')[0].splitlines():
        k,s,v=l.partition(':')
        if s:o[k.strip()]=v.strip()
    return o
S={c:store(c) for c in L}
NAME=dict(l.rstrip('\n').split('‖') for l in open(H+'/i18n/names.txt',encoding='utf8') if '‖' in l)
KO,LIST=words.lists(H+'/')          # the Korean phrases, and each language's own in the same order
def page(ko):
    i=KO.index(ko);return {c:(ko if c=='ko' else LIST[c][i] or LIST['en'][i]) for c in L}
q=lambda s:json.dumps(s,ensure_ascii=False)
for c in L:
    os.makedirs(f'{APP}/{c}.lproj',exist_ok=True);s=S[c]
    open(f'{APP}/{c}.lproj/InfoPlist.strings','w',encoding='utf8').write(''.join(f'{q(k)} = {q(v)};\n' for k,v in (('CFBundleDisplayName',NAME[c]),('CFBundleName',NAME[c]),('NSCameraUsageDescription',s['cam']),('NSLocalNetworkUsageDescription',s['net']),('NSPhotoLibraryUsageDescription',s['photos']),('책일기 일기장',s['doc']))))
T={'line':page('문장'),'flash':page('플래시'),'close':page('닫기'),'times':{c:x.replace('{n}','{1}') for c,x in page('{n}배').items()},'reading':page('글자 읽는 중'),'add':page('책 추가'),'shot':{c:S[c]['shot'] for c in L},'none':{c:S[c]['none'] for c in L},'near':{c:S[c]['near'] for c in L}}
out=['import Foundation','','// Made by src/native.py from src/i18n and store/texts: change the words there, not here.','','/// The few words this side says by itself (the page has its own: src/i18n).','enum Words {','    static let langs = ['+', '.join(q(c) for c in L)+']','    static let table: [String: [String: String]] = [']
for k,v in T.items():out.append(f'        {q(k)}: [\n'+''.join(f'            {q(c)}: {q(x)},\n' for c,x in v.items())+'        ],')
out+=['    ]','','    /// The language the page speaks: chosen in the app, or else the one the phone picked for it.','    static var now: String {','        if let chosen = UserDefaults.standard.string(forKey: "rw.lang"), langs.contains(chosen) { return chosen }','        let mine = Bundle.main.preferredLocalizations.first ?? "en"','        return langs.contains(mine) ? mine : langs.first { $0 == mine.prefix(2) } ?? "en"','    }','}','','func say(_ key: String) -> String {','    Words.table[key]?[Words.now] ?? Words.table[key]?["en"] ?? key','}','']
open(APP+'/Words.swift','w',encoding='utf8').write('\n'.join(out))
# Info.plist: every language, and the plain English sentences for a phone in a language the app does not have
p=APP+'/Info.plist';s=open(p,encoding='utf8').read()
s=re.sub(r'(<key>CFBundleLocalizations</key>\s*<array>).*?(</array>)',lambda m:m[1]+''.join(f'\n\t\t<string>{c}</string>' for c in ['en']+[c for c in L if c!='en'])+'\n\t'+m[2],s,flags=re.S)
for k,f in (('NSCameraUsageDescription','cam'),('NSLocalNetworkUsageDescription','net'),('NSPhotoLibraryUsageDescription','photos')):s=re.sub(rf'(<key>{k}</key>\s*<string>).*?(</string>)',lambda m:m[1]+S['en'][f].replace('&','&amp;').replace('<','&lt;')+m[2],s,flags=re.S)
s=re.sub(r'(<key>CFBundleDisplayName</key>\s*<string>).*?(</string>)',lambda m:m[1]+NAME['en']+m[2],s,flags=re.S);open(p,'w',encoding='utf8').write(s)
# the project: one file of names a language, and the new Swift file
p=IOS+'/App.xcodeproj/project.pbxproj';s=open(p,encoding='utf8').read()
s=re.sub(r'\n\t\t7A11D0E12F00000100[0-9A-F]{6} /\* [\w-]+ \*/ = \{isa = PBXFileReference; lastKnownFileType = text\.plist\.strings;[^\n]*','',s)
ref=lambda i:f'7A11D0E12F000001000A{i:04X}'
s=s.replace('/* Begin PBXFileReference section */','/* Begin PBXFileReference section */'+''.join(f'\n\t\t{ref(i)} /* {c} */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = {q(c) if "-" in c else c}; path = {q(c+".lproj/InfoPlist.strings") if "-" in c else c+".lproj/InfoPlist.strings"}; sourceTree = "<group>"; }};' for i,c in enumerate(L)),1)
s=re.sub(r'(7A11D0E12F0000010000AA01 /\* InfoPlist\.strings \*/ = \{\s*isa = PBXVariantGroup;\s*children = \().*?(\n\t\t\t\);)',lambda m:m[1]+''.join(f'\n\t\t\t\t{ref(i)} /* {c} */,' for i,c in enumerate(L))+m[2],s,flags=re.S)
s=re.sub(r'(knownRegions = \().*?(\n\t\t\t\);)',lambda m:m[1]+''.join(f'\n\t\t\t\t{q(c) if "-" in c else c},' for c in ['en']+[c for c in L if c!='en']+['Base'])+m[2],s,flags=re.S)
if 'Words.swift' not in s:
    a=re.search(r'\n\t\t(\w{24}) /\* Shop\.swift in Sources \*/ = \{isa = PBXBuildFile; fileRef = (\w{24}) /\* Shop\.swift \*/; \};',s);assert a,'no Shop.swift in the project'
    B,F='7A11D0E12F0000010000B001','7A11D0E12F0000010000B002'
    s=s.replace(a[0],a[0]+f'\n\t\t{B} /* Words.swift in Sources */ = {{isa = PBXBuildFile; fileRef = {F} /* Words.swift */; }};',1)
    s=re.sub(rf'(\n\t\t{a[2]} /\* Shop\.swift \*/ = \{{isa = PBXFileReference;[^\n]*)',lambda m:m[1]+f'\n\t\t{F} /* Words.swift */ = {{isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = Words.swift; sourceTree = "<group>"; }};',s,count=1)
    s=re.sub(rf'(\n\t\t\t\t{a[2]} /\* Shop\.swift \*/,)',lambda m:m[1]+f'\n\t\t\t\t{F} /* Words.swift */,',s,count=1)
    s=re.sub(rf'(\n\t\t\t\t{a[1]} /\* Shop\.swift in Sources \*/,)',lambda m:m[1]+f'\n\t\t\t\t{B} /* Words.swift in Sources */,',s,count=1)
open(p,'w',encoding='utf8').write(s);print(len(L),'languages,',s.count('Words.swift'),'places in the project')
