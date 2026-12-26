
// ===== v125 — the cameras say how to take a good picture; the photo is searched after the shutter and shown for a yes =====
// 사용자(아이폰): "바코드는 위에 비추면 바로 읽어요를 왜 틀에 가둬놨어 틀 빼주고 · 원래 전면이랑 후면표지는 잘 찍고 인식 잘했는데 지금은
//  이상하네 · 사진을 찍으면 그냥 거기서 인식을 해달라니까 위에 안내만 해줘 (빛이 너무 강하거나, 표지가 카메라 안에 다 들어오도록, 책등이랑 전부)
//  · 카메라에서 자동으로 인식 시키지 말고 찍으면 그 다음에 확인하고 내가 체크나 버튼 누르면 넘기는걸로".
// What was wrong: the book is found in the photo in two steps, and the second (the model) takes a second or two — longer
// on a phone. Until it answered, the corner screen showed a stand-in rectangle and "이대로 쓰기" already worked. While
// the camera had a frame that rectangle was the frame, so an early tap still gave a fair cover; without the frame it is
// just a rectangle. Measured on ten drawn scenes the final answer is as good as it was with the frame (covtest.js).
// Now: nothing can be accepted until the search has finished; then the result is shown, with what to do, and a note
// when the photo itself is the problem (glare, too dark, the book running off the picture).
(()=>{
const root=document.documentElement;
// ---------- 1. the cameras: a title and how to shoot, as on the barcode screen ----------
const TIPS={spine:['책등 전체가 화면에 들어오게, 세워서 찍어요','빛이 반사되면 각도를 조금 바꿔요'],
  front:['앞표지 전체가 화면에 들어오게 찍어요','빛이 반사되면 각도를 조금 바꿔요'],
  back:['뒤표지 전체가 화면에 들어오게 찍어요','빛이 반사되면 각도를 조금 바꿔요']};
const cam=document.getElementById('cam');
if(cam&&typeof openCamera==='function'){const tip=document.createElement('p');tip.id='camTip';tip.setAttribute('aria-live','polite');cam.append(tip);
  let skip=false;
  const paint=()=>{try{const m=(typeof CAM!=='undefined'&&CAM.mode)||'front',t=TIPS[m]||TIPS.front;const h=`<span>${t[0]}</span><span>${t[1]}</span>`+(skip?'<span>없으면 X를 눌러 건너뛰어요</span>':'');if(tip.innerHTML!==h)tip.innerHTML=h}catch(e){}};
  const _open=openCamera;openCamera=function(mode,o){skip=!!(o&&o.skip);const p=_open.apply(this,arguments);try{paint();setTimeout(paint,300);setTimeout(paint,1200)}catch(e){}return p};
  cam.addEventListener('click',()=>setTimeout(paint,60))}   // the front/back switch, if it is shown

// ---------- 2. after the shutter: search first, then show, then wait for the yes ----------
if(typeof quadFix!=='function'||typeof samRefine!=='function'||typeof stillFindQuad!=='function')return;
const $$=id=>document.getElementById(id),G={crop:null,mode:'front',timer:0};
const title=t=>{const e=$$('qfTitle');if(e)e.textContent=t},say=t=>{const e=$$('qfNote');if(e)e.textContent=t};
let warn=$$('qfWarn');if(!warn){warn=document.createElement('p');warn.id='qfWarn';warn.hidden=true;const n=$$('qfNote');if(n)n.after(warn)}
function begin(crop,mode){G.crop=crop;G.mode=mode;root.classList.add('qf-finding');const ok=$$('qfOk');if(ok)ok.disabled=true;warn.hidden=true;
  clearTimeout(G.timer);G.timer=setTimeout(()=>finish(crop),20000);                     // never stuck: after 20 s the hand takes over
  title(mode==='spine'?'책등을 찾는 중이에요':'표지를 찾는 중이에요');say('사진에서 찾는 중이에요…')}
// how the photo itself came out, inside the found shape: blown-out light, too dark, or the book leaving the picture
function quality(crop,q){try{const W=120,H=Math.max(8,Math.round(W*crop.height/crop.width)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(crop,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data,P=q.map(p=>[p.x*W,p.y*H]);const inside=(x,y)=>{let s=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr>0)s++;else if(cr<0)s--}return Math.abs(s)===4};
    let n=0,sum=0,hot=0,rest=0,halo=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inside(x+.5,y+.5))continue;const o=(y*W+x)*4,l=.299*d[o]+.587*d[o+1]+.114*d[o+2];n++;sum+=l;if(d[o]>252&&d[o+1]>252&&d[o+2]>250)hot++;else{rest+=l;if(l>205)halo++}}
    c.width=c.height=0;if(n<50)return null;const edge=q.filter(p=>p.x<.02||p.x>.98||p.y<.02||p.y>.98).length;
    return {mean:sum/n,hot:hot/n,rest:n>hot?rest/(n-hot):255,halo:hot?halo/hot:0,edge,q:q.map(p=>[+p.x.toFixed(3),+p.y.toFixed(3)])}}catch(e){return null}}
function verdict(crop){let q=null,found=false;try{if(SAMC.crop===crop&&SAMC.q){q=SAMC.q;found=true}else if(PEND.crop===crop&&PEND.q){q=PEND.q;found=true}}catch(e){}
  const sp=G.mode==='spine',old=($$('qfNote')||{}).textContent||'';
  if(found){title(sp?'책등을 이렇게 찾았어요':'표지를 이렇게 찾았어요');say(/다른 책/.test(old)?'맞으면 이대로 쓰기. 다른 책이면 그 책을 톡 치세요.':'맞으면 이대로 쓰기를 눌러요. 어긋났으면 점을 끌어 맞춰요.')}
  else{title('책을 찾지 못했어요');say('점을 끌어 책 모서리에 맞추거나, 다시 찍어 주세요.')}
  const m=q&&quality(crop,q);let w='';
  if(m){if(m.edge>=2){w='책이 화면 밖으로 나간 것 같아요. 전체가 들어오게 다시 찍어 보세요.';
      try{window.RWERR&&window.RWSUBJ&&RWERR('shot','edge '+JSON.stringify(RWSUBJ.last()))}catch(e){}}   // v136: what the search said, for the foot of 설정 (to tell a hand from a book that left the picture)
    else if(m.hot>.03&&m.hot<.35&&m.rest<205&&m.halo>.45)w='빛이 반사돼 하얗게 날아간 곳이 있어요. 각도를 바꿔 다시 찍으면 더 깨끗해요.';
    else if(m.mean<48)w='사진이 어두워요. 밝은 곳에서 다시 찍으면 더 잘 나와요.'}
  warn.textContent=w;warn.hidden=!w;window.RWSHOT={found,quality:m,warn:w}}
function finish(crop){if(G.crop!==crop)return;G.crop=null;clearTimeout(G.timer);root.classList.remove('qf-finding');const ok=$$('qfOk');if(ok)ok.disabled=false;
  if(!$$('quadFix').hidden)verdict(crop)}
{const _s=stillFindQuad;stillFindQuad=function(crop,mode,guide){let fresh=false;try{fresh=PEND.crop!==crop&&!(SAMC.crop===crop&&SAMC.q)}catch(e){}
  const r=_s.apply(this,arguments);if(fresh&&G.crop!==crop)begin(crop,mode);return r}}
// (tried and dropped: cutting the found book out and searching it a second time — on the ten test scenes the corners
// came out worse, up to 9% off against 1–6%, so the first answer stands)
{const _r=samRefine;samRefine=async function(crop,mode,guide,q0){try{return await _r.apply(this,arguments)}finally{finish(crop)}}}
{const _f=quadFix;quadFix=function(crop,mode,gf){let known=false;try{known=SAMC.crop===crop&&!!SAMC.q}catch(e){}
  if(!known)begin(crop,mode);                                                     // the gate is up before the photo is even on screen
  const p=_f.apply(this,arguments);
  try{if(G.crop===crop)title(mode==='spine'?'책등을 찾는 중이에요':'표지를 찾는 중이에요')}catch(e){}
  const done=()=>{if(G.crop===crop){G.crop=null;clearTimeout(G.timer)}root.classList.remove('qf-finding');const ok=$$('qfOk');if(ok)ok.disabled=false;warn.hidden=true};
  p.then(done,done);return p}}
// a corner moved by hand, or another book tapped, is the reader's own answer: the notes stay out of the way
{const svg=$$('qfSvg');if(svg)svg.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.qf-hit,.qf-mid-hit'))warn.hidden=true},true)}
})();
