
// ===== v166 — one diary, several people; answers under what they wrote; whose day it was =====
// 사용자(12월 29일 16:03): "에어드랍으로 여러명이서 같이 공유 하는거지 받은건 그 사람과 공유만 가능하고 따로 보낼 수 없고 다른 사람에게는 그 주인이 다른 사람에게 공유하면 그사람과 다른 사람까지 공유가
//   가능하도록?" / "받은 일기장 글 밑에는 답글을 달 수 있더록 해주면 좋을듯 스티커나 사진 그림 추가로 넣을 수 있도록" / (16:42) "달력에 누가 썼는지도 마킹 되면 좋겠네"
// Whoever makes a diary may ask others into it. They all have the same diary then; each phone keeps its own copy, and what is sent adds what the other copy does not have
// yet (also what a third one wrote: nobody has to be met twice). Two kinds of file:
//   in   from the maker only. It carries the diary's key: whoever opens it writes in it from then on.
//   we   from anyone who has that key, sealed with it. A phone without it cannot open it, so only the maker brings in new people.
// The key is a P-256 key made for the one diary; a file is sealed with AES-GCM under what it agrees on with itself (HKDF), with the diary and its maker bound in: the same
// arithmetic as between two (src/v70.js), nothing new to declare. b.diary.share = {id,owner,ownerName,gk:{sk,pub},people:[{id,name,t,k}],asked,ph}; k: has shown to have the key.
// b.diary.answers = [{id,re,at,text,stickers,by,byName,edited}], beside the entries, so that everything that counts pages stays as it was.
// b.diary.gone = [{id,by,at}]: what its writer has taken out goes from the other copies as well.
// Two people may share any diary. With a third it asks for the unlimited pass (that is what he chose: "그래 그렇게 하고").
(()=>{
if(typeof importDiary!=='function'||typeof v38Entries!=='function'||!window.RWLOCK||!RWLOCK.lock||!window.RWSTK)return;
PH['arrow-bend-down-right']=PH['arrow-bend-down-right']||'<svg aria-hidden="true" viewBox="0 0 256 256" fill="currentColor"><path d="M232.49,176.49l-48,48a12,12,0,0,1-17-17L195,180H128A108.12,108.12,0,0,1,20,72a12,12,0,0,1,24,0,84.09,84.09,0,0,0,84,84h67l-27.52-27.51a12,12,0,0,1,17-17l48,48A12,12,0,0,1,232.49,176.49Z"/></svg>';   // (Phosphor, as the others)
const $i=i=>document.getElementById(i),te=new TextEncoder(),td=new TextDecoder(),{lock,b64,unb64,ready}=RWLOCK,esc=dyEsc,now=()=>Date.now();
const N20=x=>String(x??'').replace(/\s+/g,' ').trim().slice(0,20),S40=x=>String(x??'').slice(0,40),A=x=>Array.isArray(x)?x:[];
const shr=b=>b&&b.diary&&!b.diary.journal&&b.diary.share||null,byOf=(b,e)=>e.by||shr(b)?.owner||ME;

// ---------- who writes in it, in the order they came; everyone has a colour ----------
// 사용자(16:51): "그럼 색상도 지정할 수 있게 해줘 그리고 색상은 몇개까지 저렇게 보여줘? 그리고 만약 별명이 길어도 문제없나?" / (16:54) "색상은 지정보다 커스텀 가능하게가 좋지
//   않겠어?" Any colour one likes, twelve of them at hand; eight people at most (a day they all wrote on is still to be read as eight parts of one disc). h: the colour
// somebody chose himself (one of the twelve, or #rrggbb), ht: when; it goes along with what he sends. Without a choice it is the one of his place in the row, or the first
// that is free. Each of the twelve is there twice, for a light page and for a dark one. A colour of one's own is taken as it is for discs; as ink for a name it is let
// down until it can be read on the paper (4.5 to 1), and the figures on a disc are light or dark, whichever is told from it better.
const TW=[["#8f4a08","#f0b45c"],["#1c6c72","#6fc9cc"],["#7b3a79","#d9a0d6"],["#2f5aa8","#93b7f5"],["#3b6f31","#9bd08d"],["#a5383a","#f2a19b"],["#75600f","#dcc766"],["#4c4f58","#b9bec9"],["#b3306b","#f79ac0"],["#5d45b5","#b5a3f7"],["#176f9f","#7cc8ee"],["#b04a10","#f7a273"]],HUES=TW.length,CROWD=8;
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},far=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const toward=(h,t,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+parseInt(t.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const readable=(h,paper,to)=>{let k=0,c=h;while(k<.9&&far(c,paper)<4.5){k+=.06;c=toward(h,to,k)}return c},SK=new Map();
// how a person looks: --p for discs and dots, --i for his name on light paper, --l on dark; --q: a colour of his own, for the dot on the first page
const skin=p=>{const c=p.c;if(SK.has(c))return SK.get(c);const s=typeof c==='string'?`--p:${c};--q:${c};--i:${readable(c,'#f3ead6','#000000')};--l:${readable(c,'#2a2c33','#ffffff')}`:`--p:var(--c${c});--i:${TW[c][0]};--l:${TW[c][1]}`;SK.set(c,s);return s};
const paintOf=c=>typeof c==='string'?c:`var(--c${c})`,dark=()=>document.documentElement.dataset.theme!=='light',flat=c=>typeof c==='string'?c:TW[c][dark()?1:0];
function folk(b){const s=shr(b),L=new Map(),add=(id,name,t,k,h)=>{if(!id)return;const p=L.get(id);if(!p)L.set(id,{id,name:N20(name),t:+t||0,k:!!k,h});else{if(name&&!p.name)p.name=N20(name);p.k=p.k||!!k;if(+t<p.t)p.t=+t;if(h!=null)p.h=h}};
  if(!s)return [{id:ME,name:N20(myName()),t:0,c:hue(b.diary.hue)??0,me:true}];add(s.owner,s.ownerName,0,1);for(const p of A(s.people))add(p.id,p.name,p.id===s.owner?0:p.t||1,p.k,hue(p.h));if(s.pair)add(s.pair,s.pairName,1);
  for(const e of [...b.diary.entries,...A(b.diary.answers)])if(e.by&&!L.has(e.by))add(e.by,e.byName,e.edited||Date.parse(e.at)||now());if(!L.has(ME))add(ME,myName(),9e15);if(hue(b.diary.hue)!=null)L.get(ME).h=b.diary.hue;
  const P=[...L.values()].sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1));const U=new Set();for(const p of P)if(p.h!=null&&!U.has(p.h))U.add(p.c=p.h);P.forEach((p,i)=>{if(p.c==null){p.c=i<HUES&&!U.has(i)?i:[...Array(HUES).keys()].find(x=>!U.has(x))??i%HUES;U.add(p.c)}p.me=p.id===ME;if(p.me)p.name=N20(myName())||p.name});return P}
const hue=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h)?h.toLowerCase():typeof h==='number'&&Number.isInteger(h)&&h>=0&&h<HUES?h:null,cut=(t,n)=>[...t].length>n?[...t].slice(0,n-1).join('').trimEnd()+'…':t;
const others=b=>folk(b).filter(p=>!p.me),shared=b=>{const s=shr(b);return !!s&&(!!b.diary.received||!!s.asked||others(b).length>0)};
const face=(b,id)=>folk(b).find(p=>p.id===id)||{c:0,name:''},called=p=>p.name||(p.me?say('나'):say('친구')),say=t=>typeof RWLANG!=='undefined'&&RWLANG!=='ko'&&window.RWSAY?RWSAY(t):t;
function meet(s,id,name,k,t){if(!s.people)s.people=[];let p=s.people.find(p=>p.id===id);if(!p)s.people.push(p={id,name:N20(name),t:t||now(),k:0});if(name)p.name=N20(name);if(k)p.k=1;if(t&&t<p.t)p.t=t;return p}
const may=b=>!!b&&!b.diary.journal&&(!b.diary.received||canExchange(b));
{const o=canExchange;canExchange=function(b){const s=shr(b);return s&&s.gk?isDiary(b):o.apply(this,arguments)}}

// ---------- under an entry: what the others said to it ----------
const under=(b,id)=>A(b.diary.answers).filter(a=>a.re===id).sort((x,y)=>x.at<y.at?-1:x.at>y.at?1:x.id<y.id?-1:1);
const homes=()=>{const L=[];if(DV.b&&A(DV.b.diary.answers).length)L.push(DV.b);for(const b of books)if(b!==DV.b&&!b.gone&&b.diary&&A(b.diary.answers).length)L.push(b);return L};
RWSTK.hooks.also=e=>{for(const b of homes()){const L=under(b,e.id);if(L.length)return L.map(a=>{const p=face(b,byOf(b,a));return {id:a.id,name:cut(called({...p,name:p.name||a.byName}),12),skin:skin(p),text:a.text||'',pics:RWSTK.picsOf(a)}})}return []};
// the name over an entry; and, where several write, the button under it
RWSTK.hooks.by=e=>{const b=DV.b;if(!b)return '';const mine=byOf(b,e)===ME;if(!shared(b)&&(mine||!e.byName))return '';const p=face(b,byOf(b,e)),n=called({...p,name:p.name||e.byName||''});return `<span class="dy-by pc" style="${skin(p)}${b.diary.term?`;font-size:${fitName(b,e,n).f}px`:''}">${esc(n)}</span>`};
// (a long name is written smaller, then cut; where the date itself is long, as it is in many languages, that gives way first)
const pen=document.createElement('canvas').getContext('2d'),wide=(t,f)=>{pen.font=`${f}px ${FONTS[fontKey(LS)].fam}`;return pen.measureText(t).width};
function fitName(b,e,n){const d=say(RWDATED.long(RWDATED.dayOf(e))),W=DY.PW-DY.PAD*2;let dh=21;while(dh>13&&wide(d,dh)>W-Math.min(84,wide(n,12)+12))dh-=.5;const room=W-wide(d,dh)-14;let f=Math.min(17,dh*.82);while(f>11&&wide(n,f)>room)f-=.5;return {dh,f}}
RWSTK.hooks.dh=e=>{const b=DV.b;if(!b||!b.diary.term||!shared(b))return '';const p=face(b,byOf(b,e)),{dh}=fitName(b,e,called({...p,name:p.name||e.byName||''}));return dh<21?` style="--dh:${dh}px"`:''};
RWSTK.hooks.foot=p=>{const b=DV.b;return b&&p.e&&(p.part||1)===(p.parts||1)&&shared(b)&&may(b)?`<button type="button" class="dy-ans">${PH['arrow-bend-down-right']||''}<span>답글</span></button>`:''};

{const o=pageHTML;pageHTML=function(p){const h=o.apply(this,arguments),b=DV.b;if(!p||p.kind!=='title'||!shared(b))return h;const P=folk(b);if(P.length<2)return h;const i=h.lastIndexOf('</div></div>');return i<0?h:h.slice(0,i)+`<p class="dy-folk" data-own="1">${P.map(q=>`<span class="pc" style="${skin(q)}"><i></i><b>${esc(called(q))}</b></span>`).join('')}</p>`+h.slice(i)}}

// ---------- a tap on a page ----------
// (answers true where it has done something: src/v98.js and, for a phone asked for less motion, the base page)
function tap(t){const b=DV.b;if(!b||!t.closest)return false;const pg=t.closest('[data-entry]'),e=pg&&b.diary.entries.find(x=>x.id===pg.dataset.entry);if(!e)return false;
  if(t.closest('.dy-ans')){answer(e);return true}const re=t.closest('.dy-re');if(re){const a=A(b.diary.answers).find(a=>a.id===re.dataset.re);if(a&&byOf(b,a)===ME){answer(e,a);return true}return false}
  if(byOf(b,e)===ME&&may(b)){openEditor(e);return true}return false}
// ---------- writing one ----------
function answer(e,a){const b=DV.b;if(!may(b))return;const p=folk(b).find(p=>p.me);openEditor(a||null,{under:e,name:cut(called(p),12),skin:skin(p),own:new Set(A(a&&a.stickers).map(s=>s.id))});if($i('diaryEdit').hidden)return;
  $i('diaryEdit').querySelector('.dy-top h3').textContent='답글 쓰기';$i('deText').placeholder='답글';$i('deDate').value=e.day||new Date(e.at).toISOString().slice(0,10);deDateShow();$i('deDate').disabled=true;$i('deDelete').textContent='삭제';$i('deDelete').hidden=!a}
{const o=openEditor;openEditor=function(e,re){$i('deDate').disabled=false;$i('deDelete').textContent='일기 삭제';if(!re)$i('deText').placeholder=DV.b&&DV.b.diary.journal?'독후감':'오늘의 일기';return o.apply(this,arguments)}}
const show=(b,e)=>{dvBuild();const i=DV.pages.reduce((m,p,k)=>p.e===e?k:m,-1);dvShow(i<0?Math.min(DV.vi,DV.views.length-1):viewOfPage(i))};
{const o=$i('deSave').onclick;$i('deSave').onclick=async function(){const re=RWSTK.ED.re;if(!re)return o.apply(this,arguments);const b=DV.b,a=DE.e,text=$i('deText').value.replace(/\s+$/,'');if(!text&&!RWSTK.count()){$i('diaryEdit').hidden=true;return}
  a.text=text;RWSTK.keep(a);a.re=re.under.id;a.by=ME;a.byName=N20(myName());a.edited=now();if(DE.isNew){a.at=new Date().toISOString();delete a.day;(b.diary.answers=A(b.diary.answers)).push(a)}
  await saveBook(b);$i('diaryEdit').hidden=true;show(b,re.under)}}
const bury=(b,e)=>{if(!shr(b))return;const G=b.diary.gone=A(b.diary.gone);G.push({id:e.id,by:byOf(b,e),at:now()});if(G.length>800)G.splice(0,G.length-800)};
{const o=$i('deDelete').onclick;$i('deDelete').onclick=async function(){const re=RWSTK.ED.re,b=DV.b,e=DE.e;
  if(re){if(!await askConfirm('이 답글을 삭제할까요?','삭제'))return;b.diary.answers=A(b.diary.answers).filter(a=>a!==e);bury(b,e);await saveBook(b);$i('diaryEdit').hidden=true;show(b,re.under);return}
  await o.apply(this,arguments);if(b&&!b.diary.entries.includes(e)){bury(b,e);if(b.diary.answers)b.diary.answers=b.diary.answers.filter(a=>a.re!==e.id);await saveBook(b)}}}

// ---------- on its way out ----------
const out=(b,list,ph)=>list.map(e=>{const st=A(e.stickers),d=st.filter(s=>s.d),p=face(b,byOf(b,e)),r={id:e.id,at:e.at,...(e.day?{day:e.day}:{}),...(e.re?{re:e.re}:{}),text:e.text||'',drawing:e.drawing||null,by:byOf(b,e),byName:p.name||e.byName||'',edited:e.edited||0,stickers:ph?st:d};if(e.np||!ph&&d.length<st.length)r.np=1;return r});
const crowd=b=>folk(b).filter(p=>p.t<8e15||p.me).map(p=>({id:p.id,name:p.name,t:p.t<8e15?p.t:now(),k:p.k||p.me?1:0,...(p.h!=null?{h:p.h,ht:p.me?+b.diary.hueAt||1:+(A(shr(b)?.people).find(q=>q.id===p.id)||{}).ht||1}:{})}));
const box=s=>({sk:s.gk.sk,their:s.gk.pub,salt:b64(te.encode('readwood-diary/'+s.id)),info:b64(te.encode('group-v4')),aad:b64(te.encode(['rw-diary-4',s.id,s.owner].join('|')))});
const anyPhoto=b=>[...b.diary.entries,...A(b.diary.answers)].some(e=>A(e.stickers).some(s=>!s.d));
async function give(b,kind,ph,said){const d=b.diary,name=N20(myName());await ready;let s=d.share;if(!s)s=d.share={id:dyUid()+dyUid(),owner:ME,ownerName:name,pair:null,pairName:'',pairKey:null};
  if(said)s.ph=ph?1:0;   // (with or without photos: as it was last said for this diary; unsaid, with them if there are any)
  const own=s.owner===ME;if(own){s.ownerName=name||s.ownerName;s.ownerKey=RWLOCK.pub();if(!s.gk){const k=await lock({op:'key',sk:''});s.gk={sk:k.sk,pub:k.pub}}}if(!s.gk)return false;
  if(s.pair)meet(s,s.pair,s.pairName,0,2);const me=folk(b).find(p=>p.me);meet(s,ME,name,1,own?1:me.t<8e15?me.t:now());await saveBook(b);
  const P={title:b.title,style:styleOf(b),color:b.color,...(d.term?{term:{from:d.term.from,to:d.term.to}}:{}),entries:out(b,d.entries,ph),answers:out(b,A(d.answers),ph),gone:A(d.gone),people:crowd(b),...(own?{faces:await RWLOCK.facesFor(b,ph)}:{})};
  const card={sai:'diary',v:4,kind,from:{id:ME,name},share:{id:s.id,owner:s.owner,ownerName:s.ownerName},sentAt:new Date().toISOString()};
  if(kind==='in')Object.assign(card,{key:{...s.gk}},P);else{const r=await lock({op:'seal',...box(s),data:b64(te.encode(JSON.stringify(P)))});card.box={iv:r.iv,ct:r.data}}
  const ok=await RWLOCK.shareFile(card,b.title);if(ok&&kind==='in'&&own){s.asked=(s.asked||0)+1;await saveBook(b)}return ok}
sendDiary=(b,ph)=>give(b,others(b).length&&others(b).every(p=>p.k)?'we':shr(b)&&shr(b).owner!==ME?'we':'in',ph);

// ---------- the sheet: who it goes to ----------
const old=openSendSheet,row=document.createElement('div');row.className='ss-folk';row.id='ssFolk';$i('ssWho').after(row);const hint=document.createElement('p');hint.className='ss-new';hint.id='ssNew';$i('ssOther').after(hint);
openSendSheet=function(b){const s=shr(b);if(b.diary.received&&!(s&&s.gk))return old.apply(this,arguments);   // (one that came before there were keys for several: the way back to its maker is as it was)
  old.apply(this,arguments);const own=!s||s.owner===ME,O=others(b),wait=own&&!O.length&&!!(s&&s.asked),kind=!own||O.length&&O.every(p=>p.k)?'we':'in',ph=$i('ssPhotos');
  $i('ssName').value=myName();ph.closest('.ss-tog').hidden=false;ph.checked=s&&s.ph!=null?!!s.ph:anyPhoto(b);ph.onchange=()=>{touched=true};let touched=false;
  $i('ssWho').textContent=!own?`${s.ownerName||'보낸 분'}님에게 받은 일기장입니다. 함께 쓰는 사람에게만 보낼 수 있습니다.`:wait?'아직 답장이 없습니다. 같은 사람에게 다시 보낼 수 있습니다.':O.length?'함께 쓰는 사람에게 새 글과 답글을 보냅니다.':'받은 사람과 함께 쓰는 일기장이 됩니다.';
  row.innerHTML=legend(b);at=b;
  $i('ssLock').lastChild.textContent=kind==='we'?'잠가서 보냅니다. 함께 쓰는 사람의 기기에서만 열립니다.':'받은 사람은 글과 답글을 쓸 수 있습니다. 새 사람은 만든 사람만 초대할 수 있습니다.';
  $i('ssGo').textContent=wait?'다시 보내기':O.length?'함께 쓰는 사람에게 보내기':'보내기';const more=own&&(wait||O.length>0),full=!RWSHOP.all,most=folk(b).length>=CROWD;$i('ssOther').hidden=!more;$i('ssOther').textContent='새 사람 초대';$i('ssOther').disabled=most;
  hint.hidden=!more;hint.innerHTML=(most?[`최대 ${CROWD}명까지 함께 쓸 수 있습니다`]:[...(full?['셋 이상은 무제한 이용권에서 함께 쓸 수 있습니다.']:[]),'새 사람은 지금까지 쓴 글을 모두 보게 됩니다.']).map(t=>`<span>${t}</span>`).join(' ');
  const run=async k=>{try{localStorage.setItem('sai-myname',N20($i('ssName').value))}catch(e){}$i('sendSheet').hidden=true;await give(b,k,ph.checked,touched)};
  $i('ssGo').onclick=()=>run(kind);$i('ssOther').onclick=async()=>{if(!RWSHOP.all&&!await RWSHOP.more())return;run('in')}};

// ---------- what comes in ----------
const KEY=k=>k&&typeof k.sk==='string'&&typeof k.pub==='string'&&/^[A-Za-z0-9+/]{43}=$/.test(k.sk)&&/^[A-Za-z0-9+/]{86,88}={0,2}$/.test(k.pub)?{sk:k.sk,pub:k.pub}:null;
const PIC=s=>typeof s==='string'&&s.length<4e6&&okImg(s);
const words=(list,re)=>{const src=A(list).slice(0,2000),r=v38Entries(src);r.forEach((e,i)=>{const s=src[i]||{};if(re)e.re=S40(s.re);if(s.np)e.np=1;e.by=S40(e.by);e.byName=N20(e.byName);if(!/^[\w-]{1,40}$/.test(e.id))e.id=dyUid()});return r.filter(e=>e.by&&(!re||e.re))};
function blend(b,P,from){const d=b.diary,s=d.share,n={add:0,mod:0,ans:0};for(const p of A(P.people).slice(0,60))if(p&&p.id){const q=meet(s,S40(p.id),N20(p.name),p.k,+p.t||undefined);if(hue(p.h)!=null&&(+p.ht||0)>(q.ht||0)){q.h=hue(p.h);q.ht=+p.ht}}meet(s,from.id,from.name,1);
  const G=new Map(A(d.gone).map(g=>[g.id,g]));for(const g of A(P.gone).slice(0,1200)){if(!g||typeof g.id!=='string'||!g.by)continue;const q={id:S40(g.id),by:S40(g.by),at:+g.at||0};if(!G.has(q.id))G.set(q.id,q)}
  const mix=(mine,list,key)=>{const by=new Map(mine.map(e=>[e.id,e]));for(const e of list){const g=G.get(e.id),o=by.get(e.id);if(g&&g.by===e.by&&g.at>=(e.edited||0))continue;
      if(!o){mine.push(e);by.set(e.id,e);if(key)n.ans++;else n.add++;continue}
      if(byOf(b,o)!==e.by||e.by===ME)continue;                                   // only the writer changes what is his, and mine is as it is here
      const newer=(e.edited||0)>(o.edited||0),late=!newer&&(e.edited||0)===(o.edited||0)&&o.np&&!e.np;if(!newer&&!late)continue;
      // (sent without its photos: those that are here stay)
      const had=A(o.stickers).filter(x=>!x.d);for(const k of ['text','drawing','at','day','edited','byName','re'])if(e[k]!==undefined)o[k]=e[k];o.stickers=e.np&&had.length?[...A(e.stickers),...had]:A(e.stickers);if(e.np&&!had.length)o.np=1;else delete o.np;if(newer)n.mod++}
    return mine.filter(e=>{const g=G.get(e.id);return !(g&&g.by===byOf(b,e)&&g.by!==ME&&g.at>=(e.edited||0))})};
  d.entries=mix(d.entries,words(P.entries));d.answers=mix(A(d.answers),words(P.answers,true),true);d.gone=[...G.values()].slice(-800);if(!d.answers.length)delete d.answers;if(!d.gone.length)delete d.gone;return n}
function dress(b,P){const f=P.faces||{};for(const k of ['front','spine','back'])if(PIC(f[k]))b[k]=f[k];if(P.title)b.title=String(P.title).slice(0,24);if(/^#[0-9a-f]{6}$/i.test(P.color||''))b.color=P.color;const t=window.RWDATED&&RWDATED.cleanTerm(P.term);if(t)b.diary.term=t;b.diary.style=styles(P.style)}
const styles=x=>({font:FONTS[x?.font]?x.font:'maru',paper:PAPER[x?.paper]?x.paper:'cream',...(x?.line?{line:1}:{})});
const told=(b,n)=>showToast(n.add&&n.ans?`'${b.title}': 새 일기 ${n.add}편, 답글 ${n.ans}개`:n.ans?`'${b.title}': 답글 ${n.ans}개`:n.add||n.mod?`'${b.title}': 새 일기 ${n.add}편${n.mod?`, 수정 ${n.mod}편`:''}`:`'${b.title}': 새 일기 없음`,2800);
const again=b=>{if(DV.b!==b||$i('diaryView').hidden)return;const v=DV.views[DV.vi]||[0],p=DV.pages[v[0]],e=p&&p.e;typeFinish();dvBuild();const i=e?DV.pages.findIndex(q=>q.e===e&&(q.part||1)===(p.part||1)):p&&p.kind==='day'?DV.pages.findIndex(q=>q.kind==='day'&&q.day===p.day||q.e&&(q.e.day===p.day)):v[0];dvShow(i<0?Math.min(DV.vi,DV.views.length-1):viewOfPage(i))};
const imp=importDiary;importDiary=async function(file){let c;try{c=JSON.parse(await file.text())}catch(e){return imp.apply(this,arguments)}if(!c||c.sai!=='diary'||c.v!==4)return imp.apply(this,arguments);
  try{await ready;const sh={id:String(c.share?.id||'').slice(0,80),owner:S40(c.share?.owner),ownerName:N20(c.share?.ownerName)},from={id:S40(c.from?.id),name:N20(c.from?.name)};if(!sh.id||!sh.owner||!from.id)throw new Error('head');
    const ex=liveBooks().find(b=>isDiary(b)&&b.diary.share&&b.diary.share.id===sh.id&&b.diary.share.owner===sh.owner&&(sh.owner!==ME||!b.diary.received));let P=c;
    // (one I made and sent, or saved as a file: of use only where the diary itself is gone from the shelf. Then it comes back as mine)
    const sent=from.id===ME;if(sent&&(ex||c.kind!=='in'||sh.owner!==ME)){showToast('내가 보낸 일기장입니다',2000);return}
    if(c.kind==='we'){if(!ex||!ex.diary.share.gk){showToast('만든 사람에게 먼저 받아야 하는 일기장입니다',3000);return}
      try{P=JSON.parse(td.decode(unb64((await lock({op:'open',...box(ex.diary.share),iv:String(c.box?.iv||''),data:String(c.box?.ct||'')})).data)))}catch(e){showToast('잠긴 일기장을 열지 못했습니다',2600);return}}
    else{if(from.id!==sh.owner)throw new Error('only its maker brings in new people');if(!KEY(c.key))throw new Error('key')}
    if(ex&&!folk(ex).some(p=>p.id===from.id)&&folk(ex).length>=CROWD){showToast(`최대 ${CROWD}명까지 함께 쓸 수 있습니다`,2800);return}
    // a third one in my diary asks for the pass; nothing of what came is lost, it can be sent again
    if(!sent&&sh.owner===ME&&!RWSHOP.all&&!others(ex).some(p=>p.id===from.id)&&others(ex).length>=1&&!await RWSHOP.more()){showToast('셋 이상은 무제한 이용권에서 함께 쓸 수 있습니다.',3000);return}
    if(ex){const s=ex.diary.share;if(c.kind==='in')s.gk=KEY(c.key);if(from.id===s.owner&&from.name)s.ownerName=from.name;const n=blend(ex,P,from);if(from.id===s.owner&&s.owner!==ME)dress(ex,P);meet(s,ME,myName(),1);await saveBook(ex);
      if(DV.b===ex)again(ex);else{render();fitTitles();placeDom();RWLOCK.spot(ex)}told(ex,n);return}
    const color=/^#[0-9a-f]{6}$/i.test(P.color||'')?P.color:'#6d3b2a',f=P.faces||{},plain={bg:color,img:null,title:true},t=window.RWDATED&&RWDATED.cleanTerm(P.term);
    const rec={uid:dyUid(),title:String(P.title||'일기장').slice(0,24),color,ink:dyInk(color),width:DY.W,height:DY.H,spine:PIC(f.spine)?f.spine:null,front:PIC(f.front)?f.front:null,back:PIC(f.back)?f.back:null,added:Date.now(),note:'',
      diary:{faces:{front:{...plain},spine:{...plain},back:{...plain,title:false}},entries:[],...(t?{term:sent?{...t,cap:RWDATED.days(t.from,t.to)}:t}:{}),share:{id:sh.id,owner:sh.owner,ownerName:from.name||sh.ownerName,gk:KEY(c.key),people:[],...(sent?{ownerKey:RWLOCK.pub(),asked:1}:{})},received:sent?null:{at:c.sentAt||null,received:new Date().toISOString(),from:from.name||sh.ownerName||''},style:styles(P.style)}};
    blend({diary:rec.diary},P,from);meet(rec.diary.share,ME,myName(),1);if(await RWLOCK.shelve(rec))showToast(sent?'복원했습니다':`'${rec.title}' 일기장을 받았습니다`,2800)}
  catch(e){console.error(e);showToast('일기장 파일을 열지 못했습니다',2200)}};

// ---------- whose day it was ----------
// A day somebody has written on is a disc in his colour; two share it by halves, three by thirds. (src/v108.js asks for it: the strip under the book and the month.)
const wash=C=>C.length<2?paintOf(C[0]):C.length===2?`linear-gradient(90deg,${paintOf(C[0])} 50%,${paintOf(C[1])} 50%)`:`conic-gradient(from -${(180/C.length).toFixed(1)}deg,${C.map((c,i)=>`${paintOf(c)} ${(i*100/C.length).toFixed(2)}% ${((i+1)*100/C.length).toFixed(2)}%`).join(',')})`;
// the figures of the day: light or dark, by the part they are told from worst; between light and dark parts a rim helps
const figure=C=>{const F=C.map(flat),w=Math.min(...F.map(c=>far(c,'#ffffff'))),d=Math.min(...F.map(c=>far(c,'#1d1206'))),on=w>=Math.min(4,d)?'#fff':'#1d1206';return {on,rim:Math.max(w,d)<3.2?on==='#fff'?'0 0 2px #000b,0 0 3px #0008':'0 0 2px #fffb,0 0 3px #fff8':'none'}};
function days(b){if(!shared(b)&&hue(b.diary.hue)==null)return null;const P=folk(b),C=new Map(P.map(p=>[p.id,p])),m={};for(const e of b.diary.entries){const d=RWDATED.dayOf(e),p=C.get(byOf(b,e));if(p)(m[d]=m[d]||new Set()).add(p.id)}const o={};for(const d in m){const L=P.filter(p=>m[d].has(p.id)),C=L.map(p=>p.c),f=figure(C);o[d]={bg:wash(C),on:f.on,rim:f.rim,css:`--w:${wash(C)};--wi:${f.on};--wr:${f.rim}`,who:L.map(called).join(', ')}}return o}
// The names with their colours; one's own is a button, and under it lie the colours to choose from.
const DOWN='<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z"/></svg>';
const names=b=>{const P=folk(b),many=shared(b)&&P.length>1;return P.map(p=>p.me?`<button type="button" class="wc-me pc" style="${skin(p)}" aria-expanded="false" aria-label="${esc(say('내 색 고르기'))}"><i></i><b>${esc(many?called(p):say('내 색'))}</b>${DOWN}</button>`:`<span class="pc" style="${skin(p)}"><i></i><b>${esc(called(p))}</b></span>`).join('')};
const legend=b=>b.diary.journal?'':`<div class="dc-who" data-own="1">${names(b)}</div>`;
const dots=b=>{const P=folk(b),me=P.find(p=>p.me).c,no=new Set(P.filter(p=>!p.me).map(p=>p.c));return `<div class="wc-dots" role="radiogroup" data-own="1">${Array.from({length:HUES},(_,c)=>`<button type="button" class="wc-dot pc" style="${skin({c})}" role="radio" data-c="${c}" aria-checked="${c===me}" aria-label="${c+1} / ${HUES}"${no.has(c)?' disabled':''}><i>${c===me?PH.check||'':''}</i></button>`).join('')}<label class="wc-any${typeof me==='string'?' on':''}" style="${skin({c:me})}"><i style="color:${figure([me]).on}">${typeof me==='string'?PH.check||'':''}</i><b>${esc(say('다른 색'))}</b><input type="color" value="${typeof me==='string'?me:TW[me][0]}" aria-label="${esc(say('다른 색'))}"></label></div>`};
let at=null;const whose=el=>el.closest('#sendSheet')?at:DV.b;
document.addEventListener('click',async e=>{const m=e.target.closest&&e.target.closest('.wc-me,.wc-dot');if(!m)return;const b=whose(m);if(!b)return;
  if(m.classList.contains('wc-me')){const w=m.closest('.dc-who'),n=w.nextElementSibling,on=n&&n.classList.contains('wc-dots');if(on)n.remove();else w.insertAdjacentHTML('afterend',dots(b));m.setAttribute('aria-expanded',String(!on));return}
  const box=m.closest('.wc-dots');choose(b,+m.dataset.c,box.previousElementSibling);box.outerHTML=dots(b);await saveBook(b)});
// (the phone's own board of colours: what is touched there is seen here at once, and kept when the board closes)
for(const ev of ['input','change'])document.addEventListener(ev,e=>{const x=e.target;if(!x.matches||!x.matches('.wc-any input'))return;const b=whose(x),h=hue(x.value);if(!b||h==null)return;const box=x.closest('.wc-dots'),L=x.closest('.wc-any');choose(b,h,box.previousElementSibling);
  if(ev==='input'){for(const d of box.querySelectorAll('.wc-dot')){d.setAttribute('aria-checked','false');d.firstElementChild.innerHTML=''}L.classList.add('on');L.style.cssText=skin({c:h});L.firstElementChild.style.color=figure([h]).on;L.firstElementChild.innerHTML=PH.check||'';return}
  box.outerHTML=dots(b);saveBook(b)});
function choose(b,c,w){b.diary.hue=c;b.diary.hueAt=now();const s=shr(b);if(s){const p=meet(s,ME,myName(),1);p.h=c;p.ht=b.diary.hueAt}
  w.innerHTML=names(b);w.querySelector('.wc-me').setAttribute('aria-expanded','true');
  const D=days(b);for(const x of document.querySelectorAll('.dc-c.w,.dv-d.w'))if(D&&D[x.dataset.d])x.style.cssText=D[x.dataset.d].css;if(DV.b===b&&!DV.turning){typeFinish();DV.keepWritten=true;dvRender(DV.vi);DV.keepWritten=false}}
window.RWWE={HUES,CROWD,skin,figure,choose,folk,others,shared,tap,answer,give,days,legend,called,face,under,again,mine:id=>{const e=DV.b&&DV.b.diary.entries.find(x=>x.id===id);return !!e&&byOf(DV.b,e)===ME&&may(DV.b)}};
})();
