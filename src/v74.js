
// ===== v97 — 화면 색: 자동(아이폰의 밝게/어둡게를 따라감), 라이트, 다크, 우드(예전 갈색) =====
(()=>{
const mq=matchMedia('(prefers-color-scheme: dark)');
// v107: four choices — 자동 (follows the iPhone), 라이트, 다크, 우드 (the brown the app began with)
const pref=()=>{try{const p=localStorage.getItem('rw-theme');return ['light','dark','brown'].includes(p)?p:'auto'}catch(e){return 'auto'}};
const now=()=>pref()==='auto'?(mq.matches?'dark':'light'):pref();
function apply(){const t=now();document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='light'?'#f5f5f6':t==='dark'?'#0d0d0e':'#1b0f07';bar()}
// the clock and battery at the top turn dark when what lies under them is light (native side: BookScan.bar)
let last=null,tick=0;
function lum(c){const m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c);if(!m||(m[4]!==undefined&&+m[4]<.5))return null;return (.299*m[1]+.587*m[2]+.114*m[3])/255}
// v132: a page tinted with a book's colours (src/v87.js) is a gradient, and a gradient used to count as dark — so on a
// light theme the clock stood white on a pale page. Such a page says how light its top is (data-rw-top; v132 read the
// colour back from its style instead).
// v133: on the phone the clock was still white over an open book (0.9.42). Two things could keep the answer from being
// reached there, and both are closed: (1) anything under the clock that belongs to a tinted page is answered by the
// page, whatever lies in between; (2) the check waited for 180 ms of quiet, starting over at every change of a class —
// and with the phone's glass the page changes classes again and again while a book turns in its window, so the check
// could be put off for as long as the book stayed open. It now runs 180 ms after the FIRST change, and once more after
// the last.
function underClock(){let e=document.elementFromPoint(innerWidth/2,3);
  {const t=e&&e.closest&&e.closest('.rw-tint');if(t){if(t.dataset.rwTop)return t.dataset.rwTop==='1';const l=lum(t.style.getPropertyValue('--bk-top'));if(l!==null)return l>.6}}
  // v147: a thin dark layer over the page (behind 설정, behind a question) does not decide by itself, it darkens what lies
  // under it; the layer may be the element's own ::before. (The clock stood black on the dimmed shelf.)
  let k=1;const thin=(c,o)=>{const m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c);if(m)k*=1-(m[4]===undefined?1:+m[4])*o*(1-(.299*m[1]+.587*m[2]+.114*m[3])/255)};
  for(const e of document.elementsFromPoint(innerWidth/2,3)){if(e===document.documentElement)break;const c=getComputedStyle(e),b=getComputedStyle(e,'::before');
    if(b.content!=='none'&&b.position==='absolute'&&(!b.backgroundImage||b.backgroundImage==='none'))thin(b.backgroundColor,+b.opacity);
    if(c.backgroundImage&&c.backgroundImage!=='none')return false;const l=lum(c.backgroundColor);if(l!==null)return l*k>.6;thin(c.backgroundColor,1)}return false}
let again=false;
function check(){tick=0;let dark=false;try{dark=underClock()}catch(e){}
  if(dark!==last){last=dark;try{window.Capacitor?.nativePromise('BookScan','bar',{dark}).catch(()=>{})}catch(e){}}
  if(again){again=false;bar()}}
function bar(){if(tick){again=true;return}tick=setTimeout(check,180)}
window.RWTHEME={now,pref,apply,bar};
mq.addEventListener?.('change',apply);apply();
new MutationObserver(bar).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class']});
// 설정: 화면 색 and, under it, how many books stand in one bay of the shelf
{const st=$('settings');if(st)new MutationObserver(()=>{const card=st.querySelector('.set-card'),lang=card?.querySelector('#setLang');if(!card||!lang||card.querySelector('#setTheme'))return;
  const seg=(id,label,opts,cur,pick)=>{const d=document.createElement('div');d.className='set-row set-pick';d.id=id;d.innerHTML=`<span>${label}</span><div class="set-seg" role="group" aria-label="${label}">${opts.map(o=>`<button type="button" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
    const paint=()=>{for(const b of d.querySelectorAll('button')){const on=b.dataset.v===String(cur());b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}};
    for(const b of d.querySelectorAll('button'))b.onclick=()=>{pick(b.dataset.v);paint()};paint();return d};
  const theme=seg('setTheme','화면 색',[['auto','자동'],['light','라이트'],['dark','다크'],['brown','우드']],pref,v=>{try{v==='auto'?localStorage.removeItem('rw-theme'):localStorage.setItem('rw-theme',v)}catch(e){}apply()});
  const grid=seg('setGrid','한 단에 놓는 칸',[['2','2칸'],['3','3칸'],['4','4칸']],()=>{try{return SAI_GRID}catch(e){return 4}},v=>{try{setGrid(+v)}catch(e){}});
  lang.after(theme,grid);
  // gone: the test tools, and the experimental 45MB outline model (the phone's own scanner finds the edges now)
  card.querySelector('#setTest')?.closest('.set-group')?.remove();card.querySelector('#setSam')?.closest('.set-row')?.remove()}).observe(st,{childList:true,subtree:true})}
try{localStorage.removeItem('sai-sam')}catch(e){}
})();
