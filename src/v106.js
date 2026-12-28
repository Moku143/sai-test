
// ===== v158 — what the UI skills found =====
// 사용자(12월 28일 19:15): "ui스킬 다운 받고 싶은데 언슬롭 테이스트 임페커블 메이크 인터페이스 버셀 가이드라인 에밀 코왈스키 찾아보고 너가 사용하면 좋겠다고 한걸로 한 번 설치하고 검사까지 마쳐줄래?"
// Every screen was gone through by their rules (audit157.js, craft157.js, css157.js, ax157.js, contrast157.js). Nothing here changes how a screen looks; the
// small words on a diary's page are darker (src/v106.css).
(()=>{
const $i=i=>document.getElementById(i),B=document.body;
// ---------- a window that is open is all there is, also for someone who hears the screen ----------
// Behind every open window the shelf, the bar and all its books could still be reached by VoiceOver's swipes. While a window is open, what lies behind it is not
// told. (Only told: aria-hidden changes nothing for a finger or for the eye.) The sheet of 꾸미기 leaves the bar in use, as it does for the eye.
const isWin=e=>e.nodeType===1&&(e.getAttribute('role')==='dialog'||e.id==='addMenu'),shown=e=>!e.hidden&&(e.id!=='modal'||e.classList.contains('open'))&&e.getClientRects().length>0;
let due=0;const sync=()=>{due=0;let top=null,z=-1;const K=[...B.children];for(const e of K)if(isWin(e)&&shown(e)){const s=getComputedStyle(e);if(s.visibility==='hidden')continue;const n=parseInt(s.zIndex)||0;if(n>=z){z=n;top=e}}
  for(const e of K){if(/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(e.tagName)||e.id==='toast'||e.id==='sayLine')continue;const hide=!!top&&e!==top&&!(top.id==='styleSheet'&&e.matches('nav.app-nav')),mine=e.dataset.behind==='1';
    if(hide&&!mine){if(e.getAttribute('aria-hidden')!=='true'){const f=document.activeElement;if(f&&f!==B&&e.contains(f)&&!/^(INPUT|TEXTAREA)$/.test(f.tagName)){f.blur();soon();continue}e.dataset.behind='1';e.setAttribute('aria-hidden','true')}}else if(!hide&&mine){delete e.dataset.behind;e.removeAttribute('aria-hidden')}}};
const soon=()=>{if(!due)due=setTimeout(sync,260)};   // (after the window has begun to move: a press has enough to do)
// (a window that closes gives the focus back to the button it came from: that button is told again at once)
document.addEventListener('focusin',e=>{const r=e.target.closest&&e.target.closest('[data-behind]');if(r){delete r.dataset.behind;r.removeAttribute('aria-hidden');soon()}},true);
const seen=new WeakSet(),mo=new MutationObserver(soon),meet=e=>{if(!isWin(e)||seen.has(e))return;seen.add(e);mo.observe(e,{attributes:true,attributeFilter:['hidden','class']});if(e.id!=='styleSheet')e.setAttribute('aria-modal','true')};
{const a=$i('addMenu');if(a){a.setAttribute('role','dialog');a.setAttribute('aria-label','책 추가');for(const b of a.querySelectorAll('[role=menuitem]'))b.removeAttribute('role')}}
for(const e of B.children)meet(e);new MutationObserver(L=>{for(const m of L)for(const e of m.addedNodes)meet(e);soon()}).observe(B,{childList:true});soon();
// ---------- the passing line is told as well ----------
// It appears and goes with its words, and VoiceOver only tells a line that was there before: so its words are put into one that always is.
{const t=$i('toast');if(t){const s=document.createElement('div');s.id='sayLine';s.setAttribute('role','status');s.setAttribute('aria-live','polite');B.append(s);let last='';new MutationObserver(()=>{const on=getComputedStyle(t).display!=='none',w=on?t.textContent.trim():'';if(w!==last){last=w;s.textContent=w}}).observe(t,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden']})}}
// ---------- the ring of the focus is for a keyboard (v159, src/v106.css) ----------
{const H=document.documentElement;document.addEventListener('keydown',e=>{if(e.key==='Tab'||/^Arrow/.test(e.key))H.classList.add('rw-keys')},true);document.addEventListener('pointerdown',()=>H.classList.remove('rw-keys'),true)}
window.RWHEAR={sync};
})();
