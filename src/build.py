# v90 = the v89 page (v89.html, the last build of the old module set) + the modules here. Run: python3 src/build.py [out]
import sys,re
import os
src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'../v89.html',encoding='utf-8').read()
css=open(src+'v67.css',encoding='utf-8').read()+open(src+'v69.css',encoding='utf-8').read()+open(src+'v70.css',encoding='utf-8').read()+open(src+'v71.css',encoding='utf-8').read()+'\n/*v72*/\n'+open(src+'v72.css',encoding='utf-8').read()+open(src+'v73.css',encoding='utf-8').read()+open(src+'v74.css',encoding='utf-8').read()+open(src+'v75.css',encoding='utf-8').read()+open(src+'v76.css',encoding='utf-8').read()+open(src+'v77.css',encoding='utf-8').read()+open(src+'v80.css',encoding='utf-8').read()+open(src+'v81.css',encoding='utf-8').read()+open(src+'v82.css',encoding='utf-8').read()+open(src+'v83.css',encoding='utf-8').read()+open(src+'v85.css',encoding='utf-8').read()+open(src+'v87.css',encoding='utf-8').read()+open(src+'v88.css',encoding='utf-8').read()+open(src+'v90.css',encoding='utf-8').read()+open(src+'v93.css',encoding='utf-8').read()+open(src+'v98.css',encoding='utf-8').read()+open(src+'v99.css',encoding='utf-8').read()+open(src+'v100.css',encoding='utf-8').read()+open(src+'v101.css',encoding='utf-8').read()+open(src+'v102.css',encoding='utf-8').read()+'\n/*v103*/\n'+open(src+'v103.css',encoding='utf-8').read()+open(src+'v105.css',encoding='utf-8').read()+open(src+'v106.css',encoding='utf-8').read()+open(src+'v107.css',encoding='utf-8').read()+open(src+'v108.css',encoding='utf-8').read()+open(src+'v111.css',encoding='utf-8').read()+open(src+'v113.css',encoding='utf-8').read()+open(src+'v114.css',encoding='utf-8').read()+open(src+'v115.css',encoding='utf-8').read()+open(src+'v116.css',encoding='utf-8').read()+open(src+'v117.css',encoding='utf-8').read()+open(src+'v118.css',encoding='utf-8').read()
js=open(src+'v67_ph.js',encoding='utf-8').read()+open(src+'v67.js',encoding='utf-8').read()+open(src+'v68.js',encoding='utf-8').read()+open(src+'v69_ph.js',encoding='utf-8').read()+open(src+'v69.js',encoding='utf-8').read()+open(src+'v70_ph.js',encoding='utf-8').read()+open(src+'v70.js',encoding='utf-8').read()+open(src+'v71.js',encoding='utf-8').read()+open(src+'v72.js',encoding='utf-8').read()+open(src+'v74.js',encoding='utf-8').read()+open(src+'v75.js',encoding='utf-8').read()+open(src+'v76.js',encoding='utf-8').read()+open(src+'v78.js',encoding='utf-8').read()+open(src+'v79.js',encoding='utf-8').read()+open(src+'v80.js',encoding='utf-8').read()+open(src+'v81.js',encoding='utf-8').read()+open(src+'v82.js',encoding='utf-8').read()+open(src+'v83.js',encoding='utf-8').read()+open(src+'v84.js',encoding='utf-8').read()+open(src+'v85.js',encoding='utf-8').read()+open(src+'v87.js',encoding='utf-8').read()+open(src+'v88.js',encoding='utf-8').read()+open(src+'v90.js',encoding='utf-8').read()+open(src+'v91.js',encoding='utf-8').read()+open(src+'v92.js',encoding='utf-8').read()+open(src+'v93.js',encoding='utf-8').read()+open(src+'v94.js',encoding='utf-8').read()+open(src+'v95.js',encoding='utf-8').read()+open(src+'v96.js',encoding='utf-8').read()+open(src+'v97.js',encoding='utf-8').read()+open(src+'v98.js',encoding='utf-8').read()+open(src+'v101.js',encoding='utf-8').read()+open(src+'v102.js',encoding='utf-8').read()+open(src+'v103_th.js',encoding='utf-8').read()+open(src+'v103.js',encoding='utf-8').read()+open(src+'v104.js',encoding='utf-8').read()+open(src+'v105.js',encoding='utf-8').read()+open(src+'v106.js',encoding='utf-8').read()+open(src+'v107.js',encoding='utf-8').read()+open(src+'v108.js',encoding='utf-8').read()+open(src+'v109.js',encoding='utf-8').read()+open(src+'v110.js',encoding='utf-8').read()+open(src+'v112.js',encoding='utf-8').read()+open(src+'v113.js',encoding='utf-8').read()+open(src+'v114.js',encoding='utf-8').read()+open(src+'v115.js',encoding='utf-8').read()+open(src+'v116.js',encoding='utf-8').read()+open(src+'lg.js',encoding='utf-8').read()+open(src+'v117.js',encoding='utf-8').read()+open(src+'v118.js',encoding='utf-8').read()+open(src+'old_books.js',encoding='utf-8').read()+open(src+'v100.js',encoding='utf-8').read()+open(src+'v99.js',encoding='utf-8').read().replace('/*SAMPLES*/[]',__import__('words').samples(src))
js=js.replace('/*MOON*/{}',__import__('json').dumps({l.split('|')[0]:l.rstrip('\n').split('|')[1:] for l in open(src+'i18n/moon.txt',encoding='utf-8') if l.strip() and l[0]!='#'},ensure_ascii=False,separators=(',',':')))
def rep(a,b,n=None):
    global s
    c=s.count(a)
    if c==0 or (n is not None and c!=n): sys.exit(f'patch failed ({c}): {a[:60]}')
    s=s.replace(a,b)
i=s.rfind('</style></head>');assert i>0;s=s[:i]+css+s[i:]
# v161: left and right of a text are its beginning and its end (the same thing in Korean, the other way round in Arabic, Hebrew and Urdu)
for a,b in (('text-align:left','text-align:start'),('text-align:right','text-align:end'),('margin-left:auto','margin-inline-start:auto'),('margin-right:auto','margin-inline-end:auto')):s=s.replace(a,b)
i=s.rfind('async function init(){');assert i>0;s=s[:i]+js+'\n'+s[i:]
rep("const SAI_VER='v89'","const SAI_VER='v168',SAI_SHOWN='1.0'",1)   # (the second: what the settings show, the version of the App Store)
# v145: a turning leaf rose along its own face, so near upright it stood 8 pt off the spine and past upright its near edge went under the page.
# It rises straight up from the book now, and a cover, which is hinged on the spine, does not rise at all (src/v90.js)
rep("T.leaf.style.transform=`rotateY(${a.toFixed(2)}deg) translateZ(${(lift*16).toFixed(1)}px)`;","T.leaf.style.transform=`translateZ(${(1.5+(T.cover?0:lift*9)).toFixed(1)}px) rotateY(${a.toFixed(2)}deg)`;",1)
# v139: the shutter asks for a real still (src/v92.js) while the sharpest frame is picked, and cuts the cover from it when it can
rep("    const full=document.createElement('canvas');full.width=vw;full.height=vh;const fg=full.getContext('2d');let best=-1,kept=0;","    const still=window.RWSTILL&&RWSTILL.begin?RWSTILL.begin(CAM.stream):null;try{$('camTitle').textContent='찍는 중…'}catch(e){}\n    const full=document.createElement('canvas');full.width=vw;full.height=vh;const fg=full.getContext('2d');let best=-1,kept=0;",1)
# v137: our own model's shape goes through the same side-by-side fitting (src/v91.js) as the phone's
rep("const mask=ynetMask(r,inst);let q=ynetQuadFromMask(CV.m,mask,W,H,gcx,gcy);","const mask=ynetMask(r,inst);let q=ynetQuadFromMask(CV.m,mask,W,H,gcx,gcy);\n  if(q&&mode!=='spine'&&window.RWQUAD)try{const o=orderQuad(q.map(([x,y])=>({x:x+.5,y:y+.5}))).map(p=>[p.x,p.y]),fx=RWQUAD.fit(mask,W,H,null,o);window.YFIX=fx.why+(fx.how?' ('+fx.how+')':'');if(fx.q)q=fx.q.map(([x,y])=>[x-.5,y-.5])}catch(e){}",1)
# v133: on entering, the book opens from a shut book in the middle with the same cover turn as everywhere else (src/v90.js);
# RWCV.enter answers false where the old opening should stay ('한 장')
rep("  const cover=document.createElement('div');cover.className='dy-leaf dy-cover '","  if(window.RWCV&&RWCV.enter(b))return;\n  const cover=document.createElement('div');cover.className='dy-leaf dy-cover '",1)
# v132: a book tapped open keeps its cover (src/v88.js): the reading view asks for the store's picture where it chooses the closed book's cover,
# and a back cover that is missing shows the book's board instead of nothing
rep("DV.cover=J&&!b.front?await composeFace('front',{...f,title:true},b.title):b.front;","DV.cover=(window.RWDV&&await RWDV.cover(b))||(J&&!b.front?await composeFace('front',{...f,title:true},b.title):b.front);",1)
rep("url(${DV.b.back})","url(${DV.backc||DV.b.back||DV.board})",2)
# v114: the light camera has no frame — the shot is cut to what is on the screen, and the old frame's place is only where the book is looked for first
rep("    x0=Math.floor(x0);y0=Math.floor(y0);x1=Math.ceil(x1);y1=Math.ceil(y1);\n    const cw=x1-x0,ch=y1-y0,ks=Math.min(1,QCAP/Math.max(cw,ch))","    if(window.RWCAMV){const V=RWCAMV(vw,vh);x0=V.x0;x1=V.x1;y0=V.y0;y1=V.y1}\n    x0=Math.floor(x0);y0=Math.floor(y0);x1=Math.ceil(x1);y1=Math.ceil(y1);\n    const cw=x1-x0,ch=y1-y0,ks=Math.min(1,QCAP/Math.max(cw,ch))",1)
rep("    const cw=x1-x0,ch=y1-y0,ks=Math.min(1,QCAP/Math.max(cw,ch)),crop=document.createElement('canvas');crop.width=Math.round(cw*ks);crop.height=Math.round(ch*ks);\n    const cg=crop.getContext('2d');cg.imageSmoothingQuality='high';cg.drawImage(full,x0,y0,cw,ch,0,0,crop.width,crop.height);","    let PH=null,crop=null;try{PH=still?await RWSTILL.finish(still,full,x0,y0,x1,y1):null}catch(e){PH=null}\n    if(!CAM.stream){full.width=full.height=0;if(PH)PH.done();return}\n    // the still, when there is one to use (kept larger than a frame: a book that fills the screen then reaches the 1600 a cover is stored at); if it cannot be drawn, the frame after all\n    if(PH){try{const kp=Math.min(1,3400/Math.max(PH.w,PH.h)),c=document.createElement('canvas');c.width=Math.round(PH.w*kp);c.height=Math.round(PH.h*kp);const g=c.getContext('2d');PH.draw(g,c.width,c.height);if(!g.getImageData(c.width>>1,c.height>>1,1,1).data[3])throw new Error('빈 그림');crop=c;PH.done()}catch(e){PH.fail(e);PH=null}}\n    if(PH&&PH.f){x0=PH.f[0];y0=PH.f[1];x1=PH.f[2];y1=PH.f[3]}\n    const cw=x1-x0,ch=y1-y0;\n    if(!crop){const ks=Math.min(1,QCAP/Math.max(cw,ch));crop=document.createElement('canvas');crop.width=Math.round(cw*ks);crop.height=Math.round(ch*ks);const cg=crop.getContext('2d');cg.imageSmoothingQuality='high';cg.drawImage(full,x0,y0,cw,ch,0,0,crop.width,crop.height)}",1)
rep("    window.QF_FRAME={src:fr.toDataURL('image/jpeg',.8),vw,vh,x0,y0,x1,y1};full.width=full.height=0;fr.width=fr.height=0;","    window.QF_FRAME=PH&&!PH.f?null:{src:fr.toDataURL('image/jpeg',.8),vw,vh,x0,y0,x1,y1};full.width=full.height=0;fr.width=fr.height=0;",1)
# v139: the light-reading net is switched off. On a cover that is white or pale it took the paper for light and left it
# grey and blotched (seen on stand-in covers with no glare at all: a white cover lost 50-90 levels over nine tenths of
# its face); the older step that mends a burnt-out patch (deglareCV) does as well on real glare and leaves a clean cover alone.
rep("const gnetOK=()=>(location.protocol!=='file:'||window.SAM_CFG)&&!window.claude?.use&&GNET.fail<2;","const gnetOK=()=>window.RW_LIGHTNET===true&&(location.protocol!=='file:'||window.SAM_CFG)&&!window.claude?.use&&GNET.fail<2;",1)
# v112: photo stickers on a page (src/v81.js) — an entry may be photos alone, and saving keeps where they were put
rep("if(!text&&!DE.drawing){$('diaryEdit').hidden=true;return}","if(!text&&!DE.drawing&&!(window.RWSTK&&RWSTK.count())){$('diaryEdit').hidden=true;return}",1)
rep("e.text=text;e.drawing=DE.drawing;","e.text=text;e.drawing=DE.drawing;if(window.RWSTK)RWSTK.keep(e,text);",1)
# v111: a book's picture stays inside the app — the test record (a second copy of every spine photo, with a way to hand it out as a file) is switched off for good
rep("on:(()=>{try{return localStorage.getItem('sai-testlog')!=='0'}catch(e){return true}})()}","on:false}",1)
rep("async function tlogExport(){const recs=","async function tlogExport(){return 'off';const recs=",1)
rep("window.openTestTools=open;","window.openTestTools=()=>{};",1)
rep("<li>책 사진은 사용자 본인만 보는 개인 사본이며, 앱 밖으로 내보내는 기능은 제공하지 않아요. 타인의 저작물을 찍어 배포하는 데 쓰지 말아 주세요.</li>","<li>책 사진은 사용자 본인만 보는 개인 사본이에요. 내가 가진 책만 찍어 주세요(빌리거나 대여한 책은 찍지 말아 주세요).</li><li>책 사진은 이 기기 안에만 있고 앱 밖으로 내보낼 수 없어요. 길게 눌러도 저장·복사·공유되지 않고, 책은 다른 사람에게 보낼 수 없어요. 타인의 저작물을 찍어 나누거나 영리·업무 목적으로 쓰지 말아 주세요.</li>",1)
# v106: the words of an opened page were typed too fast ("글씨 다라라락 속도가"): a short page at 14 letters a second, a long one within about 8 seconds
rep('cps:again?Math.max(95,full.length/0.9):Math.max(38,full.length/2.4)',"cps:again?Math.max(70,full.length/1.2):Math.max(14,full.length/8)",1)
# v107: a new shelf starts with four books to a bay (\"시작은 4칸에서\"); a reader who chose a number keeps it
# (v149: two bays in a row to begin with. Whoever had the shelf of samples starts there too, once; after that the choice is theirs)
rep("let SAI_GRID=2;try{","let SAI_GRID=2,SHELF_NEW=false;try{if(localStorage.getItem('rw-samples')!=='1'&&!localStorage.getItem('rw-shelf149')){localStorage.setItem('rw-shelf149','1');localStorage.removeItem('sai-grid');SHELF_NEW=true}",1)
# v110: the name on a diary's cover is the reader's to arrange — the paper label and the word DIARY can each be left off
rep('stampText(g,title,lx+tw/2,y-8,','stampText(g,title,lx+tw/2,face.sub===false?y:y-8,',1)
rep("stampText(g,'DIARY',lx+tw/2,y+24,","if(face.sub!==false)stampText(g,'DIARY',lx+tw/2,y+24,",1)
rep("g.save();g.globalAlpha=.9;stampText(g,'— DIARY —',cx,y+40,","g.save();g.globalAlpha=face.sub===false?0:.9;stampText(g,'— DIARY —',cx,y+40,",1)
rep('if(pic){ // a paper label pasted on a photo cover',"if(pic&&face.label!=='plain'){ // a paper label pasted on a photo cover",1)
rep('if(pic){g.save();g.translate(w/2,h/2);g.rotate(Math.PI/2);g.font=`600 28px ${DFONT}`;const tw=Math.min(h-150',"if(pic&&face.label!=='plain'){g.save();g.translate(w/2,h/2);g.rotate(Math.PI/2);g.font=`600 28px ${DFONT}`;const tw=Math.min(h-150",1)
rep("stampText(g,title,0,0,`600 28px ${DFONT}`,pic?'ink':foil,pic?'#f4ecdc':face.bg)","stampText(g,title,0,0,`600 28px ${DFONT}`,(pic&&face.label!=='plain')?'ink':foil,(pic&&face.label!=='plain')?'#f4ecdc':face.bg)",1)
# v98: the 기록 list shows the cover beside the words (src/v75.js)
rep('const sp=document.createElement(\'span\');sp.className=\'nt-spine\';if(b.spine&&!String(b.spine).startsWith(\'<\'))sp.style.backgroundImage=`url("${b.spine}")`;sp.style.backgroundColor=b.color||\'#6d3b2a\';',"const sp=window.ntCover(b);",2)
rep("책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 백업이","책 사진, 독후감, 일기는 서버로 전송되지 않습니다. 바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 옵니다. 백업이")
rep("<li><b>저장 위치:</b>","<li><b>바코드로 책 찾기:</b> 바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 받아 온 정보와 찍은 표지는 이 기기에만 저장돼요.</li>\n  <li><b>저장 위치:</b>",1)
rep("<li>Phosphor Icons — MIT License</li>","<li>Phosphor Icons — MIT License</li><li>zxing-wasm (바코드 읽기) — MIT License</li><li>책 정보 — 예스24</li>",1)
# v167: the glass of the controls is bent by gentpan's engine (src/lg.js); its licence asks for the notice to go along
rep("<li>zxing-wasm (바코드 읽기) — MIT License</li>","<li>zxing-wasm (바코드 읽기) — MIT License</li><li>liquidglass (gentpan) — MIT License<details><summary>전문</summary><pre>MIT License\n\nCopyright (c) 2026 gentpan\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the &quot;Software&quot;), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.</pre></details></li>",1)
rep("const YNET={sess:null,load:null,fail:0,ver:'1',","const YNET={sess:null,load:null,fail:0,ver:'3',",1)
rep("<li>OpenCV — Apache License 2.0</li>",'<li>책 인식 모델 — 책일기 자체 학습 (바탕 신경망: torchvision MobileNetV3, BSD-3-Clause)</li><li>torchvision (MobileNetV3) — BSD 3-Clause License<details><summary>전문</summary><pre>BSD 3-Clause License\n\nCopyright (c) Soumith Chintala 2016,\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n\n* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.\n\n* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.\n\n* Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.</pre></details></li><li>OpenCV — Apache License 2.0</li>',1)
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/sai-test/index.html'
# v92: free — no ads, no purchases
rep("""<li><b>광고:</b> 보상형 광고는 '광고 보기'를 눌렀을 때만 표시돼요. 광고 제공사는 기기 식별자 사용 전에 iOS의 추적 허용 여부를 별도로 물어요. 광고 제공사의 처리방침은 출시 시 링크로 안내해요.</li>
  <li><b>구매:</b> 이용권 구매와 복원은 App Store 결제로 처리되고, 앱은 결제 정보를 보관하지 않아요.</li>""","<li><b>광고·결제:</b> 책일기는 광고를 보여 주지 않고 인앱 결제도 없어요. 광고 회사나 결제 회사로 보내는 정보가 없어요.</li>",1)
rep("앱을 삭제하면 책, 사진, 일기가 함께 삭제되고 광고로 연 칸도 다시 잠깁니다. 이용권은 구매 복원으로 되살릴 수 있습니다.","앱을 삭제하면 책, 사진, 일기가 함께 삭제됩니다. 일기장은 보내기로 따로 보관할 수 있습니다.",1)

# (v161: the page inside a book said this in Korean, whatever the language, wherever no note was)
rep("'아직 기록한 이야기가 없어요.\\n\\n이 책에서 기억하고 싶은 순간을 나만의 페이지에 남겨보세요.'","''",2)
# v93: the diary lock
rep("<li><b>일기장 보내기:</b> 에어드롭 등 기기의 공유 기능으로 일기장 파일을 보낼 때, 그 파일은 받는 사람의 기기로만 전달돼요. 보낼 때 사진을 뺄 수 있어요.</li>","<li><b>일기장 보내기:</b> 옆에 있는 아이폰으로 보낼 때는 에어드롭으로 링크만 가고, 일기장은 두 기기 사이에서 직접 암호화해 옮겨요. 이때 아이폰의 로컬 네트워크 권한을 쓰고, 서버는 거치지 않아요. 링크가 바로 열리지 않아 다시 보낼 때는 앱을 여는 일만 하는 웹 페이지(GitHub Pages)를 한 번 거치는데, 일기장과 열쇠는 그 페이지로 가지 않아요. 파일로 보낼 때도 그 파일은 받는 사람의 기기로만 전달돼요. 보낼 때 사진을 뺄 수 있어요. 두 사람이 주고받은 글은 두 기기만 가진 열쇠로 잠가서 보내요. 열쇠는 각 기기 안에만 있고 서버로 가지 않으며, 앱을 지우면 함께 사라져요.</li>",1)
rep("<li>일기장 파일은 처음 주고받은 두 사람 사이에서만 열려요. 받은 일기장을 제3자에게 전달해도 열리지 않아요.</li>","<li>내가 쓴 일기장은 누구에게나 보낼 수 있어요. 다른 사람과 주고받은 글은 잠겨서 그 두 사람의 기기에서만 열려요. 받은 일기장은 보낸 사람에게만 다시 보낼 수 있고, 제3자에게 전달해도 열리지 않아요.</li>",1)
# (v161: the library of the diary lock is not in the page any more: src/v70.js. OpenCV stays in the list)

# v95: the AI look comes off — texts in the base page
rep("font-family:Arial,'Noto Sans KR',sans-serif}","font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif}",1)
rep('<span aria-hidden="true">⌕</span>','<span class="pi" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 256 256" fill="currentColor"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg></span>',1)
rep("placeholder=\"책 제목으로 찾기 · '일기장'으로 일기장 모두\"",'placeholder="책 제목으로 찾기"',1)
rep("b._blank?'아직 독후감이 없습니다 · 탭하면 책장에서 찾아 줍니다':","b._blank?'아직 쓴 글이 없어요':",1)
rep("b._blank?('꽂은 날 '+(b.added?new Date(b.added).toLocaleDateString(DY_LANG,{month:'numeric',day:'numeric'}):'')):((d?'일기장 · ':'')+(last?new Date(last.at).toLocaleDateString(DY_LANG,{month:'numeric',day:'numeric'}):'')+` · ${n}편`)","d?`일기 ${n}편`:'';if(!d)window.ntStatus(b,body.querySelector('.nt-meta'))",1)
rep("card.append(sp,body);card.setAttribute('aria-label',`${b.title} 책장에서 찾기`);","if(b._blank)card.classList.add('blank');card.append(sp,body);card.setAttribute('aria-label',`${b.title} 책장에서 찾기`);",1)
rep("$('ntCount').textContent=`책 ${all.filter(b=>!isDiary(b)).length} · 일기장 ${all.filter(isDiary).length}`","$('ntCount').textContent=`책 ${all.filter(b=>!isDiary(b)).length}권, 일기장 ${all.filter(isDiary).length}권`",1)
rep('<small>READING NOTES</small>','<small>독후감</small>',1)
rep("<h2>${dyEsc(b.title)}</h2><p>독후감</p>","<h2>${dyEsc(b.title)}</h2>",1)
rep("${n?`기록 ${n}편 · ${usedPages(b)} / ${DY.MAXP}쪽`:'아직 비어 있어요 · 위의 ✎ 독후감으로 써 보세요'}","${n?`${n}편, ${usedPages(b)}/${DY.MAXP}쪽`:'위의 쓰기 버튼으로 첫 글을 써 보세요'}",1)
rep("$('dvWrite').textContent=J?'✎ 독후감':'✎ 쓰기'","window.RWWRITE?RWWRITE():$('dvWrite').textContent='쓰기';$('dvWrite').setAttribute('aria-label',J?'독후감 쓰기':'오늘 일기 쓰기')",1)
rep('<small>DIARY</small>','<small>일기장</small>',1)
rep("`일기 ${b.diary.entries.length}편 · ${usedPages(b)} / ${DY.MAXP}쪽`:`아직 비어 있어요 · ${DY.MAXP}쪽`","`일기 ${b.diary.entries.length}편, ${usedPages(b)}/${DY.MAXP}쪽`:`${DY.MAXP}쪽 모두 비어 있어요`",1)
rep('✎ 그림 넣기','그림 넣기');rep('✎ 그림 고치기','그림 고치기')
rep("cap===Infinity?`${used}개 · 무제한`:","cap===Infinity?(used?`${used}개`:''):",1)
rep('귀여움을 팔아라','여름의 색');rep("'#2fb45a','#ffffff',19,232","'#4f7a5b','#f4ecdc',19,232",1)
# the halo around a new or found book (light that no lamp in the room gives) is gone at the source too
rep("@keyframes justAdded{0%,35%{filter:brightness(1.35) drop-shadow(0 0 10px #ffe7b0)}100%{filter:brightness(.92)}}","@keyframes justAdded{0%,35%{filter:brightness(1.18)}100%{filter:brightness(.92)}}",1)
i=s.find('@keyframes foundPulse{');j=s.find('\n',i);assert i>0
s=s[:i]+re.sub(r'\s*drop-shadow\(0 0 [^()]*\)','',s[i:j])+s[j:]
for name in ('spotGlow{','spotGlowNew{'):
    i=s.find('@keyframes '+name);j=s.find('\n',i);assert i>0
    s=s[:i]+re.sub(r'\s*drop-shadow\(0 0 [^()]*\)','',s[i:j])+s[j:]
i=s.find('.spot-ring{position:absolute');j=s.find('\n',i);assert i>0;s=s[:i]+'.spot-ring{display:none}'+s[j:]
i=s.find('.sc-shelve .t3d-bg::after{');j=s.find('\n',i);assert i>0;s=s[:i]+s[j:]
rep('.obp-vis::before{content:\'\';position:absolute;left:50%;top:44%;width:150%;aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,206,140,.17),rgba(255,206,140,0) 70%);pointer-events:none}','',1)
rep('background:radial-gradient(130% 75% at 50% 26%,#3b2515 0%,#1f120a 58%,#140a04 100%)','background:#1c130c',1)
rep("['아끼는 책을 내 서재에','가진 책의 책등을 담으면 나무 책장에 그대로 꽂혀요.']","['아끼는 책을 내 서재에','책 뒤 바코드를 비추면 실제 크기 그대로 책장에 꽂혀요.']",1)
rep("['앞표지 · 책등 · 뒤표지','세 면을 담으면 손에 든 것처럼 돌려 보는 한 권으로 소장돼요.']","['표지까지 진짜 그 책으로','표지를 찍으면 책등도 같은 색으로 만들어져요. 손에 든 것처럼 돌려 볼 수 있어요.']",1)
rep("['The books you love, on your shelf','Add a book by its spine and it stands on your wooden shelf.']","['The books you love, on your shelf','Scan the barcode on the back and the book stands on your shelf at its real size.']",1)
rep("['Front · spine · back','Three sides make one book you can keep and turn in your hand.']","['With its own cover','Photograph the cover and the spine is made to match. Turn the book as if you held it.']",1)
rep("note:['MY READING NOTE','오늘 마음에 남은 문장']","note:['읽고 나서','오늘 마음에 남은 문장']",1)
rep("note:['MY READING NOTE','A line that stayed with me']","note:['After reading','A line that stayed with me']",1)
rep('MY READING NOTE','읽고 나서')
rep("p.textContent='한 손가락으로 돌려 보고 · 두 손가락으로 크게 봐요'","p.textContent='한 손가락으로 돌리고 두 손가락으로 크게 봐요'",1)
rep("h.textContent='한 손가락으로 돌려 보기 · 두 손가락으로 키우고 옮기기 · 두 번 톡 치면 원래대로'","h.textContent='한 손가락으로 돌리고 두 손가락으로 크게 봐요'",1)
rep("h.textContent='책을 톡 치면 독후감 · 한 손가락으로 돌려 보기 · 두 손가락으로 키우고 옮기기 · 옆을 톡 치면 원래대로'","h.textContent='한 손가락으로 돌리고 두 손가락으로 크게 봐요'",1)
rep('<span>이용약관 · 개인정보 처리방침 · 라이선스</span>','<span>이용약관, 개인정보, 라이선스</span>',1)
rep('찍은 사진 · 자동 모서리 · 내가 맞춘 모서리','찍은 사진과 자동 모서리, 내가 맞춘 모서리',1)
# one type scale for the interface (12 13 15 17 20 26) and two weights; what is printed on books and paper keeps its own sizes
def scale_css(css):
    keep=re.compile(r't3d|\.dy-(?!top|layer)|\.de-|#de|spine|shelf|\.book|\.page|inside|cal-th|cover|brand|\.tut|\.sc-|obp-vis|dv-paper|measure|\.vt-|\.tz-|@|from|to$|%')
    def size(v): return '12' if v<=12.5 else '13' if v<=13.9 else '15' if v<=15.6 else '17' if v<=18.5 else '20' if v<=22 else '26' if v<=29 else None
    def rule(m):
        sel,body=m.group(1),m.group(2)
        if keep.search(sel) or 'data:' in body: return m.group(0)
        def fs(k):
            v=float(k.group(2)); n=size(v); return k.group(0) if n is None or v<9 else k.group(1)+n+'px'
        body=re.sub(r'(font-size:\s*)(\d*\.?\d+)px',fs,body)
        body=re.sub(r'(font:(?:\s*\d{3}\s)?\s*)(\d*\.?\d+)px',fs,body)
        body=re.sub(r'font-weight:\s*(650|700|750|800|900|bold)\b','font-weight:600',body)
        return sel+'{'+body+'}'
    return re.sub(r'([^{}]+)\{([^{}]*)\}',rule,css)
i=s.find('<style>')+7;j=s.find('\n/*v72*/\n');assert 0<i<j
s=s[:i]+scale_css(s[i:j])+s[j:]

# the theme is known before the first paint
THEME_BOOT="<script>(function(){try{var p=localStorage.getItem('rw-theme');document.documentElement.dataset.theme=p==='brown'||p==='light'||p==='dark'?p:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}})()</script>"
rep('<meta name="theme-color"',THEME_BOOT+'<meta name="theme-color"',1)
# one voice in every hint and message: 해요체, one sentence at a time, no dots or dashes gluing two halves together
for a,b in [
 ('틀리면 책 둘레에 네모를 그려 보세요 — 그 안에서 다시 찾습니다','틀리면 책 둘레에 네모를 그려 주세요. 그 안에서 다시 찾아요.'),
 ('점을 끌어 책 모서리에 맞춥니다. 두 손가락으로 확대할 수 있습니다.','점을 끌어 책 모서리에 맞춰 주세요. 두 손가락으로 크게 볼 수 있어요.'),
 ('자동으로 찾은 자리예요 · 점을 끌어서 책 모서리에 맞추세요','자동으로 찾은 자리예요. 점을 끌어 책 모서리에 맞춰 주세요.'),
 ('자동으로 찾은 위치입니다. 점을 끌어 맞추거나 두 손가락으로 확대해 확인하세요.','자동으로 찾은 자리예요. 점을 끌어 맞추거나 두 손가락으로 크게 보세요.'),
 ('모서리를 찾지 못했습니다. 점을 끌어 맞춰 주세요.','모서리를 찾지 못했어요. 점을 끌어 맞춰 주세요.'),
 ('촬영 틀 위치입니다. 점을 끌어 책 모서리에 맞춰 주세요.','찍을 때 쓴 틀 자리예요. 점을 끌어 책 모서리에 맞춰 주세요.'),
 ('점을 놓으면 그 위치로 자릅니다.','점을 놓으면 그 자리로 잘라요.'),
 ('네모 안에서 다시 찾았습니다. 아니면 네모를 더 좁게 그리거나 점을 끌어 맞추세요.','네모 안에서 다시 찾았어요. 아니면 네모를 더 좁게 그리거나 점을 끌어 맞춰 주세요.'),
 ('그 안에서 다시 찾는 중입니다…','그 안에서 다시 찾는 중이에요…'),
 ('책등의 윤곽을 찾는 중입니다…','책등의 윤곽을 찾는 중이에요…'),('표지의 윤곽을 찾는 중입니다…','표지의 윤곽을 찾는 중이에요…'),
 ('책 인식 모델을 준비하는 중입니다…','책 찾기를 준비하는 중이에요…'),('책등 인식 모델을 준비하는 중입니다…','책등 찾기를 준비하는 중이에요…'),('표지 인식 모델을 준비하는 중입니다…','표지 찾기를 준비하는 중이에요…'),
 ('정밀 인식 모델을 준비하는 중입니다 (처음 한 번, 약 45MB)…','정밀 찾기를 준비하는 중이에요 (처음 한 번, 45MB)…'),
 ('윤곽을 정밀하게 찾았습니다. 점을 끌어 다듬거나 두 손가락으로 확대해 확인하세요.','윤곽을 정밀하게 찾았어요. 점을 끌어 다듬거나 두 손가락으로 크게 보세요.'),
 ('표지 모서리를 찾았습니다. 점을 끌어 다듬거나 두 손가락으로 확대해 확인하세요.','표지 모서리를 찾았어요. 점을 끌어 다듬거나 두 손가락으로 크게 보세요.'),
 ('책등을 찾았습니다. 점을 끌어 다듬거나 두 손가락으로 확대해 확인하세요.','책등을 찾았어요. 점을 끌어 다듬거나 두 손가락으로 크게 보세요.'),
 ('표지를 찾았습니다. 점을 끌어 다듬거나 두 손가락으로 확대해 확인하세요.','표지를 찾았어요. 점을 끌어 다듬거나 두 손가락으로 크게 보세요.'),
 ('책등을 찾았습니다.','책등을 찾았어요.'),('표지를 찾았습니다.','표지를 찾았어요.'),('그 책등으로 바꿨습니다.','그 책등으로 바꿨어요.'),('그 표지로 바꿨습니다.','그 표지로 바꿨어요.'),
 ('표지를 넣지 못했습니다:','표지를 넣지 못했어요.'),
 ('책 인식 모델을 불러오지 못했어요 · ','책 찾기를 준비하지 못했어요. '),
 # "책등을(를)" is what a template says; a person says 책등을, 표지를
 ('${CAM_NAME[CAM.mode]}을(를) 찾았어요 · 찍어 주세요',"${CAM_NAME[CAM.mode]}${CAM.mode==='spine'?'을':'를'} 찾았어요. 찍어 주세요"),
 ('책등을 세로로 비춰 주세요 · 틀이 책에 맞춰져요','책등을 세로로 비춰 주세요. 틀이 책에 맞춰져요'),('표지 전체가 보이게 비춰 주세요 · 틀이 표지에 맞춰져요','표지 전체가 보이게 비춰 주세요. 틀이 표지에 맞춰져요'),
 ('책등을 틀 안에 세로로 맞춰 찍어 주세요 · 틀보다 조금 작아도 괜찮아요','책등을 틀 안에 세로로 맞춰 찍어 주세요. 틀보다 조금 작아도 괜찮아요'),
 ('표지가 틀 안에 들어오게 찍어 주세요 · 찍은 뒤에 네 모서리를 맞출 수 있어요','표지가 틀 안에 들어오게 찍어 주세요. 찍은 뒤에 네 모서리를 맞출 수 있어요'),
 ("' · 다른 책을 원하면 그 책을 톡 치세요'","'. 다른 책이면 그 책을 톡 치세요'"),("' · 다른 책은 톡 치세요'","'. 다른 책이면 톡 치세요'"),("' · 이대로 찍으세요'","'. 이대로 찍으세요'"),("' · 다른 책이면 그 책을 톡 치세요'","'. 다른 책이면 그 책을 톡 치세요'"),
 ('표지를 보고 읽은 제목이에요 · 틀리면 고쳐 주세요','표지를 보고 읽은 제목이에요. 틀리면 고쳐 주세요'),('책등에서 읽은 제목이에요 · 틀리면 고쳐 주세요','책등에서 읽은 제목이에요. 틀리면 고쳐 주세요'),
 ('길어서 ${pages.length}장에 이어져요 · 남은 ${left-pages.length}쪽','길어서 ${pages.length}장에 이어져요. ${left-pages.length}쪽 남았어요'),
 ('글이 길어져 글씨가 작아졌어요 · 남은 ${left-1}쪽','글이 길어서 글씨를 줄였어요. ${left-1}쪽 남았어요'),(':`남은 ${left-1}쪽`',':`${left-1}쪽 남았어요`') if s.count(':`남은 ${left-1}쪽`') else ('`남은 ${left-1}쪽`','`${left-1}쪽 남았어요`'),
 # the photographing guide behind "?"
 ('창가나 밝은 실내. 책 위로 그림자가 지지 않게 합니다.','창가나 밝은 실내에서 찍어 주세요. 책 위에 그림자가 없어야 잘 나와요.'),('창가나 밝은 실내. 표지에 그림자가 지지 않게 합니다.','창가나 밝은 실내에서 찍어 주세요. 표지에 그림자가 없어야 잘 나와요.'),
 ('조명이 비치면 글자가 날아갑니다. 기기를 책과 나란히 둡니다.','조명이 비치면 글자가 안 보여요. 폰을 책과 나란히 들어 주세요.'),('코팅 표지는 조명이 비치기 쉽습니다. 비치면 각도를 바꿉니다.','코팅된 표지는 조명이 잘 비쳐요. 비치면 각도를 바꿔 주세요.'),
 ('기기를 표지와 평행하게 들고 틀 안에 채웁니다.','폰을 표지와 나란히 들고 틀 안을 채워 주세요.'),('여러 권이 붙어 있어도 됩니다. 찍을 책만 틀 한가운데에 둡니다.','여러 권이 붙어 있어도 괜찮아요. 찍을 책만 틀 한가운데에 맞춰 주세요.'),
 ('네 점을 표지 모서리에 맞추면 배경은 잘려 나갑니다.','네 점을 표지 모서리에 맞추면 배경은 잘려 나가요.'),('자동으로 잡힌 네 점을 책 모서리에 맞추면 반듯하게 들어갑니다.','자동으로 잡힌 네 점을 책 모서리에 맞추면 반듯하게 들어가요.'),
 ('${CAM_NAME[face]} 찍기 · ${step}','${CAM_NAME[face]} 찍기 ${step}'),('책등 찍기 · 1/3','책등 찍기 1/3'),
 # lists, settings, dialogs
 ('찾는 기록이 없습니다','찾는 기록이 없어요'),('아직 기록이 없습니다. 책을 꽂거나 독후감을 쓰면 여기에 모입니다.','아직 기록이 없어요. 책을 꽂거나 독후감을 쓰면 여기에 모여요.'),
 ('언어를 바꿨습니다. 다음 실행부터 적용됩니다','언어를 바꿨어요. 앱을 다시 열면 적용돼요'),
 ('<b>모든 기록은 이 기기에만 저장됩니다</b><span>앱을 삭제하면 책, 사진, 일기가 함께 삭제됩니다. 일기장은 보내기로 따로 보관할 수 있습니다.</span>','<b>모든 기록은 이 기기에만 저장돼요</b><span>앱을 지우면 책, 사진, 일기도 함께 지워져요. 일기장은 보내기로 따로 보관할 수 있어요.</span>'),
 ("'Readwood · 시험판 '+SAI_VER","'책일기 '+SAI_SHOWN"),
  # v124: a saved design's 3D picture that fails no longer leaves a promise nobody holds
  ('.then(u=>{if(u)el.style.backgroundImage=`url("${u}")`})}\nconst isDraft','.then(u=>{if(u)el.style.backgroundImage=`url("${u}")`}).catch(e=>{window.RWERR&&RWERR("thumb2",e)})}\nconst isDraft'),('<h2>이용약관 · 개인정보 처리방침</h2>','<h2>이용약관과 개인정보 처리방침</h2>'),
 # the language list opens on the language in use, not on the phone's
 ("guess=(navigator.language||'ko').toLowerCase()","guess=((()=>{try{return localStorage.getItem('sai-lang')}catch(e){}})()||navigator.language||'ko').toLowerCase()"),
 # the English consent did not say what the Korean one says about barcodes
 ('Book photos, reading notes and diaries are never uploaded. ','Book photos, reading notes and diaries are never uploaded. When you scan a barcode, only its number is sent to the YES24 bookstore to look the book up. '),
]: rep(a,b)

rep("""row.innerHTML='<button data-r="-90" aria-label="왼쪽으로 돌리기">↺</button><button data-r="180" aria-label="위아래 뒤집기">⟲ 뒤집기</button><button data-r="90" aria-label="오른쪽으로 돌리기">↻</button>'""","""row.innerHTML=`<button data-r="-90" aria-label="왼쪽으로 돌리기">${PH['arrow-counter-clockwise']}</button><button data-r="180" aria-label="위아래 뒤집기">뒤집기</button><button data-r="90" aria-label="오른쪽으로 돌리기">${PH['arrow-clockwise']}</button>`""",1)

# v161: the letters of a diary (src/v112.js). On one of GitHub's machines the app was refused the handwriting and the pixel font at every one of 13 starts
# (its pages stood in Maru Buri and in the letters of the system), on the other machines never: the two that were more than 500 KB in one piece. They come in
# pieces under 300 KB now, each for its part of the letters, and a serif for Korean comes with them.
import base64
def face(fam,f,rng=''):return "@font-face{font-family:'"+fam+"';src:url(data:font/woff2;base64,"+base64.b64encode(open(src+f,'rb').read()).decode()+") format('woff2');font-display:block"+(';unicode-range:'+rng if rng else '')+"}"
def swapface(fam,new):
    global s
    a="@font-face{font-family:'"+fam+"';";assert s.count(a)==1,fam
    i=s.index(a);s=s[:i]+new+s[s.index('}',i)+1:]
swapface('Galmuri11',face('Galmuri11','BookPixel-1.woff2','U+0-33FF,U+A000-ABFF,U+D7A4-F8FF,U+FB00-FFFF')+face('Galmuri11','BookPixel-2.woff2','U+3400-9FFF,U+F900-FAFF')+face('Galmuri11','BookPixel-3.woff2','U+AC00-D7A3'))
swapface('NanumHandGrandpa',face('NanumHandGrandpa','BookHand-1.woff2','U+0-C177,U+D7A4-FFFF')+face('NanumHandGrandpa','BookHand-2.woff2','U+C178-D7A3')+face('BookMyeongjo','BookMyeongjo.woff2'))
rep("await document.fonts.load(`20px ${fam}`,'가A')","await document.fonts.load(`20px ${fam}`,'가힣A漢')",1)
rep('const DFONT=','let DFONT=',1)
rep('나눔손글씨 — SIL','나눔손글씨 · 나눔명조 — SIL',1)
# v107: the cover of a barcode book is loaded from YES24 when shown — the privacy words say so
rep('바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 옵니다.','바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 오고, 그 책의 표지는 볼 때마다 예스24에서 불러옵니다.',1)
rep('바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 받아 온 정보와 찍은 표지는 이 기기에만 저장돼요.','바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 표지는 볼 때마다 예스24에서 불러오고, 받아 온 정보와 직접 찍은 표지만 이 기기에 저장돼요.',1)
rep('When you scan a barcode, only its number is sent to the YES24 bookstore to look the book up.','When you scan a barcode, only its number is sent to the YES24 bookstore to look the book up; its cover is then loaded from YES24 whenever it is shown.',2)
# v146: books from abroad are looked up at openBD (Japan) and Open Library (elsewhere); the privacy words say where a barcode number goes
rep('바코드로 책을 찾을 때는 바코드 번호만 예스24에 보내 책 정보를 받아 오고, 그 책의 표지는 볼 때마다 예스24에서 불러옵니다.','바코드로 책을 찾을 때는 바코드 번호만 책 정보를 주는 곳(예스24, 일본 책은 openBD, 그 밖의 해외 책은 Open Library)에 보내 책 정보를 받아 오고, 그 책의 표지는 볼 때마다 그곳에서 불러옵니다.',1)
rep('바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 표지는 볼 때마다 예스24에서 불러오고,','바코드 번호(ISBN)만 예스24에 보내 제목·지은이·크기를 받아 와요. 일본 책은 openBD, 그 밖의 해외 책은 Open Library에도 물어봐요. 표지는 볼 때마다 그곳에서 불러오고,',1)
rep('When you scan a barcode, only its number is sent to the YES24 bookstore to look the book up; its cover is then loaded from YES24 whenever it is shown.','When you scan a barcode, only its number is sent out to look the book up: to the YES24 bookstore for Korean books, to openBD for Japanese ones and to Open Library for the rest. The cover is then loaded from there whenever it is shown.',2)
rep('<li>책 정보 — 예스24</li>','<li>책 정보 — 예스24, openBD, Open Library</li>',1)
# v141: the app is called 책일기 (사용자: "약간 책읽기 느낌으로 책일기는 어때?"). There is no name for the other languages yet, so
# their sentences say "this app". Left alone on purpose: the word inside the diary lock ('readwood-diary/', v70.js) — diaries
# already sent to someone would no longer open —, the keys things are saved under, and the app's id (app.readwood.ios).
rep('<title>Readwood · 리드우드</title>','<title>책일기</title>',1)
rep('name="apple-mobile-web-app-title" content="리드우드"','name="apple-mobile-web-app-title" content="책일기"',1)
rep(".cover-lining:after{content:'Readwood';font-size:17px;letter-spacing:4px}",".cover-lining:after{content:'책일기';font-size:19px;letter-spacing:7px;text-indent:7px}",1)
rep('<li>리드우드(Readwood)는 개인이 소장한','<li>책일기는 개인이 소장한',1)
rep("title:'Readwood 테스트 기록'","title:'책일기 테스트 기록'",2)
rep('<small>Readwood</small>','<small>책일기</small>',2)
rep('>READWOOD COLLECTION<','>SAMPLE COLLECTION<',1)
rep("const APP_NAME={ko:'리드우드',en:'Readwood'};","const APP_NAME={ko:'책일기',en:'책일기'};",1)
rep(".replace(/^사이는/,'리드우드는').replace(/^サイは/,'Readwoodは').replace(/^Sai /,'Readwood ')",".replace(/^사이는/,'책일기는').replace(/^サイは/,'これは').replace(/^Sai 只/,'这个应用只').replace(/^Sai guarda /,'Esta app guarda ').replace(/^Sai /,'This app ')",1)
rep("try{document.title='Readwood'}catch(e){}","try{document.title='책일기'}catch(e){}",1)
# v142: the shot (src/v93.js … v95.js). The camera is handed on between the faces of one book; the flat face is made without OpenCV,
# which is therefore no longer fetched when a camera opens.
rep("try{CAM.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:4032},height:{ideal:3024}},audio:false})}","try{CAM.stream=(window.RWPARK&&RWPARK.take())||await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:4032},height:{ideal:3024}},audio:false})}",1)
rep("function camClose(val){cancelAnimationFrame(CAM.raf);CAM.stream?.getTracks().forEach(t=>t.stop());","function camClose(val){cancelAnimationFrame(CAM.raf);if(!(window.RWPARK&&RWPARK.keep(CAM.stream)))CAM.stream?.getTracks().forEach(t=>t.stop());",1)
rep("CV.quad=null;CV.hist=[];CV.miss=0;loadCV();return _open(mode,o)","CV.quad=null;CV.hist=[];CV.miss=0;return _open(mode,o)",1)
rep("camDetectLines=camDetectV44;await loadCV();const q=await quadFix(c,mode)","camDetectLines=camDetectV44;const q=await quadFix(c,mode)",1)
rep("  if(CV.m){try{return warpQuad(CV.m,full,q,maxSide)}catch(e){console.warn('warp',e)}}","  if(CV.m||window.RWFIND){try{return warpQuad(CV.m,full,q,maxSide)}catch(e){console.warn('warp',e)}}",1)
rep("function warpQuad(cv,full,q,maxSide){\n","function warpQuad(cv,full,q,maxSide){if(window.RWFIND){const z=RWFIND.flat(full,q,maxSide);if(z)return z}\n",1)
# v146: the page says when the shelf stands, so that a diary that opened the app (src/v97.js) lands on it
rep("placeDom();savePlaces()}fitTitles();firstDesign();","placeDom();savePlaces()}fitTitles();window.RWREADY=true;firstDesign();",1)
# v147: the pages are turned by src/v98.js (the base page's own way is left for a phone asked for less motion)
rep("st.addEventListener('pointerdown',e=>{if(DV.turning||sw)return;","st.addEventListener('pointerdown',e=>{if(DV.turning||sw||(window.RWAP&&RWAP.on&&!RWAP.calm()))return;",1)
# v148: the app in other languages (src/v99.js, src/i18n/words.txt). What the app names by itself is named in the reader's
# language; the date on a page follows the language as soon as it is chosen; a phone in a language the list does not have
# starts at English, not at Korean; the list holds the languages the whole app speaks.
rep("const DY_LANG=(()=>","let DY_LANG=(()=>",1)
rep("DM.title=b?b.title:`일기장 ${n}`;","DM.title=b?b.title:RWNEW(`일기장 ${n}`);",1)
rep("title:ok.title||'새로 꽂은 책 '+n,","title:ok.title||RWNEW('새로 꽂은 책 '+n),",1)
rep("title:info.title||'새로 꽂은 책',","title:info.title||RWNEW('새로 꽂은 책'),",1)
rep("||OB_LANGS[0])[0];","||OB_LANGS.find(([c])=>c==='en'))[0];")
rep('本の写真・読書ノート・日記はサーバーに送られません。バックアップはなく、','本の写真・読書ノート・日記はサーバーに送られません。バーコードで本を探すときは、その番号だけを本の情報を提供するところ（日本の本はopenBD、韓国の本はYES24、そのほかはOpen Library）に送って本の情報を受け取り、表紙は表示するたびにそこから読み込みます。バックアップはなく、',1)
rep("t61Lang()==='ko'?`'${nm}' 책장으로 시작해요`:`Starting with ${nm}`","`'${nm}' 책장으로 시작해요`",1)
WT,LG=__import__('words').tags(src)   # (v161: every language, src/i18n)
s,k=re.subn(r"const OB_LANGS=\[\[.*?\]\];",lambda m:"const OB_LANGS="+__import__('json').dumps(LG,ensure_ascii=False)+";",s,count=1)
if k!=1:sys.exit('languages')
# v149: the shelf comes empty (the samples are for the tests: 'rw-samples'), and the case ends where its last row ends (src/v101.js)
rep("if(DEMO)for(const b of books)b.gone=true;","let SAMPLES=false;try{SAMPLES=localStorage.getItem('rw-samples')==='1'}catch(e){}if(DEMO||!SAMPLES)for(const b of books)b.gone=true;",1)
rep("Math.max(Math.ceil(open/lib.nb)+(open%lib.nb===0?1:0),Math.floor(maxBay/lib.nb)+1)","Math.max(Math.ceil(open/lib.nb),Math.floor(maxBay/lib.nb)+1)",1)
rep("firstDesign();try{if(!localStorage.getItem('sai-hint-v4')){","firstDesign();try{if(liveBooks().length&&$('ob').hidden&&!localStorage.getItem('sai-hint-v4')){",1)
# a picture can have arrived and still not be ready to be painted with (WebKit then says "The object is in an invalid state" and the little
# bookcase came only at the second or third try; seen on the iPhone simulator): it is unpacked first
rep("const [fi,bi]=await Promise.all([loadImg(fr),loadImg(bk)]);","const [fi,bi]=await Promise.all([fr,bk].map(u=>loadImg(u).then(async i=>{try{i&&i.decode&&await i.decode()}catch(e){}return i})));",1)
# v154 (src/v103.js): nothing heavy under the finger. What a board of the case is painted from is written once, so that boards for the other
# numbers of columns can be painted beforehand and are then found again
rep("const plank=(seed,tint,h)=>woodGL({w:W,h,dpr,Zc,D,Pw,T,posts:[],tint,meshes:[{b:[-400,W+400,0,h,-D,0],kind:1,seed}]});","const plank=(seed,tint,h)=>woodGL(plankSpec(lib,seed,tint,h,dpr));",1)
rep("  const url=woodGL({w:W,h:H,dpr,Zc,D,Pw,T,posts,rowY:i*H,bayW:W/lib.nb,meshes:[{b:[-400,W+400,-400,H+400,-D-8,-D],kind:2,seed:0},{b:[-400,W+400,-T,0,-D,-1],kind:1,seed:i},{b:[-400,W+400,H-T,H,-D,-1],kind:1,seed:i+1},...posts.map((x,k)=>({b:[x-Pw/2,x+Pw/2,-400,H+400,-D-1,0],kind:0,seed:k}))]});","  const url=woodGL(rowSpec(lib,i,dpr));",1)
rep("const rowTiles=new Map();","function plankSpec(L,seed,tint,h,dpr){const {W,Pw,T,D,Zc}=L;return {w:W,h,dpr,Zc,D,Pw,T,posts:[],tint,meshes:[{b:[-400,W+400,0,h,-D,0],kind:1,seed}]}}\nfunction rowSpec(L,i,dpr){const {W,H,Pw,T,D,Zc,posts,nb}=L;return {w:W,h:H,dpr,Zc,D,Pw,T,posts,rowY:i*H,bayW:W/nb,meshes:[{b:[-400,W+400,-400,H+400,-D-8,-D],kind:2,seed:0},{b:[-400,W+400,-T,0,-D,-1],kind:1,seed:i},{b:[-400,W+400,H-T,H,-D,-1],kind:1,seed:i+1},...posts.map((x,k)=>({b:[x-Pw/2,x+Pw/2,-400,H+400,-D-1,0],kind:0,seed:k}))]}}\nconst rowTiles=new Map();",1)
# swatches from small pictures
rep('sw.style.backgroundImage=`url("${WOOD_TEX[st.pat||\'oak\']}")`;','sw.style.backgroundImage=`url("${(window.WOOD_THUMB||WOOD_TEX)[st.pat||\'oak\']}")`;',1)
# the first touch wakes the sound a moment later (iOS still counts it as the touch's doing: up to a second)
rep("for(const ev of ['touchend','pointerup','keydown'])document.addEventListener(ev,audioWake,{passive:true,capture:true});","for(const ev of ['touchend','pointerup','keydown'])document.addEventListener(ev,()=>{if(!audioCtx||audioCtx.state!=='running')setTimeout(audioWake,380)},{passive:true,capture:true});",1)
rep("armed=true;if(bgmPref())bgmStart()}","armed=true;if(bgmPref())setTimeout(bgmStart,620)}",1)
# a book is taken out by src/v98.js; the copy that used to fly in its stead is made only where that does not run
rep("const rect=btn.getBoundingClientRect(),fly=btn.cloneNode(true);fly.classList.remove('selected');fly.classList.add('flying');fly.style.left=rect.left+'px';fly.style.top=rect.top+'px';fly.style.width=rect.width+'px';fly.style.height=rect.height+'px';document.body.append(fly);","const ap=!!(window.RWAP&&RWAP.on&&!RWAP.calm()),rect=ap?null:btn.getBoundingClientRect(),fly=ap?null:btn.cloneNode(true);if(fly){fly.classList.remove('selected');fly.classList.add('flying');fly.style.left=rect.left+'px';fly.style.top=rect.top+'px';fly.style.width=rect.width+'px';fly.style.height=rect.height+'px';document.body.append(fly)}",1)
rep("object.style.opacity=0;requestAnimationFrame(()=>{fly.style.transform=","object.style.opacity=0;if(ap)setTimeout(()=>{if(current===b)$('close').focus({preventScroll:true})},950);else requestAnimationFrame(()=>{fly.style.transform=",1)
rep("sort((x,y)=>y.at.localeCompare(x.at))","sort((x,y)=>x.at<y.at?1:x.at>y.at?-1:0)",1)
# a picture written out in full inside a style (up to 400 KB of letters) is read anew each time an element is styled, above all through a
# variable (--paper, --board, --frame …): in a style it gets a short address instead
i=s.index('function imageHtml(src){');s=s[:i]+"""function RWU(s,quiet){if(typeof s!=='string'||s.length<1500||s.slice(0,11)!=='data:image/')return s;const M=RWU.m||(RWU.m=new Map());let o=M.get(s);if(o){M.delete(s);M.set(s,o);return o.u}
  try{const i=s.indexOf(','),h=s.slice(5,i);if(!h.endsWith(';base64'))return s;const b=atob(s.slice(i+1)),n=b.length,a=new Uint8Array(n);for(let k=0;k<n;k++)a[k]=b.charCodeAt(k);const u=URL.createObjectURL(new Blob([a],{type:h.slice(0,-7)}));let im=null;if(!quiet){im=new Image();im.src=u;im.decode&&im.decode().catch(()=>{})}o={u,im}}catch(e){return s}
  M.set(s,o);if(M.size>160&&RWU.full)RWU.full(M);return o.u}
"""+s[i:]
s,k=re.subn(r'url\((\\?"?)\$\{([^{}]+)\}(\\?"?)\)',lambda m:m.group(0) if 'RWU(' in m.group(2) else 'url('+m.group(1)+'${RWU('+m.group(2)+')}'+m.group(3)+')',s)
if k<30:sys.exit('short addresses: %d'%k)
rep("urls.filter(Boolean).map(u=>{const im=new Image();im.src=u;return (im.decode","urls.filter(Boolean).map(u=>{const im=new Image();im.src=RWU(u);return (im.decode",1)
# the open book's own pictures: a photograph as a long address was read letter by letter for each face, and again for the copy that flies
rep("if(src)surface.append(imageHtml(src));else{","if(src)surface.append(imageHtml(RWU(src,1)));else{",1)
rep("if(b.spine)$('left').append(imageHtml(b.spine));else{","if(b.spine)$('left').append(imageHtml(RWU(b.spine,1)));else{",1)
# the three small faces under an opened book were put together three times over, each with its full photograph
rep("const f=t.dataset.f,src=b[f],th=t.querySelector('.rw-thumb'),st=t.querySelector('.rw-st');","const f=t.dataset.f,src=b[f],th=t.querySelector('.rw-thumb'),st=t.querySelector('.rw-st'),sig=b.id+':'+(src?String(src).length+String(src).slice(-20):b.color);if(t.dataset.sig===sig){if(!src)missing.push({front:'앞표지',back:'뒤표지',spine:'책등'}[f]);continue}t.dataset.sig=sig;",1)
rep("""`<img alt="" src="${src}">`;th.dataset.f=f;""","""`<img alt="" src="${f!=='spine'&&window.RWSMALL&&RWSMALL.get(b,f)||src}">`;th.dataset.f=f;""",1)
# a diary comes with its own cover, not with the brown one that stands in until the picture is there
rep("DV.cover=(window.RWDV&&await RWDV.cover(b))||(J&&!b.front?await composeFace('front',{...f,title:true},b.title):b.front);","DV.cover=(window.RWDV&&await RWDV.cover(b))||(J&&!b.front?await composeFace('front',{...f,title:true},b.title):b.front);if(window.RWWOOD)await RWWOOD.near([DV.cover,DV.board],200);",1)
rep(".dy-closed{position:absolute;inset:0;background:#6d3b2a center/cover no-repeat;",".dy-closed{position:absolute;inset:0;background:var(--spc,#6d3b2a) center/cover no-repeat;",1)
# v155: dates written the same way are compared as they are; asking for the language's own order costs 30 ms the first time
rep(".sort((x,y)=>x.at.localeCompare(y.at)||x.id.localeCompare(y.id))",".sort((x,y)=>x.at<y.at?-1:x.at>y.at?1:x.id<y.id?-1:x.id>y.id?1:0)",1)
rep(".sort((x,y)=>(y.last?.at||'').localeCompare(x.last?.at||''))",".sort((x,y)=>{const a=y.last?.at||'',b=x.last?.at||'';return a<b?-1:a>b?1:0})",2)
# v156: a cloth that cannot be read leaves the plain colour (it left black, and a cover once painted is kept now)
rep("tg.fillStyle=tg.createPattern(await matTile(mat),'repeat');tg.fillRect(0,0,w,h);","const cloth=tg.createPattern(await matTile(mat),'repeat');if(!cloth)return;tg.fillStyle=cloth;tg.fillRect(0,0,w,h);",1)
# v156 (src/v104.js): the model that looks for the book is made ready and works in a thread of its own
rep("ort.env.wasm.wasmPaths=U.wasm;ort.env.wasm.numThreads=1;","RWORT.set(U);",5)
rep("await ort.InferenceSession.create(","await RWORT.make(",6)
# v157 (src/v105.js): things are turned by one rule, all the way round, at the finger's own speed
rep("drag={x:e.clientX,y:e.clientY,rx,ry,moved:false,onBook:object.contains(e.target)};","{const k=(parseFloat(getComputedStyle(object).scale)||1)*zoom;drag={x:e.clientX,y:e.clientY,rx,ry,moved:false,onBook:object.contains(e.target),hold:RWSPIN.begin(e.clientX,e.clientY,rx,ry,object.offsetWidth*k,object.offsetHeight*k)}}",1)
rep("if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;if(drag.moved){ry=drag.ry+dx*.55;rx=drag.rx-dy*.55;transform()}","if(!drag)return;const q=drag.hold.to(e.clientX,e.clientY);if(q){drag.moved=true;[rx,ry]=q;transform()}",1)
rep("[rx,ry]=views[btn.dataset.view];transform(true)","const to=views[btn.dataset.view];window.RWAP&&RWAP.halt3&&RWAP.halt3();rx=RWSPIN.near(rx,to[0]);ry=RWSPIN.near(ry,to[1]);transform(true)",1)
rep("DM.rx=to[0];DM.ry=to[1];$('dmBox').style.transform","DM.rx=RWSPIN.near(DM.rx,to[0]);DM.ry=RWSPIN.near(DM.ry,to[1]);$('dmBox').style.transform",1)
rep("""{let drag=null;const st=$('dmStage');st.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,rx:DM.rx,ry:DM.ry};st.setPointerCapture(e.pointerId)});
  st.addEventListener('pointermove',e=>{if(!drag)return;DM.ry=drag.ry+(e.clientX-drag.x)*.5;DM.rx=Math.max(-40,Math.min(30,drag.rx-(e.clientY-drag.y)*.3));$('dmBox').style.transform=`rotateX(${DM.rx}deg) rotateY(${DM.ry}deg)`});
  st.addEventListener('pointerup',()=>drag=null);st.addEventListener('pointercancel',()=>drag=null)}""","",1)
rep("caseModel.drag={x:e.clientX,y:e.clientY,yaw:caseModel.yaw,pitch:caseModel.pitch};caseModel.auto=false;","{const m=caseModel,k=innerHeight<740?.7:.86;m.go&&m.go.stop();m.drag=RWSPIN.begin(e.clientX,e.clientY,m.pitch,m.yaw,CASE.W*k,CASE.H*k);m.auto=false}",1)
rep("caseModel.yaw=Math.max(-80,Math.min(80,d.yaw+(e.clientX-d.x)*.5));caseModel.pitch=Math.max(-35,Math.min(20,d.pitch-(e.clientY-d.y)*.3))});","const q=d.to(e.clientX,e.clientY);if(q)[caseModel.pitch,caseModel.yaw]=q});",1)
rep("if(!caseModel.drag)return;caseModel.drag=null;clearTimeout(caseModel.resume);caseModel.resume=setTimeout(()=>{caseModel.auto=true;caseModel.t0=performance.now()-1000*Math.asin(Math.max(-1,Math.min(1,(caseModel.yaw+26)/15)))/.55},2600)};","const m=caseModel,d=m.drag;if(!d)return;m.drag=null;m.go=RWSPIN.run(m.pitch,m.yaw,d.off(),(x,y)=>{if(m.drag)return false;m.pitch=x;m.yaw=y})};   // (it stays the way it was turned; it used to swing back by itself after 2.6 s)",1)
rep("if(!caseModel.raf)caseModel.raf=requestAnimationFrame(spinCaseModel)}}","if(!caseModel.raf){caseModel.auto=true;caseModel.t0=performance.now();caseModel.raf=requestAnimationFrame(spinCaseModel)}}}",1)
# v157: the bare papers of a diary (the inside of the back cover, the back of a leaf) are of its own paper. 사용자: "이거 색상도 바뀌도록 좌우 맞춰서"
for k,n in (('endpaper',2),('backpg',1)):
    rep("'<div class=\"dy-pg dy-%s\"></div>'"%k,"('<div class=\"dy-pg dy-%s'+dyPgClass()+'\"></div>')"%k,n)
    rep('<div class="dy-pg dy-%s"></div>'%k,'<div class="dy-pg dy-%s${dyPgClass()}"></div>'%k,1)
# v157: the grain of the paper is a shadow that lies on any colour (src/paper.py). It was a grey picture to be multiplied with it, which not every iOS did
s,n=re.subn(r'"paperN": "data:image/jpeg;base64,[A-Za-z0-9+/=]+"',lambda m:'"paperN": "'+open(src+'v105_paper.txt').read()+'"',s)
if n!=1: sys.exit('paper')
rep("background-image:var(--paperN)!important;background-blend-mode:multiply;","background-image:var(--paperN)!important;",1)
rep("background:var(--pc) var(--paperN);background-blend-mode:multiply;","background:var(--pc) var(--paperN);",1)
# v160: a question with a line to fill in goes up with the keyboard by itself (src/v107.js): the phone need not push the page
rep("(input!==null?inp:$('askYes')).focus();","(input!==null?inp:$('askYes')).focus({preventScroll:true});",1)
# v158: a finger does not hover; what it touched last kept the look of a mouse lying on it
rep(".controls button:hover,.actions button:hover{background:#ffffff18}","@media(hover:hover){.controls button:hover,.actions button:hover{background:#ffffff18}}",1)
rep(".open-btn:hover{background:#d2ddc6}","@media(hover:hover){.open-btn:hover{background:#d2ddc6}}",1)
# ===== v161: a diary with a first and a last day (src/v108.js) =====
# a page for every day of it, written on or not
rep("const pages=[{kind:'frontcover'},{kind:'title'}];for(const e of ents)pages.push(...layoutEntry(e));","const pages=[{kind:'frontcover'},{kind:'title'}];if(b.diary.term&&!b.diary.journal)pages.push(...RWDATED.pages(b,ents));else for(const e of ents)pages.push(...layoutEntry(e));",1)
# a sheet can turn straight to a page further on (DV.leap)
rep("if(DV.turning)return null;typeFinish();const to=DV.vi+dir;","if(DV.turning)return null;typeFinish();const to=DV.leap??DV.vi+dir;",1)
# it opens where today is
rep("const book=$('dvBook'),g=viewGeom(DV.views[1]);DV.vi=1;dvRender(1);typePages(false);","const book=$('dvBook'),v0=RWDATED.first(b),g=viewGeom(DV.views[v0]);DV.vi=v0;dvRender(v0);typePages(false);",1)
# an entry keeps its day as a word; a dated diary is not counted in pages; its page is there already, so nothing has to be turned to
rep("e.at=new Date($('deDate').value+'T12:00:00').toISOString();","e.at=new Date($('deDate').value+'T12:00:00').toISOString();e.day=$('deDate').value;",1)
rep("if(DE.isNew&&to>DV.vi+0&&!reducedMotionOK()){","if(b.diary.term)RWDATED.jump(to)||dvShow(DV.vi);else if(DE.isNew&&to>DV.vi+0&&!reducedMotionOK()){",1)
rep("if(!e&&usedPages(DV.b)>=DY.MAXP){","if(!e&&!DV.b.diary.term&&usedPages(DV.b)>=DY.MAXP){",1)
rep("const left=DY.MAXP-usedPages(DV.b,DE.e);","const left=DV.b.diary.term?9999:DY.MAXP-usedPages(DV.b,DE.e);",1)
rep("diary:{faces:DM.faces,entries:[],received:null,style:{...DM.style}}};","diary:{faces:DM.faces,entries:[],received:null,style:{...DM.style},...(DM.term?{term:{...DM.term}}:{})}};",1)
rep("$('ob').hidden=true;$('ob').innerHTML='';showToast('언어를 바꿨어요. 앱을 다시 열면 적용돼요',2000)}","$('ob').hidden=true;$('ob').innerHTML=''}",1)   # (src/v110.js)
# ===== v166: pictures and words, one page or two (src/v81.js, src/v115.js) =====
# '한 장' turns like a page of the book as well: the pages that slid by are gone, and which way it is shown is asked in one place
rep("DV.mode=localStorage.getItem('sai-diary-mode')||'auto';","DV.mode=window.RWLEAF?RWLEAF.mode():'one';",1)
rep("  if(DV.mode==='one')return dvPrepareFlat(dir,to);\n","",1)
rep("$('diaryView').classList.toggle('dy-flat',DV.mode==='one');","",1)
rep("$('dvMode').textContent={auto:'자동',two:'두 장',one:'한 장'}[DV.mode];","window.RWLEAF&&RWLEAF.mark();",1)
rep("  if(DV.mode==='one'||a===b)return _prep.apply(this,arguments);       // pages sliding, or an ordinary page turn\n","  if(a===b)return _prep.apply(this,arguments);       // an ordinary page turn\n",1)
rep("if(DV.mode!=='one'&&v&&isClosedView(v)){const f=isFrontView(v)","if(v&&isClosedView(v)){const f=isFrontView(v)",1)
rep("  try{if(DV.mode==='one'||DV.views.length<3)return false;typeFinish();","  try{if(DV.views.length<3)return false;typeFinish();",1)
rep("  if(DV.mode==='one'||DV.views.length<3)return false;typeFinish();T=null;","  if(DV.views.length<3)return false;typeFinish();T=null;",1)
rep("if(calm()||Math.abs(vi-DV.vi)===1||DV.mode==='one'){","if(calm()||Math.abs(vi-DV.vi)===1){",1)
# (the smallest letters were 12 of the page's 300: with one page on the screen 13 points. The words go on to the next page a little sooner)
rep("ui-serif,serif\",max:22,min:12,lh:1.72}","ui-serif,serif\",max:22,min:14,lh:1.72}",1)
rep("max:28,min:15,lh:1.5}","max:28,min:17,lh:1.5}",1)
rep("'Songti SC',serif\",max:22,min:12,lh:1.72}","'Songti SC',serif\",max:22,min:14,lh:1.72}",1)
# a tap on a page in a diary of several (src/v116.js), also where a phone is asked for less motion
rep("      const pg=e.target.closest('[data-entry]');if(pg&&!DV.b.diary.received){openEditor","      if(window.RWWE&&RWWE.tap(e.target))return;const pg=e.target.closest('[data-entry]');if(pg&&!DV.b.diary.received&&!(window.RWWE&&RWWE.shared(DV.b))){openEditor",1)
# lines on the paper only where they are asked for
rep("const dyPgClass=()=>(pixelOn(LS)?' dy-pixel':'')","const dyPgClass=()=>(LS.line&&!isMonitor(LS)?' dy-ruled':'')+(pixelOn(LS)?' dy-pixel':'')",1)
rep("pg.className='de-page'+(pixelOn(st)?' dy-pixel':'')","pg.className='de-page'+(st.line&&!isMonitor(st)?' dy-ruled':'')+(pixelOn(st)?' dy-pixel':'')",1)
# what can be bought has its own place in 설정 (src/v109.js)
rep("""    <div class="set-pass"><div><b>평생 이용권</b><span>광고 없이 모든 칸 · 디자인 · 일기장</span></div><button id="setPass">${unlock.pass?'이용 중':'6,900원'}</button></div>\n""","",1)
rep("""      <button class="set-row set-act" id="setRestore"><span>구매 복원</span><span class="set-val">›</span></button>\n    </div>""","    </div>",1)
rep("""    <div class="set-group">\n      <button class="set-row set-act" id="setImport">""","""    <div class="set-group">\n      <button class="set-row set-act" id="setPlan"><span>일기장 이용권</span><span class="set-val">›</span></button>\n      <button class="set-row set-act" id="setRestore"><span>구매 복원</span><span class="set-val">›</span></button>\n    </div>\n    <div class="set-group">\n      <button class="set-row set-act" id="setCloud"><span>iCloud 백업</span><span class="set-val">›</span></button>\n      <button class="set-row set-act" id="setImport">""",1)
rep("""    $('setRestore').onclick=()=>showToast('구매 복원은 App Store 연결 후 동작합니다',1800);\n    $('setPass').onclick=()=>{if(unlock.pass){showToast('이미 이용 중입니다',1400);return}close();askUnlock('bay')}};""","    };",1)
rep("showToast(`${CAM_NAME[face]}을(를) 넣었어요`,1400)","showToast('저장했습니다',1400)",1)
rep("showToast(`${CAM_NAME[r.mode]}을(를) 넣었어요`,1400)","showToast('저장했습니다',1400)",1)
rep("'내보내지 못했어요: '","'저장하지 못했습니다: '",1)
# ===== v162: a book goes in where it is held (src/v113.js) =====
# the finger's way is measured in the size the shelf is seen in: made larger with two fingers, it was measured as if it were its own size
rep("xc=(d.x-d.offX-bay.getBoundingClientRect().left)/lib.s;","xc=(d.x-d.offX-bay.getBoundingClientRect().left)/(lib.s*ZM.z);",1)
rep("const xc=(d.x-d.offX-r.left)/lib.s,w=worldFor(bi),plan=planOrdered(w,d.id,xc,gapAt(w,xc,null).k);\n  if(plan){applyPlan(d,w,plan,-d.ang,Math.max(-5,Math.min(5,v.x/lib.s/PX*.5)),true);return true}\n  return setDown(d,bi,xc,-d.ang,Math.max(-5,Math.min(5,v.x/lib.s/PX*.5)),true);","const xc=(d.x-d.offX-r.left)/(lib.s*ZM.z),w=worldFor(bi),plan=planOrdered(w,d.id,xc,gapAt(w,xc,null).k);\n  if(plan){applyPlan(d,w,plan,0,0,false);return true}\n  return setDown(d,bi,xc,0,0,false);",1)
# the place is the one under the hand, not the middle of what room there was; how far the books beside it have to go counts for less than that
rep("xc=gR-gL>wd+2?Math.max(gL+wd/2+.5,Math.min(gR-wd/2-.5,xc)):(gL+gR)/2}","xc=RWPUT(xc,gL,gR,wd,W,fL,fR)}",1)
rep("const cost=l+r+Math.abs(a)*57.3*.9+dx*.35;","const cost=(l+r)*(fixed?.3:1)+Math.abs(a)*57.3*.9+dx*(fixed?1:.35);",1)
rep("let l=Math.min(roomL,need/2),r=need-l;if(r>roomR){r=roomR;l=need-r}","let l=fixed?gL-xc+wd/2+.25:Math.min(roomL,need/2);if(fixed&&l>roomL)l=roomL;let r=need-l;if(r>roomR){r=roomR;l=need-r}",1)
# a book that leans far over is pushed up rather than the place given up
rep("if(best)return {slot:best.slot,shift:best.shift,open:null};","if(best)return {slot:best.slot,shift:best.shift,open:null,aim:xc};",1)
rep("return {slot:{x:(gL-l+gR+r)/2,y:ht/2+.6,a:0},open:{gL,gR,l,r,ht},lifted};","return {slot:{x:(gL-l+gR+r)/2,y:ht/2+.6,a:0},open:{gL,gR,l,r,ht},lifted,aim:xc};",1)
rep("plan.stage=1;if(gap==null||ok(plan.final))return plan;\n  const p2=planDrop(w,id,xc,gap,true);if(!p2)return plan;p2.final=simulateDrop(w,id,p2);p2.stage=2;if(ok(p2.final))return p2;","plan.stage=1;if(gap==null)return plan;const off=q=>Math.abs(q.final.get(id).x-plan.aim),fine=ok(plan.final);if(fine&&off(plan)<10)return plan;\n  const p2=planDrop(w,id,xc,gap,true);if(!p2)return plan;p2.final=simulateDrop(w,id,p2);p2.stage=2;if(ok(p2.final)&&(!fine||off(p2)+3<off(plan)))return p2;if(fine)return plan;",1)
# the books beside it make way from where they stand (the first time they were simply there), and follow the hand
rep("const cur=w.disp.get(id)||to;const n=","const cur=w.disp.get(id)||(w.bodies.has(id)?bodyPose(w.bodies.get(id)):to);const n=",1)
rep("d.pv.gap.k===gap.k&&(gap.edge==null||Math.abs(d.pv.xc-xc)<6)&&","d.pv.gap.k===gap.k&&(Math.abs(d.pv.xc-xc)<5||performance.now()-d.pv.t<Math.max(60,5*d.pv.ms)||Math.abs(handVelocity(d).x)>240)&&",1)
rep("  const plan=planOrdered(w,d.id,xc,gap.k);\n","  const t0=performance.now(),plan=planOrdered(w,d.id,xc,gap.k);\n",1)
rep("d.pv={bi,xc,plan,gap,t:performance.now()};","d.pv={bi,xc,plan,gap,t:performance.now(),ms:performance.now()-t0};",1)
# let go, it goes in as shown, from the hand (it used to be thrown on, and to be there at once)
rep("if(!cancel&&d.pv&&d.pv.bi===bi){const w=phys.worlds.get(bi),v=handVelocity(d);","if(!cancel&&d.pv&&d.pv.bi===bi&&Math.abs(d.pv.xc-(d.x-d.offX-bay.getBoundingClientRect().left)/(lib.s*ZM.z))<5){const w=phys.worlds.get(bi);",1)
rep("applyPlan(d,w,d.pv.plan,-d.ang,Math.max(-5,Math.min(5,v.x/lib.s/PX*.5)),true);d.pv=null;ok=true}","applyPlan(d,w,d.pv.plan,0,0,false);d.pv=null;ok=true}",1)
rep("  d.ghost?.remove();d.source.classList.remove('sorting-source');\n  wakePhysics();\n}","  if(!RWLAND(d)){d.ghost?.remove();d.source.classList.remove('sorting-source')}\n  wakePhysics();\n}",1)
# v162: a colour laid on the wood grain (월넛, 메이플, one's own) was cut into two tones, like a print: the bounds had been read off a tiny copy of the photograph.
# It runs from the one to the other through all the tones of the grain now, with the chosen colour as the main one
rep("look.lh=a?[a.lo,a.hi]:[.2,.6];","look.lh=!st.pat?[.16,.58]:a?[a.lo,a.hi]:[.2,.6];",1)
# v163: real bindings in the pictures of the little bookcase as well (src/v100.js)
rep("const [fi,bi]=await Promise.all([fr,bk].map(u=>loadImg(u)","await RWOLD.ready();const [fi,bi]=await Promise.all([fr,bk].map(u=>loadImg(u)",1)
rep("if(f.b.cls==='book'){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,0,f.lu*.4,f.lv)}","if(f.b.cls==='book'){if(f.sh===0&&f.b.im){g.imageSmoothingQuality='high';g.drawImage(f.b.im,0,0,f.lu,f.lv)}else if(f.sh<0){g.fillStyle=f.b.page;g.fillRect(0,0,f.lu,f.lv)}}",1)
rep("faces.push({o,u,v,","faces.push({p:RWOLD.order(b,f),o,u,v,",1)
rep("faces.sort((a,b)=>a.z-b.z);\n  for(const f of faces){\n    g.setTransform","faces.sort((a,b)=>a.p-b.p||a.z-b.z);\n  for(const f of faces){\n    g.setTransform",1)
# the first prototype's advert and pass sheet (never shown since v92) is gone: nothing in this app is opened by watching anything
i=s.find("const UNLOCK_TEXT={");j=s.find("document.body.append(d)})();",i);assert 0<i<j<i+4000;s=s[:i]+"const askUnlock=async()=>true;"+s[j+len("document.body.append(d)})();"):]
rep(",PASS_PRICE='6,900원';",";",1)
# the old sentences of the base page, said plainly (src/plain.py)
import plain
s,k=plain.swap(s,plain.lines(src))
# the button of a question says the same word as the question (삭제할까요? 삭제), and the menu it was asked from is closed
s=s.replace("을 삭제할까요?`,'지우기'","을 삭제할까요?`,'삭제'").replace("함께 삭제됩니다.`,'지우기'","함께 삭제됩니다.`,'삭제'").replace("모두 삭제됩니다.`,'지우기'","모두 삭제됩니다.`,'삭제'").replace("이 일기를 삭제할까요?','지우기'","이 일기를 삭제할까요?','삭제'");assert "'지우기')" not in s,s[s.find("'지우기')")-160:s.find("'지우기')")+20]
i=s.rfind('</style></head>');assert i>0;i+=len('</style>');s=s[:i]+WT+s[i:]
open(out,'w',encoding='utf-8').write(s);print('ok',len(s),'plain',k,'languages',len(LG))
