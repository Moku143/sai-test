
// ===== v98 — 기록: 책등 대신 표지를 글 옆에 =====
// The reader: "기록에 책등이랑 글씨말고 표지 넣어줘봐 옆에". A book that came in by barcode has its YES24 number, so its
// cover is shown from YES24 as a live picture (asked for when the list opens, never saved on the phone); any other book
// and every diary shows the cover it already has (a sample book has none, so its colour and title are drawn). With a YES24 picture on screen the list names its source.
(()=>{
const seen=new Map(); // goods number → address of its cover, or null when YES24 has none (this session only)
const at=u=>window.__Y24?window.__Y24(u):u;
function size(u){return new Promise(r=>{const im=new Image();im.onload=()=>r([im.naturalWidth,im.naturalHeight]);im.onerror=()=>r(null);im.src=at(u)})}
// YES24 answers a missing picture with a "no image" card: 280 × 400 at L, 420 × 600 at XL
async function store(goods){if(seen.has(goods))return seen.get(goods);
  if(!/^\d+$/.test(goods)){const p=RWLIVE.pics(goods).then(q=>q&&q.front?q.front.src:null).catch(()=>null);seen.set(goods,p);return p}   // v146: a cover from abroad
  const base='https://image.yes24.com/goods/'+goods;
  const p=(async()=>{const s=await size(base+'/L');if(!s||s[0]<16)return null;
    if(s[0]===280&&s[1]===400){const x=await size(base+'/XL');if(!x||(x[0]===420&&x[1]===600))return null}return at(base+'/L')})();
  seen.set(goods,p);return p}
const own=b=>{const f=b.front;if(!f)return null;const s=String(f);return s.startsWith('<')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s):s};
function credit(){const list=document.getElementById('notesList');if(!list)return;const names=[...new Set([...list.querySelectorAll('.nt-cover.y24')].map(e=>e.dataset.src||'예스24'))];if(!names.length)return;
  let p=list.querySelector('.nt-credit');if(!p){p=document.createElement('p');p.className='nt-credit'}p.textContent='도서 정보 제공: '+names.join(', ');list.append(p)}
// v100: "22일 꽂음 이런거 말고 … 읽었으면 - 해서 읽은 날짜까지, 읽는중이면 ~", then "도형 들어가니까 너무 못생겼는데 … 그냥 책
// 표지만 보여주는것도 괜찮을수도": the list is covers only, no boxes and no marks. Under a cover, in plain figures, the days
// it was read: "12.1 – 12.9" read, "12.20 ~" being read, nothing for a book not read yet. A diary keeps "일기 2편".
function days(a,z){const m=s=>/^(\d{4})-(\d\d)-(\d\d)/.exec(String(s||'')),A=m(a),Z=m(z),now=new Date().getFullYear();
  const f=(x,y)=>(y?String(x[1]).slice(2)+'.':'')+(+x[2])+'.'+(+x[3]);
  if(A&&Z){if(a.slice(0,10)===z.slice(0,10))return f(Z,+Z[1]!==now);return f(A,+A[1]!==now)+' – '+f(Z,+Z[1]!==now&&Z[1]!==A[1])}
  const x=A||Z;return x?f(x,+x[1]!==now):''}
window.ntStatus=function(b,el){try{window.RWREAD&&window.RWREAD.rd(b)}catch(e){}
  const s=b.status==='done'||b.status==='reading'?b.status:'todo';
  const txt=s==='done'?days(b.started,b.finished):s==='reading'?(days(b.started,null)+' ~').trim():'';
  el.textContent=txt;el.classList.add('st');
  if(s!=='todo')queueMicrotask(()=>{const card=el.closest('.nt-card');if(card)card.setAttribute('aria-label',(b.title||'')+(s==='done'?', 다 읽음 ':', 읽는 중 ')+txt+', 책장에서 찾기')})};
window.ntCover=function(b){const el=document.createElement('span');el.className='nt-cover';
  const im=document.createElement('img');im.alt='';im.decoding='async';const o=own(b);if(o){const s=o===b.front&&window.RWSMALL&&RWSMALL.get(b);if(s)im.decoding='sync';/* (v156: it is small; put off, the cards stood empty for a moment at every return) */im.src=s||o;el.append(im)}else{el.classList.add('drawn');el.style.backgroundColor=b.color||'#6d3b2a';el.style.color=b.ink||'#f4ecdc';const t=document.createElement('b');t.setAttribute('aria-hidden','true');t.textContent=b.title||'';el.append(t)}
  const diary=!!(b.diary&&!b.diary.journal);
  if(b.goods&&!diary&&window.RWLIVE&&RWLIVE.from(b.goods)&&navigator.onLine!==false)store(String(b.goods)).then(u=>{if(!u)return;const t=new Image();t.onload=()=>{im.src=u;el.replaceChildren(im);el.classList.remove('drawn');el.style.backgroundColor='';el.classList.add('y24');el.dataset.src=RWLIVE.name(b.goods);credit()};t.src=u});
  return el}
})();
