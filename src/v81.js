// ===== v112 — photo stickers on the pages of a diary and of a book's reading notes =====
// An entry may carry `stickers:[{id,src,pg,x,y,w,r,a,f}]`: the picture (a small JPEG), the page of the entry it is on,
// its centre and width in page units (the page is DY.PW × DY.PH), its tilt in degrees, its height/width, and its edge
// (0 none, 1 white edge, 2 round, 3 polaroid). They are placed in the editor, which shows the page at reading size.
// They belong to the entry: they are deleted with it, and with the diary or the book.
(()=>{
if(typeof pageHTML!=='function'||typeof openEditor!=='function'||typeof layoutEntry!=='function')return;
const MAX=8,PX=640,WMIN=30,WMAX=300,FR=[1,3,2,0],FNAME={0:'테두리 없음',1:'흰 테두리',2:'동그라미',3:'폴라로이드'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const okSrc=s=>typeof s==='string'&&s.length<7e5&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s); // nothing but base64 may follow: the picture is written into a style
// what comes in a file from someone else is checked field by field; `undefined` means the file said nothing about stickers
function clean(list){if(!Array.isArray(list))return undefined;
  return list.slice(0,MAX).filter(s=>s&&okSrc(s.src)).map(s=>({id:(typeof s.id==='string'&&/^[a-z0-9]{1,24}$/i.test(s.id))?s.id:dyUid(),src:s.src,pg:clamp(Math.round(+s.pg)||1,1,40),
    x:clamp(+s.x||0,0,DY.PW),y:clamp(+s.y||0,0,DY.PH),w:clamp(+s.w||100,WMIN,WMAX),r:clamp(+s.r||0,-180,180),a:clamp(+s.a||1,.2,5),f:[0,1,2,3].includes(+s.f)?+s.f:1}))}
const hOf=s=>s.f===2?s.w:s.f===3?s.w*s.a+s.w*.15:s.w*s.a;
const css=(s,k,y)=>`left:${(s.x*k).toFixed(1)}px;top:${(y*k).toFixed(1)}px;width:${(s.w*k).toFixed(1)}px;height:${(hOf(s)*k).toFixed(1)}px;--w:${(s.w*k).toFixed(1)}px;transform:translate(-50%,-50%) rotate(${(+s.r).toFixed(1)}deg);background-image:url(${s.src})`;

// ---------- on the page ----------
const _page=pageHTML;
pageHTML=function(p,blank){const h=_page(p,blank),e=p&&p.e;if(!e||!Array.isArray(e.stickers)||!e.stickers.length)return h;
  const part=p.part||1,parts=p.parts||1,mine=e.stickers.filter(s=>okSrc(s.src)&&Math.min(s.pg||1,parts)===part);if(!mine.length)return h;
  const i=h.lastIndexOf('</div>');return h.slice(0,i)+mine.map(s=>`<i class="dy-stk dy-stk-f${s.f|0}" style="${css(s,1,s.y)}"></i>`).join('')+h.slice(i)};

// ---------- the editor shows an entry as one long page; a page of the book is cut from it ----------
// the first page holds the text down to PH-PAD; every page after it holds PH-2·PAD-18 more, under a short heading
const B1=()=>DY.PH-DY.PAD,HN=()=>DY.PH-DY.PAD*2-18,TOPN=()=>DY.PAD+18;
const toE=(s,parts)=>{const pg=Math.min(s.pg||1,parts);return pg<=1?s.y:B1()+(pg-2)*HN()+clamp(s.y-TOPN(),0,HN())};
const fromE=(ye,parts)=>{if(parts<=1||ye<B1())return {pg:1,y:clamp(ye,0,DY.PH)};const rem=ye-B1(),pg=Math.min(parts,2+Math.floor(rem/HN()));return {pg,y:clamp(TOPN()+rem-(pg-2)*HN(),0,DY.PH)}};
const partsNow=()=>layoutEntry({id:'x',at:new Date().toISOString(),text:$('deText').value,drawing:DE.drawing}).length;

const ED={list:[],sel:null,ptr:new Map(),g:null};
const page=$('dePage'),layer=document.createElement('div');layer.className='de-stk';layer.id='deStk';page.append(layer);
document.querySelector('#diaryEdit .de-foot').insertAdjacentHTML('beforebegin',`<div class="de-tools" id="deTools">
  <div class="de-trow"><button class="de-tool go" id="deStkAdd">사진 붙이기</button><input type="file" id="deStkFile" accept="image/*" hidden><span class="sp"></span><button class="de-tool" id="deStkF" hidden></button><button class="de-tool del" id="deStkDel" hidden>떼기</button></div>
  <div class="de-trow" id="deStkBar" hidden><label class="de-sl"><span>크기</span><input type="range" id="deStkW" min="${WMIN}" max="${WMAX}" step="1" aria-label="사진 크기"></label><label class="de-sl"><span>기울기</span><input type="range" id="deStkR" min="-90" max="90" step="1" aria-label="사진 기울기"></label></div>
  <p class="de-thint" id="deStkHint" hidden>끌어서 옮겨요. 두 손가락으로 키우고 돌려요.</p></div>`);
const K=()=>page.getBoundingClientRect().width/DY.PW||1,maxY=()=>page.getBoundingClientRect().height/K();
const el=s=>layer.querySelector(`[data-id="${s.id}"]`);
function place(s){const n=el(s);if(!n)return;s.ye=clamp(s.ye,0,maxY());s.x=clamp(s.x,0,DY.PW);n.className=`dy-stk dy-stk-f${s.f}`+(ED.sel===s?' sel':'');n.style.cssText=css(s,K(),s.ye)+`;z-index:${3+ED.list.indexOf(s)}`}
function tools(){const s=ED.sel;$('deStkBar').hidden=$('deStkF').hidden=$('deStkDel').hidden=!s;$('deStkHint').hidden=!s;if(!s)return;$('deStkW').value=Math.round(s.w);$('deStkR').value=clamp(Math.round(s.r),-90,90);$('deStkF').textContent=FNAME[s.f]}
function paint(){layer.innerHTML=ED.list.map(s=>`<i data-id="${s.id}" role="img" aria-label="붙인 사진"></i>`).join('');ED.list.forEach(place);tools()}
function select(s){if(ED.sel===s)return;ED.sel=s;if(s){ED.list.splice(ED.list.indexOf(s),1);ED.list.push(s)}ED.list.forEach(place);tools()}

const _open=openEditor;
openEditor=function(e){const r=_open.apply(this,arguments);if($('diaryEdit').hidden)return r;
  const parts=layoutEntry(DE.e).length;ED.list=(clean(DE.e.stickers)||[]).map(s=>({...s,ye:toE(s,parts)}));ED.sel=null;ED.ptr.clear();ED.g=null;
  $('deTools').hidden=false;requestAnimationFrame(()=>requestAnimationFrame(paint));return r};
const _fit=deFit;deFit=function(){_fit.apply(this,arguments);if(ED.list.length)ED.list.forEach(place)};

// ---------- a new sticker ----------
async function shrink(file){const url=URL.createObjectURL(file);try{const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;if(!W||!H)throw new Error('empty');
    const k=Math.min(1,PX/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);
    let q=.82,src=c.toDataURL('image/jpeg',q);while(src.length>3.2e5&&q>.5){q-=.1;src=c.toDataURL('image/jpeg',q)}const a=c.height/c.width;c.width=c.height=0;return {src,a}}
  finally{URL.revokeObjectURL(url)}}
async function add(file){if(ED.list.length>=MAX){showToast(`한 글에 사진은 ${MAX}장까지 붙일 수 있어요`,2200);return}
  let pic;try{pic=await shrink(file)}catch(e){showToast('이 사진은 열지 못했어요',2000);return}
  const sc=document.querySelector('#diaryEdit .de-scroll').getBoundingClientRect(),pr=page.getBoundingClientRect(),k=K();
  const s={id:dyUid(),src:pic.src,a:clamp(pic.a,.2,5),f:1,w:120,r:ED.list.length%2?4:-4,x:DY.PW/2+(ED.list.length%3-1)*18,ye:clamp(((Math.max(sc.top,pr.top)+Math.min(sc.bottom,pr.bottom))/2-pr.top)/k,40,Math.max(40,maxY()-40))};
  ED.list.push(s);ED.sel=s;paint()}
$('deStkAdd').onclick=()=>{$('deText').blur();if(ED.list.length>=MAX){showToast(`한 글에 사진은 ${MAX}장까지 붙일 수 있어요`,2200);return}$('deStkFile').click()};
$('deStkFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)add(f)};
$('deStkW').oninput=e=>{const s=ED.sel;if(s){s.w=clamp(+e.target.value,WMIN,WMAX);place(s)}};
$('deStkR').oninput=e=>{const s=ED.sel;if(s){let v=+e.target.value;if(Math.abs(v)<=2)v=0;s.r=v;place(s)}};
$('deStkF').onclick=()=>{const s=ED.sel;if(s){s.f=FR[(FR.indexOf(s.f)+1)%FR.length];place(s);tools()}};
$('deStkDel').onclick=()=>{const s=ED.sel;if(s){ED.list.splice(ED.list.indexOf(s),1);ED.sel=null;paint()}};

// ---------- moving it: one finger carries it, two fingers on it change its size and tilt ----------
const snap=()=>{const s=ED.sel;ED.g=s&&ED.ptr.size?{s0:{x:s.x,ye:s.ye,w:s.w,r:s.r},p:[...ED.ptr.values()].slice(0,2).map(p=>({...p}))}:null};
layer.addEventListener('pointerdown',e=>{const n=e.target.closest('.dy-stk');if(!n)return;const s=ED.list.find(x=>x.id===n.dataset.id);if(!s)return;e.preventDefault();e.stopPropagation();$('deText').blur();
  select(s);try{n.setPointerCapture(e.pointerId)}catch(err){}ED.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});snap()});
layer.addEventListener('pointermove',e=>{const p=ED.ptr.get(e.pointerId),g=ED.g,s=ED.sel;if(!p||!g||!s)return;p.x=e.clientX;p.y=e.clientY;const k=K(),now=[...ED.ptr.values()].slice(0,2);
  if(now.length<2||g.p.length<2){s.x=g.s0.x+(now[0].x-g.p[0].x)/k;s.ye=g.s0.ye+(now[0].y-g.p[0].y)/k}
  else{const d=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),an=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),m=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
    s.w=clamp(g.s0.w*d(now[0],now[1])/Math.max(8,d(g.p[0],g.p[1])),WMIN,WMAX);let r=g.s0.r+(an(now[0],now[1])-an(g.p[0],g.p[1]))*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r)<=2)r=0;s.r=r;
    const c0=m(g.p[0],g.p[1]),c1=m(now[0],now[1]);s.x=g.s0.x+(c1.x-c0.x)/k;s.ye=g.s0.ye+(c1.y-c0.y)/k}
  place(s)});
const up=e=>{if(!ED.ptr.delete(e.pointerId))return;snap();tools()};layer.addEventListener('pointerup',up);layer.addEventListener('pointercancel',up);
page.addEventListener('pointerdown',e=>{if(!e.target.closest('.dy-stk')&&ED.sel)select(null)});

// ---------- keeping them (called from the save button, see build.py) ----------
const keep=(e,text)=>{const parts=layoutEntry({id:'x',at:new Date().toISOString(),text:text||'',drawing:DE.drawing}).length;
  if(ED.list.length)e.stickers=ED.list.map(s=>{const {pg,y}=fromE(s.ye,parts);return {id:s.id,src:s.src,pg,x:Math.round(s.x*10)/10,y:Math.round(y*10)/10,w:Math.round(s.w*10)/10,r:Math.round(s.r*10)/10,a:Math.round(s.a*1000)/1000,f:s.f}});else delete e.stickers};

// ---------- a file from someone else: its stickers are checked like everything else in it ----------
if(typeof v38Entries==='function'){const _v=v38Entries;v38Entries=function(list){const out=_v(list),src=Array.isArray(list)?list.slice(0,2000):[];
  out.forEach((e,i)=>{const st=clean(src[i]&&src[i].stickers);if(st)e.stickers=st});return out}}

// ---------- a sample book's notes live in localStorage, which is small: its photos go to the phone's database instead ----------
const idb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('sai-pages',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const tx=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('pics',mode),q=fn(t.objectStore('pics'));t.oncomplete=()=>{db.close();res(q&&q.result)};t.onerror=t.onabort=()=>{db.close();rej(t.error)}})};
const _save=saveBook;
saveBook=function(b){if(!b||b.user||!b.diary||!Array.isArray(b.diary.entries))return _save.apply(this,arguments);
  const pics={};let any=false;const full=b.diary;
  const lean={...full,entries:full.entries.map(e=>{if(e.stickers&&e.stickers.length){pics[e.id]=e.stickers;any=true;const {stickers,...rest}=e;return rest}return e})};
  if(!any&&!b._pics)return _save.apply(this,arguments);
  b._pics=1;b.diary=lean;const r=_save.apply(this,arguments);b.diary=full;
  return Promise.resolve(r).then(()=>tx('readwrite',st=>any?st.put(pics,b.key):st.delete(b.key))).then(()=>true,()=>true)};
if(typeof openDiary==='function'){const _od=openDiary;openDiary=async function(b){
  if(b&&!b.user&&b.diary&&!b._picsRead){b._picsRead=1;try{const p=await tx('readonly',st=>st.get(b.key));if(p){b._pics=1;for(const e of b.diary.entries){const st=clean(p[e.id]);if(st&&st.length&&!e.stickers)e.stickers=st}}}catch(e){}}
  return _od.apply(this,arguments)}}
if(typeof deleteBook==='function'){const _del=deleteBook;deleteBook=async function(b){const key=b&&!b.user&&b.key;const r=await _del.apply(this,arguments);
  if(key){try{localStorage.removeItem('sai-journal-'+key)}catch(e){}try{await tx('readwrite',st=>st.delete(key))}catch(e){}}return r}}

window.RWSTK={keep,count:()=>ED.list.length,clean,list:()=>ED.list,add,MAX};
})();
