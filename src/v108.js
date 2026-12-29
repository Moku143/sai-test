
// ===== v161 — 날짜가 있는 일기장 =====
// 사용자(12월 28일 23:02): "일기장 만들떄 날짜 최대 365일까지 지정할 수 있으면 좋을듯 본인이 날짜 골라서 예를 들면 270101에서 271231까지라던지 해서 그 날짜마다 장 바로
// 넘길 수 있는 버튼도 만들고" / (23:15) "달력에 저렇게 글쓴거같은 마킹말고 좀 더 잘보이게".
// A new diary has a first and a last day, and a page for each day between them. Under the open book lies a strip with a button for every day; the month button
// opens the month as a whole. Days written on are filled discs in both. A diary made before (no `term`) stays as it was: a page for each thing written.
// b.diary.term = {from,to,cap}: cap is how many days have been paid for (30 the first, 100, or as many as one likes: src/v109.js). An entry keeps its day as a word
// (`day`), since a moment is another day in another part of the world and a diary may travel.
(()=>{
const $i=i=>document.getElementById(i),two=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`,at=s=>new Date(s+'T12:00:00'),WD='일월화수목금토';
const plus=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)},days=(a,b)=>Math.round((at(b)-at(a))/864e5)+1,today=()=>iso(new Date());
const dot=(s,w)=>{const d=at(s);return `${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.${w?' '+WD[d.getDay()]:''}`},span=t=>`${dot(t.from)} ~ ${dot(t.to)}`;
const isDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(at(s))&&iso(at(s))===s;
// a year at most: to the day before the same date of the next one (365 days, or the 366 of a leap year)
const last=from=>{const d=at(from),y=new Date(d);y.setFullYear(y.getFullYear()+1);return iso(new Date(y-864e5))},MAX=365;
const cleanTerm=t=>t&&isDay(t.from)&&isDay(t.to)&&t.to>=t.from&&t.to<=last(t.from)?{from:t.from,to:t.to}:null;
const dated=b=>{b=b||(typeof DV==='object'&&DV.b);return b&&b.diary&&!b.diary.journal&&b.diary.term||null},dayOf=e=>e.day||iso(new Date(e.at)),pageDay=p=>p?(p.kind==='day'?p.day:p.e?dayOf(p.e):null):null;
const long=s=>{const d=at(s);return `${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`},calm=()=>typeof reducedMotionOK==='function'&&reducedMotionOK();
const long1=n=>typeof RWLANG!=='undefined'&&RWLANG!=='ko'&&window.RWSAY?RWSAY(n+'일 기간'):n+'일';   // (a length of time: to the translator 30일 is the 30th of a month)
const wrote=b=>{const m={};for(const e of b.diary.entries)m[dayOf(e)]=1;return m};

// ---------- the sheets ----------
const sheets={},sheet=(id,label)=>{let S=sheets[id];if(S)return S;const d=document.createElement('div'),s=document.createElement('div');d.id=id+'Dim';d.className='rw-qdim dy-dim';d.hidden=true;s.id=id;s.className='bc-sheet rw-qsheet2';s.hidden=true;s.setAttribute('role','dialog');s.setAttribute('aria-label',label);
  document.body.append(d,s);S=sheets[id]={s,d,gone:null,open(h){s.innerHTML='<i class="rw-grab"></i>'+h;if(s.hidden){document.activeElement?.blur?.();s.scrollTop=0;s.hidden=d.hidden=false}},shut(){if(s.hidden)return;s.hidden=d.hidden=true;const g=S.gone;S.gone=null;g&&g()}};
  d.onclick=()=>S.shut();if(window.RWAP&&RWAP.sheet)RWAP.sheet({el:()=>s,dim:()=>d,shut:()=>S.shut()});return S};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const S=Object.values(sheets).reverse().find(S=>!S.s.hidden);if(S){e.stopImmediatePropagation();S.shut()}},true);
// words that are longer in another language: the letters grow a little smaller before anything is cut (the translator has spoken by the next frame)
// How wide the words are is asked of a copy beside them that nothing holds back: of words that are cut with an ellipsis the iPhone gives the width of what is
// left of them, so the English dates of the maker were never made smaller there ("Dec 28, 2026 – Jan 26, 20…").
const one=e=>{const min=+e.dataset.fit||12,s=e.style;s.fontSize='';s.whiteSpace='';const w=e.clientWidth-1.5;/* (both are said in whole points: a third of one too many was enough for the ellipsis) */if(w<20||!e.parentElement)return;
  const g=e.cloneNode(true);g.removeAttribute('data-fit');g.setAttribute('aria-hidden','true');Object.assign(g.style,{position:'absolute',left:'0',top:'0',visibility:'hidden',width:'max-content',minWidth:'0',maxWidth:'none',flex:'none',overflow:'visible',textOverflow:'clip',whiteSpace:'nowrap'});e.after(g);
  const f=parseFloat(getComputedStyle(e).fontSize);let z=f;for(let k=0,n;k<6&&z>min&&(n=g.offsetWidth)>w;k++){z=Math.max(min,Math.floor((z*w/n-(k?.1:0))*10)/10);g.style.fontSize=z+'px'}
  const two=g.offsetWidth>w+.5;g.remove();if(z<f)s.fontSize=z+'px';if(two)s.whiteSpace='normal'};
// (looked at again whenever its room changes: on a slow iPhone the sheet was not there yet when it was measured, and an English date stayed cut)
const room=window.ResizeObserver?new ResizeObserver(L=>{for(const x of L)one(x.target)}):null,fit=(root,q,min=12)=>{for(const e of root.querySelectorAll(q)){e.dataset.fit=min;requestAnimationFrame(()=>{one(e);room?.observe(e)})}};
const grid=(y,m,cell)=>{let h='';const f=new Date(y,m,1),n=new Date(y,m+1,0).getDate();for(let i=0;i<f.getDay();i++)h+='<span></span>';for(let i=1;i<=n;i++)h+=cell(iso(new Date(y,m,i)),i,(f.getDay()+i-1)%7,i===1,i===n);return h};
const week=()=>`<div class="tm-wd cal-wd" aria-hidden="true">${[...WD].map(c=>`<span>${c}</span>`).join('')}</div>`;

// ---------- from which day to which: Promise<{from,to}|null> ----------
function pickTerm(o){const S=sheet('dyTerm','기간'),T={from:o.from,to:o.to,which:'from',mon:o.from.slice(0,7)};let done=null;
  const setLen=n=>{T.to=n>=MAX?last(T.from):plus(T.from,n-1)},ny=()=>{const d=new Date();return d.getFullYear()+(d.getMonth()>8?1:0)};
  const tap=d=>{const n=days(T.from,T.to);if(T.which==='from'||d<T.from){T.from=d;if(T.to<d||T.to>last(d)){setLen(Math.min(n,MAX))}T.which='to'}else{T.to=d;if(d>last(T.from)){T.to=last(T.from);showToast(`최대 ${MAX}일`,1600)}T.which='from'}draw()};
  const draw=()=>{const n=days(T.from,T.to),[y,m]=T.mon.split('-').map(Number),K=[[long1(30),30],[long1(100),100],['1년',MAX]],Y=ny(),yr=T.from===`${Y}-01-01`&&T.to===`${Y}-12-31`;
    S.open(`<div class="bc-head"><b>기간</b><span>최대 ${MAX}일</span></div>
    <div class="tm-chips">${K.map(([t,k])=>`<button type="button" data-n="${k}" aria-pressed="${!yr&&T.to===(k===MAX?last(T.from):plus(T.from,k-1))}">${t}</button>`).join('')}<button type="button" data-y="${Y}" aria-pressed="${yr}">${Y}년</button></div>
    <div class="tm-ends"><button type="button" data-w="from" aria-pressed="${T.which==='from'}"><small>시작</small><b>${dot(T.from,1)}</b></button><button type="button" data-w="to" aria-pressed="${T.which==='to'}"><small>끝</small><b>${dot(T.to,1)}</b></button></div>
    <div class="tm-mon"><b>${y}년 ${m}월</b><button type="button" data-m="-1" aria-label="지난달">${PH['r-caret-left']}</button><button type="button" data-m="1" aria-label="다음 달">${PH['r-caret-right']}</button></div>
    ${week()}<div class="tm-grid">${grid(y,m-1,(d,i,w,a,z)=>{const inn=d>=T.from&&d<=T.to,end=d===T.from||d===T.to;return `<button type="button" data-d="${d}" aria-label="${m}월 ${i}일" aria-pressed="${inn}" class="tm-c${w===0?' sun':''}${inn?' in':''}${end?' end':''}${inn&&(w===0||a||d===T.from)?' l':''}${inn&&(w===6||z||d===T.to)?' r':''}"><span>${i}</span></button>`})}</div>
    <button type="button" class="rw-primary" data-ok="1"><span>${n}일 선택</span></button>`);fit(S.s,'.tm-ends b',11)};
  S.s.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.d)tap(D.d);else if(D.n){setLen(+D.n);T.mon=T.from.slice(0,7);T.which='to';draw()}else if(D.y){T.from=`${D.y}-01-01`;T.to=`${D.y}-12-31`;T.mon=T.from.slice(0,7);T.which='from';draw()}
    else if(D.w){T.which=D.w;T.mon=T[D.w].slice(0,7);draw()}else if(D.m){const x=at(T.mon+'-15');x.setMonth(x.getMonth()+ +D.m);T.mon=iso(x).slice(0,7);draw()}
    else if(D.ok){done={from:T.from,to:T.to};S.shut()}};
  draw();return new Promise(r=>{S.gone=()=>r(done)})}

// ---------- the maker's row ----------
const row=document.createElement('button');row.type='button';row.className='dm-term';row.id='dmTerm';row.hidden=true;{const t=$i('dmTitle');if(t)t.after(row)}
const GO='<svg class="go" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/></svg>';
const rowDraw=()=>{const t=DM.term;row.hidden=!t;if(t){row.innerHTML=`${PH['calendar-blank']}<b>${span(t)}</b><i>${long1(days(t.from,t.to))}</i>${GO}`;fit(row,'b',10)}};
// (pass: which one was chosen before the cover, src/v109.js: how long it may be; the name of it stays under the title)
const passSay=()=>{const h=$i('dmHead'),S=window.RWSHOP;if(!h||!DM.isNew)return;const c=DM.cap;h.innerHTML=`새 일기장<small>${c<=30?'첫 일기장 무료':c<=100?'100일 1권':'무제한'}</small>`};
{const o=openMaker;openMaker=function(b,pass){const r=o.call(this,b),t=today(),S=window.RWSHOP;DM.cap=b?0:pass?pass.cap:S&&S.free()?30:S&&S.all?MAX:100;DM.term=b?null:{from:t,to:plus(t,DM.cap-1)};rowDraw();passSay();return r}}
// a longer period than the chosen one is settled at once, not after everything is decorated
row.onclick=async()=>{const t=await pickTerm(DM.term);if(!t)return;if(window.RWSHOP&&days(t.from,t.to)>DM.cap){const ok=await RWSHOP.ask({from:t.from,to:t.to});if(!ok)return;DM.cap=ok.cap;t.from=ok.from;t.to=ok.to;passSay()}DM.term=t;rowDraw()};
// "만들기": what the period asks for is settled first (free, bought before, or bought now)
{const b=$i('dmSave'),o=b.onclick;b.onclick=async()=>{if(DM.busy)return;if(!DM.isNew||!DM.term)return o();
  const ok=window.RWSHOP?await RWSHOP.ask({from:DM.term.from,to:DM.term.to}):{from:DM.term.from,to:DM.term.to,cap:MAX};if(!ok)return;DM.term={from:ok.from,to:ok.to,cap:ok.cap};rowDraw();
  const n=books.length;await o();if(books.length>n&&ok.how&&window.RWSHOP)RWSHOP.used(ok.how)}}

// ---------- one page a day ----------
const pages=(b,ents)=>{const T=dated(b),by={},out=[];for(const e of ents)(by[dayOf(e)]=by[dayOf(e)]||[]).push(e);
  // (what lies outside the period — it was made shorter, or came from the other person — is kept, before or after it)
  const put=d=>{for(const e of by[d])out.push(...layoutEntry(e));delete by[d]};for(const d of Object.keys(by).filter(d=>d<T.from).sort())put(d);
  const n=days(T.from,T.to);for(let i=0;i<n;i++){const d=plus(T.from,i);if(by[d])put(d);else out.push({kind:'day',day:d})}for(const d of Object.keys(by).sort())put(d);return out};
const mayWrite=()=>{const b=DV.b;return !!b&&!($i('dvWrite').hidden)};
{const o=pageHTML;pageHTML=function(p,blank){const T=dated();if(!T||!p)return o.apply(this,arguments);
  if(p.kind==='day')return `<div class="dy-pg dy-day${dyPgClass()}" data-day="${p.day}"><div class="dy-date">${long(p.day)}</div><div class="dy-lines"></div>${mayWrite()?'<button type="button" class="dy-put">쓰기</button>':''}</div>`;
  let h=o.apply(this,arguments);if(p.e)return h.replace(dyDate(p.e.at),long(dayOf(p.e)));
  if(p.kind==='title')h=h.replace(/<p>[\s\S]*?<\/p>/,DV.b.diary.received?'$&':`<p>${span(T)}</p>`).replace(/<p class="dy-count">[^<]*<\/p>/,`<p class="dy-count">${DV.b.diary.received?span(T):DV.b.diary.entries.length?`일기 ${DV.b.diary.entries.length}편`:''}</p>`);return h}}
const viewOfDay=d=>{const i=DV.pages.findIndex(p=>pageDay(p)===d);return i<0?-1:DV.views.findIndex(v=>v.includes(i))},onDays=()=>[...new Set((DV.views[DV.vi]||[]).map(i=>pageDay(DV.pages[i])).filter(Boolean))];
// where a diary opens: today's page; before or after its time the first page, or the last one written on
function first(b){const T=dated(b);if(!T)return 1;const t=today();let d=t>=T.from&&t<=T.to?t:null;if(!d&&t>T.to){const w=Object.keys(wrote(b)).sort();d=w[w.length-1]||null}const v=d?viewOfDay(d):-1;return v>0?v:1}
// straight to a page: one sheet turns, and the day asked for lies beneath it (DV.leap: src/build.py)
function jump(vi){if(vi<0||vi===DV.vi||DV.turning)return false;if(calm()||Math.abs(vi-DV.vi)===1||DV.mode==='one'){if(Math.abs(vi-DV.vi)===1&&!calm())dvTurn(vi>DV.vi?1:-1);else dvShow(vi);return true}
  DV.leap=vi;try{dvTurn(vi>DV.vi?1:-1)}finally{DV.leap=null}return true}
const goDay=d=>jump(viewOfDay(d));

// ---------- the days under the book ----------
const bar=document.querySelector('#diaryView .dv-bar'),box=document.createElement('div');box.className='dv-days';box.id='dvDays';box.hidden=true;bar.before(box);
box.innerHTML=`<button type="button" class="dv-mo" aria-label="달력"></button><div class="dv-strip"></div>`;const mo=box.firstChild,strip=box.lastChild,CW=44;let made='',cells=[],held=0;
// (where several write, the disc of a day has the colours of those who wrote on it: src/v116.js)
const tone=(who,d)=>who&&who[d]?` style="${who[d].css}" aria-description="${dyEsc(who[d].who)}"`:'';
function daysRow(){const b=DV.b,T=dated(),v=$i('diaryView');box.hidden=!T;v.classList.toggle('dated',!!T);if(!T){made='';return}
  const W=wrote(b),who=window.RWWE&&RWWE.days(b),key=[b.id,T.from,T.to,Object.keys(W).sort().map(d=>d+(who&&who[d]?who[d].css:'')).join()].join('|');
  if(key!==made){made=key;cells=[];let h='';const n=days(T.from,T.to),t=today();for(let i=0;i<n;i++){const d=plus(T.from,i),x=at(d);if(i&&x.getDate()===1){cells.push(d);h+=`<span class="dv-m1">${x.getMonth()+1}월</span>`}cells.push(d);
      h+=`<button type="button" class="dv-d${W[d]?' w':''}${x.getDay()===0?' sun':''}${d===t?' now':''}"${tone(who,d)} data-d="${d}" aria-label="${x.getMonth()+1}월 ${x.getDate()}일${W[d]?', 기록 있음':''}"><small>${WD[x.getDay()]}</small><b>${x.getDate()}</b></button>`}
    strip.innerHTML=h+(canStretch(b)?`<button type="button" class="dv-more" id="dvStretch">기간 늘리기</button>`:'')}
  const on=onDays(),B=[...strip.querySelectorAll('.dv-d.on')];for(const x of B){x.classList.remove('on','l','r');x.removeAttribute('aria-current')}
  const A=on.map(d=>strip.querySelector(`[data-d="${d}"]`)).filter(Boolean);A.forEach((x,i)=>{x.classList.add('on');x.setAttribute('aria-current','date');if(!i)x.classList.add('l');if(i===A.length-1)x.classList.add('r')});
  const i=on.length?cells.lastIndexOf(on[0]):DV.vi<=1?0:cells.length-1,to=Math.max(0,(i-Math.floor((strip.clientWidth/CW-Math.max(1,A.length))/2))*CW),far=Math.abs(strip.scrollLeft-to);held=Date.now();
  strip.scrollTo({left:to,behavior:calm()||far>CW*14||key===box.dataset.k&&far<2||box.dataset.k!==key?'auto':'smooth'});box.dataset.k=key;month1(on[0]||(DV.vi<=1?T.from:T.to))}
const month1=d=>{const m=at(d).getMonth()+1;if(mo.dataset.m===String(m)&&mo.dataset.d)return;mo.dataset.m=m;mo.dataset.d=d;mo.innerHTML=`${PH['calendar-blank']}<span>${m}월</span>`};
strip.addEventListener('scroll',()=>{if(Date.now()-held<700)return;const c=cells[Math.min(cells.length-1,Math.max(0,Math.round((strip.scrollLeft+strip.clientWidth/2)/CW-.5)))];if(c){mo.dataset.d='';month1(c)}},{passive:true});
strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)goDay(b.dataset.d);else if(b.id==='dvStretch')stretch()};
mo.onclick=()=>month((mo.dataset.d||onDays()[0]||dated().from).slice(0,7));
{const o=dvRender;dvRender=function(){const r=o.apply(this,arguments);try{daysRow();const T=dated();if(T){const on=onDays().filter(d=>d>=T.from&&d<=T.to);if(on.length){const a=days(T.from,on[0]),z=days(T.from,on[on.length-1]);$i('dvPage').textContent=(a===z?a:a+'–'+z)+' / '+days(T.from,T.to)+'일'}else if(!isClosedView(DV.views[DV.vi]))$i('dvPage').textContent=days(T.from,T.to)+'일'}}catch(e){console.warn('days',e)}return r}}

// ---------- the month as a whole ----------
function month(mon){const T=dated(),b=DV.b;if(!T)return;const S=sheet('dyCal','달력'),W=wrote(b),who=window.RWWE&&RWWE.days(b),on=onDays(),t=today(),M=[];for(let d=at(T.from.slice(0,7)+'-01');iso(d)<=T.to;d.setMonth(d.getMonth()+1))M.push(iso(d).slice(0,7));if(!M.includes(mon))mon=M[0];
  const draw=()=>{const [y,m]=mon.split('-').map(Number),keep=S.s.querySelector('.dc-mons'),x=keep?keep.scrollLeft:null;
    S.open(`<div class="bc-head"><b>${y}년 ${m}월</b></div>${window.RWWE?RWWE.legend(b):''}${t>=T.from&&t<=T.to?'<button type="button" class="dc-today" data-t="1">오늘</button>':''}${M.length>1?`<div class="dc-mons">${M.map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===mon}">${+k.slice(5)}월</button>`).join('')}</div>`:''}
    ${week()}<div class="dc-grid">${grid(y,m-1,(d,i,w)=>`<button type="button" data-d="${d}" class="dc-c${w===0?' sun':''}${W[d]?' w':''}${on.includes(d)?' on':''}${d===t?' now':''}"${tone(who,d)} aria-label="${m}월 ${i}일${W[d]?', 기록 있음':''}"${d<T.from||d>T.to?' disabled':''}><span>${i}</span></button>`)}</div>`);
    const L=S.s.querySelector('.dc-mons');if(L){const c=L.querySelector('[aria-pressed=true]'),to=c.offsetLeft-L.offsetLeft-(L.clientWidth-c.offsetWidth)/2;if(x!=null){L.scrollLeft=x;L.scrollTo({left:to,behavior:calm()?'auto':'smooth'})}else L.scrollLeft=to}};
  S.s.onclick=e=>{const c=e.target.closest('button');if(!c)return;if(c.dataset.k){mon=c.dataset.k;draw()}else if(c.dataset.d){S.shut();setTimeout(()=>goDay(c.dataset.d),90)}else if(c.dataset.t){S.shut();setTimeout(()=>goDay(t),90)}};
  S.s.innerHTML='';draw()}

// ---------- writing on a day ----------
// "쓰기" writes on what lies open: today's page if it is there, else the first empty one, else the page on the left
const target=()=>{const on=onDays(),T=dated(),W=wrote(DV.b),t=today();if(on.includes(t)&&!W[t])return t;const e=on.find(d=>!W[d]);if(e)return e;if(on.length)return on.includes(t)?t:on[0];if(t>=T.from&&t<=T.to)return t;for(let i=0,n=days(T.from,T.to);i<n;i++){const d=plus(T.from,i);if(!W[d])return d}return T.to};
// (in a diary for two the other's page of that day is not mine: an answer gets a page of its own on the same day)
const whose=(b,e)=>e.by||b.diary.share&&b.diary.share.owner||ME;
let day=null;const writeOn=d=>{const mine=DV.b.diary.entries.find(e=>dayOf(e)===d&&whose(DV.b,e)===ME);if(mine){openEditor(mine);return}day=d;try{openEditor(null)}finally{day=null}};
$i('dvWrite').onclick=()=>{if(dated())writeOn(target());else openEditor(null)};
{const o=openEditor;openEditor=function(e){const d=day,T=dated();const r=o.apply(this,arguments);if($i('diaryEdit').hidden)return r;const f=$i('deDate');if(T){f.min=T.from;f.max=T.to;f.value=e?dayOf(e):d||target();deDateShow()}else{f.removeAttribute('min');f.removeAttribute('max')}return r}}
$i('deDate').addEventListener('change',()=>{const T=dated(),f=$i('deDate');if(!T)return;if(!f.value)f.value=target();if(f.value<T.from)f.value=T.from;if(f.value>T.to)f.value=T.to;deDateShow()});
$i('dvStage').addEventListener('pointerup',e=>{const t=e.target.closest&&e.target.closest('.dy-day');if(!t||!dated()||!mayWrite()||DV.turning)return;const s=tapAt;if(!s||Math.hypot(e.clientX-s.x,e.clientY-s.y)>8||e.timeStamp-s.t>500)return;
  // the middle of an empty page writes on it; its outer edge still turns the page
  const r=$i('dvStage').getBoundingClientRect(),k=(e.clientX-r.left)/r.width;if(!e.target.closest('.dy-put')&&(k<.14||k>.86))return;e.stopImmediatePropagation();writeOn(t.dataset.day)},true);
let tapAt=null;$i('dvStage').addEventListener('pointerdown',e=>{tapAt={x:e.clientX,y:e.clientY,t:e.timeStamp}},true);

// ---------- a longer period for the same book ----------
const mine=b=>dated(b)&&!b.diary.received,canStretch=b=>mine(b)&&days(b.diary.term.from,b.diary.term.to)<MAX;
async function stretch(){const b=DV.b,T=b&&dated(b);if(!T||!mine(b))return;const W=Object.keys(wrote(b)).sort();let t=await pickTerm({from:T.from,to:T.to});if(!t||DV.b!==b)return;
  // the days already written on stay inside
  if(W.length&&(W[0]<t.from||W[W.length-1]>t.to)){const f=W[0]<t.from?W[0]:t.from,z=W[W.length-1]>t.to?W[W.length-1]:t.to;if(z>last(f)){showToast('쓴 날을 모두 넣을 수 없습니다',2200);return}t={from:f,to:z};showToast('쓴 날은 뺄 수 없습니다',2000)}
  if(t.from===T.from&&t.to===T.to)return;const ok=window.RWSHOP?await RWSHOP.ask({...t,b}):{...t,cap:MAX};if(!ok||DV.b!==b)return;const d=onDays()[0];b.diary.term={from:ok.from,to:ok.to,cap:ok.cap};await saveBook(b);if(ok.how&&window.RWSHOP)RWSHOP.used(ok.how);
  dvBuild();const v=d?viewOfDay(d):-1;dvShow(v>0?v:Math.min(DV.vi,DV.views.length-1))}
{const m=$i('dvMenu'),b=document.createElement('button');b.id='dvTerm';b.type='button';b.textContent='기간 바꾸기';$i('dvDecor').after(b);b.onclick=()=>{m.hidden=true;stretch()};
  const o=$i('dvMore').onclick;$i('dvMore').onclick=function(e){b.hidden=!mine(DV.b);return o.apply(this,arguments)}}

// ---------- on its way to someone else: the period goes along ----------
if(typeof v38Entries==='function'){const o=v38Entries;v38Entries=function(list){const r=o.apply(this,arguments),D=new Map((Array.isArray(list)?list:[]).filter(e=>e&&e.id&&isDay(e.day)).map(e=>[e.id,e.day]));for(const e of r)if(D.has(e.id))e.day=D.get(e.id);return r}}

// nobody draws with the keyboard up: what was being written in lets go before the drawing sheet comes
{const _d=drawPad;drawPad=function(){try{const a=document.activeElement;a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.blur()}catch(e){}return _d.apply(this,arguments)}}
window.RWDATED={long,long1,pages,first,jump,goDay,pickTerm,month,stretch,dated,dayOf,cleanTerm,days,plus,last,today,dot,span,sheet,MAX,rowDraw};
})();
