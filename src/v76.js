
// ===== v101 — 책 안쪽을 찍어 문장 모으기 =====
// The reader: "책을 안쪽을 찍어서 좋아하는 문장을 클릭하면 그 책에 저장도 할 수 있도록 하자 몇 페이지인지 마킹하고".
// In the sentence sheet a button opens the camera. The photo of the page is read on the phone (Apple's Vision, native
// BookScan.text); the lines come back with their places, are joined in reading order and cut into sentences. The reader
// taps the sentences they like; the words go into the sheet with the page number found on the page, to be corrected and
// saved there. The photo is not kept: only the words are.
(()=>{
const NUM=/^[\s\-–—·.|]*(\d{1,4})[\s\-–—·.|]*$/,TERM='.!?…。？！',CLOSE='"\'”’」』)]',HAN=/[\uac00-\ud7a3]/;
// a Korean line may end inside a word: after a syllable that usually ends a word a space is put back, otherwise none
const EOJ=/[은는을를에의도로와과며서다요죠까든게데면만이가고지]$/;
const wt=c=>{if(c===' ')return .33;if(c.charCodeAt(0)>=0x1100)return 1;if(/[A-Z0-9MWmw@%&]/.test(c))return .62;if(/[a-z]/.test(c))return .5;return .34};
function parse(raw){
  const L=(raw||[]).map(l=>({t:String(l.t||'').replace(/\s+/g,' ').trim(),x:+l.x,y:+l.y,w:+l.w,h:+l.h})).filter(l=>l.t&&l.w>0&&l.h>0&&isFinite(l.x+l.y));
  let body=L.filter(l=>!NUM.test(l.t));const nums=L.filter(l=>NUM.test(l.t));
  if(!body.length)return {sentences:[],pages:[],split:null,box:null};
  // two pages side by side: a line down the middle that (almost) no line of text crosses
  let split=null,best=null;
  for(let i=36;i<=64;i++){const s=i/100,cross=body.filter(l=>l.x<s-.012&&l.x+l.w>s+.012).length,a=body.filter(l=>l.x+l.w/2<s).length,b=body.length-a;
    if(a>=3&&b>=3&&cross<=body.length*.05&&(!best||cross<best.c||(cross===best.c&&Math.abs(s-.5)<Math.abs(best.s-.5))))best={s,c:cross}}
  if(best)split=best.s;
  const col=l=>split==null?0:(l.x+l.w/2<split?0:1);
  const top=Math.min(...body.map(l=>l.y)),bot=Math.max(...body.map(l=>l.y+l.h));
  const pages=[];for(const l of nums){const cy=l.y+l.h/2;if(cy<top+.015||cy>bot-.015)pages.push({n:String(+NUM.exec(l.t)[1]),cx:l.x+l.w/2,col:col(l)});else body.push(l)}
  // reading order: left page then right, top to bottom, pieces of one row left to right
  body.sort((a,b)=>col(a)-col(b)||(a.y+a.h/2)-(b.y+b.h/2));
  const rows=[];for(let i=0;i<body.length;){let j=i+1;while(j<body.length&&col(body[j])===col(body[i])&&Math.abs((body[j].y+body[j].h/2)-(body[i].y+body[i].h/2))<Math.min(body[j].h,body[i].h)*.5)j++;
    rows.push(...body.slice(i,j).sort((a,b)=>a.x-b.x));i=j}
  // some books only break a line between words: there most Korean line ends are word endings, and every join gets a space
  let he=0,ht=0;rows.forEach((l,i)=>{if(i&&col(rows[i-1])===col(l)&&HAN.test(rows[i-1].t.slice(-1))&&HAN.test(l.t[0])){ht++;if(EOJ.test(rows[i-1].t))he++}});const wordBreaks=ht>=6&&he/ht>=.5;
  let text='';const map=[],forced=new Set();
  rows.forEach((l,i)=>{if(i){const p=rows[i-1];let sep=' ';
      if(col(p)!==col(l))forced.add(text.length);
      else{const a=p.t.slice(-1),b=l.t[0];
        if(a==='-'&&/[A-Za-z]/.test(p.t.slice(-2,-1))&&/[a-z]/.test(b)){text=text.slice(0,-1);map[map.length-1].e--;sep=''}
        else if(!wordBreaks&&HAN.test(a)&&HAN.test(b)&&!EOJ.test(p.t))sep=''}
      text+=sep}
    map.push({l,s:text.length,e:text.length+l.t.length});text+=l.t});
  const sentences=[],n=text.length;
  const push=(a,b)=>{while(a<b&&text[a]===' ')a++;while(b>a&&text[b-1]===' ')b--;const t=text.slice(a,b);if(b-a<2||!/[0-9A-Za-z\u00c0-\uffff]/.test(t.replace(/[…。？！“”‘’「」『』·—–]/g,'')))return;
    const frags=[];for(const m of map){const s=Math.max(a,m.s)-m.s,e=Math.min(b,m.e)-m.s;if(e<=s)continue;const cs=[...m.l.t];let tot=0,w0=0,w1=0;cs.forEach((c,k)=>{const w=wt(c);if(k<s)w0+=w;if(k<e)w1+=w;tot+=w});
      frags.push({x:m.l.x+m.l.w*w0/tot,y:m.l.y-m.l.h*.12,w:m.l.w*(w1-w0)/tot,h:m.l.h*1.24,col:col(m.l)})}
    if(frags.length)sentences.push({t,frags})};
  let a=0;for(let i=0;i<n;i++){if(forced.has(i)&&i>a){push(a,i);a=i}
    const c=text[i];if(!TERM.includes(c))continue;if(c==='.'&&/\d/.test(text[i-1]||'')&&/\d/.test(text[i+1]||''))continue;
    let j=i+1;while(j<n&&TERM.includes(text[j]))j++;while(j<n&&CLOSE.includes(text[j]))j++;
    if(j>=n||text[j]===' '||forced.has(j)||/[\uac00-\ud7a3“‘「『]/.test(text[j])){push(a,j);a=j;i=j-1}}
  if(a<n)push(a,n);
  const pad=.03,x0=Math.max(0,Math.min(...L.map(l=>l.x))-pad),y0=Math.max(0,Math.min(...L.map(l=>l.y))-pad),x1=Math.min(1,Math.max(...L.map(l=>l.x+l.w))+pad),y1=Math.min(1,Math.max(...L.map(l=>l.y+l.h))+pad);
  return {sentences,pages,split,box:{x:x0,y:y0,w:x1-x0,h:y1-y0}}}
// the page a sentence is on: the number on its own side; with only the other side's number, one more or one less
function pageFor(P,s){if(!P.pages.length||!s)return '';const c=s.frags[0].col,same=P.pages.filter(p=>p.col===c);if(same.length)return same[0].n;
  if(P.split!=null){const v=+P.pages[0].n+(c===1?1:-1);return v>0?String(v):''}return P.pages[0].n}

const icon=n=>{try{return PH[n]||''}catch(e){return ''}};
const el=document.createElement('div');el.id='pagePick';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','찍은 페이지에서 문장 고르기');
el.innerHTML=`<div class="pp-top"><button type="button" class="pp-x" aria-label="닫기">${icon('x')}</button><b>문장 고르기</b><span class="pp-tools"><button type="button" class="pp-zoom" aria-label="크게 보기" aria-pressed="false">${icon('magnifying-glass')}</button><button type="button" class="pp-again" aria-label="다시 찍기">${icon('camera')}</button></span></div>
<div class="pp-view"><div class="pp-stage"><img alt="찍은 페이지"><div class="pp-ov"></div></div><p class="pp-msg" hidden></p></div>
<div class="pp-bar"><p class="pp-pre"></p><div class="pp-row"><label class="pp-pg"><input class="pp-p" inputmode="numeric" maxlength="5" aria-label="쪽수"><span>쪽</span></label><small class="pp-n"></small><button type="button" class="pp-go" disabled>문장 담기</button></div></div>`;
document.body.append(el);
const $=s=>el.querySelector(s),img=$('img'),ov=$('.pp-ov'),stage=$('.pp-stage'),msg=$('.pp-msg'),pre=$('.pp-pre'),pg=$('.pp-p'),go=$('.pp-go'),cnt=$('.pp-n');
const MAX=400;let P=null,picked=[],zoom=1,typed=false,done=null,token=0;
const chosen=()=>picked.slice().sort((a,b)=>a-b).map(i=>P.sentences[i].t).join(' ');
function layout(){const U=(P&&P.box)||{x:0,y:0,w:1,h:1},iw=img.naturalWidth||3,ih=img.naturalHeight||4;stage.style.aspectRatio=String((U.w*iw)/(U.h*ih));stage.style.width=(zoom*100)+'%';
  img.style.width=(100/U.w)+'%';img.style.left=(-U.x/U.w*100)+'%';img.style.top=(-U.y/U.h*100)+'%'}
function paint(){const t=P?chosen():'';for(const f of ov.children){const on=picked.includes(+f.dataset.s);f.classList.toggle('on',on);if(f.hasAttribute('role'))f.setAttribute('aria-pressed',String(on))}
  pre.textContent=t||(P&&P.sentences.length?'마음에 남은 문장을 눌러 주세요':'');pre.classList.toggle('empty',!t);cnt.textContent=t?`${t.length} / ${MAX}`:'';go.disabled=!t;
  if(!typed&&P){const first=picked.length?P.sentences[Math.min(...picked)]:null;pg.value=first?pageFor(P,first):(pg.dataset.keep||'')}}
function show(lines){P=parse(lines);picked=[];ov.replaceChildren();msg.hidden=true;layout();
  if(!P.sentences.length){msg.textContent='글자를 찾지 못했어요. 밝은 곳에서 글이 또렷하게 보이도록 다시 찍어 주세요.';msg.hidden=false;paint();return}
  const U=P.box;P.sentences.forEach((s,i)=>s.frags.forEach((f,k)=>{const d=document.createElement('i');d.className='pp-f';d.dataset.s=i;if(!k){d.setAttribute('role','button');d.setAttribute('aria-label',s.t);d.setAttribute('aria-pressed','false')}
    d.style.cssText=`left:${(f.x-U.x)/U.w*100}%;top:${(f.y-U.y)/U.h*100}%;width:${f.w/U.w*100}%;height:${f.h/U.h*100}%`;ov.append(d)}));paint()}
ov.addEventListener('click',e=>{const f=e.target.closest('.pp-f');if(!f||!P)return;const i=+f.dataset.s,k=picked.indexOf(i);
  if(k>=0)picked.splice(k,1);else{const len=chosen().length+P.sentences[i].t.length+(picked.length?1:0);if(len>MAX){try{showToast(`한 번에 ${MAX}자까지 담을 수 있어요`,1600)}catch(_){}return}picked.push(i)}paint()});
pg.addEventListener('input',()=>{typed=true;pg.value=pg.value.replace(/\D/g,'').slice(0,5)});
$('.pp-zoom').onclick=e=>{zoom=zoom>1?1:1.8;e.currentTarget.setAttribute('aria-pressed',String(zoom>1));layout()};
function close(){token++;el.hidden=true;img.removeAttribute('src');ov.replaceChildren();P=null;picked=[];done=null}
$('.pp-x').onclick=close;
go.onclick=()=>{const t=chosen();if(!t||!done)return;const d=done,p=pg.value.replace(/\D/g,'');close();d({t,p})};
function busy(t){msg.textContent=t;msg.hidden=false}
function load(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.9))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};im.src=u})}
const langs=()=>{let l='ko';try{l=String(DY_LANG||'ko').slice(0,2)}catch(e){}return l==='ja'?['ja-JP','en-US']:l==='en'?['en-US','ko-KR']:['ko-KR','en-US']};
async function read(file){const my=++token;P=null;picked=[];ov.replaceChildren();zoom=1;$('.pp-zoom').setAttribute('aria-pressed','false');el.hidden=false;busy('글자를 읽는 중이에요…');paint();
  let data;try{data=await load(file)}catch(e){if(my===token)busy('사진을 열지 못했어요. 다시 찍어 주세요.');return}
  if(my!==token)return;img.src=data;await new Promise(r=>{if(img.complete&&img.naturalWidth)r();else{img.onload=r;img.onerror=r}});layout();
  let out=null;try{if(!window.Capacitor||!window.Capacitor.nativePromise)throw new Error('none');out=await window.Capacitor.nativePromise('BookScan','text',{image:data,langs:langs()})}
  catch(e){if(my===token)busy(String(e&&e.message)==='none'?'글자 읽기는 아이폰 앱에서 쓸 수 있어요.':'글자를 읽지 못했어요. 다시 찍어 주세요.');return}
  if(my!==token)return;show((out&&out.lines)||[])}
function shoot(){const f=document.createElement('input');f.type='file';f.accept='image/*';f.capture='environment';f.className='pp-file';f.hidden=true;document.body.append(f);
  f.onchange=()=>{const x=f.files&&f.files[0];f.remove();if(x)read(x)};f.oncancel=()=>f.remove();f.click();return f}
$('.pp-again').onclick=()=>shoot();
// ----- v102: "카메라를 올리면 알아서 글씨 인식하고 가져오는건? 거기서 원하는 문장만 드래그 해서" -----
// The live way (native BookScan.live, iOS 17+): the camera marks the text it sees, a tap freezes the picture and the reader
// drags over the words they want with Apple's Live Text. The words come back with their line ends; they are joined here.
function tidy(text,lines){const rows=String(text||'').split(/\n+/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);if(!rows.length)return '';
  const all=lines&&lines.length?lines.map(l=>String(l.t||'').trim()).filter(Boolean):rows;let he=0,ht=0;
  all.forEach((t,i)=>{if(i&&HAN.test(all[i-1].slice(-1))&&HAN.test(t[0])){ht++;if(EOJ.test(all[i-1]))he++}});const wb=ht>=6&&he/ht>=.5;
  let out=rows[0];for(let i=1;i<rows.length;i++){const p=rows[i-1],l=rows[i],a=p.slice(-1),b=l[0];let sep=' ';
    if(a==='-'&&/[A-Za-z]/.test(p.slice(-2,-1))&&/[a-z]/.test(b)){out=out.slice(0,-1);sep=''}else if(!wb&&HAN.test(a)&&HAN.test(b)&&!EOJ.test(p))sep='';out+=sep+l}
  return out}
function pageOf(text,lines){const Q=parse(lines||[]);if(!Q.pages.length)return '';const key=String(text).replace(/\s+/g,'').slice(0,10);
  const s=key&&Q.sentences.find(x=>{const t=x.t.replace(/\s+/g,'');return t.includes(key)||key.includes(t.slice(0,10))});
  return s?pageFor(Q,s):(Q.split==null?Q.pages[0].n:'')}
let noLive=false;
async function live(){if(!window.Capacitor||!window.Capacitor.nativePromise)throw new Error('none');const out=await window.Capacitor.nativePromise('BookScan','live',{langs:langs()});
  if(!out||out.cancelled)return null;const t=tidy(out.text,out.lines).slice(0,MAX);return t?{t,p:pageOf(t,out.lines)}:null}
function fill(sheet,r){const t=sheet.querySelector('.rw-qt'),p=sheet.querySelector('.rw-qp');if(!t||!t.isConnected)return;const cur=t.value.trim();t.value=(cur?cur+' '+r.t:r.t).slice(0,MAX);t.dispatchEvent(new Event('input',{bubbles:true}));if(p&&r.p)p.value=r.p;
  try{showToast('문장을 옮겼어요. 틀린 글자가 있으면 고쳐 주세요',2200)}catch(e){}}
function photo(sheet){const p=sheet.querySelector('.rw-qp');typed=false;pg.value='';pg.dataset.keep=(p&&p.value)||'';done=r=>fill(sheet,r);shoot()}
const qs=document.querySelector('.rw-qsheet');
// from the sheet's own button
async function fromSheet(){try{document.activeElement&&document.activeElement.blur()}catch(e){}
  if(!noLive){try{const r=await live();if(r)fill(qs,r);return}catch(e){noLive=true}}photo(qs)}
// from the camera in the list's heading: the camera first, then the sheet with what was taken
async function fromList(openSheet){let r=null;if(!noLive){try{r=await live();if(!r)return}catch(e){noLive=true}}
  openSheet();if(!qs.querySelector('.rw-qt'))return;if(r){fill(qs,r);setTimeout(()=>{try{document.activeElement&&document.activeElement.blur()}catch(e){}},160)}else photo(qs)}
if(qs){const add=()=>{const t=qs.querySelector('.rw-qt');if(!t||qs.querySelector('.rw-qshot'))return;const b=document.createElement('button');b.type='button';b.className='rw-qshot';b.innerHTML=icon('camera')+'<span>책 페이지 비춰서 가져오기</span>';
    b.onclick=fromSheet;t.before(b);const h=qs.querySelector('.rw-qhint');if(h)h.textContent='찍은 사진은 남지 않고 고른 글자만 옮겨져요.'};
  new MutationObserver(add).observe(qs,{childList:true});add()}
{const plus=document.querySelector('#modal .rw-qadd');if(plus&&qs){plus.setAttribute('aria-label','문장 직접 쓰기');plus.insertAdjacentHTML('afterbegin',icon('plus'));
    const cam=document.createElement('button');cam.type='button';cam.className='rw-qcam';cam.setAttribute('aria-label','책 페이지 비춰서 문장 가져오기');cam.innerHTML=icon('camera');
    const box=document.createElement('span');box.className='rw-qtools';plus.before(box);box.append(cam,plus);cam.onclick=()=>fromList(()=>plus.click())}}
window.RWPAGE={parse,pageFor,tidy,pageOf,read,show:(lines,src)=>{el.hidden=false;if(src)img.src=src;show(lines)}};
})();
