
// ===== v95 — the AI look comes off (with src/v72.css) =====
// The reader: "우선 ai티를 빼고 내가 다듬던지 해야지". Texts that narrated the screen, decorative English labels and icon tiles
// go; what is known about a book is set like the last page of a Korean book (판권). Nothing moves out of its place.
(()=>{
const svg=k=>PH[k]||'';
// ---------- 책 추가: one big button, then a plain list ----------
{const m=$('addMenu'),gs=m?m.querySelectorAll('.rw-group'):[];
  const say=(id,b,s)=>{const t=$(id)?.querySelector('.rw-rt');if(t)t.innerHTML=`<b>${b}</b>${s?`<small>${s}</small>`:''}`};
  say('addBarcode','바코드로 추가','책 뒤 바코드를 비추면 실제 크기로 꽂혀요');say('addTyped','제목 쓰고 추가','바코드 없는 책');say('addShoot','책등까지 직접 찍기');say('addDiary','일기장 만들기');say('addDiaryOpen','받은 일기장 열기');
  if(gs.length>1){if($('addBarcode'))gs[0].before($('addBarcode'));if($('addDiary'))gs[1].prepend($('addDiary'))}}

// ---------- the open book ----------
const by=document.createElement('div');by.className='rw-by';$('bookTitle')?.after(by);
const col=document.createElement('dl');col.className='rw-colophon';document.querySelector('#modal .rw-fnote')?.after(col);
const hint=document.querySelector('#modal .book-hint');
const kday=t=>{const d=new Date(t);return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};
function dress(b){if(!b||(typeof isDiary==='function'&&isDiary(b)))return;
  by.textContent=b.auth?`${b.auth} 지음`:'';by.hidden=!b.auth;
  const real=b.user&&b.mm&&!b.est&&b.src!=='own',rows=[['지은이',b.auth],['펴낸곳',b.pub],['판형',real?b.mm.map(v=>Math.round(v)).join(' × ')+'mm':''],['쪽수',b.pages?b.pages+'쪽':''],['ISBN',b.isbn],['꽂은 날',b.user&&b.added?kday(b.added):'']].filter(r=>r[1]);
  col.replaceChildren(...rows.flatMap(([k,v])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=k;d.textContent=v;return [t,d]}));col.hidden=!rows.length;
  // the page direction lives in ⋯, not under the photos
  const bind=$('bkBind'),menu=$('rwMoreMenu');if(bind&&menu&&bind.parentElement!==menu)menu.prepend(bind)}
const seen=(k,n)=>{let v=0;try{v=+localStorage.getItem(k)||0;localStorage.setItem(k,String(v+1))}catch(e){}return v>=n};
{const _o=openBook;openBook=function(b,btn){const r=_o(b,btn);try{dress(b);if(hint&&!(typeof isDiary==='function'&&isDiary(b)))hint.hidden=seen('rw-hint-book',2)}catch(e){console.warn('dress',e)}return r}}
{const _b=bindButton;bindButton=function(b){_b(b);const el=$('bkBind'),menu=$('rwMoreMenu');if(!el)return;if(menu&&el.parentElement!==menu)menu.prepend(el);const v=el.querySelector('.val');if(v)v.textContent=b&&b.bind==='R'?'오른쪽':'왼쪽'}}

// ---------- 꾸미기: only its own tab is lit; the turning hint goes after two visits ----------
{const _t=toggleStyleSheet;toggleStyleSheet=function(open){const r=_t(open);const on=!$('styleSheet').hidden;const m=document.querySelector('main');if(m&&!m.hidden)$('navShelf').classList.toggle('active',!on);
  const h=document.querySelector('.case-hint');if(on&&h&&!h.dataset.n){h.dataset.n='1';h.textContent='밀어서 돌려 보기';h.hidden=seen('rw-hint-case',2)}return r}}
{const x=$('styleClose');if(x)x.innerHTML=svg('x')}
for(const [id,k] of [['stripPrev','r-caret-left'],['stripNext','r-caret-right'],['savedPrev','r-caret-left'],['savedNext','r-caret-right'],['dvPrev','r-caret-left'],['dvNext','r-caret-right']]){const b=$(id);if(b)b.innerHTML=svg(k)}

// ---------- 설정: icons from the one set, no notes that repeat the row ----------
{const st=$('settings');if(st){const tidy=()=>{const c=st.querySelector('.set-card');if(!c||c.dataset.v72)return;c.dataset.v72='1';
    const x=c.querySelector('.set-x');if(x)x.innerHTML=svg('x');
    for(const v of c.querySelectorAll('.set-val')){const keep=v.closest('#setLang');v.innerHTML=(keep?`<span></span>`:'')+svg('r-caret-right');if(keep)v.firstChild.textContent=keep.dataset.name||(keep.dataset.name=(()=>{let l='ko';try{l=localStorage.getItem('sai-lang')||'ko'}catch(e){}return (OB_LANGS.find(([k])=>k===l)||OB_LANGS[0])[1]})())}
    };
  new MutationObserver(()=>{tidy();const v=st.querySelectorAll('.set-row:not([data-t]) .set-val');for(const e of v){e.closest('.set-row').dataset.t='1';if(!e.querySelector('svg')){e.innerHTML=svg('r-caret-right')}}
    for(const s of st.querySelectorAll('.set-sub:not([data-t])')){s.dataset.t='1';if(/45MB/.test(s.textContent))s.textContent='처음 한 번 45MB를 내려받아요'}}).observe(st,{childList:true,subtree:true})}}

$('deText')?.setAttribute('aria-label','일기 본문');
{const _l=showLegal;showLegal=function(){const r=_l.apply(this,arguments);const x=document.querySelector('#legalBox .legal-x');if(x&&!x.querySelector('svg'))x.innerHTML=svg('x');return r}}

})();
