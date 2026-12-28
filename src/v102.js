
// ===== v150 — 일기장을 옆에 있는 아이폰으로 바로 =====
// 사용자: "에어드랍으로 보내면 바로 책일기앱켜지면서 일기장 들어가게 못하나? 파일창 띄우지말고?" Since iOS 17 every file that comes by AirDrop is
// put into 파일 first; a link opens its app. So AirDrop carries a link only, and the app it opens fetches the diary from the phone that
// sent it (native: DiaryDrop.swift; sealed with a key made for this one time, no server). This is what the two people see meanwhile:
// two phones and the diary on its way between them. For someone who is not near there is still the file.
(()=>{
const ask=o=>{const C=window.Capacitor;return SAI_APP&&C&&C.nativePromise?C.nativePromise('BookScan','drop',o):Promise.reject(new Error('web'))};
const PART=1<<20,nap=ms=>new Promise(r=>setTimeout(r,ms));let can=false,job=null,back=0;

// ---------- the card ----------
const box=document.createElement('div');box.id='dropCard';box.className='send-sheet';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','dcHead');
box.innerHTML='<div class="ss-card dc"><i class="ss-grip" aria-hidden="true"></i><div class="dc-art" aria-hidden="true"><i class="dc-ph"></i><span class="dc-dots"><i></i><i></i><i></i><i></i><i></i></span><i class="dc-ph"></i><span class="dc-bk"></span></div><h2 id="dcHead"></h2><p id="dcText" class="ss-who" role="status" aria-live="polite"></p><button type="button" id="dcGo" class="ss-go"></button><button type="button" id="dcAlt" class="ss-other"></button><button type="button" id="dcNo" class="ss-no"></button></div>';
document.body.append(box);const art=box.querySelector('.dc-art'),bk=box.querySelector('.dc-bk');
if(window.RWAP&&RWAP.sheet)RWAP.sheet({el:()=>box.firstChild,wrap:()=>box,shut:()=>$('dcNo').click()});
const btn=(id,x)=>{const b=$(id);b.hidden=!x;b.onclick=x?x[1]:null;if(x)b.textContent=say(x[0])};
// before a language has been chosen (the link opened the app for the very first time) the card speaks the phone's own
let pre;const say=t=>{if(!t)return '';try{if(localStorage.getItem('sai-lang'))return t}catch(e){}if(pre===undefined){const g=(navigator.language||'ko').toLowerCase();pre=g.startsWith('ko')||!window.RWIN?null:RWIN(g.startsWith('ja')?'ja':'en')}return pre?pre(t):t};
let far=0;const move=p=>{far=p;art.style.setProperty('--p',p.toFixed(4))};
function show(kind,head,text,{p=0,go=null,alt=null,no=null}={}){clearTimeout(back);art.dataset.is=kind;$('dcHead').textContent=say(head);$('dcText').textContent=say(text);$('dcText').hidden=!text;btn('dcGo',go);btn('dcAlt',alt);btn('dcNo',no);move(p);
  if(box.hidden){document.activeElement?.blur?.();box.hidden=false}}
const hide=()=>{clearTimeout(back);box.hidden=true};
const cover=src=>{bk.style.backgroundImage=okImg(src)?`url("${src}")`:'';bk.classList.toggle('plain',!okImg(src))};
// the cover as small as the card shows it, for the card on the other phone
const small=src=>new Promise(r=>{if(!okImg(src))return r('');const i=new Image(),c=document.createElement('canvas');c.width=114;c.height=162;i.onload=()=>{try{c.getContext('2d').drawImage(i,0,0,114,162);r(c.toDataURL('image/jpeg',.72))}catch(e){r('')}};i.onerror=()=>r('');i.src=src});
const settings=()=>ask({op:'settings'}).catch(()=>{});

// ---------- sending ----------
const stop=()=>{ask({op:'stop'}).catch(()=>{});const j=job;job=null;hide();if(j)j.done(false)};
const asFile=()=>{const j=job;ask({op:'stop'}).catch(()=>{});job=null;hide();if(j)j.file().then(j.done,()=>j.done(false))};
const again=()=>{const j=job;if(j)start(j)};
const near=()=>show('near','상대가 받기를 누르면 바로 가요','두 아이폰을 가까이 두고 이 화면을 켜 두세요.',{alt:['다시 보내기',more],no:['그만두기',stop]});
// v152. 사용자: "사파리 주소가 유효하지 않다는데?" That is what Safari says on a phone where no app knows such a link: 책일기 is not there, or is older
// than 0.9.60. The link has gone over and nobody comes for the diary: then the app has not opened there, and the card says what that means.
const LATE=12000,late=()=>show('near','상대 폰에서 안 열렸나요?','상대 아이폰에 최신 책일기가 있어야 열려요. 설치하거나 업데이트한 뒤 다시 보내 주세요.',{go:['다시 보내기',more],alt:['파일로 보내기',asFile],no:['그만두기',stop]});
const soon=j=>{clearTimeout(j.slow);j.slow=setTimeout(()=>{if(job===j&&art.dataset.is==='near'&&!box.hidden)late()},LATE)};
// once more: if nothing opened over there, the link now goes by way of a web page that only opens the app (open/index.html)
const more=()=>ask({op:'show'}).then(r=>{if(job)clearTimeout(job.slow);if(art.dataset.is!=='near')return;near();$('dcText').textContent=r&&r.web?'이번에는 사파리를 거쳐 열려요. 상대가 열기를 누르면 바로 가요.':'두 아이폰을 가까이 두고 이 화면을 켜 두세요.'}).catch(()=>{});
const cut=()=>show('cut','보내다가 끊겼어요','두 아이폰을 가까이 두고 다시 보내 주세요.',{p:far,go:['다시 보내기',again],alt:['파일로 보내기',asFile],no:['닫기',stop]});
async function start(j){job=j;cover(j.cover);show('prep','보낼 준비를 하고 있어요','잠깐만 기다려 주세요.',{no:['그만두기',stop]});
  try{// plain letters only: the text goes over in parts, and none may be cut in two
    const t=j.text||(j.text=JSON.stringify(j.card).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));
    for(let i=0;i<t.length;i+=PART){const r=await ask({op:'write',first:!i,text:t.slice(i,i+PART)});if(job!==j)return;if(!r||!r.ok)throw new Error('write')}
    const face=await small(j.cover);if(job!==j)return;const r=await ask({op:'send',title:j.title,from:j.from,face});if(!r||!r.ok)throw new Error('send')
  }catch(e){if(job===j){console.warn('drop',e);cut()}}}
window.RWNEAR={get on(){return can&&!$('ssFile')?.checked},
  send:(card,title,file)=>new Promise(done=>{const o=job;if(o){clearTimeout(o.idle);job=null;o.done(false)}start({card,title,file,done,from:myName(),cover:(DV.b&&DV.b.front)||card.faces?.front})})};

// ---------- what the native side says ----------
let mine=false,what='';const starting=()=>{const o=$('ob');return !!o&&!o.hidden&&o.getClientRects().length>0};window.RWDROP=function(m){if(!m||!m.side)return;
  if(m.side==='send'){const j=job;if(!j)return;
    if(m.is==='ready'||m.is==='wait'){if(!j.idle)near()}
    // put away without choosing anyone: the card goes, too. (The phone stays there a little longer, in case the link did go out.)
    else if(m.is==='closed'){if(!m.sent&&!m.air&&art.dataset.is==='near'){hide();clearTimeout(j.idle);j.idle=setTimeout(()=>{if(job===j)stop()},20000)}else if(m.sent||m.air)soon(j)}
    else if(m.is==='go'){clearTimeout(j.idle);clearTimeout(j.slow);j.idle=0;if(art.dataset.is!=='go'||box.hidden)show('go','보내고 있어요',`'${j.title}'`,{no:['그만두기',stop]});move(m.part||0)}
    else if(m.is==='done'){job=null;show('done','상대 책장에 꽂혔어요',`'${j.title}'`,{p:1,no:['닫기',hide]});window.RWAP&&RWAP.tick&&RWAP.tick('shelf');back=setTimeout(hide,2200);j.done(true)}
    else if(m.is==='barred')show('cut','로컬 네트워크가 꺼져 있어요','옆에 있는 아이폰을 찾으려면 필요해요. 설정에서 책일기의 로컬 네트워크를 켜고 돌아오세요.',{go:['설정 열기',settings],alt:['파일로 보내기',asFile],no:['닫기',stop]});
    else if(m.is==='lost')cut();
    return}
  // the diary that comes: from the left phone (theirs) to the right one (mine)
  const leave=()=>{mine=false;ask({op:'leave'}).catch(()=>{});hide()},retry=()=>ask({op:'again'}).catch(()=>{});
  if(m.is==='look'){mine=true;cover('');show('near','일기장을 받고 있어요','보낸 아이폰을 찾고 있어요. 두 아이폰을 가까이 두세요.',{no:['그만두기',leave]})}
  else if(m.is==='go'){mine=true;what=String(m.title||'').slice(0,40);if(m.face)cover(m.face);if(art.dataset.is!=='go'||box.hidden)show('go',`'${what}' 일기장을 받고 있어요`,m.from?`${String(m.from).slice(0,20)}님이 보냈어요`:'',{no:['그만두기',leave]});move(m.part||0)}
  else if(m.is==='done'){if(mine){mine=false;if(starting())show('done',`'${what}' 일기장을 받았어요`,'시작 안내를 마치면 책장에 꽂혀요.',{p:1,no:['확인',hide]});else{move(1);back=setTimeout(hide,420)}}}
  else if(m.is==='barred')show('cut','로컬 네트워크가 꺼져 있어요','옆에 있는 아이폰을 찾으려면 필요해요. 설정에서 책일기의 로컬 네트워크를 켜고 돌아오세요.',{go:['설정 열기',settings],no:['닫기',leave]});
  else if(m.is==='lost')show('cut','보낸 아이폰을 찾지 못했어요','두 아이폰을 가까이 두고, 보낸 쪽 책일기를 켜 둔 채 다시 찾아보세요.',{go:['다시 찾기',retry],no:['닫기',leave]})};
// a link may have opened the app before this page was there
ask({op:'state'}).then(r=>{can=!!(r&&r.native);if(r&&r.coming&&r.coming.is)window.RWDROP(r.coming)}).catch(()=>{});

// ---------- 일기장 보내기: straight to the phone beside this one, or as a file ----------
const info=document.querySelector('#sendSheet .ss-info');
$('ssLock').insertAdjacentHTML('beforebegin','<label class="ss-tog" id="ssFar"><span><b>파일로 보내기</b><span>멀리 있는 사람에게 메시지나 메일로 보낼 때 켜세요. 받은 사람은 파일을 눌러 책일기로 열어요.</span></span><input type="checkbox" id="ssFile" role="switch"></label>');
const how=()=>{info.textContent=window.RWNEAR.on?'옆에 있는 아이폰으로 바로 가요. 상대가 받기를 누르면 책일기가 열리면서 책장에 꽂혀요. 상대 폰에도 최신 책일기가 있어야 해요. 서버에는 올라가지 않아요.':can?'에어드롭, 메시지, 메일로 보낼 수 있어요. 서버에는 올라가지 않아요.':'에어드롭으로 상대 기기에 바로 보내요. 서버에는 올라가지 않아요.'};
$('ssFile').onchange=how;const _os=openSendSheet;openSendSheet=function(){const r=_os.apply(this,arguments);$('ssFile').checked=false;$('ssFar').hidden=!can;how();return r};
})();
