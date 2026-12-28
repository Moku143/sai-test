
// ===== v92 — free, reading status, collected sentences, the calendar =====
// The reader, showing another reading app: "누르면 여기 우리도 읽는중 뭐 저런거 추가하고 … 무료로 처리해야겠다",
// "달력도 추가하자", "책 추가한날에 한 번 그리고 그 책을 완독하면 그 날짜로만 옮겨가는걸로".
// 1. The app is free: every bay, design slot and diary is open; the pass and the ad offer are gone.
// 2. Under the 3D book: 읽기 전 / 읽는 중 / 완독 with the dates, a heart, 독후감, and 모은 문장 (sentences the reader
//    keeps, typed or brought in with iOS's own Live Text "텍스트 스캔"; no page photo is kept).
// 3. On the shelf a book being read carries a ribbon, a finished one a small check.
// 4. 달력: each book sits on the day it was added; once finished it moves to the day it was finished.
(()=>{
// ---------- 1. free ----------
try{unlock.pass=true;saveUnlock();if(typeof markLocks==='function')markLocks()}catch(e){}
// the first-run promise about ads becomes: no ads, nothing to buy
try{const FREE={ko:['광고도 결제도 없습니다','책일기는 모두 무료입니다. 광고를 보여 주지 않고, 따로 사야 할 것도 없습니다.'],
  en:['No ads, nothing to buy','This app is free. It shows no ads and has nothing to buy.'],
  ja:['広告も課金もありません','このアプリはすべて無料です。広告は表示されず、購入するものもありません。'],
  zh:['没有广告，也无需付费','本应用完全免费，不显示广告，也没有需要购买的内容。'],
  es:['Sin anuncios ni compras','Esta app es gratis. No muestra anuncios y no hay nada que comprar.']};
  const isAd=t=>/광고|\bads?\b|広告|广告|廣告|anuncio|publicidad|Werbung|publicité/i.test(t||'');
  for(const [k,v] of Object.entries(OB_T||{})){const it=v&&v.items;if(!Array.isArray(it))continue;
    it.forEach((x,i)=>{if(Array.isArray(x)&&isAd(x[0])){const t=FREE[k]||FREE.en;it[i]=[t[0],t[1],...x.slice(2)]}})}}catch(e){}

// ---------- reading data: on the book's own record (the reader's books) or a small local map (the sample books) ----------
const RD_KEYS=['status','started','finished','fav','quotes'];
{const _rec=userRecord;userRecord=function(b){const r=_rec(b);for(const k of RD_KEYS)if(b[k]!=null)r[k]=b[k];return r}}
{const _add=addUserBook;addUserBook=function(rec){const b=_add(rec);for(const k of RD_KEYS)if(rec[k]!=null)b[k]=rec[k];return b}}
const rdKey=b=>b.key||('t:'+b.title);
const rdMap=()=>{try{return JSON.parse(localStorage.getItem('rw-reading')||'{}')}catch(e){return {}}};
function rd(b){if(!b||b.user||b._rd)return b;b._rd=1;Object.assign(b,rdMap()[rdKey(b)]||{});return b}
function rdSave(b){if(b.user){try{store.put(userRecord(b))}catch(e){}return}
  const m=rdMap(),o={};for(const k of RD_KEYS)if(b[k]!=null)o[k]=b[k];m[rdKey(b)]=o;try{localStorage.setItem('rw-reading',JSON.stringify(m))}catch(e){}}
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const md=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return `${m}월 ${d}일`};
const STATUS={todo:'읽기 전',reading:'읽는 중',done:'완독'};
const isBookish=b=>b&&!b.gone&&!(typeof isDiary==='function'&&isDiary(b));
// the calendar day of a book: the day it was finished, else the day it was added
function dayOf(b){rd(b);if(b.status==='done'&&b.finished)return b.finished;if(b.added)return ymd(new Date(b.added));return null}

// ---------- 2. the open book ----------
const info=document.querySelector('#modal .info'),journal=$('rwJournal'),faces=document.querySelector('#modal .rw-faces'),fnote=document.querySelector('#modal .rw-fnote');
const read=document.createElement('div');read.className='rw-read';
read.innerHTML=`<div class="rw-stat" role="radiogroup" aria-label="읽기 상태">${Object.entries(STATUS).map(([k,v])=>`<button type="button" role="radio" data-s="${k}">${v}</button>`).join('')}</div>
  <button type="button" class="rw-fav" aria-label="좋아하는 책" aria-pressed="false">${pi('heart','off')}${pi('heart-fill','on')}</button>
  <div class="rw-dates"><label class="rw-d" data-k="started"><span></span><input type="date" aria-label="읽기 시작한 날"></label><label class="rw-d" data-k="finished"><span></span><input type="date" aria-label="다 읽은 날"></label></div>`;
const quotes=document.createElement('section');quotes.className='rw-quotes';
quotes.innerHTML=`<div class="rw-sec"><b>모은 문장 <em></em></b><button type="button" class="rw-qadd"><span>문장 추가</span></button></div><div class="rw-qlist"></div>`;
const photosHead=document.createElement('div');photosHead.className='rw-sec rw-sec-ph';photosHead.innerHTML='<b>사진</b>';
if(info&&journal&&faces){journal.before(read);journal.after(quotes);quotes.after(photosHead);photosHead.after(faces);if(fnote)faces.after(fnote)}
function paintRead(){const b=current;if(!b||!isBookish(b)){read.hidden=quotes.hidden=photosHead.hidden=true;return}read.hidden=quotes.hidden=photosHead.hidden=false;rd(b);
  const st=b.status||'todo';for(const x of read.querySelectorAll('.rw-stat button')){const on=x.dataset.s===st;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)}
  const fav=read.querySelector('.rw-fav');fav.classList.toggle('on',!!b.fav);fav.setAttribute('aria-pressed',!!b.fav);
  // the days in the manner of the 기록 list: "12.1 – 12.9" once read, "12.20 ~" while reading; each day can be tapped to change it
  const dayTxt=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(String(v||''));return m?((+m[1]===new Date().getFullYear()?'':m[1].slice(2)+'.')+(+m[2])+'.'+(+m[3])):''};
  for(const l of read.querySelectorAll('.rw-d')){const k=l.dataset.k,v=b[k]||'',can=k==='started'?(st!=='todo'):(st==='done');l.hidden=!can;
    l.querySelector('span').textContent=dayTxt(v)||(k==='started'?'시작한 날':'다 읽은 날');l.querySelector('input').value=v}
  {const ds=read.querySelector('.rw-dates');let sep=ds.querySelector('.rw-dsep'),cap=ds.querySelector('.rw-dcap');
    if(!sep){sep=document.createElement('i');sep.className='rw-dsep';sep.setAttribute('aria-hidden','true');ds.querySelector('.rw-d').after(sep);cap=document.createElement('small');cap.className='rw-dcap';ds.append(cap)}
    sep.textContent=st==='done'?'–':'~';const span=(a,z)=>Math.max(1,Math.round((Date.parse(z)-Date.parse(a))/864e5)+1);
    cap.textContent=st==='done'&&b.started&&b.finished?`${span(b.started,b.finished)}일 동안 읽었어요`:st==='reading'&&b.started?`읽기 시작한 지 ${span(b.started,today())}일째`:''}
  read.querySelector('.rw-dates').hidden=st==='todo';
  const qs=b.quotes||[];quotes.querySelector('.rw-sec em').textContent=qs.length||'';const list=quotes.querySelector('.rw-qlist');list.replaceChildren();
  if(!qs.length){const e=document.createElement('p');e.className='rw-qempty';e.textContent='마음에 남은 문장을 모아 두세요';list.append(e)}
  qs.slice().reverse().forEach(q=>{const i=qs.indexOf(q),c=document.createElement('button');c.type='button';c.className='rw-q';
    c.innerHTML='<span class="t"></span><span class="m"><span class="d"></span><span class="p"></span></span>';c.querySelector('.t').textContent=q.t;c.querySelector('.d').textContent=md(q.at);c.querySelector('.p').textContent=q.p?`${q.p}쪽`:'';
    c.onclick=()=>quoteSheet(b,i);list.append(c)})}
read.querySelectorAll('.rw-stat button').forEach(x=>x.onclick=()=>{const b=current;if(!b)return;rd(b);const s=x.dataset.s,t=today();
  b.status=s;if(s==='todo'){delete b.started;delete b.finished}else if(s==='reading'){b.started=b.started||t;delete b.finished}else{b.started=b.started||t;b.finished=t}
  rdSave(b);paintRead();markShelf();if(s==='done')showToast(`다 읽었어요. 달력 ${md(b.finished)} 칸으로 옮겼어요`,1800)});
read.querySelector('.rw-fav').onclick=()=>{const b=current;if(!b)return;rd(b);b.fav=!b.fav;if(!b.fav)delete b.fav;rdSave(b);paintRead()};
read.querySelectorAll('.rw-d input').forEach(inp=>inp.onchange=()=>{const b=current;if(!b||!inp.value)return;const k=inp.closest('.rw-d').dataset.k;b[k]=inp.value;
  if(b.started&&b.finished&&b.started>b.finished){if(k==='started')b.finished=b.started;else b.started=b.finished}rdSave(b);paintRead()});
quotes.querySelector('.rw-qadd').onclick=()=>{if(current)quoteSheet(current,-1)};
// the sentence sheet
const qs=document.createElement('div');qs.className='bc-sheet rw-qsheet';qs.hidden=true;qs.setAttribute('role','dialog');qs.setAttribute('aria-label','문장');document.body.append(qs);
const qdim=document.createElement('div');qdim.className='rw-dim rw-qdim';qdim.hidden=true;qs.before(qdim);
function quoteSheet(b,i){const q=i>=0?b.quotes[i]:{t:'',p:''};qs.hidden=qdim.hidden=false;
  qs.innerHTML=`<i class="rw-grab"></i><div class="bc-head"><b>${i>=0?'모은 문장':'문장 추가'}</b><span></span></div>
  <textarea class="rw-qt" maxlength="400" rows="5" placeholder="책에서 마음에 남은 문장"></textarea>
  <div class="rw-qrow"><label><input class="rw-qp" inputmode="numeric" maxlength="5" aria-label="쪽수">쪽</label><small class="rw-qn">0 / 400</small></div>
  <p class="rw-qhint">글 칸을 누르면 뜨는 <b>텍스트 스캔</b>으로 책 글자를 바로 옮길 수 있어요. 사진은 남지 않아요.</p>
  <button type="button" class="rw-primary rw-qsave">${pi('check')}<span>저장</span></button>
  ${i>=0?'<button type="button" class="bc-sec rw-qdel">이 문장 지우기</button>':'<button type="button" class="bc-sec rw-qcancel">취소</button>'}`;
  qs.querySelector('.bc-head span').textContent=b.title||'';
  const t=qs.querySelector('.rw-qt'),p=qs.querySelector('.rw-qp'),n=qs.querySelector('.rw-qn');t.value=q.t||'';p.value=q.p||'';const cnt=()=>n.textContent=`${t.value.length} / 400`;cnt();t.oninput=cnt;setTimeout(()=>t.focus({preventScroll:true}),80);
  const close=()=>{qs.hidden=qdim.hidden=true};
  // words typed but not saved are not lost to a tap beside the sheet
  const leave=async()=>{const v=t.value.trim();if(v&&v!==(q.t||'').trim()&&!await askDialog('저장하지 않은 문장이 있어요. 닫으면 사라져요.',{ok:'닫기',cancel:'계속 쓰기',danger:true}))return;close()};qdim.onclick=leave;
  qs.querySelector('.rw-qsave').onclick=()=>{const v=t.value.trim();if(!v){t.focus();return}rd(b);b.quotes=b.quotes||[];const item={t:v,p:p.value.replace(/\D/g,'').slice(0,5),at:q.at||today()};
    if(i>=0)b.quotes[i]=item;else b.quotes.push(item);rdSave(b);close();paintRead();showToast(i>=0?'문장을 고쳤어요':'문장을 모았어요',1200)};
  const del=qs.querySelector('.rw-qdel');if(del)del.onclick=async()=>{if(!await askConfirm('이 문장을 지울까요?','지우기'))return;b.quotes.splice(i,1);if(!b.quotes.length)delete b.quotes;rdSave(b);close();paintRead()};
  const cc=qs.querySelector('.rw-qcancel');if(cc)cc.onclick=leave}
{const _o=openBook;openBook=function(b,btn){const r=_o(b,btn);try{paintRead()}catch(e){console.warn(e)}return r}}

// ---------- 3. the shelf: a ribbon while reading, a check when finished ----------
function markShelf(){for(const b of books){const el=bookButtons[b.id];if(!el)continue;rd(b);const s=isBookish(b)?b.status:null;let m=el.querySelector(':scope > .rw-mk');
  if(s==='reading'||s==='done'){if(!m){m=document.createElement('i');m.className='rw-mk';m.setAttribute('aria-hidden','true');el.append(m)}m.className='rw-mk '+s;m.innerHTML=s==='done'?PH.check:''}
  else if(m)m.remove()}}
{const _r=render;render=function(...a){const r=_r.apply(this,a);try{markShelf()}catch(e){}return r}}
setTimeout(()=>{try{markShelf()}catch(e){}},1500);

// ---------- 4. the calendar ----------
const nav=document.querySelector('.app-nav'),navShelf=$('navShelf'),navNotes=$('navNotes');
const navCal=document.createElement('button');navCal.id='navCal';navCal.type='button';navCal.className='rw-tab';
navCal.innerHTML=`${pi('calendar-blank','off')}${pi('calendar-blank-fill','on')}<span class="lb">달력</span>`;navShelf.after(navCal);
const cal=document.createElement('section');cal.id='calPanel';cal.className='cal-panel';cal.hidden=true;cal.setAttribute('aria-label','달력');$('notesPanel').after(cal);
let calMonth=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)})(),calSel=today();
function hideCal(){cal.hidden=true;navCal.classList.remove('active')}
{const _s=navShelf.onclick;navShelf.onclick=function(e){hideCal();return _s&&_s.call(this,e)}}
{const _n=navNotes.onclick;navNotes.onclick=function(e){hideCal();return _n&&_n.call(this,e)}}
navCal.onclick=()=>{document.querySelector('main').hidden=true;$('notesPanel').hidden=true;cal.hidden=false;navShelf.classList.remove('active');navNotes.classList.remove('active');navCal.classList.add('active');
  try{toggleStyleSheet(false)}catch(e){}renderCal()};
function calBooks(){const by={};for(const b of books){if(!isBookish(b))continue;const d=dayOf(b);if(!d)continue;(by[d]=by[d]||[]).push(b)}
  for(const k in by)by[k].sort((a,b)=>(a.status==='done')-(b.status==='done')||(a.added||0)-(b.added||0));return by}
function thumb(b,cls){const el=document.createElement('span');el.className='cal-th '+(cls||'');
  if(b.front&&!String(b.front).startsWith('<')){const im=document.createElement('img');im.alt='';im.src=(window.RWSMALL&&RWSMALL.get(b))||b.front;el.append(im);
    try{if(window.RWLIVE&&RWLIVE.is(b))RWLIVE.pics(b.goods).then(p=>{if(p.front)im.src=p.front.src}).catch(()=>{})}catch(e){}}
  else{el.classList.add('drawn');el.style.background=b.color||'#5a3d26';el.style.color=b.ink||'#f4ecdc';const t=document.createElement('b');t.textContent=b.title||'';el.append(t)}
  return el}
function renderCal(){const by=calBooks(),y=calMonth.getFullYear(),m=calMonth.getMonth(),first=new Date(y,m,1),start=new Date(y,m,1-first.getDay()),mk=`${y}-${pad(m+1)}`;
  let added=0,done=0;for(const [d,bs] of Object.entries(by))if(d.startsWith(mk))for(const b of bs)(b.status==='done'?done++:added++);
  cal.innerHTML=`<div class="cal-head"><h2>${y}년 ${m+1}월</h2><button type="button" class="cal-nav" data-d="-1" aria-label="지난달">${PH['r-caret-left']||'‹'}</button><button type="button" class="cal-nav" data-d="1" aria-label="다음 달">${PH['r-caret-right']||'›'}</button></div>
    <p class="cal-sum">${done||added?[done?`다 읽은 책 ${done}권`:'',added?`새로 꽂은 책 ${added}권`:''].filter(Boolean).join(', '):'이달에는 아직 꽂은 책이 없어요'}</p>
    <div class="cal-wd">${'일월화수목금토'.split('').map(c=>`<span>${c}</span>`).join('')}</div><div class="cal-grid"></div><div class="cal-day"></div>`;
  cal.querySelectorAll('.cal-nav').forEach(x=>x.onclick=()=>{calMonth=new Date(y,m+(+x.dataset.d),1);const fd=`${calMonth.getFullYear()}-${pad(calMonth.getMonth()+1)}`;
    const days=Object.keys(by).filter(d=>d.startsWith(fd)).sort();calSel=today().startsWith(fd)?today():(days[days.length-1]||`${fd}-01`);renderCal()});
  const grid=cal.querySelector('.cal-grid'),t=today();
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);if(i>=35&&d.getMonth()!==m)break;const key=ymd(d),bs=by[key]||[];
    const c=document.createElement('button');c.type='button';c.className='cal-c'+(d.getMonth()!==m?' out':'')+(key===t?' today':'')+(key===calSel?' sel':'')+(d.getDay()===0?' sun':'')+(bs.length?' has':'');
    if(bs.length){const top=[...bs].reverse().find(b=>b.front)||bs[bs.length-1];
      // several books on one day lie on one another, fronts showing, the newest on top; a small "2권" says how many
      if(bs.length>1){const pile=[top,...[...bs].reverse().filter(b=>b!==top)].slice(0,3),st=document.createElement('span');st.className='cal-pile';st.style.setProperty('--k',pile.length-1);st.style.setProperty('--s',pile.length>2?.68:.76);
        for(let i=pile.length-1;i>=0;i--){const th=thumb(pile[i]);th.style.setProperty('--i',pile.length-1-i);st.append(th)}c.append(st);
        const n=document.createElement('i');n.className='cal-cnt';n.textContent=bs.length+'권';st.lastElementChild.append(n)}
      else c.append(thumb(top));if(bs.some(b=>b.status==='done')){const k=document.createElement('i');k.className='cal-ok';k.innerHTML=PH.check;c.append(k)}}
    const n=document.createElement('span');n.className='cal-dn';n.textContent=d.getDate();c.append(n);c.setAttribute('aria-label',`${d.getMonth()+1}월 ${d.getDate()}일${bs.length?` · ${bs.length}권`:''}`);
    c.onclick=()=>{calSel=key;if(d.getMonth()!==m){calMonth=new Date(d.getFullYear(),d.getMonth(),1)}renderCal()};grid.append(c)}
  const day=cal.querySelector('.cal-day'),bs=by[calSel]||[],sd=new Date(calSel+'T00:00:00');
  day.innerHTML=`<div class="cal-dh"><b>${sd.getMonth()+1}월 ${sd.getDate()}일 ${'일월화수목금토'[sd.getDay()]}요일</b><span>${bs.length?bs.length+'권':''}</span></div>`;
  if(!bs.length){const e=document.createElement('p');e.className='cal-empty';e.textContent='이날 꽂거나 다 읽은 책이 없어요';day.append(e)}
  for(const b of bs){const card=document.createElement('button');card.type='button';card.className='cal-card';card.append(thumb(b,'big'));
    const tx=document.createElement('span');tx.className='cal-tx';tx.innerHTML='<b></b><small class="a"></small><span class="chips"></span>';tx.querySelector('b').textContent=b.title||'';
    tx.querySelector('.a').textContent=b.auth?`${b.auth} 지음`:'';tx.querySelector('.a').hidden=!b.auth;const ch=tx.querySelector('.chips');const st=b.status||'todo';
    ch.innerHTML=`<i class="st ${st}">${st==='done'?'완독':st==='reading'?'읽는 중':'꽂은 날'}</i>`+(b.pages?`<i>${b.pages}쪽</i>`:'')+(b.quotes&&b.quotes.length?`<i>문장 ${b.quotes.length}개</i>`:'');
    card.append(tx);card.insertAdjacentHTML('beforeend',pi('caret-right','chev'));card.onclick=()=>openBook(b,bookButtons[b.id]);day.append(card)}}
// a change in the open book shows up when the calendar is next drawn; closing the book redraws it
{const _c=$('close').onclick;$('close').onclick=function(e){const r=_c&&_c.call(this,e);if(!cal.hidden)setTimeout(renderCal,50);return r}}
window.RWREAD={rd,dayOf,renderCal,markShelf,paintRead};
})();
