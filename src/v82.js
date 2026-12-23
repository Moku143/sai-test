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
  const zoom=document.createElement('div');zoom.id='camZoom';zoom.className='cam-zoom';row.before(zoom);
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
if(typeof confirmSpine==='function'&&typeof bookSizeFrom==='function'){
  confirmSpine=async function(cut){try{if(cut&&cut.aspect<1&&typeof rotateCut==='function')await rotateCut(cut,90)}catch(e){}
    const {height,width}=bookSizeFrom(cut.aspect);return {title:'',covers:false,height,width}}}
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
