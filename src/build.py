# v90 = the v89 page (v89.html, the last build of the old module set) + the modules here. Run: python3 src/build.py [out]
import sys,re
import os
src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'../v89.html',encoding='utf-8').read()
css=open(src+'v67.css',encoding='utf-8').read()
js=open(src+'v67_ph.js',encoding='utf-8').read()+open(src+'v67.js',encoding='utf-8').read()+open(src+'v68.js',encoding='utf-8').read()
def rep(a,b,n=None):
    global s
    c=s.count(a)
    if c==0 or (n is not None and c!=n): sys.exit(f'patch failed ({c}): {a[:60]}')
    s=s.replace(a,b)
i=s.rfind('</style></head>');assert i>0;s=s[:i]+css+s[i:]
i=s.rfind('async function init(){');assert i>0;s=s[:i]+js+'\n'+s[i:]
rep("const SAI_VER='v89'","const SAI_VER='v91'",1)
rep("책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 백업이","책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 옵니다. 백업이")
rep("<li><b>저장 위치:</b>","<li><b>바코드로 책 찾기:</b> 바코드 번호(ISBN)만 예스24에 보내 제목·크기·표지 사진을 받아 와요. 받아 온 정보와 사진은 이 기기에만 저장돼요.</li>\n  <li><b>저장 위치:</b>",1)
rep("<li>Phosphor Icons — MIT License</li>","<li>Phosphor Icons — MIT License</li><li>zxing-wasm (바코드 읽기) — MIT License</li><li>책 정보·표지·책등 사진 — 예스24</li>",1)
rep("const YNET={sess:null,load:null,fail:0,ver:'1',","const YNET={sess:null,load:null,fail:0,ver:'2',",1)
rep("<li>OpenCV — Apache License 2.0</li>","<li>책 인식 모델 — 리드우드 자체 학습 (바탕 신경망: torchvision MobileNetV3, BSD-3-Clause)</li><li>OpenCV — Apache License 2.0</li>",1)
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/sai-test/index.html'
open(out,'w',encoding='utf-8').write(s);print('ok',len(s))
