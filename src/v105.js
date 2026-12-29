
// ===== v157 — by hand: sheets that bend, and things that turn all the way round =====
// 사용자(아이폰 0.9.66): "책 표지 잡고 넘길때 앞 표지 속도가 너무 빠른데 이 누르는 사람의 속도에 맞춰서 관성 맞춰줘 지금은 혼자 빠르다 책도 좀 넘기는 느낌 추가해주고
//   책 3d모델링도 360도가 아니라 180도 돌아가네 360도 사용자가 돌리고 싶은 만큼 잡고 돌리는 속도 다 맞춰줘 전체적으로"
//   and, with a picture of an open diary, pink on the left and cream on the right: "이거 색상도 바뀌도록 좌우 맞춰서".
// How far a leaf goes with the finger, and what it does when it is let go: src/v98.js (reach, Fall). Here: what the paper itself does, and the turning of
// the 3D book, the new diary and the little bookcase.
(()=>{
const $i=i=>document.getElementById(i),now=()=>performance.now(),A=window.RWAP;if(!A)return;
const calm=()=>!A.on||A.calm(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),R=Math.PI/180;

// ================= a sheet of paper =================
// A leaf was one stiff plate. A sheet is lifted by its outer edge: that edge leads and the part at the spine follows; let go, it falls and the edge trails
// behind, held up by the air. So the leaf is made of narrow strips, each a little further round than the one before it, and darker the more it turns away
// from the light. A cover stays a board.
const N=7,LAP=2;
if(typeof dvPrepare==='function'&&typeof dvSetP==='function'&&$i('dvBook')){
const book=$i('dvBook');
const paper=()=>`<div class="dy-pg dy-under${dyPgClass()}"></div>`;
// the shade of a strip: a plain film as dark as its lighter edge, and over it one that darkens evenly towards its darker edge (two films that darken towards each
// other left the middle of every strip lighter). The second is a picture of a line, drawn out by the phone: as a gradient it would be one more surface to paint
// for every strip before the page can move.
const film=(()=>{let u='';return ()=>{if(!u){const c=document.createElement('canvas');c.width=64;c.height=8;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,64,0);l.addColorStop(0,'rgba(26,15,6,0)');l.addColorStop(1,'rgba(26,15,6,1)');g.fillStyle=l;g.fillRect(0,0,64,8);u=c.toDataURL('image/png')}
  const a=document.createElement('i'),b=document.createElement('img');a.className=b.className='dy-lit';b.alt='';b.decoding='sync';b.src=u;return [a,b]}})();
// The strips are laid out under the stiff leaf, one or two on each picture, and take its place when the last one is there: all fourteen faces at once kept the
// finger waiting (on the iPhone simulator 0.1 to 0.3 s before the leaf moved at all). The bend then grows from nothing.
function bend(T){const W=DY.PW,w=W/N,leaf=T.leaf,left=leaf.classList.contains('dy-l'),src=[T.fF,T.fB].map(f=>f&&f.querySelector('.dy-pg,.dy-closed'));if(!src[0]||!src[1])return;
  for(const im of leaf.querySelectorAll('img')){const s=im.getAttribute('src')||'';if(s.length>1500)im.src=RWU(s)}   // (seven copies of a page share its pictures)
  // (until then the stiff leaf has the same light on it as the strips will have; its own gleam would go out at that moment)
  const own=[T.fF,T.fB].map(f=>{for(const g of f.querySelectorAll('.dy-gloss'))g.remove();const l=document.createElement('i');l.className='dy-lit dy-film';f.append(l);return l});
  const S=[],one=()=>{const i=S.length,e=document.createElement('div');e.className='dy-bs';e.style.width=w+'px';e.style.left=(left?W-w:0)+'px';e.style.transformOrigin=(left?'100%':'0')+' 50%';e.style.transform=`translate3d(${((left?-1:1)*i*w).toFixed(2)}px,0,-.6px)`;
    const from=[left?W-(i+1)*w:i*w,left?i*w:W-(i+1)*w],lap=i<N-1?LAP:0,F=src.map((pg,k)=>{const f=document.createElement('div'),at=(k===1)!==left?lap:0;f.className='dy-face '+(k?'dy-b':'dy-f');f.style[left?'left':'right']=-lap+'px';if(k)f.style.visibility='hidden';   // (it runs on a little under the next one, or the page behind would shine through the seams)
      const n=document.createElement('div'),lit=film();n.className='dy-in';n.style.left=at-from[k]+'px';const g=pg.cloneNode(true);if(i)g.style.boxShadow='none';n.append(g);f.append(n,...lit);e.append(f);return {f,lit}});   // (the shadow at the seam reaches 26 px: only the strip there has to draw it)
    leaf.append(e);S.push({e,f:F[0],b:F[1],vis:null})};
  T.bend={S,left,w,x:0,v:0,t:now(),p:T.p,vp:0,on:false,wait:1,
    see(){const a=(T.start+(T.end-T.start)*T.p)*R,f=Math.cos(a)>0,h=f?'':'hidden';if(T.thin)T.fB.style.opacity=gone(a/R).toFixed(3);for(const q of S)q.e.style.visibility=h;own[f?0:1].style.opacity=dusk((left?1:-1)*Math.abs(a),f).toFixed(3);T.shade.style.opacity=(.34*Math.sin(T.p*Math.PI)).toFixed(3)},   // (from behind, not every iOS hides their backs: they would show mirrored letters)
    more(){if(S.length<N){one();if(now()-this.t<22&&S.length<N)one();this.see();this.t=now();return}if(this.wait-->0)return;
      this.on=true;for(const q of S)q.e.style.visibility='';leaf.classList.add('dy-bend');for(const f of [T.fF,T.fB])f.style.display='none';this.t=now();this.p=T.p;draw(T)}}}
// how dark paper is that is turned by g (radians), seen on its front or on its back: the light comes from the upper left
const dusk=(g,front)=>clamp((.9-(front?1:-1)*(Math.sin(g)*-.42+Math.cos(g)*.9))*.36,0,.4);
// where each strip stands. m: degrees from flat, counted from the side the leaf lies on at the start of its own turn
function draw(T){const B=T.bend,p=T.p,s=Math.sin(p*Math.PI),dir=T.end>T.start?1:-1,sg=B.left?1:-1,m0=Math.abs(T.start),b=B.x*s*(m0?-1:1);
  T.leaf.style.transform=`translateZ(${(1.5+s*9).toFixed(1)}px)`;T.shade.style.opacity=(.34*s).toFixed(3);
  const base=T.start+(T.end-T.start)*p,m=Math.abs(base),turn=i=>clamp(m+b*((i+.5)/N-.5),0,180),X0=B.left?DY.PW:0,mid=T.gc.two?DY.PW:DY.PW/2,off=B.left?0:(T.gc.two?DY.PW:0);let x=0,z=0;
  for(let i=0;i<N;i++){const q=B.S[i],a=sg*turn(i),r=a*R,c=Math.cos(r),n=Math.sin(r);
    q.e.style.transform=`translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${a.toFixed(2)}deg)`;if(T.thin)q.e.style.opacity=gone(a).toFixed(3);
    const hx=off+X0+x+sg*-1*B.w*c/2,front=n*(mid-hx)+c*(2200-z)>0;                  // which of its two faces looks at us
    if(front!==q.vis){q.vis=front;q.f.f.style.visibility=front?'':'hidden';q.b.f.style.visibility=front?'hidden':''}
    // its shade runs evenly from the seam before it to the seam after it, so no strip is to be seen
    const side=front?q.f:q.b,at=j=>{const g=sg*(j<=0?turn(0):j>=N?turn(N-1):(turn(j-1)+turn(j))/2)*R;return dusk(g,front)},s0=at(i),s1=at(i+1),l=front===!B.left?s0:s1,o=front===!B.left?s1:s0;
    const lo=Math.min(l,o),hi=Math.max(l,o);side.lit[0].style.opacity=lo.toFixed(3);side.lit[1].style.opacity=((hi-lo)/(1-lo)).toFixed(3);side.lit[1].style.transform=l>o?'scaleX(-1)':'none';
    x+=-sg*B.w*c;z+=sg*B.w*n}
}
// the bend follows the hand and the air with a little give, so the sheet moves on for a moment when the hand stops
function live(T){const B=T.bend,t=now(),d=Math.min(.05,(t-B.t)/1000);if(d<=0)return;B.t=t;const vp=(T.p-B.p)/d*(T.sweep||180)/180;B.p=T.p;B.vp+=(vp-B.vp)*Math.min(1,d*18);
  const h=A.page&&A.page.H&&A.page.H.drag,to=h?46+clamp(B.vp*16,-30,30):-clamp(B.vp*30,-52,52);
  for(let k=0;k<4;k++){const e=d/4;B.v+=((to-B.x)*210-B.v*15)*e;B.x+=B.v*e}}
// One page at a time the book stands at the edge of the screen, and a leaf that has come to stand on its edge is out of sight (v166). It went on from there to lie
// flat where nobody sees it, and one that was brought back began there: half of the way of the finger, and half the time, for nothing. So it goes no further than a
// little past its edge, fades there where a screen is wide enough to see it, and the turn is done. T.sweep: how far it goes; T.gone: which end of the turn is
// the one out of sight, and from where on.
const gone=a=>clamp(1-(Math.abs(a)-90)/9,0,1);
function thin(T){const far=T.cover?100:112;if(T.start)T.start=Math.sign(T.start)*100;else T.end=Math.sign(T.end)*far;T.thin=true;T.sweep=Math.abs(T.end-T.start);T.gone=T.start?[0,.06]:[1,T.cover?.94:.9];
  if(T.cover){const cv=T.cv;T.cv=p=>{cv.call(T,p);T.leaf.style.opacity=gone(T.start+(T.end-T.start)*p).toFixed(3)}}dvSetP(T,0)}
// ---------- the sheets under a cover come up a little with it and sink back ----------
function follow(T,opening){const left=T.leaf.classList.contains('dy-l'),own=book.querySelector(T.gc.two?(left?'.dy-slot.dy-l':'.dy-slot.dy-r'):'.dy-slot.dy-one');if(!own||T.cover&&!opening||!T.cover&&!T.gc.two&&T.dir<0)return;
  const mk=()=>{const e=document.createElement('div');e.className=own.className;e.innerHTML=paper();own.before(e);return e};T.fs=left?1:-1;T.fol=[];
  // the sheet, how closely it clings to what lifts it, how far it comes up, from where on it sinks back
  const add=(e,...how)=>{const l=document.createElement('i');l.className='dy-lit dy-film';e.classList.add('dy-lift');e.style.transformOrigin=(left?'100%':'0')+' 50%';e.append(l);T.fol.push([e,...how,l])};   // (its shade is a film of its own, so a sheet that moves is never painted anew)
  // one after another, on the pictures after the first: what lies below them first
  T.jobs=T.cover?[()=>{mk();add(own,.84,31,.32,.95)},()=>add(mk(),.68,19,.26,.84),()=>{const e=mk();T.fol[1][0].before(e);add(e,.5,9,.2,.72)}]:[()=>{mk();add(own,.5,8,.24,.86)}]}
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function lift(T){T.fol.forEach(([e,k,max,a,b,l],i,F)=>{const m=Math.min((T.sweep||180)*T.p*k,max*(1-smooth(a,b,T.p)));e.style.transform=`translateZ(${(.3*(F.length-i)).toFixed(1)}px) rotateY(${(T.fs*m).toFixed(2)}deg)`;l.style.opacity=(m/180).toFixed(3)})}
{const _prep=dvPrepare;dvPrepare=function(dir){const shut=DV.b&&DV.views[DV.vi]&&isClosedView(DV.views[DV.vi]),T=_prep.apply(this,arguments);if(!T||T.flat||calm())return T;if(!T.gc.two)thin(T);
  const fail=e=>{if(T.bend)for(const s of T.bend.S)s.e.remove();for(const f of [T.fF,T.fB])if(f)f.style.display='';T.jobs=T.bend=null;console.warn('sheet',e);try{window.RWERR&&RWERR('sheet',e)}catch(x){}};
  try{if(T.cover||T.same)follow(T,shut);if(!T.cover)bend(T);let first=true;
    const run=()=>{if(!T.leaf.isConnected)return;try{const B=T.bend;if(first)first=false;else{if(T.jobs&&T.jobs.length){T.jobs.shift()();lift(T)}if(B&&!B.on)B.more()}if(B&&B.on){live(T);draw(T)}}catch(e){fail(e);return}
      if(T.bend||T.jobs&&T.jobs.length)requestAnimationFrame(run)};requestAnimationFrame(run)}catch(e){fail(e)}
  return T}}
{const _set=dvSetP;dvSetP=function(T,p){if(T&&T.fol){T.p=p;lift(T)}if(T&&T.bend&&T.bend.on){T.p=p;draw(T);return}const r=_set.apply(this,arguments);if(T&&T.bend)T.bend.see();return r}}
}

// ================= turning a thing by hand =================
// The edge that is taken goes with the finger: from one side of the thing to the other is half a turn, so a stroke over the screen is a whole one. Any way
// round, any number of times. Let go, it turns on at the finger's speed and runs down.
const each=w=>clamp(180/Math.max(1,w),.62,1.2),RUN=.42;
const SP=window.RWSPIN={each,
  // begin(x, y, rx, ry, w, h): a hold; hold.to(x, y) → [rx, ry]; hold.off() → [speed of rx, speed of ry] in degrees a second
  // A stroke that sets out sideways turns it sideways, and one up or down tips it: what a hand strays from that by, up to 34 px, does nothing (after a few strokes
  // the book stood askew). A slanting stroke turns it both ways.
  begin(x,y,rx,ry,w,h){const tr=new A.Trail(),kx=each(w)*(Math.cos(rx*R)<0?-1:1),ky=each(h),past=(d,o)=>d>o?d-o:d<-o?d+o:0;let x0=x,y0=y,on=false,ox=0,oy=0,px=0,py=0;tr.add(x,y,now());   // (kx: upside down, the far side is the near one)
    return {get moved(){return on},to(x,y){tr.add(x,y,now());if(!on){const a=Math.abs(x-x0),b=Math.abs(y-y0);if(Math.hypot(a,b)<6)return null;on=true;if(a>b*1.3)oy=34;else if(b>a*1.3)ox=34;x0=x;y0=y}px=past(x-x0,ox);py=past(y-y0,oy);return [rx-py*ky,ry+px*kx]},
      off(){const [vx,vy]=on?tr.speed(now()):[0,0];return [py?clamp(-vy*ky,-1400,1400):0,px?clamp(vx*kx,-2200,2200):0]}}},
  // runs on from (rx, ry) at that speed; set(rx, ry) → false stops it
  run(rx,ry,[vx,vy],set,end){let raf=0,live=true;const t0=now(),step=()=>{if(!live)return;const t=(now()-t0)/1000,e=Math.exp(-t/RUN),d=RUN*(1-e);if(set(rx+vx*d,ry+vy*d)===false){live=false;return}
      if(Math.hypot(vx,vy)*e<4){live=false;end&&end();return}raf=requestAnimationFrame(step)};
    if(Math.hypot(vx,vy)<24||A.calm()){end&&end();return {stop(){}}}raf=requestAnimationFrame(step);return {stop(){live=false;cancelAnimationFrame(raf)}}},
  near:(v,to)=>to+360*Math.round((v-to)/360)};   // the view `to`, by the shortest way from v
})();
