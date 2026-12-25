
// ===== v129 — an open book colours its own page =====
// 사용자(다른 앱 캡처를 보이며): "이거 아이디어 좋은데? 책 색상 따서 위에 저렇게 색 투명하게 유리처럼 넣는거?"
// The colour that stands out on the book's cover (or its spine, or its drawn colour) is laid over the top of the page
// and fades into the theme's ground; the glass buttons up there pick the tint up by themselves. Only the idea is taken:
// the colour is measured here, from the reader's own picture, and nothing of that app's look is copied.
(()=>{
if(typeof openBook!=='function')return;const modal=document.getElementById('modal');if(!modal)return;
const cache=new Map();
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [h,s,l]};
const rgb=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return [r,g,b].map(v=>Math.round((v+m)*255))};
// the colour a person would name: the strongest hue by area and vividness; a grey cover stays grey
function pick(d){const B=24,w=new Float32Array(B),acc=Array.from({length:B},()=>[0,0,0,0]);let n=0,ar=0,ag=0,ab=0,tot=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],b=d[i+2],[h,s,l]=hsl(r,g,b);n++;ar+=r;ag+=g;ab+=b;if(l>.94||l<.06)continue;
    const k=Math.pow(s,1.2)*(1-Math.abs(2*l-1));if(k<.03)continue;const j=Math.min(B-1,(h/360*B)|0);w[j]+=k;tot+=k;const a=acc[j];a[0]+=r*k;a[1]+=g*k;a[2]+=b*k;a[3]+=k}
  if(!n)return null;if(tot/n<.035)return [ar/n,ag/n,ab/n];                       // hardly any colour at all
  let best=0;for(let j=1;j<B;j++)if(w[j]+w[(j+1)%B]*.5+w[(j+B-1)%B]*.5>w[best]+w[(best+1)%B]*.5+w[(best+B-1)%B]*.5)best=j;
  const s=[0,0,0,0];for(const j of [best,(best+1)%B,(best+B-1)%B])for(let q=0;q<4;q++)s[q]+=acc[j][q];return [s[0]/s[3],s[1]/s[3],s[2]/s[3]]}
const read=src=>new Promise(res=>{if(!src){res(null);return}const im=new Image();if(!/^data:|^blob:/.test(src))im.crossOrigin='anonymous';
  im.onload=()=>{try{const N=40,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,N,N);const p=pick(g.getImageData(0,0,N,N).data);c.width=c.height=0;res(p)}catch(e){res(null)}};
  im.onerror=()=>res(null);im.src=src});
const named=c=>{const m=String(c||'').match(/^#?([0-9a-f]{6})$/i);if(m){const v=parseInt(m[1],16);return [v>>16&255,v>>8&255,v&255]}const q=String(c||'').match(/[\d.]+/g);return q&&q.length>=3?[+q[0],+q[1],+q[2]]:null};
async function tintOf(b){const key=b.id+':'+String(b.front||'').length+':'+String(b.spine||'').length+':'+(b.color||'');if(cache.has(key))return cache.get(key);
  let c=await read(b.front);if(!c)c=await read(b.spine);if(!c)c=named(b.color);cache.set(key,c);return c}
// the theme's ground, read once per theme: the foot of the page keeps its darkness (or lightness) and takes the book's hue
const GROUND={};function ground(th){if(GROUND[th])return GROUND[th];let c=null;try{const v=getComputedStyle(document.documentElement).getPropertyValue('--rw-ground').trim();c=named(v)}catch(e){}
  if(!c)c=th==='light'?[245,245,246]:th==='dark'?[13,13,14]:[27,17,10];return GROUND[th]=hsl(c[0],c[1],c[2])}
function paint(c){if(!c){modal.classList.remove('rw-tint');return}const th=document.documentElement.dataset.theme||'brown',[h,s,l]=hsl(c[0],c[1],c[2]),g=ground(th);let top,mid,bot,glow;
  // "좀만 더 연하게": the colour is held back a step, and a soft light sits behind the book. One hue from head to foot:
  // running a blue book's page into a brown ground was two colours meeting, and looked put on.
  if(th==='light'){const S=Math.min(s,.62);top=rgb(h,S*.85,.84);mid=rgb(h,S*.6,.915);bot=rgb(h,Math.min(S*.5,.3),Math.max(.94,g[2]-.012));glow='rgba(255,255,255,.42)'}
  else{const S=Math.min(s,.56);top=rgb(h,S*.78,Math.min(.34,Math.max(.24,l*.62)));mid=rgb(h,S*.66,.15);bot=rgb(h,Math.min(S*.6,.38),Math.min(.085,Math.max(.05,g[2])));glow=`rgba(${rgb(h,S*.7,.62)},.2)`}
  modal.style.setProperty('--bk-top',`rgb(${top})`);modal.style.setProperty('--bk-mid',`rgb(${mid})`);modal.style.setProperty('--bk-bot',`rgb(${bot})`);modal.style.setProperty('--bk-glow',glow);modal.classList.add('rw-tint')}
let turn=0;
{const _o=openBook;openBook=function(b,btn){const r=_o.apply(this,arguments);const mine=++turn;modal.classList.remove('rw-tint');
  try{tintOf(b).then(c=>{if(mine===turn&&modal.classList.contains('open'))paint(c)}).catch(()=>{})}catch(e){}return r}}
// the close button holds the first closeBook, so the page is watched instead: once it is shut, the colour goes with it
try{new MutationObserver(()=>{if(!modal.classList.contains('open')&&modal.classList.contains('rw-tint')){const t=++turn;setTimeout(()=>{if(t===turn&&!modal.classList.contains('open'))modal.classList.remove('rw-tint')},420)}}).observe(modal,{attributes:true,attributeFilter:['class']})}catch(e){}
window.RWTINT={of:tintOf,pick};
})();
