
// ===== v132–v133 — a book tapped open keeps its look =====
// 사용자(아이폰 0.9.41, 캡처 두 장: 실제 표지가 보이는 책 화면 / 그 책을 눌러 펼친 화면의 민무늬 표지): "책 클릭하면 디자인이 그대로
//   유지가 안되네 그 부분좀 고쳐줘".
// Why: a barcode book's real cover is the store's picture, shown live (src/v67.js); what the book keeps as `front` is a
//   stand-in the app drew. The reading view (openDiary, in the base page) showed `front` — the stand-in — on a plain page.
// Now, for a book (not a diary):
//   - the closed book of the reading view wears the store's front and back, live. Nothing is kept: only the address is
//     put on screen, as on the open book. A book with no back picture shows its board, not a stray brown.
//   - the reading view is coloured like the open book's page (src/v87.js), so the tap does not change the room.
//   - where a store picture is on screen its source is named and linked, as on the open book.
// A diary is left as it was: its covers are its own design.
(()=>{
if(typeof openDiary!=='function')return;const view=document.getElementById('diaryView'),stage=document.getElementById('dvStage'),page=document.getElementById('dvPage');if(!view||!stage)return;
const live=b=>{try{return !!(window.RWLIVE&&RWLIVE.is(b))}catch(e){return false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let store={front:false,back:false,goods:''};     // is a store picture on the closed book this time?
function put(b,p){if(!p||DV.b!==b||!live(b))return null;store={front:!!p.front,back:!!p.back,goods:String(b.goods)};if(p.back)DV.backc=p.back.src;return p.front?p.front.src:null}
// Asked by openDiary where it chooses the closed book's cover (patched in src/build.py). A picture that is slow to come
// does not hold the book shut: it opens with the drawn cover, which changes when the picture is there.
// (RWLIVE holds the pictures as readable copies; the closed book asks for them the plain way. `warm` makes sure that plain
//  copy is in hand before the cover swings open, so the cover is never blank for a moment — it waits 0.4 s at most.)
const warm=src=>src?new Promise(r=>{const im=new Image();im.onload=im.onerror=()=>r();im.src=src;setTimeout(r,400)}):Promise.resolve();
async function cover(b){DV.backc=null;store={front:false,back:false,goods:''};credit();room(b);if(!live(b))return null;
  const got=RWLIVE.pics(b.goods).catch(()=>null),p=await Promise.race([got,wait(900).then(()=>undefined)]);
  if(p!==undefined){const src=put(b,p);credit();warm(DV.backc);await warm(src);return DV.b===b?src:null}
  got.then(q=>{const src=put(b,q);if(DV.b!==b)return;
    if(src){DV.cover=src;for(const e of view.querySelectorAll('.dy-frontc,.dy-cover>.dy-face.dy-f'))e.style.backgroundImage=`url(${src})`}
    if(DV.backc)for(const e of view.querySelectorAll('.dy-closed:not(.dy-frontc)'))e.style.backgroundImage=`url(${DV.backc})`;credit()});
  return null}
// the source, under the closed book, while a store picture is what is shown
const note=document.createElement('a');note.className='dv-y24';note.target='_blank';note.rel='noopener';note.textContent='표지 사진: 예스24';note.hidden=true;stage.append(note);
function credit(){try{const v=DV.b&&DV.views[DV.vi],fr=!!v&&isFrontView(v),bk=!!v&&!fr&&isClosedView(v),on=!!store.goods&&!view.hidden&&((fr&&store.front)||(bk&&store.back));
    note.hidden=!on;if(on&&DV.b){note.href=RWLIVE.link(DV.b);note.textContent='표지 사진: '+RWLIVE.name(store.goods)}}catch(e){note.hidden=true}}
try{if(page)new MutationObserver(credit).observe(page,{childList:true,characterData:true,subtree:true});new MutationObserver(credit).observe(view,{attributes:true,attributeFilter:['hidden']})}catch(e){}
// The room keeps its colour: a book's reading view is painted like the open book's page; a diary's is not.
// v133: on the phone (0.9.42) the reading view stayed plain, though the same build did colour it on the computer and its
// cover (asked for from inside openDiary) did work there. So the colour no longer hangs on one call: it is asked for where
// openDiary is entered, again where the cover is chosen, and again when the view comes into sight; and a moment after
// that the view is looked at — if it is still not a gradient, that is written down for the foot of 설정.
const isBook=b=>!!(b&&b.diary&&b.diary.journal);
function room(b){try{if(!window.RWTINT)return;if(isBook(b)){if(!view.classList.contains('rw-tint')||room.b!==b)RWTINT.show(b,view);room.b=b}else{RWTINT.clear(view);room.b=null}}catch(e){try{window.RWERR&&RWERR('room',e)}catch(x){}}}
{const _o=openDiary;openDiary=function(b,btn){room.b=null;room(b);return _o.apply(this,arguments)}}
try{new MutationObserver(()=>{if(view.hidden){room.b=null;return}const b=DV.b;if(!b)return;room(b);
    setTimeout(()=>{try{if(view.hidden||DV.b!==b||!isBook(b))return;const cs=getComputedStyle(view);
      if(!/gradient/.test(cs.backgroundImage)&&window.RWERR)RWERR('room',`plain: class=${view.className} bg=${cs.backgroundColor} img=${String(cs.backgroundImage).slice(0,24)} own=${String(view.style.background).slice(0,24)} tint=${!!window.RWTINT}`)}catch(e){}},900)}).observe(view,{attributes:true,attributeFilter:['hidden']})}catch(e){}
window.RWDV={cover,store:()=>store};
})();
