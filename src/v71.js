
// ===== v94 — covers through the iPhone's own document scanner =====
// The reader: the book finder is too weak. Covers are now taken with Apple's scanner (VisionKit, app/ios/.../BookScan.swift),
// for a new book and for the covers of an open book alike. Without it (a browser, an old device) the app's own camera is used.
(()=>{
const native=(m,o={})=>window.__SCAN?window.__SCAN(m,o):window.Capacitor.nativePromise('BookScan',m,o);
let ok=null;
// v127 — 사용자(아이폰): "카메라로 찍으면 그 이후에 보정하고 표지 잘린거 책등처럼 그렇게 처리하라니까 지금 앞 뒷 표지 또 그냥 자동으로 인식해서 찍히네".
// Apple's scanner finds and shoots by itself and hands back its own crop: no hand on the shutter, no look at the result,
// none of the app's own steps after it (the found shape shown for a yes, the glare lift, the notes about the photo).
// It is retired: covers go the same way as the spine — the app's camera, one press, found in the photo, shown, accepted.
// (window.__SCAN_ON brings it back for a test.)
const can=()=>window.__SCAN_ON?(ok||(ok=(async()=>{if(!window.__SCAN&&!(SAI_APP&&window.Capacitor?.nativePromise))return false;try{return !!(await native('available')).value}catch(e){console.warn('scanner',e);return false}})())):Promise.resolve(false);
const im=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('picture'));i.src=src});
// a scan close to the book's known shape is set to exactly that shape
async function fit(src,mm){const i=await im(src);if(!mm||!(mm[0]>0&&mm[1]>0))return {i,odd:false};const want=mm[0]/mm[1],got=i.naturalWidth/i.naturalHeight,off=Math.abs(Math.log(got/want));
  if(off>.22)return {i,odd:true};if(off<.004)return {i,odd:false};
  const c=document.createElement('canvas');c.height=i.naturalHeight;c.width=Math.max(1,Math.round(c.height*want));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return {i:await im(c.toDataURL('image/jpeg',.9)),odd:false}}
async function pick(){return new Promise(res=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.capture='environment';f.onchange=async()=>{const x=f.files[0];res(x?await tightenCover(await readFile(x)):null)};f.oncancel=()=>res(null);f.click()})}
async function covers(info){let front=null,back=null;
  if(await can()){const r=await native('scan',{maxPages:2});[front=null,back=null]=r.pages||[]}
  else{const r=await openCamera('front',{title:'앞표지 찍기',modes:['front']});if(r==='fallback')front=await pick();else if(r&&r.img){front=r.img;
    const k=await openCamera('back',{title:'뒤표지 찍기',modes:['back'],skip:true});if(k&&k.img)back=k.img}}
  if(!front)return null;const f=await fit(front,info.mm),b=back?await fit(back,info.mm):null;return {front:f.i,back:b?b.i:null,odd:f.odd}}
// every other place that asks the camera for a cover
{const _open=openCamera;openCamera=async function(mode,o){if((mode==='front'||mode==='back')&&await can()){let r;try{r=await native('scan',{maxPages:1})}catch(e){console.warn('scan',e);return _open(mode,o)}
    const p=r.pages&&r.pages[0];if(!p)return null;const b=$('modal').classList.contains('open')?current:null;return {mode,img:(await fit(p,b&&b.mm)).i.src}}return _open(mode,o)}}
TUT[0][1]='＋ 추가 → 바코드로 추가. 바코드를 비추고 표지를 찍으면 실제 크기로 꽂힙니다. 책등은 제목과 표지 색으로 만들어집니다.';
window.RWSCAN={covers,can,fit};
})();
