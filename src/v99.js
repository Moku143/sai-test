
// ===== v148 — 앱의 말을 다른 언어로 =====
// 사용자: "언어는 지금 다 되어 있지? 전세계로 오픈해도 괜찮지?" It was not: only the first screens were translated. The words of the
// app live in src/i18n/words.txt, one line each: Korean ‖ English ‖ Japanese. The page goes on making its screens in Korean; what
// it puts on the screen is said in the reader's language before it is drawn (a watcher on the document, which runs before every
// drawing). Whoever uses the app in Korean gets none of this. A language without its own column is shown in English.
// What the reader wrote — titles, notes, lines, names — is left alone. {1|page|pages} is one page, two pages.
(()=>{
const saved=()=>{try{return localStorage.getItem('sai-lang')}catch(e){return null}},two=l=>String(l||'ko').split('-')[0];
// a language that used to be on the list but was never more than its first screens (25 stood there): English
{const l=saved();if(l&&!OB_LANGS.some(([c])=>c===l))try{localStorage.setItem('sai-lang','en');DY_LANG='en'}catch(e){}}
// a name the app gives by itself (일기장 1, 새로 꽂은 책 3) is given in the reader's language
window.RWNEW=t=>window.RWSAY?RWSAY(t):t;window.RWLANG=two(saved());
if(RWLANG!=='ko')speak(RWLANG);samples(RWLANG);
// The language is chosen on the first screen of all: from there on everything is said in it. Chosen anew in 설정, the app starts
// again in it (it used to say "open the app again to see it").
{const ob0=obLang;obLang=async function(){const had=saved(),l=await ob0.apply(this,arguments);try{DY_LANG=l}catch(e){}
  if(had===null){RWLANG=two(l);if(RWLANG!=='ko')speak(RWLANG);samples(RWLANG);return l}
  if(l!==had){try{document.body.style.transition='opacity .18s';document.body.style.opacity='0'}catch(e){}setTimeout(()=>location.reload(),200);return new Promise(()=>{})}
  return l}}

// the few notes already written in the sample books: in the reader's language, as long as nobody changed them
function samples(lang){try{const S=/*SAMPLES*/[],c=lang==='ko'?0:lang==='ja'?2:1;for(const b of books){if(b.user||b.gone||!b.diary||!b.diary.entries)continue;let n=0;for(const e of b.diary.entries){const r=S.find(r=>r.includes(e.text));if(r&&r[c]!==e.text){e.text=r[c];n++}}if(n)saveBook(b)}}catch(e){console.warn('samples',e)}}

// a single phrase in a language that has not been chosen yet (src/v102.js: a link can open the app for the very first time)
window.RWIN=l=>speak(l,true);
function speak(lang,only){
const W=/*WORDS*/[],col=lang==='ja'?2:1,H=/[가-힣]/,JA=col===2;
if(!only)try{document.documentElement.lang=lang}catch(e){}
// the first screens kept words of their own, which had fallen behind (and none in Japanese): they are made in Korean and said like the rest
if(!only)try{T61.en=T61.ko;if(JA)T61.ja=T61.ko;delete T61W.ja}catch(e){}
if(JA&&!only)try{FONTS.serif.fam="'Hiragino Mincho ProN','AppleMyungjo','Nanum Myeongjo','Noto Serif CJK JP','Noto Serif KR',serif"}catch(e){}   // (measured with the face it is shown in: src/v99.css)
// the little words after a name ('을' or '를') depend on the name: the key says 을(를), the screen may say any of the three
const exact=new Map(),pat=[],ends=[['을(를)','을','를'],['은(는)','은','는'],['이(가)','이','가'],['와(과)','와','과'],['(으)로','으로','로']],raw=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const esc=s=>ends.reduce((t,e)=>t.split(raw(e[0])).join('(?:'+e.map(raw).join('|')+')'),raw(s));
for(const w of W){const ko=w[0],to=w[col]||w[1]||ko;if(!/\{[n*@]?\}/.test(ko)){exact.set(ko,to);continue}
  pat.push([new RegExp('^'+ko.split(/(\{[n*@]?\})/).map(p=>p==='{n}'?'([\\d.,–~+-]+)':/^\{[*@]?\}$/.test(p)?'(.+?)':esc(p)).join('')+'$','s'),to,ko.replace(/\{[n*@]?\}/g,'').length,[...ko.matchAll(/\{([n*@]?)\}/g)].map(m=>m[1])])}
pat.sort((a,b)=>b[2]-a[2]);
// ---------- dates ----------
const MO=['January','February','March','April','May','June','July','August','September','October','November','December'],WK='일월화수목금토',WE=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],WJ='日月火水木金土';
const m3=m=>MO[m-1]?MO[m-1].slice(0,3):m;
const DATES=[
  [/^(\d{4})년 (\d{1,2})월$/,(y,m)=>JA?`${y}年${m}月`:`${MO[m-1]} ${y}`],
  [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일$/,(y,m,d)=>JA?`${y}年${m}月${d}日`:`${MO[m-1]} ${d}, ${y}`],
  [/^(\d{1,2})월 (\d{1,2})일 ([일월화수목금토])요일$/,(m,d,w)=>JA?`${m}月${d}日 ${WJ[WK.indexOf(w)]}曜日`:`${WE[WK.indexOf(w)]}, ${MO[m-1]} ${d}`],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\. ([일월화수목금토])요일$/,(y,m,d,w)=>JA?`${y}.${m}.${d} ${WJ[WK.indexOf(w)]}曜日`:`${WE[WK.indexOf(w)].slice(0,3)}, ${m3(m)} ${d}, ${y}`],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\. ([일월화수목금토])요일 시작$/,(y,m,d,w)=>JA?`${y}.${m}.${d}から`:`Since ${m3(m)} ${d}, ${y}`],
  [/^(\d{1,2})월 (\d{1,2})일$/,(m,d)=>JA?`${m}月${d}日`:`${m3(m)} ${d}`],
  [/^(\d{1,2})월$/,m=>JA?`${m}月`:MO[m-1]],[/^(\d{1,2})일$/,d=>JA?`${d}日`:d]];
const date=t=>{for(const [r,f] of DATES){const m=r.exec(t);if(m)return f(...m.slice(1))}return null};
// ---------- one phrase ----------
const memo=new Map(),miss=only?new Set():window.__miss=new Set();
// what stands in a phrase: {} a word of the app, said as well; {*} the reader's or a bookshop's, left alone; {@} a person's name (only the
// stand-ins for a name are said)
const STAND=['상대','친구','보낸 분','만든 분','받은 분','처음 받은 분'],part=(x,k)=>k==='*'||k==='n'||!H.test(x)?x:k==='@'?(STAND.includes(x)?exact.get(x)??x:x):say(x)??(x.includes(', ')?x.split(', ').map(y=>say(y)??y).join(JA?'、':', '):x);
function say(t){if(memo.has(t))return memo.get(t);let r=exact.get(t)??date(t);
  if(r==null)for(const [re,to,,kind] of pat){const m=re.exec(t);if(m){r=to.replace(/\{(\d)\|([^|}]*)\|([^}]*)\}/g,(_,i,a,b)=>String(m[i]).replace(/,/g,'')==='1'?a:b).replace(/\{(\d)\}/g,(_,i)=>part(m[i]??'',kind[i-1]));break}}
  if(memo.size>3000)memo.clear();memo.set(t,r??null);return r??null}
const sayIt=t=>say(String(t).replace(/\s+/g,' ').trim())??t;if(only)return sayIt;window.RWSAY=sayIt;
// ---------- the screen ----------
// not ours to translate: what the reader or a bookshop wrote
const LEAVE='.book-slot,.dy-text,.dy-tp h2,.dy-by,#bookTitle,#dvTitle,#pageTitle,.rw-q .t,.rw-qt,.rw-qsheet .bc-head span,.cal-tx>b,.nt-title,.nt-cover,.shelf-spine,.object .face,.ap-flight,.t3d-sp,.dy-measure,.pp-pre:not(.empty),script,style,textarea,[data-own]';
// places that hold the reader's words, or one of these of ours when there are none
const ONLY={'#gapLabel':['맨 앞','맨 끝'],'.nt-text':['아직 쓴 글이 없어요','(그림만 있어요)'],'.bc-sheet.ok .bc-meta>b':['제목 없음']};
const ATTR=['aria-label','placeholder','title','alt'];
function text(n){const v=n.nodeValue;if(!v||!H.test(v))return;const p=n.parentElement;if(!p||p.closest(LEAVE))return;const k=v.replace(/\s+/g,' ').trim();for(const s in ONLY)if(p.closest(s)&&!ONLY[s].includes(k))return;
  if(k.length===1&&WK.includes(k)&&p.closest('.cal-wd')){n.nodeValue=JA?WJ[WK.indexOf(k)]:WE[WK.indexOf(k)][0];return}
  // the same Korean words for two things: 42쪽 beside a saved line is where it stands, not how many there are; a barcode is read again, not photographed again
  if(p.closest('.rw-q .p')){const m=/^(\d+)쪽$/.exec(k);if(m){n.nodeValue='p. '+m[1];return}}
  if(k==='다시 찍기'&&p.closest('#bcSheet')){n.nodeValue=JA?'もう一度読み取る':'Try again';return}
  const r=say(k);if(r==null){miss.add(k);return}if(r!==k)n.nodeValue=v.match(/^\s*/)[0]+r+v.match(/\s*$/)[0]}
function attrs(e){if(e.matches&&e.matches('.pp-f'))return;for(const a of ATTR){const v=e.getAttribute&&e.getAttribute(a);if(!v||!H.test(v))continue;const k=v.replace(/\s+/g,' ').trim(),r=say(k);if(r==null){miss.add(a+': '+k);continue}if(r!==k)e.setAttribute(a,r)}}
function tree(e){if(e.nodeType===3){text(e);return}if(e.nodeType!==1||e.matches('script,style'))return;attrs(e);
  if(e.matches(LEAVE)&&!e.matches('.book-slot')){for(const x of e.querySelectorAll('[aria-label],[placeholder],[title],[alt]'))attrs(x);return}
  const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches('script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n=w.nextNode();n;n=w.nextNode())n.nodeType===3?text(n):attrs(n)}
new MutationObserver(L=>{for(const m of L){if(m.type==='childList')for(const n of m.addedNodes)tree(n);else if(m.type==='characterData')text(m.target);else attrs(m.target)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
tree(document.body);
}
})();
