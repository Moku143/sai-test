
// ===== v146 — 받은 일기장은 바로 책장으로 =====
// 사용자: "에어드랍으로 지금 일기장을 보내봤는데 책장으로 바로 들어가는게 아니라 파일로 가는데?" The phone did not know whose file
// a .saidiary is, so it could only offer 파일. The app now says it is its own (Info.plist); iOS opens the app with the file, and the
// native side keeps a copy until it is on the shelf (SceneDelegate.swift, BookScan.mail). From here it goes the way of
// 받은 일기장 열기: importDiary decides whether this phone may open it. The shelf comes to the front first, so that the reader sees
// the diary land. Someone writing, drawing or photographing is not interrupted: the diary waits until that screen is closed.
(()=>{
const box=[],known=new Set();let on=false,told=false;
const nap=ms=>new Promise(r=>setTimeout(r,ms)),el=i=>document.getElementById(i),shown=e=>!!e&&!e.hidden&&getComputedStyle(e).display!=='none';
const ask=o=>{const C=window.Capacitor;return SAI_APP&&C&&C.nativePromise?C.nativePromise('BookScan','mail',o):Promise.reject(new Error('web'))};
const HOLD=['ob','diaryEdit','drawPad','diaryMaker','cam','shotOk','quadFix','bcCam','bcSheet','pagePick','sendSheet','ask','unlock'];
const held=()=>HOLD.some(i=>shown(el(i)))||[...document.querySelectorAll('.rw-qsheet,.first-wood')].some(shown)||(/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')&&document.activeElement.getClientRects().length>0);
function toShelf(){let moved=false;const shut=(is,f)=>{try{if(is){f();moved=true}}catch(e){console.warn('shut',e)}};
  shut(shown(el('diaryView')),()=>closeDiary());shut(el('modal')?.classList.contains('open'),()=>el('close').click());
  shut(shown(el('settings')),()=>el('settings').querySelector('.set-x').click());shut(shown(el('styleSheet')),()=>el('styleClose').click());
  shut(shown(el('addMenu')),()=>{el('addMenu').hidden=true});shut(shown(el('gridPop')),()=>{el('gridPop').hidden=true});
  shut(!el('navShelf').classList.contains('active'),()=>el('navShelf').click());return moved}
async function go(){if(on)return;on=true;
  try{while(!window.RWREADY)await nap(200);
    while(box.length){
      if(shown(el('dropCard'))){await nap(120);continue}      // v150: the card that shows it coming goes down first (src/v102.js)
      if(held()){if(!told&&!shown(el('ob'))){told=true;showToast('받은 일기장이 있어요. 이 화면을 닫으면 책장에 꽂아요',2800)}await nap(400);continue}
      told=false;const f=box.shift();if(toShelf())await nap(520);
      await ask({done:f.id}).catch(()=>{});await importDiary({name:f.id,text:async()=>f.text});if(box.length)await nap(2400)}
  }catch(e){console.error('mail',e)}finally{on=false}}
// called at the start, and by the native side when a file comes while the app is open
window.RWMAIL=async function(){let r=null;try{r=await ask({})}catch(e){return}      // the web page, or an app without it
  for(const f of (r&&r.files)||[])if(f&&f.id&&!known.has(f.id)){known.add(f.id);box.push({id:String(f.id),text:String(f.text||'')})}
  if(box.length)go()};
window.RWMAIL();
})();
