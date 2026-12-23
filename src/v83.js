// ===== v121 — the bottom bar as the system's own glass (iOS 26) =====
// The page keeps its bar and everything it does. On an iPhone that can draw real glass, the native side lays a glass
// bar over the same place (BookScan.swift, GlassNav) and the page's own drawing of it is made invisible. The page tells
// the native side where the bar is, which tab is lit, which theme is on, and whether anything is lying over the bar
// (a sheet, a book, the camera) — then the glass is put away so it never sits on top of what should cover it.
(()=>{
const call=window.Capacitor&&window.Capacitor.nativePromise;const nav=document.querySelector('.app-nav');if(!call||!nav)return;
const TABS=['navShelf','navCal','navNotes','navStyle'];let native=null,last='',busy=false;
const box=r=>({x:Math.round(r.left*10)/10,y:Math.round(r.top*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10});
function state(){const tabs=TABS.map(id=>document.getElementById(id)).filter(Boolean),add=document.getElementById('navAdd');if(tabs.length<2||!add)return null;
  const n=nav.getBoundingClientRect(),a=add.getBoundingClientRect(),bar={left:n.left,top:n.top,width:Math.max(0,a.left-10-n.left),height:n.height};
  const top=document.elementFromPoint(bar.left+bar.width/2,bar.top+bar.height/2);
  const show=!!top&&nav.contains(top)&&n.width>60&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden';
  return {show,theme:document.documentElement.dataset.theme||'brown',active:tabs.findIndex(t=>t.classList.contains('active')),bar:box(bar),add:box(a),
    tabs:tabs.map(t=>({...box(t.getBoundingClientRect()),label:(t.textContent||'').replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,8)}))}}
// the page's own icons go along once, as small black pictures the phone tints (so the glass bar keeps our drawings)
let icons=null,sentIcons=false;
const draw=svg=>new Promise(res=>{if(!svg)return res('');try{const c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('fill','#000');c.setAttribute('width','72');c.setAttribute('height','72');
    const im=new Image();im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=cv.height=72;cv.getContext('2d').drawImage(im,0,0,72,72);res(cv.toDataURL('image/png'))}catch(e){res('')}};im.onerror=()=>res('');
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c))}catch(e){res('')}});
async function makeIcons(){const out=[];for(const id of TABS){const t=document.getElementById(id);if(!t)return null;out.push({off:await draw(t.querySelector('.pi.off svg')||t.querySelector('svg')),on:await draw(t.querySelector('.pi.on svg')||t.querySelector('svg'))})}return out.every(o=>o.off)?out:null}
function mark(v){native=v;if(v){document.documentElement.classList.add('native-nav');nav.setAttribute('aria-hidden','true')}}
let again=false;
async function sync(){if(native===false)return;if(busy){again=true;return}const st=state();if(!st)return;const key=JSON.stringify(st);if(key===last)return;busy=true;
  try{if(native&&!sentIcons&&!icons){try{icons=await makeIcons()}catch(e){icons=null}}
    const msg=(!sentIcons&&icons)?{...st,icons}:st;const r=await call('BookScan','nav',msg);last=key;if(msg.icons)sentIcons=true;if(native===null)mark(!!(r&&r.native))}
  catch(e){if(native===null)native=false}finally{busy=false;if(again){again=false;sync()}}}
// asked at once, before the bar is laid out: on a phone with real glass the page's own bar is never seen, not even at the start
(async()=>{try{const r=await call('BookScan','nav',{show:false,theme:document.documentElement.dataset.theme||'brown',active:-1,bar:{x:0,y:0,w:0,h:0},add:{x:0,y:0,w:0,h:0},tabs:[]});if(native===null)mark(!!(r&&r.native))}catch(e){if(native===null)native=false}})();
window.RWNAV={tap:i=>{const el=i===4?document.getElementById('navAdd'):document.getElementById(TABS[i]);if(el)el.click();setTimeout(sync,0);setTimeout(sync,120)},sync,state};
setInterval(sync,220);for(const ev of ['click','pointerup','resize','orientationchange'])addEventListener(ev,()=>{setTimeout(sync,0);setTimeout(sync,90);setTimeout(sync,260)},true);
// the moment something is put over the bar (a sheet shown, a book opened) the glass goes, without waiting for the next look
{let queued=false;const soon=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync()})};
  try{new MutationObserver(soon).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']})}catch(e){}}
setTimeout(sync,400);
})();
