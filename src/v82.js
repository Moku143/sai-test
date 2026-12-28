// ===== v114 — the cameras, light =====
// What the two web cameras share: the flash (shown only when the phone lets a page switch it) and the zoom (the lens
// itself when the phone allows, otherwise the picture is enlarged and the shot cut to what is seen).
(()=>{
const BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L5 13.5h6L10 22l9-12.5h-6.2z"/></svg>';
const S=new WeakMap(); // per video: {track,real,z,min,max}
function attach(stream,video,torchBtn,zoomBox){const track=stream&&stream.getVideoTracks&&stream.getVideoTracks()[0];if(!track||!video)return;
  let cap={};try{cap=track.getCapabilities?track.getCapabilities():{}}catch(e){}
  const st={track,z:1,real:!!(cap.zoom&&cap.zoom.max>=2&&cap.zoom.min<=1),min:cap.zoom?cap.zoom.min:1,max:cap.zoom?cap.zoom.max:1};S.set(video,st);video.style.transform='';
  if(torchBtn){torchBtn.innerHTML=BOLT;torchBtn.hidden=!cap.torch;torchBtn.setAttribute('aria-pressed','false');
    torchBtn.onclick=async()=>{const on=torchBtn.getAttribute('aria-pressed')!=='true';try{await track.applyConstraints({advanced:[{torch:on}]});torchBtn.setAttribute('aria-pressed',String(on))}catch(e){torchBtn.hidden=true}}}
  if(zoomBox){const paint=()=>{zoomBox.innerHTML=[1,2].map(z=>`<button type="button" data-z="${z}" aria-pressed="${st.z===z}" aria-label="${z}배">${z}${st.z===z?'×':''}</button>`).join('');
      zoomBox.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();set(+b.dataset.z)})};
    const set=async z=>{st.z=z;if(st.real){try{await track.applyConstraints({advanced:[{zoom:Math.min(st.max,Math.max(st.min,z))}]})}catch(e){st.real=false}}
      video.style.transform=st.real||z===1?'':`scale(${z})`;paint()};
    paint()}}
// how much the picture is enlarged on the screen without the lens (1 when the lens does the zooming)
const scaleOf=video=>{const st=S.get(video);return st&&!st.real?st.z:1};
window.RWCAM={attach,scaleOf,state:v=>S.get(v)};

// ---------- covers and spines ----------
if(typeof openCamera==='function'&&$('cam')){
  const top=document.querySelector('#cam .cam-top'),bot=document.querySelector('#cam .cam-bot'),row=document.querySelector('#cam .cam-row')||$('camShot');
  const torch=document.createElement('button');torch.type='button';torch.id='camTorch';torch.className='cam-g';torch.hidden=true;torch.setAttribute('aria-label','플래시');torch.innerHTML=BOLT;top.prepend(torch);
  // v139: no zoom here any more ("확대도 할 필요 있나"): the cover is cut from a full-size still, so there are pixels to
  // spare, and enlarging the preview only cut the frame down. (The barcode reader keeps its own.)
  const zoom=null;
  // the first-time pages explained the frame; there is no frame any more
  try{localStorage.setItem('sai-guide-spine','1');localStorage.setItem('sai-guide-cover','1')}catch(e){}
  const _open=openCamera;
  openCamera=function(mode,o){const p=_open.apply(this,arguments);let n=0;const t=setInterval(()=>{if(++n>400){clearInterval(t);return}
      if(typeof CAM==='undefined'||!CAM.stream||$('cam').hidden)return;clearInterval(t);
      attach(CAM.stream,$('camV'),torch,zoom);$('camTitle').textContent=CAM_NAME[CAM.mode]||'';
      // nothing is read while the camera moves, so the model that finds the book on the still photo is made ready now
      try{if(typeof ynetOK==='function'&&ynetOK()&&typeof YNET!=='undefined'&&!YNET.sess&&typeof ynetLoad==='function')ynetLoad().catch(()=>{})}catch(e){}},50);return p};
  if(typeof liveTick==='function')liveTick=async function(){};
  // what is taken is what is seen: the part of the camera's picture that is on the screen (see build.py, the shutter)
  window.RWCAMV=(vw,vh)=>{const W=innerWidth,H=innerHeight,s=Math.max(W/vw,H/vh)*scaleOf($('camV')),w=Math.min(vw,W/s),h=Math.min(vh,H/s);return {x0:(vw-w)/2,x1:(vw+w)/2,y0:(vh-h)/2,y1:(vh+h)/2}};
  // the corner screen says what to do in the same voice
  try{const N=window.QF_NOTES;if(N){N.guide='책을 찾지 못했어요. 점을 끌어 책 모서리에 맞춰 주세요.';N.none='책을 찾지 못했어요. 점을 끌어 책 모서리에 맞춰 주세요.'}}catch(e){}
}
// ---------- the barcode: while a sheet is up the camera's buttons are put away ----------
{const sh=$('bcSheet'),bc=$('bcCam');if(sh&&bc){const sync=()=>bc.classList.toggle('bc-up',!sh.hidden);new MutationObserver(sync).observe(sh,{attributes:true,attributeFilter:['hidden']});sync()}}
})();

// ===== v115 — no "이렇게 꽂을까요?" =====
// The corner screen is already the check: "이대로 쓰기" there puts the book on the shelf (after the covers, when they
// are asked for). A spine taken lying down is stood up by itself. What that screen was for moves into the open book's
// ⋯ menu: giving the book its name, and turning a spine that came out upside down.
(()=>{
// v116: at the very end one light sheet asks what the pictures cannot say: the book's name, who wrote it, and what kind
// of book it is (its height on the shelf). Its thickness always follows the spine that was photographed.
const KINDS=[['auto','사진대로',null],['bunko','문고',[105,148]],['comic','만화책',[128,182]],['novel','소설',[128,188]],['book','단행본',[152,225]],['big','큰 책',[188,257]],['mag','잡지',[210,280]]];
const sizeFor=(kind,aspect)=>{const k=KINDS.find(x=>x[0]===kind);if(!k||!k[2])return {...bookSizeFrom(aspect),mm:null};
  const [w,h]=k[2],d=Math.max(3,Math.min(90,h/Math.max(1,aspect)));return {height:Math.round(Math.max(120,Math.min(280,h))),width:Math.round(Math.max(5,Math.min(90,d))),mm:[w,h,Math.round(d*10)/10]}};
function nameSheet(cut){return new Promise(res=>{let box=$('nbSheet');if(!box){box=document.createElement('div');box.id='nbSheet';box.className='nb-wrap';box.hidden=true;document.body.append(box)}
  let kind='auto';try{kind=localStorage.getItem('rw-kind')||'auto'}catch(e){}if(!KINDS.some(k=>k[0]===kind))kind='auto';
  const n=books.filter(b=>b.user).length+1;
  box.innerHTML=`<div class="bc-sheet nb-sheet" role="dialog" aria-label="책 정보"><i class="rw-grab"></i><div class="bc-head"><b>어떤 책인가요?</b><span>안 적어도 돼요. 제목은 책을 열어 나중에 바꿀 수 있어요.</span></div>
    <input id="nbT" class="bc-in" maxlength="40" placeholder="제목 (비워 두면 '새로 꽂은 책 ${n}')" aria-label="제목" autocomplete="off"><input id="nbA" class="bc-in" maxlength="40" placeholder="지은이" aria-label="지은이" autocomplete="off">
    <div class="nb-kinds" id="nbKinds" role="radiogroup" aria-label="책 크기">${KINDS.map(([id,name,mm])=>`<button type="button" role="radio" data-k="${id}" aria-checked="${id===kind}"><b>${name}</b><small>${mm?mm[0]+'×'+mm[1]:'비율대로'}</small></button>`).join('')}</div>
    <p class="bc-tip" id="nbTip"></p><button type="button" class="rw-primary" id="nbGo"><span>책장에 꽂기</span></button></div>`;
  const tip=()=>{const z=sizeFor(kind,cut.aspect);$('nbTip').textContent=z.mm?`높이 ${z.mm[1]}mm, 두께는 찍은 책등에 맞춰 약 ${Math.round(z.mm[2])}mm`:'찍은 책등의 비율대로 꽂아요'};
  box.querySelectorAll('#nbKinds button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;box.querySelectorAll('#nbKinds button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));tip()});tip();
  const on=box.querySelector('[aria-checked=true]');box.hidden=false;document.body.style.overflow='hidden';try{on&&on.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
  $('nbGo').onclick=()=>{ // the fields are read before the sheet is emptied
    const t=$('nbT').value,a=$('nbA').value,z=sizeFor(kind,cut.aspect),clean=v=>String(v||'').replace(/\s+/g,' ').trim();try{localStorage.setItem('rw-kind',kind)}catch(e){}
    box.hidden=true;box.innerHTML='';document.body.style.overflow='';res({title:clean(t).slice(0,40),auth:clean(a).slice(0,40),covers:false,height:z.height,width:z.width,mm:z.mm})}})}
if(typeof confirmSpine==='function'&&typeof bookSizeFrom==='function'){
  confirmSpine=async function(cut){try{if(cut&&cut.aspect<1&&typeof rotateCut==='function')await rotateCut(cut,90)}catch(e){}
    return nameSheet(cut)};
  if(typeof shelveShot==='function'){const _s=shelveShot;shelveShot=async function(cut,ok){const b=await _s.apply(this,arguments);
    if(b&&ok&&typeof ok==='object'&&(ok.auth||ok.mm)){if(ok.auth)b.auth=ok.auth;if(ok.mm){b.mm=ok.mm;b.est=1;b.aspect=ok.mm[1]/Math.max(1,ok.mm[2])}try{await store.put(userRecord(b))}catch(e){}}return b}}
  window.RWKIND={KINDS,sizeFor,ask:nameSheet}}
const menu=$('rwMoreMenu');if(!menu)return;
const ico=n=>{try{return typeof pi==='function'?pi(n):''}catch(e){return ''}};
const mk=(id,icon,label,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.innerHTML=`${ico(icon)}<span class="lb">${label}</span>`;b.onclick=e=>{e.stopPropagation();menu.hidden=true;fn()};return b};
// a book whose spine is the reader's own photo (not one drawn by the app from its title, and not a diary)
const shot=b=>!!b&&b.user&&!(typeof isDiary==='function'&&isDiary(b))&&!b.drawn&&!b.fdrawn&&!b.dsig&&!b.isbn&&typeof b.spine==='string'&&b.spine.startsWith('data:image');
const rename=mk('rwRename','pencil-simple-line','제목 바꾸기',async()=>{const b=current;if(!shot(b))return;const t=await askText('제목',b.title);if(typeof t!=='string')return;const v=t.trim().slice(0,40);if(!v||v===b.title)return;
  b.title=v;try{await store.put(userRecord(b))}catch(e){}
  for(const id of ['bookTitle','pageTitle']){const el=$(id);if(el)el.textContent=v}
  try{const btn=bookButtons[b.id];if(btn&&btn.getAttribute('aria-label'))btn.setAttribute('aria-label',btn.getAttribute('aria-label').replace(/^[^,·]*/,v))}catch(e){}
  showToast('제목을 바꿨어요',1400)});
const flip=mk('rwFlip','arrow-clockwise','책등 위아래 뒤집기',async()=>{const b=current;if(!shot(b))return;
  try{const im=await loadImage(b.spine),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.rotate(Math.PI);g.drawImage(im,-c.width/2,-c.height/2);
    b.spine=c.toDataURL('image/jpeg',.92);c.width=c.height=0;await store.put(userRecord(b));
    const left=$('left');if(left&&current===b)left.replaceChildren(imageHtml(b.spine));
    const sp=bookButtons[b.id]&&bookButtons[b.id].querySelector('.shelf-spine');if(sp){const img=imageHtml(b.spine);img.className='spine-photo';sp.replaceChildren(img)}
    try{if(typeof updatePhoto==='function')updatePhoto()}catch(e){}
    showToast('책등을 뒤집었어요',1400)}catch(e){showToast('뒤집지 못했어요',1600)}});
const del=$('deleteBook');if(del&&del.parentElement===menu)del.before(rename,flip);else menu.append(rename,flip);
const show=()=>{const ok=shot(typeof current!=='undefined'?current:null);rename.hidden=flip.hidden=!ok};
if(typeof openBook==='function'){const _o=openBook;openBook=function(b,btn){const r=_o.apply(this,arguments);try{show()}catch(e){}return r}}
window.RWBOOKMENU={shot,show};
})();

// v117: the corner screen says it the way the sketch did
if(typeof quadFix==='function'){const _f=quadFix;quadFix=function(crop,mode,gf){const p=_f.apply(this,arguments);try{$('qfTitle').textContent='모서리를 끌어 책에 맞춰요'}catch(e){}return p}}
// the book is marked with a line now, not painted over: the note says so
{const n=$('qfNote');if(n){const fix=()=>{const t=n.textContent;if(t.includes('칠해진 '))n.textContent=t.replace('칠해진 ','')};new MutationObserver(fix).observe(n,{childList:true,characterData:true,subtree:true});fix()}}
