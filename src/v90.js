
// ===== v133 — the covers of the reading view turn like a book's =====
// 사용자(아이폰 0.9.42, 캡처: 뒤표지에서 표지가 왼쪽에서 날아와 덮이는 장면 / 앞표지가 넘어가는 중인데 왼쪽에 빈 책 자리가 깔린 장면):
//   "뒷표지 넘길때 방향이 자연스럽지가 않고 앞 뒷 표지도 눌렀을때 이게 뒤에 책 잔상이 남아서 이상해 저게 첫페이지인제".
// What was wrong (base page, dvPrepare / openDiary):
//   - leaving the back cover used the plain one-page turn, started from −180°: the cover flew in from the left and came
//     down on the book — backwards;
//   - leaving the front cover swung the cover over nothing, then the open book popped in;
//   - on entering, and on every cover turn, the open book's whole two-page shadow (and boards) lay there before the cover
//     had come down: an empty page-shaped ghost beside the turning cover.
// How a book does it, and how it is drawn now. A shut book lies in the middle; open, its spine is in the middle. So while
// a cover turns the book slides half a page, and the side the cover is coming to (or leaving) is simply not there:
//     front cover → first pages   the cover swings left about the spine, the book slides right; its inside is the left page
//     first pages → front cover   the left page lifts, swings right and comes down as the cover; the book slides left
//     last pages → back cover     the right page lifts, swings left and comes down as the back cover; the book slides right
//     back cover → last pages     the back cover swings RIGHT about the spine, the book slides left
// Where one page is shown at a time there is no second half to land on: the cover swings off its own side and fades.
// The same turns run when the book opens on entering (from a shut book in the middle), under a finger, and for diaries.
// '한 장' (pages slide, no leaves) is left as it was.
(()=>{
if(typeof dvPrepare!=='function'||typeof dvRender!=='function'||typeof dvSetP!=='function'||typeof dvBackLayout!=='function'||typeof viewGeom!=='function')return;
const book=document.getElementById('dvBook'),back=document.getElementById('dvBack');if(!book||!back)return;
const HALF=['dy-half-l','dy-half-r'];
// (the page shadow's edge moves smoothly when a half comes or goes in mid-turn, but must not when the layout itself is
//  swapped — shut book ↔ open pages occupy the same place, and a gliding edge between them drew a ghost for a moment)
const quiet=()=>{book.classList.add('dy-cvn');requestAnimationFrame(()=>requestAnimationFrame(()=>book.classList.remove('dy-cvn')))};
const tidy=()=>{quiet();book.classList.remove(...HALF);back.classList.remove(...HALF);book.style.translate='';back.style.translate='';back.style.transition=''};
const face=(f,html,inside)=>`<div class="dy-face ${f}">${inside?`<i class="dy-rim ${inside}"></i>`:''}${html}<i class="dy-gloss"></i></div>`;
// (inside: the face is the inside of a cover — a page pasted on a board, whose rim shows round it as it does round the open
//  book: an element of its own, laid before the page. 'dy-hr' = the spine is at this face's right, 'dy-hl' = at its left.
//  Without it the rim vanished as the leaf lifted.)
const slot=(cls,p,blank)=>`<div class="dy-slot ${cls}">${pageHTML(p,blank)}</div>`;
const END='<div class="dy-pg dy-endpaper"></div>';
function coverTurn(dir,to){
  const cur=DV.views[DV.vi],nxt=DV.views[to],opening=isClosedView(cur),sv=opening?nxt:cur,svi=opening?to:DV.vi,cv=opening?cur:nxt;
  const front=isFrontView(cv),g=viewGeom(sv),P=DV.pages,C=P[cv[0]],h=DY.PW*g.s/2;
  DV.turning=true;quiet();
  // the working layout is the open pages'; a shut book is that layout with one half missing, slid to the middle
  const stay=opening?null:book.querySelector(g.two?(front?'.dy-slot.dy-r':'.dy-slot.dy-l'):'.dy-slot.dy-one');
  book.style.width=g.w+'px';book.style.height=g.h+'px';book.style.transform=`scale(${g.s})`;book.classList.toggle('dy-two',g.two);book.classList.remove('dy-shut');
  dvBackLayout(svi,g);back.classList.remove('closed');back.style.opacity='';
  const leaf=document.createElement('div'),shade=document.createElement('div');shade.className='dy-shade';
  let start=0,end=0,x0=0,x1=0,half='',fade=null,under='';
  if(g.two){const L=P[sv[0]],R=P[sv[1]];
    if(front){half='dy-half-r';
      if(opening){under=slot('dy-r',R,unwritten(R));leaf.className='dy-leaf dy-r dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',pageHTML(L,unwritten(L)),'dy-hr');end=-180;x0=-h}
      else{leaf.className='dy-leaf dy-l dy-board';leaf.innerHTML=face('dy-f',pageHTML(L),'dy-hr')+face('dy-b',pageHTML(C));end=180;x1=-h}}
    else{half='dy-half-l';
      if(opening){under=slot('dy-l',L,unwritten(L));leaf.className='dy-leaf dy-l dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',pageHTML(R,unwritten(R)),'dy-hl');end=180;x0=h}
      else{leaf.className='dy-leaf dy-r dy-board';leaf.innerHTML=face('dy-f',pageHTML(R),'dy-hl')+face('dy-b',pageHTML(C));end=-180;x1=h}}}
  else{const O=P[sv[0]];leaf.className='dy-leaf '+(front?'dy-one':'dy-l')+' dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',END);
    const out=front?-180:180;                       // off its own side: the front cover to the left, the back cover to the right
    if(opening){under=slot('dy-one',O,unwritten(O));end=out;fade=p=>p<.5?1:Math.max(0,1-(p-.5)/.42)}
    else{start=out;fade=p=>p>.5?1:Math.max(0,(p-.08)/.42)}}
  if(opening)book.innerHTML=under;else{book.innerHTML='';if(stay)book.append(stay)}
  const base=book.querySelector('.dy-slot');if(base)base.classList.add('dy-cvu');     // the half the shut book is made of: it carries the shut book's shadow
  // a back cover seen from outside has its spine on the right
  for(const e of leaf.querySelectorAll('.dy-closed:not(.dy-frontc)'))e.style.borderRadius='7px 3px 3px 7px';
  for(const e of leaf.querySelectorAll('.dy-closed.dy-frontc'))e.style.borderRadius='3px 7px 7px 3px';
  leaf.classList.add('dy-cv');leaf.style.setProperty('--board',`url(${DV.board})`);back.style.transition='none';
  book.append(leaf,shade);
  const T={dir,to,same:true,cover:true,gn:viewGeom(nxt),gc:g,leaf,shade,start,end,p:0,closing:false,opening:false,
    glosses:leaf.querySelectorAll('.dy-gloss'),fF:leaf.querySelector('.dy-face.dy-f'),fB:leaf.querySelector('.dy-face.dy-b'),
    // p = 0…1 through the turn; k = how shut the book is (1 shut, 0 open).
    // The book slides; its boards and page edges come into sight as a cover lifts off a shut book and go as one comes down;
    // the far half (board, page shadow, shade) is there only while the cover lies on it — the first or last tenth of the turn.
    cv(p){const k=opening?1-p:p,x=x0+(x1-x0)*p;book.style.translate=back.style.translate=Math.abs(x)>.05?`${x.toFixed(1)}px 0`:'';
      back.style.opacity=Math.min(1,(1-k)*3.2).toFixed(3);if(base)base.style.setProperty('--cvs',(k*.67).toFixed(3));
      if(half){const on=k>.1;book.classList.toggle(half,on);back.classList.toggle(half,on)}
      if(fade)leaf.style.opacity=fade(p).toFixed(3)}};
  dvSetP(T,0);return T}
{const _prep=dvPrepare;dvPrepare=function(dir){
  if(DV.turning)return null;const to=DV.vi+dir;if(to<0||to>=DV.views.length)return null;
  const a=isClosedView(DV.views[DV.vi]),b=isClosedView(DV.views[to]);
  if(DV.mode==='one'||a===b)return _prep.apply(this,arguments);       // pages sliding, or an ordinary page turn
  try{typeFinish();return coverTurn(dir,to)}catch(e){DV.turning=false;tidy();try{window.RWERR&&RWERR('cover',e)}catch(x){}dvRender(DV.vi);return _prep.apply(this,arguments)}}}
{const _set=dvSetP;dvSetP=function(T,p){_set.apply(this,arguments);if(T&&T.cv)T.cv(p)}}
{const _render=dvRender;dvRender=function(vi){tidy();return _render.apply(this,arguments)}}
// On entering: the shut book, front cover up, in the middle — then its cover opens the same way (asked by openDiary, patched
// in src/build.py; it answers false to leave the old opening in place, which '한 장' still uses).
function enter(b){try{if(DV.mode==='one'||DV.views.length<3)return false;typeFinish();DV.vi=0;dvRender(0);DV.turning=true;
    setTimeout(()=>{if(DV.b!==b||DV.vi!==0){DV.turning=false;return}DV.turning=false;const T=dvPrepare(1);if(!T)return;
      const t0=performance.now(),dur=940,step=now=>{if(DV.b!==b){DV.turning=false;return}const k=Math.min(1,(now-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;dvSetP(T,e);
        if(k<1){requestAnimationFrame(step);return}DV.turning=false;back.style.opacity='';dvShow(T.to)};requestAnimationFrame(step)},300);
    return true}catch(e){DV.turning=false;try{window.RWERR&&RWERR('enter',e)}catch(x){}return false}}
window.RWCV={enter,tidy};
})();
