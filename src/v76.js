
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
// v135 — how a line lies on the picture: its middle, its slope (dy/dx, both counted 0…1 of the picture) and its
// thickness. The phone gives the line's own four corners when it can (q: top left, top right, bottom right, bottom
// left); a slanting line's box is far taller than the line. They are used only if they agree with the box, so a wrong
// answer costs nothing. Without them a line is its box. `sure`: long enough for its slope to be trusted.
function lie(l){const q=l.q,flat={cx:l.x+l.w/2,cy:l.y+l.h/2,k:0,ht:l.h,sure:false};
  if(!Array.isArray(q)||q.length!==8||!q.every(v=>typeof v==='number'&&isFinite(v)))return flat;
  const xs=[q[0],q[2],q[4],q[6]],ys=[q[1],q[3],q[5],q[7]],tol=l.h*.35+.004;
  if(Math.abs(Math.min(...xs)-l.x)>tol||Math.abs(Math.max(...xs)-l.x-l.w)>tol||Math.abs(Math.min(...ys)-l.y)>tol||Math.abs(Math.max(...ys)-l.y-l.h)>tol)return flat;
  const ax=(q[0]+q[6])/2,ay=(q[1]+q[7])/2,bx=(q[2]+q[4])/2,by=(q[3]+q[5])/2,ht=((q[7]-q[1])+(q[5]-q[3]))/2,k=(by-ay)/(bx-ax);
  if(!(bx-ax>l.w*.5)||!(ht>l.h*.15)||!(ht<=l.h*1.05)||!(Math.abs(k)<.75))return flat;
  return {cx:(ax+bx)/2,cy:(ay+by)/2,k,ht,sure:bx-ax>ht*4}}
const yc=(m,x)=>m.cy+m.k*(x-m.cx);   // the middle of a line's height at x
// the pieces of the picture that a stretch [a,b) of the text covers, one per line (dy: how far the piece slants over its width)
function frags(P,a,b){const out=[];for(const m of P.rows){const s=Math.max(a,m.s),e=Math.min(b,m.e);if(e<=s)continue;const x0=m.xs[s-m.s],x1=m.xs[e-m.s];
    out.push({x:x0,y:yc(m,(x0+x1)/2)-m.ht*.62,w:x1-x0,h:m.ht*1.24,dy:m.k*(x1-x0),col:m.col})}return out}
// the place in the text nearest a point of the picture: g is the gap between characters, ch the character under the point
function hit(P,x,y){let m=null,bd=1e9;for(const r of P.rows){const n=r.e-r.s,dx=x<r.xs[0]?r.xs[0]-x:x>r.xs[n]?x-r.xs[n]:0,d=Math.abs(y-yc(r,x))+dx*.5;if(d<bd){bd=d;m=r}}
  if(!m)return null;const n=m.e-m.s;let k=0;for(let i=1;i<=n;i++)if(Math.abs(m.xs[i]-x)<Math.abs(m.xs[k]-x))k=i;let ch=0;while(ch<n-1&&m.xs[ch+1]<=x)ch++;
  return {g:m.s+k,ch:m.s+ch,col:m.col,inside:Math.abs(y-yc(m,x))<=m.ht*.95&&x>=m.xs[0]-m.ht&&x<=m.xs[n]+m.ht}}
// the line nearest a point, counted in line spacings (pt, set in show): within `reach` spacings of its middle, and little
// further than a letter past its ends (a: the picture's height over its width)
function near(P,x,y,reach,a){let m=null,bd=1e9;for(const r of P.rows){const n=r.e-r.s,sl=r.ht*(a||4/3)*1.2;if(x<r.xs[0]-sl||x>r.xs[n]+sl)continue;
    const d=Math.abs(y-yc(r,x))/(r.pt||r.ht*2.2);if(d<=reach&&d<bd){bd=d;m=r}}return m}
// how far apart the lines stand here: from each line to the nearest one above or below it on its own page
function spacing(P){for(const r of P.rows){const n=r.e-r.s,a=r.xs[0],b=r.xs[n];let d=1e9;for(const o of P.rows){if(o===r||o.col!==r.col)continue;const k=o.e-o.s,l=Math.max(a,o.xs[0]),g=Math.min(b,o.xs[k]);if(g<=l)continue;const v=Math.abs(yc(o,(l+g)/2)-yc(r,(l+g)/2));if(v>r.ht*.5&&v<d)d=v}
    r.pt=Math.max(r.ht*1.15,Math.min(r.ht*3,d>1e8?r.ht*2.2:d))}}
function parse(raw){
  const L=(raw||[]).map(l=>{const t=String(l.t||'').replace(/\s+/g,' ').trim();return {t,x:+l.x,y:+l.y,w:+l.w,h:+l.h,c:t===String(l.t||'')?l.c:null,q:l.q}}).filter(l=>l.t&&l.w>0&&l.h>0&&isFinite(l.x+l.y));for(const l of L)l.g=lie(l);
  let body=L.filter(l=>!NUM.test(l.t));const nums=L.filter(l=>NUM.test(l.t));
  if(!body.length)return {sentences:[],pages:[],split:null,box:null,text:'',rows:[]};
  // two pages side by side: a line down the middle that (almost) no line of text crosses
  let split=null,best=null;
  for(let i=36;i<=64;i++){const s=i/100,cross=body.filter(l=>l.x<s-.012&&l.x+l.w>s+.012).length,a=body.filter(l=>l.x+l.w/2<s).length,b=body.length-a;
    if(a>=3&&b>=3&&cross<=body.length*.05&&(!best||cross<best.c||(cross===best.c&&Math.abs(s-.5)<Math.abs(best.s-.5))))best={s,c:cross}}
  if(best)split=best.s;
  // v135 — a sliver of the facing page at one side (line ends cut off by the picture's edge, a clear gap from this page):
  // set apart as its own page, so its words never land between this page's lines ("옆에 글씨까지 인식이 된다")
  if(split==null&&body.length>=4){const by=body.slice().sort((a,b)=>a.x-b.x);let end=by[0].x+by[0].w;
    for(let i=1;i<by.length;i++){const g=by[i].x-end;
      if(g>.04){const left=by.slice(0,i),right=by.slice(i);
        if((left.length>=3&&Math.max(...right.map(l=>l.x+l.w))>.95)||(right.length>=3&&Math.min(...left.map(l=>l.x))<.05)){split=end+g/2;break}}
      end=Math.max(end,by[i].x+by[i].w)}}
  const col=l=>split==null?0:(l.x+l.w/2<split?0:1);
  const top=Math.min(...body.map(l=>l.y)),bot=Math.max(...body.map(l=>l.y+l.h));
  const pages=[];for(const l of nums){const cy=l.y+l.h/2;if(cy<top+.015||cy>bot-.015)pages.push({n:String(+NUM.exec(l.t)[1]),cx:l.x+l.w/2,col:col(l)});else body.push(l)}
  // reading order: left page then right, top to bottom, pieces of one row left to right. On a slanting page "top to
  // bottom" is counted along the slant: each line's height is taken where it would cross the middle of its page,
  // with the page's own slope (the middle one of its long lines); short lines, whose own slope is a guess, take it too.
  const K=[0,1].map(c=>{const v=body.filter(l=>col(l)===c&&l.g.sure).map(l=>l.g.k).sort((a,b)=>a-b);return v.length?v[v.length>>1]:0});
  for(const l of body)if(!l.g.sure)l.g.k=K[col(l)];
  const xr=c=>split==null?.5:(c?(1+split)/2:split/2),key=l=>l.g.cy+K[col(l)]*(xr(col(l))-l.g.cx);
  body.sort((a,b)=>col(a)-col(b)||key(a)-key(b));
  const rows=[];for(let i=0;i<body.length;){let j=i+1;while(j<body.length&&col(body[j])===col(body[i])&&Math.abs(key(body[j])-key(body[i]))<Math.min(body[j].g.ht,body[i].g.ht)*.5)j++;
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
    const first=map.find(m=>m.e>a);let z=t;while(z&&CLOSE.includes(z.slice(-1)))z=z.slice(0,-1);
    if(first)sentences.push({t,a,b,col:first.col,whole:!!z&&TERM.includes(z.slice(-1))})};   // whole: it ends as a sentence does
  for(const m of map){m.col=col(m.l);m.xs=edges(m.l);const g=m.l.g;m.cx=g.cx;m.cy=g.cy;m.k=g.k;m.ht=g.ht}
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
// The page stands still and the reader marks it like paper: a finger drawn over the words colours them. A tap takes one
// whole sentence; a tap on a coloured stretch rubs it out.
// ----- v135: "옆에 글씨까지 인식이 된다 문단을 그 줄 처리 하지말고 그으면 그 그은 부분만 글씨를 읽어줘" -----
// Until now a stroke took everything between where the finger went down and where it was, in reading order: whole
// lines in between, and with them a line of the facing page that happened to sit at that height. Now ink goes only
// where the finger goes: on each line it passes over, the letters under its path, and nothing else. The line under
// the finger follows the finger (pull back and the ink comes off again); a line the finger has left keeps what it got.
// A tap still takes a sentence, but only one that ends as a sentence does: in verse (no full stops) it takes the line.
// ----- v145: "형광펜 칠할때 뭔가 너무 부드럽지 않고 딱딱해 위에 글씨가 가려서 쭉 긋기도 힘들고 이게 따닥 따닥 그어져서 이어서 긋기가 힘들어" -----
// What made it so: the ink grew a letter at a time; a finger half a line off its line broke the stroke, or jumped to the
// next line; the strip with the words just marked lay over the lines still to be marked; and the bar below grew with the
// words, which pushed the page up under the finger. Now:
//   - the ink's end is where the finger is, at every frame; the ends glide to the letters when the finger lifts;
//   - a stroke keeps to its line. It is let go only when the finger is well away from it (1.6 line spacings), or turns
//     back towards the start of another line: the line it leaves stays as it was drawn, the next one starts where the
//     finger turns;
//   - pulling back slowly takes ink off the end; sweeping back does not;
//   - a stroke that starts where another ended joins it, without a letter left out between them;
//   - nothing lies over the page. The words are in the bar below, those of this stroke in its ink, and the bar keeps its size.
const el=document.createElement('div');el.id='pagePick';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','찍은 페이지에서 문장 고르기');
el.innerHTML=`<div class="pp-top"><button type="button" class="pp-x" aria-label="닫기">${icon('x')}</button><b>문장 고르기</b><span class="pp-tools"><button type="button" class="pp-clear" aria-label="칠한 것 모두 지우기" disabled>${icon('arrow-counter-clockwise')}</button><button type="button" class="pp-again" aria-label="다시 찍기">${icon('camera')}</button></span></div>
<div class="pp-view"><div class="pp-stage"><img alt="찍은 페이지"><div class="pp-marks" aria-hidden="true"></div><div class="pp-ov"></div></div><p class="pp-msg" hidden></p></div>
<div class="pp-bar"><div class="pp-inks" role="radiogroup" aria-label="형광펜 색"></div><p class="pp-pre"></p><div class="pp-row"><label class="pp-pg"><input class="pp-p" inputmode="numeric" maxlength="5" aria-label="쪽수"><span>쪽</span></label><small class="pp-n"></small><button type="button" class="pp-go" disabled>문장 기록</button></div></div>`;
document.body.append(el);
const $=s=>el.querySelector(s),img=$('img'),ov=$('.pp-ov'),stage=$('.pp-stage'),view=$('.pp-view'),sheet=$('.pp-marks'),inks=$('.pp-inks'),msg=$('.pp-msg'),pre=$('.pp-pre'),pg=$('.pp-p'),go=$('.pp-go'),cnt=$('.pp-n'),clear=$('.pp-clear');
const MAX=400,HINT='형광펜처럼 글자 위를 손가락으로 그어 주세요. 그은 글자만 담겨요. 톡 누르면 한 문장이 골라져요.';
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
const asp=()=>(img.naturalHeight||4)/(img.naturalWidth||3);
// one mark: a stretch x0…x1 (0…1 of the picture's width) of a line; it slants with its line
function mark(d,m,x0,x1,c){const U=area(),h=m.ht*1.54,y=yc(m,(x0+x1)/2),t=d.style;t.left=(x0-U.x)/U.w*100+'%';t.width=Math.max(0,x1-x0)/U.w*100+'%';t.top=(y-h/2-U.y)/U.h*100+'%';t.height=h/U.h*100+'%';t.background=HL[c|0][1];
  t.transform=Math.abs(m.k)>2e-4?`skewY(${Math.atan(m.k*asp()).toFixed(4)}rad)`:''}
const blot=()=>{const d=document.createElement('i');d.className='pp-h';return d};
let resting=0;const rest=()=>{if(resting){clearTimeout(resting);resting=0;marks(sel)}};
function marks(r){const kids=[...sheet.children];let i=0;if(P)for(const [a,b,c] of r)for(const m of P.rows){const s=Math.max(a,m.s),e=Math.min(b,m.e);if(e<=s)continue;let d=kids[i++];if(!d){d=blot();sheet.append(d)}d.className='pp-h';mark(d,m,m.xs[s-m.s],m.xs[e-m.s],c)}
  for(;i<kids.length;i++)kids[i].remove()}
// the words in the bar; `now`: the stretches of the text this stroke has taken, shown in its ink and kept in sight
let shown='';
function bar(r,now){const t=words(r);
  for(const f of ov.querySelectorAll('.pp-f')){const s=P.sentences[+f.dataset.s],on=String(r.some(x=>x[0]<=s.a&&x[1]>=s.b));if(f.getAttribute('aria-pressed')!==on)f.setAttribute('aria-pressed',on)}
  const key=(P&&P.sentences.length?1:0)+t+'|'+(now||[]).join(';')+'|'+ink;if(key!==shown){shown=key;
    if(!t)pre.textContent=P&&P.sentences.length?HINT:'';
    else{const out=[];let first=null;for(const [a,b] of r){let s=a,e=b;while(s<e&&P.text[s]===' ')s++;while(e>s&&P.text[e-1]===' ')e--;if(e<=s)continue;if(out.length)out.push(' ');let k=s;
        for(const [x,y] of now||[]){const u=Math.max(k,x),v=Math.min(e,y);if(v<=u)continue;if(u>k)out.push(P.text.slice(k,u));const q=document.createElement('mark');q.textContent=P.text.slice(u,v);q.style.setProperty('--c',HL[ink][1]);out.push(q);first=q;k=v}
        if(k<e)out.push(P.text.slice(k,e))}
      pre.replaceChildren(...out);if(first)pre.scrollTop=Math.max(0,first.offsetTop+first.offsetHeight-pre.clientHeight);else pre.scrollTop=pre.scrollHeight}
    pre.classList.toggle('empty',!t);cnt.textContent=t?`${t.length} / ${MAX}`:''}
  go.disabled=!t;clear.disabled=!r.length;
  if(!typed&&P){const first=r.length?P.rows.find(m=>m.e>r[0][0]):null,v=first?pageFor(P,first):(pg.dataset.keep||'');if(pg.value!==v)pg.value=v}}
function paint(r,now){r=r||sel;marks(r);bar(r,now)}
const full=()=>{try{showToast(`한 번에 ${MAX}자까지 담을 수 있어요`,1600)}catch(_){}};
function toggle(s){const k=sel.findIndex(x=>x[0]<=s.a&&x[1]>=s.b);if(k>=0){const [a,b,c]=sel[k];sel.splice(k,1);if(a<s.a)sel.push([a,s.a,c|0]);if(b>s.b)sel.push([s.b,b,c|0]);sel=tidyUp(sel);paint()}
  else{const next=tidyUp(sel.concat([[s.a,s.b,ink]]));if(words(next).length>MAX){full();return}sel=next;paint(sel,[[s.a,s.b]])}}
function show(lines){P=parse(lines);spacing(P);sel=[];pen=null;rest();sheet.replaceChildren();ov.replaceChildren();msg.hidden=true;layout();
  if(!P.sentences.length){msg.textContent='글자를 찾지 못했어요. 밝은 곳에서 글이 또렷하게 보이도록 다시 찍어 주세요.';msg.hidden=false;paint();return}
  // one button per sentence for VoiceOver and keyboards; fingers go to the page itself
  const U=P.box;P.sentences.forEach((s,i)=>{const f=frags(P,s.a,s.b)[0];if(!f)return;const d=document.createElement('i');d.className='pp-f';d.dataset.s=i;d.setAttribute('role','button');d.setAttribute('aria-label',s.t);d.setAttribute('aria-pressed','false');
    d.style.cssText=`left:${(f.x-U.x)/U.w*100}%;top:${(f.y-U.y)/U.h*100}%;width:${f.w/U.w*100}%;height:${f.h/U.h*100}%`;d.addEventListener('click',()=>toggle(s));ov.append(d)});paint()}
// finger on the page
const at=e=>{const r=stage.getBoundingClientRect(),U=area();return {x:U.x+(e.clientX-r.left)/r.width*U.w,y:U.y+(e.clientY-r.top)/r.height*U.h}};
let pen=null,frame=0;
// A stroke is the finger's path, looked at every few points of the screen, as runs along lines. A run knows its line, how
// far left and right it has reached (lo, hi), which way it was going (end: 1 right, 0 left), and whether its end is being
// taken back (cut: then the ink ends at the finger).
const STEP=3,SLOW=.35;                              // SLOW: points per millisecond
const begin=(m,x)=>{const u={m,lo:x,hi:x,x,end:1,cut:false,len:0,pts:[],left:0};pen.runs.push(u);return pen.run=u};
function step(cx,cy,slow,t){const g=pen.g,x=g.U.x+(cx-g.l)/g.w*g.U.w,y=g.U.y+(cy-g.t)/g.h*g.U.h,k=g.w/g.U.w,A=asp();let u=pen.run;
  if(pen.hop){const h=pen.hop,go=(x-h.x)*h.d*k;                                   // on its way back to the start of another line
    if(go>=0){const m=near(P,x,y,.32,A);h.on=m&&slow&&m===h.m?h.on+go:0;if(!h.on)h.from=x;h.m=m;h.x=x;h.y=y;if(h.on<56)return;
      pen.hop=null;u=begin(m,h.from);u.len=99;u.end=h.d>0?1:0}                     // … unless it goes back slowly and steadily along one: that is a stroke too
    else{if(-go<6)return;pen.hop=null;const m=near(P,h.x,h.y,.9,A)||near(P,x,y,.9,A);if(!m){pen.run=null;return}u=begin(m,h.x);u.end=h.d>0?0:1}}
  if(!u){const m=near(P,x,y,.9,A);if(!m)return;u=begin(m,x)}
  if(u.len<28){u.pts.push([x,y]);const c=near(P,x,y,.9,A);                         // which line? the one its first stretch lies nearest to
    if(c&&c!==u.m&&c.col===u.m.col){const far=r=>u.pts.reduce((s,[a,b])=>s+Math.abs(b-yc(r,a))/r.pt,0);if(far(c)<far(u.m)*.92)u.m=c}}
  u.len+=Math.abs(x-u.x)*k;
  const m=u.m,n=m.e-m.s,d=Math.abs(y-yc(m,x))/m.pt,back=(u.end?u.hi-x:x-u.lo)*k;
  if(d>1.6){u.cut=false;const c=near(P,x,y,.9,A);pen.run=null;if(c)begin(c,x);return}
  if(d>.5&&back>Math.max(36,(u.hi-u.lo)*k*.15)){u.cut=false;pen.run=null;pen.hop={d:u.end?-1:1,x,y,m:null,on:0,from:x};return}
  if(u.end?x>m.xs[n]:x<m.xs[0]){                                                    // a printed line the phone read in pieces: on to the next piece
    const c=near(P,x,y,1.2,A);if(c&&c!==m&&c.col===m.col){const q=c.e-c.s,e0=u.end?c.xs[0]:c.xs[q],e1=u.end?m.xs[n]:m.xs[0],gap=(e0-e1)*(u.end?1:-1),xm=(e0+e1)/2;
      if(gap>-m.ht*A*.5&&gap<m.ht*A*4&&Math.abs(yc(c,xm)-yc(m,xm))<m.pt*.45){if(u.end)u.hi=Math.max(u.hi,m.xs[n]);else u.lo=Math.min(u.lo,m.xs[0]);u.cut=false;const v=begin(c,e0);v.len=99;v.end=u.end;v.x=x;if(u.end)v.hi=Math.max(e0,x);else v.lo=Math.min(e0,x);return}}}
  u.x=x;if(x>u.hi){u.hi=x;u.end=1;u.cut=false;u.left=t}else if(x<u.lo){u.lo=x;u.end=0;u.cut=false;u.left=t}
  else if(!u.cut){const b=(u.end?u.hi-x:x-u.lo)*k;if(b<3)u.left=t;else if(b>7&&d<=.5&&slow&&t-u.left>=90)u.cut=true}}
// taking ink off the end is slow, a sweep back or a rub is quick: the way the finger went over the last moment, to and fro counted
function pull(cx,cy,t){const h=pen.hist;h.push([t,cx,cy]);while(h.length>2&&t-h[0][0]>90)h.shift();const dt=t-h[0][0];let way=0;for(let i=1;i<h.length;i++)way+=Math.hypot(h[i][1]-h[i-1][1],h[i][2]-h[i-1][2]);const slow=dt>=45&&way/dt<SLOW;
  const n=Math.max(1,Math.ceil(Math.hypot(cx-pen.lx,cy-pen.ly)/STEP));for(let i=1;i<=n;i++)step(pen.lx+(cx-pen.lx)*i/n,pen.ly+(cy-pen.ly)*i/n,slow,pen.lt+(t-pen.lt)*i/n);pen.lx=cx;pen.ly=cy;pen.lt=t}
// where a run's ink begins and ends: at the finger, and hardly past the line's own ends
function span(q,u){const m=u.m,n=m.e-m.s,o=m.ht*asp()*.3,at=v=>Math.max(m.xs[0]-o,Math.min(m.xs[n]+o,v));let a=u.lo,b=u.hi;if(u.cut&&u===q.run){if(u.end)b=Math.max(u.lo,u.x);else a=Math.min(u.hi,u.x)}return [at(a),at(b)]}
// the letters under a run: those with two fifths or more in ink; the first or last letter of a line comes with its neighbour;
// and where it starts beside a mark of the same ink, the letter between them is not left out
function taken(q,u){const [a,b]=span(q,u),m=u.m,n=m.e-m.s;let i=-1,j=-1;for(let k=0;k<n;k++){const w=m.xs[k+1]-m.xs[k];if(Math.min(b,m.xs[k+1])-Math.max(a,m.xs[k])>=w*.4&&w>0){if(i<0)i=k;j=k+1}}
  if(i<0||!P.text.slice(m.s+i,m.s+j).trim())return null;if(j-i>2){if(i===1)i=0;if(j===n-1)j=n}
  let s=m.s+i,e=m.s+j;for(const [x,y,c] of q.base){if((c|0)!==ink)continue;if(y<=s&&s-y<=2&&P.text.slice(y,s).trim().length<=1)s=y;if(x>=e&&x-e<=2&&P.text.slice(e,x).trim().length<=1)e=x}
  return [s,e,ink]}
const inked=q=>q.runs.map(u=>taken(q,u)).filter(Boolean);
function draw(){frame=0;const q=pen;if(!q||!q.drawn)return;const mine=inked(q),next=tidyUp(q.base.concat(mine));
  if(words(next).length>MAX){if(!q.over){q.over=true;full()}return}
  q.good=mine;for(const u of q.runs){const [a,b]=span(q,u);if(!u.el){u.el=blot();sheet.append(u.el)}mark(u.el,u.m,a,b,ink)}
  bar(next,tidyUp(mine))}
ov.addEventListener('pointerdown',e=>{if(!P||!P.rows.length||pen&&pen.drawn)return;rest();   // (a thumb resting on the page's edge does not hold the pen: the finger that comes after it does)
  const p=at(e),h=hit(P,p.x,p.y);if(!h)return;const r=stage.getBoundingClientRect();
  pen={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,h,drawn:false,base:sel.map(x=>x.slice()),good:[],runs:[],run:null,hop:null,hist:[[e.timeStamp,e.clientX,e.clientY]],g:{l:r.left,t:r.top,w:r.width,h:r.height,U:area()}};
  try{ov.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
ov.addEventListener('pointermove',e=>{if(!pen||e.pointerId!==pen.id)return;e.preventDefault();if(pen.over)return;
  if(!pen.drawn){if(Math.hypot(e.clientX-pen.x,e.clientY-pen.y)<6)return;pen.drawn=true;step(pen.x,pen.y,false,pen.lt)}
  let L=[];try{L=e.getCoalescedEvents?e.getCoalescedEvents():[]}catch(_){}if(!L.length)L=[e];for(const q of L)pull(q.clientX,q.clientY,q.timeStamp||e.timeStamp);
  if(!frame)frame=requestAnimationFrame(draw)});
// the finger lifts: the words are taken at once, and the ends of the ink glide to the letters they took
function lift(e,cancel){if(!pen||e.pointerId!==pen.id)return;const q=pen;try{ov.releasePointerCapture(e.pointerId)}catch(_){}
  if(q.drawn){if(!cancel&&!q.over)pull(e.clientX,e.clientY,e.timeStamp);if(frame)cancelAnimationFrame(frame);draw();pen=null;const mine=q.good;sel=tidyUp(q.base.concat(mine));bar(sel,tidyUp(mine));if(q.over){marks(sel);return}
    for(const u of q.runs){if(!u.el)continue;const t=taken(q,u);u.el.classList.add('rest');if(!t){u.el.style.opacity='0';continue}const m=u.m,a=Math.max(t[0],m.s)-m.s,b=Math.min(t[1],m.e)-m.s;if(b>a)mark(u.el,m,m.xs[a],m.xs[b],ink)}
    resting=setTimeout(()=>{resting=0;for(const d of sheet.children)d.style.opacity='';marks(sel)},170);return}
  pen=null;if(cancel||!q.h.inside)return;const k=sel.findIndex(x=>x[0]<=q.h.ch&&x[1]>q.h.ch);if(k>=0){sel.splice(k,1);paint();return}   // a tap on a coloured stretch rubs it out
  const s=P.sentences.find(x=>x.a<=q.h.ch&&x.b>q.h.ch);if(s&&s.whole){toggle(s);return}
  const m=P.rows.find(r=>r.s<=q.h.ch&&r.e>q.h.ch);if(m)toggle({a:m.s,b:m.e})}   // no sentence to take (verse, a line cut by the page's end): the line
ov.addEventListener('pointerup',e=>lift(e,false));ov.addEventListener('pointercancel',e=>lift(e,true));
clear.onclick=()=>{rest();sel=[];paint()};
pg.addEventListener('input',()=>{typed=true;pg.value=pg.value.replace(/\D/g,'').slice(0,5)});
function close(){token++;el.hidden=true;img.removeAttribute('src');rest();ov.replaceChildren();sheet.replaceChildren();P=null;sel=[];pen=null;done=null;shown=''}
$('.pp-x').onclick=close;
go.onclick=()=>{const t=words(sel);if(!t||!done)return;const d=done,p=pg.value.replace(/\D/g,'');close();d({t,p})};
function busy(t){msg.textContent=t;msg.hidden=false}
function load(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.9))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};im.src=u})}
const langs=()=>{let l='ko';try{l=String(DY_LANG||'ko').slice(0,2)}catch(e){}return l==='ja'?['ja-JP','en-US']:l==='en'?['en-US','ko-KR']:['ko-KR','en-US']};
const native=(m,o)=>{if(!window.Capacitor||!window.Capacitor.nativePromise)return Promise.reject(new Error('none'));return window.Capacitor.nativePromise('BookScan',m,o)};
async function put(data){img.src=data;await new Promise(r=>{if(img.complete&&img.naturalWidth)r();else{img.onload=r;img.onerror=r}});layout()}
// a photo from the phone's own camera (the way for phones without the page camera): read here, then marked
async function read(file){const my=++token;rest();P=null;sel=[];ov.replaceChildren();sheet.replaceChildren();el.hidden=false;busy('글자를 읽는 중이에요…');paint();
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
    if(!noLive){if(!out||out.cancelled||!out.image){if(el.hidden)done=null;return}const my=++token;rest();P=null;sel=[];ov.replaceChildren();sheet.replaceChildren();msg.hidden=true;el.hidden=false;await put(out.image);if(my!==token)return;show(out.lines||[]);return}}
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
window.RWPAGE={parse,pageFor,hit,frags,near,spacing,lie,read,show:(lines,src)=>{el.hidden=false;if(src)img.src=src;show(lines)}};
})();
