
// ===== v149·v151 — 빈 책장, 2칸씩 3단(6칸)에서 시작해 아래 ＋로 늘림 =====
// 사용자: "그리고 책장에 책 다 지워주고 책장도 2칸부터 밑에 플러스 버튼 추가할 수 있도록해줘". The shelf came with 150 sample books in it
// and went on for ever below them. Now it is empty and small: one row of two bays, standing on its plinth, with ＋ under it for one more
// row. (The samples themselves are marked as gone where the books are made: src/build.py. Only the tests still ask for them.)
// v151, 사용자: "칸 시작을 6칸으로 하자 2칸씩 3개 처음 시작 너무 빈다". One row left most of the screen to the bare wall. The case is now never
// shorter than what fills an iPhone down to the bar: three rows of two, and as near to that as it goes with three or four in a row. ＋ would
// have lain behind the bar then; it stands on the plinth, the last thing that can be seen, and the page needs no scrolling at the start.
// How long the case is, is kept in bays ('rw-bays'), so that it holds as much when a row has two, three or four of them.
(()=>{
const KEY='rw-bays',end=document.createElement('div');end.className='shelf-end';
let bays=0;try{bays=+localStorage.getItem(KEY)||0}catch(e){}
const nb=()=>SAI_GRID,keep=n=>{bays=n;try{localStorage.setItem(KEY,String(n))}catch(e){}};
const least=()=>({2:3,3:4,4:5})[nb()]||3,rows=()=>Math.max(least(),Math.ceil(bays/nb()),Math.ceil(usedBays()/nb()));
openBays=()=>rows()*nb();keepUsedBaysOpen=()=>{};
const S={get rows(){return rows()},more,less,get canLess(){return rows()>least()&&usedBays()<=(rows()-1)*nb()}};window.RWSHELF=S;

// ---------- what stands under the case ----------
const PLUS='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',MINUS=PLUS.replace('M12 5v14M5','M5');
const bar=document.createElement('div');bar.className='shelf-bar';
bar.innerHTML=`<button type="button" class="shelf-more" id="shelfMore">${PLUS}<span>칸 추가</span></button><button type="button" class="shelf-less" id="shelfLess" aria-label="맨 아래 단 삭제" hidden>${MINUS}</button>`;
const foot=document.createElement('div'),crown=libraryEl.querySelector('.lib-crown');foot.className='shelf-foot';const plinth=libraryEl.querySelector('.lib-plinth');foot.append(plinth,bar,end);libraryEl.append(foot);const more$=bar.querySelector('#shelfMore'),less$=bar.querySelector('#shelfLess');
// The wall under the case (src/v101.css) is as high as it has to be for the plinth to end, with the page at its end, where it stands at the
// very start: just above the bar. So ＋ is always at the same place under the thumb, however many rows are added. (On a small iPhone, where
// three rows are more than the screen holds, the page goes that far too.) The style knows the notch and the screen; it is told the rows.
const ground=()=>end.style.setProperty('--case-h',least()*lib.H+'px');
// a place marked out for the first book, while there is none
const first=document.createElement('button');first.type='button';first.className='first-book';first.innerHTML='<i></i><span>첫 책<br>꽂기</span>';first.setAttribute('aria-label','첫 책 꽂기');
first.addEventListener('pointerdown',e=>e.stopPropagation());first.onclick=()=>$('navAdd').click();
function mark(){ground();less$.hidden=!S.canLess;more$.setAttribute('aria-label',`한 단 더 놓기, ${nb()}칸`);
  const none=!liveBooks().length,bay=rowsEl.querySelector('.shelf-bay');if(none&&bay){if(first.parentElement!==bay)bay.append(first)}else first.remove()}
// The case, the two buttons at the top and the bar come up together, when there are rows. (v149: the plinth stood at the top of an empty screen;
// v151: so did the two buttons, for a moment even under the clock, and the bar came last.) Should the rows ever fail to come, the buttons do.
const up=()=>{const c=document.documentElement.classList;if(c.contains('rw-up'))return;c.add('rw-up');setTimeout(()=>c.add('rw-was'),700);
  // v154: the phone's own glass (the bar, the buttons) comes when the case has been drawn; it was there a quarter of a second before the case on a slow phone
  let there=false;window.RWHOLD=true;const show=()=>{if(there)return;there=true;window.RWHOLD=false;window.RWLATE=performance.now()+340;for(const t of [0,60,140])setTimeout(()=>{try{window.RWNAV&&RWNAV.sync()}catch(e){}},t)};setTimeout(show,450);if(window.RWAP&&RWAP.caught)RWAP.caught(show);else show()};setTimeout(up,7000);
// v152: and with their wood. (On the iPhone simulator the case stood there for a moment in plain colours: its pictures were made, but not unpacked.)
let rising=false;const rise=()=>{if(rising)return;rising=true;const n=Math.ceil(innerHeight/lib.H),U=lib.tiles?[lib.tiles.crown,lib.tiles.plinth,...Array.from({length:Math.min(n,rowsEl.children.length)},(_,i)=>rowTile(i))]:[];
  const one=u=>new Promise(r=>{if(!u)return r();const i=new Image();i.onload=()=>i.decode?i.decode().then(r,r):r();i.onerror=r;i.src=RWU(u)});
  // (v154: and the spines in sight; they stood there in plain colours and got their photographs a moment later)
  const S=[...rowsEl.querySelectorAll('.spine-photo')].filter(i=>i.getBoundingClientRect().top<innerHeight).slice(0,60).map(i=>i.decode?i.decode().catch(()=>{}):0);
  Promise.race([Promise.all([...U.map(one),...S]),new Promise(r=>setTimeout(r,700))]).then(up,up)};
const _pd=placeDom;placeDom=function(){const r=_pd.apply(this,arguments);mark();if(rowsEl.firstChild)rise();return r};
const _sp=savePlaces;savePlaces=function(){const r=_sp.apply(this,arguments);mark();return r};             // (a book carried out of the last row leaves it empty)

// One more row comes out from under the plinth, and goes back in behind it. All that is under the rows (the plinth, the wall, the
// buttons) is one opaque piece, the foot, and moves as one over the row; nothing has to be cut off. (At first the plinth moved and the
// row was cut at its edge: two things on two clocks, and on the iPhone simulator a white band stood between them.)
// When the page has to go along, because the end would leave the screen or the page gets shorter, it is there at once, and the rows, too,
// start from where they were just seen: rows and foot run on one clock, ＋ stays under the finger, and nothing jumps at the end.
// It can be asked for again while it is still moving; it goes on from where it is, as fast as it was.
// (The page keeps its length until a row is gone: when it got shorter and moved at once, the bar at the bottom hung in the middle of the
// screen for a moment on the iPhone simulator.)
let moving=[],going=[],calmTo=0;const top$=e=>e.getBoundingClientRect().top,plain=()=>{for(const e of [crown,rowsEl,foot])e.style.translate=''};
function rest(){for(const m of moving)m.stop();moving=[];plain();for(const r of going)r.remove();going=[];foot.style.paddingBottom='';foot.classList.remove('sliding');calmTo=performance.now()+150;warm()}
function change(edit,want){const A=window.RWAP,r0=top$(rowsEl),f0=top$(foot),v=[0,0];for(const m of moving)v[m.of]=m.stop().v;moving=[];plain();
  edit();foot.style.paddingBottom=going.length?going.length*lib.H+'px':'';if(ZM.z>1)zoomApply();const y=Math.max(0,Math.min(want(),scrollY+end.getBoundingClientRect().bottom-innerHeight));   // where the page will end
  if(Math.abs(y-scrollY)>.5)scrollTo({top:y,behavior:'instant'});
  if(!A||A.calm()){rest();return}
  const k=ZM.z||1,from=[(r0-top$(rowsEl))/k,(f0-top$(foot))/k];foot.classList.add('sliding');let left=2;const done=()=>{if(!--left)rest()};
  [[crown,rowsEl],[foot]].forEach((els,i)=>{if(Math.abs(from[i])<.5&&!v[i]){left--;return}const s=new A.Spring(from[i],{r:.42});s.aim(0,v[i]);
    const m=A.play(s,els.map(e=>[e,y=>({translate:`0px ${y.toFixed(2)}px`})]),done,.3);m.of=i;moving.push(m)});if(!left)rest()}
// (what watches the size of the case would lay out every book again now, and take the row on its way out off at once)
{const _rl=relayout;relayout=function(force){if(!force&&(moving.length||performance.now()<calmTo)&&libraryEl.clientWidth===lib.W)return;return _rl.apply(this,arguments)}}
function more(quiet){const n=rows()+1;if(n>200)return false;const s0=scrollY,b0=more$.getBoundingClientRect().bottom;change(()=>{for(const r of going)r.remove();going=[];keep(n*nb());placeDom()},
    // the button stays under the finger that wants several rows: the page goes along when the end leaves the screen
    ()=>{const b=more$.getBoundingClientRect().bottom+scrollY-s0,low=innerHeight-navRoom()-14;return quiet||b<=low?s0:s0+b-Math.min(b0,low)});
  if(!quiet&&window.RWAP&&RWAP.tick)RWAP.tick('shelf');return true}
function less(){if(!S.canLess)return false;const s0=scrollY,n=rows(),row=rowsEl.children[n-1];
  change(()=>{if(row){Object.assign(row.style,{top:row.offsetTop+'px',left:'0',right:'0',position:'absolute'});going.push(row)}keep((n-1)*nb());mark()},()=>s0);window.RWAP&&RWAP.tick&&RWAP.tick('shelf');return true}
// The wood of a row is painted when the row is made, and that takes a moment (0.2 s on the simulator, just when ＋ is pressed): the next
// row's is painted and unpacked beforehand, while nobody is waiting for anything.
let warmT=0;function warm(ms){clearTimeout(warmT);warmT=setTimeout(()=>{if(moving.length||document.hidden||shelfDrag||!$('styleSheet').hidden)return warm(1500);
  try{const u=rowTile(rowsEl.children.length);if(u)RWU(u)}catch(e){}},ms||900)}
{const _er=ensureRows;ensureRows=function(){const r=_er.apply(this,arguments);warm();return r}}
const navRoom=()=>{const r=document.querySelector('.app-nav')?.getBoundingClientRect();return r&&r.height?Math.max(0,innerHeight-r.top)+12:100};
more$.onclick=()=>more();less$.onclick=()=>less();

// a new book goes next to the last one, from the left (it used to be put at the right end of the first bay with room)
shelveNewBook=function(id,force=false){const d={id,source:bookButtons[id]},maxBay=Math.max(-1,...phys.worlds.keys()),lim=force?Infinity:openBays(),W=baseW();
  const far=w=>{let r=0;for(const b of w.bodies.values())for(let f=b.getFixtureList();f;f=f.getNext())r=Math.max(r,f.getAABB(0).upperBound.x*PX);return r};
  for(let bi=0;bi<=maxBay+1&&bi<lim;bi++){const w=worldFor(bi),next=far(w)+bw0(id)/2+1.5;
    for(const x of [next,W*.92,W*.75,W*.5,W*.25,W*.08]){const plan=planDrop(w,id,x);if(plan&&!plan.open){applyPlan(d,w,plan,0,0,false);return bi}}
    if(!w.bodies.size)phys.worlds.delete(bi)}
  const bi=maxBay+1;if(bi>=lim)return -1;setDown(d,bi,bw0(id)/2+2,0,0,false);return bi};
// a book for which there is no room: the case grows by itself
const _pn=placeNew;placeNew=async function(b){let bi=shelveNewBook(b.id);
  if(bi<0){more(true);bi=shelveNewBook(b.id);if(bi<0)return _pn.apply(this,arguments);setTimeout(()=>showToast('한 단을 추가했습니다',1800),400)}
  // how a book is taken out and moved is said when there is one (it used to be said to an empty shelf at the first start)
  try{if(!localStorage.getItem('sai-hint-v4')){localStorage.setItem('sai-hint-v4','1');setTimeout(()=>showToast('누르면 꺼내기, 길게 누르면 옮기기',2800),3600)}}catch(e){}
  return bi};
// A book just added, or looked for from 기록: with two bays in a row it is large enough as it is, so the page goes to it and it stirs.
// (The case was blown up to 1.4 times and stayed like that, with half of it and ＋ outside the screen.) With three or four it is still brought close.
const _sb=spotlightBook;spotlightBook=function(el,kind){if(!el||!el.isConnected)return;if(SAI_GRID>2)return _sb.apply(this,arguments);
  if(ZM.z!==1){ZM.z=1;ZM.px=0;zoomApply()}
  const r=el.getBoundingClientRect(),bot=innerHeight-navRoom();if(r.top<110||r.bottom>bot)scrollTo({top:Math.max(0,scrollY+(r.top+r.bottom)/2-(110+bot)/2),behavior:reducedMotionOK()?'auto':'smooth'});
  el.classList.remove('found','just-added','spot','spot-new','spot-find');void el.offsetWidth;el.classList.add('spot',kind==='new'?'spot-new':'spot-find');clearTimeout(el._spotT);el._spotT=setTimeout(()=>el.classList.remove('spot','spot-new','spot-find'),3200)};
// someone who had the shelf of samples: their own books, scattered among them, gather from the first bay on
if(SHELF_NEW){const _is=initShelf;initShelf=function(){const r=_is.apply(this,arguments);if(liveBooks().length){shelveInOrder(orderOf(place).filter(id=>!books[id].gone));placeDom();savePlaces()}return r}}
// the little bookcase in 꾸미기 has the colour of its wood from the start, under the grain and for as long as the grain is not there. (On
// the iPhone simulator its boards stood there like glass: WebKit leaves a plain colour out where an opaque picture will cover it, also
// while that picture cannot be drawn yet. So the colour is a layer of its own under the picture: src/v101.css.)
const css=(c,k=1)=>`rgb(${c.slice(0,3).map(v=>Math.round(255*Math.max(0,Math.min(1,v*k)))).join()})`;
{const _p=paintCaseModel;paintCaseModel=function(){
  try{const l=draftLook(),st=SHELF_STYLES[draft.style]||SHELF_STYLES.oak,r=$('case3d').style;r.setProperty('--frame-c',css(l.fb||baseColor(st,'base')));r.setProperty('--back-c',css(l.bc||baseColor(st,'back')))}catch(e){}return _p.apply(this,arguments)}}
// v151: the same for the real one. A board or a row that comes back into sight has its picture unpacked again by the iPhone, and until then there
// was nothing: with the light wall behind it, a white band stood over the case for two frames when the last row went back in (seen on the
// iPhone simulator). The top board and the plinth have the colour of the wood under their picture, the rows that of the back behind them.
{const _b=buildTiles;buildTiles=function(){const r=_b.apply(this,arguments);try{const l=currentLook(),st=SHELF_STYLES[shelfStyle]||SHELF_STYLES.oak,w=l.fb||baseColor(st,'base');rowsEl.style.backgroundColor=css(l.bc||baseColor(st,'back'),.9);
  for(const [e,k] of [[crown,.93],[plinth,.64]]){const u=e.style.backgroundImage;if(/^url\(/.test(u)&&!u.includes('gradient')){const c=css(w,k);e.style.backgroundImage=`${u},linear-gradient(${c},${c})`;e.style.backgroundClip='padding-box,border-box'}}}catch(e){}return r}}
})();
