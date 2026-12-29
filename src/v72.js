
// ===== v95 — the AI look comes off (with src/v72.css) =====
// The reader: "우선 ai티를 빼고 내가 다듬던지 해야지". Texts that narrated the screen, decorative English labels and icon tiles
// go; what is known about a book is set like the last page of a Korean book (판권). Nothing moves out of its place.
(()=>{
const svg=k=>PH[k]||'';
// ---------- 책 추가: one big button, then a plain list ----------
{const m=$('addMenu'),gs=m?m.querySelectorAll('.rw-group'):[];
  const say=(id,b,s)=>{const t=$(id)?.querySelector('.rw-rt');if(t)t.innerHTML=`<b>${b}</b>${s?`<small>${s}</small>`:''}`};
  say('addBarcode','바코드로 추가','실제 책 크기로 추가');say('addTyped','제목 쓰고 추가','바코드 없는 책');say('addShoot','책등까지 직접 찍기');say('addDiary','일기장 만들기',' ');{const v=$('addDiary')?.querySelector('.rw-rt small');if(v){v.id='addDiaryV';v.textContent=''}}say('addDiaryOpen','받은 일기장 열기');
  if(gs.length>1){if($('addBarcode'))gs[0].before($('addBarcode'));if($('addDiary'))gs[1].prepend($('addDiary'))}}

// ---------- the open book ----------
const by=document.createElement('div');by.className='rw-by';$('bookTitle')?.after(by);
const col=document.createElement('dl');col.className='rw-colophon';document.querySelector('#modal .rw-fnote')?.after(col);
const hint=document.querySelector('#modal .book-hint');
const kday=t=>{const d=new Date(t);return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};
function dress(b){if(!b||(typeof isDiary==='function'&&isDiary(b)))return;
  by.textContent=b.auth?`${b.auth} 지음`:'';by.hidden=!b.auth;
  const real=b.user&&b.mm&&!b.est&&b.src!=='own',rows=[['지은이',b.auth],['펴낸곳',b.pub],['판형',real?b.mm.map(v=>Math.round(v)).join(' × ')+'mm':''],['쪽수',b.pages?b.pages+'쪽':''],['ISBN',b.isbn],['꽂은 날',b.user&&b.added?kday(b.added):'']].filter(r=>r[1]);
  col.replaceChildren(...rows.flatMap(([k,v])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=k;d.textContent=v;if(k==='지은이'||k==='펴낸곳')d.dataset.own='1';return [t,d]}));col.hidden=!rows.length;
  // the page direction lives in ⋯, not under the photos
  const bind=$('bkBind'),menu=$('rwMoreMenu');if(bind&&menu&&bind.parentElement!==menu)menu.prepend(bind)}
const seen=(k,n)=>{let v=0;try{v=+localStorage.getItem(k)||0;localStorage.setItem(k,String(v+1))}catch(e){}return v>=n};
{const _o=openBook;openBook=function(b,btn){const r=_o(b,btn);try{dress(b);if(hint&&!(typeof isDiary==='function'&&isDiary(b)))hint.hidden=seen('rw-hint-book',2)}catch(e){console.warn('dress',e)}return r}}
{const _b=bindButton;bindButton=function(b){_b(b);const el=$('bkBind'),menu=$('rwMoreMenu');if(!el)return;if(menu&&el.parentElement!==menu)menu.prepend(el);const v=el.querySelector('.val');if(v)v.textContent=b&&b.bind==='R'?'오른쪽':'왼쪽'}}

// ---------- 꾸미기: only its own tab is lit; the turning hint goes after two visits ----------
{const _t=toggleStyleSheet;toggleStyleSheet=function(open){const r=_t(open);const on=!$('styleSheet').hidden;const m=document.querySelector('main');if(m&&!m.hidden)$('navShelf').classList.toggle('active',!on);
  const h=document.querySelector('.case-hint');if(on&&h&&!h.dataset.n){h.dataset.n='1';h.textContent='밀어서 돌려 보기';h.hidden=seen('rw-hint-case',2)}return r}}
for(const id of ['styleClose','dpCancel']){const x=$(id);if(x)x.innerHTML=svg('x')}
// a wand with sparkles says "AI inside"; this button only finds the corners again
{const p=document.querySelector('#qfAuto .rw-c');if(p)p.innerHTML=svg('bounding-box')}
// my designs: rename and delete with the one icon set
{const l=$('savedList');if(l){const f=()=>{for(const b of l.querySelectorAll('.saved-del,.saved-edit'))if(!b.querySelector('svg'))b.innerHTML=svg(b.classList.contains('saved-del')?'x':'pencil-simple-line')};f();new MutationObserver(f).observe(l,{childList:true,subtree:true})}}
for(const [id,k] of [['stripPrev','r-caret-left'],['stripNext','r-caret-right'],['savedPrev','r-caret-left'],['savedNext','r-caret-right'],['dvPrev','r-caret-left'],['dvNext','r-caret-right']]){const b=$(id);if(b)b.innerHTML=svg(k)}

// ---------- 설정: icons from the one set, no notes that repeat the row ----------
{const st=$('settings');if(st){const tidy=()=>{const c=st.querySelector('.set-card');if(!c||c.dataset.v72)return;c.dataset.v72='1';
    const x=c.querySelector('.set-x');if(x)x.innerHTML=svg('x');
    for(const v of c.querySelectorAll('.set-val')){const keep=v.closest('#setLang');v.innerHTML=(keep||v.closest('#setPlan,#setCloud')?`<span></span>`:'')+svg('r-caret-right');if(keep)v.firstChild.textContent=keep.dataset.name||(keep.dataset.name=(()=>{let l='ko';try{l=localStorage.getItem('sai-lang')||'ko'}catch(e){}return (OB_LANGS.find(([k])=>k===l)||OB_LANGS[0])[1]})())}
    };
  new MutationObserver(()=>{tidy();{const x=st.querySelector('.set-x');if(x&&!x.querySelector('svg'))x.innerHTML=svg('x')}const v=st.querySelectorAll('.set-row:not([data-t]) .set-val');for(const e of v){e.closest('.set-row').dataset.t='1';if(!e.querySelector('svg')){e.innerHTML=svg('r-caret-right')}}
    for(const s of st.querySelectorAll('.set-sub:not([data-t])')){s.dataset.t='1';if(/45MB/.test(s.textContent))s.textContent='처음 한 번 45MB를 내려받아요'}}).observe(st,{childList:true,subtree:true})}}

{const t=$('testTools');if(t)new MutationObserver(()=>{const x=t.querySelector('.set-x');if(x&&!x.querySelector('svg'))x.innerHTML=svg('x')}).observe(t,{childList:true,subtree:true})}
$('deText')?.setAttribute('aria-label','일기 본문');
{const _l=showLegal;showLegal=function(){const r=_l.apply(this,arguments);const x=document.querySelector('#legalBox .legal-x');if(x&&!x.querySelector('svg'))x.innerHTML=svg('x');return r}}

// ---------- nothing the reader made disappears on one tap ----------
// (the checker's rule: no destructive action without a question or a way back)
const sure=(msg,ok,cancel)=>askDialog(msg,{ok,cancel,danger:true});
// leaving the writing page with words or a drawing that are not saved
const unsaved=()=>!!DE.e&&($('deText').value.trimEnd()!==(DE.e.text||'').trimEnd()||(DE.drawing||null)!==(DE.e.drawing||null));
$('deCancel').onclick=async()=>{if(unsaved()&&!await sure('저장하지 않은 글이 있습니다. 닫으면 삭제됩니다.','닫기','계속 쓰기'))return;$('diaryEdit').hidden=true};
$('deDrawDel').onclick=async()=>{if(!await sure('그림을 삭제할까요?','삭제','취소'))return;DE.drawing=null;deDrawShow()};
// the drawing pad: closing asks, and "wipe" can be undone
{const wipe0=()=>{DP.wiped=null},_d=drawPad;drawPad=function(o){wipe0();return _d(o)};
  $('dpWipe').onclick=()=>{if(!DP.strokes.length&&!DP.base)return;DP.wiped={s:DP.strokes,b:DP.base};DP.strokes=[];DP.base=null;dpPaint()};
  $('dpUndo').onclick=()=>{if(!DP.strokes.length&&DP.wiped){DP.strokes=DP.wiped.s;DP.base=DP.wiped.b;DP.wiped=null}else DP.strokes.pop();dpPaint()};
  $('dpCancel').onclick=async()=>{if((DP.strokes.length||DP.wiped)&&!await sure('저장하지 않은 그림이 있습니다. 닫으면 삭제됩니다.','닫기','계속 그리기'))return;dpFinish(false)}}
// the diary's cover: only a photo or a drawing is worth a question, a colour is not
{const pics=()=>['front','spine','back'].map(k=>DM.faces?.[k]?.img||null),_o=openMaker;openMaker=function(b){const r=_o(b);DM.was=pics();return r};
  $('dmClose').onclick=async()=>{const n=pics();if(n.some((x,i)=>x&&x!==DM.was?.[i])&&!await sure('저장하지 않은 표지가 있습니다. 닫으면 삭제됩니다.','닫기','계속 꾸미기'))return;$('diaryMaker').hidden=true};
  $('dmClear').onclick=async()=>{const f=DM.faces[DM.face];if(f.img&&!await sure('이 면의 사진이나 그림을 삭제할까요?','삭제','취소'))return;f.img=null;dmPreview()}}

})();
