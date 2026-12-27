// ===== v142 — the shot: the photo stands still at once, whole; a bar fills while the book is looked for =====
// 사용자: "사진 찍으면 너무 로딩이 오래걸려 로딩 걸릴거면 잠시만 기다려주새요 하면서 뭐 차는 그런 안내창도 떠야할듯 게임 다운로드 처럼
//  앞 뒷표지도 이상하고 찍으면 내가 그 사진 그대로 보여주라고 했잖아 확대하지말고".
//  · The camera's picture fills the screen, and after the shutter the very same picture stays exactly where and as large as it
//    was. What a tall screen hides of it at the sides is searched too; should the book reach out there, the photo is drawn
//    back just so far that all of the book is seen. Nothing is ever enlarged. (v142 and v143 showed the whole picture inside
//    the screen, with black and then with a blurred ground round it: "카메라 사각으로 왜 블러 처리를 했어 다 보이게 해줘야지".)
//  · Nothing is waited for before looking: the picture on the screen is searched at once. The phone's own large photograph
//    comes in behind (it takes a second or more); its four edges are read when it is there, and the face is cut from it.
//  · While there is something to wait for, a card says so with a bar that fills and a number — at the pace the last times took.
//  · "다시 찍기" goes straight back to the camera, which is still running; so do the next faces of the same book.
(()=>{
const root=document.documentElement,$$=id=>document.getElementById(id);
if(typeof openCamera!=='function'||typeof quadFix!=='function'||!$$('camShot')||!$$('quadFix')||!window.RWFIND)return;
const now=()=>performance.now(),mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// after the browser has had a chance to show what was just changed
const shown=()=>new Promise(r=>{let d=false;const go=()=>{if(!d){d=true;r()}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,120)});
const drop=c=>{try{if(c)c.width=c.height=0}catch(e){}};

// ---------- 1. one place for the picture: the same for the camera and for the photo after it ----------
let ins=null;const insets=()=>{const k=innerWidth+'x'+innerHeight;if(ins&&ins.k===k)return ins;const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';document.body.append(d);const c=getComputedStyle(d);ins={k,t:parseFloat(c.paddingTop)||0,b:parseFloat(c.paddingBottom)||0};d.remove();return ins};
// the picture covers the screen, its middle on the screen's middle — as the video element shows it (object-fit: cover). k: drawn back to that share
function place(w,h,k){const W=innerWidth,H=innerHeight,s=Math.max(W/w,H/h)*(k||1),pw=w*s,ph=h*s;return {s,left:(W-pw)/2,top:(H-ph)/2,w:pw,h:ph}}
// The video element itself is left to its style sheet (all of the screen, cover). Given a box of the picture's own shape the
// iPhone laid the camera's picture into it as if it were lying on its side, and drew it at three quarters of its size.
const cam=$$('cam'),vid=$$('camV');
camFit=function(){const vw=vid.videoWidth||1,vh=vid.videoHeight||1,p=place(vw,vh);return {s:p.s,ox:p.left,oy:p.top,vw,vh}};
window.RWCAMV=(vw,vh)=>({x0:0,x1:vw,y0:0,y1:vh});
let QP=null;                                                              // the photo on the corner screen: its shape
const SHOT=new WeakMap();                                                 // what is known of a photo on the corner screen
const photo=mk(1,1);photo.id='qfPhoto';photo.className='qf-photo';photo.hidden=true;
qfLayout=function(){const img=$$('qfImg');if(!QP||!img)return;const p=place(QP.cw,QP.ch,QP.k);Object.assign(img.style,{position:'absolute',left:p.left+'px',top:p.top+'px',width:p.w+'px',height:p.h+'px',maxWidth:'none',maxHeight:'none'});follow()};
const follow=()=>{const s=$$('qfImg').style;for(const k of ['left','top','width','height','transform','transformOrigin'])if(photo.style[k]!==s[k])photo.style[k]=s[k]};      // (the pinch moves the image element; the photo itself goes with it)
{const st=$$('qfStage'),im=$$('qfImg');if(st&&im){im.after(photo);new MutationObserver(follow).observe(im,{attributes:true,attributeFilter:['style']})}}
window.addEventListener('resize',()=>{ins=null;if(QP)qfLayout()});
// the photo as it was taken, sharp enough for the screen
const showPhoto=crop=>{const src=(SHOT.get(crop)||{}).full,f=src&&src.width>crop.width?src:crop,k=Math.min(1,2532/Math.max(f.width,f.height));photo.width=Math.round(f.width*k);photo.height=Math.round(f.height*k);const g=photo.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(f,0,0,photo.width,photo.height);photo.hidden=false};
// a book that reaches past the screen's sides: how far the photo has to be drawn back for all its corners to be on the screen
function back(q,w,h){const W=innerWidth,H=innerHeight,p=place(w,h);let k=1;for(const c of q){const x=Math.abs(c.x-.5)*p.w,y=Math.abs(c.y-.5)*p.h;if(x>W/2)k=Math.min(k,(W/2-22)/x);if(y>H/2)k=Math.min(k,(H/2-90)/y)}return Math.max(k,Math.min(W/w,H/h)/Math.max(W/w,H/h))}

// ---------- 2. the card with the bar ----------
const WAIT=(()=>{const KEY='rw-wait',FIRST={find:1400,cut:1100};let avg={};try{avg=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  let box=null,bar,num,sub,an=null,creep=null,raf=0,t0=0,kind='',on=false;
  const make=()=>{box=document.createElement('div');box.id='rwWait';box.className='rw-wait';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');
    // (v143: the same window as the app's confirm window — its class, so its glass, its corners and its colours in every look)
    box.innerHTML='<div class="ask-card rww-card"><p class="rww-t">잠시만 기다려 주세요</p><em class="rww-num">0%</em><span class="rww-sub"></span><div class="rww-bar"><i></i></div></div>';document.body.append(box);bar=box.querySelector('i');num=box.querySelector('em');sub=box.querySelector('.rww-sub')};
  const part=()=>{try{const c=creep&&creep.effect.getComputedTiming(),a=an&&an.effect.getComputedTiming();if(c&&c.progress!=null&&c.localTime>=(c.delay||0)&&c.progress>0)return .9+.085*c.progress;if(a&&a.progress!=null)return .02+.88*a.progress}catch(e){}return .02};
  const tick=()=>{if(!on)return;num.textContent=Math.round(part()*100)+'%';raf=requestAnimationFrame(tick)};
  const clear=()=>{cancelAnimationFrame(raf);for(const a of [an,creep])try{a&&a.cancel()}catch(e){}an=creep=null};
  // the bar runs by itself (it goes on moving while the search keeps the page busy); past the usual time it creeps on
  const show=(k,text)=>{if(!box)make();clear();kind=k;t0=now();on=true;sub.textContent=text;num.textContent='2%';box.hidden=false;box.classList.remove('bye');const T=Math.max(450,Math.min(9000,(avg[k]||FIRST[k]||1200)*1.12));
    try{an=bar.animate([{transform:'scaleX(.02)'},{transform:'scaleX(.9)'}],{duration:T,easing:'cubic-bezier(.3,.5,.5,1)',fill:'forwards'});creep=bar.animate([{transform:'scaleX(.9)'},{transform:'scaleX(.985)'}],{duration:T*4+3000,delay:T,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})}catch(e){bar.style.transform='scaleX(.6)'}
    raf=requestAnimationFrame(tick)};
  const say=t=>{if(on&&sub.textContent!==t)sub.textContent=t};
  // full, a moment to see it full, away
  const done=async ok=>{if(!on)return;const ms=now()-t0,p=part();on=false;if(ok!==false&&ms>60&&ms<15000){avg[kind]=Math.round(avg[kind]?avg[kind]*.55+ms*.45:ms);try{localStorage.setItem(KEY,JSON.stringify(avg))}catch(e){}}
    clear();num.textContent='100%';try{const z=bar.animate([{transform:`scaleX(${p})`},{transform:'scaleX(1)'}],{duration:130,easing:'ease-out',fill:'forwards'});await Promise.race([z.finished,new Promise(r=>setTimeout(r,220))]);}catch(e){}
    box.classList.add('bye');setTimeout(()=>{if(!on){box.hidden=true;clear()}},130)};
  const hide=()=>{on=false;clear();if(box)box.hidden=true};
  return {show,say,done,hide,get on(){return on},get avg(){return avg}}})();
window.RWWAIT=WAIT;

// ---------- 2b. the two buttons under the photo: an arrow back on the left, a check on the right (v143) ----------
// 사용자: "이대로 쓰기랑 다시찍기를 그냥 아이콘으로 처리하는건 어떄? 체크랑 뭐 되돌리기 같은거", "체크랑 되돌리기는 좌우로". The words stay as their names for VoiceOver.
for(const [id,name,d] of [['qfRetake','다시 찍기','<path d="M4.6 5.2v5h5"/><path d="M5 10.2a7.6 7.6 0 1 1-.5 4.2"/>'],['qfOk','이대로 쓰기','<path d="M5 12.8l4.7 4.7L19.2 7.6"/>']]){const b=$$(id);if(!b)continue;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';b.setAttribute('aria-label',name);b.classList.remove('rw-round')}

// ---------- 3. after the shutter: looked for, shown, and nothing accepted before that ----------
const G={crop:null,mode:'front'};
const title=t=>{const e=$$('qfTitle');if(e)e.textContent=t},say=t=>{const e=$$('qfNote');if(e)e.textContent=t};
let warn=$$('qfWarn');if(!warn){warn=document.createElement('p');warn.id='qfWarn';warn.hidden=true;const n=$$('qfNote');if(n)n.after(warn)}
// how the photo itself came out, inside the found shape: blown-out light, too dark, or the book leaving the picture
function quality(crop,q,auto){try{const W=120,H=Math.max(8,Math.round(W*crop.height/crop.width)),c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(crop,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data,P=q.map(p=>[p.x*W,p.y*H]);const inside=(x,y)=>{let s=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr>0)s++;else if(cr<0)s--}return Math.abs(s)===4};
    let n=0,sum=0,hot=0,rest=0,halo=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inside(x+.5,y+.5))continue;const o=(y*W+x)*4,l=.299*d[o]+.587*d[o+1]+.114*d[o+2];n++;sum+=l;if(d[o]>252&&d[o+1]>252&&d[o+2]>250)hot++;else{rest+=l;if(l>205)halo++}}
    drop(c);if(n<24)return null;const e=auto||q,edge=Math.max(...[p=>p.x<.012,p=>p.x>.988,p=>p.y<.009,p=>p.y>.991].map(f=>e.filter(f).length));      // (a whole side on the photo's own edge)
    return {mean:sum/n,hot:hot/n,rest:n>hot?rest/(n-hot):255,halo:hot?halo/hot:0,edge,q:q.map(p=>[+p.x.toFixed(3),+p.y.toFixed(3)])}}catch(e){return null}}
function verdict(crop,mode,many){const q=SAMC.crop===crop?SAMC.q:null,sp=mode==='spine';
  if(q){title(sp?'책등을 이렇게 찾았어요':'표지를 이렇게 찾았어요');say(many?'맞으면 체크, 다른 책이면 그 책을 톡 치세요.':'맞으면 체크를 눌러요. 어긋났으면 점을 끌어 맞춰요.')}
  else{title('책을 찾지 못했어요');say('점을 끌어 책 모서리에 맞추거나, 다시 찍어 주세요.')}
  const m=q&&quality(crop,q,(SHOT.get(crop)||{}).auto);let w='';
  if(m){if(m.edge>=2)w='책이 화면 밖으로 나간 것 같아요. 전체가 들어오게 다시 찍어 보세요.';
    else if(m.hot>.03&&m.hot<.35&&m.rest<205&&m.halo>.45)w='빛이 반사돼 하얗게 날아간 곳이 있어요. 각도를 바꿔 다시 찍으면 더 깨끗해요.';
    else if(m.mean<48)w='사진이 어두워요. 밝은 곳에서 다시 찍으면 더 잘 나와요.'}
  warn.textContent=w;warn.hidden=!w;window.RWSHOT={found:!!q,quality:m,warn:w}}
const gate=on=>{root.classList.toggle('qf-finding',on);const ok=$$('qfOk');if(ok)ok.disabled=on};
function begin(crop,mode){G.crop=crop;G.mode=mode;gate(true);warn.hidden=true;title(mode==='spine'?'책등을 찾는 중이에요':'표지를 찾는 중이에요');say('찍은 사진에서 찾고 있어요');WAIT.show('find',mode==='spine'?'사진에서 책등을 찾고 있어요':'사진에서 표지를 찾고 있어요')}
// one line at the foot of 설정 on how the last one went ("최근 촬영 …"): nothing else about it can be seen from outside the phone
function jot(crop){try{const S=SHOT.get(crop)||{},L=S.L||{},b=[({spine:'책등',front:'앞표지',back:'뒤표지'})[S.mode]||S.mode||'',L.how||'없음'];if(L.conf!==undefined)b.push('conf '+L.conf);if(L.sc!==undefined)b.push('변 '+L.sc+'/'+L.low);if(L.move!==undefined)b.push('옮김 '+L.move);if(L.n!==undefined)b.push('본 책 '+L.n);
    if(L.sub)b.push('누끼 '+L.sub.n+'개 '+L.sub.ms+'ms'+(L.ring?' 둘레 '+L.ring:'')+(L.sub.fix?' '+L.sub.fix:'')+(L.sub.err?' err '+L.sub.err:''));if(L.neterr)b.push('모델 '+L.neterr);b.push('찾기 '+(L.ms/1000||0).toFixed(1)+'초 ('+(L.T||'')+')');
    b.push('사진 '+crop.width+'×'+crop.height);if(S.note)b.push(S.note);if(S.used)b.push(S.used);if(S.cut)b.push('다듬기 '+(S.cut/1000).toFixed(1)+'초');if(S.kept)b.push('저장 '+S.kept);
    localStorage.setItem('rw-lastshot',JSON.stringify({t:Date.now(),v:typeof SAI_VER==='string'?SAI_VER:'',m:b.filter(Boolean).join(' · ').slice(0,520)}))}catch(e){}}
function shots(crop){let s=SHOT.get(crop);if(!s){s={};SHOT.set(crop,s)}return s}
async function run(crop,mode){const S=shots(crop);try{await search(crop,mode,S)}finally{S.tell&&S.tell()}}
async function search(crop,mode,S){S.mode=mode;let r=null;
  try{await shown();r=await RWFIND.find(crop,mode,{full:S.full||null,at:window.PICK&&PICK.crop===crop?PICK:null});S.L=r.L;S.run=r.run}catch(e){window.RWERR&&RWERR('find',e)}
  if(PEND.crop!==crop)return;const inn=q=>RWFIND.inward(q,crop.width,crop.height);PEND.q=r&&r.q?inn(r.q):null;if(r&&r.q&&!SAMC.touched){SAMC.crop=crop;SAMC.q=PEND.q;S.auto=r.q}
  const q=r&&r.q,xs=q&&q.map(p=>p.x),ys=q&&q.map(p=>p.y),many=q&&r.others.length?r.others.map(o=>({x0:o.x0,y0:o.y0,x1:o.x1,y1:o.y1,conf:.9})):[];
  YNET.sel=many.length?{crop,all:[{x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys),conf:1}].concat(many)}:null;
  if(q&&QP){const k=back(q,QP.cw,QP.ch);if(k<QP.k){QP.k=k;qfLayout()}}
  if(!$$('quadFix').hidden&&$$('qfAuto').onclick)$$('qfAuto').onclick();
  await WAIT.done();if(G.crop!==crop)return;G.crop=null;gate(false);if(!$$('quadFix').hidden)verdict(crop,mode,many.length>0);jot(crop)}
stillFindQuad=function(crop,mode){if(SAMC.crop===crop&&SAMC.q)return SAMC.q;const wait=[{x:.2,y:.15},{x:.8,y:.15},{x:.8,y:.85},{x:.2,y:.85}];if(PEND.crop===crop)return PEND.q===undefined?wait:PEND.q;
  PEND.crop=crop;PEND.mode=mode;PEND.guide=null;PEND.q=undefined;SAMC.touched=false;SAMC.q=null;SAMC.crop=null;run(crop,mode);return wait};
samRefine=async function(){};                                              // the older searches are not asked any more
{const _f=quadFix;quadFix=function(crop,mode,gf){begin(crop,mode);QP={cw:crop.width,ch:crop.height,k:1};window.QF_FRAME=null;
    // the photo itself is put on the screen as it is (no JPEG made of it and read back); the image element only keeps its place
    const c=photo;showPhoto(crop);if(!crop.toDataURL.rw){const f=()=>'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';f.rw=1;crop.toDataURL=f}
    const p=_f.apply(this,arguments);qfLayout();begin(crop,mode);
    const end=()=>{delete crop.toDataURL;QP=null;c.hidden=true;c.width=c.height=1;if(G.crop===crop)G.crop=null;gate(false);WAIT.hide();warn.hidden=true};p.then(end,end);return p}}
// another book of the photo, tapped: its corners come from what our net already said
ynetRepick=async function(at){const crop=PEND.crop,mode=PEND.mode||'spine',S=crop&&SHOT.get(crop);if(!S||!S.run||$$('quadFix').hidden)return false;let q=null;try{q=RWFIND.other(S.run,crop,S.full,mode,at)}catch(e){window.RWERR&&RWERR('other',e)}if(!q)return false;
  SAMC.crop=crop;SAMC.q=RWFIND.inward(q,crop.width,crop.height);SAMC.touched=false;S.auto=q;S.hiAuto=null;S.again&&S.again();if(QP){const k=back(q,QP.cw,QP.ch);if(k<QP.k){QP.k=k;qfLayout()}}$$('qfAuto').onclick&&$$('qfAuto').onclick();warn.hidden=true;say(mode==='spine'?'그 책등으로 바꿨어요. 맞으면 체크를 눌러요.':'그 표지로 바꿨어요. 맞으면 체크를 눌러요.');return true};
// a box drawn on the photo: looked for again inside it
redetectIn=async function(r){const crop=PEND.crop,mode=PEND.mode||'spine',S=crop&&shots(crop);if(!crop||$$('quadFix').hidden)return;const mx=r.w*.12,my=r.h*.06,X0=Math.max(0,r.x-mx),Y0=Math.max(0,r.y-my),X1=Math.min(1,r.x+r.w+mx),Y1=Math.min(1,r.y+r.h+my);
  gate(true);WAIT.show('find','네모 안에서 다시 찾고 있어요');await shown();let q=null;try{const cut=c=>{const s=mk((X1-X0)*c.width,(Y1-Y0)*c.height);s.getContext('2d').drawImage(c,X0*c.width,Y0*c.height,(X1-X0)*c.width,(Y1-Y0)*c.height,0,0,s.width,s.height);return s},a=cut(crop),b=S.full?cut(S.full):null,f=await RWFIND.find(a,mode,{full:b});drop(a);drop(b);q=f.q&&f.q.map(p=>({x:X0+p.x*(X1-X0),y:Y0+p.y*(Y1-Y0)}))}catch(e){window.RWERR&&RWERR('box',e)}
  await WAIT.done();if(PEND.crop!==crop||$$('quadFix').hidden)return;gate(false);if(q){SAMC.crop=crop;SAMC.q=RWFIND.inward(q,crop.width,crop.height);SAMC.touched=false;S.auto=q;S.hiAuto=null;S.again&&S.again();$$('qfAuto').onclick&&$$('qfAuto').onclick()}warn.hidden=true;
  say(q?'네모 안에서 다시 찾았어요. 맞으면 체크를 눌러요.':'네모 안에서 찾지 못했어요. 점을 끌어 맞춰 주세요.')};
{const svg=$$('qfSvg');if(svg)svg.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.qf-hit,.qf-mid-hit'))warn.hidden=true},true)}

// ---------- 4. the camera's own large photograph, behind ----------
// It is taken a moment after the picture on the screen, so the book lies a little differently in it: its four edges are
// read afresh there, from where they were found on the screen. What the reader moved by hand is carried over with them.
const len=(a,b,w,h)=>Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);
// how much of one shape lies in another, roughly (on a grid)
function share(a,b){const inn=(q,x,y)=>{let s=0;for(let i=0;i<4;i++){const p=q[i],n=q[(i+1)%4];s+=(n.x-p.x)*(y-p.y)-(n.y-p.y)*(x-p.x)>0?1:-1}return Math.abs(s)===4};let n=0,k=0;for(let i=1;i<24;i++)for(let j=1;j<24;j++){const u=i/24,v=j/24,x=(a[0].x*(1-u)+a[1].x*u)*(1-v)+(a[3].x*(1-u)+a[2].x*u)*v,y=(a[0].y*(1-u)+a[1].y*u)*(1-v)+(a[3].y*(1-u)+a[2].y*u)*v;n++;if(inn(b,x,y))k++}return k/n}
function alikeQ(a,wa,ha,b,wb,hb){const s=q=>[0,1,2,3].map(i=>[q[i],q[(i+1)%4]]),A=s(a).map(([p,q])=>len(p,q,wa,ha)),B=s(b).map(([p,q])=>len(p,q,wb,hb)),k=(B[0]+B[1]+B[2]+B[3])/(A[0]+A[1]+A[2]+A[3]);const long=Math.max(...A);return A.every((v,i)=>Math.abs(B[i]/k-v)<long*.035)}
async function match(S){const crop=S.crop,c=S.hi;if(!c||!S.auto)return null;const f=S.hiPart||[0,0,1,1],q0=S.auto.map(p=>({x:(p.x-f[0])/(f[2]-f[0]),y:(p.y-f[1])/(f[3]-f[1])}));const P=S.hiPx||(S.hiPx=RWFIND.pixels(c,2016));
  for(const reach of [1,2]){const z=RWFIND.settle(P,q0,reach);if(z&&z.low>.3&&z.sc>.6*((S.L&&S.L.sc)||1)&&alikeQ(S.auto,crop.width,crop.height,z.q,c.width,c.height))return z.q;await shown()}
  try{const r=await RWFIND.find(c,S.mode,{at:{x:q0.reduce((s,p)=>s+p.x,0)/4,y:q0.reduce((s,p)=>s+p.y,0)/4}});if(r.q&&alikeQ(S.auto,crop.width,crop.height,r.q,c.width,c.height))return r.q}catch(e){}return null}

// ---------- 5. the shutter ----------
$$('camShot').onclick=async()=>{const v=vid;if(!v.videoWidth||!CAM.stream||CAM.shooting)return;CAM.shooting=true;const mode=CAM.mode,vw=v.videoWidth,vh=v.videoHeight,resolve=CAM.resolve;
  cam.classList.add('flash');setTimeout(()=>cam.classList.remove('flash'),160);const old=$$('camTitle').textContent;let S=null;
  try{
    const still=window.RWSTILL&&RWSTILL.begin?RWSTILL.begin(CAM.stream):null;
    // the sharpest of three pictures in a row
    const full=mk(vw,vh),fg=full.getContext('2d');let best=-1;for(let i=0;i<3;i++){if(i)await v78NextFrame(v);if(!CAM.stream||v.videoWidth!==vw)break;const s=v78Sharp(v,{x:.2,y:.15,w:.6,h:.7});if(s>best){best=s;fg.drawImage(v,0,0,vw,vh)}}
    if(!CAM.stream){drop(full);return}
    const k=Math.min(1,1600/Math.max(vw,vh)),crop=mk(vw*k,vh*k),cg=crop.getContext('2d',{willReadFrequently:true});cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';cg.drawImage(full,0,0,crop.width,crop.height);
    S=shots(crop);S.crop=crop;S.mode=mode;S.full=full;S.note='영상 '+vw+'×'+vh;const found=new Promise(r=>S.tell=r);
    // the large photograph, when it comes: kept, and its edges read once the book has been found on the screen
    const large=(async()=>{let H=null;try{H=still?await RWSTILL.finish(still,full,0,0,vw,vh):null}catch(e){}S.note=window.RWSTILL&&RWSTILL.note||S.note;if(!H)return null;if(S.over){H.done();return null}
      try{const q=Math.min(1,4032/Math.max(H.w,H.h)),c=mk(H.w*q,H.h*q),g=c.getContext('2d');H.draw(g,c.width,c.height);if(!g.getImageData(c.width>>1,c.height>>1,1,1).data[3])throw new Error('빈 그림');H.done();if(S.over){drop(c);return null}S.hi=c;if(H.f)S.hiPart=[H.f[0]/vw,H.f[1]/vh,H.f[2]/vw,H.f[3]/vh]}catch(e){H.fail(e);S.note=RWSTILL.note;return null}
      await found;if(S.over)return null;await shown();S.hiAuto=await match(S);return S.hiAuto})();
    S.again=()=>{S.hiWork=match(S).then(q=>{S.hiAuto=q;return q})};S.hiWork=large;
    // (the camera's picture runs on under the photo, not stopped and started again: on the iPhone what is laid out before the first frame is what is known to be right)
    const q=await quadFix(crop,mode,null);
    if(q==='retake'){S.over=true;release(S);document.body.style.overflow='hidden';$$('camTitle').textContent=old;CAM.shooting=false;try{await v.play()}catch(e){}
      if(!CAM.stream||!CAM.stream.getTracks().some(t=>t.readyState==='live')){CAM.resolve=null;const o=QF.opts||{};camClose(null);resolve&&resolve(await openCamera(mode,o))}return}
    // the yes: the face is cut from the large photograph when its edges are known, else from the picture on the screen
    WAIT.show('cut',mode==='spine'?'책등을 반듯하게 다듬고 있어요':'표지를 반듯하게 다듬고 있어요');gate(true);$$('quadFix').hidden=false;showPhoto(crop);const t0=now();await shown();
    if(!S.hiAuto&&S.hiWork)await Promise.race([S.hiWork,new Promise(r=>setTimeout(r,1800))]);
    // corners put by hand round something else than what was found (or nothing was found): the large photograph is read afresh
    // from them, if there are edges where they were put; else the picture on the screen is what is cut
    if(S.hi&&SAMC.touched&&!(S.auto&&S.hiAuto&&share(q,S.auto)>.5)){const z=RWFIND.settle(RWFIND.pixels(crop,1600),q,.5);S.hiAuto=null;if(z&&z.low>.5&&q.every((c,i)=>len(c,z.q[i],crop.width,crop.height)<Math.max(crop.width,crop.height)*.012)){S.auto=z.q;S.hiAuto=await match(S)}}
    let from=full,use=q;if(S.hi&&S.hiAuto&&S.auto){const h=RWFIND.homography(S.auto.map(p=>[p.x,p.y]),S.hiAuto.map(p=>[p.x,p.y]));if(h){const z=q.map(p=>RWFIND.carry(h,p));if(z.every(p=>p.x>-.03&&p.x<1.03&&p.y>-.03&&p.y<1.03)){from=S.hi;use=z;S.used='원본으로 자름'}}}
    if(!S.used)S.used=S.hi?'원본의 변을 못 맞춰 영상으로 자름':'영상으로 자름';
    PEND.mode=mode;const out=warpOrCrop(from,use,mode==='spine'?1400:1200);await shown();
    let res;if(mode==='spine')res={mode,cut:cutFromCanvas(out)};else{CV.lastTight=true;res={mode,img:out.toDataURL('image/jpeg',.92)}}
    S.cut=now()-t0;S.kept=out.width+'×'+out.height+(RWSTILL.grown?' ('+RWSTILL.grown+'배로 키움)':'');S.over=true;jot(crop);release(S);
    await WAIT.done();gate(false);$$('quadFix').hidden=true;photo.hidden=true;photo.width=photo.height=1;document.body.style.overflow='';
    CAM.resolve=null;CAM.shooting=false;PARK.next=true;camClose(null);resolve&&resolve(res)}
  catch(e){console.error('shot',e);window.RWERR&&RWERR('shot',e);WAIT.hide();gate(false);$$('quadFix').hidden=true;photo.hidden=true;if(S)release(S);try{v.play()}catch(x){}showToast('사진을 다듬지 못했어요. 다시 찍어 주세요',2200)}
  finally{CAM.shooting=false}};
function release(S){drop(S.full);drop(S.hi);S.full=S.hi=null;S.hiPx=null;S.run=null}

// ---------- 6. the camera stays on between the faces of one book ----------
// Opening it takes the phone about a second each time. After a face is taken it is held for a moment; the next face, if it
// comes, goes on with it, otherwise it is switched off. (See build.py: openCamera asks here first, camClose hands over here.)
const PARK=window.RWPARK={next:false,stream:null,timer:0,keep(s){const n=this.next;this.next=false;if(!n||!s||!s.getTracks().some(t=>t.readyState==='live'))return false;this.stop();this.stream=s;this.timer=setTimeout(()=>this.stop(),1500);return true},
  take(){clearTimeout(this.timer);const s=this.stream;this.stream=null;return s&&s.getTracks().some(t=>t.readyState==='live')?s:null},stop(){clearTimeout(this.timer);if(this.stream){this.stream.getTracks().forEach(t=>t.stop());this.stream=null}}};
// what the search needs is fetched while the reader is still aiming; nothing is looked for until the shutter
{const _o=openCamera,NAME={spine:'책등',front:'앞표지',back:'뒤표지'};openCamera=function(mode){try{setTimeout(()=>RWFIND.warm(),250)}catch(e){}const p=_o.apply(this,arguments);
  if(NAME[mode])try{$$('camTitle').textContent=NAME[mode]}catch(e){}return p}}

// ---------- 7. a spine taken anew from the open book ----------
// 사용자: "오류 떠서 사진이 안 넘어가". The camera hands over a finished spine since v45; this door still waited for a raw photograph
// to look for a spine in, and said "사진을 읽지 못했어요" every time. The book's thickness follows the new spine, unless a
// shop told us its measures.
applySpine=async function(b,got){if(!b)return;let cut=got&&got.cut||null;
  if(!cut){const src=typeof got==='string'?got:got&&got.src;showToast('책등을 다듬는 중이에요…',0);try{if(!src)throw new Error('사진 없음');cut=await detectSpine(src)}catch(e){showToast('사진을 읽지 못했어요. 다시 찍어 볼까요?',2200);return}}
  if(cut.aspect<1&&typeof rotateCut==='function')try{await rotateCut(cut,90)}catch(e){}
  b.spine=cut.spine;b.color=cut.color;b.ink=cut.ink;if(b.dsig)delete b.dsig;const w0=b.width;
  if(b.user&&b.src!=='isbn'&&cut.aspect>1){if(Array.isArray(b.mm)&&b.mm[1]>0){const d=Math.max(3,Math.min(90,b.mm[1]/cut.aspect));b.mm=[b.mm[0],b.mm[1],Math.round(d*10)/10];b.width=Math.round(Math.max(5,d));b.aspect=b.mm[1]/Math.max(1,d)}
    else{const z=bookSizeFrom(cut.aspect);b.aspect=cut.aspect;b.width=Math.round(Math.max(10,Math.min(64,(b.height||z.height)/cut.aspect)))}delete b.twin}
  const el=bookButtons[b.id];if(el){el.style.setProperty('--color',b.color);el.style.setProperty('--ink',b.ink);el.style.setProperty('--sw',b.width+'px');const sp=el.querySelector('.shelf-spine');if(sp){const img=imageHtml(b.spine);img.className='spine-photo';sp.replaceChildren(img)}}
  if(current===b){object.style.setProperty('--bc',b.color);object.style.setProperty('--bi',b.ink);$$('left').replaceChildren(imageHtml(b.spine));updatePhoto()}
  if(b.user)await store.put(userRecord(b));else await saveBook(b);showToast('책등을 바꿨어요',1400);
  // its neighbours on the shelf make room for the new thickness once the book is closed
  if(b.width!==w0){const t=setInterval(()=>{const m=$$('modal');if(m&&m.classList.contains('open'))return;clearInterval(t);try{render();fitTitles();placeDom();wakePhysics();window.RWLIVE&&RWLIVE.all&&RWLIVE.all()}catch(e){console.warn('reshelve',e)}},350)}};
{const b=$$('bkSpine');if(b)b.onclick=async()=>{const bk=current;if(!bk)return;const r=await openCamera('spine',{title:`${bk.title} · 책등`});if(r==='fallback'){$$('uploadSpine').click();return}if(!r)return;await applySpine(bk,r)}}
window.RWSHOTS={of:c=>SHOT.get(c),place,back,quality,match};
})();
