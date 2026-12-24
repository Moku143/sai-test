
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
// the left edge of every character of a line and the right edge of the last (0…1 across the picture). The phone gives each
// character's place when it can (sometimes one box for all the letters of a word: those are shared out by width);
// without that, the line's box is shared out by the usual width of each kind of character.
function edges(l){const n=l.t.length,c=l.c;let xs=null;
  if(Array.isArray(c)&&c.length===2*n){xs=new Array(n+1);let ok=true,i=0;
    while(i<n){let j=i+1;while(j<n&&c[2*j]===c[2*i]&&c[2*j+1]===c[2*i+1])j++;const x0=+c[2*i],x1=+c[2*i+1];if(!(x1>x0)||!isFinite(x0+x1)){ok=false;break}
      let tot=0,acc=0;for(let k=i;k<j;k++)tot+=wt(l.t[k]);for(let k=i;k<j;k++){xs[k]=x0+(x1-x0)*acc/tot;acc+=wt(l.t[k])}i=j}
    if(ok){xs[n]=+c[2*n-1];for(let k=1;k<=n;k++)if(xs[k]<xs[k-1])xs[k]=xs[k-1];if(xs[n]-xs[0]<l.w*.5)ok=false}
    if(!ok)xs=null}
  if(!xs){xs=new Array(n+1);let tot=0,acc=0;for(let k=0;k<n;k++)tot+=wt(l.t[k]);for(let k=0;k<n;k++){xs[k]=l.x+l.w*acc/tot;acc+=wt(l.t[k])}xs[n]=l.x+l.w}
  return xs}
// the pieces of the picture that a stretch [a,b) of the text covers, one per line
function frags(P,a,b){const out=[];for(const m of P.rows){const s=Math.max(a,m.s),e=Math.min(b,m.e);if(e<=s)continue;const x0=m.xs[s-m.s],x1=m.xs[e-m.s];out.push({x:x0,y:m.l.y-m.l.h*.12,w:x1-x0,h:m.l.h*1.24,col:m.col})}return out}
// the place in the text nearest a point of the picture: g is the gap between characters, ch the character under the point
function hit(P,x,y){let m=null,bd=1e9;for(const r of P.rows){const n=r.e-r.s,cy=r.l.y+r.l.h/2,dx=x<r.xs[0]?r.xs[0]-x:x>r.xs[n]?x-r.xs[n]:0,d=Math.abs(y-cy)+dx*.5;if(d<bd){bd=d;m=r}}
  if(!m)return null;const n=m.e-m.s;let k=0;for(let i=1;i<=n;i++)if(Math.abs(m.xs[i]-x)<Math.abs(m.xs[k]-x))k=i;let ch=0;while(ch<n-1&&m.xs[ch+1]<=x)ch++;
  return {g:m.s+k,ch:m.s+ch,col:m.col,inside:Math.abs(y-(m.l.y+m.l.h/2))<=m.l.h*.95&&x>=m.xs[0]-m.l.h&&x<=m.xs[n]+m.l.h}}
function parse(raw){
  const L=(raw||[]).map(l=>{const t=String(l.t||'').replace(/\s+/g,' ').trim();return {t,x:+l.x,y:+l.y,w:+l.w,h:+l.h,c:t===String(l.t||'')?l.c:null}}).filter(l=>l.t&&l.w>0&&l.h>0&&isFinite(l.x+l.y));
  let body=L.filter(l=>!NUM.test(l.t));const nums=L.filter(l=>NUM.test(l.t));
  if(!body.length)return {sentences:[],pages:[],split:null,box:null,text:'',rows:[]};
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
    const first=map.find(m=>m.e>a);if(first)sentences.push({t,a,b,col:first.col})};
  for(const m of map){m.col=col(m.l);m.xs=edges(m.l)}
  let a=0;for(let i=0;i<n;i++){if(forced.has(i)&&i>a){push(a,i);a=i}
    const c=text[i];if(!TERM.includes(c))continue;if(c==='.'&&/\d/.test(text[i-1]||'')&&/\d/.test(text[i+1]||''))continue;
    let j=i+1;while(j<n&&TERM.includes(text[j]))j++;while(j<n&&CLOSE.includes(text[j]))j++;
    if(j>=n||text[j]===' '||forced.has(j)||/[\uac00-\ud7a3“‘「『]/.test(text[j])){push(a,j);a=j;i=j-1}}
  if(a<n)push(a,n);
  const pad=.03,x0=Math.max(0,Math.min(...L.map(l=>l.x))-pad),y0=Math.max(0,Math.min(...L.map(l=>l.y))-pad),x1=Math.min(1,Math.max(...L.map(l=>l.x+l.w))+pad),y1=Math.min(1,Math.max(...L.map(l=>l.y+l.h))+pad);
  return {sentences,pages,split,box:{x:x0,y:y0,w:x1-x0,h:y1-y0},text,rows:map}}
// the page a sentence is on: the number on its own side; with only the other side's number, one more or one less
function pageFor(P,s){if(!P.pages.length||!s)return '';const c=s.col,same=P.pages.filter(p=>p.col===c);if(same.length)return same[0].n;
  if(P.split!=null){const v=+P.pages[0].n+(c===1?1:-1);return v>0?String(v):''}return P.pages[0].n}

const icon=n=>{try{return PH[n]||''}catch(e){return ''}};
// ----- v104: "글씨를 약간 형광펜 긋듯이 인식하면 좋겠던데 지금은 무슨 쭈글 쭈글 하다가 말다가" -----
// The page stands still and the reader marks it like paper: a finger drawn over the words colours them, from where it
// went down to where it is now, in reading order (so a slanting stroke takes whole lines between). A loupe over the finger
// shows the spot. A tap takes one whole sentence; a tap on a coloured stretch rubs it out.
const el=document.createElement('div');el.id='pagePick';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','찍은 페이지에서 문장 고르기');
el.innerHTML=`<div class="pp-top"><button type="button" class="pp-x" aria-label="닫기">${icon('x')}</button><b>문장 고르기</b><span class="pp-tools"><button type="button" class="pp-clear" aria-label="칠한 것 모두 지우기" disabled>${icon('arrow-counter-clockwise')}</button><button type="button" class="pp-again" aria-label="다시 찍기">${icon('camera')}</button></span></div>
<div class="pp-view"><div class="pp-stage"><img alt="찍은 페이지"><div class="pp-ov"></div></div><p class="pp-say" hidden></p><p class="pp-msg" hidden></p></div>
<div class="pp-bar"><div class="pp-inks" role="radiogroup" aria-label="형광펜 색"></div><p class="pp-pre"></p><div class="pp-row"><label class="pp-pg"><input class="pp-p" inputmode="numeric" maxlength="5" aria-label="쪽수"><span>쪽</span></label><small class="pp-n"></small><button type="button" class="pp-go" disabled>문장 기록</button></div></div>`;
document.body.append(el);
const $=s=>el.querySelector(s),img=$('img'),ov=$('.pp-ov'),stage=$('.pp-stage'),view=$('.pp-view'),say=$('.pp-say'),inks=$('.pp-inks'),msg=$('.pp-msg'),pre=$('.pp-pre'),pg=$('.pp-p'),go=$('.pp-go'),cnt=$('.pp-n'),clear=$('.pp-clear');
const MAX=400,HINT='형광펜처럼 문장 위를 손가락으로 그어 주세요. 톡 누르면 한 문장이 골라져요.';
// v127 — 사용자: "형광펜 칠할때 색상 좀 더 잘보이게 처리해주고 확대 시켜주지 말고 줄 그으면 바로 밑에 글씨 나오도록" → 시안 6색 →
// "레몬에 형광을 좀 넣어줘 · 아니면 색상 여러개 다 추가해줘". Six inks, each stroke keeps the ink it was drawn with; no loupe;
// the words just marked appear in a strip right under the marked lines.
const HL=[['형광 레몬','#f1ff2e'],['연두','#a9f53f'],['핑크','#ff94d1'],['귤색','#ffb03d'],['하늘','#82deff'],['연보라','#c9aaff']];
let ink=0;try{ink=Math.max(0,Math.min(HL.length-1,parseInt(localStorage.getItem('rw-hl'),10)||0))}catch(e){}
HL.forEach(([n,c],i)=>{const b=document.createElement('button');b.type='button';b.className='pp-ink';b.setAttribute('role','radio');b.setAttribute('aria-label',n);b.style.setProperty('--c',c);
  b.onclick=()=>{ink=i;try{localStorage.setItem('rw-hl',String(i))}catch(e){}inkPaint()};inks.append(b)});
function inkPaint(){[...inks.children].forEach((b,i)=>b.setAttribute('aria-checked',String(i===ink)))}inkPaint();
let P=null,sel=[],typed=false,done=null,token=0;
const tidyUp=r=>{let out=[];for(const x of r){if(!(x[1]>x[0]))continue;const c=x[2]|0;let a=x[0],b=x[1];const keep=[];
    for(const o of out){if(o[1]<a||o[0]>b){keep.push(o);continue}if((o[2]|0)===c){a=Math.min(a,o[0]);b=Math.max(b,o[1]);continue}
      if(o[0]<a)keep.push([o[0],a,o[2]|0]);if(o[1]>b)keep.push([b,o[1],o[2]|0])}
    keep.push([a,b,c]);out=keep}
  return out.filter(x=>x[1]>x[0]).sort((p,q)=>p[0]-q[0])};
const words=r=>P?r.map(([a,b])=>P.text.slice(a,b).trim()).filter(Boolean).join(' '):'';
const area=()=>(P&&P.box)||{x:0,y:0,w:1,h:1};
function layout(){const U=area(),iw=img.naturalWidth||3,ih=img.naturalHeight||4,ar=(U.w*iw)/(U.h*ih),vw=view.clientWidth,vh=view.clientHeight;if(!vw||!vh)return;
  let w=vw,h=w/ar;if(h>vh){h=vh;w=h*ar}stage.style.width=w+'px';stage.style.height=h+'px';img.style.width=(100/U.w)+'%';img.style.left=(-U.x/U.w*100)+'%';img.style.top=(-U.y/U.h*100)+'%'}
addEventListener('resize',()=>{if(!el.hidden)layout()});
function paint(r){r=r||sel;const U=area(),t=words(r);for(const h of [...ov.querySelectorAll('.pp-h')])h.remove();
  if(P)for(const [a,b,c] of r)for(const f of frags(P,a,b)){const d=document.createElement('i');d.className='pp-h';d.style.cssText=`background:${HL[c|0][1]};left:${(f.x-U.x)/U.w*100}%;top:${(f.y-U.y)/U.h*100}%;width:${f.w/U.w*100}%;height:${f.h/U.h*100}%`;ov.prepend(d)}
  for(const f of ov.querySelectorAll('.pp-f')){const s=P.sentences[+f.dataset.s];f.setAttribute('aria-pressed',String(r.some(x=>x[0]<=s.a&&x[1]>=s.b)))}
  pre.textContent=t||(P&&P.sentences.length?HINT:'');pre.classList.toggle('empty',!t);cnt.textContent=t?`${t.length} / ${MAX}`:'';go.disabled=!t;clear.disabled=!r.length;
  if(!typed&&P){const first=r.length?P.rows.find(m=>m.e>r[0][0]):null;pg.value=first?pageFor(P,first):(pg.dataset.keep||'')}}
const full=()=>{try{showToast(`한 번에 ${MAX}자까지 담을 수 있어요`,1600)}catch(_){}};
function toggle(s){const k=sel.findIndex(x=>x[0]<=s.a&&x[1]>=s.b);if(k>=0){const [a,b,c]=sel[k];sel.splice(k,1);if(a<s.a)sel.push([a,s.a,c|0]);if(b>s.b)sel.push([s.b,b,c|0]);sel=tidyUp(sel);hush()}
  else{const next=tidyUp(sel.concat([[s.a,s.b,ink]]));if(words(next).length>MAX){full();return}sel=next;tell(s.a,s.b,true)}paint()}
// the words just marked, right under the marked lines (over them when there is no room below); gone a moment after the finger lifts
let sayT=0;function hush(){clearTimeout(sayT);say.hidden=true}
function tell(a,b,done){if(!P)return;const t=words([[a,b]]),fr=frags(P,a,b);if(!t||!fr.length){hush();return}clearTimeout(sayT);
  const U=area(),sr=stage.getBoundingClientRect(),vr=view.getBoundingClientRect(),Y=f=>sr.top-vr.top+(f-U.y)/U.h*sr.height;
  const top=Math.min(...fr.map(f=>Y(f.y))),bot=Math.max(...fr.map(f=>Y(f.y+f.h)));
  say.textContent=t;say.style.setProperty('--c',HL[ink][1]);say.hidden=false;const h=say.offsetHeight;
  let y=bot+9;if(y+h>vr.height-6)y=top-h-9;say.style.top=Math.max(6,Math.min(vr.height-h-6,y))+'px';
  if(done)sayT=setTimeout(()=>{say.hidden=true},2600)}
function show(lines){P=parse(lines);sel=[];ov.replaceChildren();msg.hidden=true;layout();
  if(!P.sentences.length){msg.textContent='글자를 찾지 못했어요. 밝은 곳에서 글이 또렷하게 보이도록 다시 찍어 주세요.';msg.hidden=false;paint();return}
  // one button per sentence for VoiceOver and keyboards; fingers go to the page itself
  const U=P.box;P.sentences.forEach((s,i)=>{const f=frags(P,s.a,s.b)[0];if(!f)return;const d=document.createElement('i');d.className='pp-f';d.dataset.s=i;d.setAttribute('role','button');d.setAttribute('aria-label',s.t);d.setAttribute('aria-pressed','false');
    d.style.cssText=`left:${(f.x-U.x)/U.w*100}%;top:${(f.y-U.y)/U.h*100}%;width:${f.w/U.w*100}%;height:${f.h/U.h*100}%`;d.addEventListener('click',()=>toggle(s));ov.append(d)});paint()}
// finger on the page
const at=e=>{const r=stage.getBoundingClientRect(),U=area();return {x:U.x+(e.clientX-r.left)/r.width*U.w,y:U.y+(e.clientY-r.top)/r.height*U.h}};
let pen=null;
ov.addEventListener('pointerdown',e=>{if(!P||!P.rows.length||pen)return;const p=at(e),h=hit(P,p.x,p.y);if(!h)return;pen={id:e.pointerId,x:e.clientX,y:e.clientY,h,drawn:false,base:sel.map(x=>x.slice()),cur:null,ab:null};hush();try{ov.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
ov.addEventListener('pointermove',e=>{if(!pen||e.pointerId!==pen.id)return;if(!pen.drawn&&Math.hypot(e.clientX-pen.x,e.clientY-pen.y)<8)return;pen.drawn=true;
  const p=at(e),h=hit(P,p.x,p.y);if(h){const a=Math.min(pen.h.g,h.g),b=Math.max(pen.h.g,h.g),next=tidyUp(pen.base.concat([[a,b,ink]]));if(words(next).length<=MAX){pen.cur=next;pen.ab=[a,b];paint(next);tell(a,b,false)}else if(!pen.over){pen.over=true;full()}}e.preventDefault()});
function lift(e,cancel){if(!pen||e.pointerId!==pen.id)return;const q=pen;pen=null;try{ov.releasePointerCapture(e.pointerId)}catch(_){}
  if(cancel){hush();paint();return}
  if(q.drawn){if(q.cur)sel=q.cur;paint();if(q.cur&&q.ab)tell(q.ab[0],q.ab[1],true);else hush();return}
  if(!q.h.inside)return;const k=sel.findIndex(x=>x[0]<=q.h.ch&&x[1]>q.h.ch);if(k>=0){sel.splice(k,1);hush();paint();return}   // a tap on a coloured stretch rubs it out
  const s=P.sentences.find(x=>x.a<=q.h.ch&&x.b>q.h.ch);if(s)toggle(s)}
ov.addEventListener('pointerup',e=>lift(e,false));ov.addEventListener('pointercancel',e=>lift(e,true));
clear.onclick=()=>{sel=[];hush();paint()};
pg.addEventListener('input',()=>{typed=true;pg.value=pg.value.replace(/\D/g,'').slice(0,5)});
function close(){token++;el.hidden=true;img.removeAttribute('src');ov.replaceChildren();hush();P=null;sel=[];pen=null;done=null}
$('.pp-x').onclick=close;
go.onclick=()=>{const t=words(sel);if(!t||!done)return;const d=done,p=pg.value.replace(/\D/g,'');close();d({t,p})};
function busy(t){msg.textContent=t;msg.hidden=false}
function load(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.9))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};im.src=u})}
const langs=()=>{let l='ko';try{l=String(DY_LANG||'ko').slice(0,2)}catch(e){}return l==='ja'?['ja-JP','en-US']:l==='en'?['en-US','ko-KR']:['ko-KR','en-US']};
const native=(m,o)=>{if(!window.Capacitor||!window.Capacitor.nativePromise)return Promise.reject(new Error('none'));return window.Capacitor.nativePromise('BookScan',m,o)};
async function put(data){img.src=data;await new Promise(r=>{if(img.complete&&img.naturalWidth)r();else{img.onload=r;img.onerror=r}});layout()}
// a photo from the phone's own camera (the way for phones without the page camera): read here, then marked
async function read(file){const my=++token;P=null;sel=[];ov.replaceChildren();el.hidden=false;busy('글자를 읽는 중이에요…');paint();
  let data;try{data=await load(file)}catch(e){if(my===token)busy('사진을 열지 못했어요. 다시 찍어 주세요.');return}
  if(my!==token)return;await put(data);
  let out=null;try{out=await native('text',{image:data,langs:langs()})}
  catch(e){if(my===token)busy(String(e&&e.message)==='none'?'글자 읽기는 아이폰 앱에서 쓸 수 있어요.':'글자를 읽지 못했어요. 다시 찍어 주세요.');return}
  if(my!==token)return;show((out&&out.lines)||[])}
function shoot(){const f=document.createElement('input');f.type='file';f.accept='image/*';f.capture='environment';f.className='pp-file';f.hidden=true;document.body.append(f);
  f.onchange=()=>{const x=f.files&&f.files[0];f.remove();if(x)read(x)};f.oncancel=()=>f.remove();f.click();return f}
// The page camera (native BookScan.live, iOS 17+): a plain steady picture, one button; it hands back the still page and
// its lines, already read. Where it is missing the phone's own camera is used instead.
let noLive=false;
async function scan(keep,after){typed=false;pg.value='';pg.dataset.keep=keep||'';done=after;
  if(!noLive){let out=null;try{out=await native('live',{langs:langs()})}catch(e){noLive=true}
    if(!noLive){if(!out||out.cancelled||!out.image){if(el.hidden)done=null;return}const my=++token;P=null;sel=[];ov.replaceChildren();msg.hidden=true;el.hidden=false;await put(out.image);if(my!==token)return;show(out.lines||[]);return}}
  shoot()}
$('.pp-again').onclick=()=>scan(pg.dataset.keep,done);
function fill(sheet,r){const t=sheet.querySelector('.rw-qt'),p=sheet.querySelector('.rw-qp');if(!t||!t.isConnected)return;const cur=t.value.trim();t.value=(cur?cur+' '+r.t:r.t).slice(0,MAX);t.dispatchEvent(new Event('input',{bubbles:true}));if(p&&r.p)p.value=r.p;
  try{showToast('문장을 옮겼어요. 틀린 글자가 있으면 고쳐 주세요',2200)}catch(e){}}
const qs=document.querySelector('.rw-qsheet'),calm=()=>{try{document.activeElement&&document.activeElement.blur()}catch(e){}};
if(qs){const add=()=>{const t=qs.querySelector('.rw-qt');if(!t||qs.querySelector('.rw-qshot'))return;const b=document.createElement('button');b.type='button';b.className='rw-qshot';b.innerHTML=icon('camera')+'<span>책 페이지 찍어서 형광펜으로 긋기</span>';
    b.onclick=()=>{calm();const p=qs.querySelector('.rw-qp');scan(p&&p.value,r=>fill(qs,r))};t.before(b);const h=qs.querySelector('.rw-qhint');if(h)h.textContent='찍은 사진은 남지 않고 고른 글자만 옮겨져요.'};
  new MutationObserver(add).observe(qs,{childList:true});add()}
{const plus=document.querySelector('#modal .rw-qadd');if(plus&&qs){plus.setAttribute('aria-label','문장 직접 쓰기');plus.insertAdjacentHTML('afterbegin',icon('plus'));
    const cam=document.createElement('button');cam.type='button';cam.className='rw-qcam';cam.setAttribute('aria-label','책 페이지 찍어서 문장 가져오기');cam.innerHTML=icon('camera');
    const box=document.createElement('span');box.className='rw-qtools';plus.before(box);box.append(cam,plus);
    cam.onclick=()=>scan('',r=>{plus.click();if(qs.querySelector('.rw-qt')){fill(qs,r);setTimeout(calm,160)}})}}
window.RWPAGE={parse,pageFor,hit,frags,read,show:(lines,src)=>{el.hidden=false;if(src)img.src=src;show(lines)}};
})();
