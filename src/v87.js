
// ===== v129–v132 — an open book colours its own page =====
// 사용자(다른 앱 캡처를 보이며): "이거 아이디어 좋은데? 책 색상 따서 위에 저렇게 색 투명하게 유리처럼 넣는거?"
// v130 (아이폰에서 본 뒤): "엘리펀트헤드는 왜 색상이 저색상이지 그리고 유리가 이니라 종이질감이야 표지 윗색상 따라가는게
//   자연스럽나 아니면 지금 너가 만든게 자연스럽나".
//   - Why that colour: a barcode book shows YES24's cover live, but its stored `front` is a stand-in the app drew in the
//     average colour of the store's SPINE picture. v129 measured that stand-in, so the page took a colour that is not on
//     the cover the reader sees. Now the picture on screen is the one measured (RWLIVE.pics for a barcode book).
//   - Which colour: v129 took the most vivid hue anywhere on the cover, so a few red words could outvote a white cover.
//     Now three colours are read where they are — what the cover's top, middle and foot are mostly made of. The top of
//     the page continues the cover's top; the other two only glow softly beside and below the book.
//   - Only the idea is taken from that app: the colours are measured here, from the reader's own book.
// Three colours a book are kept (numbers, not a picture), so the page is right the moment the book opens next time.
(()=>{
if(typeof openBook!=='function')return;const modal=document.getElementById('modal');if(!modal)return;
const KEY='rw-tints1';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
const keep=()=>{try{const ks=Object.keys(saved);if(ks.length>600)for(const k of ks.slice(0,ks.length-500))delete saved[k];localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [h,s,l]};
const rgb=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return [r,g,b].map(v=>Math.round((v+m)*255))};
const named=c=>{const m=String(c||'').match(/^#?([0-9a-f]{6})$/i);if(m){const v=parseInt(m[1],16);return [v>>16&255,v>>8&255,v&255]}const q=String(c||'').match(/[\d.]+/g);return q&&q.length>=3?[+q[0],+q[1],+q[2]]:null};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// what a stretch of the picture is mostly made of: the fullest of 4096 colour boxes, pooled with the boxes next to it
function most(d,W,y0,y1,x0,x1){const bins=new Map();let tot=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const o=(y*W+x)*4;if(d[o+3]<128)continue;const r=d[o],g=d[o+1],b=d[o+2],k=(r>>4)<<8|(g>>4)<<4|(b>>4);let e=bins.get(k);if(!e){e=[0,0,0,0];bins.set(k,e)}e[0]++;e[1]+=r;e[2]+=g;e[3]+=b;tot++}
  if(!tot)return null;let bk=-1,bn=0;for(const [k,e] of bins)if(e[0]>bn){bn=e[0];bk=k}
  const R=bk>>8,G=bk>>4&15,B=bk&15,s=[0,0,0,0];for(const [k,e] of bins)if(Math.abs((k>>8)-R)<=1&&Math.abs((k>>4&15)-G)<=1&&Math.abs((k&15)-B)<=1)for(let i=0;i<4;i++)s[i]+=e[i];
  return [Math.round(s[1]/s[0]),Math.round(s[2]/s[0]),Math.round(s[3]/s[0])]}
// three colours off a cover (or a spine): its top, its middle, its foot. The outermost edge is left out (a photo's rim).
function palette(im){try{const W=30,H=42,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;c.width=c.height=0;
    const x0=2,x1=W-2,a=most(d,W,1,11,x0,x1),m=most(d,W,11,30,x0,x1),f=most(d,W,30,H-1,x0,x1);return a&&m&&f?[a,m,f]:null}catch(e){return null}}
const load=src=>new Promise(res=>{if(!src){res(null);return}const im=new Image();if(!/^data:|^blob:/.test(src))im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
const live=b=>{try{return !!(window.RWLIVE&&RWLIVE.is(b))}catch(e){return false}};
const keyOf=b=>live(b)?'y'+b.goods:b.front?b.id+':f'+b.front.length:b.spine?b.id+':s'+b.spine.length:b.id+':c'+(b.color||'');
const flat=b=>{const c=named(b.color);return c?[c,c,c]:null};
// the colours of the cover the reader is looking at. A barcode book's cover comes from the store, live: wait for it.
async function tintOf(b){const k=keyOf(b);if(saved[k])return saved[k];let pal=null;
  if(live(b)){let p=null;try{p=await Promise.race([RWLIVE.pics(b.goods),wait(4000).then(()=>null)])}catch(e){}const im=p&&(p.front||p.spine);pal=im?palette(im):null;if(!pal)return flat(b)}   // not kept: the picture may come next time
  else{const im=await load(b.front)||await load(b.spine);pal=im?palette(im):null;if(!pal)pal=flat(b)}
  if(pal){saved[k]=pal;keep()}return pal}
// the theme's ground, read once per theme: the foot of the page keeps its darkness (or lightness) and takes the book's hue
const GROUND={};function ground(th){if(GROUND[th])return GROUND[th];let c=null;try{c=named(getComputedStyle(document.documentElement).getPropertyValue('--rw-ground').trim())}catch(e){}
  if(!c)c=th==='light'?[245,245,246]:th==='dark'?[13,13,14]:[27,17,10];return GROUND[th]=hsl(c[0],c[1],c[2])}
const NEUTRAL=[[128,128,128],[128,128,128],[128,128,128]];
// two pages take a book's colours: the open book (#modal) and, since v132, the reading view a tapped book opens into
const LAST=new Map(),TURN=new Map();      // per page: the colours painted last, and which opening they belong to
const bar=()=>{try{window.RWTHEME&&RWTHEME.bar()}catch(e){}};   // the clock and battery follow the page's top colour (src/v74.js)
function paint(pal,now,el){el=el||modal;LAST.set(el,pal);pal=pal||NEUTRAL;const th=document.documentElement.dataset.theme||'brown',g=ground(th),lt=th==='light';
  // Each colour is brought into the theme's range of lightness (a white cover gives the palest page the theme allows, a
  // black one the deepest). How much colour: by how far the colour's channels stand apart (a cream has little, a sky a fair amount, a red a lot),
  // not by HSL's saturation, which calls every pale colour vivid and turned a cream cover's page mustard.
  // White, black and grey have no hue of their own: the top leans, faintly, on the theme's; the two glows on the top's.
  const tone=(c,lo,hi,nh,ns)=>{let [h,,l]=hsl(c[0],c[1],c[2]);const ch=(Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2]))/255;let s;
    if(ch<.07){h=nh;s=ns}else s=Math.min(.5,ch*1.6)*(lt?1.05:1);return [h,s,lo+(hi-lo)*l]};
  const gh=g[0],gs=Math.min(g[1],.5)*.45,A=lt?tone(pal[0],.80,.90,gh,gs):tone(pal[0],.23,.36,gh,gs),
    M=lt?tone(pal[1],.84,.93,A[0],A[1]*.7):tone(pal[1],.20,.42,A[0],A[1]*.7),C=lt?tone(pal[2],.84,.93,A[0],A[1]*.7):tone(pal[2],.18,.40,A[0],A[1]*.7);
  const m=rgb(M[0],M[1],M[2]),c=rgb(C[0],C[1],C[2]),gl=lt?[255,255,255]:rgb(A[0],A[1]*.9,.62);
  const v={'--bk-top':`rgb(${rgb(A[0],A[1],A[2])})`,'--bk-mid':`rgb(${rgb(A[0],A[1]*(lt?.7:.85),lt?.92:.15)})`,
    '--bk-bot':`rgb(${rgb(A[0],Math.min(A[1]*(lt?.5:.75),lt?.3:.38),lt?Math.max(.94,g[2]-.012):Math.min(.085,Math.max(.05,g[2])))})`,
    '--bk-glow':`rgba(${gl},${lt?.4:.18})`,'--bk-glow0':`rgba(${gl},0)`,
    '--bk-m':`rgba(${m},${lt?.6:.5})`,'--bk-m0':`rgba(${m},0)`,'--bk-c':`rgba(${c},${lt?.55:.45})`,'--bk-c0':`rgba(${c},0)`};
  if(now)el.classList.add('rw-tint-now');for(const k in v)el.style.setProperty(k,v[k]);el.classList.add('rw-tint');
  if(now)requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('rw-tint-now')));bar()}
const shown=el=>el===modal?modal.classList.contains('open'):true;   // (the reading view is painted before it is shown)
// colour a page for a book: at once with the kept colours (or a quiet start), then with the cover's own once they are read
function show(b,el){el=el||modal;const mine=(TURN.get(el)||0)+1;TURN.set(el,mine);
  try{const k=keyOf(b);paint(saved[k]||(live(b)?null:flat(b)),true,el);
    if(!saved[k])tintOf(b).then(p=>{if(p&&TURN.get(el)===mine&&shown(el))paint(p,false,el)}).catch(()=>{})}catch(e){}}
function clear(el){el=el||modal;TURN.set(el,(TURN.get(el)||0)+1);if(el.classList.contains('rw-tint')){el.classList.remove('rw-tint');bar()}}
{const _o=openBook;openBook=function(b,btn){const r=_o.apply(this,arguments);show(b,modal);return r}}
// the close button holds the first closeBook, so the page is watched instead: once it is shut, the colour goes with it
try{new MutationObserver(()=>{if(!modal.classList.contains('open')&&modal.classList.contains('rw-tint')){const t=(TURN.get(modal)||0)+1;TURN.set(modal,t);
    setTimeout(()=>{if(TURN.get(modal)===t&&!modal.classList.contains('open')){modal.classList.remove('rw-tint');bar()}},420)}}).observe(modal,{attributes:true,attributeFilter:['class']})}catch(e){}
// the phone turning light or dark while a book is open: the same colours, brought into the new theme's range
try{new MutationObserver(()=>{for(const [el,pal] of LAST)if(el.classList.contains('rw-tint')&&shown(el))paint(pal,true,el)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}catch(e){}
window.RWTINT={of:tintOf,palette,keyOf,saved:()=>saved,show,clear};
})();
