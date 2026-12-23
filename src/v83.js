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
async function sync(){if(native===false||busy)return;const st=state();if(!st)return;const key=JSON.stringify(st);if(key===last)return;busy=true;
  try{const r=await call('BookScan','nav',st);last=key;if(native===null){native=!!(r&&r.native);if(native)document.documentElement.classList.add('native-nav')}}
  catch(e){if(native===null)native=false}finally{busy=false}}
window.RWNAV={tap:i=>{const el=i===4?document.getElementById('navAdd'):document.getElementById(TABS[i]);if(el)el.click();setTimeout(sync,0);setTimeout(sync,120)},sync,state};
setInterval(sync,220);for(const ev of ['click','pointerup','resize','orientationchange'])addEventListener(ev,()=>{setTimeout(sync,0);setTimeout(sync,90);setTimeout(sync,260)},true);
setTimeout(sync,400);
})();
