
// ===== v148 — 앱의 말을 다른 언어로 =====
// 사용자: "언어는 지금 다 되어 있지? 전세계로 오픈해도 괜찮지?" It was not: only the first screens were translated. The words of the
// app live in src/i18n/words.txt, one line each: Korean ‖ English ‖ Japanese. The page goes on making its screens in Korean; what
// it puts on the screen is said in the reader's language before it is drawn (a watcher on the document, which runs before every
// drawing). Whoever uses the app in Korean gets none of this. A language without its own column is shown in English.
// What the reader wrote — titles, notes, lines, names — is left alone. {1|page|pages} is one page, two pages.
(()=>{
const saved=()=>{try{return localStorage.getItem('sai-lang')}catch(e){return null}};
// v161. 사용자: "모든 언어 추가 가능하면 해주고 … 가능하면 모든 언어 호환 만들어주고 전세계로 바로 업로드 할꺼니까". Every language the App Store has a page in: src/i18n/*.txt,
// carried in the page as one list each (#w-de …); only the chosen one is read. A phrase that is missing in a language is said in English.
const HAS=l=>OB_LANGS.some(([c])=>c===l),OLD={zh:'zh-Hans','zh-cn':'zh-Hans','zh-tw':'zh-Hant','zh-hk':'zh-Hant','zh-mo':'zh-Hant',pt:'pt-BR',no:'nb',nn:'nb',iw:'he',in:'id'};
const fit=x=>{if(!x)return null;const s=String(x),L=s.toLowerCase();for(const [c] of OB_LANGS)if(L===c.toLowerCase())return c;if(OLD[L])return OLD[L];if(/^zh-hant/.test(L))return 'zh-Hant';if(/^zh/.test(L))return 'zh-Hans';if(/^pt-(pt|ao|mz|cv|gw|st|tl)/.test(L))return 'pt-PT';const two=L.split('-')[0];if(OLD[two])return OLD[two];const f=OB_LANGS.find(([c])=>c.toLowerCase()===two);return f?f[0]:null};
window.RWGUESS=()=>{for(const l of [...(navigator.languages||[]),navigator.language]){const f=fit(l);if(f)return f}return 'en'};
{const l=saved();if(l&&!HAS(l))try{localStorage.setItem('sai-lang',fit(l)||'en')}catch(e){}}
// (figures and calendar as in the rest of the app, whatever the country's own custom)
const loc=l=>l==='ko'?'ko':l+'-u-ca-gregory-nu-latn';
// a name the app gives by itself (일기장 1, 새로 꽂은 책 3) is given in the reader's language
window.RWNEW=t=>window.RWSAY?RWSAY(t):t;window.RWLANG=saved()||'ko';try{if(saved())DY_LANG=loc(RWLANG)}catch(e){}
if(RWLANG!=='ko')speak(RWLANG);else RWFACES('ko');samples(RWLANG);
// The language is taken from the phone when the app is opened for the first time (src/v110.js); chosen anew, the app starts again in it.
window.RWSPEAK=l=>{RWLANG=l;try{DY_LANG=loc(l)}catch(e){}if(l!=='ko')speak(l);else RWFACES('ko');samples(l)};

// the few notes already written in the sample books: in the reader's language, as long as nobody changed them
function samples(lang){try{const S=/*SAMPLES*/[],c=lang==='ko'?0:lang==='ja'?2:1;for(const b of books){if(b.user||b.gone||!b.diary||!b.diary.entries)continue;let n=0;for(const e of b.diary.entries){const r=S.find(r=>r.includes(e.text));if(r&&r[c]!==e.text){e.text=r[c];n++}}if(n)saveBook(b)}}catch(e){console.warn('samples',e)}}

// a single phrase in a language that has not been chosen yet (src/v102.js: a link can open the app for the very first time)
window.RWIN=l=>speak(fit(l)||'en',true);
function speak(lang,only){
const list=l=>{try{const e=document.getElementById('w-'+l);return e?JSON.parse(e.textContent):[]}catch(e){return []}},K=list('ko'),EN=lang==='en'?null:list('en'),TO=list(lang),W=K.map((k,i)=>[k,TO[i]||EN&&EN[i]||k]);if(!only&&EN)window.__eng=new Set(K.map((k,i)=>TO[i]?0:EN[i]).filter(Boolean));
// the page of a kept line, as books in that language write it (S. 142, с. 142, 142. o. …)
const PAGE={de:'S. #',ru:'с. #',uk:'с. #',pl:'s. #',cs:'s. #',sk:'s. #',hu:'#. o.',hr:'str. #',sl:'str. #',el:'σ. #',tr:'s. #',da:'s. #',sv:'s. #',nb:'s. #',fi:'s. #',he:'עמ׳ #',ar:'ص #',ur:'ص #',hi:'पृ. #',mr:'पृ. #',bn:'পৃ. #',gu:'પૃ. #',pa:'ਪੰ. #',kn:'ಪು. #',ml:'പേ. #',ta:'பக். #',te:'పే. #',vi:'tr. #',id:'hlm. #',ms:'hlm. #',th:'น. #',or:'ପୃ. #','zh-Hans':'第#页','zh-Hant':'第#頁'};
const H=/[가-힣]/,JA=lang==='ja',ZH=/^zh/.test(lang),RTL=/^(ar|he|ur)$/.test(lang),LOC=loc(lang);
// (a phone that has no dates in this language would write "M01 10, Sun": English then)
const LD=(()=>{try{return Intl.DateTimeFormat.supportedLocalesOf([LOC]).length&&!/M\d/.test(new Intl.DateTimeFormat(LOC,{month:'long'}).format(new Date(2027,0,9)))?LOC:'en'}catch(e){return LOC}})();
if(!only)try{const R=document.documentElement;R.lang=lang;R.classList.toggle('rw-rtl',RTL);R.style.setProperty('--pgw',/^(zh|id|ms)/.test(lang)?'68px':PAGE[lang]?'62px':'52px')}catch(e){}
// the first screens kept words of their own, which had fallen behind (and none in Japanese): they are made in Korean and said like the rest
if(!only)try{T61.en=T61.ko;for(const k of Object.keys(T61))if(k!=='ko'&&k!=='en')delete T61[k];for(const k of Object.keys(T61W))delete T61W[k]}catch(e){}
if(!only)RWFACES(lang);   // (src/v112.js)
// the little words after a name ('을' or '를') depend on the name: the key says 을(를), the screen may say any of the three
const exact=new Map(),pat=[],ends=[['을(를)','을','를'],['은(는)','은','는'],['이(가)','이','가'],['와(과)','와','과'],['(으)로','으로','로']],raw=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const esc=s=>ends.reduce((t,e)=>t.split(raw(e[0])).join('(?:'+e.map(raw).join('|')+')'),raw(s));
for(const w of W){const ko=w[0],to=w[1];if(!/\{[n*@]?\}/.test(ko)){exact.set(ko,to);continue}
  pat.push([new RegExp('^'+ko.split(/(\{[n*@]?\})/).map(p=>p==='{n}'?'([\\d.,–~+-]+)':/^\{[*@]?\}$/.test(p)?'(.+?)':esc(p)).join('')+'$','s'),to,ko.replace(/\{[n*@]?\}/g,'').length,[...ko.matchAll(/\{([n*@]?)\}/g)].map(m=>m[1])])}
// the letters are shown by letters of the language, and the first of them has its name only where it writes the language
{const abc={ru:'Аа Бб Вв',uk:'Аа Бб Ґґ',el:'Αα Ββ Γγ',vi:'Ăă Êê Ơơ','zh-Hans':'日记 Aa','zh-Hant':'日記 Aa',ar:'أبجد Aa',ur:'اب پت Aa',he:'אבג Aa',hi:'कखग Aa',mr:'कखग Aa',bn:'কখগ Aa',gu:'કખગ Aa',kn:'ಕಖಗ Aa',ml:'കഖഗ Aa',or:'କଖଗ Aa',pa:'ਕਖਗ Aa',ta:'கஙச Aa',te:'కఖగ Aa',th:'กขค Aa'}[lang];if(abc){exact.set('가나다 Aa',abc);exact.set('마루부리',exact.get('기본')||'Aa')}}
pat.sort((a,b)=>b[2]-a[2]);
// ---------- dates: in the order and with the words of the language ----------
const WK='일월화수목금토',F={},f=(o,d)=>{const k=JSON.stringify(o);let x=F[k];if(!x){try{x=new Intl.DateTimeFormat(LD,o)}catch(e){x=new Intl.DateTimeFormat('en',o)}F[k]=x}return x.format(d)};
const D=(y,m,d)=>new Date(+y,m-1,+(d||1),12),up=s=>s&&s[0].toLocaleUpperCase(lang)+s.slice(1),mid={year:'numeric',month:'short',day:'numeric'};
// a weekday as it stands over a column
const wday=(k,i)=>f({weekday:k},new Date(2023,0,1+i,12)).replace(/\.$/,'');
// (over a column of the month: one letter — Urdu has none, its words are short. Over a day of the strip: the short name, where all seven are short)
const wd=i=>wday(lang==='ur'?'short':'narrow',i);let wdk='';const wd3=i=>{if(!wdk)wdk=lang!=='ur'&&[0,1,2,3,4,5,6].some(i=>wday('short',i).length>5)?'narrow':'short';return wday(wdk,i)};
const pageDay=d=>{const a=f({weekday:'long',month:'long',day:'numeric'},d);return up(a.length>24?f({weekday:'short',month:'long',day:'numeric'},d):a)};
// (a stretch over two years, each with its month's name, is longer than its row in half of the languages: figures then)
const range=(a,b)=>{const g=o=>{try{return new Intl.DateTimeFormat(LD,o).formatRange(a,b)}catch(e){return f(o,a)+' – '+f(o,b)}},r=g(mid);return r.length>27?g({year:'numeric',month:'2-digit',day:'2-digit'}):r};
// (which year a day without one belongs to does not matter, but for its weekday: that is said)
const near=(m,d,w)=>{const y0=new Date().getFullYear();for(const y of [y0,y0+1,y0-1,y0+2,y0-2,y0+3,y0-3,y0+4,y0-4,y0+5,y0-5,y0+6,y0-6]){const x=D(y,m,d);if(x.getDay()===WK.indexOf(w)&&x.getDate()===+d)return x}return D(y0,m,d)};
const DATES=[
  [/^(\d{4})년 (\d{1,2})월$/,(y,m)=>up(f({year:'numeric',month:'long'},D(y,m)))],
  [/^(\d{4})년$/,y=>JA||ZH?y+'年':y],
  [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일$/,(y,m,d)=>f({year:'numeric',month:'long',day:'numeric'},D(y,m,d))],
  [/^(\d{1,2})월 (\d{1,2})일 ([일월화수목금토])요일$/,(m,d,w)=>pageDay(near(m,d,w))],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\. ([일월화수목금토])요일$/,(y,m,d)=>f({...mid,weekday:'short'},D(y,m,d))],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\. ([일월화수목금토])$/,(y,m,d)=>f({...mid,weekday:'short'},D(y,m,d))],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\.$/,(y,m,d)=>f(mid,D(y,m,d))],
  [/^(\d{4})\. (\d{1,2})\. (\d{1,2})\. ~ (\d{4})\. (\d{1,2})\. (\d{1,2})\.$/,(y,m,d,Y,M,E)=>range(D(y,m,d),D(Y,M,E))],
  [/^(\d{1,2})월 (\d{1,2})일$/,(m,d)=>f({month:'short',day:'numeric'},D(new Date().getFullYear(),m,d))],
  [/^(\d{1,2})월$/,m=>up(f({month:'long'},D(2023,m)))],[/^(\d{1,2})일$/,d=>JA||ZH?`${d}日`:d]];
const short=m=>up(f({month:'short'},D(2023,m)).replace(/\.$/,''));
const date=t=>{for(const [r,g] of DATES){const m=r.exec(t);if(m)return g(...m.slice(1))}return null};
// ---------- one phrase ----------
const memo=new Map(),miss=only?new Set():window.__miss=new Set();
// what stands in a phrase: {} a word of the app, said as well; {*} the reader's or a bookshop's, left alone; {@} a person's name (only the
// stand-ins for a name are said)
const STAND=['상대','친구','보낸 분','만든 분','받은 분','처음 받은 분'],part=(x,k)=>k==='*'||k==='n'||!H.test(x)?x:k==='@'?(STAND.includes(x)?exact.get(x)??x:x):say(x)??(x.includes(', ')?x.split(', ').map(y=>say(y)??y).join(JA||ZH?'、':', '):x);
let bare=0;const left=x=>{if(!only&&window.__eng&&__eng.has(x))bare=1;return x};   // (what came out in English, for want of a translation: the tests look for it on the screen)
function say(t){if(memo.has(t))return memo.get(t);bare=0;let r=exact.has(t)?left(exact.get(t)):date(t);
  if(r==null)for(const [re,to,,kind] of pat){const m=re.exec(t);if(m){left(to);r=to.replace(/\{(\d)\|([^|}]*)\|([^}]*)\}/g,(_,i,a,b)=>String(m[i]).replace(/,/g,'')==='1'?a:b).replace(/\{(\d)\}/g,(_,i)=>part(m[i]??'',kind[i-1]));break}}
  if(bare)(window.__shown=window.__shown||new Set()).add(r);if(memo.size>3000)memo.clear();memo.set(t,r??null);return r??null}
const sayIt=t=>say(String(t).replace(/\s+/g,' ').trim())??t;if(only)return sayIt;window.RWSAY=sayIt;
// ---------- the screen ----------
// not ours to translate: what the reader or a bookshop wrote
const LEAVE='.book-slot,.dy-text,.dy-tp h2,.dy-by,#bookTitle,#dvTitle,#pageTitle,.rw-q .t,.rw-qt,.rw-qsheet .bc-head span,.cal-tx>b,.nt-title,.nt-cover,.shelf-spine,.object .face,.ap-flight,.t3d-sp,.dy-measure,.pp-pre:not(.empty),script,style,textarea,[data-own]';
// places that hold the reader's words, or one of these of ours when there are none
const ONLY={'#gapLabel':['맨 앞','맨 끝'],'.nt-text':['아직 쓴 글이 없습니다','(그림)'],'.bc-sheet.ok .bc-meta>b':['제목 없음']};
const ATTR=['aria-label','placeholder','title','alt'];
// (a day or a stretch of days in figures has no Korean letter in it, but an order of its own)
const DAY=/^\s*\d{4}\. \d{1,2}\. \d{1,2}\.(\s|$)/;
function text(n){const v=n.nodeValue;if(!v||!H.test(v)&&!DAY.test(v))return;const p=n.parentElement;if(!p||p.closest(LEAVE))return;const k=v.replace(/\s+/g,' ').trim();for(const s in ONLY)if(p.closest(s)&&!ONLY[s].includes(k))return;
  if(k.length===1&&WK.includes(k)&&p.closest('.cal-wd,.dv-d')){n.nodeValue=p.closest('.dv-d')?wd3(WK.indexOf(k)):wd(WK.indexOf(k));return}
  if(p.closest('.dc-mons,.dv-mo,.dv-m1')){const m=/^(\d+)월$/.exec(k);if(m){n.nodeValue=short(+m[1]);return}}
  // the same Korean words for two things: 42쪽 beside a saved line is where it stands, not how many there are; a barcode is read again, not photographed again
  if(p.closest('.rw-q .p')){const m=/^(\d+)쪽$/.exec(k);if(m){n.nodeValue=(PAGE[lang]||'p. #').replace('#',m[1]);return}}
  const r=say(k);if(r==null){miss.add(k);return}if(r!==k){n.nodeValue=v.match(/^\s*/)[0]+r+v.match(/\s*$/)[0];if(r.length>15&&p.classList.contains('dy-date'))oneLine(p,n,k)}}
// The date over a page of the diary stands in one line: with a short weekday when it is too long for its page (Sunnuntai 10. tammikuuta), smaller if that is not enough
function oneLine(p,n,k){const W=p.clientWidth;if(!W||p.scrollWidth<=W+1)return;const m=/^(\d{1,2})월 (\d{1,2})일 ([일월화수목금토])요일$/.exec(k);if(m)n.nodeValue=up(f({weekday:'short',month:'long',day:'numeric'},near(m[1],m[2],m[3])));
  if(p.scrollWidth>W+1)p.style.fontSize=(Math.max(13,parseFloat(getComputedStyle(p).fontSize)*W/p.scrollWidth-.3)).toFixed(1)+'px'}
function attrs(e){if(e.matches&&e.matches('.pp-f'))return;for(const a of ATTR){const v=e.getAttribute&&e.getAttribute(a);if(!v||!H.test(v))continue;const k=v.replace(/\s+/g,' ').trim(),r=say(k);if(r==null){miss.add(a+': '+k);continue}if(r!==k)e.setAttribute(a,r)}}
function tree(e){if(e.nodeType===3){text(e);return}if(e.nodeType!==1||e.matches('script,style'))return;attrs(e);
  if(e.matches(LEAVE)&&!e.matches('.book-slot')){for(const x of e.querySelectorAll('[aria-label],[placeholder],[title],[alt]'))attrs(x);return}
  const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches('script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n=w.nextNode();n;n=w.nextNode())n.nodeType===3?text(n):attrs(n)}
new MutationObserver(L=>{for(const m of L){if(m.type==='childList')for(const n of m.addedNodes)tree(n);else if(m.type==='characterData')text(m.target);else attrs(m.target)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
tree(document.body);
}
})();
