
// ===== v98 — 기록: 책등 대신 표지를 글 옆에 =====
// The reader: "기록에 책등이랑 글씨말고 표지 넣어줘봐 옆에". A book that came in by barcode has its YES24 number, so its
// cover is shown from YES24 as a live picture (asked for when the list opens, never saved on the phone); any other book
// and every diary shows the cover it already has (a sample book has none, so its colour and title are drawn). With a YES24 picture on screen the list names its source.
(()=>{
const seen=new Map(); // goods number → address of its cover, or null when YES24 has none (this session only)
const at=u=>window.__Y24?window.__Y24(u):u;
function size(u){return new Promise(r=>{const im=new Image();im.onload=()=>r([im.naturalWidth,im.naturalHeight]);im.onerror=()=>r(null);im.src=at(u)})}
// YES24 answers a missing picture with a "no image" card: 280 × 400 at L, 420 × 600 at XL
async function store(goods){if(seen.has(goods))return seen.get(goods);const base='https://image.yes24.com/goods/'+goods;
  const p=(async()=>{const s=await size(base+'/L');if(!s||s[0]<16)return null;
    if(s[0]===280&&s[1]===400){const x=await size(base+'/XL');if(!x||(x[0]===420&&x[1]===600))return null}return at(base+'/L')})();
  seen.set(goods,p);return p}
const own=b=>{const f=b.front;if(!f)return null;const s=String(f);return s.startsWith('<')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s):s};
function credit(){const list=document.getElementById('notesList');if(!list||list.querySelector('.nt-credit')||!list.querySelector('.nt-cover.y24'))return;
  const p=document.createElement('p');p.className='nt-credit';p.textContent='도서 정보 제공: 예스24';list.append(p)}
window.ntCover=function(b){const el=document.createElement('span');el.className='nt-cover';el.style.backgroundColor=b.color||'#6d3b2a';
  const im=document.createElement('img');im.alt='';im.decoding='async';const o=own(b);if(o){im.src=o;el.append(im)}else{el.classList.add('drawn');el.style.color=b.ink||'#f4ecdc';const t=document.createElement('b');t.setAttribute('aria-hidden','true');t.textContent=b.title||'';el.append(t)}
  const diary=!!(b.diary&&!b.diary.journal);
  if(b.goods&&!diary&&/^\d+$/.test(String(b.goods))&&navigator.onLine!==false)store(String(b.goods)).then(u=>{if(!u)return;const t=new Image();t.onload=()=>{im.src=u;el.replaceChildren(im);el.classList.remove('drawn');el.classList.add('y24');credit()};t.src=u});
  return el}
})();
