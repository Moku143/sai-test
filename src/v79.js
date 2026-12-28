
// ===== v109 — 일기장에도 무늬 =====
// The reader: "일기장에도 무늬 넣어지도록 해주는것도 좋을듯 책장 처럼". The bookcase's patterns (wood and stone, animal,
// fabric) can cover a diary too. A pattern is printed on the cloth the way a photo is: the weave still shows, the name sits
// on a paper label. It goes on all three faces (a face with its own photo or drawing keeps that), and because a diary is
// shared as pictures of its faces, the pattern travels with it as it looks.
(()=>{if(typeof composeFace!=='function'||typeof WOOD_TEX==='undefined'||!$('dmMat'))return;
const made=new Map();
async function patFace(which,face){const key=[which,face.pat,face.tint?face.bg:''].join('|');if(made.has(key))return made.get(key);
  const [w,h]=FACE_PX[which],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const im=await loadImage(WOOD_TEX[face.pat]),T=300,t=document.createElement('canvas');t.width=T;t.height=Math.max(1,Math.round(T*im.naturalHeight/im.naturalWidth));t.getContext('2d').drawImage(im,0,0,t.width,t.height);
  g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,w,h);
  if(face.tint){g.globalCompositeOperation='color';g.fillStyle=face.bg;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
  const u=c.toDataURL('image/jpeg',.9);made.set(key,u);if(made.size>48)made.delete(made.keys().next().value);return u}
const _cf=composeFace;
composeFace=async function(which,face,title){if(face&&face.pat&&!face.img&&WOOD_TEX[face.pat]){try{return await _cf(which,{...face,img:await patFace(which,face)},title)}catch(e){console.warn('pattern',e)}}return _cf(which,face,title)};
// the maker: a row of patterns under the cloths
const keys=STYLE_GROUPS.flatMap(g=>g[1]).filter(k=>WOOD_TEX[k]);
const head=document.createElement('p');head.className='dm-sub';head.textContent='무늬';
const row=document.createElement('div');row.className='dm-pats';row.id='dmPats';row.setAttribute('role','group');row.setAttribute('aria-label','무늬');
row.innerHTML=`<button type="button" class="dm-pat none" data-p="">없음</button>`+keys.map(k=>`<button type="button" class="dm-pat" data-p="${k}" aria-label="${STYLE_NAMES[k]||k}"></button>`).join('');
const tint=document.createElement('label');tint.className='dm-check';tint.id='dmTintRow';tint.innerHTML='<input type="checkbox" id="dmTint"> 무늬에 바탕색 입히기';
$('dmMat').after(head,row,tint);
// v110: "일기장 저 마킹을 좀 빼거나 넣을 수 있게 … 글씨도 넣거나 말거나 알아서 할 수 있도록 그냥 자유도를 엄청나게 주자".
// The name, the word DIARY and the paper label are three separate switches, kept together under the name.
const opts=document.createElement('div');opts.className='dm-opts';
const sub=document.createElement('label');sub.className='dm-check';sub.id='dmSubRow';sub.innerHTML='<input type="checkbox" id="dmSub"> DIARY 글자';
const lab=document.createElement('label');lab.className='dm-check';lab.id='dmLabelRow';lab.innerHTML='<input type="checkbox" id="dmLabel"> 종이 라벨';
{const nameRow=$('dmShowTitle').parentElement;$('dmTitle').after(opts);opts.append(nameRow,sub,lab)}
$('dmSub').onchange=e=>{for(const k in DM.faces)DM.faces[k].sub=e.target.checked?null:false;dmPreview()};
$('dmLabel').onchange=e=>{for(const k in DM.faces)DM.faces[k].label=e.target.checked?null:'plain';dmPreview()};
let shown=false;const pics=()=>{if(shown)return;shown=true;for(const b of row.querySelectorAll('[data-p]'))if(b.dataset.p)b.style.backgroundImage=`url("${(window.WOOD_THUMB||WOOD_TEX)[b.dataset.p]||WOOD_TEX[b.dataset.p]}")`};
const mark=()=>{if(!DM.faces)return;const f=DM.faces[DM.face]||{},cur=f.pat||'';for(const b of row.querySelectorAll('[data-p]')){const on=b.dataset.p===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
  $('dmTint').checked=!!f.tint;tint.hidden=!cur;$('dmSub').checked=f.sub!==false;$('dmLabel').checked=f.label!=='plain';sub.hidden=!f.title||DM.face!=='front';lab.hidden=!f.title||DM.face==='back'||!(f.img||cur);if(cur!==mark.was){mark.was=cur;const on=row.querySelector('.on');if(on&&row.clientWidth)row.scrollLeft=Math.max(0,on.offsetLeft-row.clientWidth/2+28)}};
row.onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const v=b.dataset.p||null;for(const k in DM.faces){DM.faces[k].pat=v;if(!v)DM.faces[k].tint=false}dmPreview()};
$('dmTint').onchange=e=>{for(const k in DM.faces)DM.faces[k].tint=e.target.checked;dmPreview()};
{const _p=dmPreview;dmPreview=async function(){pics();const r=await _p.apply(this,arguments);try{mark()}catch(e){}return r}}
window.RWPAT={keys,patFace};
})();
