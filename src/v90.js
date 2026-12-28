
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
// ----- v145: 사용자(아이폰 0.9.54, 캡처: 앞표지가 덮이는 중에 책등과 표지 사이로 속지가 보이는 장면) "책 저 부분이 따로 논다 책 표지
//   바꾼게 일체형이 되는게 아니라" -----
// Two things made the cover a loose sheet:
//   - the base page lifted every turning leaf 16 px along the leaf's own face. Near upright that is sideways: the cover
//     stood 8 pt off the spine, and past upright its near edge dug into the page beneath (that is the strip of page in the
//     capture). A leaf is now lifted straight up from the book, before it is turned (patched in src/build.py), and a cover
//     not at all: it is hinged on the spine.
//   - the cover was as large as a page, and the book's boards, larger all round, faded in underneath it once it had left.
//     Now the cover IS the board: as large as the boards, with the spine beside it, and the bound book under it is there
//     all the time. Nothing fades in; what moves is one board, on its hinge.
// The shadow on the table is drawn in two halves, one under each board, so it goes with the cover instead of appearing.
(()=>{
if(typeof dvPrepare!=='function'||typeof dvRender!=='function'||typeof dvSetP!=='function'||typeof dvBackLayout!=='function'||typeof viewGeom!=='function')return;
const book=document.getElementById('dvBook'),back=document.getElementById('dvBack'),stage=document.getElementById('dvStage');if(!book||!back||!stage)return;
const HALF=['dy-half-l','dy-half-r'],SHUT=['dy-shut-f','dy-shut-b','dy-mid'],VARS=['--pl','--pr','--sp'];
const RIM=10;                                       // the boards stand this far out round the pages (dvBackLayout's M)
// the parts of the bound book the base page does not have: a shadow under each board, and the spine between them
const part=c=>{const e=document.createElement('i');e.className=c;return e},spine=part('dv-spine'),cast={l:part('dv-cast dv-cl'),r:part('dv-cast dv-cr')};
back.prepend(cast.l,cast.r);back.querySelector('.dv-board').after(spine);
const tidy=()=>{book.classList.remove(...HALF);back.classList.remove(...HALF,...SHUT);book.style.translate='';back.style.translate='';back.style.transition='';for(const v of VARS)stage.style.removeProperty(v);for(const c of [cast.l,cast.r])c.style.transform=c.style.opacity=''};
const face=(f,html,inside)=>`<div class="dy-face ${f}${inside?'':html.includes('dy-frontc')?' dy-of':' dy-ob'}">${inside?`<i class="dy-rim ${inside}"></i>`:''}${html}<i class="dy-gloss"></i></div>`;
// (inside: the face is the inside of a cover — a page pasted on a board, whose rim shows round it as it does round the open
//  book: an element of its own, laid before the page. 'dy-hr' = the spine is at this face's right, 'dy-hl' = at its left.
//  Without it the rim vanished as the leaf lifted.)
const slot=(cls,p,blank)=>`<div class="dy-slot ${cls}">${pageHTML(p,blank)}</div>`;
const END=()=>`<div class="dy-pg dy-endpaper${dyPgClass()}"></div>`;   // (v157: of the diary's own paper)
function coverTurn(dir,to){
  const cur=DV.views[DV.vi],nxt=DV.views[to],opening=isClosedView(cur),sv=opening?nxt:cur,svi=opening?to:DV.vi,cv=opening?cur:nxt;
  const front=isFrontView(cv),g=viewGeom(sv),P=DV.pages,C=P[cv[0]],h=DY.PW*g.s/2;
  DV.turning=true;
  // the working layout is the open pages'; a shut book is that layout with one half missing, slid to the middle
  const stay=opening?null:book.querySelector(g.two?(front?'.dy-slot.dy-r':'.dy-slot.dy-l'):'.dy-slot.dy-one');
  book.style.width=g.w+'px';book.style.height=g.h+'px';book.style.transform=`scale(${g.s})`;book.classList.toggle('dy-two',g.two);book.classList.remove('dy-shut');
  dvBackLayout(svi,g);back.classList.remove('closed',...SHUT);back.style.opacity='';if(!g.two)back.classList.add(front?'dy-shut-f':'dy-shut-b');
  const leaf=document.createElement('div'),shade=document.createElement('div');shade.className='dy-shade';
  let start=0,end=0,x0=0,x1=0,half='',fade=null,under='';
  if(g.two){const L=P[sv[0]],R=P[sv[1]];
    if(front){half='dy-half-r';
      if(opening){under=slot('dy-r',R,unwritten(R));leaf.className='dy-leaf dy-r dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',pageHTML(L,unwritten(L)),'dy-hr');end=-180;x0=-h}
      else{leaf.className='dy-leaf dy-l dy-board';leaf.innerHTML=face('dy-f',pageHTML(L),'dy-hr')+face('dy-b',pageHTML(C));end=180;x1=-h}}
    else{half='dy-half-l';
      if(opening){under=slot('dy-l',L,unwritten(L));leaf.className='dy-leaf dy-l dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',pageHTML(R,unwritten(R)),'dy-hl');end=180;x0=h}
      else{leaf.className='dy-leaf dy-r dy-board';leaf.innerHTML=face('dy-f',pageHTML(R),'dy-hl')+face('dy-b',pageHTML(C));end=-180;x1=h}}}
  else{const O=P[sv[0]];leaf.className='dy-leaf '+(front?'dy-one':'dy-l')+' dy-board';leaf.innerHTML=face('dy-f',pageHTML(C))+face('dy-b',END());
    const out=front?-180:180;                       // off its own side: the front cover to the left, the back cover to the right
    if(opening){under=slot('dy-one',O,unwritten(O));end=out;fade=p=>p<.5?1:Math.max(0,1-(p-.5)/.42)}
    else{start=out;fade=p=>p>.5?1:Math.max(0,(p-.08)/.42)}}
  if(opening)book.innerHTML=under;else{book.innerHTML='';if(stay)book.append(stay)}
  leaf.classList.add('dy-cv');leaf.style.setProperty('--board',`url(${DV.board})`);for(const v of ['--el','--er'])leaf.style.setProperty(v,back.style.getPropertyValue(v));
  book.append(leaf,shade);
  const T={dir,to,same:true,cover:true,gn:viewGeom(nxt),gc:g,leaf,shade,start,end,p:0,closing:false,opening:false,
    glosses:leaf.querySelectorAll('.dy-gloss'),fF:leaf.querySelector('.dy-face.dy-f'),fB:leaf.querySelector('.dy-face.dy-b'),slide:p=>x0+(x1-x0)*p,
    // p = 0…1 through the turn; k = how shut the book is (1 shut, 0 open). The book slides. The half it is shut on stays as
    // it is; of the other half only a shadow is drawn, as wide as the cover standing over it and fuller the lower it comes,
    // and — once the cover lies there — the shadow of its pages.
    cv(p){const k=opening?1-p:p,x=x0+(x1-x0)*p;book.style.translate=back.style.translate=Math.abs(x)>.05?`${x.toFixed(1)}px 0`:'';
      if(half){const on=k>0,c=Math.cos(Math.PI*k),W=DY.PW+RIM,z=W*Math.sin(Math.PI*k),w=c>0?Math.min(1,c*2200/(2200-z)):0,f=front?'l':'r',far=cast[f].style,pg=Math.max(0,1-k/.12).toFixed(3);
        book.classList.toggle(half,on);back.classList.toggle(half,on);far.transform=`scaleX(${w.toFixed(4)})`;far.opacity=c>0?(c*c).toFixed(3):'0';   // (moved and faded, never drawn anew: a wide soft shadow is slow to draw)
        if(this.pg!==pg)stage.style.setProperty('--p'+f,this.pg=pg)}
      else stage.style.setProperty('--sp',Math.min(1,k*2).toFixed(3));
      if(fade)leaf.style.opacity=fade(p).toFixed(3)}};
  dvSetP(T,0);return T}
{const _prep=dvPrepare;dvPrepare=function(dir){
  if(DV.turning)return null;const to=DV.leap??DV.vi+dir;if(to<0||to>=DV.views.length)return null;
  const a=isClosedView(DV.views[DV.vi]),b=isClosedView(DV.views[to]);
  if(DV.mode==='one'||a===b)return _prep.apply(this,arguments);       // pages sliding, or an ordinary page turn
  try{typeFinish();return coverTurn(dir,to)}catch(e){DV.turning=false;tidy();try{window.RWERR&&RWERR('cover',e)}catch(x){}dvRender(DV.vi);return _prep.apply(this,arguments)}}}
{const _set=dvSetP;dvSetP=function(T,p){_set.apply(this,arguments);if(T&&T.cv)T.cv(p)}}
// a shut book shows the same bound book, its cover lying on it
{const _render=dvRender;dvRender=function(vi){tidy();const r=_render.apply(this,arguments),v=DV.views[vi];if(DV.mode!=='one'&&v&&isClosedView(v)){const f=isFrontView(v),n=DV.views[f?1:DV.views.length-2];back.classList.add(f?'dy-shut-f':'dy-shut-b');if(n&&n.length===2)back.classList.add('dy-mid')}return r}}
// What the book wears: the spine's own colours down its length (from the photo of the spine, else the book's colour), and
// how a photographed cover fills its board — whole, when it has a board's shape or nearly; otherwise cut to it.
let worn=0;const pic=src=>new Promise((r,j)=>{const im=new Image();im.onload=()=>r(im);im.onerror=j;im.src=src});
const isPic=s=>typeof s==='string'&&/^(data:image|blob:|https?:)/.test(s);
function dress(b){const my=++worn,st=stage.style,set=(n,v)=>v?st.setProperty(n,v):st.removeProperty(n),journal=!!(b&&b.diary&&b.diary.journal);
  set('--spc',b&&b.color||'#6d3b2a');set('--spi','');set('--cvf','');set('--cvb','');const shot=[journal&&DV.cover&&(DV.cover===b.front||isPic(DV.cover)&&!/^data:/.test(DV.cover))?DV.cover:null,journal?DV.backc||b.back:null];
  document.getElementById('diaryView').classList.toggle('dy-photo',isPic(shot[0]));
  shot.forEach((src,i)=>{if(isPic(src))pic(src).then(im=>{if(my!==worn||!im.naturalHeight)return;const r=im.naturalWidth/im.naturalHeight/((DY.PW+RIM)/(DY.PH+RIM*2));if(r>.86&&r<1.16)set(i?'--cvb':'--cvf','100% 100%')}).catch(()=>{})});
  if(b&&isPic(b.spine)&&!/^http/.test(b.spine))band(b.spine).then(u=>{if(my===worn)set('--spi',u)}).catch(()=>{})}
// (v154: worked out once for each spine, and for the diaries on the screen before they are opened)
const BAND=new Map(),band=spine=>{let p=BAND.get(spine);if(p)return p;p=pic(spine).then(im=>{const N=12,c=document.createElement('canvas');c.width=6;c.height=N*4;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,6,N*4);
      const d=g.getImageData(0,0,6,N*4).data,o=document.createElement('canvas');o.width=1;o.height=N;const q=o.getContext('2d');
      for(let y=0;y<N;y++){const m=[0,1,2].map(ch=>{const v=[];for(let i=y*24;i<(y+1)*24;i++)v.push(d[i*4+ch]);v.sort((a,b)=>a-b);return v[12]});q.fillStyle=`rgb(${m})`;q.fillRect(0,y,1,1)}
      return `url(${o.toDataURL('image/png')})`});BAND.set(spine,p);p.catch(()=>BAND.delete(spine));if(BAND.size>30)BAND.delete(BAND.keys().next().value);return p};
// On entering: the shut book, front cover up, in the middle — then its cover opens the same way (asked by openDiary, patched
// in src/build.py; it answers false to leave the old opening in place, which '한 장' still uses).
function enter(b){try{dress(b)}catch(e){try{window.RWERR&&RWERR('dress',e)}catch(x){}}
  try{if(DV.mode==='one'||DV.views.length<3)return false;typeFinish();const v0=DV.vi;DV.vi=0;dvRender(0);DV.turning=true;
    setTimeout(()=>{if(DV.b!==b||DV.vi!==0){DV.turning=false;return}DV.turning=false;DV.leap=v0>1?v0:null;let T;try{T=dvPrepare(1)}finally{DV.leap=null}if(!T)return;
      let t0=0;const dur=940,step=now=>{if(DV.b!==b){DV.turning=false;return}t0=t0||now;const k=Math.min(1,(now-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;dvSetP(T,e);
        if(k<1){requestAnimationFrame(step);return}DV.turning=false;back.style.opacity='';dvShow(T.to)};requestAnimationFrame(()=>requestAnimationFrame(step))},300);   // (drawn first, then it moves: src/v98.js, play)
    return true}catch(e){DV.turning=false;try{window.RWERR&&RWERR('enter',e)}catch(x){}return false}}
window.RWCV={enter,tidy,dress,band};
})();
