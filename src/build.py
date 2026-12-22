# v90 = the v89 page (v89.html, the last build of the old module set) + the modules here. Run: python3 src/build.py [out]
import sys,re
import os
src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'../v89.html',encoding='utf-8').read()
css=open(src+'v67.css',encoding='utf-8').read()+open(src+'v69.css',encoding='utf-8').read()+open(src+'v70.css',encoding='utf-8').read()+open(src+'v71.css',encoding='utf-8').read()
js=open(src+'v67_ph.js',encoding='utf-8').read()+open(src+'v67.js',encoding='utf-8').read()+open(src+'v68.js',encoding='utf-8').read()+open(src+'v69_ph.js',encoding='utf-8').read()+open(src+'v69.js',encoding='utf-8').read()+open(src+'v70_rwc.js',encoding='utf-8').read()+open(src+'v70_ph.js',encoding='utf-8').read()+open(src+'v70.js',encoding='utf-8').read()+open(src+'v71.js',encoding='utf-8').read()
def rep(a,b,n=None):
    global s
    c=s.count(a)
    if c==0 or (n is not None and c!=n): sys.exit(f'patch failed ({c}): {a[:60]}')
    s=s.replace(a,b)
i=s.rfind('</style></head>');assert i>0;s=s[:i]+css+s[i:]
i=s.rfind('async function init(){');assert i>0;s=s[:i]+js+'\n'+s[i:]
rep("const SAI_VER='v89'","const SAI_VER='v94'",1)
rep("책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 백업이","책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 옵니다. 백업이")
rep("<li><b>저장 위치:</b>","<li><b>바코드로 책 찾기:</b> 바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 받아 온 정보와 찍은 표지는 이 기기에만 저장돼요.</li>\n  <li><b>저장 위치:</b>",1)
rep("<li>Phosphor Icons — MIT License</li>","<li>Phosphor Icons — MIT License</li><li>zxing-wasm (바코드 읽기) — MIT License</li><li>책 정보 — 예스24</li>",1)
rep("const YNET={sess:null,load:null,fail:0,ver:'1',","const YNET={sess:null,load:null,fail:0,ver:'2',",1)
rep("<li>OpenCV — Apache License 2.0</li>",'<li>책 인식 모델 — 리드우드 자체 학습 (바탕 신경망: torchvision MobileNetV3, BSD-3-Clause)</li><li>torchvision (MobileNetV3) — BSD 3-Clause License<details><summary>전문</summary><pre>BSD 3-Clause License\n\nCopyright (c) Soumith Chintala 2016,\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n\n* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.\n\n* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.\n\n* Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.</pre></details></li><li>OpenCV — Apache License 2.0</li>',1)
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/sai-test/index.html'
# v92: free — no ads, no purchases
rep("""<li><b>광고:</b> 보상형 광고는 '광고 보기'를 눌렀을 때만 표시돼요. 광고 제공사는 기기 식별자 사용 전에 iOS의 추적 허용 여부를 별도로 물어요. 광고 제공사의 처리방침은 출시 시 링크로 안내해요.</li>
  <li><b>구매:</b> 이용권 구매와 복원은 App Store 결제로 처리되고, 앱은 결제 정보를 보관하지 않아요.</li>""","<li><b>광고·결제:</b> 리드우드는 광고를 보여 주지 않고 인앱 결제도 없어요. 광고 회사나 결제 회사로 보내는 정보가 없어요.</li>",1)
rep("앱을 삭제하면 책, 사진, 일기가 함께 삭제되고 광고로 연 칸도 다시 잠깁니다. 이용권은 구매 복원으로 되살릴 수 있습니다.","앱을 삭제하면 책, 사진, 일기가 함께 삭제됩니다. 일기장은 보내기로 따로 보관할 수 있습니다.",1)

# v93: the diary lock
rep("<li><b>일기장 보내기:</b> 에어드롭 등 기기의 공유 기능으로 일기장 파일을 보낼 때, 그 파일은 받는 사람의 기기로만 전달돼요. 보낼 때 사진을 뺄 수 있어요.</li>","<li><b>일기장 보내기:</b> 에어드롭 등 기기의 공유 기능으로 일기장 파일을 보낼 때, 그 파일은 받는 사람의 기기로만 전달돼요. 보낼 때 사진을 뺄 수 있어요. 두 사람이 주고받은 글은 두 기기만 가진 열쇠로 잠가서 보내요. 열쇠는 각 기기 안에만 있고 서버로 가지 않으며, 앱을 지우면 함께 사라져요.</li>",1)
rep("<li>일기장 파일은 처음 주고받은 두 사람 사이에서만 열려요. 받은 일기장을 제3자에게 전달해도 열리지 않아요.</li>","<li>내가 쓴 일기장은 누구에게나 보낼 수 있어요. 다른 사람과 주고받은 글은 잠겨서 그 두 사람의 기기에서만 열려요. 받은 일기장은 보낸 사람에게만 다시 보낼 수 있고, 제3자에게 전달해도 열리지 않아요.</li>",1)
rep("<li>OpenCV — Apache License 2.0</li>",'<li>@noble/curves · @noble/hashes · @noble/ciphers (일기장 잠금) — MIT License<details><summary>전문</summary><pre>The MIT License (MIT)\\n\\nCopyright (c) 2022 Paul Miller (https://paulmillr.com)\\nCopyright (c) 2016 Thomas Pornin &lt;pornin@bolet.org&gt; (@noble/ciphers)\\n\\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\\n\\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\\n\\nTHE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</pre></details></li>'+"<li>OpenCV — Apache License 2.0</li>",1)

open(out,'w',encoding='utf-8').write(s);print('ok',len(s))
