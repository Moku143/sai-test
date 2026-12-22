
// ===== v97 — 화면 색: 자동(아이폰의 밝게/어둡게를 따라감) 또는 갈색(예전 그대로) =====
(()=>{
const mq=matchMedia('(prefers-color-scheme: dark)');
const pref=()=>{try{return localStorage.getItem('rw-theme')==='brown'?'brown':'auto'}catch(e){return 'auto'}};
const now=()=>pref()==='brown'?'brown':(mq.matches?'dark':'light');
function apply(){const t=now();document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='light'?'#f4f0e7':t==='dark'?'#000000':'#1b0f07';bar()}
// the clock and battery at the top turn dark when what lies under them is light (native side: BookScan.bar)
let last=null,tick=0;
function lum(c){const m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c);if(!m||(m[4]!==undefined&&+m[4]<.5))return null;return (.299*m[1]+.587*m[2]+.114*m[3])/255}
function underClock(){let e=document.elementFromPoint(innerWidth/2,3);while(e&&e!==document.documentElement){const c=getComputedStyle(e);if(c.backgroundImage&&c.backgroundImage!=='none')return false;const l=lum(c.backgroundColor);if(l!==null)return l>.6;e=e.parentElement}return false}
function bar(){clearTimeout(tick);tick=setTimeout(()=>{let dark=false;try{dark=underClock()}catch(e){}if(dark===last)return;last=dark;try{window.Capacitor?.nativePromise('BookScan','bar',{dark}).catch(()=>{})}catch(e){}},180)}
window.RWTHEME={now,pref,apply,bar};
mq.addEventListener?.('change',apply);apply();
new MutationObserver(bar).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class']});
// 설정: one row to choose
{const st=$('settings');if(st)new MutationObserver(()=>{const card=st.querySelector('.set-card'),lang=card?.querySelector('#setLang');if(!card||!lang||card.querySelector('#setTheme'))return;
  const b=document.createElement('button');b.className='set-row set-act';b.id='setTheme';b.type='button';
  const paint=()=>{b.innerHTML=`<span>화면 색</span><span class="set-val"><span>${pref()==='brown'?'갈색':'자동'}</span>${PH['r-caret-right']||''}</span>`;b.dataset.t='1'};paint();
  b.onclick=()=>{try{localStorage.setItem('rw-theme',pref()==='brown'?'auto':'brown')}catch(e){}apply();paint();showToast(pref()==='brown'?'예전 갈색으로 보여요':'아이폰의 밝게, 어둡게 설정을 따라가요',1800)};
  lang.after(b)}).observe(st,{childList:true,subtree:true})}
})();
