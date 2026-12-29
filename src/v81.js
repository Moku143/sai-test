
// ===== v112 → v166 — a page of a diary: pictures, and words that make room for them =====
// 사용자(12월 29일 16:03, 캡처 두 장): "사진을 넣으면 글씨가 가리면 안되지 알아서 문단 맞춰서 넘어가던지 해야지 그리고 그림도 위치를 조정할 수 있음 좋을듯 사진처럼" /
// (16:17) "2장 3장 분량의 글을 쓰게 된다면? 그리고 글씨랑 뒤에 밑줄이 전부 호환되게 움직여야할듯".
// An entry may carry `stickers:[{id,src,pg,x,y,w,r,a,f,d,o}]`: a photo (a small JPEG) or, with d:1, a drawing (a PNG cut to its ink); the page of the entry it is
// on, its centre and width in page units (a page is DY.PW × DY.PH), its tilt in degrees, its height/width, and a photo's edge (0 none, 1 white, 2 round,
// 3 polaroid). o: where on the drawing sheet the ink was, so that it can be drawn on. An entry of before with a `drawing` shows it where it always stood.
// The words of a page run in whole lines; a line that a picture stands on is cut short beside it, or left out where too little is left. What no longer fits goes on
// to the next page. The engine of the page breaks the lines itself (every language has its own rules): the taken places are given to it as empty boxes that float at
// the left and at the right, a row of them for every line. The writing page is made of the same pages, one under the other, with the same boxes: what is seen there
// is what will stand in the book. (A <textarea> cannot run round anything, so what is written in is an ordinary block now; it still answers to `.value`.)
(()=>{
if(typeof pageHTML!=='function'||typeof openEditor!=='function'||typeof layoutEntry!=='function')return;
const MAX=8,PX=900,WMIN=30,WMAX=300,FR=[1,3,2,0],FNAME={0:'테두리 없음',1:'흰 테두리',2:'동그라미',3:'폴라로이드'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),$i=i=>document.getElementById(i),n1=v=>Math.round(v*10)/10;
const okSrc=s=>typeof s==='string'&&s.length<9e5&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s); // nothing but base64 may follow: the picture is written into a style
// what comes in a file from someone else is checked field by field; `undefined` means the file said nothing about stickers
function clean(list){if(!Array.isArray(list))return undefined;
  return list.slice(0,MAX*2).filter(s=>s&&okSrc(s.src)).map(s=>{const t={id:(typeof s.id==='string'&&/^[a-z0-9]{1,24}$/i.test(s.id))?s.id:dyUid(),src:s.src,pg:clamp(Math.round(+s.pg)||1,1,40),
    x:clamp(+s.x||0,0,DY.PW),y:clamp(+s.y||0,0,DY.PH),w:clamp(+s.w||100,s.d?12:WMIN,WMAX),r:clamp(+s.r||0,-180,180),a:clamp(+s.a||1,s.d?.02:.2,s.d?30:5),f:s.d?0:[0,1,2,3].includes(+s.f)?+s.f:1};
    if(s.d){t.d=1;if(Array.isArray(s.o)&&s.o.length===2&&s.o.every(v=>isFinite(v)))t.o=[clamp(+s.o[0],0,4000),clamp(+s.o[1],0,4000)]}return t})}
const hOf=s=>s.d?s.w*s.a:s.f===2?s.w:s.f===3?s.w*s.a+s.w*.15:s.w*s.a;
const css=(s,k,y)=>`left:${(s.x*k).toFixed(1)}px;top:${(y*k).toFixed(1)}px;width:${(s.w*k).toFixed(1)}px;height:${(hOf(s)*k).toFixed(1)}px;--w:${(s.w*k).toFixed(1)}px;transform:translate(-50%,-50%) rotate(${(+s.r).toFixed(1)}deg);background-image:url(${s.src})`;
const cls=s=>`dy-stk dy-stk-f${s.f|0}${s.d?' dy-stk-d':''}`;
// the drawing of an entry from before stood across the head of its page
const PADX=()=>DY.PW-DY.PAD*2,Y1=()=>DY.PAD+DY.HEAD,YN=()=>DY.PAD+18,FOOT=()=>DY.PH-DY.PAD;
const oldDraw=e=>{const h=Math.round(DY.PH*DY.DRAW);return {id:'old'+String(e.id||'').replace(/[^a-z0-9]/gi,'').slice(-18),src:e.drawing,pg:1,x:DY.PW/2,y:Y1()+10+h/2,w:PADX(),r:0,a:h/PADX(),f:0,d:1,o:[0,0]}};
const picsOf=e=>[...(e&&typeof e.drawing==='string'&&e.drawing.startsWith('data:image/')?[oldDraw(e)]:[]),...(Array.isArray(e&&e.stickers)?e.stickers.filter(s=>okSrc(s.src)):[])];

// ---------- which part of a line a picture leaves free ----------
const GX=7,GY=3.5;
// the outline of a picture as it lies on the page (a round one as a polygon of twenty sides)
function shape(s){const w=s.w/2,h=hOf(s)/2,t=(s.r||0)*Math.PI/180,c=Math.cos(t),n=Math.sin(t),P=[];
  if(s.f===2&&!s.d)for(let i=0;i<20;i++){const q=i*Math.PI/10;P.push([w*Math.cos(q),h*Math.sin(q)])}else P.push([-w,-h],[w,-h],[w,h],[-w,h]);
  return P.map(([x,y])=>[s.x+x*c-y*n,s.y+x*n+y*c])}
// from where to where it goes between two heights
function span(P,a,b){let lo=1e9,hi=-1e9;const put=x=>{if(x<lo)lo=x;if(x>hi)hi=x};
  for(let i=0;i<P.length;i++){const [x0,y0]=P[i],[x1,y1]=P[(i+1)%P.length];if(y0>=a&&y0<=b)put(x0);for(const y of [a,b])if((y0-y)*(y1-y)<0)put(x0+(x1-x0)*(y-y0)/(y1-y0))}
  return hi<lo?null:[lo,hi]}
// for each line of a page: how much is taken at its left and at its right (all of it at the left: the line is left out)
function rowsOf(pics,y0,n,lh,f){const W=PADX(),out=[],P=pics.map(shape);if(!P.length)return out;const min=Math.min(W*.6,Math.max(84,f*5.2));let side=0;
  for(let i=0;i<n;i++){const a=y0+i*lh+lh*.14-GY,b=y0+(i+1)*lh-lh*.1+GY;let free=[[DY.PAD,DY.PAD+W]],hit=false;
    for(const p of P){const s=span(p,a,b);if(!s)continue;const x0=s[0]-GX,x1=s[1]+GX;if(x1<=DY.PAD||x0>=DY.PAD+W)continue;hit=true;free=free.flatMap(([u,v])=>[[u,Math.min(v,x0)],[Math.max(u,x1),v]].filter(g=>g[1]-g[0]>2))}
    if(!hit){side=0;out.push([0,0]);continue}
    // the wider side; a side once taken is kept while there is nearly as much room on it, so that a paragraph does not jump from one to the other
    let best=null,bw=0;for(const g of free){const d=(g[0]<=DY.PAD+1?1:0)-(g[1]>=DY.PAD+W-1?1:0),w=(g[1]-g[0])*(side&&d===side?1.35:1);if(w>bw){bw=w;best=g;best.d=d}}
    if(!best||best[1]-best[0]<min){out.push([W,0]);continue}side=best.d;out.push([Math.max(0,best[0]-DY.PAD),Math.max(0,DY.PAD+W-best[1])])}
  while(out.length&&!out[out.length-1][0]&&!out[out.length-1][1])out.pop();return out}
// the same as empty boxes. (Each is a little lower than its lines and a thin one without width lies between two: a line whose place is a hair off is held by its own.)
const px=v=>+v.toFixed(2)+'px',box=(s,c,w,h)=>`<i style="float:${s};clear:${c};width:${px(w)};height:${px(h)}"></i>`;
function boxes(R,lh,k=1){if(!R.length)return '';let h=box('left','both',0,1);
  for(let i=0;i<R.length;){let j=i+1;while(j<R.length&&R[j][0]===R[i][0]&&R[j][1]===R[i][1])j++;const H=(j-i)*lh-2;h+=box('right','both',R[i][1]*k,H)+box('left','left',R[i][0]*k,H)+box('left','both',0,2);i=j}return h}

// ---------- laying an entry out ----------
// What is written under an entry (src/v116.js) comes after its words, in the same lines: `also(e)` gives it as [{id,name,text,pics}].
const meter=document.createElement('div');meter.className='dy-measure dy-flow';meter.innerHTML='<div class="fl"></div><div class="bd"></div>';document.body.append(meter);const mFl=meter.firstChild,mBd=meter.lastChild;
const hooks={also:null,by:null,foot:null,dh:null},alsoOf=e=>{try{return hooks.also&&e?hooks.also(e)||[]:[]}catch(x){console.warn('also',x);return []}};
const lhPx=(f,k=1)=>Math.round(f*lhOf(LS)*k);
const block=(b,text,first)=>b.re?`<div class="dy-re" data-re="${dyEsc(b.id)}">${first?`<div class="dy-rn"><b class="pc" style="${b.skin||''}">${dyEsc(b.name||'')}</b></div>`:''}<div class="tx" dir="auto" lang="${dyLangOf(text)}">${dyEsc(text)}</div></div>`:`<div class="tx" dir="auto" lang="${dyLangOf(text)}">${dyEsc(text)}</div>`;
const lines=(f,lh)=>({n0:Math.max(1,Math.floor((FOOT()-Y1()+.6)/lh)),nN:Math.max(1,Math.floor((FOOT()-YN()+.6)/lh))});
function lay(B,pics,f){                                 // all of it at one size, as one long column of lines; the taken places of every page lie in it one after another
  const lh=lhPx(f),{n0,nN}=lines(f,lh),last=pics.reduce((m,s)=>Math.max(m,s.pg||1),1),rows=[];let R=[];
  for(let p=1;p<=last;p++){const n=p===1?n0:nN,r=rowsOf(pics.filter(s=>(s.pg||1)===p),p===1?Y1():YN(),n,lh,f);rows[p-1]=r;R=R.concat(r,p<last?Array(n-r.length).fill([0,0]):[])}
  while(R.length&&!R[R.length-1][0]&&!R[R.length-1][1])R.pop();
  meter.style.cssText=`width:${PADX()}px;font-family:${FONTS[fontKey(LS)].fam};font-size:${f}px;line-height:${lh}px`;mFl.innerHTML=boxes(R,lh);
  const N=[...mBd.querySelectorAll('.tx')].map(t=>t.firstChild&&t.firstChild.nodeType===3?t.firstChild:null),rg=document.createRange(),t0=meter.getBoundingClientRect().top;
  const rowAt=(n,i)=>{for(let j=i;j<Math.min(n.length,i+40);j++){rg.setStart(n,j);rg.setEnd(n,j+1);const q=rg.getClientRects(),c=q[q.length-1];if(c&&c.height)return Math.floor(((c.top+c.bottom)/2-t0)/lh)}
    for(let j=Math.min(i,n.length-1);j>=0;j--){rg.setStart(n,j);rg.setEnd(n,j+1);const c=rg.getClientRects()[0];if(c&&c.height)return Math.floor(((c.top+c.bottom)/2-t0)/lh)}return 0};
  const end=(()=>{for(let i=N.length-1;i>=0;i--){const n=N[i];if(n)return rowAt(n,n.length-1)}return -1})();
  return {f,lh,n0,nN,rows,N,rowAt,end,last}}
const fillMeter=B=>{mBd.innerHTML=B.map(b=>block(b,b.text,true)).join('')};
function sizes(){const F=FONTS[fontKey(LS)];return F.steps?[...F.steps].sort((a,b)=>b-a):Array.from({length:Math.round((F.max-F.min)*2)+1},(_,i)=>F.max-i/2)}
function flow(B,pics,only){                             // → pages: [{font,lh,rows,segs:[{b,text,first}]}]
  fillMeter(B);const S=sizes();let L=null;
  // the largest size at which it all stands on the first page; else the smallest, on as many as it takes. (A picture on a later page: then the words may as well go
  // there, and the size is what the first page asks for.) The two ends are tried first: most entries are short, and a long one is not measured at every size.
  let at=-1;const last1=!pics.some(s=>(s.pg||1)>1),fits=i=>{if(at!==i){L=lay(B,pics,S[i]);at=i}return L.end<L.n0&&(!last1||L.last<2)};
  if(only)L=lay(B,pics,only);else if(!fits(0)&&fits(S.length-1)){let lo=1,hi=S.length-1;while(lo<hi){const m=(lo+hi)>>1;if(fits(m))hi=m;else lo=m+1}while(!fits(lo)&&lo<S.length-1)lo++}
  const {f,lh,n0,nN,rows,N,rowAt,end,last}=L,pageOf=r=>r<n0?0:1+Math.floor((r-n0)/nN),count=Math.min(60,Math.max(last,end<0?1:pageOf(end)+1)),P=Array.from({length:count},(_,i)=>({font:f,lh,rows:rows[i]||[],segs:[]}));
  B.forEach((b,bi)=>{const n=N[bi];if(!n){if(b.re){const p=P[P.length-1];p.segs.push({b,text:'',first:true})}return}
    let from=0,p=pageOf(rowAt(n,0));const stop=pageOf(rowAt(n,n.length-1));
    // (the name over an answer is a line of its own: if that line is the last of a page, name and words go on together)
    for(let first=true;p<=stop&&p<count;p++){let to=n.length;if(p<stop){const lim=n0+p*nN;let lo=from,hi=n.length;while(lo<hi){const m=(lo+hi)>>1;if(rowAt(n,m)>=lim)hi=m;else lo=m+1}to=lo}
      if(to>from||p===stop){P[p].segs.push({b,text:b.text.slice(from,to),first});first=false}from=to}});
  return P}
const cache=new WeakMap(),sigOf=(e,B,pics)=>[fontKey(LS),B.map(b=>b.id+'\u0002'+(b.name||'')+'\u0002'+(b.skin||'')+'\u0002'+b.text).join('\u0001'),pics.map(s=>[s.id,s.pg||1,n1(s.x),n1(s.y),n1(s.w),n1(s.r),s.a,s.f|0,s.d|0].join()).join(';')].join('\u0003');
const blocksOf=e=>{const A=alsoOf(e);return {B:[{id:e.id,text:(e.text||'').replace(/\s+$/,'')},...A.map(a=>({re:true,id:a.id,name:a.name,skin:a.skin,text:(a.text||'').replace(/\s+$/,'')}))],pics:[...picsOf(e),...A.flatMap(a=>a.pics||[])]}};
layoutEntryRaw=function(e){const {B,pics}=blocksOf(e),P=flow(B,pics);return P.map((p,i)=>({e,first:i===0,cont:i>0,font:p.font,lh:p.lh,rows:p.rows,segs:p.segs,text:p.segs.filter(s=>!s.b.re).map(s=>s.text).join(''),drawH:0,...(P.length>1?{part:i+1,parts:P.length}:{})}))};
layoutEntry=function(e){const {B,pics}=blocksOf(e),key=sigOf(e,B,pics),c=cache.get(e);if(c&&c.key===key)return c.pages;const pages=layoutEntryRaw(e);cache.set(e,{key,pages});return pages};

// ---------- on the page ----------
// The line a word stands on lies a quarter of its size under its foot (`줄` in the Aa menu, src/v115.js).
const ink=document.createElement('canvas').getContext('2d'),feet=new Map();
function foot(f){const F=fontKey(LS),k=F+f;if(feet.has(k))return feet.get(k);ink.font=`${f}px ${FONTS[F].fam}`;const m=ink.measureText('가'),a=m.fontBoundingBoxAscent||f*.9,d=m.fontBoundingBoxDescent||f*.3,v=Math.round((lhPx(f)/2+(a-d)/2+f*.26)*2)/2;feet.set(k,v);return v}
const flowHTML=p=>`<div class="fl" aria-hidden="true">${boxes(p.rows,p.lh)}</div>`+p.segs.map(s=>s.b.re?block(s.b,s.text,s.first):`<div class="tx" dir="auto" lang="${dyLangOf(s.text)}">${dyEsc(s.text)}</div>`).join('');
{const o=pageHTML;pageHTML=function(p,blank){const e=p&&p.e;if(!e||!p.segs)return o.apply(this,arguments);const part=p.part||1,mine=typeof ME!=='undefined'&&(!e.by||e.by===ME);
  return `<div class="dy-pg${dyPgClass()}" data-entry="${dyEsc(e.id)}" style="--f:${p.font}px;--lh:${p.lh}px;--rl:${foot(p.font)}px">`+
    (p.first?`<div class="dy-date"${hooks.dh?hooks.dh(e):''}><span>${dyDate(e.at)}</span>${hooks.by?hooks.by(e):e.byName&&!mine?`<span class="dy-by">${dyEsc(e.byName)}</span>`:''}</div>`:`<div class="dy-cont">${dyDate(e.at)} · 이어서</div>`)+
    `<div class="dy-text${blank?' wait':''}">${flowHTML(p)}</div>${p.parts>1?`<span class="dy-part">${p.part}/${p.parts}</span>`:''}${hooks.foot?hooks.foot(p):''}`+
    blocksOf(e).pics.filter(s=>(s.pg||1)===part).map(s=>`<i class="${cls(s)}${blank&&s.d?' wait':''}" style="${css(s,1,s.y)}"></i>`).join('')+'</div>'}}

// ---------- the writing page: the pages of the book under one another ----------
const GAP=14,page=$i('dePage'),old=$i('deText'),ta=document.createElement('div'),fl=document.createElement('div'),wrap=document.createElement('div'),sheets=document.createElement('div'),layer=document.createElement('div'),above=document.createElement('div');
sheets.className='de-sheets';sheets.setAttribute('aria-hidden','true');wrap.className='de-flow';fl.className='fl';above.className='de-above';above.dataset.own='1';layer.className='de-stk';layer.id='deStk';
for(const [k,v] of Object.entries({id:'deText',class:'tx',contenteditable:'plaintext-only',role:'textbox','aria-multiline':'true','aria-label':old.getAttribute('aria-label')||'일기 본문',dir:'auto',spellcheck:'false',autocapitalize:'sentences','data-own':'1'}))ta.setAttribute(k,v);
if(ta.contentEditable!=='plaintext-only')ta.setAttribute('contenteditable','true');   // (a browser without it)
old.replaceWith(wrap);wrap.append(fl,above,ta);page.prepend(sheets);page.append(layer);$i('deDrawing').hidden=true;
const readText=()=>{let s='';const go=n=>{for(const c of n.childNodes){if(c.nodeType===3)s+=c.data;else if(c.nodeName==='BR')s+='\n';else{if(/^(DIV|P|LI)$/.test(c.nodeName)&&s&&!s.endsWith('\n'))s+='\n';go(c)}}};go(ta);return s.replace(/\u00a0/g,' ').replace(/\r\n?/g,'\n').replace(/[\u200b\ufeff]/g,'')};
Object.defineProperty(ta,'value',{configurable:true,get:readText,set(v){v=String(v??'');ta.textContent=v+(v.endsWith('\n')?'\n':'')}});
Object.defineProperty(ta,'placeholder',{configurable:true,get:()=>ta.dataset.ph||'',set(v){v=typeof RWLANG!=='undefined'&&RWLANG!=='ko'&&window.RWSAY?RWSAY(v):v;ta.dataset.ph=v;ta.setAttribute('aria-placeholder',v)}});ta.placeholder=old.placeholder||'오늘의 일기';
const empty=()=>ta.classList.toggle('empty',!readText().replace(/\n$/,''));
// (a paste brings words only, also where the phone would bring their looks along)
ta.addEventListener('paste',e=>{const t=e.clipboardData&&e.clipboardData.getData('text/plain');if(t==null)return;e.preventDefault();document.execCommand('insertText',false,t.replace(/\r\n?/g,'\n'))});
ta.addEventListener('drop',e=>e.preventDefault());
ta.addEventListener('input',e=>{if(e.isComposing!==true||!ta.lang)ta.lang=dyLangOf(readText());empty();deFit();see();if(e.data!==' ')typeClick()});

const ED={list:[],sel:null,ptr:new Map(),g:null,f:0,P:1,re:null,was:''};
const K=()=>page.clientWidth/DY.PW||1,TOP=p=>(p-1)*(DY.PH+GAP),yE=s=>TOP(s.pg)+s.y;
const el=s=>layer.querySelector(`[data-id="${s.id}"]`);
function place(s){const n=el(s);if(!n)return;n.className=cls(s)+(ED.sel===s?' sel':'');n.style.cssText=css(s,K(),yE(s))+`;z-index:${3+ED.list.indexOf(s)}`}
// what the entry is while it is being written: its own words and pictures, and, in an answer, the page it is written under
const now=()=>{const text=readText().replace(/\s+$/,''),own=ED.list;if(!ED.re)return {B:[{id:'x',text}],pics:own};
  const {B,pics}=blocksOf(ED.re.under),mine=ED.re.id,k=B.findIndex(b=>b.re&&b.id===mine),b={re:true,id:mine,name:ED.re.name,skin:ED.re.skin,text};if(k<0)B.push(b);else B[k]=b;return {B,pics:[...pics.filter(s=>!ED.re.own.has(s.id)),...own]}};
function fit(size){useStyle(styleOf(DV.b));const {B,pics}=now(),P=flow(B,pics,size),f=P[0].font,k=K(),lh=lhPx(f,k),W=PADX(),{n0,nN}=lines(f,P[0].lh);ED.f=f;let n=P.length;
  page.style.setProperty('--k',k);page.style.setProperty('--f',px(f*k));page.style.setProperty('--lh',lh+'px');page.style.setProperty('--rl',px(foot(f)*k));
  // the words above an answer are only shown; what is written comes after them
  const me=B.findIndex(b=>b.id==='x'||ED.re&&b.id===ED.re.id);above.innerHTML=ED.re?B.slice(0,me).map(b=>block(b,b.text,true)).join('')+`<div class="dy-rn"><b class="pc" style="${ED.re.skin||''}">${dyEsc(ED.re.name)}</b></div>`:'';wrap.classList.toggle('re',!!ED.re);
  const draw=()=>{let h='';for(let p=1;p<=n;p++){const m=p===1?n0:nN,y=p===1?Y1():YN(),R=rowsOf(pics.filter(s=>(s.pg||1)===p),y,m,lh/k,f);h+=boxes([...R,...Array(Math.max(0,m-R.length)).fill([0,0])],lh,k);
      // from the last line of one page to the first of the next nothing can be written
      if(p<n)h+=box('left','both',W*k,Math.max(0,((TOP(p+1)+YN())-(TOP(p)+y))*k-m*lh-1))}
    fl.innerHTML=h;page.style.height=px((TOP(n)+DY.PH)*k);
    if(sheets.childElementCount!==n||sheets.dataset.k!==String(k)){sheets.dataset.k=k;sheets.innerHTML=Array.from({length:n},(_,i)=>`<i style="top:${px(TOP(i+1)*k)};height:${px(DY.PH*k)}">${i?`<span class="dy-cont"></span>`:''}<b class="dy-part"></b></i>`).join('')}
    [...sheets.children].forEach((x,i)=>{x.lastChild.textContent=n>1?`${i+1}/${n}`:'';if(i)x.firstChild.textContent=$i('deDateText').textContent+' · 이어서'})};
  draw();
  // (at this larger size a line may break a word earlier than in the book: then there is one more sheet)
  {const r=document.createRange();r.selectNodeContents(ta);const q=r.getClientRects(),z=q[q.length-1];if(z&&n<60&&z.top-page.getBoundingClientRect().top>(TOP(n)+FOOT()+2)*k){n++;draw()}}
  ED.P=n;ED.list.forEach(place);return P}
deFit=function(){empty();const P=fit(),b=DV.b,info=$i('deInfo'),dated=!!b.diary.term,left=dated?9999:DY.MAXP-usedPages(b,DE.e);DE.over=P.length>left;
  // (a diary with days is not counted in pages: how many there still are says nothing there)
  info.textContent=DE.over?`최대 ${DY.MAXP}쪽, ${P.length-left}쪽 초과`:dated?'':P.length>1?`${P.length}쪽에 이어짐, ${left-P.length}쪽 남음`:left<=20?`${left-1}쪽 남음`:'';info.classList.toggle('over',DE.over)};
deDrawShow=function(){deFit()};
// (the date stands over the page as it does in the book)
deDateShow=function(){const v=$i('deDate').value,T=DV.b&&DV.b.diary.term&&!DV.b.diary.journal;$i('deDateText').textContent=T&&window.RWDATED?RWDATED.long(v):dyDate(new Date(v+'T12:00:00').toISOString());page.classList.toggle('dated',!!T);for(const x of sheets.querySelectorAll('.dy-cont'))x.textContent=$i('deDateText').textContent+' · 이어서'};

document.querySelector('#diaryEdit .de-foot').insertAdjacentHTML('beforebegin',`<div class="de-tools" id="deTools">
  <div class="de-trow" id="deStkBar" hidden><label class="de-sl"><span>크기</span><input type="range" id="deStkW" min="${WMIN}" max="${WMAX}" step="1" aria-label="사진 크기"></label><label class="de-sl"><span>기울기</span><input type="range" id="deStkR" min="-90" max="90" step="1" aria-label="사진 기울기"></label></div>
  <div class="de-trow"><button class="de-tool go" id="deStkAdd">사진 붙이기</button><button class="de-tool go" id="deDrawAdd">그림 넣기</button><input type="file" id="deStkFile" accept="image/*" hidden><button class="de-tool" id="deStkF" hidden></button><button class="de-tool" id="deStkE" hidden>그림 고치기</button><span class="sp"></span><button class="de-tool del" id="deStkDel" hidden>떼기</button></div></div>`);
function tools(){const s=ED.sel;for(const i of ['deStkBar','deStkDel'])$i(i).hidden=!s;$i('deStkF').hidden=!s||!!s.d;$i('deStkE').hidden=!s||!s.d;$i('deStkAdd').hidden=$i('deDrawAdd').hidden=!!s;if(!s)return;
  $i('deStkW').min=s.d?12:WMIN;$i('deStkW').value=Math.round(s.w);$i('deStkR').value=clamp(Math.round(s.r),-90,90);if(!s.d)$i('deStkF').textContent=FNAME[s.f]}
function paint(){layer.innerHTML=ED.list.map(s=>`<i data-id="${s.id}" role="img" aria-label="${s.d?'내 그림':'붙인 사진'}"></i>`).join('');ED.list.forEach(place);tools()}
function select(s){if(ED.sel===s)return;ED.sel=s;if(s){ED.list.splice(ED.list.indexOf(s),1);ED.list.push(s)}ED.list.forEach(place);tools()}

// ---------- the keyboard ----------
// (seen on the virtual iPhone, 29 Dec: the phone pushed the whole page up to the line that was being written. 저장 went off the top of the screen, and what was typed at the end
//  of a long entry stood behind the keys.) The writing page ends where the keyboard begins (src/v107.css), and its paper moves by itself until the caret is to be seen.
const room=document.querySelector('#diaryEdit .de-scroll');{const f=HTMLElement.prototype.focus;ta.focus=o=>f.call(ta,{...o,preventScroll:true})}
function caret(){const s=getSelection(),n=s&&s.focusNode;if(!n||!(n===ta||ta.contains(n)))return null;const r=document.createRange();r.setStart(n,s.focusOffset);r.collapse(true);let q=[...r.getClientRects()].pop();if(q&&q.height)return {top:q.top,bottom:q.bottom};
  // (on a new line with nothing on it yet: one line below the words before it)
  const a=document.createRange();a.selectNodeContents(ta);a.setEnd(n,s.focusOffset);const t=a.toString(),L=a.getClientRects(),lh=parseFloat(getComputedStyle(ta).lineHeight)||24,z=L[L.length-1]||(b=>({top:b.top,bottom:b.top+lh}))(ta.getBoundingClientRect()),d=t.endsWith('\n')?lh:0;return {top:z.top+d,bottom:z.bottom+d}}
function see(){if(document.activeElement!==ta||ED.ptr.size)return;const q=caret();if(!q)return;const b=room.getBoundingClientRect(),d=q.bottom+16>b.bottom?q.bottom+16-b.bottom:q.top-10<b.top?q.top-10-b.top:0;if(Math.abs(d)>.5)room.scrollTop+=d}
if(window.ResizeObserver)new ResizeObserver(see).observe(room);
// A tap on the paper puts the caret there from here: left to itself, the phone first pushes the page about to show the field.
let tp=null;const write=(x,y)=>{let r=null;try{r=document.caretRangeFromPoint&&document.caretRangeFromPoint(x,y)}catch(e){}ta.focus();if(!r||!ta.contains(r.startContainer)){r=document.createRange();r.selectNodeContents(ta);r.collapse(!ED.re&&y<ta.getBoundingClientRect().top)}const s=getSelection();s.removeAllRanges();s.addRange(r);see()};
page.addEventListener('touchstart',e=>{const t=e.touches[0];tp=e.touches.length===1&&document.activeElement!==ta&&!e.target.closest('.dy-stk,.de-date')?{x:t.clientX,y:t.clientY,t:performance.now()}:null},{passive:true});
page.addEventListener('touchmove',e=>{const t=e.touches[0];if(tp&&Math.hypot(t.clientX-tp.x,t.clientY-tp.y)>10)tp=null},{passive:true});
page.addEventListener('touchend',e=>{const t=tp;tp=null;if(!t||!e.cancelable||performance.now()-t.t>480)return;e.preventDefault();write(t.x,t.y)},{passive:false});

const state=()=>JSON.stringify([readText().trimEnd(),ED.list.map(s=>[s.id,s.pg,n1(s.x),n1(s.y),n1(s.w),n1(s.r),s.f,s.src.length]).sort()]);
const _open=openEditor;
openEditor=function(e,re){ED.re=null;const r=_open.apply(this,arguments);if($i('diaryEdit').hidden)return r;
  // (an old drawing is a picture like the others from here on)
  ED.list=(clean(picsOf(DE.e))||[]).map(s=>({...s}));DE.drawing=null;ED.sel=null;ED.ptr.clear();ED.g=null;ED.re=re?{...re,id:DE.e.id}:null;ta.lang=dyLangOf(readText());document.querySelector('#diaryEdit .de-scroll').scrollTop=0;
  $i('deTools').hidden=false;const id=DE.e.id,go=()=>{if(DE.e.id!==id||$i('diaryEdit').hidden)return;deFit();paint();if(ED.re){const r=ta.getBoundingClientRect(),b=room.getBoundingClientRect();if(r.bottom>b.bottom-60)room.scrollTop+=r.bottom-b.bottom+120}see()};go();requestAnimationFrame(()=>requestAnimationFrame(go));ED.was=state();return r};
$i('deCancel').onclick=async()=>{if(state()!==ED.was&&!await askDialog('저장하지 않은 글이 있습니다. 닫으면 삭제됩니다.',{ok:'닫기',cancel:'계속 쓰기',danger:true}))return;$i('diaryEdit').hidden=true};

// ---------- a new picture ----------
// It is put where nothing has to move: under the words, if there is room; else at the side of what is on the screen.
function spot(w,h){const sc=document.querySelector('#diaryEdit .de-scroll').getBoundingClientRect(),pr=page.getBoundingClientRect(),k=K(),r=document.createRange();r.selectNodeContents(ta);const q=r.getClientRects(),z=q[q.length-1],end=z?(z.bottom-pr.top)/k:TOP(1)+Y1();
  let pg=clamp(Math.floor((end+GAP/2)/(DY.PH+GAP))+1,1,ED.P),low=end-TOP(pg);for(const s of ED.list)if(s.pg===pg)low=Math.max(low,s.y+hOf(s)/2);
  if(low+10+h<=FOOT()+8&&TOP(pg)+low<(sc.bottom-pr.top)/k-30)return {pg,x:DY.PW/2,y:low+10+h/2};
  const mid=((Math.max(sc.top,pr.top)+Math.min(sc.bottom,pr.bottom))/2-pr.top)/k;pg=clamp(Math.floor(mid/(DY.PH+GAP))+1,1,ED.P);return {pg,x:DY.PW-DY.PAD-w/2+4,y:clamp(mid-TOP(pg),Y1()+h/2+4,Math.max(Y1()+h/2+4,FOOT()-h/2))}}
async function shrink(file){const url=URL.createObjectURL(file);try{const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;if(!W||!H)throw new Error('empty');
    const k=Math.min(1,PX/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);
    let q=.82,src=c.toDataURL('image/jpeg',q);while(src.length>4.2e5&&q>.5){q-=.1;src=c.toDataURL('image/jpeg',q)}const a=c.height/c.width;c.width=c.height=0;return {src,a}}
  finally{URL.revokeObjectURL(url)}}
const photos=()=>ED.list.filter(s=>!s.d).length,draws=()=>ED.list.filter(s=>s.d).length;
async function add(file){if(photos()>=MAX){showToast(`사진은 최대 ${MAX}장입니다`,2200);return}
  let pic;try{pic=await shrink(file)}catch(e){showToast('사진을 열지 못했습니다',2000);return}
  const a=clamp(pic.a,.2,5),w=a>1.6?104:128,s={id:dyUid(),src:pic.src,a,f:1,w,r:photos()%2?3:-3,pg:1,x:0,y:0};Object.assign(s,spot(w,hOf(s)));
  ED.list.push(s);ED.sel=s;deFit();paint();show(s)}
const show=s=>{const sc=document.querySelector('#diaryEdit .de-scroll'),n=el(s);if(!n)return;const r=n.getBoundingClientRect(),b=sc.getBoundingClientRect();if(r.bottom>b.bottom-10)sc.scrollBy({top:r.bottom-b.bottom+24,behavior:reducedMotionOK()?'auto':'smooth'});else if(r.top<b.top+6)sc.scrollBy({top:r.top-b.top-24,behavior:reducedMotionOK()?'auto':'smooth'})};
$i('deStkAdd').onclick=()=>{ta.blur();if(photos()>=MAX){showToast(`사진은 최대 ${MAX}장입니다`,2200);return}$i('deStkFile').click()};
$i('deStkFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)add(f)};

// ---------- a drawing: a sheet to draw on, and only its ink is kept ----------
// (The sheet on the screen was always as high as its room, whatever its shape was meant to be: a circle drawn on it came into the diary as an egg. Its sides are kept now, and
// for a diary it is as high as the page's own room for words.)
{const d=drawPad;drawPad=function(o){const r=d.apply(this,arguments);let n=0;const fitPad=()=>{if($i('drawPad').hidden){if(n++<240)requestAnimationFrame(fitPad);return}const P=$i('dpPaper'),S=$i('dpStage'),W=S.clientWidth-28,H=S.clientHeight-16,k=Math.min(W/o.w,H/o.h);if(!(k>0))return;P.style.width=(o.w*k).toFixed(1)+'px';P.style.height=(o.h*k).toFixed(1)+'px';DP.k=1/k;dpPaint()};fitPad();return r}}
addEventListener('resize',()=>{const c=$i('dpCanvas'),P=$i('dpPaper'),S=$i('dpStage');if($i('drawPad').hidden||!c.width)return;const k=Math.min((S.clientWidth-28)/c.width,(S.clientHeight-16)/c.height);if(k>0){P.style.width=c.width*k+'px';P.style.height=c.height*k+'px';DP.k=1/k;dpPaint()}});
const SHEET=()=>({w:PADX()*3,h:(FOOT()-Y1())*3}),paperOf=()=>{const s=styleOf(DV.b);return isMonitor(s)||s.paper==='night'?'#fbf6ec':PAPER[s.paper]||'#fbf6ec'};
async function cut(png){const im=await loadImage(png),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const W=c.width,H=c.height,d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0,i=y*W*4+3;x<W;x++,i+=4)if(d[i]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const m=5;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W-1,x1+m);y1=Math.min(H-1,y1+m);const w=Math.max(8,x1-x0+1),h=Math.max(8,y1-y0+1),o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,-x0,-y0);const src=o.toDataURL('image/png');c.width=c.height=o.width=o.height=0;return {src,x:x0,y:y0,w,h}}
$i('deDrawAdd').onclick=async()=>{ta.blur();if(draws()>=MAX)return;const png=await drawPad({...SHEET(),bg:paperOf(),base:null});if(!png)return;const q=await cut(png);if(!q||!okSrc(q.src))return;
  const w=clamp(q.w/3,12,WMAX),s={id:dyUid(),src:q.src,a:q.h/q.w,f:0,d:1,w,r:0,pg:1,x:0,y:0,o:[q.x,q.y]};Object.assign(s,spot(w,hOf(s)));ED.list.push(s);ED.sel=s;deFit();paint();show(s)};
$i('deStkE').onclick=async()=>{const s=ED.sel;if(!s||!s.d)return;const S=SHEET(),im=await loadImage(s.src),w0=im.naturalWidth,h0=im.naturalHeight,W=Math.max(S.w,w0),H=Math.max(S.h,h0),o=s.o||[(W-w0)/2,(H-h0)/2],ox=clamp(Math.round(o[0]),0,W-w0),oy=clamp(Math.round(o[1]),0,H-h0);
  const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,ox,oy);const base=c.toDataURL('image/png');c.width=c.height=0;const png=await drawPad({w:W,h:H,bg:paperOf(),base});if(!png)return;const q=await cut(png);
  if(!q){ED.list.splice(ED.list.indexOf(s),1);ED.sel=null;deFit();paint();return}if(!okSrc(q.src))return;
  // what was drawn before stays where it lies on the page
  const u=s.w/w0,dx=(q.x+q.w/2-ox-w0/2)*u,dy=(q.y+q.h/2-oy-h0/2)*u,t=s.r*Math.PI/180;Object.assign(s,{src:q.src,a:q.h/q.w,w:clamp(q.w*u,12,WMAX),x:s.x+dx*Math.cos(t)-dy*Math.sin(t),y:s.y+dx*Math.sin(t)+dy*Math.cos(t),o:[q.x,q.y]});keepIn(s);deFit();paint()};

$i('deStkW').oninput=e=>{const s=ED.sel;if(s){s.w=clamp(+e.target.value,s.d?12:WMIN,WMAX);place(s);live()}};
$i('deStkR').oninput=e=>{const s=ED.sel;if(s){let v=+e.target.value;if(Math.abs(v)<=2)v=0;s.r=v;place(s);live()}};
for(const i of ['deStkW','deStkR'])$i(i).onchange=()=>{if(ED.sel){keepIn(ED.sel);rest()}};
$i('deStkF').onclick=()=>{const s=ED.sel;if(s){s.f=FR[(FR.indexOf(s.f)+1)%FR.length];deFit();tools()}};
$i('deStkDel').onclick=()=>{const s=ED.sel;if(s){ED.list.splice(ED.list.indexOf(s),1);ED.sel=null;deFit();paint()}};

// ---------- moving it: one finger carries it, two fingers on it change its size and tilt ----------
// While it is carried the words step aside line by line, at the size they had; let go, they take the size that fits.
let due=0;const live=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;try{fit(ED.f)}catch(e){console.warn('fit',e)}})},rest=()=>{if(due){cancelAnimationFrame(due);due=0}deFit()};
// a picture belongs to the sheet its middle is on, and does not lie on the date
function keepIn(s){s.x=clamp(s.x,0,DY.PW);let y=clamp(yE(s),0,TOP(ED.P)+DY.PH);s.pg=clamp(Math.floor((y+GAP/2)/(DY.PH+GAP))+1,1,ED.P);s.y=clamp(y-TOP(s.pg),0,DY.PH);
  if(s.pg===1){const d=$i('deDateText'),k=K(),p=page.getBoundingClientRect(),r=d&&d.getBoundingClientRect();if(r&&r.width>4){const L=(r.left-p.left)/k-4,R=(r.right-p.left)/k+4,q=span(shape(s),(r.top-p.top)/k,(r.bottom-p.top)/k);if(q&&q[1]>L&&q[0]<R){const top=Math.min(...shape(s).map(v=>v[1]));s.y=clamp(s.y+Y1()+1-top,0,DY.PH)}}}}
const snap=()=>{const s=ED.sel;ED.g=s&&ED.ptr.size?{s0:{x:s.x,y:yE(s),w:s.w,r:s.r},p:[...ED.ptr.values()].slice(0,2).map(p=>({...p}))}:null};
layer.addEventListener('pointerdown',e=>{const n=e.target.closest('.dy-stk');if(!n)return;const s=ED.list.find(x=>x.id===n.dataset.id);if(!s)return;e.preventDefault();e.stopPropagation();ta.blur();
  select(s);try{n.setPointerCapture(e.pointerId)}catch(err){}ED.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});snap()});
layer.addEventListener('pointermove',e=>{const p=ED.ptr.get(e.pointerId),g=ED.g,s=ED.sel;if(!p||!g||!s)return;p.x=e.clientX;p.y=e.clientY;const k=K(),at=[...ED.ptr.values()].slice(0,2);let y;
  if(at.length<2||g.p.length<2){s.x=g.s0.x+(at[0].x-g.p[0].x)/k;y=g.s0.y+(at[0].y-g.p[0].y)/k}
  else{const d=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),an=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),m=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
    s.w=clamp(g.s0.w*d(at[0],at[1])/Math.max(8,d(g.p[0],g.p[1])),s.d?12:WMIN,WMAX);let r=g.s0.r+(an(at[0],at[1])-an(g.p[0],g.p[1]))*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r)<=2)r=0;s.r=r;
    const c0=m(g.p[0],g.p[1]),c1=m(at[0],at[1]);s.x=g.s0.x+(c1.x-c0.x)/k;y=g.s0.y+(c1.y-c0.y)/k}
  s.x=clamp(s.x,0,DY.PW);y=clamp(y,0,TOP(ED.P)+DY.PH);s.pg=clamp(Math.floor((y+GAP/2)/(DY.PH+GAP))+1,1,ED.P);s.y=y-TOP(s.pg);place(s);live()});
const up=e=>{if(!ED.ptr.delete(e.pointerId))return;snap();if(!ED.ptr.size&&ED.sel){keepIn(ED.sel);rest()}tools()};layer.addEventListener('pointerup',up);layer.addEventListener('pointercancel',up);
page.addEventListener('pointerdown',e=>{if(!e.target.closest('.dy-stk')&&ED.sel)select(null)});
// an empty place on the sheet is for writing too
page.addEventListener('click',e=>{if(e.target.closest('.dy-stk,.de-date,#deText')||ED.ptr.size)return;write(e.clientX,e.clientY)});

// ---------- keeping them (called from the save button, see build.py) ----------
const keep=e=>{e.drawing=null;if(ED.list.length)e.stickers=ED.list.map(s=>({id:s.id,src:s.src,pg:s.pg,x:n1(s.x),y:n1(clamp(s.y,0,DY.PH)),w:n1(s.w),r:n1(s.r),a:Math.round(s.a*1000)/1000,f:s.f,...(s.d?{d:1,...(s.o?{o:s.o}:{})}:{})}));else delete e.stickers};

// ---------- a file from someone else: its stickers are checked like everything else in it ----------
if(typeof v38Entries==='function'){const _v=v38Entries;v38Entries=function(list){const out=_v(list),src=Array.isArray(list)?list.slice(0,2000):[];
  out.forEach((e,i)=>{const st=clean(src[i]&&src[i].stickers);if(st)e.stickers=st});return out}}

// ---------- a sample book's notes live in localStorage, which is small: its photos go to the phone's database instead ----------
const idb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('sai-pages',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const tx=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('pics',mode),q=fn(t.objectStore('pics'));t.oncomplete=()=>{db.close();res(q&&q.result)};t.onerror=t.onabort=()=>{db.close();rej(t.error)}})};
const _save=saveBook;
saveBook=function(b){if(!b||b.user||!b.diary||!Array.isArray(b.diary.entries))return _save.apply(this,arguments);
  const pics={};let any=false;const full=b.diary;
  const lean={...full,entries:full.entries.map(e=>{if(e.stickers&&e.stickers.length){pics[e.id]=e.stickers;any=true;const {stickers,...rest}=e;return rest}return e})};
  if(!any&&!b._pics)return _save.apply(this,arguments);
  b._pics=1;b.diary=lean;const r=_save.apply(this,arguments);b.diary=full;
  return Promise.resolve(r).then(()=>tx('readwrite',st=>any?st.put(pics,b.key):st.delete(b.key))).then(()=>true,()=>true)};
if(typeof openDiary==='function'){const _od=openDiary;openDiary=async function(b){
  if(b&&!b.user&&b.diary&&!b._picsRead){b._picsRead=1;try{const p=await tx('readonly',st=>st.get(b.key));if(p){b._pics=1;for(const e of b.diary.entries){const st=clean(p[e.id]);if(st&&st.length&&!e.stickers)e.stickers=st}}}catch(e){}}
  return _od.apply(this,arguments)}}
if(typeof deleteBook==='function'){const _del=deleteBook;deleteBook=async function(b){const key=b&&!b.user&&b.key;const r=await _del.apply(this,arguments);
  if(key){try{localStorage.removeItem('sai-journal-'+key)}catch(e){}try{await tx('readwrite',st=>st.delete(key))}catch(e){}}return r}}

window.RWSTK={keep,count:()=>ED.list.length,clean,list:()=>ED.list,add,MAX,ED,flow,rowsOf,boxes,picsOf,blocksOf,hooks,fit,shape,span,hOf,select,paint,deFit:()=>deFit()};
})();
