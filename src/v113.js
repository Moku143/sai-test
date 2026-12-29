// ===== v162 — a book goes in where it is held =====
// 사용자: "책을 저기까지 옮겼는데 실제 위치는 그 절반도 안 갔어 … 옮긴 위치에 정확하게 실제 책들 자연스럽게 밀어내고 들어가야지".
// The bookcase made larger with two fingers was measured as if it were its own size: at 1.85 times the book went in nearly twice as far along as it was held.
// The finger's way is now taken in the size the shelf is seen in (build.py), and the place is the one under the book: the books beside it make way as far as that takes.
(()=>{
const NEAR=9,clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
// where the middle of the book goes: under the hand, as far as the books on either side can go, stood up if they must; a slit too thin to be meant is closed
window.RWPUT=(x,gL,gR,wd,W,L,R)=>{const sum=g=>g.reduce((t,o)=>t+(lyingDown(o.b)?o.hi-o.lo:bw0(o.id)),0),h=wd/2+.5,lo=sum(L)+h,hi=W-sum(R)-h,a=gL+h,b=gR-h;
  let t=hi>=lo?clampN(x,lo,hi):(lo+hi)/2;const fits=v=>v>=lo-.01&&v<=hi+.01;
  if(t>a&&t-a<NEAR&&fits(a))t=a;else if(t<b&&b-t<NEAR&&fits(b))t=b;return t};
// v171 — let go, the book keeps the lean and the sideways speed it had in the hand, and from there the shelf's own physics decides: pushed over to one side with room
// there it falls that way, comes to lean on the next book or the post, or lies down; set down straight and at rest it stands. v162 had taken lean and speed away
// (0, 0, no wobble) together with the wrong measure, and every book stood upright where it was put.
// 사용자(12월 30일 03:50): "책이 그 쓰러지고 하는 그 자연스러운 모션들이 다 사라졌다 원래 힘주는 방향대로 위치에 따라 쓰러지고 책에 기대고 하는 자연스러움이 있었는데".
// The place is still the one under the hand (RWPUT); the speed is measured in the size the shelf is seen in.
window.RWTHROW=(d,v)=>[-d.ang,clampN((v&&v.x||0)/(lib.s*ZM.z)/PX*.5,-5,5),true];
// let go: the book in the hand goes the last bit by itself, with the speed the hand had, and becomes the one on the shelf where it arrives
let fly=null;const end=()=>{const f=fly;if(!f)return;fly=null;cancelAnimationFrame(f.raf);f.g.remove();f.el.classList.remove('sorting-source')};
window.RWLAND=d=>{end();const g=d.ghost,el=d.source,[w,b]=bodyOf(d.id);if(!g||!b||reducedMotionOK())return false;
  const v=handVelocity(d),W=2*Math.PI/.27,S=()=>lib.s*ZM.z,cap=q=>clampN(q,-1500,1500);
  const f=fly={g,el,x:d.x-d.offX,y:d.y-d.offY,a:d.ang,vx:cap(v.x),vy:cap(v.y),va:0,t:performance.now(),n:0,raf:0};g.classList.add('landing');
  const go=now=>{if(fly!==f)return;const [w2,b2]=bodyOf(d.id);if(!b2||shelfDrag&&shelfDrag.id===d.id)return end();
    const r=bayEl(w2.bi).getBoundingClientRect(),p=bodyPose(b2),X=r.left+p.x*S(),Y=r.bottom-p.y*S(),A=-p.a;let dt=clampN((now-f.t)/1000,.001,.04);f.t=now;
    for(const [k,vk,to] of [['x','vx',X],['y','vy',Y],['a','va',A]]){const q=f[k]-to,c=f[vk]+W*q,e=Math.exp(-W*dt);f[k]=to+(q+c*dt)*e;f[vk]=(f[vk]-W*c*dt)*e}   // (a spring that does not swing past)
    g.style.left=(f.x-bw(d.id)/2)+'px';g.style.top=(f.y-bh(d.id)/2)+'px';g.style.setProperty('transform',`rotate(${f.a.toFixed(4)}rad)`,'important');
    if(Math.abs(f.x-X)<.4&&Math.abs(f.y-Y)<.4&&Math.abs(f.a-A)<.004||++f.n>60)return end();f.raf=requestAnimationFrame(go)};
  f.raf=requestAnimationFrame(go);return true};
// an enlarged bookcase is wider than the screen: a book carried to its edge takes the bookcase along
const _b=beginShelfMove;beginShelfMove=function(){if(fly&&shelfDrag&&fly.el===shelfDrag.source)end();_b.apply(this,arguments);const d=shelfDrag;if(!d||!d.active)return;
  const pan=()=>{if(shelfDrag!==d||!d.active)return;if(ZM.z>1&&performance.now()-d.hist0>450){const m=46,dx=d.x-d.startX;let v=0;if(d.x<m&&dx<-16)v=-(m-d.x)/4;else if(d.x>innerWidth-m&&dx>16)v=(d.x-innerWidth+m)/4;
      if(v){const x=ZM.px;ZM.px+=clampN(v,-13,13);zoomApply();if(ZM.px!==x)d.pv&&(d.pv.xc=NaN)}}requestAnimationFrame(pan)};requestAnimationFrame(pan)};
})();
