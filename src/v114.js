// ===== v165 — iCloud 백업 =====
// 사용자(12월 29일 13:57): "근데 앱을 지우면 다 사라지잖아 자체 코드 복원 그런거 넣으면 신경쓸게 더 많아지나?" / "실수로 삭제를 할 수도 있잖아" / (14:19) "그렇게 해줘 넣어도 될꺼 같은데".
// A second copy of everything on the shelf in the reader's own iCloud, kept by itself (the files: CloudBackup.swift). What goes there is what is stored on the phone:
// books, notes, kept sentences, photos one took, diaries, the places on the shelf, the settings. No cover of a shop: none is stored here either.
// How nothing gets lost:
//  · every install writes to a folder of its own, so a phone that has not heard of a backup yet cannot write over it;
//  · a record leaves the backup only when it was deleted by hand, never because it is missing;
//  · restoring adds what is not there and leaves alone what is; cut off half way, it goes on at the next start.
(()=>{
const $i=i=>document.getElementById(i),get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},nap=ms=>new Promise(r=>setTimeout(r,ms)),KEY='rw-bk',app=typeof SAI_APP!=='undefined'&&SAI_APP;
// what is made again by itself, belongs to this phone, or was only for testing
const SKIP=/^(rw-(bk|thumbs|tints|lasterr|lastshot|shop|still-off|icon|wait|samples|shelf149|feel)|sai-(testlog|test-|a2hs|sam$|seed-|unlock))/;
let side=app&&window.Capacitor&&Capacitor.nativePromise?o=>Capacitor.nativePromise('BookScan','cloud',o):null;
const _set=Storage.prototype.setItem,_rem=Storage.prototype.removeItem,raw=(k,v)=>{try{_set.call(localStorage,k,v);return true}catch(e){return false}};
// ---------- what is known here ----------
// on: wanted. id: this install's folder. dirty, gone: still to be sent. u: the records in the backup. h: the settings as last sent. asked: the question about an older backup is settled
const K={on:1,id:'',tok:'',all:1,dirty:[],gone:[],u:[],h:'',at:0,nb:0,nd:0,asked:0,born:0,back:null};
{const k=get(KEY);if(k)try{Object.assign(K,JSON.parse(k))}catch(e){}else{K.asked=get('sai-consent')?1:0;K.born=Date.now()}}
const save=()=>raw(KEY,JSON.stringify(K)),S={on:null,busy:false,hand:false,n:0,all:0,wait:0,full:false,err:'',tried:0};
let held=!K.asked&&!get('sai-consent');   // until the first page is done nothing is written
const call=async o=>{const r=await side(o)||{};if(r.err){const e=new Error('cloud '+o.op+': '+r.err);e.why=r.err;throw e}return r};
const oops=(where,e)=>{console.warn('cloud',where,e);window.RWERR&&RWERR('cloud '+where,e)};
const kind=()=>/iPad/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'iPad':'iPhone';
const req=f=>new Promise((res,rej)=>{if(!store.db){res(null);return}try{const q=f(store.db.transaction('books').objectStore('books'));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}});
const uids=async()=>(await req(o=>o.getAllKeys())||[]).map(String),one=u=>req(o=>o.get(u));
const count=()=>{let nb=0,nd=0;for(const b of liveBooks())if(b.user){if(isDiary(b))nd++;else nb++}return {nb,nd}};
const safe=u=>String(u).replace(/[^A-Za-z0-9-]/g,c=>'_'+c.charCodeAt(0).toString(16)),dir=u=>'r/'+safe(u);
// 128 bits of a long text, quickly
const hash=s=>{let a=1779033703,b=3144134277,c=1013904242,d=2773480762;for(let i=0;i<s.length;i++){const k=s.charCodeAt(i);a=b^Math.imul(a^k,597399067);b=c^Math.imul(b^k,2869860233);c=d^Math.imul(c^k,951274213);d=a^Math.imul(d^k,2716044179)}
  a=Math.imul(c^a>>>18,597399067);b=Math.imul(d^b>>>22,2869860233);c=Math.imul(a^c>>>17,951274213);d=Math.imul(b^d>>>19,2716044179);return [a^b^c^d,b^a,c^a,d^a].map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')};

// ---------- a record and its photos ----------
// A photo is a long text inside the record: it goes into a file of its own, so that a new line in a diary does not send the photos again.
const B64=/^[A-Za-z0-9+/]+={0,2}$/,PIC=/^data:(image\/[a-z0-9.+-]+);base64,/i,EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'},MIME={jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'};
function pack(rec){const pics=new Map(),walk=v=>{if(typeof v==='string'){if(v.length>4096){const m=PIC.exec(v.slice(0,40)),e=m&&m[0]===`data:${m[1].toLowerCase()};base64,`&&EXT[m[1]];if(e&&(v.length-m[0].length)%4===0&&B64.test(v.slice(m[0].length))){const n=hash(v)+'.'+e;pics.set(n,v);return {$pic:n}}}return v}
    if(Array.isArray(v))return v.map(walk);if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=walk(v[k]);return o}return v};
  return {rec:walk(rec),pics}}
async function unpack(rec,photo){const walk=async v=>{if(Array.isArray(v)){const a=[];for(const x of v)a.push(await walk(x));return a}
    if(v&&typeof v==='object'){if(typeof v.$pic==='string'&&Object.keys(v).length===1)return photo(v.$pic);const o={};for(const k of Object.keys(v))o[k]=await walk(v[k]);return o}return v};return walk(rec)}
// a file goes over in pieces: one photo is at most a few, a diary full of drawings may be many
async function file(id,name,s,b64){const N=1200000;let i=0;for(;;){let j=Math.min(s.length,i+N);if(!b64&&j<s.length&&/[\uDC00-\uDFFF]/.test(s[j]))j++;const more=j<s.length;await call({op:'put',id,name,more,[b64?'data':'text']:s.slice(i,j)});if(!more)return;i=j}}
async function load(id,name,time){let at=0,out='';for(;;){const r=await call({op:'get',id,name,at,time:time||30});if(r.miss)return null;out+=r.data;if(r.end)return out;at=r.next}}
async function json(id,name,time){const b=await load(id,name,time);if(b==null)return null;const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);try{return JSON.parse(new TextDecoder().decode(a))}catch(e){oops('read '+name,e);return null}}
async function send(u,rec){const d=dir(u),{rec:o,pics}=pack(rec),had=new Set((await call({op:'have',id:K.id,name:d})).names||[]);
  for(const [n,v] of pics)if(!had.has(n))await file(K.id,d+'/'+n,v.slice(v.indexOf(',')+1),true);
  await file(K.id,d+'/r.json',JSON.stringify(o));
  const keep=[...pics.keys(),'r.json'];if([...had].some(n=>!keep.includes(n)))await call({op:'tidy',id:K.id,name:d,names:keep})}
const snap=()=>{const o={},L=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!SKIP.test(k))L.push(k)}for(const k of L.sort())o[k]=localStorage.getItem(k);return JSON.stringify({v:1,ls:o})};

// ---------- what changes is noticed ----------
const ver={},_put=store.put,_del=store.del;let timer=0,since=0;
function touch(ms=7000){if(!side||!K.on||held||K.back)return;const n=Date.now();since=since||n;clearTimeout(timer);timer=setTimeout(()=>flush(),Math.max(50,Math.min(ms,since+45000-n)))}
store.put=function(rec){const u=rec&&rec.uid!=null?String(rec.uid):'';if(u){ver[u]=(ver[u]||0)+1;K.gone=K.gone.filter(x=>x!==u);if(!K.dirty.includes(u))K.dirty.push(u);save()}const r=_put.apply(this,arguments);if(u)touch();return r};
store.del=function(uid){const u=String(uid),r=_del.apply(this,arguments);ver[u]=(ver[u]||0)+1;K.dirty=K.dirty.filter(x=>x!==u);K.u=K.u.filter(x=>x!==u);if(!K.gone.includes(u))K.gone.push(u);save();touch();return r};
Storage.prototype.setItem=function(k){const r=_set.apply(this,arguments);if(this===localStorage&&!SKIP.test(k))touch();return r};
Storage.prototype.removeItem=function(k){const r=_rem.apply(this,arguments);if(this===localStorage&&!SKIP.test(k))touch();return r};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(since||K.dirty.length||K.gone.length))flush();else if(!document.hidden)touch(4000)});
// a large first backup goes on between two touches of the finger, not under it
let last=0;for(const e of ['pointerdown','pointermove','pointerup','scroll'])addEventListener(e,()=>{last=performance.now()},{capture:true,passive:true});
const calmly=async()=>{for(let i=0;i<60&&!S.hand&&!document.hidden&&performance.now()-last<500;i++)await nap(120)};

// ---------- keeping ----------
let busy=null,again=false;
function flush(hand){if(!side||!K.on||held||K.back)return Promise.resolve(false);if(hand)S.hand=true;if(busy){again=true;return hand?busy.then(()=>flush(true)):busy}clearTimeout(timer);since=0;return busy=keep(hand).finally(()=>{busy=null;S.busy=S.hand=false;paint();if(again){again=false;touch(1500)}})}
async function keep(hand){try{
  if(!store.db)return false;const s=await call({op:'state',id:K.id});S.on=!!s.on;row();if(!s.on){paint();return false}
  if(K.id&&!K.id.startsWith('bk-'+s.dev+'-')){K.id='';K.at=0}   // all of the app was moved to a new phone: the old one may still be in use, this one keeps its own
  let fresh=false;if(!K.id){K.id='bk-'+s.dev+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);K.all=1;fresh=true}
  if(K.tok!==s.tok){if(K.tok)K.all=1;K.tok=s.tok}          // someone else's iCloud now: everything goes there
  if(K.at&&s.there===false)K.all=1;                        // it was removed in the phone's settings
  if(K.all){for(const u of await uids())if(!K.dirty.includes(u))K.dirty.push(u);K.all=0;K.h=''}save();
  const st=snap(),h=hash(st);if(!hand&&!K.dirty.length&&!K.gone.length&&h===K.h){S.err='';return true}
  S.busy=true;S.n=0;S.all=K.dirty.length;paint();
  let bad=null;for(const u of K.dirty.slice()){const v=ver[u]||0;await calmly();try{const rec=await one(u);if(rec){await send(u,rec);if(!K.u.includes(u))K.u.push(u)}if((ver[u]||0)===v)K.dirty=K.dirty.filter(x=>x!==u);else again=true}catch(e){if(/^(off|room)$/.test(e.why||''))throw e;bad=e}save();S.n++;paint()}
  if(h!==K.h)await file(K.id,'state.json',st);
  const at=Date.now(),c=count(),gone=K.gone.slice();await file(K.id,'info.json',JSON.stringify({v:1,app:typeof SAI_VER==='string'?SAI_VER:'',at,dev:s.dev,kind:kind(),...c,u:K.u}));await call({op:'done',id:K.id,time:at,...c});
  if(gone.length){await call({op:'del',id:K.id,names:gone.map(dir)});K.gone=K.gone.filter(u=>!gone.includes(u))}
  K.h=h;K.at=at;K.nb=c.nb;K.nd=c.nd;save();if(fresh)prune(s.dev).catch(()=>{});if(bad)throw bad;S.err='';S.tried=0;return true
 }catch(e){S.err=e.why||String(e&&e.message||e).slice(0,90);oops('keep',e);S.tried++;setTimeout(()=>touch(),Math.min(36e5,6e4*2**Math.min(6,S.tried)));return false}}
// of the backups this phone once began anew the last three stay
async function prune(dev){await nap(20000);const L=((await call({op:'look'})).list||[]).filter(b=>b.dev===dev&&b.id!==K.id).sort((a,b)=>b.at-a.at);for(const b of L.slice(3))await call({op:'drop',id:b.id});call({op:'rest'})}

// ---------- bringing back ----------
const box=(()=>{let el;const q=s=>el.querySelector(s);
  return {show(t,sub){if(!el){el=document.createElement('div');el.id='rwBack';el.className='rw-wait';el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.innerHTML='<div class="ask-card rww-card"><p class="rww-t"></p><em class="rww-num"></em><span class="rww-sub"></span><div class="rww-bar"><i></i></div></div>';document.body.append(el)}
    el.hidden=false;q('.rww-t').textContent=t;q('.rww-sub').textContent=sub||'';this.part(0)},
   part(x,sub){if(!el)return;q('.rww-num').textContent=Math.round(x*100)+'%';q('.rww-bar i').style.transform=`scaleX(${Math.max(.02,x)})`;if(sub!=null)q('.rww-sub').textContent=sub},hide(){if(el)el.hidden=true}}})();
const LOST='iCloud에서 불러오지 못했습니다. 인터넷 연결을 확인하세요.';
async function record(id,u){const o=await json(id,dir(u)+'/r.json',25);if(!o)return null;let whole=true;const r=await unpack(o,async n=>{const b=/^[0-9a-f]{32}\.[a-z]+$/.test(n)&&await load(id,dir(u)+'/'+n,40),v=b&&`data:${MIME[n.split('.')[1]]};base64,${b}`;if(!v||hash(v)!==n.slice(0,32)){whole=false;return null}return v});return whole?r:null}
const has2=async L=>{for(const u of L){const r=await one(u);if(r&&r.diary&&r.diary.share)return true}return false};   // an exchange diary of its own keeps this phone who it is
// b: which. fresh: nothing of one's own is on the phone yet, so the settings and the places on the shelf come back as well
async function restore(b,fresh){
  for(;;){let left=[];try{K.back={id:b.id,fresh:!!fresh,at:b.at,nb:b.nb,nd:b.nd};save();clearTimeout(timer);if(busy)await busy;box.show('복원하는 중','iCloud에서 찾는 중');
    let info=null;for(let i=0;i<24&&!info;i++){if(i)await nap(2000);await call({op:'look'});info=await json(b.id,'info.json',20)}if(!info||!Array.isArray(info.u))throw Object.assign(new Error('no info'),{say:LOST});if(info.v>1)throw Object.assign(new Error('newer'),{say:'앱을 최신 버전으로 업데이트한 뒤 복원하세요.'});
    const has=new Set(await uids()),todo=info.u.map(String).filter(u=>!has.has(u)),all=todo.length||1;await call({op:'want',id:b.id,names:['state.json',...todo.map(u=>dir(u)+'/r.json')]});
    let n=0;const go=async L=>{const bad=[];for(const u of L){const r=await record(b.id,u).catch(e=>{oops('record',e);return null});if(r&&await _put.call(store,r)!==false){n++;box.part(.97*n/all,`${n} / ${all}`)}else bad.push(u)}return bad};
    left=await go(todo);for(let i=0;i<5&&left.length;i++){await nap(1500+2000*i);const m=left.length;left=await go(left);if(left.length<m)i=-1}   // (as long as something comes)
    if(left.length&&!b.part)throw Object.assign(new Error('left '+left.length),{say:LOST,some:n>0});
    const st=await json(b.id,'state.json',30);if(!st&&fresh&&!b.part)throw Object.assign(new Error('no state'),{say:LOST,some:n>0});
    if(st&&st.ls){const own=['sai-device','sai-dkey'],mine=await has2(has);
      for(const [k,v] of Object.entries(st.ls))if(typeof v==='string'&&!SKIP.test(k)&&(fresh?k!=='sai-consent':own.includes(k)&&!mine))raw(k,v)}
    const s=await call({op:'state',id:K.id});await call({op:'back',id:b.id}).catch(()=>{});
    if(fresh&&info.dev===s.dev){if(K.id&&K.id!==b.id){await call({op:'drop',id:K.id}).catch(()=>{});K.all=1}else K.all=0;K.id=b.id;K.tok=s.tok;K.u=info.u.map(String);K.at=info.at;K.nb=info.nb;K.nd=info.nd;K.h=''}else K.all=1;   // the same phone goes on with the same backup; another phone begins its own
    K.asked=1;if(fresh)K.on=1;K.back=null;save();call({op:'rest'}).catch(()=>{});box.part(1);await nap(350);try{sessionStorage.setItem('rw-told','복원했습니다')}catch(e){}
    try{document.body.style.transition='opacity .18s';document.body.style.opacity='0'}catch(e){}setTimeout(()=>location.reload(),200);return new Promise(()=>{})
   }catch(e){oops('restore',e);box.hide();const r=await sorry(e.say||LOST,e.some);if(r==='again')continue;if(r==='rest'){b={...b,part:true};continue}K.back=null;save();return false}}}

// ---------- the sheets ----------
const RD=()=>window.RWDATED,when=at=>{const d=new Date(at),l=typeof RWLANG==='string'?RWLANG:'ko',o={month:'short',day:'numeric',hour:'numeric',minute:'2-digit'};if(d.getFullYear()!==new Date().getFullYear())o.year='numeric';try{return new Intl.DateTimeFormat(l==='ko'?'ko-KR':[l,'en'],o).format(d)}catch(e){return d.toLocaleString()}};
const cards=(L,pick)=>`<div class="pl-cards" role="radiogroup" aria-label="iCloud 백업">${L.map(b=>`<button type="button" class="pl ck" role="radio" data-k="${b.id}" aria-checked="${b.id===pick}"><span class="o">${PH.check||''}</span><b data-own="1">${when(b.at)}</b><small>${`책 ${b.nb||0}권, 일기장 ${b.nd||0}권`}</small><span class="p">${b.mine?'이 기기':'다른 기기'}</span></button>`).join('')}</div>`;
const ask=(title,span,body,wire)=>new Promise(res=>{const Sh=RD().sheet('rwCloudAsk',title);let out=null;const end=v=>{out=v;Sh.shut()};Sh.gone=()=>res(out);const draw=()=>Sh.open(`<div class="bc-head"><b>${title}</b>${span?`<span>${span}</span>`:''}</div>${body()}`);Sh.s.onclick=e=>{const b=e.target.closest('button,[role=button]');if(b)wire(b,end,draw)};draw()});
const sorry=(t,some)=>ask('복원하지 못했습니다',t,()=>`<button type="button" class="rw-primary" data-a="again"><span>다시 시도</span></button><p class="pl-more">${some?'<button type="button" data-a="rest">불러온 것만 복원</button>':''}<button type="button" data-a="no">나중에</button></p>`,(b,end)=>end(b.dataset.a));
// after an install: there is one. (It can be put off: the settings have it too.)
function offer(L){let pick=L[0].id;return ask('iCloud에 백업이 있습니다','복원하면 책장과 일기장이 그대로 돌아옵니다.',()=>`${cards(L,pick)}<button type="button" class="rw-primary" data-a="go"><span>복원</span></button><p class="pl-foot">설정에서 나중에 복원할 수도 있습니다.</p><p class="pl-more"><button type="button" data-a="new">새로 시작</button></p>`,
  (b,end,draw)=>{if(b.dataset.k){pick=b.dataset.k;draw()}else if(b.dataset.a==='go')end(L.find(x=>x.id===pick));else if(b.dataset.a==='new')end('new')})}

// ---------- after an install ----------
let heard={list:[],done:false,on:null},was=null,dev='';
const worth=()=>{const L=heard.list.filter(b=>b.id!==K.id&&(b.nb||b.nd)).map(b=>({...b,mine:b.dev===dev}));if(was&&was.id!==K.id&&(was.nb||was.nd)&&!L.some(b=>b.id===was.id))L.push({...was,mine:true});return L.sort((a,b)=>b.at-a.at).slice(0,6)};
async function listen(){const s=await call({op:'state',id:''});dev=s.dev;was=s.was||null;S.on=!!s.on;if(!s.on)return false;const r=await call({op:'look'});heard={list:r.list||[],done:!!r.done,on:r.on};return true}
const early=!K.asked&&side?listen().catch(e=>{oops('listen',e);return false}):null;    // asked at once: the answer is there when the first page has been read
async function first(){if(!side)return;if(K.back){await restore(K.back,K.back.fresh);held=false;touch(3000);return}
  if(K.asked){held=false;return}
  const go=document.querySelector('.obp-start .obp-go'),t0=Date.now(),told=setTimeout(()=>{if(go){go.disabled=true;go.textContent='iCloud에서 찾는 중'}},350);
  try{if(await Promise.race([early,nap(2500).then(()=>null)])){while(!worth().length&&!heard.done&&Date.now()-t0<2500){await nap(300);await listen()}if(!worth().length)await listen()}
    clearTimeout(told);if(await choose()==='new')K.asked=1}catch(e){oops('first',e)}clearTimeout(told);
  held=false;save();touch(3000);if(!K.asked)late();else call({op:'rest'}).catch(()=>{})}
async function choose(){for(;;){const L=worth();if(!L.length)return null;let r=null;while(!r)r=await offer(L);if(r==='new')return 'new';if(await restore(r,!(await uids()).length)===false)continue}}
// iCloud may tell of it only after a while (a new phone, a slow line): it is asked for when nothing else is open
async function late(){if(K.asked||!side)return;const end=Date.now()+18e4;while(Date.now()<end&&!K.asked){await nap(4000);if(document.hidden)continue;try{if(!await listen())break}catch(e){break}
    if(worth().length&&!open_()){if(await choose()==='new'){K.asked=1;save()}break}}
  if(Date.now()-K.born>1728e5){K.asked=1;save()}call({op:'rest'}).catch(()=>{})}
const open_=()=>{const seen=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none';if(seen($i('ob'))||last&&performance.now()-last<1500)return true;for(const e of document.querySelectorAll('[role=dialog],.ask,.bc-sheet,.settings'))if(seen(e)&&e.getClientRects().length)return true;return document.querySelector('main')?.hidden===true};

// ---------- 설정 ----------
let paint=()=>{row()};
const live=()=>!!(K.on&&S.on);
function row(){const st=$i('settings'),v=st&&st.querySelector('#setCloud .set-val span');if(!v)return;const t=live()?'켜짐':'꺼짐';if(v.textContent!==t)v.textContent=t;
  const i=st.querySelector('.set-info');if(i&&i.dataset.k!==String(live())){i.dataset.k=String(live());i.innerHTML=live()?'<b>기록은 이 기기와 내 iCloud에 저장됩니다</b><span>앱을 다시 설치하면 iCloud에서 복원할 수 있습니다.</span>':'<b>모든 기록은 이 기기에만 저장됩니다</b><span>앱을 삭제하면 책, 사진, 일기도 삭제됩니다. 일기장은 파일로 보관할 수 있습니다.</span>'}}
{const st=$i('settings');if(st)new MutationObserver(()=>{const r=st.querySelector('#setCloud');if(r&&!side){const g=r.closest('.set-group');r.remove();return}row()}).observe(st,{childList:true})}
function manage(){const Sh=RD().sheet('rwCloud','iCloud 백업');let poll=0,at='';
  const state=()=>S.on===false?'<p class="ck-say warn"><b>iCloud를 사용할 수 없습니다</b><span>아이폰 설정에서 iCloud Drive와 책일기를 켜세요.</span></p>'
    :S.full||S.err==='room'?'<p class="ck-say warn"><b>iCloud 저장 공간이 부족합니다</b></p>'
    :S.busy&&S.all?`<p class="ck-say"><b>백업하는 중</b><span data-own="1">${S.n} / ${S.all}</span></p>`
    :S.err&&!S.busy?`<p class="ck-say warn"><b>저장하지 못했습니다</b><span data-own="1">${S.err.replace(/[<>&]/g,' ')}</span></p>`   // (the code says what to look for)
    :S.wait>0?'<p class="ck-say"><b>iCloud에 올리는 중</b></p>'
    :K.at?`<p class="ck-say"><b>마지막 백업</b><em data-own="1">${when(K.at)}</em><span>${`책 ${K.nb}권, 일기장 ${K.nd}권`}</span></p>`
    :'<p class="ck-say"><b>아직 백업하지 않았습니다</b></p>';
  const draw=()=>{const h=`<div class="bc-head"><b>iCloud 백업</b><span>책, 직접 찍은 사진, 일기, 달력, 설정을 내 iCloud에 저장합니다. 개발자는 볼 수 없습니다.</span></div>
    <div class="ck-box"><label class="ck-row"><span>자동 백업</span><span class="set-sw ${live()?'on':''}"><input type="checkbox" id="ckOn" ${live()?'checked':''}${S.on===false?' disabled':''}><i></i></span></label>${state()}</div>
    <button type="button" class="rw-primary" data-a="now"${live()&&!S.busy?'':' disabled'}><span>지금 백업</span></button>
    <p class="pl-more"><button type="button" data-a="back"${S.on===false?' disabled':''}>백업에서 복원</button>${K.at?'<button type="button" data-a="drop">백업 삭제</button>':''}</p>`;if(h!==at){at=h;Sh.open(h)}};
  const see=async()=>{if(!K.id||!S.on)return;try{const r=await call({op:'wait',id:K.id});S.wait=+r.n||0;S.full=!!r.full}catch(e){}};
  const beat=async()=>{if(Sh.s.hidden)return;try{const s=await call({op:'state',id:K.id});S.on=!!s.on;row()}catch(e){}await see();if(!Sh.s.hidden){draw();poll=setTimeout(beat,2000)}};
  Sh.s.onchange=e=>{if(e.target.id!=='ckOn')return;K.on=e.target.checked?1:0;save();row();draw();if(K.on)flush(true)};
  Sh.s.onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
    if(a==='now'){S.busy=true;S.all=0;draw();const ok=await flush(true);await see();draw();if(!ok&&S.on!==false)showToast('저장하지 못했습니다',2000);return}
    if(a==='back'){Sh.shut();bring();return}
    if(a==='drop'){if(!await askConfirm('iCloud에 있는 백업을 삭제할까요? 이 기기의 책과 일기는 그대로 있습니다.','삭제'))return;if(busy)await busy;try{await call({op:'drop',id:K.id});Object.assign(K,{on:0,id:'',at:0,u:[],gone:[],dirty:[],all:1,h:''});save();row();draw();showToast('백업을 삭제했습니다',1800)}catch(err){oops('drop',err);showToast('잠시 후 다시 시도하세요',1800)}}};
  Sh.gone=()=>{clearTimeout(poll);paint=row;Sh.s.onchange=null};paint=()=>{row();if(!Sh.s.hidden)draw()};draw();beat()}
// 백업에서 복원: what is on the shelf stays, what is missing comes to it
async function bring(){let L=null,pick='',go=true;const body=()=>L===null?'<p class="ck-say"><b>iCloud에서 찾는 중</b></p>':!L.length?'<p class="ck-say"><b>저장된 백업이 없습니다</b></p>':`${cards(L,pick)}<button type="button" class="rw-primary" data-a="go"><span>복원</span></button>`;
  let again_=()=>{};const p=ask('백업에서 복원','백업에 있는 책과 일기장을 책장에 더합니다. 지금 있는 것은 그대로 둡니다.',body,(b,end,draw)=>{if(b.dataset.k){pick=b.dataset.k;draw()}else if(b.dataset.a==='go')end(L.find(x=>x.id===pick))}),Sh=RD().sheet('rwCloudAsk','');
  const redraw=()=>{if(!Sh.s.hidden){const k=Sh.s.querySelector('.bc-head').outerHTML;Sh.open(k+body())}};
  (async()=>{for(let i=0;go&&i<14;i++){try{if(!await listen()){L=[];redraw();return}}catch(e){oops('look',e)}const all=heard.list.filter(b=>b.nb||b.nd).map(b=>({...b,mine:b.dev===dev})).sort((a,b)=>b.at-a.at).slice(0,8);if(all.length||i>=11){const k=JSON.stringify(all);if(k!==JSON.stringify(L)){L=all;pick=L.some(b=>b.id===pick)?pick:(L[0]||{}).id;redraw()}}await nap(700)}})();
  const r=await p;go=false;call({op:'rest'}).catch(()=>{});if(r)await restore(r,!(await uids()).length)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#setCloud'))manage()});

// ---------- at the start ----------
(async()=>{while(!window.RWREADY)await nap(200);try{const t=sessionStorage.getItem('rw-told');if(t){sessionStorage.removeItem('rw-told');showToast(t,2200)}}catch(e){}
  if(!side)return;try{const s=await call({op:'state',id:K.id});S.on=!!s.on;row()}catch(e){oops('state',e)}
  if(held)return;                                          // the first page is open: it goes on from there
  // the phone lost what was on the shelf (its store was emptied) while the backup still has it
  if(store.db&&K.asked&&K.u.length&&!(await uids()).length&&!K.back){const b={id:K.id,at:K.at,nb:K.nb,nd:K.nd,mine:true};held=true;const r=await offer([b]);if(r&&r!=='new'){await restore(r,true)}held=false;K.u=[];K.id='';K.all=1;save()}
  if(!K.asked)late();touch(12000)})();
window.RWCLOUD={first,back:()=>!!K.back,flush,restore,manage,bring,offer,state:K,now:S,use(f){side=f;S.on=null;return f},pack,unpack,hash,snap,busy:()=>busy};
})();
