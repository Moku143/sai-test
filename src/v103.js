
// ===== v154 — 누르면 바로, 끊기지 않게 =====
// 사용자: "지금 너무 버벅이고 전체적으로 버튼 눌렀을때 버벅인다 다 자연스럽게 움직이지가 않아". Measured first, on a shelf of sixteen books with
// photographs: after the press the page stood still for 0.9 s when 2·3·4칸 was changed, 0.7 s for 꾸미기, 0.3 s for a book, 0.2 s for 달력. The
// time went into work that need not be done under the finger: the wood was painted and packed as pictures anew, the patterns' full photographs
// were unpacked for swatches the size of a fingernail, a cover's tone was matched to its spine pixel by pixel, the sound engine with its echo was
// built at the first touch, a sheet was copied whole so that the copy could leave. Now that is done beforehand, while nobody is waiting, or not at all.
(()=>{
const root=document.documentElement,$i=i=>document.getElementById(i),now=()=>performance.now(),nap=ms=>new Promise(r=>setTimeout(r,ms)),A=()=>window.RWAP;
const pic=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>i.decode?i.decode().then(()=>r(i),()=>r(i)):r(i);i.onerror=()=>r(null);i.src=u});

// ---------- small pieces of work, one at a time, while nothing is touched, moving or open ----------
let touched=now();for(const ev of ['pointerdown','pointermove','pointerup','pointercancel','scroll','keydown'])addEventListener(ev,()=>{touched=now()},{passive:true,capture:true});
const jobs=[];let T=0,busy=false;const still=()=>!document.hidden&&now()-touched>700&&!document.body.style.overflow&&!modal.classList.contains('open')&&$i('styleSheet').hidden&&!document.querySelector('.ap-flight,.ap-bye,.ap-ghost');
const pump=async()=>{T=0;if(busy||!jobs.length)return;if(!still()){T=setTimeout(pump,350);return}busy=true;const j=jobs.shift();try{await j.f()}catch(e){console.warn('idle',j.k,e)}busy=false;if(jobs.length&&!T)T=setTimeout(pump,45)};
const I=window.RWIDLE={add(k,f,first){const i=jobs.findIndex(j=>j.k===k);if(i>=0)jobs.splice(i,1);jobs[first?'unshift':'push']({k,f});if(!T&&!busy)T=setTimeout(pump,300)},drop(p){for(let i=jobs.length;i--;)if(jobs[i].k.startsWith(p))jobs.splice(i,1)},get left(){return jobs.length+(busy?1:0)},
  async all(){while(jobs.length||busy){if(busy){await nap(5);continue}const j=jobs.shift();busy=true;try{await j.f()}catch(e){console.warn('idle',j.k,e)}busy=false}}};   // (for the tests)

// Short addresses (RWU, src/build.py) that nothing on the page uses any more are given back, in a quiet moment. (What is still written in a style must
// stay: the paper of every diary is set once, at the start.)
RWU.full=M=>I.add('sweep',()=>{const used=new Set(),find=t=>{for(const m of String(t||'').matchAll(/blob:[^"')\s]+/g))used.add(m[0])};for(const e of document.querySelectorAll('[style*="blob:"]'))find(e.getAttribute('style'));for(const e of document.querySelectorAll('img[src^="blob:"]'))used.add(e.getAttribute('src'));for(const e of document.querySelectorAll('style'))if(e.textContent.length<20000)find(e.textContent);
  for(const [k,x] of M){if(M.size<=110)break;if(!used.has(x.u)){M.delete(k);URL.revokeObjectURL(x.u)}}});

// ---------- the wood: a board painted once is kept, and those of the other numbers of columns are painted beforehand ----------
const TILES=new Map(),S=window.RWWOOD={made:0,kept:0};
{const _wr=woodRenderer;woodRenderer=function(){const gl=_wr.apply(this,arguments);if(!gl)return gl;return spec=>{const look=spec.look||currentLook();if(tileDprCap<3)return gl(spec);
  const k=JSON.stringify([{...spec,look:0},look,!look.pat||!!woodImages[look.pat]]);let u=TILES.get(k);if(u){TILES.delete(k);S.kept++}else{u=gl(spec);S.made++}TILES.set(k,u);if(TILES.size>96)TILES.delete(TILES.keys().next().value);return u}}}
// (the same sums as libGeometry, for a number of columns that is not on the shelf now)
const geo=nb=>{const W=lib.W,u=W/390,Zc=Math.round(900*u),kz=Zc/(Zc+6),g=nb>3?.62:nb>2?.8:1,s2=Math.max(.5,Math.min(1,W/620)),base=(W/2-Math.round(16*u))*kz/s2,Pw=Math.round(16*u*g),T=Math.round(14*u*g),D=Math.round(110*u*g),s=nb===2?s2:(W/nb-Pw)*kz/base;
  return {W,H:Math.round(252*s+16*s+16+T),s,nb,Pw,T,D,Zc,posts:Array.from({length:nb+1},(_,i)=>i*W/nb)}};S.geo=geo;
const dprNow=()=>Math.min(devicePixelRatio||1,3);
const boards=(nb,n)=>{const g=geo(nb),d=dprNow();return [()=>woodGL(plankSpec(g,3,1,160,d)),()=>woodGL(plankSpec(g,4,.7,200,d)),...Array.from({length:n},(_,i)=>()=>woodGL(rowSpec(g,i,d)))]};
function foresee(){if(!woodGL||!lib.tiles||!lib.W)return;I.drop('wood');const cap=Math.ceil(usedBays()/2)+2;
  for(const nb of [2,3,4])if(nb!==SAI_GRID){const g=geo(nb),n=Math.min(9,Math.max(Math.ceil((innerHeight-60)/g.H)+1,Math.min(cap,6)));boards(nb,n).forEach((f,i)=>I.add('wood'+nb+'.'+i,()=>pic(RWU(f()))))}}
S.foresee=foresee;
// is it dark behind the buttons on the shelf? (between the wood of the case and its back)
S.deep=()=>{try{const l=currentLook(),st=SHELF_STYLES[shelfStyle]||SHELF_STYLES.oak,lum=c=>c?.2126*c[0]+.7152*c[1]+.0722*c[2]:.3;return (lum(l.fb||baseColor(st,'base'))+lum(l.bc||baseColor(st,'back')))/2<.42}catch(e){return false}};

// (v155) Until the phone's glass has taken them over, and in between, the page draws these two buttons itself: over dark wood as dark as the phone's glass is there,
// or they changed colour each time they changed hands, at the start and at every return to the shelf.
S.mark=()=>root.classList.toggle('deep-wood',S.deep());{const _bt=buildTiles;buildTiles=function(){const r=_bt.apply(this,arguments);S.mark();return r}}

// ---------- 2·3·4칸: every bay goes from where it was to where it will be ----------
// A bay holds the same books whatever the number of columns, only smaller or larger; so it can travel whole, and the eye sees where a book went.
// The wood of before stays under them for a moment and gives way to the new.
{const _sg=setGrid;setGrid=function(n){const a=A(),main=libraryEl;
  if(!a||!a.on||a.calm()||![2,3,4].includes(n)||n===SAI_GRID||shelfDrag||ZM.z>1||main.hidden||!rowsEl.firstChild||!document.documentElement.classList.contains('rw-up'))return _sg.apply(this,arguments);
  const see=r=>r.bottom>-60&&r.top<innerHeight+60,was=[...rowsEl.querySelectorAll('.shelf-bay')].map(b=>b.getBoundingClientRect()),foot=document.querySelector('.shelf-foot'),f0=foot.getBoundingClientRect().top,y0=scrollY;
  const old=[...rowsEl.children].map(r=>[r,r.getBoundingClientRect(),r.style.backgroundImage]).filter(x=>see(x[1])),ghost=document.createElement('div');ghost.className='sh-was';ghost.setAttribute('aria-hidden','true');
  const r=_sg.apply(this,arguments);
  try{const bays=[...rowsEl.querySelectorAll('.shelf-bay')].map((b,i)=>[b,b.getBoundingClientRect(),was[i]]).filter(([b,q,w])=>w&&(see(q)||see(w))&&b.childElementCount&&b.querySelector('.book-slot'));
    // (between the new wood and the books: beside the rows, which are no layer of their own meanwhile; src/v103.css)
    libraryEl.insertBefore(ghost,rowsEl);const o=ghost.getBoundingClientRect();for(const [r,q,u] of old){const c=document.createElement('i');c.style.cssText=`left:${q.left-o.left}px;top:${q.top-o.top}px;width:${q.width}px;height:${q.height}px`;c.style.backgroundImage=u;ghost.append(c)}
    const s=new a.Spring(0,{r:.5});s.aim(1,0);const f1=foot.getBoundingClientRect().top,up=f0-f1;
    // The plinth travels too. Where the case grows shorter it comes up from where it was, and between it and the last row the end of the old case follows it up
    // behind the rows, like a drawer; where the case grows longer it goes down in front of the new rows, with the wall below it.
    let gap=null;if(up>1&&old.length){const [,q,u]=old[old.length-1],i=document.createElement('i');gap=document.createElement('div');gap.className='sh-gap';gap.style.cssText=`left:${q.left-o.left}px;top:${f1-o.top}px;width:${q.width}px;height:${up}px`;i.style.cssText=`height:${up+q.height}px;background-size:100% ${q.height}px`;i.style.backgroundImage=u;gap.append(i);libraryEl.insertBefore(gap,ghost)}
    foot.classList.add('sliding');const parts=bays.map(([b,q,w])=>{const k=w.width/q.width,dx=w.left-q.left,dy=w.top-q.top;b.style.transformOrigin='0 0';return [b,x=>({translate:`${(dx*(1-x)).toFixed(2)}px ${(dy*(1-x)).toFixed(2)}px`,scale:(k+(1-k)*x).toFixed(4)})]});
    parts.push([ghost,x=>({opacity:Math.max(0,1-x*1.6).toFixed(3)})],[foot,x=>({translate:`0px ${(up*(1-x)).toFixed(2)}px`})],...(gap?[[gap.firstChild,x=>({translate:`0px ${(-up*Math.min(1,x)).toFixed(2)}px`})]]:[]));
    root.classList.add('sh-move');const end=()=>{ghost.remove();gap&&gap.remove();foot.classList.remove('sliding');for(const [b] of bays)b.style.transformOrigin=b.style.translate=b.style.scale='';foot.style.translate='';root.classList.remove('sh-move');MOVE=null};
    if(MOVE)MOVE();const go=a.play(s,parts,end,.002);MOVE=()=>{go.stop();end()}}catch(e){console.warn('grid',e);ghost.remove()}
  setTimeout(foresee,1500);return r}}
let MOVE=null;

// ---------- the tabs: the pressed one is lit at once, its page comes softly ----------
// (The mark under the tab began to move only when the page behind it had been put together.) A press by hand lights the tab and shows it to the
// phone's glass first; what the tab does follows after the next frame. A page fades in and settles, as the phone's own tabs do.
{const nav=document.querySelector('.app-nav'),TABS={navShelf:()=>libraryEl,navCal:()=>$i('calPanel'),navNotes:()=>$i('notesPanel')};let again=false;
 nav.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!(e.isTrusted||window.RWLAB)||again||!TABS[b.id]||!A()||!A().on)return;const p=TABS[b.id]();if(!p||!p.hidden)return;
   e.stopImmediatePropagation();e.preventDefault();for(const id in TABS){const t=$i(id);t&&t.classList.toggle('active',id===b.id)}try{if(window.RWNAV){RWNAV.give&&RWNAV.give();RWNAV.sync()}}catch(x){}
   requestAnimationFrame(()=>setTimeout(()=>{again=true;try{b.click()}finally{again=false}},0))},true);
 // (The shelf does not fade itself: it would have to be painted twice, once by itself and once more when it has come. A plain sheet of the wall's colour over it
 //  gives way instead.) What comes is drawn first and then moves, as in src/v98.js (play). v155: so it must be there to be seen from the first moment on: beginning at
 //  nothing (v154) meant an empty page between two pages, for as long as the first drawing took.
 const from=(an,end)=>{an.pause();A().caught(()=>{if(an.playState==='paused')an.play()});an.onfinish=an.oncancel=end},ease='cubic-bezier(.22,.8,.24,1)';let veil=null;
 for(const id in TABS){const p=TABS[id]();if(!p)continue;let was=p.hidden;new MutationObserver(()=>{if(p.hidden===was)return;was=p.hidden;const a=A();if(p===libraryEl&&was&&veil){veil.remove();veil=null}
   if(was||!a||!a.on||a.calm()||!root.classList.contains('rw-up'))return;
   if(p===libraryEl){const v=document.createElement('div');veil&&veil.remove();veil=v;v.className='sh-veil';v.setAttribute('aria-hidden','true');v.style.background=getComputedStyle(p).backgroundColor;document.body.append(v);from(v.animate([{opacity:.35},{opacity:0}],{duration:170,easing:ease,fill:'forwards'}),()=>{v.remove();if(veil===v)veil=null});return}
   const g=getComputedStyle(p).backgroundColor;root.style.background=g;from(p.animate([{opacity:.6,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:220,easing:ease}),()=>{if(root.style.backgroundColor===g)root.style.background=''})}).observe(p,{attributes:true,attributeFilter:['hidden']})}}

// ---------- the sound: made beforehand; the first touch only wakes it, once what was touched has moved ----------
{let room=null;const AB=window.AudioBuffer,AC=window.AudioContext||window.webkitAudioContext;
 const part=(d,a,b,len)=>{for(let i=a;i<b;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)*.5};
 I.add('sound0',()=>{if(!AC||audioCtx||!(sfxOn()||bgmPref()))return;audioCtx=new AC()});
 for(const k of [0,1,2,3])I.add('sound'+(k+1),()=>{const a=audioCtx;if(!a||!bgmPref()||BGM.ctx)return;const len=Math.round(a.sampleRate*1.6);if(!room)room=a.createBuffer(2,len,a.sampleRate);const d=room.getChannelData(k>>1),h=len>>1;part(d,k&1?h:0,k&1?len:h,len);if(k===3)room.full=true});
 I.add('sound5',()=>{if(audioCtx&&bgmPref()&&!BGM.ctx)bgmCtx()});
 const _bc=bgmCtx;bgmCtx=function(){if(BGM.ctx||!room||!room.full)return _bc.apply(this,arguments);const a=BGM.ctx=audioCtx,m=a.createGain();m.gain.value=0;const comp=a.createDynamicsCompressor();comp.threshold.value=-24;comp.ratio.value=3;m.connect(comp).connect(a.destination);BGM.master=m;
   const rv=a.createConvolver();rv.buffer=room;const rg=a.createGain();rg.gain.value=.35;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;rv.connect(lp).connect(rg).connect(m);BGM.verb=rv;return a}}

// ---------- a cover in the tone of its spine: worked out beforehand, by two washes of colour instead of a sum for every pixel ----------
const TONE=new Map(),C2=(w,h,soft)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',soft?{willReadFrequently:true}:undefined)]};
const mean=im=>{const L=96,W=im.naturalWidth,H=im.naturalHeight,k=L/Math.max(W,H),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k)),[c,g]=C2(w,h,true);g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data;c.width=0;let r=0,q=0,b=0,n=0;for(let y=Math.round(h*.1);y<h*.9;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;r+=d[o];q+=d[o+1];b+=d[o+2];n++}return n?[r/n,q/n,b/n]:[128,128,128]};
const toneKey=(b,id)=>b.id+':'+id+':'+b[id].length+':'+b.spine.length,plain=s=>!s||String(s).startsWith('<');
// a shop's picture, and what the app drew itself, are shown as they are (src/v67.js)
const asIs=(b,id)=>plain(b[id])||plain(b.spine)||b.src==='y24'||!!b.dsig||!!b.fdrawn;
async function tone(b,id){const src=b[id],[ci,si]=await Promise.all([pic(src),pic(b.spine)]);if(!ci||!si)return null;const cm=mean(ci),sm=mean(si),gain=[0,1,2].map(k=>Math.max(.75,Math.min(1.25,(sm[k]+8)/(cm[k]+8))));if(gain.every(g=>Math.abs(g-1)<.04))return src;
  const W=Math.min(1000,ci.naturalWidth),H=Math.round(ci.naturalHeight*W/ci.naturalWidth),[c,g]=C2(W,H);g.drawImage(ci,0,0,W,H);const hex=v=>Math.round(Math.max(0,Math.min(255,v)));
  if(gain.some(v=>v<1)){g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${gain.map(v=>hex(255*Math.min(1,v))).join()})`;g.fillRect(0,0,W,H)}
  if(gain.some(v=>v>1)){g.globalCompositeOperation='color-dodge';g.fillStyle=`rgb(${gain.map(v=>hex(255*(1-1/Math.max(1,v)))).join()})`;g.fillRect(0,0,W,H)}
  g.globalCompositeOperation='source-over';await nap(0);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));c.width=c.height=0;if(!blob)return null;const u=URL.createObjectURL(blob),im=await pic(u);
  // a canvas that iOS has emptied must not come up as a black cover
  if(!im)return null;const [t,q]=C2(16,16,true);q.drawImage(im,0,0,16,16);const d=q.getImageData(0,0,16,16).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<9)dark++;t.width=0;if(dark>200){URL.revokeObjectURL(u);return null}return u}
const ready=(b,id)=>{if(asIs(b,id))return Promise.resolve(null);const k=toneKey(b,id);let p=TONE.get(k);if(p){TONE.delete(k);TONE.set(k,p);return p}
  p=tone(b,id).catch(()=>null);p.then(u=>{p.done=true;p.u=u});TONE.set(k,p);if(TONE.size>72){const [o,q]=TONE.entries().next().value;TONE.delete(o);q.then(u=>{if(u&&u.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(u),60000)})}return p};
// known already → at once; not yet → after the book has come to rest, not while it is moving
harmonizeCover=async function(b,id){if(asIs(b,id))return null;const p=TONE.get(toneKey(b,id));if(p)return p;for(let i=0;i<30&&document.querySelector('.ap-flight');i++)await nap(90);await nap(120);if(current!==b)return null;return ready(b,id)};
S.tone=ready;
// the address an open book shows on a face; and the pictures of the books that can be pressed now, held ready
S.shown=(b,id)=>{const src=b&&b[id];if(plain(src))return src;if(id!=='spine'&&!asIs(b,id)){const p=TONE.get(toneKey(b,id));if(p&&p.done&&p.u&&p.u!==src)return p.u}return RWU(src,1)};
const HELD=new Map(),hold=(k,L)=>{HELD.delete(k);HELD.set(k,L.filter(u=>u&&!plain(u)).map(u=>{const im=new Image();im.src=u;im.decode&&im.decode().catch(()=>{});return im}));if(HELD.size>12)HELD.delete(HELD.keys().next().value)};
S.near=(L,ms)=>Promise.race([Promise.all(L.filter(u=>u&&!plain(u)).map(u=>pic(RWU(u)))),nap(ms)]);
// a diary's bare board is painted once, not at every opening
{const _cf=composeFace,B=new Map();composeFace=function(face,f,title){if(face!=='back'||title||!f||f.img||f.title!==false)return _cf.apply(this,arguments);const k=JSON.stringify(f);let p=B.get(k);if(!p){p=Promise.resolve(_cf.apply(this,arguments));B.set(k,p);p.then(u=>{if(!u)B.delete(k)},()=>B.delete(k));if(B.size>24)B.delete(B.keys().next().value)}return p}}
// a cover whose tone is known goes on the open book at once, instead of after the untoned one
{const _f=face;face=function(id,src){const b=current;if(b&&src&&(id==='front'||id==='back')&&src===b[id]&&!asIs(b,id)){const p=TONE.get(toneKey(b,id));if(p&&p.done&&p.u&&p.u!==src)return _f(id,p.u)}return _f.apply(this,arguments)}}

// ---------- the little bookcase of 꾸미기 ----------
// It was made of 210 faces, and every one is a layer of its own for the phone: 0.7 s to set them up when the sheet opened (iPhone simulator), and all of them
// to be sorted by depth for every picture while it turns. Of the back only one board is ever seen, and nothing of what stands against
// something else; and faces that lie in one plane (the front of the case, the spines of a bay) are one layer with flat pieces on it. That leaves about 80.
if(typeof buildCaseModel==='function')buildCaseModel=function(){const R=$i('case3d');if(!R||R.childElementCount)return;const {W,H,D,t}=CASE,B=caseBoxes(),L=[];
  const look=(f,cls,w,h,sh,color)=>{f.className='cf '+cls;f.style.width=w+'px';f.style.height=h+'px';f.style.setProperty('--sh',sh>0?`rgba(10,5,2,${sh})`:`rgba(255,250,240,${-sh})`);if(color)f.style.backgroundColor=color;return f};
  const put=(b,w,h,turn,sh)=>{const f=look(document.createElement('i'),b.cls,w,h,sh,b.color);f.style.marginLeft=-w/2+'px';f.style.marginTop=-h/2+'px';f.style.transform=`translate3d(${b.x+b.w/2-W/2}px,${b.y+b.h/2-H/2}px,${b.z+b.d/2-D/2}px) ${turn}`;L.push(f)};
  const side={right:b=>put(b,b.d,b.h,`rotateY(90deg) translateZ(${b.w/2}px)`,.28),left:b=>put(b,b.d,b.h,`rotateY(-90deg) translateZ(${b.w/2}px)`,.28),top:b=>put(b,b.w,b.d,`rotateX(90deg) translateZ(${b.h/2}px)`,-.08),foot:b=>put(b,b.w,b.d,`rotateX(-90deg) translateZ(${b.h/2}px)`,.55)};
  // several fronts in one plane: a plain sheet at that depth, the pieces laid on it
  const sheet=(P,x,y,w,h,z)=>{const s=document.createElement('i');s.className='cs';s.style.cssText=`width:${w}px;height:${h}px;transform:translate3d(${x-W/2}px,${y-H/2}px,${z-D/2}px)`;for(const b of P){const f=look(document.createElement('i'),b.cls,b.w,b.h,0,b.color);f.style.left=b.x-x+'px';f.style.top=b.y-y+'px';if(b.src)f.style.background=`linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.08) 28%,rgba(0,0,0,0) 62%,rgba(0,0,0,.24)),url("${b.src}") center/100% 100%`;s.append(f)}L.push(s)};
  const wood=B.filter(b=>b.cls==='frame'),books=B.filter(b=>b.cls==='book');
  for(const b of B)if(b.cls==='back')put(b,b.w,b.h,`translateZ(${b.d/2}px)`,0);
  for(const b of wood){const up=b.h>b.w,edge=b.x===0||b.x+b.w===W;if(up){side.left(b);side.right(b);if(edge){side.top(b);side.foot(b)}}else{side.top(b);side.foot(b)}}
  const bays=new Map();books.forEach((b,i)=>{const p=books[i-1],n=books[i+1],by=(q,gap)=>q&&Math.abs(q.y+q.h-b.y-b.h)<.01&&gap<1.2&&q.h>=b.h-.3;   // (a neighbour that hides this side)
    const k=Math.round(b.y+b.h)+(b.x<W/2?'l':'r');(bays.get(k)||bays.set(k,[]).get(k)).push(b);side.top(b.page?{...b,color:b.page}:b);if(!by(n,n?n.x-b.x-b.w:9))side.right(b);if(p&&p.x<b.x&&Math.abs(p.y+p.h-b.y-b.h)<.01&&(p.x<W/2)===(b.x<W/2)&&!by(p,b.x-p.x-p.w))side.left(b)});
  for(const P of bays.values()){const x=P[0].x,y=Math.min(...P.map(b=>b.y)),e=P[P.length-1];sheet(P,x,y,e.x+e.w-x,e.y+e.h-y,P[0].z+P[0].d)}
  sheet(wood,0,0,W,H,D);
  // (v157: and it can be turned all the way round now: the back of it, one board over all)
  {const f=look(document.createElement('i'),'frame',W,H,.34);f.style.marginLeft=-W/2+'px';f.style.marginTop=-H/2+'px';f.style.transform=`rotateY(180deg) translateZ(${D/2}px)`;L.push(f)}
  R.append(...L)};

// ---------- small covers for 달력 and 기록 (they unpacked every cover at its full size) ----------
const TH=new Map(),thKey=(b,id='front')=>b.id+':'+id+':'+b[id].length;
async function small(b,id){const im=await pic(b[id]);if(!im)return null;const k=Math.min(1,232/im.naturalWidth),[c,g]=C2(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k)));g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));c.width=c.height=0;return blob&&blob.size>300?URL.createObjectURL(blob):null}
// (A picture asked for by an address alone comes a moment later, also when it lies in memory: on the iPhone simulator the days of 달력 stood grey first.
//  While the picture itself is held, the page finds it at once.)
let held=0;const url=k=>{const o=TH.get(k);return o?o.u:null};
window.RWSMALL={get:(b,id='front')=>!b||plain(b[id])?null:url(thKey(b,id)),async make(b,id='front'){if(plain(b[id]))return null;const k=thKey(b,id);if(TH.has(k))return url(k);const u=await small(b,id);if(u){for(const o of [...TH.keys()])if(o.startsWith(b.id+':'+id+':')&&o!==k){URL.revokeObjectURL(url(o));TH.delete(o)}
  TH.set(k,{u,im:held<90?(held++,await pic(u)):null})}return u}};

// ---------- what has never been shown is laid out once beforehand, unseen ----------
// (The letters of each size are looked up the first time they are used. On the iPhone simulator the first book that was opened waited 1.5 s for that alone.)
let fitted=false;function fit(){if(fitted)return;fitted=true;
  const once=(e,shape,f)=>{if(!e||getComputedStyle(e).display!=='none')return;const s=e.style,d=s.getPropertyValue('display'),p=s.getPropertyPriority('display'),v=s.visibility;s.setProperty('display',shape,'important');s.visibility='hidden';let back=null;try{back=f&&f();e.offsetHeight}finally{back&&back();s.removeProperty('display');if(d)s.setProperty('display',d,p);s.visibility=v}};
  I.add('fit1',()=>once(modal,'block',()=>{const t=$i('bookTitle'),was=t.textContent;t.textContent='책일기 Aa1';return ()=>{t.textContent=was}}));
  I.add('fit2',()=>once($i('styleSheet'),'block'));I.add('fit3',()=>once($i('settings'),'grid'));I.add('fit4',()=>once($i('addMenu'),'block'));I.add('fit5',()=>once($i('diaryMaker'),'flex'))}   // (v156: 일기장 만들기 as well)

// ---------- what is made ready, and in which order: what can be pressed on this screen first ----------
function prepare(){if(!window.RWREADY||!woodGL&&woodGL!==false)return;const H=innerHeight,seen=b=>{const e=bookButtons[b.id];if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<H};
  const all=liveBooks().filter(b=>!plain(b.front)),A1=all.filter(seen),B1=all.filter(b=>!A1.includes(b)),want=(b,i)=>{try{const t=window.RWTINT;if(t&&!t.saved()[t.keyOf(b)]&&!(window.RWLIVE&&RWLIVE.is(b)))I.add('tint'+b.id,()=>t.of(b))}catch(e){}if(!asIs(b,'front'))I.add('tone'+b.id+'f',()=>ready(b,'front'));if(!asIs(b,'back'))I.add('tone'+b.id+'b',()=>ready(b,'back'));if(i<9)I.add('face'+b.id,()=>{S.shown(b,'back');hold(b.id,[S.shown(b,'front'),S.shown(b,'spine')])})},
    diary=b=>I.add('face'+b.id,async()=>{const f=b.diary&&b.diary.faces&&b.diary.faces.front;if(f)RWU(await composeFace('back',{...f,img:null,title:false},''));for(const id of ['front','back'])if(!plain(b[id]))RWU(b[id]);if(window.RWCV&&RWCV.band&&!plain(b.spine))RWCV.band(b.spine);try{await dyFontsReady(styleOf(b))}catch(e){}
      // (v155: and its entries are laid out on their pages, a few at a time; that was done for all of them when it was opened)
      const E=(b.diary&&b.diary.entries||[]).slice(-120);for(let i=0;i<E.length;i+=8)I.add('pages'+b.id+'.'+i,()=>{const was=LS;useStyle(styleOf(b));try{for(const e of E.slice(i,i+8))layoutEntry(e)}finally{useStyle(was)}})});
  I.drop('tone');I.drop('small');I.drop('face');I.drop('pages');I.drop('tint');I.add('sheet',()=>{if($i('styleSheet').hidden&&!$i('styleList').childElementCount)try{renderStyleSheet()}catch(e){}});fit();foresee();
  for(const b of liveBooks().filter(b=>b.diary&&seen(b)).slice(0,6))diary(b);A1.slice(0,8).forEach(want);for(const b of A1.slice(0,40)){if(!TH.has(thKey(b)))I.add('small'+b.id,()=>window.RWSMALL.make(b));if(!plain(b.back)&&!TH.has(thKey(b,'back')))I.add('small'+b.id+'b',()=>window.RWSMALL.make(b,'back'))}A1.slice(8,24).forEach((b,i)=>want(b,i+8));
  for(const b of [...A1.slice(40),...B1].slice(0,220))if(!TH.has(thKey(b)))I.add('small'+b.id,()=>window.RWSMALL.make(b))}
S.prepare=prepare;let pt=0;const later=ms=>{clearTimeout(pt);pt=setTimeout(prepare,ms)};
{const w=setInterval(()=>{if(window.RWREADY){clearInterval(w);later(1600)}},300)}
{const _pn=placeNew;placeNew=async function(){const r=await _pn.apply(this,arguments);later(2500);return r}}
{const _al=applyLook;applyLook=function(){const r=_al.apply(this,arguments);later(2500);return r}}
})();
