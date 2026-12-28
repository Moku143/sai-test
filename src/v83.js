// ===== v121–v123 — what floats, as the system's own glass (iOS 26) =====
// The page keeps every control and everything it does. On an iPhone that can draw real glass, the native side
// (BookScan.swift: GlassNav for the bottom bar, GlassBits for round buttons and small pills) lays glass over the same
// places and the page stops drawing those controls — they stay where they are, invisible, and still take the finger:
// the glass is looks only, a touch goes through it to the page. So a tap behaves exactly as it always did.
// The page tells the phone where each thing is, what it carries, and takes it away the moment something covers it.
(()=>{
const call=window.Capacitor&&window.Capacitor.nativePromise;const nav=document.querySelector('.app-nav');if(!call||!nav)return;
const root=document.documentElement,TABS=['navShelf','navCal','navNotes','navStyle'];let native=null,lastNav='',lastBits='',busy=false,again=false;
const r1=v=>Math.round(v*10)/10,box=r=>({x:r1(r.left),y:r1(r.top),w:r1(r.width),h:r1(r.height)});
const theme=()=>root.dataset.theme||'brown';
// v154: a page or a sheet on its way out takes no touch any more, but it is still there to be seen: the glass over what lies under it waits until it is gone.
// (The round buttons of the shelf stood on the sheet that was still going down.)
const LEAVE='.ap-bye,.ap-ghost',leaving=not=>[...document.querySelectorAll(LEAVE)].filter(e=>e.id!==not).map(e=>({r:e.getBoundingClientRect(),o:+getComputedStyle(e).opacity})).filter(q=>q.o>.35&&q.r.width>40&&q.r.height>40);
// v156: the page of an opened book comes up softly. While it can hardly be seen yet, it takes nothing away: the bar and the buttons go when it has come up half way.
// (They went at the first moment, and the foot of the shelf stood bare while the book was on its way.)
let softly=false,shelfBits=null;const faint=e=>{if(!e.closest('#modal,#diaryView'))return false;for(let o=1;e&&e!==document.body;e=e.parentElement){o*=+getComputedStyle(e).opacity;if(o<.45)return true}return false};
const under=(L,x,y)=>L.some(({r})=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
// v161: a long word for a tab (Muistiinpanot, Anteckningar) is written a little smaller, so that it stands inside its own tab
const fitTabs=()=>{for(const id of TABS){const t=document.getElementById(id),l=t&&t.querySelector('.lb');if(!l)continue;l.style.fontSize='';l.style.whiteSpace='nowrap';const room=t.clientWidth-4,R=document.createRange();R.selectNodeContents(l);const w=R.getBoundingClientRect().width;if(room>20&&w>room)l.style.fontSize=Math.max(9,Math.floor(parseFloat(getComputedStyle(l).fontSize)*room/w*10)/10)+'px'}};
try{requestAnimationFrame(fitTabs);document.fonts&&document.fonts.ready.then(fitTabs);addEventListener('resize',fitTabs)}catch(e){}
function navState(){const tabs=TABS.map(id=>document.getElementById(id)).filter(Boolean),add=document.getElementById('navAdd');if(tabs.length<2||!add)return null;
  const n=nav.getBoundingClientRect(),a=add.getBoundingClientRect(),bar={left:n.left,top:n.top,width:Math.max(0,a.left-10-n.left),height:n.height};
  const top=document.elementFromPoint(bar.left+bar.width/2,bar.top+bar.height/2);
  // (v155: 꾸미기 comes to rest above the bar and goes by behind it on its way. The bar used to go and come back each time.)
  const on=!!top&&(nav.contains(top)||shows&&(!!top.closest('#styleSheet')||(softly=faint(top))));
  const show=!window.RWHOLD&&on&&!under(leaving('styleSheet'),bar.left+bar.width/2,bar.top+bar.height/2)&&n.width>60&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden';
  // the style sheet lights 꾸미기 as well as the page under it: the page's own tab is the one that counts
  let active=tabs.findIndex(t=>t.classList.contains('active')&&t.id!=='navStyle');if(active<0)active=tabs.findIndex(t=>t.classList.contains('active'));
  if(tabs.some(t=>t.id==='navStyle'&&t.classList.contains('active')))active=tabs.findIndex(t=>t.id==='navStyle');
  return {show,theme:theme(),active,bar:box(bar),add:box(a),
    tabs:tabs.map(t=>({...box(t.getBoundingClientRect()),fs:(l=>l?Math.round(parseFloat(getComputedStyle(l).fontSize)*110/12)/10:11)(t.querySelector('.lb')),label:(t.textContent||'').replace(/[^\p{L}\p{N}\p{M}\u200c\u200d ]/gu,'').trim().slice(0,24)}))}}

// ---- pictures: the page's own icons go along once each, as black shapes the phone tints ----
const raster=(svgText,w,h)=>new Promise(res=>{try{const im=new Image();im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);res(cv.toDataURL('image/png'))}catch(e){res('')}};im.onerror=()=>res('');
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgText)}catch(e){res('')}});
const PAINT=['fill','stroke','strokeWidth','strokeLinecap','strokeLinejoin','fillRule'];
function svgText(svg,w,h){const c=svg.cloneNode(true),a=[svg,...svg.querySelectorAll('*')],b=[c,...c.querySelectorAll('*')];
  for(let i=0;i<a.length&&i<b.length;i++){const cs=getComputedStyle(a[i]);for(const k of PAINT){let v=cs[k];if(!v)continue;if((k==='fill'||k==='stroke')&&v!=='none')v=/rgba?\([^)]*,\s*0\)$/.test(v)?'none':'#000';b[i].style[k]=v}}
  c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',w);c.setAttribute('height',h);c.style.color='#000';c.removeAttribute('class');return new XMLSerializer().serializeToString(c)}
const draw=svg=>{if(!svg)return Promise.resolve('');try{const c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('fill','#000');c.setAttribute('width','72');c.setAttribute('height','72');return raster(new XMLSerializer().serializeToString(c),72,72)}catch(e){return Promise.resolve('')}};
let icons=null,sentIcons=false;
async function makeIcons(){const out=[];for(const id of TABS){const t=document.getElementById(id);if(!t)return null;out.push({off:await draw(t.querySelector('.pi.off svg')||t.querySelector('svg')),on:await draw(t.querySelector('.pi.on svg')||t.querySelector('svg'))})}return out.every(o=>o.off)?out:null}
const pics=new Map(),waiting=new Set(),sentPics=new Set();
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'p'+(h>>>0).toString(36)+'_'+s.length};
function pic(svg,q){const key=hash(svg.outerHTML);if(pics.has(key))return pics.get(key)?key:'';if(!waiting.has(key)){waiting.add(key);const k=72/Math.max(q.width,q.height);
    let text='';try{text=svgText(svg,Math.round(q.width*k),Math.round(q.height*k))}catch(e){}
    (text?raster(text,Math.round(q.width*k),Math.round(q.height*k)):Promise.resolve('')).then(u=>{waiting.delete(key);pics.set(key,u&&u.length>200?u:'');soon()})}return null}

// ---- the small things: round buttons and short pills that float over a page ----
const BITS='.grid-btn,.set-btn,#close,.rw-more,.rw-fav,#dvClose,#dvStyle,#dvMore,#dvPrev,#dvNext,#dvMode,#dmClose,#deCancel,#camX,#camTorch,#bcTorch,.bc-x,.cam-zoom button';
let seen=new Map(),uid=0;const marked=new Set(),names=new WeakMap(),nameOf=el=>names.get(el)||(names.set(el,'g'+(++uid)),names.get(el));   // (the same name for a control each time it comes back)
const textNode=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode())if(n.nodeValue.trim()&&!n.parentElement.closest('svg'))return n;return null};
const rgba=c=>{const m=String(c).match(/[\d.]+/g)||[];return m.length>=3?[+m[0],+m[1],+m[2],m.length>3?+m[3]:1]:[128,128,128,1]};
function bitsState(){const items=[],els=[],now=performance.now(),next=new Map(),L=leaving();let wait=L.length>0;if(window.RWHOLD)return {items,els,wait:false};
  // v156: the glass of the shelf's two buttons waits until the shelf has come to rest (src/v103.js: the veil; src/v101.js: the start); the page draws them alike meanwhile.
  // (Put over a page that was still changing, it took its tone from what had been there before: light first, then dark.)
  const late=!!document.querySelector('.sh-veil')||now<(window.RWLATE||0);
  // (the page takes the two away the moment a book is opened; their glass stays until that book's page can be seen)
  {const M=document.getElementById('modal');if(shelfBits&&M&&M.classList.contains('open')&&!M.classList.contains('ap-bye')&&faint(M)){return {items:shelfBits.items,els:shelfBits.els,wait:true}}}
  for(const el of document.querySelectorAll(BITS)){if(late&&el.matches('.grid-btn,.set-btn')){wait=true;continue}const r=el.getBoundingClientRect();if(r.width<30||r.height<30||r.height>76||r.width>170)continue;
    const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;const own=parseFloat(cs.opacity);if(!(own>.25))continue;
    if((parseFloat(cs.borderTopLeftRadius)||0)<Math.min(r.width,r.height)/2-1.5)continue;
    const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!top)continue;if(!el.contains(top)){if(!(marked.has(el)&&faint(top)))continue;wait=true}if(L.length&&under(L,r.left+r.width/2,r.top+r.height/2))continue;
    let a=1;for(let p=el.parentElement;p&&p!==document.body&&a>=.98;p=p.parentElement)a*=parseFloat(getComputedStyle(p).opacity);if(a<.98){wait=true;continue}
    const m=seen.get(el)||{id:nameOf(el)},k=[r1(r.left),r1(r.top),r1(r.width),r1(r.height)].join();if(m.k!==k){m.k=k;m.t=now}next.set(el,m);
    if(now-m.t<50){wait=true;continue}                                  // still moving, or only just there
    const it={id:m.id,...box(r),alpha:r1(own)};
    if(el.matches('.grid-btn,.set-btn')&&window.RWWOOD&&RWWOOD.deep&&RWWOOD.deep())it.back=true;   // over dark wood: dark glass at once
    const svg=[...el.querySelectorAll('svg')].find(s=>{const q=s.getBoundingClientRect();return q.width>6&&q.height>6});
    if(svg){const q=svg.getBoundingClientRect(),key=pic(svg,q);if(key===null){wait=true;continue}if(key){it.icon=key;it.ibox={x:r1(q.left-r.left),y:r1(q.top-r.top),w:r1(q.width),h:r1(q.height)};it.color=rgba(getComputedStyle(svg).color)}}
    const tn=textNode(el);if(tn){const t=tn.nodeValue.trim();if(t.length<=8){const g=document.createRange();g.selectNodeContents(tn);const q=g.getBoundingClientRect(),ts=getComputedStyle(tn.parentElement),ff=ts.fontFamily.split(',')[0];
        if(q.width>2){it.text=t;it.tbox={x:r1(q.left-r.left),y:r1(q.top-r.top),w:r1(q.width),h:r1(q.height)};it.size=parseFloat(ts.fontSize)||15;it.weight=+ts.fontWeight||500;it.serif=/serif|myeongjo|batang/i.test(ff)&&!/sans/i.test(ff);if(!it.color)it.color=rgba(ts.color)}}}
    if(!it.icon&&!it.text)continue;
    const c=it.color;it.dark=(c[0]*.299+c[1]*.587+c[2]*.114)>140;     // light ink sits on dark glass, dark ink on light glass
    items.push(it);els.push(el)}
  seen=next;return {items,els,wait}}

function mark(v){native=v;if(v)root.classList.add('native-nav')}
// v154: the phone draws its glass at once, the page a moment later. What is to go because something comes over it stays until that has been drawn. (The bar and the
// buttons went first and left the shelf bare for a moment before the opened book was there.)
let shows=false,had=0;const drawn=()=>new Promise(r=>{let done=false;const f=()=>{if(!done){done=true;r()}};setTimeout(f,260);requestAnimationFrame(()=>setTimeout(f,0))});   // (v155: right after the frame that covers it has been handed over)
async function sync(){if(native===false)return;if(busy){again=true;return}busy=true;
  try{softly=false;let st=navState();if(st&&native&&shows&&!st.show){await drawn();st=navState()}if(st){const key=JSON.stringify(st);if(key!==lastNav){shows=st.show;
      if(native&&!sentIcons&&!icons){try{icons=await makeIcons()}catch(e){icons=null}}
      const msg=(!sentIcons&&icons)?{...st,icons}:st;const r=await call('BookScan','nav',msg);lastNav=key;if(msg.icons)sentIcons=true;if(native===null)mark(!!(r&&r.native))}}
    if(native){let b=bitsState();if(b.items.length<had){await drawn();b=bitsState()}const key=JSON.stringify(b.items);
      if(key!==lastBits){had=b.items.length;shelfBits=b.els.length&&b.els.every(e=>e.matches('.grid-btn,.set-btn'))?{items:b.items,els:b.els}:null;const keep=new Set(b.els);for(const el of [...marked])if(!keep.has(el)){el.classList.remove('rw-ng');marked.delete(el)}   // what leaves is drawn by the page again at once
        const need={};for(const it of b.items)if(it.icon&&!sentPics.has(it.icon))need[it.icon]=pics.get(it.icon);
        const r=await call('BookScan','glass',{items:b.items,pics:need});lastBits=key;for(const k of Object.keys(need))sentPics.add(k);
        if(r&&r.native)for(const el of b.els){el.classList.add('rw-ng');marked.add(el)}}
      if(b.wait||softly)setTimeout(sync,b.wait&&!softly?70:40)}}
  catch(e){if(native===null)native=false}finally{busy=false;if(again){again=false;sync()}}}
// asked at once, before the bar is laid out: on a phone with real glass the page's own bar is never seen, not even at the start
(async()=>{try{const r=await call('BookScan','nav',{show:false,theme:theme(),active:-1,bar:{x:0,y:0,w:0,h:0},add:{x:0,y:0,w:0,h:0},tabs:[]});if(native===null)mark(!!(r&&r.native))}catch(e){if(native===null)native=false}})();
let queued=false;function soon(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync()})}
window.RWNAV={tap:i=>{const el=i===4?document.getElementById('navAdd'):document.getElementById(TABS[i]);if(el){try{el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}catch(e){}el.click()}setTimeout(sync,0);setTimeout(sync,120)},sync,state:navState,bits:bitsState,
  // v156: on the way to another page the two are given back to the page, so that they leave with the shelf. (Their glass stood on the calendar for a moment.)
  give(){if(!native)return;const G=[...marked].filter(e=>e.matches('.grid-btn,.set-btn'));if(!G.length)return;window.RWLATE=performance.now()+400;for(const el of G){el.classList.remove('rw-ng');marked.delete(el)}
    had=0;lastBits='[]';shelfBits=null;call('BookScan','glass',{items:[],pics:{}}).catch(()=>{})}};
setInterval(sync,220);for(const ev of ['click','pointerup','resize','orientationchange'])addEventListener(ev,()=>{setTimeout(sync,0);setTimeout(sync,90);setTimeout(sync,260)},true);
addEventListener('scroll',soon,true);
// the moment something is put over a control (a sheet shown, a book opened) its glass goes, without waiting for the next look
try{new MutationObserver(soon).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']})}catch(e){}
setTimeout(sync,400);
})();
