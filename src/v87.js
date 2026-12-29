
// ===== v129–v134 — an open book colours its own page =====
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
// v133 (아이폰, 분홍이 절반인 만화 표지가 회색 화면에 열린 캡처): "몬쥬 핑크빛이 강한데 표지 윗부분만 보니까 색상이 자연스럽지가 않네 방법좀".
//   - v130 counted exact colours. On a cover that is half white (margins, letters) and half pink (printed in many shades)
//     the one flat white beat the many pinks in every stretch — top, middle and foot all came out white.
//   - Now colours are sorted by kind (a grey, or one of 24 hues), so a pink in many shades is one pink. And the page takes
//     the cover's top colour only if the top HAS a colour: where the top is white, grey or black, it takes the colour that
//     covers a good part of the whole cover, if there is one. A cover with hardly any colour still gives a grey page.
// v164 (found on old bindings: dark green cloth with gilt letters opened on an olive page, a deep sea-green one on a grey page):
//   - in dark cloth the channels stand only a little apart, so it was taken for a black, and the gilt on it was the only colour left to follow. A dark
//     pixel is judged by how far its channels stand apart for its own brightness, and how much colour the page takes from it likewise.
//   - a dull cloth (slate, teal, sage) is a grey pixel by pixel and yet plainly a colour as a whole: when the greys of a stretch all lean to one hue, that is
//     its colour. Not for light ones: a white cover in warm light stays white.
// Three colours a book are kept (numbers, not a picture), so the page is right the moment the book opens next time.
(()=>{
if(typeof openBook!=='function')return;const modal=document.getElementById('modal');if(!modal)return;
const KEY='rw-tints4';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
try{localStorage.removeItem('rw-tints1');localStorage.removeItem('rw-tints2');localStorage.removeItem('rw-tints3')}catch(e){}        // (colours read the older ways)
const keep=()=>{try{const ks=Object.keys(saved);if(ks.length>600)for(const k of ks.slice(0,ks.length-500))delete saved[k];localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [h,s,l]};
const rgb=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return [r,g,b].map(v=>Math.round((v+m)*255))};
const named=c=>{const m=String(c||'').match(/^#?([0-9a-f]{6})$/i);if(m){const v=parseInt(m[1],16);return [v>>16&255,v>>8&255,v&255]}const q=String(c||'').match(/[\d.]+/g);return q&&q.length>=3?[+q[0],+q[1],+q[2]]:null};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// What a stretch of a cover is made of. A pixel whose channels hardly differ is a grey (six steps, white … black); any
// other belongs to one of 24 hues.
const deep=(mx,dl)=>{const ch=dl/255,r=mx?dl/mx:0;return mx>=30&&mx<140&&r>=.36?Math.max(ch,Math.min(.3,r*.5)):ch};
function tally(d,W,y0,y1,x0,x1){const hue=new Float64Array(24*5),neu=new Float64Array(6*4),du=[0,0,0,0,0,0,0];let tot=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const o=(y*W+x)*4;if(d[o+3]<128)continue;const r=d[o],g=d[o+1],b=d[o+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),dl=mx-mn,ch=deep(mx,dl);tot++;
    if(ch<.16){const i=Math.min(5,((mx+mn)/510*6)|0)*4;neu[i]++;neu[i+1]+=r;neu[i+2]+=g;neu[i+3]+=b;
      if(mx>=36&&mx<200){du[0]++;du[1]+=r;du[2]+=g;du[3]+=b;if(dl){const a=((mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4))*Math.PI/3;du[4]+=dl*Math.cos(a);du[5]+=dl*Math.sin(a);du[6]+=dl}}}
    else{let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h=(h*60+360)%360;const i=(((h/15)|0)%24)*5;hue[i]++;hue[i+1]+=r;hue[i+2]+=g;hue[i+3]+=b;hue[i+4]+=ch}}
  return {hue,neu,du,tot}}
// …and what leads there: the strongest colour (a hue pooled with the hue on either side; vividness counts a little), how
// much of the stretch it covers and how vivid it is; and the fullest grey with its share.
function lead(t){const {hue,neu,du,tot}=t;if(!tot)return null;
  const pool=i=>{const s=[0,0,0,0,0];for(const k of [(i+23)%24,i,(i+1)%24])for(let j=0;j<5;j++)s[j]+=hue[k*5+j];return s};
  let bi=-1,bs=0;for(let i=0;i<24;i++){const s=pool(i);if(!s[0])continue;const sc=s[0]*(.4+s[4]/s[0]);if(sc>bs){bs=sc;bi=i}}
  let col=null,share=0,chroma=0;if(bi>=0){const s=pool(bi);col=[s[1]/s[0],s[2]/s[0],s[3]/s[0]].map(Math.round);share=s[0]/tot;chroma=s[4]/s[0]}
  const gp=i=>{const s=[0,0,0,0];for(const k of [i-1,i,i+1])if(k>=0&&k<6)for(let j=0;j<4;j++)s[j]+=neu[k*4+j];return s};
  // (the grey itself is the fullest step alone — pooled with its neighbours a white came out dulled by the half-tones
  //  at the edges of whatever is printed on it; its share does count the steps beside it)
  let gi=-1,gn=0;for(let i=0;i<6;i++)if(neu[i*4]>gn){gn=neu[i*4];gi=i}
  let grey=null,gshare=0;if(gi>=0){grey=[neu[gi*4+1]/gn,neu[gi*4+2]/gn,neu[gi*4+3]/gn].map(Math.round);gshare=gp(gi)[0]/tot}
  // greys that lean to one hue: the colour they make together, brought out as far as the eye makes it out against the cover's own light
  let dull=null;if(du[0]>=.4*tot&&du[6]&&Math.hypot(du[4],du[5])/du[6]>=.68){const m=[du[1]/du[0],du[2]/du[0],du[3]/du[0]],mx=Math.max(...m),rel=(mx-Math.min(...m))/mx;if(rel>=.13){const k=Math.min(.42,rel*1.8)/rel;dull=m.map(v=>Math.max(0,Math.round(mx-(mx-v)*k)))}}
  return {col,share,chroma,grey,gshare,dull}}
// A stretch has a colour if the colour covers half of it, or over a fifth while there is no more grey than colour.
// (v133 said "a third, whatever the grey": a white cover with a large red title then counted as red at the top — 38%
//  letters on 62% white — and the page went red for a white book. v134.)
const coloured=z=>!!z.col&&(z.share>=.5||(z.share>=.22&&z.share>=z.gshare));
const pickOf=z=>coloured(z)?z.col:(z.dull||z.grey||z.col);
// Three colours off a cover (or a spine), read on a 36×50 copy with the outermost rim left out (a photo's edge):
// the colour the page takes, and what the cover's middle and foot are mostly made of.
function palette(im){try{const W=36,H=50,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;c.width=c.height=0;
    const x0=2,x1=W-2,T=lead(tally(d,W,1,13,x0,x1)),M=lead(tally(d,W,13,35,x0,x1)),F=lead(tally(d,W,35,H-1,x0,x1)),ALL=lead(tally(d,W,1,H-1,x0,x1));if(!T||!M||!F||!ALL)return null;
    // the top's own colour; where the top has none, the colour of the cover as a whole, if a seventh of it or more is one vivid colour
    // (a vivid colour over a third of the cover goes before a dull top; a dull colour of the whole before a grey)
    const some=ALL.col&&ALL.share>=.14&&ALL.chroma>=.22,a=coloured(T)?T.col:T.dull&&!(some&&ALL.share>=.34&&ALL.chroma>=.3)?T.dull:some?ALL.col:ALL.dull||pickOf(T);
    return [a,pickOf(M),pickOf(F)]}catch(e){return null}}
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
const LIN=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4},LUM=c=>.2126*LIN(c[0])+.7152*LIN(c[1])+.0722*LIN(c[2]);
const held=t=>{if(LUM(rgb(t[0],t[1],t[2]))<=.1)return t;let lo=0,hi=t[2];for(let i=0;i<12;i++){const m=(lo+hi)/2;if(LUM(rgb(t[0],t[1],m))>.1)hi=m;else lo=m}return [t[0],t[1],lo]};
// v159: the quiet words (--rw-t3, --rw-t2) keep 4.6 to 1 at the brightest place of a dark page and the deepest of a pale one — they pass all of it when the
// window is scrolled. The page is worked out here as the stylesheet paints it: the three stops, the colour below, the colour beside, the light. Where the theme's
// own ink is enough it stays.
const MORE=window.matchMedia&&matchMedia('(prefers-contrast:more)');
const INK={light:[[20,20,21],[94,94,98]],dark:[[242,242,243],[163,163,168]],brown:[[246,236,217],[168,149,123]]};      // --rw-t1 and --rw-t3 of each theme (--rw-t2 is t1 at .7)
function inks(el,v,th){for(const k of ['--rw-t3','--rw-t2'])el.style.removeProperty(k);const I=INK[th];if(!I||MORE&&MORE.matches)return;
  const n=s=>String(s).match(/[\d.]+/g).map(Number),[T,M,B,g,m,c]=['top','mid','bot','glow','m','c'].map(k=>n(v['--bk-'+k])),lt=th==='light',d=el===modal?0:.19,G=[[c,.14,.5+d,.7,.27,.72],[m,.88,.31+d,.62,.3,.72],[g,.5,.31+d,.92,.34,.74]],mix=(p,q,k)=>[0,1,2].map(e=>p[e]+(q[e]-p[e])*k);
  let L=lt?2:-1,at=null;for(let j=0;j<=16;j++)for(let i=0;i<=6;i++){const x=.04+.92*i/6,y=.07+.93*j/16;let q=y<.46?mix(T,M,y/.46):mix(M,B,(y-.46)/.54);
    for(const [col,cx,cy,rx,ry,end] of G){const a=col[3]*Math.max(0,1-Math.hypot((x-cx)/rx,(y-cy)/ry)/end);if(a>0)q=mix(q,col,a)}const l=LUM(q);if(lt?l<L:l>L){L=l;at=q}}
  const reads=c=>{const l=LUM(c);return (Math.max(l,L)+.05)/(Math.min(l,L)+.05)>=4.6},css=c=>c.map(Math.round).join();
  let k=0;while(k<1&&!reads(mix(I[1],I[0],k)))k+=.05;if(k)el.style.setProperty('--rw-t3',`rgb(${css(mix(I[1],I[0],Math.min(1,k)))})`);
  let a=.7;while(a<1&&!reads(mix(at,I[0],a)))a+=.03;if(a>.7)el.style.setProperty('--rw-t2',`rgba(${css(I[0])},${Math.min(1,a).toFixed(2)})`)}
const LAST=new Map(),TURN=new Map();      // per page: the colours painted last, and which opening they belong to
const bar=()=>{try{window.RWTHEME&&RWTHEME.bar()}catch(e){}};   // the clock and battery follow the page's top colour (src/v74.js)
function paint(pal,now,el){el=el||modal;LAST.set(el,pal);pal=pal||NEUTRAL;const th=document.documentElement.dataset.theme||'brown',g=ground(th),lt=th==='light';
  // Each colour is brought into the theme's range of lightness (a white cover gives the palest page the theme allows, a
  // black one the deepest). How much colour: by how far the colour's channels stand apart (a cream has little, a sky a fair amount, a red a lot),
  // not by HSL's saturation, which calls every pale colour vivid and turned a cream cover's page mustard.
  // White, black and grey have no hue of their own: the top leans, faintly, on the theme's; the two glows on the top's.
  // v134: a yellow made dark turns olive — a lemon cover gave an army-green page on the dark themes. There, yellows are
  // drawn towards amber (38°): fully up to 60°, less and less up to 78°, where the greens begin and are left alone.
  const warm=h=>lt||h<=38||h>=78?h:h+(38-h)*.65*Math.min(1,(78-h)/18);
  const tone=(c,lo,hi,nh,ns)=>{let [h,,l]=hsl(c[0],c[1],c[2]);const mx=Math.max(c[0],c[1],c[2]),ch=deep(mx,mx-Math.min(c[0],c[1],c[2]));let s;
    if(ch<.07){h=nh;s=ns}else{s=Math.min(.5,ch*1.6)*(lt?1.05:1);h=warm(h)}return [h,s,lo+(hi-lo)*l]};
  // v159: on the dark themes no colour comes out brighter to the eye than another. At one and the same lightness a yellow or a green is three to five
  // times as bright as a blue: behind a lime cover the page stood so bright that 읽는 중 and 완독 could hardly be read (2.5 to 1).
  const gh=g[0],gs=Math.min(g[1],.5)*.45,A=lt?tone(pal[0],.80,.90,gh,gs):held(tone(pal[0],.23,.36,gh,gs)),
    M=lt?tone(pal[1],.84,.93,A[0],A[1]*.7):held(tone(pal[1],.20,.42,A[0],A[1]*.7)),C=lt?tone(pal[2],.84,.93,A[0],A[1]*.7):held(tone(pal[2],.18,.40,A[0],A[1]*.7));
  const m=rgb(M[0],M[1],M[2]),c=rgb(C[0],C[1],C[2]),gl=lt?[255,255,255]:rgb(A[0],A[1]*.9,.62);
  const v={'--bk-top':`rgb(${rgb(A[0],A[1],A[2])})`,'--bk-mid':`rgb(${rgb(A[0],A[1]*(lt?.7:.85),lt?.92:.15)})`,
    '--bk-bot':`rgb(${rgb(A[0],Math.min(A[1]*(lt?.5:.75),lt?.3:.38),lt?Math.max(.94,g[2]-.012):Math.min(.085,Math.max(.05,g[2])))})`,
    '--bk-glow':`rgba(${gl},${lt?.4:.18})`,'--bk-glow0':`rgba(${gl},0)`,
    '--bk-m':`rgba(${m},${lt?.6:.5})`,'--bk-m0':`rgba(${m},0)`,'--bk-c':`rgba(${c},${lt?.55:.45})`,'--bk-c0':`rgba(${c},0)`};
  if(now)el.classList.add('rw-tint-now');for(const k in v)el.style.setProperty(k,v[k]);el.classList.add('rw-tint');inks(el,v,th);
  el.dataset.rwTop=A[2]>.6?'1':'0';          // a pale top or a deep one: the clock and battery go by this (src/v74.js)
  // The reading view also carries the finished background in its own style. On the phone (0.9.42) it stayed plain though
  // this function ran for it; whatever kept the stylesheet's rule from it there, its own style is not open to that.
  if(el!==modal){el.style.setProperty('background',lit(v),'important');el.style.setProperty('--rw-ground',v['--bk-bot'])}
  if(now)requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('rw-tint-now')));bar()}
const lit=v=>`var(--bk-dz,none) 0 0/32px 32px repeat,radial-gradient(92% 34% at 50% 51%,${v['--bk-glow']} 0%,${v['--bk-glow0']} 74%),radial-gradient(62% 30% at 88% 50%,${v['--bk-m']} 0%,${v['--bk-m0']} 72%),radial-gradient(70% 27% at 14% 69%,${v['--bk-c']} 0%,${v['--bk-c0']} 72%),linear-gradient(180deg,${v['--bk-top']} 0%,${v['--bk-mid']} 46%,${v['--bk-bot']} 100%)`;
const shown=el=>el===modal?modal.classList.contains('open'):true;   // (the reading view is painted before it is shown)
// colour a page for a book: at once with the kept colours (or a quiet start), then with the cover's own once they are read
function show(b,el){el=el||modal;const mine=(TURN.get(el)||0)+1;TURN.set(el,mine);
  try{const k=keyOf(b);paint(saved[k]||(live(b)?null:flat(b)),true,el);
    if(!saved[k])tintOf(b).then(p=>{if(p&&TURN.get(el)===mine&&shown(el))paint(p,false,el)}).catch(()=>{})}catch(e){}}
function clear(el){el=el||modal;TURN.set(el,(TURN.get(el)||0)+1);LAST.delete(el);delete el.dataset.rwTop;if(el!==modal){el.style.removeProperty('background');el.style.removeProperty('--rw-ground')}
  if(el.classList.contains('rw-tint')){el.classList.remove('rw-tint');bar()}}
{const _o=openBook;openBook=function(b,btn){const r=_o.apply(this,arguments);show(b,modal);return r}}
// the close button holds the first closeBook, so the page is watched instead: once it is shut, the colour goes with it
try{new MutationObserver(()=>{if(!modal.classList.contains('open')&&modal.classList.contains('rw-tint')){const t=(TURN.get(modal)||0)+1;TURN.set(modal,t);
    setTimeout(()=>{if(TURN.get(modal)===t&&!modal.classList.contains('open')){modal.classList.remove('rw-tint');delete modal.dataset.rwTop;bar()}},420)}}).observe(modal,{attributes:true,attributeFilter:['class']})}catch(e){}
// the phone turning light or dark while a book is open: the same colours, brought into the new theme's range
try{new MutationObserver(()=>{for(const [el,pal] of LAST)if(el.classList.contains('rw-tint')&&shown(el))paint(pal,true,el)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}catch(e){}
window.RWTINT={of:tintOf,palette,keyOf,saved:()=>saved,show,clear};
})();
