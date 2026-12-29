
// ===== v147 — 애플식 움직임과 글자 =====
// 사용자: "오픈 소스에 apple-design이라는 스킬 있다던데 한 번 적용해봐 해보고 비교해보자 어떻게 다른지", then, having seen both side by side:
// "애플이 좋네 애플로 맞춰줘". The skill (Emil Kowalski, MIT) puts Apple's talks into rules: answer on the press, follow the finger
// exactly, let every movement be caught and turned round, go on at the finger's own speed, aim at where a flick would come to
// rest, resist softly at the ends, leave the way you came. What the app did against those rules, as measured before:
//   - a turning page took no touch until it had landed, and its end was decided by "more than 45 %" and run on a clock;
//   - pulling past the first or the last page did nothing;
//   - a sheet could not be pulled down, and vanished instead of leaving;
//   - a closed book was simply gone; it came from its place on the shelf and did not go back there;
//   - the 3D book stopped dead when it was let go.
// Someone who has asked the phone for less motion gets none of the movement (calm()); then the old code below still runs.
(()=>{
const root=document.documentElement,$i=i=>document.getElementById(i);root.classList.add('ap');try{localStorage.removeItem('rw-feel')}catch(e){}
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const now=()=>performance.now();
const A=window.RWAP={get on(){return root.classList.contains('ap')}};

// ---------- a spring, as Apple describes one: damping ratio and response in seconds ----------
// Its place and speed are known at every moment, so it can be caught, aimed elsewhere, or start at a finger's speed.
class Spring{
  constructor(x,o={}){this.z=1;this.r=.4;this.to=x;this.x0=x;this.v0=0;this.t0=now();Object.assign(this,o)}
  at(t=now()){const s=Math.max(0,(t-this.t0)/1000),w=2*Math.PI/this.r,z=Math.min(1,this.z),y=this.x0-this.to,v=this.v0;
    if(z<.9999){const d=w*Math.sqrt(1-z*z),e=Math.exp(-z*w*s),c=Math.cos(d*s),n=Math.sin(d*s),b=(v+z*w*y)/d;return {x:this.to+e*(y*c+b*n),v:e*((b*d-z*w*y)*c-(y*d+z*w*b)*n)}}
    const e=Math.exp(-w*s),b=v+w*y;return {x:this.to+e*(y+b*s),v:e*(b-w*(y+b*s))}}
  aim(to,v,o={}){const n=now(),c=this.at(n);this.x0=c.x;this.v0=v==null?c.v:v;this.to=to;this.t0=n;Object.assign(this,o);return this}
}
// runs one spring (or several), a frame at a time, until it rests; stop() leaves everything where it is
function run(sp,draw,rest,eps=.4){let raf=0,live=true;const step=t=>{if(!live)return;const n=now(),c=sp.at(n);
    if(Math.abs(c.x-sp.to)<eps&&Math.abs(c.v)<eps*12){live=false;draw(sp.to,0);rest&&rest();return}
    if(draw(c.x,c.v)===false){live=false;return}raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);return {stop(){if(live){live=false;cancelAnimationFrame(raf)}return sp.at()},get live(){return live}}}
// The same spring, played by the phone itself: its whole course is worked out beforehand and handed over as key frames, so
// the page is not asked for every frame. (Scaling a book by hand stopped the page for half a minute on the iPhone simulator:
// WebKit draws the pictures anew at every new size.) It can be stopped anywhere; then it says where it was, and how fast.
// parts: [element, x → styles, options]
// (calls back when what was changed has been drawn: at the second frame, or, if that one was held up, at the first that comes in time again)
const caught=(f,from=now(),last=0)=>requestAnimationFrame(()=>{const n=now();if(!last||n-last>42&&n-from<700)caught(f,from,n);else f()});A.caught=caught;
function play(sp,parts,rest,eps=.4){const X=[];for(let i=0;i<150;i++){const c=sp.at(sp.t0+i*1000/60);X.push(c.x);if(i>2&&Math.abs(c.x-sp.to)<eps&&Math.abs(c.v)<eps*12)break}X.push(sp.to);
  const dur=(X.length-1)*1000/60,an=parts.map(([e,f,o])=>e.animate(X.map(f),{duration:dur,easing:'linear',fill:'both',...o}));let live=true,raf=0,last=null,wc=null;
  // v154: from rest, what is to move is drawn first, where it stands, and sets out in the frame after that. (The clock used to run from the press on. When the
  // first picture of a sheet or a book took its time, the movement was half over, or all of it, before anything was to be seen: a jump instead of a slide.)
  if(Math.abs(sp.v0)<Math.abs(sp.to-sp.x0)*.2){wc=parts.map(([e,f,o])=>{if(o)return null;const k=Object.keys(f(sp.x0)),w=e.style.willChange,c=[k.some(q=>/^(transform|translate|scale|rotate)$/.test(q))&&'transform',k.includes('opacity')&&'opacity'].filter(Boolean).join(', ');if(c)e.style.willChange=c;return w});for(const a of an)a.pause();caught(()=>{if(live)an.forEach(a=>a.play())})}
  const put=x=>parts.forEach(([e,f,o],i)=>{if(!o)Object.assign(e.style,f(x));if(wc&&wc[i]!=null)e.style.willChange=wc[i];an[i].cancel()}),at=()=>last||sp.at(sp.t0+Math.min(dur,+an[0].currentTime||0));
  const watch=()=>{if(!live)return;if(an[0].playState==='finished'||(+an[0].currentTime||0)>=dur-.5){live=false;last={x:sp.to,v:0};put(sp.to);rest&&rest();return}raf=requestAnimationFrame(watch)};raf=requestAnimationFrame(watch);
  return {stop(){const c=at();if(live){live=false;last=c;cancelAnimationFrame(raf);put(c.x)}return c},at,get live(){return live}}}
// where a flick comes to rest (Designing Fluid Interfaces), and how an end gives way
const project=(v,d=.998)=>v/1000*d/(1-d);
const rubber=(o,dim,c=.55)=>o*dim*c/(dim+c*Math.abs(o));
// the speed of a finger over its last moments, px/s; a finger that rested before letting go has none
class Trail{constructor(){this.h=[]}add(x,y,t){this.h.push([t,x,y]);while(this.h.length>2&&t-this.h[0][0]>90)this.h.shift()}
  speed(t){const h=this.h,b=h[h.length-1];if(h.length<2||t-b[0]>70)return [0,0];const a=h[0],d=Math.max(8,b[0]-a[0]);return [(b[1]-a[1])/d*1000,(b[2]-a[2])/d*1000]}}
// a tick under the finger, only where something lands (the app's own native part; silent elsewhere)
const tick=kind=>{try{const C=window.Capacitor;if(SAI_APP&&C&&C.nativePromise)C.nativePromise('BookScan','tap',{kind}).catch(()=>{})}catch(e){}};
Object.assign(A,{Spring,run,play,project,rubber,Trail,tick,calm});

// ================= pages =================
// A leaf goes as far as the hand goes, and at the hand's own speed; let go, it goes on at that speed and comes down on the side
// its flick would reach. It can be caught at any moment, pulled back, or passed by the next flick; nothing waits for it to land.
// (v157, 사용자: "책 표지 잡고 넘길때 앞 표지 속도가 너무 빠른데 이 누르는 사람의 속도에 맞춰서 관성 맞춰줘 지금은 혼자 빠르다". Until then the point of the
//  paper under the finger was kept under it. That sounds right and is not: a board lying flat has to swing up a long way before its edge comes
//  any nearer to the hinge, and coming nearer to the eye it even grows outward first. After 5 px of the finger the front cover stood at 38 degrees,
//  after 40 at 68. The angle now follows the way the finger has gone, evenly from the first pixel to the last; at both ends and
//  half way over, the finger is on the very spot of the paper it took.)
const st=$i('dvStage'),book=$i('dvBook'),back=$i('dvBack');if(!st||!book||!back||typeof dvPrepare!=='function')return;
const P=2200;let T=null,go=null,sp=null,H=null,B=null;
function place(T,p,L){                                  // screen x of a point of the leaf, L (page units) from its hinge
  const a=(T.start+(T.end-T.start)*p)*Math.PI/180,s=T.gc.s,left=T.leaf.classList.contains('dy-l'),two=T.gc.two,hinge=two?0:(left?1:-1)*DY.PW/2;
  const z=L*Math.abs(Math.sin(a))+1.5+(T.cover?0:9*Math.sin(p*Math.PI)),x=hinge+(left?-1:1)*L*Math.cos(a);return (T.slide?T.slide(p):0)+s*x*P/(P-z)}
const flatX=(T,p)=>-T.dir*p*T.w;
const at=(T,p,L)=>T.flat?flatX(T,p):place(T,p,L);
// how far the finger goes for the whole turn: as far as the spot it holds travels over the screen, but never less than two thirds of the screen
// (one page at a time: the leaf stands on its edge when the finger has gone from there to the spine)
const reach=(T,L)=>T.flat?T.w:T.thin?T.sweep/90*L*T.gc.s:Math.max(innerWidth*.66,Math.abs(at(T,1,L)-at(T,0,L)));
// What a board or a sheet does once it is let go: it starts at the very speed the hand gave it, is carried on at about that speed (not slower than
// it would sink by itself, not faster than the air lets a sheet go), and comes down softly. (A spring drew it over at up to 720 degrees a
// second, however slowly it had been moved.) x 0…1 through the turn, v in turns a second.
class Fall{constructor(x,to,v,go,o={}){this.x=x;this.v=v||0;this.to=to;this.go=go;this.ease=.16;this.soft=.1;this.t=now();Object.assign(this,o)}
  at(t=now()){let d=Math.min(.6,Math.max(0,(t-this.t)/1000));if(t>this.t)this.t=t;
    while(d>1e-5){const h=Math.min(.004,d),y=this.to-this.x,s=y<0?-1:1,cap=Math.abs(y)/this.soft+.04;d-=h;this.v+=(s*Math.min(this.go,cap)-this.v)*(1-Math.exp(-h/this.ease));if(this.v*s>cap)this.v=s*cap;
      this.x+=this.v*h;if((this.to-this.x)*s<=0){this.x=this.to;this.v=0;break}}
    return {x:this.x,v:this.v}}}
A.Fall=Fall;
function take(dir){const t=dvPrepare(dir);if(!t)return null;if(t.flat)t.w=book.getBoundingClientRect().width||300;T=t;return t}
function land(yes){const t=T;if(!t)return;go&&go.stop();go=sp=null;T=null;DV.turning=false;back.style.opacity='';
  if(!yes){DV.keepWritten=true;dvRender(DV.vi);DV.keepWritten=false;return}
  dvShow(t.to);if(!t.same)book.animate([{opacity:.2,transform:`scale(${t.gn.s*.96})`},{opacity:1,transform:`scale(${t.gn.s})`}],{duration:240,easing:'ease-out'})}
function settle(to,v,o){const t=T;if(!t)return;go&&go.stop();v=v||0;if(t.flat){sp=new Spring(t.p,{z:1,r:.42,...o});sp.aim(to,v)}else{const q=180/(t.sweep||180),u=Math.abs(v)/q;sp=new Fall(t.p,to,v,q*(o&&o.go||(t.cover?Math.max(.72,Math.min(1.9,u)):Math.max(.85,Math.min(2.5,u)))))}   // (as many degrees a second, however far it goes)
  const g=t.gone||[],hi=g[0]===1?g[1]:.997,lo=g[0]===0?g[1]:.003;let said=false;
  if(to===1&&t.p<.97){try{pageSfx(!!t.flat)}catch(e){}}
  go=run(sp,x=>{if(T!==t)return false;dvSetP(t,Math.max(0,Math.min(1,x)));
    if(!said&&(to===1?x>hi-.037:x<lo+.037)){said=true;if(to===1)tick('page')}
    if(to===1?x>=hi:x<=lo){land(to===1);return false}},()=>{if(T===t)land(to===1)},.0012)}
// the book gives way a little when there is no page left on that side
const shift=x=>{const v=Math.abs(x)>.05?`${x.toFixed(2)}px 0`:'';book.style.translate=back.style.translate=v};
function give(){const b=B;if(!b)return;B=null;const s=new Spring(b.x,{z:Math.abs(b.v||0)>250?.8:1,r:.36});s.aim(0,b.v||0);b.go=run(s,x=>{if(T||B&&B!==b)return false;shift(x)},()=>shift(0));idle=b.go}
let idle=null;
A.turn=dir=>{if(T)land(sp?sp.to===1:T.p>.5);const t=take(dir);if(t)settle(1,0,{r:.62,go:t.cover?1.4:1.8});else if(!H){B={x:0,v:-dir*420};give()}};
{const _t=dvTurn;dvTurn=function(dir){if(!A.on||calm())return _t.apply(this,arguments);A.turn(dir)};$i('dvPrev').onclick=()=>dvTurn(-1);$i('dvNext').onclick=()=>dvTurn(1)}
// From the hand onto the table: the 3D book lays itself flat where the closed book is going to lie, and opens there.
let LAY=null;function lay(b,open){try{
  if(!modal.classList.contains('open')||current!==b||document.querySelector('.ap-flight'))return false;const S=$i('stage').getBoundingClientRect(),to=(book.querySelector('.dy-closed')||book).getBoundingClientRect();if(!to.height||S.bottom<60||S.top>innerHeight-60)return false;
  const el=document.createElement('div');el.className='ap-flight ap-lay';el.setAttribute('aria-hidden','true');Object.assign(el.style,{left:S.left+'px',top:S.top+'px',width:S.width+'px',height:S.height+'px',perspective:getComputedStyle($i('stage')).perspective});
  const obj=object.cloneNode(true);{const a=[...object.querySelectorAll('img')],c=[...obj.querySelectorAll('img')];a.forEach((im,i)=>{const t=c[i];if(!t)return;const m=document.createComment('');im.replaceWith(m);t.replaceWith(im);m.replaceWith(t)})}
  obj.classList.remove('opened');Object.assign(obj.style,{opacity:1,transition:'none',visibility:'visible',transform:'rotateX(0deg) rotateY(0deg)'});el.append(obj);document.body.append(el);
  const f=obj.querySelector('#front'),r=f.getBoundingClientRect(),k=to.height/(r.height||1),w=to.width/(r.width||1),cx=S.left+S.width/2,cy=S.top+S.height/2,dx=to.left+to.width/2-cx-(r.left+r.width/2-cx)*w,dy=to.top+to.height/2-cy-(r.top+r.height/2-cy)*k,x0=rx-360*Math.round(rx/360),y0=ry,z0=zoom,y1=360*Math.round(ry/360);
  const A1=q=>({transform:`translate(${(dx*q).toFixed(1)}px,${(dy*q).toFixed(1)}px) scale(${(1+(w-1)*q).toFixed(4)},${(1+(k-1)*q).toFixed(4)})`}),A2=q=>({transform:`rotateX(${(x0*(1-q)).toFixed(2)}deg) rotateY(${(y0+(y1-y0)*q).toFixed(2)}deg) scale(${(z0+(1-z0)*q).toFixed(4)})`});
  Object.assign(el.style,A1(0));Object.assign(obj.style,A2(0));st.style.opacity='0';modal.classList.add('ap-fly');const s=new Spring(0,{r:.46});s.aim(1,0);const me=LAY={end(go2){if(LAY!==me)return;LAY=null;run1.stop();st.style.opacity='';modal.classList.remove('ap-fly');if(!go2){el.remove();return}el.style.transition='opacity .12s linear';el.style.opacity='0';setTimeout(()=>el.remove(),130);open()}};
  const run1=play(s,[[el,A1],[obj,A2],[st,q=>({opacity:Math.max(0,Math.min(1,(q-.7)/.3)).toFixed(3)})]],()=>me.end(true),.006);return true}catch(e){console.warn('lay',e);document.querySelector('.ap-lay')?.remove();st.style.opacity='';modal.classList.remove('ap-fly');LAY=null;return false}}
// entering: the cover opens by the same spring, and can be caught while it does
if(window.RWCV){const e0=RWCV.enter;RWCV.enter=function(b){if(!A.on)return e0.apply(this,arguments);try{RWCV.dress(b)}catch(e){}
  if(DV.mode==='one'||DV.views.length<3)return false;typeFinish();T=null;const v0=DV.vi;DV.vi=0;dvRender(0);const open=()=>{if(DV.b!==b||DV.vi!==0||T||H)return;DV.leap=v0>1?v0:null;let ok;try{ok=take(1)}finally{DV.leap=null}if(ok)settle(1,0,{r:.95,go:1.25})};if(!lay(b,open))setTimeout(open,140);return true}}
{const c0=closeDiary;closeDiary=function(){LAY&&LAY.end(false);go&&go.stop();go=sp=T=H=null;if(A.on){shift(0);DV.turning=false}return c0.apply(this,arguments)}}
$i('dvClose').onclick=()=>closeDiary();

const free=e=>!A.on||calm()||H||(e.button||0)>0;
st.addEventListener('pointerdown',e=>{if(free(e))return;if(LAY)LAY.end(true);const t=now();H={id:e.pointerId,x:e.clientX,y:e.clientY,t,tr:new Trail(),tgt:e.target};H.tr.add(e.clientX,e.clientY,t);
  if(idle){idle.stop();idle=null;const m=/^(-?[\d.]+)px/.exec(book.style.translate||'');if(!T&&m)B={x:+m[1],from:+m[1]}}
  if(T&&go){const c=go.stop();go=null;H.was=sp.to;H.caught=true;H.pc=T.p}});
function hold(e){                                       // the leaf from now on goes with the finger, from where both are, without a jump
  const r=book.getBoundingClientRect(),mid=r.left+r.width/2-(T.slide?T.slide(T.p):0);let L=1;
  if(!T.flat){const W=T.cover?DY.PW+10:DY.PW,s=T.gc.s,two=T.gc.two,left=T.leaf.classList.contains('dy-l'),hinge=two?0:(left?1:-1)*DY.PW/2*s;L=Math.max(W*.6,Math.min(W,Math.abs((H.caught?e.clientX:H.x)-mid-hinge)/s))}
  H.D=reach(T,L);H.p0=T.p;H.hx=e.clientX;H.drag=true;try{st.setPointerCapture(e.pointerId)}catch(err){}}
st.addEventListener('pointermove',e=>{if(!H||e.pointerId!==H.id)return;const t=now();H.tr.add(e.clientX,e.clientY,t);const dx=e.clientX-H.x,dy=e.clientY-H.y;
  if(!H.drag&&!H.band&&!H.none){if(Math.hypot(dx,dy)<(H.caught?4:8))return;if(!H.caught&&Math.abs(dy)>Math.abs(dx)*1.15){H.none=true;return}
    const dir=dx<0?1:-1;
    if(T){                                              // a caught page: onward past the middle means the next page is wanted
      const on=T.dir===dir;if(on&&H.pc>.5&&H.was===1){land(true);if(!take(dir))H.band=true}
      else if(!on&&H.pc<.5&&H.was===0){land(false);if(!take(dir))H.band=true}}
    else if(!take(dir))H.band=true;
    if(H.band){H.x0=e.clientX;B=B||{x:0,from:0};H.dir=dir}else{H.x=H.caught?H.x:H.x;hold(e)}}
  if(H.drag&&T){e.preventDefault();let p=H.p0+(H.hx-e.clientX)*T.dir/H.D;if(p>1){p=H.p0=1;H.hx=e.clientX}const over=-p*H.D;dvSetP(T,Math.max(0,p));
    // pulled back past flat and on: the other way is meant
    if(over>(H.caught?90:24)){const d=-T.dir;land(false);if(take(d))hold(e);else{H.drag=false;H.band=true;H.x0=e.clientX;H.dir=d;B={x:0,from:0}}}}
  if(H.band){e.preventDefault();const o=e.clientX-H.x0,back1=Math.sign(o)===H.dir&&Math.abs(o)>10;
    if(back1){const d=o<0?1:-1;H.band=false;shift(0);B=null;if(take(d))hold(e);else{H.band=true;H.x0=e.clientX;H.dir=d;B={x:0,from:0}}}
    else shift(B.x=(B.from||0)+rubber(o,st.clientWidth))}});
function up(e,cancel){if(!H||e.pointerId!==H.id)return;const h=H,t=now(),[vx]=cancel?[0]:h.tr.speed(t);H=null;
  if(h.drag&&T){const v=Math.max(-9,Math.min(9,-vx*T.dir/h.D));settle(!cancel&&T.p+v*.4>.5?1:0,v,{r:Math.abs(vx)>900?.34:.42,z:Math.abs(vx)>300?.86:1});return}
  if(h.band){if(B)B.v=vx*.25;give();return}
  if(T&&!go){                                           // held a moment and let go without moving: it goes on; a quick tap at the side asks for one more
    const r=st.getBoundingClientRect(),side=e.clientX>r.left+r.width*.6?1:e.clientX<r.left+r.width*.4?-1:0;if(!cancel&&side&&t-h.t<260&&h.was===1&&side===T.dir){A.turn(side);return}settle(h.was,0);return}
  if(B&&!T){give();return}
  if(cancel||h.none)return;const dx=e.clientX-h.x,dy=e.clientY-h.y,dt=t-h.t;if(Math.hypot(dx,dy)>=8||dt>=500)return;
  if(typeFinish())return;if(window.RWWE&&RWWE.tap(e.target))return;const cta=e.target.closest('[data-act=write]');if(cta){openEditor(null);return}
  const pg=e.target.closest('[data-entry]');if(pg&&!DV.b.diary.received&&!(window.RWWE&&RWWE.shared(DV.b))){openEditor(DV.b.diary.entries.find(x=>x.id===pg.dataset.entry));return}
  const r=st.getBoundingClientRect();if(e.clientX>r.left+r.width*.6)dvTurn(1);else if(e.clientX<r.left+r.width*.4)dvTurn(-1)}
st.addEventListener('pointerup',e=>up(e,false));st.addEventListener('pointercancel',e=>up(e,true));
A.page={get T(){return T},get sp(){return sp},get H(){return H},at,land,reach};

// ================= the 3D book =================
// Let go, it turns on at the finger's speed and runs down, wherever that takes it. (v157; it used to be brought back upright, and turned half as far as the finger went.)
{let h=null,go=null;const s3=$i('stage'),halt=()=>{go&&go.stop();go=null};A.halt3=halt;const put=()=>{object.style.transition='none';transform()};
  s3.addEventListener('pointerdown',()=>{halt();h=drag&&drag.hold});
  s3.addEventListener('pointerup',()=>{const k=h,c=current;h=null;if(!k||!k.moved||!c||!A.on)return;go=RWSPIN.run(rx,ry,k.off(),(x,y)=>{if(current!==c||drag)return false;rx=x;ry=y;put()})});s3.addEventListener('pointercancel',()=>{h=null})}

// A book leaves its place on the shelf and goes back to it the same way. The journey is one number, 1 at home on the
// shelf and 0 in the hand, on a spring: closing a book that is still on its way out turns it round where it is.
let F=null;const homeOf=btn=>{const r=btn.getBoundingClientRect(),m=getComputedStyle(btn).transform.match(/matrix\(([^)]+)\)/),v=m?m[1].split(',').map(Number):[1,0];
  const z=typeof ZM==='object'&&ZM.z||1;   // (v153, 사용자: "책 클릭했다 나가면 저렇게 작아지네". On a shelf brought close with two fingers the book went home at the size it has without that.)
  return {x:r.left+r.width/2,y:r.top+r.height/2,a:Math.atan2(v[1],v[0]),h:btn.offsetHeight*z||r.height,w:btn.offsetWidth*z||r.width}};
// while the finger is still on a book its pictures are made ready, so that it does not set out with a blank cover
const warm=new Map();document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.book-slot');if(!t)return;const b=books.find(b=>bookButtons[b.id]===t);if(!b||warm.has(b))return;
  warm.set(b,['front','spine'].filter(k=>typeof b[k]==='string'&&/^data:image/.test(b[k])).map(k=>window.RWWOOD?RWWOOD.shown(b,k):b[k]).map(s=>{const im=new Image();im.src=s;im.decode&&im.decode().catch(()=>{});return im}));if(warm.size>4)warm.delete(warm.keys().next().value)},true);
const flyEl=f=>q=>{const k=Math.max(-.06,Math.min(1.06,q));return {transform:`translate(${(f.dx*k).toFixed(1)}px,${(f.dy*k).toFixed(1)}px) scale(${(1+(f.k-1)*k).toFixed(4)}) rotate(${(f.home.a*Math.max(0,Math.min(1,k))).toFixed(4)}rad)`}};
const flyObj=f=>q=>{const k=Math.max(-.06,Math.min(1.06,q));return {transform:`rotateX(${(f.rx*(1-k)).toFixed(2)}deg) rotateY(${(f.ry+(f.ry1-f.ry)*k).toFixed(2)}deg) scale(${(f.zoom+(1-f.zoom)*k).toFixed(4)})`}};
const flyVeil=q=>({opacity:Math.max(0,1-Math.max(0,q)*1.7).toFixed(3)});
// the page the book was looked at on fades while the book goes home: the page itself. (v154: a copy of all of it was made for that, and laid out, while the
// book should already have been moving.) It is shut for everything else from the first moment on.
const veilOff=f=>{if(!f.veil)return;f.veil=null;modal.classList.remove('ap-bye');modal.style.removeProperty('display');modal.style.opacity=''};
function endFly(f,home){if(F!==f)return;F=null;f.go&&f.go.stop();f.mo&&f.mo.disconnect();f.el.remove();veilOff(f);modal.classList.remove('ap-fly');f.btn.classList.remove('ap-out');
  if(home){tick('shelf');try{bookSfx('drop')}catch(e){}}else{object.style.opacity=1;object.style.transition='none';rx=f.rx;ry=f.ry;transform()}}
// The book on the stage takes over once its own pictures are ready to be drawn; until then the one that flew here stays where
// it landed. (On the iPhone simulator the first book taken out stood there without its cover for half a second.)
function land3(f){let done=false;const st=$i('stage'),mine=f.go,go=()=>{if(done)return;done=true;clearTimeout(t);st.removeEventListener('pointerdown',go,true);if(f.go===mine)endFly(f,false)},t=setTimeout(go,900);st.addEventListener('pointerdown',go,true);
  Promise.all([...object.querySelectorAll('img')].filter(i=>i.getAttribute('src')).map(i=>i.decode?i.decode().catch(()=>{}):0)).then(go)}
const goal=f=>{f.dx=f.home.x-f.cx-f.ox;f.dy=f.home.y-f.cy-f.oy};
function makeFly(b,btn,at0){const S=$i('stage').getBoundingClientRect(),el=document.createElement('div');el.className='ap-flight';el.setAttribute('aria-hidden','true');const cs=getComputedStyle($i('stage'));
  Object.assign(el.style,{left:S.left+'px',top:S.top+'px',width:S.width+'px',height:S.height+'px',perspective:cs.perspective});
  const obj=object.cloneNode(true);
  // the pictures already drawn go on the journey; their copies, which have yet to be decoded, wait on the stage
  {const a=[...object.querySelectorAll('img')],c=[...obj.querySelectorAll('img')];a.forEach((im,i)=>{const t=c[i];if(!t)return;const m=document.createComment('');im.replaceWith(m);t.replaceWith(im);m.replaceWith(t)})}
  obj.classList.remove('opened');obj.style.opacity=1;obj.style.transition='none';obj.style.visibility='visible';el.append(obj);document.body.append(el);
  rx-=360*Math.round(rx/360);const f={b,btn,el,obj,rx,ry,zoom,ry1:90+360*Math.round((ry-90)/360),dx:0,dy:0,k:1,home:homeOf(btn)};
  // where the spine is drawn when it faces us, so that it lands on the book's own place at its own size
  obj.style.transform='rotateX(0deg) rotateY(90deg)';const sp=obj.querySelector('.left')||obj.querySelector('#left'),r=sp?sp.getBoundingClientRect():S;f.k=f.home.h/(r.height||S.height*.7);
  f.cx=S.left+S.width/2;f.cy=S.top+S.height/2;f.ox=(r.left+r.width/2-f.cx)*f.k;f.oy=(r.top+r.height/2-f.cy)*f.k;goal(f);f.sp=new Spring(at0,{r:.46});Object.assign(el.style,flyEl(f)(at0));Object.assign(obj.style,flyObj(f)(at0));
  // a cover whose tone is matched to its spine a moment after the book opens changes on the way as well, not on landing
  f.mo=new MutationObserver(()=>{if(current!==b)return;for(const id of ['front','back','left']){const a=$i(id),c=obj.querySelector('#'+id),x=a&&a.querySelectorAll('img'),y=c&&c.querySelectorAll('img');if(!x||!y)continue;if(x.length!==y.length)c.innerHTML=a.innerHTML;else x.forEach((im,i)=>{if(y[i].src!==im.src)y[i].src=im.src})}});f.mo.observe(object,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});return f}
function aimFly(f,to,o){const c=f.go?f.go.stop():{x:f.sp.at().x,v:0};f.sp=new Spring(c.x,o);f.sp.aim(to,c.v);f.to=to;f.go=play(f.sp,[[f.el,flyEl(f)],[f.obj,flyObj(f)],...(f.veil?[[f.veil,flyVeil]]:[])],()=>to===1?endFly(f,true):land3(f),.003)}
// the shelf moved while a book was on its way home: it makes for where its place is now
addEventListener('scroll',()=>{const f=F;if(!f||f.to!==1||!f.go)return;f.home=homeOf(f.btn);goal(f);aimFly(f,1,{r:.4,z:1})},{passive:true});
{const c0=closeBook,home=()=>{const b=current,btn=b&&bookButtons[b.id];
  if(!A.on||calm()||!b||b.gone||!btn||!btn.isConnected||opened)return c0();A.halt3();
  try{const seen=()=>{const r=btn.getBoundingClientRect();return r.width>0&&r.bottom>90&&r.top<innerHeight-120};if(!seen())btn.scrollIntoView({block:'center'});if(!seen())return c0();
    let f=F&&F.b===b?F:null;if(F&&!f)endFly(F,true);
    if(!f){f=makeFly(b,btn,0);F=f}
    modal.classList.add('ap-bye','ap-fly');modal.style.setProperty('display','block','important');f.veil=modal;root.classList.add('ap-over');setTimeout(()=>root.classList.remove('ap-over'),320);c0();f.home=homeOf(btn);goal(f);btn.classList.add('ap-out');aimFly(f,1,{r:.6,z:1})}
  catch(e){console.warn('home',e);if(F)endFly(F,true);if(current)c0()}};
 closeBook=home;for(const i of ['close','return'])if($i(i))$i(i).onclick=home;
 const o0=openBook;openBook=function(b,btn){if(!A.on||calm())return o0.apply(this,arguments);A.halt3();btn=btn||bookButtons[b.id];const f0=F&&F.b===b?F:null;if(F&&!f0)endFly(F,true);if(f0)veilOff(f0);
  const r=o0.apply(this,arguments);try{for(const x of document.querySelectorAll('.flying'))x.remove();modal.scrollTop=0;rx=-12;ry=-28;zoom=1;let f=f0;
    if(!f){f=makeFly(b,btn,1);F=f}
    f.veil=modal;modal.classList.add('ap-fly');btn.classList.add('ap-out');aimFly(f,0,{r:.6,z:1})}catch(e){console.warn('out',e);if(F)endFly(F,false)}return r}}

// ================= sheets =================
// A sheet rises from below and goes back below. It can be taken anywhere it does not itself scroll (or once it is at its
// top) and follows the finger; upward it gives a little; let go it goes where the hand was sending it.
const vis=e=>!!e&&e.isConnected&&!e.hidden&&getComputedStyle(e).display!=='none';
const SH=[
  {el:()=>$i('addMenu'),dim:()=>document.querySelector('.rw-dim:not(.rw-qdim)'),shut:()=>{$i('addMenu').hidden=true}},
  {el:()=>document.querySelector('.rw-qsheet'),dim:()=>document.querySelector('.rw-qdim'),shut:()=>document.querySelector('.rw-qdim').click()},
  {el:()=>document.querySelector('#settings .set-card'),wrap:()=>$i('settings'),shut:()=>document.querySelector('#settings .set-x').click()},
  {el:()=>document.querySelector('#sendSheet .ss-card'),wrap:()=>$i('sendSheet'),shut:()=>$i('ssNo').click()},
  {el:()=>$i('bcSheet'),shut:()=>($i('bcAgain')||$i('bcBack')||$i('bcX')).click()},
  {el:()=>$i('styleSheet'),shut:()=>$i('styleClose').click()}];
for(const s of SH)s.y=0;
const dimAt=(s,y)=>Math.max(0,Math.min(1,1-y/(s.h||400)));
const setY=(s,y)=>{const e=s.el();if(!e)return;s.y=y;s.h=e.offsetHeight||s.h||400;e.style.translate=Math.abs(y)>.05?`0px ${y.toFixed(1)}px`:'';const k=dimAt(s,y),d=s.dim&&s.dim(),w=s.wrap&&s.wrap();if(d)d.style.opacity=k<.999?k.toFixed(3):'';if(w)k<.999?w.style.setProperty('--ap-dim',k.toFixed(3)):w.style.removeProperty('--ap-dim')};
const slideParts=(s,c,d,w)=>[[c,y=>({translate:`0px ${y.toFixed(1)}px`})],...(d?[[d,y=>({opacity:dimAt(s,y).toFixed(3)})]]:[]),...(w?[[w,y=>({opacity:(.36*dimAt(s,y)).toFixed(3)}),{pseudoElement:'::before'}]]:[])];
// a sheet on its spring, from where it is to its place
const slide=(s,to,v,o)=>{const e=s.el();if(!e)return;s.go&&s.go.stop();const sp=new Spring(s.y,o);sp.aim(to,v||0);s.go=play(sp,slideParts(s,e,s.dim&&s.dim(),s.wrap&&s.wrap()),()=>{s.go=null;setY(s,to)},.6)};
const hold2=s=>{if(!s.go)return 0;const c=s.go.stop();s.go=null;setY(s,c.x);return c.v};
const host=s=>s.wrap?s.wrap():s.el();
// leaving by a button: the page has already put it away; it stays to be seen until it is down, and can be called back on the way.
// (v154: a copy of the whole sheet used to go down in its stead; making it, and laying it out, took longer than a frame, for 꾸미기 seven of them.)
function leave(s,from,v){const e=s.el(),w=host(s);if(!e||!w)return;s.ghost&&s.ghost.end();const over=s.rest!=null&&s.rest<84;if(over)root.classList.add('ap-over');   // (the buttons at the top are under it until it is down)
  const h=s.h||400,d=s.dim&&s.dim(),L=[[w,s.disp],...(d&&d!==w?[[d,s.ddisp]]:[])];
  for(const [x,k] of L){x.classList.add('ap-bye');x.style.setProperty('display',k&&k!=='none'?k:'block','important')}
  const top=e.getBoundingClientRect().top-from,far=Math.max(h,innerHeight-top);
  const st0=s.st;if(st0&&e.scrollTop!==st0)e.scrollTop=st0;const sp=new Spring(from,{r:.36});sp.aim(far+30,v||0);const o={get y(){return o.go.at().x},end(){if(s.ghost!==o)return;s.ghost=null;o.go.stop();if(over)root.classList.remove('ap-over');for(const [x] of L){x.style.removeProperty('display');x.classList.remove('ap-bye');x.style.opacity=''}e.style.translate='';if(s.wrap)w.style.removeProperty('--ap-dim')}};
  o.go=play(sp,slideParts(s,e,d,s.wrap&&w),()=>o.end(),1);s.ghost=o}
const watchSheet=s=>{const w=host(s);if(!w)return;let was=vis(w);
  new MutationObserver(()=>{const is=vis(w);if(is===was)return;was=is;if(!A.on||calm()){return}
    if(is){const e=s.el(),y0=s.ghost?s.ghost.y:null;s.ghost&&s.ghost.end();s.disp=getComputedStyle(w).display;{const d=s.dim&&s.dim();if(d)s.ddisp=getComputedStyle(d).display}s.go&&s.go.stop();s.go=null;setY(s,0);s.rest=e.getBoundingClientRect().top;setY(s,y0??Math.max(e.offsetHeight,innerHeight-s.rest)+20);slide(s,0,0,{r:.4})}
    else{const y=s.go?s.go.stop().x:s.y;s.go=null;s.y=0;if(!s.quiet)leave(s,y,s.v||0);else setY(s,0);s.quiet=false;s.v=0}}).observe(w,{attributes:true,attributeFilter:['hidden','style','class']})};
SH.forEach(watchSheet);A.sheet=s=>{s.y=0;SH.push(s);watchSheet(s)};   // (one that a later part of the page adds)
let D=null,hush=0;addEventListener('click',x=>{if(now()<hush&&x.isTrusted){x.stopPropagation();x.preventDefault()}},true);const own='input,textarea,select,canvas,.case-stage,[contenteditable],.set-seg';
const inScroll=(t,root)=>{for(let e=t;e&&e!==root.parentElement;e=e.parentElement){if(e.scrollHeight>e.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&e.scrollTop>0)return true}return false};
document.addEventListener('pointerdown',e=>{if(!A.on||calm()||D||(e.button||0)>0||!e.target.closest)return;const s=SH.find(s=>{const x=s.el();return x&&x.contains(e.target)&&vis(host(s))});if(!s)return;
  const x=s.el(),r=x.getBoundingClientRect(),head=e.clientY<r.top+64;if(!head&&(e.target.closest(own)||inScroll(e.target,x)))return;
  D={s,head,id:e.pointerId,x:e.clientX,y:e.clientY,tr:new Trail(),h:x.offsetHeight,y0:s.y,go:s.go&&s.go.live};D.tr.add(e.clientX,e.clientY,now());if(D.go){hold2(s);D.y0=s.y}},true);
addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;D.tr.add(e.clientX,e.clientY,now());const dx=e.clientX-D.x,dy=e.clientY-D.y;
  if(!D.on){if(Math.hypot(dx,dy)<9)return;if(!D.go&&(dy<0&&!D.head||Math.abs(dy)<Math.abs(dx)*1.2)){D=null;return}D.on=true;D.y=e.clientY-(dy>0?9:-9);document.activeElement?.blur?.()}
  const y=D.y0+e.clientY-D.y;setY(D.s,y>=0?y:-rubber(-y,D.h*.6))},true);
addEventListener('touchmove',e=>{if(!D||!e.cancelable)return;const t=e.touches[0],dx=t.clientX-D.x,dy=t.clientY-D.y;if(D.on||(Math.abs(dy)>Math.abs(dx)&&(dy>1||D.head)))e.preventDefault()},{passive:false,capture:true});   // (else iOS takes the finger for scrolling)
function drop(e,cancel){if(!D||e.pointerId!==D.id)return;const d=D;D=null;const s=d.s;if(!d.on){if(d.go)slide(s,0,0,{r:.4});return}
  hush=now()+90;const v=cancel?0:d.tr.speed(now())[1],end=s.y+project(v);
  if(!cancel&&end>d.h*.5){s.v=v;s.h=d.h;s.st=s.el().scrollTop;try{s.shut()}catch(err){}if(vis(host(s))&&!s.ghost)slide(s,0,0,{r:.3,z:.8});tick('sheet')}
  else slide(s,0,v,{r:.3,z:.8})}
addEventListener('pointerup',e=>drop(e,false),true);addEventListener('pointercancel',e=>drop(e,true),true);

// ================= whole pages and questions =================
// Writing, drawing, making a diary, choosing words on a page: they come up from a little below and go back down.
const copyInk=(a,b)=>{const x=a.querySelectorAll('canvas'),y=b.querySelectorAll('canvas');for(let i=0;i<x.length&&i<y.length&&i<6;i++)try{if(x[i].width&&x[i].height)y[i].getContext('2d').drawImage(x[i],0,0)}catch(e){}const t=a.querySelectorAll('textarea,input'),u=b.querySelectorAll('textarea,input');t.forEach((o,i)=>{if(u[i]&&o.type!=='file')try{u[i].value=o.value}catch(e){}})};
const rise=k=>({opacity:Math.max(0,Math.min(1,k)).toFixed(3),translate:`0px ${((1-k)*52).toFixed(1)}px`}),pop=k=>({opacity:Math.max(0,Math.min(1,k*1.4)).toFixed(3),scale:(.9+.1*k).toFixed(4)});
const tidyUp=e=>{e.style.opacity=e.style.translate=e.style.scale=''};
function comes(e,look,inner){if(!e)return;let was=vis(e),go=null,g=null;const at=n=>inner?n.querySelector(inner):n;
  new MutationObserver(()=>{const is=vis(e);if(is===was)return;was=is;if(!A.on||calm())return;go&&go.stop();g&&g.remove();g=null;
    if(is){const c=at(e),s=new Spring(0,{r:.34});s.aim(1,0);go=play(s,[[c,look]],()=>tidyUp(c),.004)}
    else{const c=at(e);if(c)tidyUp(c);g=e.cloneNode(true);copyInk(e,g);g.hidden=false;g.classList.add('ap-ghost');e.after(g);const me=g,s=new Spring(1,{r:.24});s.aim(0,0);go=play(s,inner?[[at(g),look],[g,k=>({opacity:Math.max(0,Math.min(1,k)).toFixed(3)})]]:[[g,look]],()=>{me.remove();if(g===me)g=null},.02)}}).observe(e,{attributes:true,attributeFilter:['hidden']})}
for(const i of ['diaryEdit','drawPad','diaryMaker','pagePick'])comes($i(i),rise);
comes($i('diaryView'),k=>({opacity:Math.max(0,Math.min(1,k)).toFixed(3)}));
comes($i('ask'),pop,'.ask-card');

// ================= choices side by side =================
// The mark under the chosen one slides to the next instead of jumping.
const ROW='.set-seg,.nt-chips,#styleGroups,#tintParts,#dmFaces,#dmMat';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button'),box=b&&b.closest(ROW);if(!box||box.classList.contains('lg')||!A.on||calm())return;   /* (lg: its mark is a lens that goes there by itself, src/v117.js) */const old=box.querySelector('button.on');if(!old||old===b)return;
  const R=box.getBoundingClientRect(),a=old.getBoundingClientRect(),cs=getComputedStyle(old),look={background:cs.background,borderRadius:cs.borderRadius,boxShadow:cs.boxShadow};if(!a.width||cs.backgroundColor==='rgba(0, 0, 0, 0)'&&cs.backgroundImage==='none')return;
  queueMicrotask(()=>requestAnimationFrame(()=>{const n=box.isConnected&&box.querySelector('button.on');if(!n||n===old)return;const z=n.getBoundingClientRect(),r0=box.getBoundingClientRect(),t=document.createElement('i');t.className='ap-thumb';t.setAttribute('aria-hidden','true');
    Object.assign(t.style,look,{left:(z.left-r0.left-box.clientLeft+box.scrollLeft)+'px',top:(z.top-r0.top-box.clientTop+box.scrollTop)+'px',width:z.width+'px',height:z.height+'px'});if(getComputedStyle(box).position==='static')box.style.position='relative';
    box.querySelectorAll('.ap-thumb').forEach(x=>x.remove());box.append(t);box.classList.add('ap-slide');const dx=a.left-z.left-(R.left-r0.left),k=a.width/z.width,s=new Spring(0,{r:.32});s.aim(1,0);
    play(s,[[t,q=>({transform:`translateX(${(dx*(1-q)+(a.width-z.width)/2*(1-q)).toFixed(1)}px) scaleX(${(k+(1-k)*q).toFixed(4)})`})]],()=>{t.remove();if(box.querySelector('.ap-thumb'))return;/* (the button takes the mark over at once: it used to fade in from nothing, a blink at the end of every slide) */const n=box.querySelector('button.on');if(n)n.style.setProperty('transition','none','important');box.classList.remove('ap-slide');if(n){void n.offsetWidth;requestAnimationFrame(()=>n.style.removeProperty('transition'))}},.004)}))},true);

// ================= menus =================
// A menu grows out of the button that called it, and goes back into it.
const POP=[[()=>$i('gridPop'),()=>$i('gridBtn')],[()=>document.querySelector('.rw-menu'),()=>document.querySelector('.rw-more')],[()=>$i('dvMenu'),()=>$i('dvMore')],[()=>$i('dvStyleSheet'),()=>$i('dvStyle')]];
for(const [el,by] of POP){const e=el();if(!e)continue;let was=vis(e),g=null,go=null,shape='';const origin=()=>{const b=by(),r=e.getBoundingClientRect(),q=b&&b.getBoundingClientRect();return q&&q.width?`${q.left+q.width/2-r.left}px ${q.top+q.height/2-r.top}px`:'50% 0'};
  const grow=k=>({scale:(.32+.68*k).toFixed(4),opacity:Math.min(1,Math.max(0,k*1.5)).toFixed(3),filter:`blur(${(Math.max(0,1-k)*7).toFixed(1)}px)`}),clear=n=>{n.style.scale=n.style.opacity=n.style.filter=''};
  new MutationObserver(()=>{const is=vis(e);if(is===was)return;was=is;if(!A.on||calm())return;go&&go.stop();
    if(is){if(g){g.remove();g=null}shape=getComputedStyle(e).display;e.style.transformOrigin=origin();const s=new Spring(0,{r:.32});s.aim(1,0);go=play(s,[[e,grow]],()=>clear(e),.006)}
    else{clear(e);g=e.cloneNode(true);g.hidden=false;g.classList.add('ap-ghost');g.style.display=shape||'';e.after(g);const me=g,s=new Spring(1,{r:.24});s.aim(0,0);go=play(s,[[g,grow]],()=>me.remove(),.02)}}).observe(e,{attributes:true,attributeFilter:['hidden']})}

// ================= the reader's own settings of the phone =================
// text size (설정 → 디스플레이 및 밝기 → 텍스트 크기): 17 is the phone's middle; pages of a book are laid out by us and stay
{const probe=document.createElement('span');probe.style.cssText='font:-apple-system-body;position:absolute;visibility:hidden';probe.textContent='가';const fit=()=>{if(!A.on){root.style.webkitTextSizeAdjust='';return}document.body.append(probe);const s=parseFloat(getComputedStyle(probe).fontSize)||17;probe.remove();const k=/iPhone|iPad/.test(navigator.userAgent)?Math.max(.9,Math.min(1.2,s/17)):1;root.style.webkitTextSizeAdjust=Math.round(k*100)+'%'};fit();document.addEventListener('visibilitychange',()=>{if(!document.hidden)fit()});A.fit=fit}
// 달력 and 기록 fade out under the clock (told by a class: a rule that looks into the whole page is dear in WebKit)
{const N=$i('notesPanel'),C=$i('calPanel'),see=()=>root.classList.toggle('ap-page',!!(N&&!N.hidden||C&&!C.hidden));for(const e of [N,C])if(e)new MutationObserver(see).observe(e,{attributes:true,attributeFilter:['hidden']});see()}
document.addEventListener('touchstart',()=>{},{passive:true});      // iOS lights a pressed button only on a page that listens
})();
