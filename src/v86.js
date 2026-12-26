
// ===== v126 — the book is found in the photo by the phone's own subject lifting; the model stays asleep =====
// 사용자: "아니 카메라 켜면 인식모델 지우라 그랬잖아 촬영을 하면 그 이미지에서 이제 인식을해서 틀을 잡으라니까
//          아이폰 누끼따는 그걸로 이해했지? 거기서 조금만 더 안쪽으로 픽셀 잡아서".
// On iOS 17+ the still photo goes to the phone (BookScan.subject → Vision's foreground-instance mask, the thing behind
// "lift subject" in Photos). The mask of the thing in the middle becomes four corners (the fitting already used for
// the model's masks), pulled a little inward so no edge of desk or neighbour comes along. Our own model is then not
// loaded when a camera opens, nor after the shutter. It is woken only when the phone sees nothing usable (a spine among
// other spines is one shape to it), and on phones that cannot lift subjects (iOS 15/16) everything is as before.
(()=>{
const call=window.Capacitor&&window.Capacitor.nativePromise;if(!call||typeof ynetRefine!=='function'||typeof ynetLoad!=='function'||typeof ynetQuadFromMask!=='function')return;
let can=null,allow=false;const S={last:null};
call('BookScan','subject',{}).then(r=>{can=!!(r&&r.native)},()=>{can=false});
{const _load=ynetLoad;ynetLoad=function(){if(can&&!allow)return Promise.reject(new Error('model held: the phone lifts subjects'));return _load.apply(this,arguments)}}
// the corner fitting needs OpenCV; fetch it while the reader is still aiming
if(typeof openCamera==='function'){const _open=openCamera;openCamera=function(){try{if(can&&typeof loadCV==='function')loadCV()}catch(e){}return _open.apply(this,arguments)}}
const b64=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
const area4=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p.x*n.y-n.x*p.y},0))/2;
const INWARD=.01;   // on top of this the straightened cut takes its usual 1.2%
async function lift(crop,mode){const alive=()=>PEND.crop===crop&&!$('quadFix').hidden&&!SAMC.touched;
  const k=Math.min(1,1280/Math.max(crop.width,crop.height)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(crop.width*k));c.height=Math.max(8,Math.round(crop.height*k));
  c.getContext('2d').drawImage(crop,0,0,c.width,c.height);const url=c.toDataURL('image/jpeg',.86);c.width=c.height=0;
  const t0=performance.now(),r=await call('BookScan','subject',{image:url});S.last={ms:Math.round(performance.now()-t0),n:r&&r.masks?r.masks.length:0,err:r&&r.error||''};
  if(!alive()||!r||!r.masks||!r.masks.length||!(r.w>8)||!(r.h>8))return false;
  if(!CV.m){try{await loadCV()}catch(e){}}if(!CV.m||!alive())return false;
  const W=r.w,H=r.h,cx=W/2,cy=H/2,cand=[];
  for(const m of r.masks){let u;try{u=b64(m)}catch(e){continue}if(u.length!==W*H)continue;let n=0,sx=0,sy=0;for(let i=0;i<u.length;i++)if(u[i]){n++;sx+=i%W;sy+=(i/W)|0}
    if(n<W*H*.015)continue;let mid=0;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(u[((cy+y*3)|0)*W+((cx+x*3)|0)])mid++;
    cand.push({u,n,mid,gx:sx/n,gy:sy/n})}
  if(!cand.length)return false;cand.sort((a,b)=>(b.mid>40)-(a.mid>40)||b.n-a.n);const pick=cand[0];
  let q=null;try{q=ynetQuadFromMask(CV.m,pick.u,W,H,pick.mid>40?cx:pick.gx,pick.mid>40?cy:pick.gy)}catch(e){}if(!q)return false;
  // v136 — "인식 모델도 이상하네": a cover held in a hand came back as one shape, book and hand, and the corners went round
  // both. Each side is now looked for on its own (src/v91.js): the straight line most of the outline lies on; a side the
  // hand hides is found in the photo. Covers only: a spine in a hand is another matter and stays as it was.
  let fx=null;
  if(mode!=='spine'&&window.RWQUAD){try{const o=orderQuad(q.map(([x,y])=>({x:x+.5,y:y+.5}))).map(p=>[p.x,p.y]),c2=document.createElement('canvas');c2.width=W;c2.height=H;
      const g2=c2.getContext('2d',{willReadFrequently:true});g2.drawImage(crop,0,0,W,H);const rgb=g2.getImageData(0,0,W,H).data;c2.width=c2.height=0;
      fx=RWQUAD.fit(pick.u,W,H,rgb,o);S.last.fix=fx.why+(fx.how?' ('+fx.how+')':'');S.last.sup=fx.sides.map(x=>x.sup).join('/');if(fx.off!==undefined)S.last.off=fx.off}catch(e){fx=null;window.RWERR&&RWERR('quad',e)}}
  if(fx&&fx.q){q=orderQuad(fx.q.map(([x,y])=>({x:Math.max(0,Math.min(1,x/W)),y:Math.max(0,Math.min(1,y/H))})));S.last.fill=fx.fill}       // already checked: nine tenths of it lie on the shape
  else{q=orderQuad(q.map(([x,y])=>({x:Math.max(0,Math.min(1,(x+.5)/W)),y:Math.max(0,Math.min(1,(y+.5)/H))})));   // outline points are pixel centres
    const fill=pick.n/(area4(q)*W*H);S.last.fill=+fill.toFixed(2);if(!(fill>.8&&fill<1.2))return false}                // a stack, a shape that is not four-sided
  if(mode==='spine'){const d=(a,b)=>Math.hypot((a.x-b.x)*crop.width,(a.y-b.y)*crop.height),l1=(d(q[0],q[1])+d(q[2],q[3]))/2,l2=(d(q[1],q[2])+d(q[3],q[0]))/2;
    S.last.long=+(Math.max(l1,l2)/Math.max(1,Math.min(l1,l2))).toFixed(1);if(S.last.long<2.2)return false}               // a block of books, not one spine
  q=insetQuad(q,INWARD);if(!alive())return false;
  SAMC.crop=crop;SAMC.q=q;const au=$('qfAuto');au&&au.onclick&&au.onclick();S.last.ok=true;return true}
// v137 — what the last search did, in one line at the foot of 설정 ("최근 촬영 …"). Nothing here can be seen from outside
// the phone; when an outline comes out wrong this line says which way the answer was reached and what it rested on.
const jot=(path,crop,mode)=>{try{const L=S.last||{},b=[mode,path];if(L.n!==undefined)b.push('누끼 '+L.n+'개 '+(L.ms||0)+'ms');if(L.err)b.push('err '+String(L.err).slice(0,40));
    if(L.fill!==undefined)b.push('fill '+L.fill);if(L.fix)b.push(L.fix);if(L.sup)b.push('sup '+L.sup);if(L.off!==undefined)b.push('off '+L.off);if(L.long!==undefined)b.push('long '+L.long);
    if(path!=='누끼'&&window.YQ)b.push('모델 n'+YQ.n+(YQ.conf!==undefined?' conf '+YQ.conf:'')+(window.YFIX?' '+YFIX:''));
    b.push('사진 '+crop.width+'×'+crop.height);if(window.RWSTILL&&RWSTILL.note)b.push(RWSTILL.note);
    localStorage.setItem('rw-lastshot',JSON.stringify({t:Date.now(),v:typeof SAI_VER==='string'?SAI_VER:'',m:b.join(' · ').slice(0,400)}))}catch(e){}};
const _y=ynetRefine;
ynetRefine=async function(crop,mode,guide,q0){
  if(can&&!(window.PICK&&PICK.crop===crop)){let ok=false;try{ok=await lift(crop,mode)}catch(e){S.last={err:String(e&&e.message||e)};window.RWERR&&RWERR('subject',e)}
    if(ok){jot('누끼',crop,mode);return true}allow=true}                // nothing usable from the phone: only now is our model woken
  try{window.YQ=null;window.YFIX=''}catch(e){}
  try{return await _y.apply(this,arguments)}finally{jot(can?'누끼 실패→모델':'모델',crop,mode)}};
window.RWSUBJ={can:()=>can,last:()=>S.last,held:()=>!!can&&!allow};
})();
