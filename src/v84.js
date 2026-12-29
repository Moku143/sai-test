
// ===== v124 — the 3D pictures of saved designs: kept, made ahead, retried; and the last error is written down =====
// 사용자(아이폰): "오류가 또 뜨던데 꾸미기 누르면 그리고 밑에 디자인이 계속3d로 안나오다가 엄청 늦게 3d로 나와".
// The picture of a saved design is drawn from two textures the wood renderer hands back. When one of them does not arrive
// (seen on the phone only), the drawing threw inside a promise nobody held: the "오류: …" toast, and a flat swatch that
// stayed until something redrew the row. Now: a failed picture is tried again with the textures made afresh; a finished
// picture is kept on the device and shown at once the next time; missing ones are made shortly after the app starts,
// not when 꾸미기 opens. And whatever error does happen is written down where it can be read: the foot of 설정.
(()=>{
const LKEY='rw-lasterr';
window.RWERR=(where,e)=>{try{const m=(e&&(e.message||e.name))||String(e);localStorage.setItem(LKEY,JSON.stringify({t:Date.now(),w:where,m:String(m).slice(0,160),v:typeof SAI_VER==='string'?SAI_VER:''}))}catch(x){}};
addEventListener('unhandledrejection',e=>RWERR('promise',e.reason));
addEventListener('error',e=>{if(e&&e.message)RWERR('script',{message:e.message+' @'+(e.lineno||0)})});
function showLast(){try{const box=document.getElementById('settings');if(!box||box.hidden)return;for(const old of [...box.querySelectorAll('.rw-lasterr')])old.remove();
    const foot=[...box.querySelectorAll('*')].reverse().find(n=>!n.children.length&&/^책일기/.test((n.textContent||'').trim()));if(!foot)return;
    const z=n=>String(n).padStart(2,'0'),line=(key,name,text)=>{let d=null;try{d=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}if(!d||Date.now()-d.t>14*864e5)return;
      const p=document.createElement('div'),t=new Date(d.t);p.className='rw-lasterr';p.textContent=`${name} ${t.getMonth()+1}/${t.getDate()} ${z(t.getHours())}:${z(t.getMinutes())} ${d.v} · ${text(d)}`;foot.after(p)};
    line('rw-lastshot','최근 촬영',d=>d.m);                       // v137: how the last cover or spine was found (src/v86.js)
    line(LKEY,'최근 오류',d=>d.w+' · '+d.m)}catch(e){}}
if(typeof SAI_SHOWN==='undefined')addEventListener('click',()=>setTimeout(showLast,350),true);   // (v161: kept, no longer shown under the settings)

if(typeof caseThumb!=='function')return;
const TKEY='rw-thumbs2';try{localStorage.removeItem('rw-thumbs1')}catch(e){}   // (v163: real books in the little bookcase, drawn anew)
let store={};try{store=JSON.parse(localStorage.getItem(TKEY)||'{}')||{}}catch(e){store={}}
const save=()=>{const ks=Object.keys(store).sort((a,b)=>store[b].t-store[a].t);for(const k of ks.slice(24))delete store[k];
  for(let n=0;n<5;n++){try{localStorage.setItem(TKEY,JSON.stringify(store));return}catch(e){const old=Object.keys(store).sort((a,b)=>store[a].t-store[b].t);if(!old.length)return;for(const k of old.slice(0,Math.ceil(old.length/2)))delete store[k]}}};
const keyOf=(look,size)=>JSON.stringify([look.pat,look.fc,look.fb,look.bc,look.lh,size]),wait=ms=>new Promise(r=>setTimeout(r,ms));
const _ct=caseThumb,running=new Map();
caseThumb=function(look,size=128){let k;try{k=keyOf(look,size)}catch(e){return Promise.resolve(null)}
  const hit=store[k];if(hit&&hit.u){hit.t=Date.now();return Promise.resolve(hit.u)}
  if(running.has(k))return running.get(k);
  const job=(async()=>{let u=null;
    for(let i=0;i<4&&!u;i++){let threw=false;
      try{u=await _ct(look,size)}catch(e){threw=true;RWERR('thumb',e);try{faceCache.clear();thumbCache.delete(k)}catch(x){}}
      if(!u){if(!threw&&!woodGL)break;await wait(350+i*650)}}                 // no renderer at all: nothing to wait for
    if(u&&u.length<400000){store[k]={u,t:Date.now()};save()}return u||null})();
  running.set(k,job);job.then(()=>running.delete(k),()=>running.delete(k));return job};
// the ones not kept yet are made a little after the start, one at a time
const warm=async()=>{try{if(!woodGL||typeof savedLooks==='undefined')return;
    for(const d of savedLooks.slice(0,12)){const k=OLD_STYLES[d.style]||d.style;if(!SHELF_STYLES[k])continue;const look=lookOf(k,normTint(d.tint));if(store[keyOf(look,128)])continue;
      await ensurePattern(SHELF_STYLES[k].pat);await caseThumb(look);await wait(260)}}catch(e){}};
setTimeout(warm,4200);
window.RWTHUMB={warm,count:()=>Object.keys(store).length};
})();
