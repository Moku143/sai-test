// ===== v174 — a book is a real book: it does not stand well by itself (src/NOTES.md, v174) =====
// 사용자(12월 30일 15:52, 1.0 (355)): "세울 이유가 없다니까 책은 혼자 잘 서있지 않아 … 진짜 책이라고 생각하고 물리법칙을 완벽하게 넣어줘".
// Until now a book let go by a hand that had come to rest was not let go at all: it was set, exactly upright and without any movement, at the place the shelf had
// worked out for it (applyPlan: "gentle"), and so even a book 8 wide and 252 tall stood alone like a post. A hand does not do that. Now such a book is let go as
// a hand lets go: with the little turn a hand always leaves it. Whether it stands is then the engine's business and comes out of the book's own shape —
// measured with this engine, a lone book falls from a turn of 0.16 rad/s if it is 8 thick, 0.30 if 14, 0.61 if 24, 0.85 if 38.
//   · a hand that has just stopped leaves a turn of 0.30 … 0.65 rad/s: books up to 17 thick fall, 20 … 24 mostly stand, thicker ones stand
//   · a hand that has been held still for about a second leaves 0.06 … 0.20: all but the very thinnest stand ("세울려면 천천히 고도의 집중으로")
//   · the book falls the way it was going (what is left of the hand's swing, else its speed, else the way it last moved), and leans on what it meets
//   · between two neighbours it cannot turn and stays; a book that already rests against something is left as it lies
// A hand that is still moving throws the book as before (that part of the base page is untouched).
(()=>{
const H=window.RWHAND={rnd:Math.random,last:{},off:false};
let ax=0,ay=0,tStill=0,lastDir=0,far=0,sx=0,sy=0,t0=0,up=null;
rowsEl.addEventListener('pointerdown',e=>{const d=shelfDrag;if(d&&d.pointerId===e.pointerId&&!d.active){t0=e.timeStamp||performance.now();far=0;sx=ax=e.clientX;sy=ay=e.clientY;tStill=t0;lastDir=0}});
addEventListener('pointermove',e=>{const d=shelfDrag;if(!d||e.pointerId!==d.pointerId)return;far=Math.max(far,Math.hypot(e.clientX-sx,e.clientY-sy));
  const dx=e.clientX-ax,dy=e.clientY-ay;if(Math.hypot(dx,dy)>4){if(Math.abs(dx)>1.5)lastDir=Math.sign(dx);ax=e.clientX;ay=e.clientY;tStill=e.timeStamp||performance.now()}},true);
addEventListener('pointerup',e=>{up=e},true);
const upTime=d=>{const ev=window.event&&window.event.type==='pointerup'?window.event:up&&d&&up.pointerId===d.pointerId&&performance.now()-up.timeStamp<1500?up:null;return ev&&ev.timeStamp||performance.now()};
// how carefully it was let go: 0 = the hand had only just stopped … 1 = it had been still for 0.9 s
H.care=d=>Math.max(0,Math.min(1,((upTime(d)-tStill)/1000-.15)/.75));
// the book as the hand leaves it: st is where the shelf would have stood it (upright); it gets the turn of the hand about its foot, and keeps the hand's speed
H.letGo=(d,st,a,vx)=>{if(H.off||Math.abs(st.a||0)>.06)return;
  const hh=bh0(d.id)/2/PX,c=H.care(d),u=H.rnd(),dir=Math.abs(a)>.01?Math.sign(a):Math.abs(vx)>.05?-Math.sign(vx):lastDir?-lastDir:(H.rnd()<.5?-1:1);
  const om=(1-c)*(.30+.35*u)+c*(.06+.14*u)+Math.min(.36,Math.abs(a)*3);
  st.va=dir*om;st.vx=vx-dir*om*hh;H.last={care:+c.toFixed(2),turn:+(dir*om).toFixed(3),still:Math.round(upTime(d)-tStill)}};
// A book picked up and put down where it was (the finger went nowhere) is the same book in the same place: it is not stood up, and not let fall.
// (Before, a leaning book that was only touched a little long came back upright: "세울 이유가 없다니까".)
const inset=(id,o,k)=>{const hw=Math.max(.5,bw0(id)/2-k),hh=Math.max(.5,bh0(id)/2-k),c=Math.cos(o.a),s=Math.sin(o.a);return [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([p,q])=>[o.x+p*c-q*s,o.y+p*s+q*c])};
const sd0=setDown;
setDown=function(d,bi,xc,a,vx,wobble){
  if(!wobble&&d&&d.orig&&bi===d.orig.bay&&xc===d.orig.x){const w=worldFor(bi),P=inset(d.id,d.orig,1.2);let free=true;
    for(const b of w.bodies.values())if(outlineOf(b).some(Q=>convexOverlap(P,Q))){free=false;break}
    if(free){w.preview=null;w.returning=false;w.disp=new Map();addBook(w,d.id,{...d.orig},false);place.set(d.id,{...d.orig});placeDom();bayEl(bi).append(d.source);drawWorld(w);return true}}
  return sd0.apply(this,arguments)};
const f0=finishShelfMove;                      // (v120.js has wrapped it for the tap; this goes round that)
finishShelfMove=function(cancel){const d=shelfDrag;if(!(d&&d.active&&!cancel&&far<=10&&!H.off))return f0.apply(this,arguments);
  if(d.type==='touch'&&window.RWTAP&&far<=RWTAP.STILL&&upTime(d)-t0<=RWTAP.TAP)return f0.apply(this,arguments); // a tap: the book opens (v120.js)
  H.last={back:true};return f0.call(this,true)};
// A book the reader adds is put on the shelf by a hand as well: it comes to lean on the nearest thing (the post or the row), if it is thin enough to fall.
// (Not at the start of the app, and not when many are shelved in one go.)
const p0=placeNew;let lastNew=0;
placeNew=async function(b){const bi=await p0.apply(this,arguments);try{const now=performance.now(),bulk=now-lastNew<400;lastNew=now;
  if(bi>=0&&!bulk&&!H.off){const [w,body]=bodyOf(b.id);if(body&&Math.abs(body.getAngle())<.06){const [lo,hi]=spanOf(body),c=body.getPosition().x*PX;let L=0,R=baseW()-1;
    for(const [id,o] of w.bodies){if(id===b.id)continue;const [l,h]=spanOf(o);if(o.getPosition().x*PX<c)L=Math.max(L,h);else R=Math.min(R,l)}
    const gl=lo-L,gr=R-hi,dir=gl<gr?1:-1,om=.32+.2*H.rnd(),hh=bh0(b.id)/2/PX;
    if(Math.min(gl,gr)>.8){body.setAngularVelocity(dir*om);body.setLinearVelocity({x:-dir*om*hh,y:0});body.setAwake(true);wakePhysics();H.last={fresh:true,turn:+(dir*om).toFixed(3)}}}}}catch(e){console.warn('new book',e)}
  return bi};
})();

// ===== v174 — a thin book can be taken hold of =====
// 사용자: "터치를 좀 더 잘되게 해줘야할듯 얇은책은 잡는게 잘 안된다". A book 8 thick is 5 points wide on the phone, and only a touch on those 5 points took it.
// Now a touch means the book whose spine it is nearest to: every book counts as at least 24 points wide (12 to each side of its middle line, 4 more if nothing
// else is nearer, 10 above and below), leaning and lying books along their own direction. Between two books the line runs halfway between their middles,
// and a book thinner than 12 points gets up to 3.5 points more of each neighbour: a 5-point book between two 11-point ones is taken on about 11.5 points,
// they on about 8 each. A mouse still has to point at the book itself.
(()=>{
const MIN=12,SLOP=4,UP=10;let pick=null;
window.RWPICK=e=>{const direct=e.target&&e.target.closest?e.target.closest('.book-slot'):null;
  if(e.pointerType!=='touch'||(e.target.closest&&e.target.closest('button:not(.book-slot),a,input,label,select,textarea')))return direct;
  const x=e.clientX,y=e.clientY,s=lib.s*(typeof ZM!=='undefined'&&ZM.z||1);let best=null,bs=Infinity;
  for(const w of phys.worlds.values())for(const [id,b] of w.bodies){const el=bookButtons[id];if(!el||!el.isConnected||el.classList.contains('sorting-source'))continue;
    const r=el.getBoundingClientRect();if(x<r.left-MIN-SLOP-UP||x>r.right+MIN+SLOP+UP||y<r.top-MIN-SLOP-UP||y>r.bottom+MIN+SLOP+UP)continue;
    const th=-b.getAngle(),c=Math.cos(th),sn=Math.sin(th),dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2),u=dx*c+dy*sn,v=-dx*sn+dy*c,hw=bw0(id)*s/2,hh=bh0(id)*s/2;
    const over=Math.max(0,Math.abs(v)-hh);if(over>UP)continue;const reach=Math.abs(u)-Math.max(hw,MIN)+over*1.2;if(reach>SLOP)continue;const sc=reach-Math.max(0,6-hw);if(sc<bs){bs=sc;best=el}}
  const el=best||direct;pick=el&&el!==direct?{el,t:performance.now()}:null;return el};
// the tap that follows goes to the same book (the phone itself would give it to whatever lies exactly under the finger)
rowsEl.addEventListener('click',e=>{const p=pick;pick=null;if(!p||!e.isTrusted||performance.now()-p.t>1500)return;
  if(e.target.closest('.book-slot')===p.el||e.target.closest('button:not(.book-slot),a,input,label'))return;
  e.stopPropagation();e.preventDefault();const id=Number(p.el.dataset.bookId),b=books[id];if(!b||b.gone)return;
  if(Date.now()-lastShelfDrop<650&&id===lastDropId)return;openBook(b,p.el)},true);
})();

// (the 꾸미기 sheet is 2px wider inside than it shows — src/v121.css; should anything move it sideways all the same, it goes back at once)
(()=>{const P=document.getElementById('styleSheet');if(P)P.addEventListener('scroll',()=>{if(P.scrollLeft)P.scrollLeft=0},{passive:true})})();

// The bookcase in 3D on the 꾸미기 sheet now lets a stroke up or down through to the sheet (src/v121.css). So that such a stroke does not also tip the model:
// it starts to turn only once the finger has gone 6px, and a stroke the phone takes away for scrolling leaves it exactly as it stood.
(()=>{const st=document.getElementById('caseStage');if(!st||typeof caseModel==='undefined')return;let was=null,sx=0,sy=0,on=false;
st.addEventListener('pointerdown',e=>{was=[caseModel.pitch,caseModel.yaw];sx=e.clientX;sy=e.clientY;on=e.pointerType!=='touch'},true);
st.addEventListener('pointermove',e=>{if(!was||on)return;if(Math.hypot(e.clientX-sx,e.clientY-sy)<6){e.stopImmediatePropagation();return}on=true},true);
st.addEventListener('pointercancel',()=>{const w=was,m=caseModel;was=null;if(!w)return;queueMicrotask(()=>{try{m.go&&m.go.stop&&m.go.stop()}catch(e){}m.drag=null;m.pitch=w[0];m.yaw=w[1]})},true);
st.addEventListener('pointerup',()=>{was=null},true);
})();

// ===== v174 — the calendar: a stroke to the side goes to the next month or the one before =====
// 사용자: "달력도 좌우 스크롤로 다음달 전달로 넘어가게 해주고". The month follows the finger; let go past a quarter of the way (or with a flick) it goes on and the
// neighbouring month comes in from the other side, otherwise it comes back. Strokes up and down scroll as before. In languages written from the right the
// directions are the other way round, as the two arrows already are.
(()=>{
const cal=document.getElementById('calPanel');if(!cal)return;let s=null,swiped=0,busy=false;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,grid=()=>cal.querySelector('.cal-grid');
const put=(g,dx)=>{if(g){g.style.transform=dx?`translateX(${dx.toFixed(1)}px)`:'';g.style.opacity=dx?String(Math.max(.25,1-Math.abs(dx)/420)):''}};
const turn=async(dir,from)=>{const btn=cal.querySelector(`.cal-nav[data-d="${dir}"]`);if(!btn||busy)return;busy=true;const rtl=getComputedStyle(cal).direction==='rtl',out=(dir>0)!==rtl?-1:1,w=cal.clientWidth;
  try{const g=grid();if(g&&!calm()){await g.animate([{transform:`translateX(${from}px)`,opacity:Math.max(.25,1-Math.abs(from)/420)},{transform:`translateX(${out*w*.42}px)`,opacity:0}],{duration:130,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.catch(()=>{})}
    btn.click();const n=grid();if(n){put(n,0);if(!calm())await n.animate([{transform:`translateX(${-out*w*.3}px)`,opacity:0},{transform:'translateX(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'}).finished.catch(()=>{})}}
  finally{busy=false}};
window.RWCALTURN=turn;
cal.addEventListener('pointerdown',e=>{if(busy||(e.pointerType==='mouse'&&e.button)||e.target.closest('input,textarea,select'))return;s={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,go:false,dx:0}});
cal.addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;
  if(!s.go){if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.3){s.go=true;try{cal.setPointerCapture(e.pointerId)}catch(err){}}else if(Math.abs(dy)>9){s=null;return}}
  if(s.go){s.dx=dx;put(grid(),dx*.85)}});
const end=(e,cancel)=>{if(!s||e.pointerId!==s.id)return;const q=s;s=null;if(!q.go)return;swiped=performance.now();
  const dt=Math.max(1,e.timeStamp-q.t),fast=Math.abs(q.dx)/dt>.45&&Math.abs(q.dx)>24,far=Math.abs(q.dx)>cal.clientWidth*.25,rtl=getComputedStyle(cal).direction==='rtl';
  if(!cancel&&(fast||far)){turn((q.dx<0)!==rtl?1:-1,q.dx*.85)}
  else{const g=grid();if(g){if(calm())put(g,0);else{const a=g.animate([{transform:`translateX(${(q.dx*.85).toFixed(1)}px)`},{transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});put(g,0);a.finished.catch(()=>{})}}}};
cal.addEventListener('pointerup',e=>end(e,false));cal.addEventListener('pointercancel',e=>end(e,true));
// the day under the finger is not chosen by a stroke
cal.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-swiped<350){e.stopPropagation();e.preventDefault()}},true);
})();
