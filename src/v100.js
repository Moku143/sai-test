
// ===== v148, v163 — 처음 설명의 책은 진짜 옛 책으로 =====
// 사용자: "근데 3D책 판권 다 지난 고전도서로 그냥 해주면 안되나? 처음에 설명에?" (12월 28일), and of the covers I had drawn for them: "책 이미지도 좀 고전 이미지
// 사용가능한걸로 전부 바꿔서 넣어줘 가짜책이 아니라" (12월 29일). The book that turns and opens is From the Earth to the Moon (Jules Verne; New York, 1874). Beside it, and in the
// little bookcase of 꾸미기, stand sixteen more bindings of 1873–1900, each at its own size (old_books.js, made by mk_old.py; scans of the University of Florida,
// in the public domain).
(()=>{
const {star:S,row:R}=window.RWOLD,WORDS=/*MOON*/{};
const words=()=>{let l='ko';try{l=localStorage.getItem('sai-lang')||'ko'}catch(e){}return WORDS[l]||WORDS[l.split('-')[0]]||WORDS.en};
t61Book=function(){const [title,line]=words();return {b:{title,line,color:S.c,ink:'#eadcae',width:S.mm[2],height:S.mm[1]},front:null}};
t61CoverPic=()=>Promise.resolve(S.front);
t61BookHTML=function(){const {b}=t61Book(),n=t61();
  return `<div class="t3d-book"><div class="t3d-f t3d-page"><small>${n.note[0]}</small><b data-own>${t61esc(b.title)}</b><span>${n.note[1]}</span><q data-own>${t61esc(b.line)}</q><i></i><i></i><i></i></div>
    <div class="t3d-f t3d-back"></div><div class="t3d-f t3d-spine"></div>
    <div class="t3d-f t3d-edge"></div><div class="t3d-f t3d-top"></div><div class="t3d-f t3d-bot"></div>
    <div class="t3d-front"><i class="out"></i><i class="in"></i></div></div>`};
// as broad as the book is
{const _s=t61Scene;t61Scene=function(){const r=_s.apply(this,arguments),h=+(/--H:(\d+)px/.exec(r.html)||[])[1];if(h)r.html=r.html.replace(/--W:\d+px/,`--W:${Math.round(h*S.mm[0]/S.mm[1])}px`);return r}};
// Beside the gap the books stand close, outwards on both sides as far as the screen goes. Where a book is carried over others (two gaps) those make room for it
// one after another, as on the real shelf ("실제 책들 자연스럽게 밀어내고 들어가야지"): the four between stand against the right, and go left as it passes.
const LEFT=[7,8,9,10,11,14,15],RIGHT=[0,1,2,5,4,3,6],OVER=[2,1,12,5];
t61Row=function(H,G){const gaps=G.map(([a,c])=>[a+2.2,c-2.2]),k=H/S.mm[1],far=Math.max(200,innerWidth/2+6)/(innerHeight<740?.36:1);let out='';
  const one=(i,x,c='')=>{out+=`<div class="t3d-sp pic${c}" data-i="${i}" style="left:${x.toFixed(1)}px;width:${(R[i][0]*k).toFixed(1)}px;height:${Math.round(R[i][1]*k)}px"></div>`};
  const run=(L,x,d)=>{for(let n=0;Math.abs(x)<far&&n<60;n++){const i=L[n%L.length],w=R[i][0]*k+.35;if(d<0)x-=w;one(i,x);if(d>0)x+=w}};
  if(gaps.length<2){run(LEFT,gaps[0][0],-1);run(RIGHT,gaps[0][1],1);return out}
  const a=gaps[0],b=gaps[gaps.length-1],w=OVER.reduce((s,i)=>s+R[i][0]*k,0),sp=(b[1]-a[1]-w)/(OVER.length+1);
  run(LEFT.filter(i=>!OVER.includes(i)),a[0],-1);run(RIGHT.filter(i=>!OVER.includes(i)),b[1],1);let x=a[1]+sp;OVER.forEach((i,n)=>{one(i,x,' over o'+(n+1));x+=R[i][0]*k+sp});return out};
t61Dress=function(root){for(const t of root.querySelectorAll('.t3d')){for(const k of ['front','back','spine'])t.style.setProperty('--'+k,`url("${S[k]}")`);t.classList.add('drawn');
    // where the words leave little room (a small phone, a language with long words) the whole shelf is smaller; it used to lose its board and the heads of the books
    const v=t.closest('.obp-vis');if(v&&/sc-(shelve|move)/.test(t.className)){const fit=()=>{const k=Math.max(.36,Math.min(1,v.clientHeight*.97/214));t.style.transformOrigin='50% 52%';t.style.transform=k<1?`scale(${k.toFixed(3)})`:''};fit();if(window.ResizeObserver){const ro=new ResizeObserver(()=>t.isConnected?fit():ro.disconnect());ro.observe(v)}}
    for(const e of t.querySelectorAll('.t3d-sp.pic'))e.style.setProperty('--p',`url("${R[+e.dataset.i][3]}")`);
    try{if(window.WOOD_TEX){t.style.setProperty('--oak',`url("${WOOD_TEX.oak}")`);t.style.setProperty('--panel',`url("${WOOD_TEX.back}")`)}}catch(e){}}};

// ---------- the little bookcase of 꾸미기 and its pictures ----------
// (They held blocks of the colours of the reader's first books.) Five or so to a bay, thick and thin, tall and short, no book twice in a row or a column.
const BAYS=[[7,8,5,1,2],[0,4,9,12],[3,14,13,6,11],[10,-1,15],[12,0,8,9,5],[1,3,2]],PAGE='#d9ceb4';let im=null;
RWOLD.ready=()=>im||(im=Promise.all([...R.map(r=>r[3]),S.spine].map(u=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u}))).then(L=>RWOLD.im=L));
if(typeof caseBoxes==='function'){const _c=caseBoxes;caseBoxes=function(){const out=_c.apply(this,arguments).filter(b=>b.cls!=='book'),{W,H,D,t}=CASE,rowH=(H-2*t)/3,bw=(W-3*t)/2,k=rowH*.83/230;
  BAYS.forEach((L,n)=>{const r=n>>1,c=n%2,floor=r<2?t+rowH*(r+1)-t/2:H-t;let x=t+c*(bw+t)+2;for(const i of L){const s=i<0,q=s?[S.mm[2],S.mm[1],S.c,S.spine]:R[i],w=q[0]*k,h=q[1]*k,j=s?R.length:i;
    out.push({x,y:floor-h,z:10,w,h,d:D-16,cls:'book',color:q[2],page:PAGE,src:q[3],im:RWOLD.im?RWOLD.im[j]:null});x+=w+.5}});
  return out}}
// In which order the faces of the picture are painted. They went by the depth of their middles, and the back panel, whose middle is nearer than the lower left bay,
// was painted over the books there. Now: back, inner sides and boards, left bays, the post, right bays, front edges, outer sides
RWOLD.order=(b,f)=>{const W=CASE.W,front=f.n[2]>0,right=f.n[0]>0,up=b.h>b.w;if(b.cls==='back')return 0;if(b.cls==='book')return b.x<W/2?2:4;if(up&&b.x>0&&b.x+b.w<W)return front||right?3:1;if(front)return 5;return up?(b.x===0?1:6):b.y===0&&f.n[1]<0?6:1};
})();
