
// ===== v161 — 첫 화면 한 장, 앱 아이콘 =====
// 사용자(12월 28일 23:14): "동의 화면있잖아 거기 좀 깔끔하게 한 방에 전체 누를 수 있게도 해주고 좀 최대한 깔끔하게 빠르게 넘어갈 수 있도록 바꿔주고" / "앱 아이콘도 색상별로 더 추가해서
// 설정칸에서 바꿀 수 있도록 넣어줘".
// The first run was: language, four pages of explanation, four boxes to tick and two more, the wood. Now one page comes first: the phone's own language is taken
// (it can be changed at the top), what has to be known stands in three lines, and one button agrees to all of it. The explanation follows and can be skipped.
(()=>{
const $i=i=>document.getElementById(i),get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const I=d=>`<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
Object.assign(PH,{
  x:I('M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z'),
  'device-mobile':I('M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z'),
  'lock-key':I('M128,112a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Zm80-72H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z'),
  users:I('M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z'),
  'globe-simple':I('M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm87.62,96H175.79C174,83.49,159.94,57.67,148.41,42.4A88.19,88.19,0,0,1,215.63,120ZM96.23,136h63.54c-2.31,41.61-22.23,67.11-31.77,77C118.45,203.1,98.54,177.6,96.23,136Zm0-16C98.54,78.39,118.46,52.89,128,43c9.55,9.93,29.46,35.43,31.77,77Zm11.36-77.6C96.06,57.67,82,83.49,80.21,120H40.37A88.19,88.19,0,0,1,107.59,42.4ZM40.37,136H80.21c1.82,36.51,15.85,62.33,27.38,77.6A88.19,88.19,0,0,1,40.37,136Zm108,77.6c11.53-15.27,25.56-41.09,27.38-77.6h39.84A88.19,88.19,0,0,1,148.41,213.6Z'),
  'caret-down':I('M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z')});

// ---------- the first page ----------
const nameOf=l=>(OB_LANGS.find(([c])=>c===l)||OB_LANGS.find(([c])=>c==='en')||OB_LANGS[0])[1];
function startPage(){return new Promise(res=>{const o=obShell();let l=get('sai-lang');if(!l){l=window.RWGUESS?RWGUESS():'ko';put('sai-lang',l);try{DY_LANG=l}catch(e){}window.RWSPEAK&&RWSPEAK(l);tongue()}
  const draw=()=>{const sc=t61Scene('shelve'),P=[['device-mobile','내 기기와 내 iCloud에만 저장','개발자는 기록을 볼 수 없습니다.'],['lock-key','책 사진은 나만 보기','내 책만 찍고, 밖으로 내보낼 수 없습니다.'],['users','함께 쓰는 일기장은 초대한 사람만','잠가서 보내고 함께 쓰는 기기에서만 열립니다.']];
    obpPage(o,{vis:sc.html,title:'책일기',sub:'내 책을 꽂고 매일 쓰는 일기장',go:'모두 동의하고 시작',cls:'obp-tut obp-start',
      body:`<ul class="st-list">${P.map(([k,h,p])=>`<li><span class="i">${PH[k]}</span><span><b>${h}</b><small>${p}</small></span></li>`).join('')}</ul>`});
    o.querySelector('.obp-page').insertAdjacentHTML('afterbegin',`<button type="button" class="st-lang" id="stLang" aria-label="언어">${PH['globe-simple']}<span data-own="1">${t61esc(nameOf(l))}</span>${PH['caret-down']}</button>`);
    o.querySelector('.obp-foot').insertAdjacentHTML('afterbegin','<p class="st-law"><button type="button" class="ob-link" id="stTerms">이용약관</button><button type="button" class="ob-link" id="stPrivacy">개인정보 처리방침</button></p>');
    t61Dress(o);
    $i('stTerms').onclick=()=>law('terms');$i('stPrivacy').onclick=()=>law('privacy');
    $i('stLang').onclick=async()=>{await obLang();draw()};
    o.querySelector('.obp-go').onclick=()=>{put('sai-consent',JSON.stringify({v:4,lang:l,at:new Date().toISOString()}));res()}};
  draw()})}
// the languages: a tap on one takes it (there was a button to press as well)
obLang=function(){return new Promise(res=>{const o=obShell(),now=get('sai-lang')||(window.RWGUESS?RWGUESS():'ko');o.className='ob obp obp-lang';o.hidden=false;
  o.innerHTML=`<div class="obp-page obp-list"><button type="button" class="lg-x" id="lgX" aria-label="닫기">${PH.x||''}</button><div class="obp-text"><h2>언어</h2></div><div class="obp-scroll"><div class="obp-langs" role="radiogroup" aria-label="언어">${OB_LANGS.map(([c,n])=>`<button type="button" role="radio" aria-checked="${c===now}" data-c="${c}" lang="${c}" data-own="1">${t61esc(n)}${CHECK61}</button>`).join('')}</div></div></div>`;
  const s=o.querySelector('.obp-scroll'),c=s.querySelector('[aria-checked=true]');if(c)s.scrollTop=Math.max(0,c.offsetTop-s.offsetTop-s.clientHeight/2+c.offsetHeight/2);
  const end=l=>{if(l&&l!==now){put('sai-lang',l);try{document.body.style.transition='opacity .18s';document.body.style.opacity='0'}catch(e){}setTimeout(()=>location.reload(),200);return}res(now)};
  o.onclick=e=>{const b=e.target.closest('button');if(!b||!o.classList.contains('obp-lang'))return;if(b.id==='lgX')end();else if(b.dataset.c)end(b.dataset.c)}})};
const law=part=>{showLegal();const b=$i('legalBox'),h=b&&b.querySelector(`[data-part="${part}"]`);if(h)requestAnimationFrame(()=>h.scrollIntoView({block:'start'}))};
if(typeof firstDesign==='function')firstDesign=async function(){const C=window.RWCLOUD;if(C&&C.back())await C.first();const seen=!!get('sai-consent'),tut=!!get('sai-tutorial-v2'),wood=!savedLooks.some(d=>d.base);if(seen&&tut&&!wood)return;
  const o=obShell();if(!seen){await startPage();if(C)await C.first()}const l=t61Lang(),N=4,all=N+(wood?1:0);
  if(!tut){for(let i=0;i<N;i++){const r=await t61TutPage(i,[i,all],!wood&&i===N-1);if(r==='skip')break}put('sai-tutorial-v2','1');put('sai-tutorial-v1','1')}
  if(wood)await obWood(l,tut?null:[N,all]);o.hidden=true;o.innerHTML='';o.className='ob'};

// ---------- 앱 아이콘 ----------
// The same sign on another ground. The pictures here are drawn from the sign itself; the phone has its own of each (AppIcon-*.icon in the app).
const SIGN='M750.96 191.06A46 46 0 0 1 815.76 185.39L898.5 254.81A46 46 0 0 1 904.17 319.62L555.7 734.9A10 10 0 0 1 552.84 737.25L439.73 799.08A5 5 0 0 1 434.12 798.52L360.95 737.13A5 5 0 0 1 359.43 731.7L400.68 609.57A10 10 0 0 1 402.49 606.35ZM402.87 811.46A5 5 0 0 1 402.05 819.68L347.03 849.76A15 15 0 0 1 325.62 831.8L345.69 772.38A5 5 0 0 1 353.64 770.15ZM501.71 441.43A8 8 0 0 0 500.73 430.16L243.62 214.42A14 14 0 0 0 220.65 225.93L226.02 321.25A10 10 0 0 1 217.22 331.74L122.41 343A14 14 0 0 0 115.07 367.63L372.17 583.36A8 8 0 0 0 383.44 582.38Z';
const ICONS=[['','청록','#1fc3ae','#008c7e'],['Icon-Ink','검정','#3f3f43','#111113'],['Icon-Paper','흰색','#ffffff','#e6e6ea','#17171a'],['Icon-Red','빨강','#ff6f61','#d3302a'],['Icon-Orange','주황','#ffb648','#e97b0a'],['Icon-Green','초록','#5fcf70','#1d8a3c'],['Icon-Blue','파랑','#56a8ff','#0b5bd8'],['Icon-Navy','남색','#41609f','#142550'],['Icon-Purple','보라','#ab8dff','#613cd4'],['Icon-Pink','분홍','#ff94ba','#dd3f7b'],['Icon-Brown','갈색','#ad7643','#5b3518']];
// the few words the phone's own side writes (the camera, the share sheet) follow the language chosen here
const tongue=()=>{try{if(typeof SAI_APP!=='undefined'&&SAI_APP&&window.Capacitor&&Capacitor.nativePromise)Capacitor.nativePromise('BookScan','tongue',{name:get('sai-lang')||''}).catch(()=>{})}catch(e){}};tongue();
let icon=get('rw-icon')||'';const native=o=>typeof SAI_APP!=='undefined'&&SAI_APP&&window.Capacitor&&Capacitor.nativePromise?Capacitor.nativePromise('BookScan','icon',o):Promise.resolve({name:o.op==='set'?o.name:icon,can:true});
{const st=$i('settings');if(st)new MutationObserver(()=>{const c=st.querySelector('.set-card'),after=c&&(c.querySelector('#setTheme')||c.querySelector('#setLang'));if(!c||!after||c.querySelector('#setIcon'))return;
  const d=document.createElement('div');d.className='set-row set-icon';d.id='setIcon';d.innerHTML=`<span id="setIconN">앱 아이콘</span><div class="ic-row" role="radiogroup" aria-labelledby="setIconN">${ICONS.map(([n,t,a,b,s])=>`<button type="button" role="radio" class="ic" data-n="${n}" aria-label="${t}" aria-checked="${n===icon}"><svg viewBox="0 0 1024 1024" aria-hidden="true" style="background:linear-gradient(${a},${b})"><path fill="${s||'#fff'}" fill-rule="evenodd" d="${SIGN}"/></svg></button>`).join('')}</div>`;
  after.after(d);const mark=()=>{for(const b of d.querySelectorAll('.ic'))b.setAttribute('aria-checked',String(b.dataset.n===icon))};
  const see=()=>{const b=d.querySelector('.ic[aria-checked=true]'),r=d.querySelector('.ic-row');if(b)r.scrollLeft=Math.max(0,b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2)};
  native({op:'now'}).then(r=>{if(r&&r.can===false){d.remove();return}if(r&&typeof r.name==='string'){icon=r.name;put('rw-icon',icon);mark();see()}}).catch(()=>{});requestAnimationFrame(see);
  d.onclick=async e=>{const b=e.target.closest('.ic');if(!b||b.dataset.n===icon)return;const was=icon;icon=b.dataset.n;mark();try{const r=await native({op:'set',name:icon});if(r&&r.ok===false)throw 0;put('rw-icon',icon)}catch(err){icon=was;mark();showToast('저장하지 못했습니다',1800)}}}).observe(st,{childList:true,subtree:true})}

// ---------- 이용약관, 개인정보 처리방침 ----------
// Said plainly and as it is now: what stays on the phone, what little goes out, what a paid diary is. (Not checked by a lawyer.) The licences that follow stay
// as they were (base page).
const DOC=[['privacy','개인정보 처리방침',['개인정보를 수집하지 않습니다. 책 사진, 독후감, 일기, 설정은 이 기기와 본인의 iCloud에만 저장되며, 개발자는 볼 수 없습니다.','책을 찾을 때 바코드 번호만 예스24, openBD, Open Library에 보냅니다. 예스24에는 책일기 서버(Cloudflare)를 거쳐 보내며, 서버에는 저장하지 않습니다. 표지는 볼 때마다 그곳에서 불러옵니다.','일기장은 두 기기 사이에서 암호화해 직접 보냅니다. 서버를 거치지 않습니다. 링크가 열리지 않을 때만 앱을 여는 웹 페이지(GitHub Pages)를 거치며, 일기장은 그 페이지로 전송되지 않습니다.','결제는 Apple이 처리합니다. 앱은 구매 여부만 확인하며 결제 정보를 받지 않습니다.','카메라, 사진, 로컬 네트워크는 해당 기능을 쓸 때만 사용합니다.','앱을 삭제하면 기기의 기록은 삭제되고 iCloud 백업은 남습니다. 백업은 설정에서 끄거나 삭제할 수 있습니다.']],
  ['terms','이용약관',['책일기는 내 책을 기록하고 일기를 쓰는 앱입니다.','책 사진은 본인만 보는 사본입니다. 소유한 책만 찍고, 타인의 저작물을 나누거나 영리 목적으로 쓰지 마세요.','일기장은 만든 사람이 초대한 사람과 함께 쓸 수 있습니다. 함께 쓰는 사람의 기기에서만 열리며, 나중에 초대한 사람도 그 전에 쓴 글을 모두 봅니다.','첫 일기장은 30일까지 무료입니다. 100일 이용권은 일기장 1권에 사용됩니다. 무제한 이용권은 권수 제한 없이 권당 최대 365일까지 만들 수 있습니다. 셋 이상이 함께 쓰는 일기장에는 무제한 이용권이 필요합니다.','이용권은 1회 결제이며 자동으로 갱신되지 않습니다. 환불은 Apple의 정책에 따라 Apple에 신청합니다.','iCloud 백업이 없으면 기록을 복구할 수 없습니다. 중요한 일기장은 파일로도 보관하세요.']]];
if(typeof showLegal==='function'){const o=showLegal;showLegal=function(){const r=o.apply(this,arguments),b=document.querySelector('#legalBox .legal-body');if(!b)return r;const H=[...b.querySelectorAll('h3')],lic=H[H.length-1];while(b.firstChild&&b.firstChild!==lic)b.firstChild.remove();
  lic.insertAdjacentHTML('beforebegin',DOC.map(([k,h,L])=>`<h3 data-part="${k}">${h}</h3><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`).join(''));const ul=lic.nextElementSibling;if(ul&&!ul.querySelector('.old'))ul.insertAdjacentHTML('beforeend','<li class="old" data-own="1">Baldwin Library of Historical Children’s Literature, University of Florida (1873–1900) — Public domain</li>');const t=document.querySelector('#legalBox h2');if(t)t.textContent='이용약관, 개인정보, 라이선스';return r}}
// 쓰기 is a pencil in the languages whose word for it would push the title away (asked each time the diary opens: the language is chosen on the first page)
window.RWWRITE=()=>{const w=$i('dvWrite'),i=typeof PH==='object'&&(PH['pencil-simple']||PH.pencil),k=!!i&&(innerWidth<350||typeof RWLANG==='string'&&!/^(ko|ja|zh)/.test(RWLANG));if(k)w.innerHTML='<i class="pw"><span class="pi">'+i+'</span></i>';else w.textContent='쓰기';   // (without a .pi in it src/v67.js puts the word back)
 w.classList.toggle('ico',k)};
// the menu of a book is closed once 책 삭제 has been pressed in it: it stood open behind the question
{const m=$i('rwMoreMenu');m&&m.addEventListener('click',e=>{if(e.target.closest('#deleteBook'))m.hidden=true})}
window.RWSTART={page:startPage,law,icons:ICONS,doc:DOC};
})();
