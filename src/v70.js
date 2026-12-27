
// ===== v93 — diaries: what I wrote travels freely; pages two people exchanged are sealed to those two =====
// Each device keeps one P-256 key (made here, never leaves the device). The first time a diary goes out it carries only
// the owner's own pages, open. Once the other person answers, every file between the two is sealed with AES-GCM under a
// key both phones derive (ECDH → HKDF); the header (diary id, owner, pair) is bound in, so nobody else can open or
// re-address it. A received diary can only go back to the person who made it. Screens can still be photographed.
(()=>{
const C=window.RWC;if(!C||typeof importDiary!=='function')return;
const te=new TextEncoder(),td=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const unb64=s=>{const r=atob(s),u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u};
const KEY=(()=>{let sk=null;try{const v=localStorage.getItem('sai-dkey');if(v)sk=unb64(v)}catch(e){}
  if(!sk||sk.length!==32){sk=C.p256.utils.randomSecretKey();try{localStorage.setItem('sai-dkey',b64(sk))}catch(e){}}
  return {sk,pub:b64(C.p256.getPublicKey(sk,false))}})();
const aadOf=sh=>te.encode(['rw-diary-3',sh.id,sh.owner,sh.pair].join('|'));
const pairKey=(theirPub,sh)=>C.hkdf(C.sha256,C.p256.getSharedSecret(KEY.sk,unb64(theirPub)).slice(1),te.encode('readwood-diary/'+sh.id),te.encode('pair-v3'),32);
function seal(obj,theirPub,sh){const iv=C.randomBytes(12);return {iv:b64(iv),ct:b64(C.gcm(pairKey(theirPub,sh),iv,aadOf(sh)).encrypt(te.encode(JSON.stringify(obj))))}}
function unseal(box,theirPub,sh){return JSON.parse(td.decode(C.gcm(pairKey(theirPub,sh),unb64(String(box.iv)),aadOf(sh)).decrypt(unb64(String(box.ct)))))}

const byOf=(b,e)=>e.by||b.diary.share?.owner||ME;
// photo stickers on a page go only when "찍은 사진도 함께 보내기" is on. An entry with none says so ([]), so a sticker taken off is taken off
// on the other phone too; with the switch off the file says nothing about stickers and the other phone keeps what it had.
const outEntries=(b,list,withPhotos)=>list.map(e=>({id:e.id,at:e.at,text:e.text,drawing:e.drawing||null,by:byOf(b,e),byName:e.byName||'',edited:e.edited||0,stickers:e.stickers&&e.stickers.length?(withPhotos?e.stickers:undefined):[]}));
const diaries=()=>liveBooks().filter(b=>isDiary(b)&&b.diary.share);
async function facesFor(b,withPhotos){let faces={front:b.front,spine:b.spine,back:b.back};
  if(!withPhotos&&b.diary.faces&&Object.values(b.diary.faces).some(f=>f?.img)){const F=b.diary.faces;
    faces={front:await composeFace('front',{...F.front,img:null},b.title),spine:await composeFace('spine',{...F.spine,img:null},b.title),back:await composeFace('back',{...F.back,img:null},b.title)}}
  return faces}
async function shareFile(card,title,plain){
  if(!plain&&window.RWNEAR&&RWNEAR.on)return RWNEAR.send(card,title,()=>shareFile(card,title,true));   // v150: straight to the phone beside this one (src/v102.js)
  const name=(title||'일기장').replace(/[\\/:*?"<>|]+/g,' ').slice(0,40),json=JSON.stringify(card);
  const files=[new File([json],name+'.saidiary',{type:'application/json'}),new File([json],name+'.saidiary.txt',{type:'text/plain'})];
  for(const f of files){try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title});return true}}catch(e){if(e.name==='AbortError')return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(files[0]);a.download=files[0].name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  showToast('일기장을 파일로 저장했어요. 이 파일을 상대에게 보내 주세요',2600);return true}

// ---- sending: 'back' (a received diary, to its maker), 'pair' (my diary, to the one I exchange with), 'new'/'other' (my pages only)
const _sendOld=sendDiary;
async function send3(b,mode,withPhotos){
  const d=b.diary,name=myName();
  if(!d.share)d.share={id:dyUid()+dyUid(),owner:ME,ownerName:name,ownerKey:KEY.pub,pair:null,pairName:'',pairKey:null};
  const s=d.share;if(s.owner===ME){s.ownerName=name||s.ownerName;s.ownerKey=KEY.pub}else if(s.pair===ME){s.pairName=name||s.pairName;s.pairKey=KEY.pub}
  await saveBook(b);
  const head={sai:'diary',v:3,from:{id:ME,name,key:KEY.pub},sentAt:new Date().toISOString()};let card,note='';
  if(d.received){
    if(!s.ownerKey||s.pair!==ME)return _sendOld(b,false); // a diary that came before locks: the old way
    const sh={id:s.id,owner:s.owner,ownerName:s.ownerName,pair:ME,pairName:s.pairName};
    card={...head,share:sh,lock:seal({title:b.title,entries:outEntries(b,d.entries,withPhotos)},s.ownerKey,sh)};
  }else if(mode==='pair'&&s.pair){
    if(!s.pairKey)return _sendOld(b,withPhotos);
    const sh={id:s.id,owner:ME,ownerName:s.ownerName,pair:s.pair,pairName:s.pairName};
    card={...head,share:sh,lock:seal({title:b.title,style:styleOf(b),color:b.color,faces:await facesFor(b,withPhotos),entries:outEntries(b,d.entries,withPhotos)},s.pairKey,sh)};
  }else{
    const mine=d.entries.filter(e=>byOf(b,e)===ME),sh={id:s.id,owner:ME,ownerName:s.ownerName,pair:null,pairName:''};
    card={...head,share:sh,title:b.title,style:styleOf(b),color:b.color,faces:await facesFor(b,withPhotos),entries:outEntries(b,mine,withPhotos)};
    if(mine.length<d.entries.length)note=`내가 쓴 ${mine.length}편만 담아 보냈어요`;
  }
  if(await shareFile(card,b.title)&&note)showToast(note,2400)}
sendDiary=(b,withPhotos)=>send3(b,b.diary.received?'back':b.diary.share?.pair?'pair':'new',withPhotos);

// ---- the send sheet says who it can go to, and offers "my pages only" for anyone else
document.querySelector('#sendSheet .ss-info')?.insertAdjacentHTML('beforebegin','<p class="ss-lock" id="ssLock"></p>');
$('ssGo').insertAdjacentHTML('afterend','<button id="ssOther" class="ss-other" hidden></button>');
openSendSheet=function(b){
  const d=b.diary,s=d.share,rc=!!d.received,mine=d.entries.filter(e=>byOf(b,e)===ME).length;
  $('ssName').value=myName();$('ssPhotos').checked=false;$('ssPhotos').closest('.ss-tog').hidden=rc&&!d.entries.some(e=>byOf(b,e)===ME&&e.stickers&&e.stickers.length); // a received diary has no cover of mine to send, but my pages may carry photos
  const pn=s?.pairName||'친구',on=s?.ownerName||'보낸 분';let who,go,lock,other=null;
  if(rc){who=`${on}님에게 받은 일기장이에요. ${on}님에게만 다시 보낼 수 있어요.`;go=[`${on}님에게 보내기`,'back'];lock='잠가서 보내요. 두 사람의 폰에서만 열려요.'}
  else if(s?.pair){who=`${pn}님과 주고받는 일기장이에요.`;go=[`${pn}님에게 보내기`,'pair'];other=[`다른 사람에게 보내기 · 내 글 ${mine}편만`,'other'];
    lock=`${pn}님에게는 잠가서 보내요. 두 사람의 폰에서만 열려요. 다른 사람에게는 ${pn}님 글은 빼고 내 글만 가요.`}
  else{who='내가 쓴 일기장이라 누구에게나 보낼 수 있어요.';go=['보내기','new'];lock='처음 답장한 사람과 주고받는 일기장이 돼요. 그 뒤로 오가는 글은 잠겨서 두 사람의 폰에서만 열려요.'}
  $('ssWho').textContent=who;$('ssLock').innerHTML=(PH.lock||'')+'<span></span>';$('ssLock').lastChild.textContent=lock;
  $('ssGo').textContent=go[0];$('ssOther').hidden=!other;if(other)$('ssOther').textContent=other[0];
  $('sendSheet').hidden=false;$('ssNo').onclick=()=>$('sendSheet').hidden=true;
  const run=mode=>async()=>{const name=$('ssName').value.trim();try{localStorage.setItem('sai-myname',name)}catch(e){}$('sendSheet').hidden=true;await send3(b,mode,$('ssPhotos').checked)};
  $('ssGo').onclick=run(go[1]);$('ssOther').onclick=run('other')};

// ---- receiving
const S40=x=>String(x||'').slice(0,40),N20=x=>String(x||'').slice(0,20);
const findPair=(id,owner,pair)=>diaries().find(b=>{const s=b.diary.share;return s.id===id&&s.owner===owner&&s.pair===pair});
const findOpen=(id)=>diaries().find(b=>{const s=b.diary.share;return s.id===id&&s.owner===ME&&!s.pair&&!b.diary.received});
function merge(ex,incoming,sender){
  const byId=new Map(ex.diary.entries.map(e=>[e.id,e]));let added=0,changed=0;
  for(const e of incoming){const o=byId.get(e.id);
    if(!o){ex.diary.entries.push(e);added++}
    else if(e.edited>(o.edited||0)&&e.by===sender&&byOf(ex,o)===sender){Object.assign(o,e);changed++}}   // only the writer can change a page
  return {added,changed}}
async function shelve(rec){
  const b=addUserBook(rec);if(!b.spine||!b.front||!b.back){const keep={front:b.front,spine:b.spine,back:b.back};await applyFaces(b);for(const k in keep)if(keep[k])b[k]=keep[k]}
  render();fitTitles();if(await placeNew(b)<0)return null;placeDom();savePlaces();wakePhysics();await store.put(userRecord(b));
  const el=bookButtons[b.id];el?.scrollIntoView({block:'center',behavior:reducedMotionOK()?'auto':'smooth'});el?.classList.add('just-added');setTimeout(()=>el?.classList.remove('just-added'),2200);return b}
function spot(b){bookButtons[b.id]?.scrollIntoView({block:'center',behavior:'smooth'})}
const _importOld=importDiary;
importDiary=async function(file){
  let c;try{c=JSON.parse(await file.text())}catch(e){showToast('일기장 파일을 열지 못했어요',2200);return}
  if(!c||c.sai!=='diary'||c.v!==3)return _importOld(file);
  try{
    const sh=c.share&&typeof c.share.id==='string'?{id:c.share.id.slice(0,80),owner:S40(c.share.owner),ownerName:N20(c.share.ownerName),pair:c.share.pair?S40(c.share.pair):null,pairName:N20(c.share.pairName)}:null;
    const from={id:S40(c.from?.id),name:N20(c.from?.name),key:typeof c.from?.key==='string'&&c.from.key.length<120?c.from.key:''};
    if(!sh||!sh.owner||!from.id||!from.key)throw new Error('header');
    let P;
    if(c.lock){
      const meOwner=sh.owner===ME,mePair=sh.pair===ME;
      if(!meOwner&&!mePair){showToast(`이 일기장은 ${sh.ownerName||'만든 분'}님과 ${sh.pairName||'받은 분'}님 둘만 열 수 있어요`,3000);return}
      if(from.id!==(meOwner?sh.pair:sh.owner)){showToast('이 일기장은 두 사람 사이에서만 오갈 수 있어요',2800);return}
      const ex=findPair(sh.id,sh.owner,sh.pair),known=ex&&(meOwner?ex.diary.share.pairKey:ex.diary.share.ownerKey);
      if(known&&known!==from.key){showToast('다른 기기에서 보낸 일기장이라 열 수 없어요',2800);return}
      try{P=unseal(c.lock,from.key,sh)}catch(e){showToast('잠긴 일기장을 열지 못했어요',2600);return}
    }else{
      if(from.id!==sh.owner||sh.pair)throw new Error('open file must come from its owner');
      if(sh.owner===ME){showToast('내가 보낸 일기장이에요',2000);return}
      P={title:c.title,style:c.style,color:c.color,faces:c.faces,entries:c.entries};
    }
    const pairId=sh.owner===ME?from.id:ME,allowed=new Set([sh.owner,pairId]);
    const incoming=v38Entries(P.entries).map(e=>({...e,by:e.by||sh.owner})).filter(e=>allowed.has(e.by)&&(c.lock||e.by===sh.owner));
    const title=String(P.title||'일기장').slice(0,24);

    if(sh.owner===ME){ // an answer to my diary
      let ex=findPair(sh.id,ME,from.id),fresh=false;
      if(!ex){const open=findOpen(sh.id);if(open){ex=open;fresh=true;Object.assign(ex.diary.share,{pair:from.id,pairName:from.name||sh.pairName,pairKey:from.key})}}
      if(ex){const {added,changed}=merge(ex,incoming,from.id);await saveBook(ex);spot(ex);
        showToast(fresh?`${from.name||'친구'}님이 '${ex.title}'에 답장했어요. 이제 둘이서만 주고받아요`:added||changed?`'${ex.title}'에 새 일기 ${added}편${changed?`, 고친 일기 ${changed}편`:''}이 왔어요`:`'${ex.title}'은(는) 이미 최신이에요`,2800);return}
      // someone new answered the pages I sent around: their exchange gets its own diary
      const orig=diaries().find(b=>b.diary.share.id===sh.id&&b.diary.share.owner===ME);
      const color=orig?.color||(/^#[0-9a-f]{6}$/i.test(P.color||'')?P.color:'#6d3b2a'),plain={bg:color,img:null,title:true};
      const rec={uid:dyUid(),title:orig?.title||title,color,ink:dyInk(color),width:DY.W,height:DY.H,spine:orig?.spine||null,front:orig?.front||null,back:orig?.back||null,added:Date.now(),note:'',
        diary:{faces:orig?JSON.parse(JSON.stringify(orig.diary.faces)):{front:{...plain},spine:{...plain},back:{...plain,title:false}},entries:incoming,
          share:{id:sh.id,owner:ME,ownerName:myName(),ownerKey:KEY.pub,pair:from.id,pairName:from.name||sh.pairName,pairKey:from.key},received:null,style:orig?{...styleOf(orig)}:{font:FONTS[P.style?.font]?P.style.font:'maru',paper:PAPER[P.style?.paper]?P.style.paper:'cream'}}};
      if(await shelve(rec))showToast(`${from.name||'친구'}님과 주고받는 '${rec.title}' 일기장을 새로 꽂았어요`,2800);return}

    // a diary someone else made
    const ex=findPair(sh.id,sh.owner,ME);
    if(ex){const es=ex.diary.share;if(es.ownerKey&&es.ownerKey!==from.key){showToast('다른 기기에서 보낸 일기장이라 열 수 없어요',2800);return}if(!es.ownerKey)es.ownerKey=from.key;if(from.name)es.ownerName=from.name;
      if(P.faces&&c.lock){const f=P.faces;for(const k of ['front','spine','back'])if(okImg(f[k]))ex[k]=f[k]}
      const {added,changed}=merge(ex,incoming,from.id);await saveBook(ex);spot(ex);
      showToast(added||changed?`'${ex.title}'에 새 일기 ${added}편${changed?`, 고친 일기 ${changed}편`:''}이 왔어요`:`'${ex.title}'은(는) 이미 최신이에요`,2600);return}
    const color=/^#[0-9a-f]{6}$/i.test(P.color||'')?P.color:'#6d3b2a',f=P.faces||{},plain={bg:color,img:null,title:true};
    const rec={uid:dyUid(),title,color,ink:dyInk(color),width:DY.W,height:DY.H,spine:okImg(f.spine)?f.spine:null,front:okImg(f.front)?f.front:null,back:okImg(f.back)?f.back:null,added:Date.now(),note:'',
      diary:{faces:{front:{...plain},spine:{...plain},back:{...plain,title:false}},entries:incoming,
        share:{id:sh.id,owner:sh.owner,ownerName:from.name||sh.ownerName,ownerKey:from.key,pair:ME,pairName:myName(),pairKey:KEY.pub},
        received:{at:c.sentAt||null,received:new Date().toISOString(),from:from.name||sh.ownerName||''},style:{font:FONTS[P.style?.font]?P.style.font:'maru',paper:PAPER[P.style?.paper]?P.style.paper:'cream'}}};
    if(await shelve(rec))showToast(`'${rec.title}' 일기장을 받았어요. ${rec.diary.received.from||'보낸 분'}님과 둘이서만 주고받을 수 있어요`,2800)}
  catch(e){console.error(e);showToast('일기장 파일을 열지 못했어요',2200)}};

// a page belongs to the person who wrote it: only they can change it
const _openEditor=openEditor;openEditor=function(e){if(e&&DV.b&&byOf(DV.b,e)!==ME){showToast(`${e.byName||'상대'}님이 쓴 글은 고칠 수 없어요`,2000);return}return _openEditor(e)};

// first-run promise and the rules, in every language
try{const T={ko:['내 일기장은 자유롭게, 주고받은 글은 둘만','내가 쓴 일기장은 누구에게나 보낼 수 있습니다. 다른 사람과 주고받은 글은 잠가서 보내며, 두 사람의 기기에서만 열립니다. 받은 일기장은 보낸 사람에게만 다시 보낼 수 있습니다.'],
  en:['Your diary is yours to share; exchanges stay between two','You can send a diary you wrote to anyone. Pages you exchange with someone are locked so only your two phones can open them. A diary you received can only go back to the person who sent it.'],
  ja:['自分の日記は自由に、やりとりした文章は二人だけ','自分で書いた日記は誰にでも送れます。誰かとやりとりした文章は鍵をかけて送り、二人の端末でしか開けません。受け取った日記は、送ってくれた人にだけ返せます。'],
  zh:['自己的日记可以自由分享，交换的内容只限两人','你自己写的日记可以发给任何人。与他人交换的内容会加密发送，只有你们两人的手机能打开。收到的日记只能发回给寄给你的人。'],
  es:['Tu diario es tuyo; lo que intercambias queda entre dos','Puedes enviar a cualquiera un diario que escribiste tú. Las páginas que intercambias con alguien van cifradas y solo se abren en los teléfonos de los dos. Un diario recibido solo puede volver a quien te lo envió.']};
  const isDy=t=>/일기|diar|日記|日记|diario/i.test(t||'');
  for(const [k,v] of Object.entries(OB_T||{})){const it=v&&v.items;if(!Array.isArray(it))continue;
    it.forEach((x,i)=>{if(Array.isArray(x)&&isDy(x[0])){const t=T[k]||T.en;it[i]=[t[0],t[1],...x.slice(2)]}})}
  if(typeof TUT!=='undefined'&&TUT[3]&&/일기장/.test(TUT[3][1]||''))TUT[3][1]=TUT[3][1].replace(/처음 받은 사람과만 주고받아요\.?/,'내 일기장은 누구에게나 보낼 수 있고, 주고받은 글은 두 사람 폰에서만 열려요.')}catch(e){}

window.RWLOCK={pub:()=>KEY.pub,seal,unseal};
})();
