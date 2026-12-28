
// ===== v90 — 바코드로 책 추가 =====
// The reader: "바코드로 책 추가 어때? … 다른 앱들은 책 크기랑 다 인식해서 이렇게 들어가던데" (with a screenshot of another app
// whose shelf had books at their real heights and thicknesses, one of them with its real spine picture).
// A book's barcode is its ISBN. The ISBN is looked up on YES24, whose book pages give the size in mm and, for many books,
// the front cover, the back cover and the spine as pictures. The book then goes onto the shelf at its real size
// (1 mm = 1 shelf unit; the 3D book gets the same proportions). With no spine picture, a spine is drawn: the cover's
// colour, the title down the spine, the publisher at the foot. Only the barcode number leaves the phone; what comes back
// is kept on the phone like a photo the reader took. YES24 pages are read through the app's native HTTP (CapacitorHttp,
// part of Capacitor): a web page cannot read another site's pages. The barcode is read in the page by zxing-wasm (MIT).
(()=>{
const BC={stream:null,timer:0,busy:false,on:false,zx:null,frames:0,info:null,isbn:''};
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const Y_KEYS=['isbn','mm','pages','auth','pub','src','goods','drawn','fdrawn','dsig','est','tone','dfix','from'];
// v94: the store's pictures are no longer used (no permission for them); the reader scans the cover, the spine is drawn
const STORE_PICS=false;

// ---------- the ISBN ----------
function isbnOK(s){if(!/^97[89]\d{10}$/.test(s))return false;let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);return (10-t%10)%10===+s[12]}
function isbn10to13(s){s=s.replace(/[^0-9Xx]/g,'');if(s.length!==10)return null;let t=0;for(let i=0;i<10;i++){const v=s[i]==='X'||s[i]==='x'?10:+s[i];t+=v*(10-i)}if(t%11)return null;
  const b='978'+s.slice(0,9);let u=0;for(let i=0;i<12;i++)u+=(+b[i])*(i%2?3:1);return b+((10-u%10)%10)}
function cleanIsbn(raw){const d=String(raw||'').replace(/[^0-9Xx]/g,'');if(d.length===13&&isbnOK(d))return d;if(d.length===10)return isbn10to13(d);return null}

// ---------- YES24 ----------
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
async function getText(url){
  if(window.__Y24)return (await fetch(window.__Y24(url))).text(); // tests: a local stand-in for the native request
  const C=window.Capacitor;
  if(SAI_APP&&C&&C.nativePromise){const r=await C.nativePromise('CapacitorHttp','request',{url,method:'GET',responseType:'text',connectTimeout:12000,readTimeout:12000,
      headers:{'User-Agent':UA,'Accept':'text/html,application/xhtml+xml','Accept-Language':'ko-KR,ko;q=0.9'}});
    if(r&&r.status>=400)throw new Error('HTTP '+r.status);return typeof r.data==='string'?r.data:String(r&&r.data||'')}
  const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}
const imgURL=u=>window.__Y24&&/yes24\.com/.test(u)?window.__Y24(u):u;
function loadCORS(url){return new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=imgURL(url)})}
// YES24 answers a missing picture with a 420 × 600 "no image" card
const noImg=im=>!im||im.naturalWidth<16||(im.naturalWidth===420&&im.naturalHeight===600);
const squash=s=>String(s||'').replace(/\s+/g,' ').trim();
function cleanAuth(a){a=squash(a).split('/')[0];return squash(a.replace(/\s*(글그림|글·그림|그림|글|저|지음|역|옮김|편|편저|엮음|원작|감수|공저|외)\s*$/,'').replace(/\s*(글그림|그림|글|저|지음|역|옮김)\s*$/,''))}
// an ISBN search lists the book itself (usually one row); paper books first, then e-books
function parseSearch(html){
  const doc=new DOMParser().parseFromString(html,'text/html'),out=[];
  for(const li of doc.querySelectorAll('li[data-goods-no]')){const q=s=>squash(li.querySelector(s)?.textContent);
    out.push({goods:li.getAttribute('data-goods-no'),title:q('.gd_name').replace(/\s*새창이동\s*$/,''),auth:q('.info_auth'),pub:q('.info_pub'),kind:q('.gd_res')})}
  const paper=out.filter(r=>/도서/.test(r.kind));return (paper.length?paper:out).slice(0,3)}
function parseProduct(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const og=doc.querySelector('meta[property="og:title"]')?.getAttribute('content')||'',parts=og.replace(/\s*-\s*예스24\s*$/,'').split(' | ');
  const text=squash(doc.body?doc.body.textContent:'');
  const row=text.match(/(\d{1,5})\s*쪽\s*\|\s*[\d.,]+\s*k?g\s*\|\s*(\d{2,4})\s*\*\s*(\d{2,4})\s*\*\s*(\d{1,3})\s*mm/);
  const sz=row?[row[2],row[3],row[4]]:(text.match(/(\d{2,4})\s*\*\s*(\d{2,4})\s*\*\s*(\d{1,3})\s*mm/)||[]).slice(1);
  const pg=row?row[1]:(text.match(/(\d{1,5})\s*쪽\s*\|/)||[])[1];
  return {title:parts[0]||'',auth:parts[1]||'',pub:parts[2]||'',mm:sz&&sz.length===3?sz.map(Number):null,pages:pg?+pg:null}}
async function y24(isbn){
  const find=async dom=>parseSearch(await withTimeout(getText(`https://www.yes24.com/Product/Search?domain=${dom}&query=${isbn}`),15000));
  let rows=await find('BOOK');if(!rows.length)rows=await find('ALL');if(!rows.length)return null;
  // the book's own page names its ISBN; a page behind the adult check (no title) is taken on trust
  let row=null,prod={};
  for(const r of rows){let html='';try{html=await withTimeout(getText('https://www.yes24.com/product/goods/'+r.goods),15000)}catch(e){console.warn('y24 page',e)}
    const p=html?parseProduct(html):{};if(html.includes(isbn)||(!p.title&&!row)){row=r;prod=p;if(html.includes(isbn))break}}
  if(!row){row=rows[0]}
  const base='https://image.yes24.com/goods/'+row.goods,[front,back,spine]=!STORE_PICS?[null,null,null]:await Promise.all(['/XL','/BACK/XL','/SIDE/XL'].map(p=>loadCORS(base+p)));
  const lv=STORE_PICS?null:await livePics(row.goods).catch(()=>null);
  const clean=t=>{const c=squash(String(t||'').replace(/^(\s*\[[^\]]*\]\s*)+/,''));return c||squash(t)};
  return {isbn,goods:row.goods,title:clean(row.title||prod.title),auth:cleanAuth(row.auth||prod.auth),pub:squash(row.pub||prod.pub),mm:prod.mm||null,pages:prod.pages||null,
    front:noImg(front)?null:front,back:noImg(back)?null:back,spine:noImg(spine)?null:spine,lv,from:'y24'}}

// ---------- v146: books from abroad ----------
// 사용자: "그럼 연결해줘 그냥 api키 없이 사용해도 된다는거잖아". The first digits of an ISBN say where a book is from: 978-89 and
// 979-11 Korea (YES24, as before), 978-4 Japan (openBD), the rest — English above all — Open Library. Both are open to anyone
// without a key. Each is asked about one book when the reader scans it, never in bulk. YES24 also sells imported books, with
// their covers: of 30 Japanese bestsellers openBD knew 26 and no cover, YES24 29 and 27 covers. So it is asked at the same
// time, and gives what the other does not have.
const land=i=>/^(97889|97911)/.test(i)?'kr':/^9784/.test(i)?'jp':'en';
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function getJSON(url){const C=window.Capacitor;
  if(SAI_APP&&C&&C.nativePromise&&!window.__WEB)try{const r=await C.nativePromise('CapacitorHttp','request',{url,method:'GET',responseType:'json',connectTimeout:9000,readTimeout:9000,headers:{'User-Agent':'Chaekilgi/'+SAI_VER+' (reading diary for iPhone)','Accept':'application/json'}});
      if(r&&r.status===404)return null;if(r&&r.status<400)return typeof r.data==='string'?JSON.parse(r.data):r.data;throw new Error('HTTP '+(r&&r.status))}catch(e){console.warn('native json',e)}
  const r=await fetch(url,{credentials:'omit'});if(r.status===404)return null;if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
const tries=async(f,n)=>{for(;;)try{return await f()}catch(e){if(--n<1)throw e;await nap(1200)}};      // both services drop a request now and then, Open Library more often
// openBD's words come from Japanese libraries and publishers: full-width letters, "family,given,years", "title = other title : subtitle. volume"
const nfkc=t=>squash(String(t||'').normalize('NFKC'));
function jpTitle(t){t=nfkc(t);let vol='';const m=t.match(/\.\s*([^.]{1,24})$/);if(m&&/[\d上中下巻前後編]/.test(m[1])){vol=m[1].trim();t=t.slice(0,m.index)}
  return squash((t.split(/\s+[:=]\s+/)[0].trim()||t)+(vol?' '+vol:''))}
function jpAuthor(a){a=nfkc(a).replace(/,\s+/g,',');const cjk=/[ぁ-んァ-ヶ一-龠]/.test(a);
  const one=x=>{x=x.replace(/,?\d{3,4}-(\d{3,4})?$/,'').replace(/\/(著|文|絵|作|訳|編|編著|監修|原作|漫画|イラスト|写真).*$/,'').replace(/,$/,'');return cjk?x.replace(/,/g,''):x.split(',').reverse().join(' ')};
  const v=(cjk?a.split(' '):[a]).map(one).filter(Boolean);return v.slice(0,2).join(', ')}
const JP_FORM={B108:[148,210],B109:[182,257],B110:[128,182],B111:[105,148],B112:[106,173],B119:[128,188],B120:[128,188],B121:[210,297],B123:[148,210],B124:[182,257],B125:[128,182],B126:[210,257],B128:[150,220],B129:[150,220]};
async function openbd(isbn){const d=await tries(()=>withTimeout(getJSON('https://api.openbd.jp/v1/get?isbn='+isbn),9000),2),x=Array.isArray(d)?d[0]:null;if(!x||!x.summary||!x.summary.title)return null;
  const s=x.summary,D=(x.onix&&x.onix.DescriptiveDetail)||{},list=v=>Array.isArray(v)?v:v?[v]:[],ext=list(D.Extent).find(e=>/^(00|11)$/.test(e.ExtentType)&&+e.ExtentValue>0);
  const M={};for(const m of list(D.Measure))if(/mm/i.test(m.MeasureUnitCode||'mm')&&+m.Measurement>0)M[m.MeasureType]=+m.Measurement;
  const ser=nfkc(s.series),form=list(D.ProductFormDetail).map(c=>JP_FORM[c]).find(Boolean)||(/文庫/.test(ser)?JP_FORM.B111:/新書/.test(ser)?JP_FORM.B112:/コミック|COMIC|ジャンプ|マガジン|サンデー/i.test(ser)?[113,174]:[128,188]);
  const cv=/^https:\/\//.test(s.cover||'')?'obd:'+isbn:null;
  return {isbn,from:'obd',goods:cv,title:jpTitle(s.title),auth:jpAuthor(s.author),pub:nfkc(s.publisher),mm:M['01']&&M['02']&&M['03']?[M['02'],M['01'],M['03']]:null,pages:ext?+ext.ExtentValue:null,form,front:null,back:null,spine:null,lv:cv?await livePics(cv).catch(()=>null):null}}
// Open Library: one edition in one answer; when it does not name the author, the work it belongs to does
function olSize(t){const m=String(t||'').toLowerCase().match(/([\d.]+)\s*x\s*([\d.]+)\s*x\s*([\d.]+)\s*(inch|cent|cm|mm|mill)?/);if(!m)return null;const k=/cent|cm/.test(m[4]||'')?10:/mm|mill/.test(m[4]||'')?1:25.4,v=[+m[1]*k,+m[2]*k,+m[3]*k].sort((a,b)=>b-a);
  return v[0]>=90&&v[0]<=420&&v[2]>=1.5&&v[2]<=95?[Math.round(v[1]),Math.round(v[0]),Math.round(v[2]*10)/10]:null}
const olTitle=t=>squash(String(t||'').replace(/\s+:\s+/g,': ').replace(/:\s*(an?|the)?\s*(novel|memoir|thriller|romance)$/i,''));
async function openlib(isbn){const t0=Date.now(),d=await tries(()=>withTimeout(getJSON(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=details`),9000),3),x=d&&d['ISBN:'+isbn],q=x&&x.details;if(!q||!q.title)return null;
  let auth=(q.authors||[]).map(a=>a&&a.name).filter(Boolean).slice(0,2).join(', ')||squash(String(q.by_statement||'').replace(/^by\s+/i,'').replace(/[.;].*$/,'')),pages=+q.number_of_pages||parseInt(q.pagination,10)||null;
  if(!auth)try{await nap(Math.max(0,1100-(Date.now()-t0)));const w=await withTimeout(getJSON(`https://openlibrary.org/search.json?isbn=${isbn}&fields=author_name&limit=1`),6000);auth=((w&&w.docs&&w.docs[0]&&w.docs[0].author_name)||[]).slice(0,2).join(', ')}catch(e){console.warn('ol author',e)}
  const id=(q.covers||[]).find(c=>Number.isInteger(c)&&c>0),cv=id?'ol:'+id:null,f=String(q.physical_format||'').toLowerCase(),form=/mass/.test(f)?[106,174]:/board/.test(f)?[178,178]:/hard/.test(f)?[156,235]:/paper|soft/.test(f)?[133,203]:[140,210];
  return {isbn,from:'ol',goods:cv,title:olTitle(q.title),auth,pub:squash((q.publishers||[])[0]),mm:olSize(q.physical_dimensions),pages,form,hard:/hard/.test(f),front:null,back:null,spine:null,lv:cv?await livePics(cv).catch(()=>null):null}}
// (`late`: called when the shop's cover comes after the book has already been shown)
async function lookup(isbn,late){const L=land(isbn);
  if(L==='kr'){const a=await y24(isbn);return a||openlib(isbn).catch(()=>null)}
  let home,shop,err=null,tH=0,tS=0;const t0=Date.now(),usual=L==='jp'?[128,188]:[140,210],name=a=>/^[^,]+,\s*[^,]+$/.test(a||'')&&/^[\x20-\u024f]+$/.test(a)?a.split(/,\s*/).reverse().join(' '):a||'';
  const join=(g,y)=>{if(!g)return y;if(!y)return g;g.mm=g.mm||y.mm;g.pages=g.pages||y.pages;if(!g.auth)g.auth=y.auth;if(!g.pub)g.pub=y.pub;if(!(g.lv&&g.lv.front)&&y.lv&&y.lv.front){g.goods=y.goods;g.lv=y.lv}return g};
  (async()=>{for(const f of L==='jp'?[openbd,openlib]:[openlib]){try{home=await f(isbn)}catch(e){err=e;console.warn('abroad',e)}if(home)break}home=home||null;tH=Date.now()})();
  const S=y24(isbn).then(v=>{shop=v||null;if(shop){shop.auth=name(shop.auth);if(!shop.mm)shop.form=usual}},e=>{shop=null;console.warn('y24 import',e)}).then(()=>{tS=Date.now()});
  // as soon as both have answered; or the book is found with its cover; or one has it and the other takes its time
  await new Promise(done=>{const look=()=>{const n=Date.now();if((tH&&tS)||(home&&home.lv&&home.lv.front&&n-tH>700)||(home&&n-tH>3500)||(shop&&n-tS>2500)||n-t0>16000)done();else setTimeout(look,60)};look()});
  const g=home||null,y=shop||null;if(!g&&!y){if(err)throw err;return null}
  if(g&&!tS&&late)S.then(()=>{if(shop&&!(g.lv&&g.lv.front)&&shop.lv&&shop.lv.front){join(g,shop);late(g)}});
  return join(g,y)}
// who told us about a book, and whose picture it wears
const SRC={y24:['예스24',b=>'https://www.yes24.com/product/goods/'+b.goods],obd:['openBD',()=>'https://openbd.jp/'],ol:['Open Library',b=>'https://openlibrary.org/isbn/'+b.isbn]};
const picFrom=g=>{g=String(g||'');return /^\d+$/.test(g)?'y24':/^ol:\d+$/.test(g)?'ol':/^obd:\d{13}$/.test(g)?'obd':''};

// ---------- size, colour, the drawn spine ----------
function sizeOf(info){let [w,h,d]=info.mm||[0,0,0];const est=!(info.mm&&h>=90&&h<=420&&d>=1.5&&d<=95);
  if(!(h>=90&&h<=420)){h=info.form?info.form[1]:210;if(info.form&&!(info.front||(info.lv&&info.lv.front)))w=info.form[0]}
  const fr0=info.front||(info.lv&&info.lv.front);
  if(!(w>=60&&w<=340))w=fr0?Math.round(h*fr0.naturalWidth/fr0.naturalHeight):Math.round(h*.68);
  d=thickOf(h,d,info.spine||(info.lv&&info.lv.spine),info.pages,paper(info));
  return {w:Math.round(w),h:Math.round(h),d:Math.round(d*10)/10,est}}
// how thick a page and the boards are. Abroad: 14 American books whose pages and thickness are both known run at 0.07 to 0.08 mm
// a page, boards 5 mm more; a Japanese pocket book is on thin paper. The listed thickness is trusted there unless it is far off
const paper=i=>{const L=i.isbn?land(i.isbn):'kr';if(L==='kr')return null;if(L==='jp')return i.form&&i.form[1]<=173?[.038,1]:[.07,2];return [.072,i.hard?5:1.5]};
function thickOf(h,d,sp,pages,far){const ok=v=>v>=1.5&&v<=95;
  if(sp&&sp.naturalHeight>200){const v=h*sp.naturalWidth/sp.naturalHeight;if(ok(v))return v}
  if(pages>=16){const v=far?pages*far[0]+far[1]:pages*.053+2;if(ok(v)&&(!ok(d)||Math.abs(d-v)/v>(far?.6:.25)))return v}
  return ok(d)?d:16}
function avgRGB(im,x0f,x1f){const c=document.createElement('canvas'),W=40,H=60;c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data;let r=0,gg=0,b=0,n=0;const xa=Math.floor(W*x0f),xb=Math.max(xa+1,Math.ceil(W*x1f));
  for(let y=3;y<H-3;y++)for(let x=xa;x<xb;x++){const o=(y*W+x)*4;r+=d[o];gg+=d[o+1];b+=d[o+2];n++}return [r/n,gg/n,b/n]}
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const lumOf=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
function colours(info){const lv=info.lv||{},sp=info.spine||lv.spine,fr=info.front||lv.front;let rgb=[118,84,60];try{rgb=sp?avgRGB(sp,0,1):fr?avgRGB(fr,0,.08):rgb}catch(e){}return {color:hex(rgb),ink:lumOf(rgb)>140?'#26231f':'#f4ecdc'}}
const famOf=info=>/[ぁ-んァ-ヶ]/.test(info.title||'')||land(String(info.isbn||''))==='jp'?"'Hiragino Mincho ProN','Hiragino Sans',MaruBuri,'Noto Serif CJK JP','Noto Serif JP',serif":"MaruBuri,'Apple SD Gothic Neo','Noto Serif KR',serif";
async function drawSpine(info,sz,color,ink){
  const H=1200,W=Math.max(30,Math.min(560,Math.round(H*sz.d/sz.h))),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,W,H);
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.2)');gr.addColorStop(.14,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(255,255,255,.05)');gr.addColorStop(.86,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.22)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  try{await Promise.race([document.fonts.load("700 40px MaruBuri"),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  const fam=famOf(info);
  g.fillStyle=ink;g.textBaseline='middle';g.save();g.translate(W/2,0);g.rotate(Math.PI/2); // x runs down the spine; letters face right
  const fit=(t,max,big,small,weight)=>{let fs=big;g.font=`${weight} ${fs}px ${fam}`;let tw=g.measureText(t).width;if(tw>max){fs=Math.max(small,fs*max/tw);g.font=`${weight} ${fs}px ${fam}`;tw=g.measureText(t).width}
    if(tw>max){while(t.length>1&&g.measureText(t+'…').width>max)t=t.slice(0,-1);t+='…';tw=g.measureText(t).width}return {t,fs,tw}};
  const pubName=squash(String(info.pub||'').replace(/\(.*?\)|\[.*?\]/g,''));info={...info,pub:pubName};
  const top=H*.055,pubRoom=info.pub?H*Math.min(.24,.1+info.pub.length*.016):H*.04,title=fit(info.title||'',H-top-pubRoom-H*.03,Math.min(W*.5,74),Math.max(16,W*.26),700);
  g.textAlign='left';g.fillText(title.t,top,0);
  let x=top+title.tw+Math.min(W*.42,46);
  if(info.auth){g.globalAlpha=.78;const a=fit(info.auth,H-pubRoom-x-H*.02,Math.min(W*.3,40),Math.max(13,W*.2),500);if(a.tw>W*.6&&x+a.tw<H-pubRoom)g.fillText(a.t,x,0);g.globalAlpha=1}
  if(info.pub){g.globalAlpha=.86;const p=fit(info.pub,pubRoom-H*.03,Math.min(W*.26,34),Math.max(11,W*.13),600);g.textAlign='right';g.fillText(p.t,H-H*.03,0);g.globalAlpha=1}
  g.restore();
  // a thin rule under the title band, like a printed spine
  g.fillStyle=ink;g.globalAlpha=.25;g.fillRect(W*.2,H-pubRoom-H*.008,W*.6,Math.max(1.5,H*.0016));g.globalAlpha=1;
  return c}
const jpeg=(im,maxH,q=.88)=>{const k=Math.min(1,maxH/im.naturalHeight),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};

// ---------- the book record carries where it came from ----------
{const _rec=userRecord;userRecord=function(b){const r=_rec(b);for(const k of Y_KEYS)if(b[k]!=null)r[k]=b[k];return r}}
{const _add=addUserBook;addUserBook=function(rec){const b=_add(rec);for(const k of Y_KEYS)if(rec[k]!=null)b[k]=rec[k];return b}}
// a book with a known size keeps it: the photo-proportion fixes and the twin rule do not resize it (photo books can still
// take its size as their twin)
fixStoredWidths=async function(){try{let changed=false;const seen=[];
  const mine=books.filter(b=>b.user&&b.spine&&!b.gone&&!(typeof isDiary==='function'&&isDiary(b))).sort((a,b)=>(a.added||0)-(b.added||0));
  for(const b of mine){if(b.mm){if(!b.aspect)b.aspect=b.height/Math.max(1,b.width);seen.push(b);continue}
    if(!b.aspect){const sp=await imgSize(b.spine);if(sp&&sp.w)b.aspect=sp.h/sp.w}
    const a=b.aspect||bookAspect(b);let w=b.width,h=b.height,twin=null;
    for(const s of seen){const sa=s.aspect||bookAspect(s);if(sa&&Math.abs(sa-a)/sa<TWIN_TOL){twin=s;break}}
    if(twin){w=twin.width;h=twin.height}else if(a)w=Math.round(Math.max(10,Math.min(64,(b.height||228)/a)));
    if(w!==b.width||h!==b.height||(twin&&b.twin!==twin.key)){b.width=w;b.height=h;b.twin=twin?twin.key:null;changed=true;try{await store.put(userRecord(b))}catch(e){}}
    seen.push(b)}
  if(changed&&typeof relayout==='function')relayout(true)}catch(e){console.warn('sizes',e)}};
// the 3D book takes its proportions from the millimetres
{const _bd=bookDims;bookDims=async function(b){if(b&&b.mm&&b.mm[1]>0){const [w,h,d]=b.mm;return {W:Math.round(Math.max(120,Math.min(300,330*w/h))),D:Math.round(Math.max(5,Math.min(120,330*d/h)))}}return _bd(b)}}
// the store's pictures are shown as they are (no tone matching to a photographed spine)
{const _h=harmonizeCover;harmonizeCover=async function(b,id){if(b&&(b.src==='y24'||b.dsig||b.fdrawn))return null;return _h(b,id)}}

// ---------- the scanner ----------
(()=>{const d=document.createElement('div');d.id='bcCam';d.className='bc-cam';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-label','바코드로 추가');
  d.innerHTML=`<video id="bcV" playsinline muted autoplay></video><img id="bcStill" class="bc-still" alt="" hidden><div class="bc-frame" id="bcFrame"><i class="bc-c tl"></i><i class="bc-c tr"></i><i class="bc-c bl"></i><i class="bc-c br"></i><i class="bc-line"></i></div>
  <button type="button" class="cam-g bc-torch" id="bcTorch" aria-label="플래시" aria-pressed="false" hidden></button><button type="button" class="bc-x" id="bcX" aria-label="닫기">${PH.x}</button><div class="bc-title">바코드</div>
  <p class="bc-hint" id="bcHint">비추면 바로 읽어요</p>
  <div class="cam-zoom bc-zoom" id="bcZoom"></div><button type="button" class="bc-shot" id="bcShot" aria-label="지금 화면에서 바코드 읽기"><i></i></button>
  <div class="bc-alt"><button type="button" id="bcType">${pi('numpad')}<span>번호 입력</span></button><button type="button" id="bcPick">${pi('image')}<span>사진에서 읽기</span></button><button type="button" id="bcShoot">${pi('pencil-simple-line')}<span>제목 쓰기</span></button></div>
  <input type="file" id="bcFile" accept="image/*" hidden>`;document.body.append(d);
  const s=document.createElement('div');s.id='bcSheet';s.className='bc-sheet';s.hidden=true;s.setAttribute('role','dialog');s.setAttribute('aria-label','찾은 책');document.body.append(s)})();
function loadZX(){if(BC.zx)return BC.zx;return BC.zx=new Promise((res,rej)=>{if(window.ZXingWASM)return res(window.ZXingWASM);const sc=document.createElement('script');sc.src='zxing/zxing-reader.js';
  sc.onload=()=>{try{const Z=window.ZXingWASM;Z.prepareZXingModule({overrides:{locateFile:(p,pre)=>p.endsWith('.wasm')?'zxing/'+p:pre+p},fireImmediately:true});res(Z)}catch(e){rej(e)}};
  sc.onerror=()=>{BC.zx=null;rej(new Error('바코드 읽기 도구를 불러오지 못했어요'))};document.head.append(sc)})}
const ZOPT={formats:['EAN13'],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:3};
function pickIsbn(results){let other='';for(const r of results||[]){const t=String(r.text||'').trim();if(isbnOK(t))return {isbn:t};if(/^\d{13}$/.test(t))other=t}return {other}}
// the part of the video under the frame (plus a margin), at most 1100 px wide
function frameCrop(v){const vw=v.videoWidth,vh=v.videoHeight;if(!vw)return null;const R=v.getBoundingClientRect(),F=$('bcFrame').getBoundingClientRect();
  const k=Math.max(R.width/vw,R.height/vh),ox=R.left+(R.width-vw*k)/2,oy=R.top+(R.height-vh*k)/2;
  const mx=F.width*.18,my=F.height*.5;let x0=(F.left-mx-ox)/k,y0=(F.top-my-oy)/k,x1=(F.right+mx-ox)/k,y1=(F.bottom+my-oy)/k;
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(vw,x1);y1=Math.min(vh,y1);const sw=x1-x0,sh=y1-y0;if(sw<20||sh<20)return null;
  const z=Math.min(1,1100/sw),c=BC.cv||(BC.cv=document.createElement('canvas'));c.width=Math.round(sw*z);c.height=Math.round(sh*z);
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,x0,y0,sw,sh,0,0,c.width,c.height);return g.getImageData(0,0,c.width,c.height)}
function fullFrame(v){const vw=v.videoWidth,vh=v.videoHeight;if(!vw)return null;const z=Math.min(1,1280/Math.max(vw,vh)),c=BC.cv2||(BC.cv2=document.createElement('canvas'));c.width=Math.round(vw*z);c.height=Math.round(vh*z);
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,0,c.width,c.height);return g.getImageData(0,0,c.width,c.height)}
async function scanTick(){if(!BC.on||BC.busy)return;const v=$('bcV');if(!v.videoWidth)return;BC.busy=true;
  try{const Z=await loadZX();BC.frames++;const img=BC.frames%4===0?fullFrame(v):frameCrop(v);if(!img)return;
    const got=pickIsbn(await Z.readBarcodes(img,ZOPT));
    if(got.isbn){found(got.isbn);return}
    if(got.other){const h=$('bcHint');h.textContent='책 바코드(978·979로 시작)를 비춰 주세요';h.classList.add('warn')}}
  catch(e){console.warn('scan',e);if(/불러오지/.test(String(e&&e.message))){$('bcHint').textContent=e.message;BC.on=false}}
  finally{BC.busy=false}}
function stopCam(){BC.on=false;clearInterval(BC.timer);BC.timer=0;BC.stream?.getTracks().forEach(t=>t.stop());BC.stream=null;const v=$('bcV');if(v)v.srcObject=null}
async function startCam(){$('bcStill').hidden=true;const h=$('bcHint');h.classList.remove('warn');h.textContent='비추면 바로 읽어요';$('bcCam').classList.remove('nocam','hit','typed');
  try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('no camera');
    BC.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
    const v=$('bcV');v.srcObject=BC.stream;await v.play().catch(()=>{});
    try{const tr=BC.stream.getVideoTracks()[0],cap=tr.getCapabilities?.()||{};if(cap.focusMode&&cap.focusMode.includes('continuous'))await tr.applyConstraints({advanced:[{focusMode:'continuous'}]})}catch(e){}
    try{window.RWCAM&&RWCAM.attach(BC.stream,v,$('bcTorch'),$('bcZoom'))}catch(e){}
    BC.on=true;BC.frames=0;clearInterval(BC.timer);BC.timer=setInterval(scanTick,130)}
  catch(e){console.warn('bc cam',e);$('bcCam').classList.add('nocam');h.textContent='카메라를 열 수 없어요. 번호를 입력하거나 바코드 사진을 골라 주세요.'}}
async function openScanner(){$('addMenu').hidden=true;$('bcSheet').hidden=true;$('bcCam').hidden=false;document.body.style.overflow='hidden';loadZX().catch(()=>{});await startCam()}
function closeScanner(){stopCam();$('bcCam').hidden=true;$('bcSheet').hidden=true;document.body.style.overflow=''}
function found(isbn){if(!BC.on)return;BC.on=false;clearInterval(BC.timer);$('bcCam').classList.add('hit');
  try{const v=$('bcV');if(v.videoWidth){const c=document.createElement('canvas'),z=Math.min(1,900/v.videoWidth);c.width=Math.round(v.videoWidth*z);c.height=Math.round(v.videoHeight*z);c.getContext('2d').drawImage(v,0,0,c.width,c.height);const st=$('bcStill');st.src=c.toDataURL('image/jpeg',.7);st.hidden=false}}catch(e){}$('bcHint').textContent=isbn;
  try{if(typeof bookSfx==='function')bookSfx('drop')}catch(e){}
  setTimeout(()=>{stopCam();showResult(isbn)},260)}
$('bcX').onclick=closeScanner;
$('bcShot').onclick=async()=>{const v=$('bcV');if(!v.videoWidth||!BC.on||BC.shooting)return;BC.shooting=true;
  try{$('bcCam').classList.add('flash');setTimeout(()=>$('bcCam').classList.remove('flash'),180);
    const z=Math.min(1,2400/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*z);c.height=Math.round(v.videoHeight*z);
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,0,c.width,c.height);const img=g.getImageData(0,0,c.width,c.height);c.width=c.height=0;
    let got={};try{const Z=await loadZX();got=pickIsbn(await Z.readBarcodes(img,{...ZOPT,maxNumberOfSymbols:5}))}catch(e){console.warn('shot',e)}
    if(!BC.on)return;if(got.isbn){found(got.isbn);return}
    missSheet()}
  finally{BC.shooting=false}};
function missSheet(){stopCam();const s=$('bcSheet');s.hidden=false;s.className='bc-sheet miss';
  s.innerHTML=`<i class="rw-grab"></i><div class="bc-head"><b>바코드를 읽지 못했어요</b><span>바코드가 화면에 크게, 또렷하게 보이도록 다시 비춰 주세요. 번호를 직접 넣거나 제목만 써서 꽂을 수도 있어요.</span></div>
  <button type="button" class="rw-primary" id="bcAgain">${pi('barcode')}<span>다시 비추기</span></button><div class="bc-pair"><button type="button" class="bc-sec" id="bcMissNum">번호 입력</button><button type="button" class="bc-sec" id="bcMissName">제목 쓰고 추가</button></div>`;
  $('bcAgain').onclick=again;$('bcMissNum').onclick=()=>$('bcType').onclick();$('bcMissName').onclick=()=>typeSheet()}
$('bcShoot').onclick=()=>{stopCam();typeSheet()};
$('bcPick').onclick=()=>$('bcFile').click();
$('bcFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const h=$('bcHint');h.textContent='사진에서 바코드를 찾는 중…';
  try{const Z=await loadZX();const got=pickIsbn(await Z.readBarcodes(f,{...ZOPT,maxNumberOfSymbols:5}));if(got.isbn){BC.on=true;found(got.isbn)}else{h.textContent='사진에서 책 바코드를 찾지 못했어요';h.classList.add('warn')}}
  catch(err){h.textContent='사진을 읽지 못했어요';h.classList.add('warn')}};
$('bcType').onclick=()=>{stopCam();const s=$('bcSheet');s.hidden=false;s.className='bc-sheet';
  s.innerHTML=`<i class="rw-grab"></i><div class="bc-head"><b>바코드 번호 입력</b><span>바코드 아래 13자리 숫자 (ISBN)</span></div>
  <input id="bcNum" class="bc-num" inputmode="numeric" autocomplete="off" maxlength="17" placeholder="978…" aria-label="ISBN">
  <p class="bc-err" id="bcErr" hidden></p><button type="button" class="rw-primary" id="bcGo">${pi('magnifying-glass')}<span>찾기</span></button><button type="button" class="bc-sec" id="bcBack">카메라로 돌아가기</button>`;
  const inp=$('bcNum');setTimeout(()=>inp.focus({preventScroll:true}),60);
  const go=()=>{const i=cleanIsbn(inp.value);if(!i){const er=$('bcErr');er.hidden=false;er.textContent='숫자를 다시 확인해 주세요 (978 또는 979로 시작하는 13자리)';return}showResult(i)};
  $('bcGo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()};$('bcBack').onclick=()=>{s.hidden=true;startCam()}};

// ---------- what was found ----------
const fmtCm=mm=>(Math.round(mm)/10).toFixed(1).replace(/\.0$/,'');
async function showResult(isbn){BC.isbn=isbn;BC.info=null;const s=$('bcSheet');s.hidden=false;s.className='bc-sheet loading';
  s.innerHTML=`<i class="rw-grab"></i><div class="bc-found"><span class="bc-pics"><i class="bc-ph sp"></i><i class="bc-ph cv"></i></span><span class="bc-meta"><b>책을 찾는 중…</b><small>${isbn}</small></span></div>
  <button type="button" class="rw-primary" disabled><span>책장에 꽂기</span></button><button type="button" class="bc-sec" id="bcAgain">다시 찍기</button>`;
  $('bcAgain').onclick=again;
  let info=null,err=null;try{info=await lookup(isbn,lateCover)}catch(e){err=e;console.warn('lookup',e)}
  if(BC.isbn!==isbn||s.hidden)return;
  if(!info){s.className='bc-sheet miss';
    s.innerHTML=`<i class="rw-grab"></i><div class="bc-head"><b>${err?'책 정보를 받아 오지 못했어요':'이 바코드의 책을 찾지 못했어요'}</b><span>${err?'인터넷 연결을 확인하고 다시 해 주세요':(land(isbn)==='kr'?'예스24에 없는 책이에요. 바코드 ':'어디에도 없는 책이에요. 바코드 ')+isbn}</span></div>
    <button type="button" class="rw-primary" id="bcAgain">${pi('barcode')}<span>다시 찍기</span></button><button type="button" class="bc-sec" id="bcPhoto">${'제목 쓰고 추가하기'}</button>`;
    $('bcAgain').onclick=again;$('bcPhoto').onclick=()=>typeSheet(isbn);return}
  await sheetOf(info)}
// the shop's cover came after the book was shown: the picture and the line under it change, the buttons stay where they are;
// a book already put on the shelf without a cover puts it on
function lateCover(info){const s=$('bcSheet'),f=info.lv&&info.lv.front;if(!f)return;
  if(BC.info===info&&!s.hidden){const cv=s.querySelector('.bc-pics .cv'),n=s.querySelector('.note');if(cv)cv.src=f.src;if(n)n.textContent=`표지는 ${SRC[picFrom(info.goods)]?.[0]||''}에서 불러와요`;const a=s.querySelector('#bcAdd span[data-bare]');if(a){a.textContent='책장에 꽂기';a.removeAttribute('data-bare')}return}
  const b=liveBooks().find(x=>x.isbn===info.isbn&&x.src==='isbn'&&!x.goods&&x.fdrawn);if(b){b.goods=info.goods;b.tone=null;store.put(userRecord(b)).catch(()=>{});liveShelf(b).catch(()=>{});if(current===b)updatePhoto()}}
function again(){$('bcSheet').hidden=true;BC.isbn='';startCam()}
// the book as it will stand: the reader's own cover when there is one, drawn faces for the rest
const PAL=['#7c3f2d','#2f4f4a','#3d4a6b','#8a6a2f','#5b3a52','#4d5b37','#a0563a','#2d3e50','#6b5846','#73343c','#39606b','#b08a4e'];
function look(info){const sz=sizeOf(info);if(info.spine||info.front||(info.lv&&(info.lv.front||info.lv.spine)))return {sz,...colours(info)};
  let h=0;for(const c of String(info.isbn||info.title||''))h=(h*31+c.charCodeAt(0))>>>0;const color=PAL[h%PAL.length],rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));return {sz,color,ink:lumOf(rgb)>140?'#26231f':'#f4ecdc'}}
async function drawFront(info,sz,color,ink){const H=1100,W=Math.round(H*Math.max(.45,Math.min(1.3,sz.w/sz.h))),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,W,H);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.24)');gr.addColorStop(.045,'rgba(0,0,0,.04)');gr.addColorStop(.06,'rgba(255,255,255,.08)');gr.addColorStop(.1,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  try{await Promise.race([document.fonts.load("700 40px MaruBuri"),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  const fam=famOf(info),max=W*.74;g.strokeStyle=ink;g.globalAlpha=.4;g.lineWidth=2;g.strokeRect(W*.07,W*.07,W*.86,H-W*.14);g.globalAlpha=1;
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  const wrap=(t,fs)=>{g.font=`700 ${fs}px ${fam}`;const lines=[];let l='';const put=w=>{if(!l){l=w}else if(g.measureText(l+' '+w).width<=max)l+=' '+w;else{lines.push(l);l=w}while(g.measureText(l).width>max&&l.length>1){let k=l.length-1;while(k>1&&g.measureText(l.slice(0,k)).width>max)k--;lines.push(l.slice(0,k));l=l.slice(k)}};for(const w of squash(t).split(' '))put(w);if(l)lines.push(l);return lines};
  let fs=W*.125,lines=wrap(info.title||'제목 없음',fs);while(lines.length>4&&fs>W*.055){fs*=.9;lines=wrap(info.title,fs)}
  if(lines.length>6){lines=lines.slice(0,6);lines[5]=lines[5].slice(0,-1)+'…'}
  const y0=H*.36-(lines.length-1)*fs*.65;lines.forEach((l,i)=>g.fillText(l,W/2,y0+i*fs*1.3));
  const small=(t,y,f,a)=>{if(!t)return;g.globalAlpha=a;g.font=`500 ${f}px ${fam}`;while(t.length>2&&g.measureText(t).width>max)t=t.slice(0,-2)+'…';g.fillText(t,W/2,y);g.globalAlpha=1};
  small(info.auth||'',Math.max(H*.6,y0+lines.length*fs*1.3+H*.03),W*.055,.85);small(squash(String(info.pub||'').replace(/\(.*?\)|\[.*?\]/g,'')),H*.88,W*.045,.75);return c}
async function faces(info,L){return {spine:info.spine?jpeg(info.spine,1200,.9):(await drawSpine(info,L.sz,L.color,L.ink)).toDataURL('image/jpeg',.9),front:info.front?jpeg(info.front,1200):(await drawFront(info,L.sz,L.color,L.ink)).toDataURL('image/jpeg',.88),back:info.back?jpeg(info.back,1200):null}}

async function sheetOf(info){BC.info=info;const s=$('bcSheet'),L=look(info),F=await faces(info,L),sz=L.sz;if(BC.info!==info)return;s.hidden=false;
  const dup=info.isbn&&liveBooks().some(b=>b.isbn===info.isbn);
  const pg=info.pages?`${info.pages}쪽`:'',sizeLine=sz.est?(pg?pg+', 크기는 어림했어요':'크기는 어림했어요'):[pg,`${Math.round(sz.w)}×${Math.round(sz.h)}×${Math.round(sz.d)}mm`].filter(Boolean).join(', ');
  const lvF=!info.front&&info.lv&&info.lv.front,lvS=!info.spine&&info.lv&&info.lv.spine;
  const note=info.odd?'찍은 표지가 책 모양과 달라 보여요. 다시 찍어 보세요':dup?'이미 책장에 있는 책이에요':lvF?`표지는 ${SRC[picFrom(info.goods)]?.[0]||'예스24'}에서 불러와요`:info.front?'책등은 표지 색으로 만들었어요':'표지를 찍으면 책등도 같은 색이 돼요';
  s.className='bc-sheet ok';
  s.innerHTML=`<i class="rw-grab"></i><div class="bc-found"><span class="bc-pics"><img class="sp" alt="책등" src="${F.spine}"><img class="cv" alt="앞표지" src="${F.front}"></span>
    <span class="bc-meta"><b></b><small class="who"></small><small class="sz">${sizeLine}</small><small class="note"></small></span></div>
    ${info.front||lvF?`<button type="button" class="rw-primary" id="bcAdd">${pi('books')}<span>책장에 꽂기</span></button><button type="button" class="bc-sec" id="bcCover">${lvF?'표지 직접 찍기':'표지 다시 찍기'}</button>`
      :`<button type="button" class="rw-primary" id="bcCover">${pi('camera')}<span>표지 찍기</span></button><p class="bc-tip">앞표지, 뒤표지 순서로 찍어요. 앞표지만 찍어도 돼요.</p><button type="button" class="bc-sec" id="bcAdd"><span data-bare>표지 없이 꽂기</span></button>`}
    <button type="button" class="bc-sec" id="bcAgain">다른 책 찾기</button>`;
  {const row=document.createElement('div');row.className='bc-pair';const second=s.querySelector('.bc-sec');second.before(row);row.append(...s.querySelectorAll('.bc-sec'))}
  if(lvF)s.querySelector('.bc-pics .cv').src=lvF.src;if(lvS)s.querySelector('.bc-pics .sp').src=lvS.src;
  s.querySelector('.bc-meta b').textContent=info.title||'제목 없음';s.querySelector('.bc-meta .who').textContent=[info.auth?`${info.auth} 지음`:'',info.pub].filter(Boolean).join(', ');s.querySelector('.note').textContent=note;
  $('bcAgain').onclick=again;
  $('bcCover').onclick=async()=>{const btn=$('bcCover');btn.disabled=true;s.hidden=true;$('bcCam').hidden=true;let got=null;
    try{got=await window.RWSCAN.covers(info)}catch(e){console.warn('cover',e);showToast('표지를 찍지 못했어요. 다시 해 볼까요?',2200)}
    $('bcCam').hidden=false;document.body.style.overflow='hidden';if(got&&got.front){info={...info,...got}}await sheetOf(info)};
  $('bcAdd').onclick=async()=>{const btn=$('bcAdd'),sp=btn.querySelector('span'),was=sp.textContent;btn.disabled=true;sp.textContent='꽂는 중…';
    try{const b=await shelve(info,L,F);closeScanner();if(b)showToast('책을 꽂았어요',1600)}catch(e){console.error(e);btn.disabled=false;sp.textContent=was;showToast('꽂지 못했어요: '+String(e&&e.message||e).slice(0,40),2400)}}}
// a book with no barcode, or one the lookup does not know: its title is enough
function typeSheet(isbn){const s=$('bcSheet');BC.isbn='';BC.info=null;s.hidden=false;s.className='bc-sheet';
  s.innerHTML=`<i class="rw-grab"></i><div class="bc-head"><b>제목 쓰고 추가</b><span>쪽수를 쓰면 책 두께가 비슷해져요.</span></div>
  <input id="bcT" class="bc-in" maxlength="80" placeholder="제목" aria-label="제목"><input id="bcA" class="bc-in" maxlength="40" placeholder="지은이 (안 써도 돼요)" aria-label="지은이"><input id="bcP" class="bc-in" inputmode="numeric" maxlength="4" placeholder="쪽수 (안 써도 돼요)" aria-label="쪽수">
  <button type="button" class="rw-primary" id="bcNext"><span>다음</span></button><button type="button" class="bc-sec" id="bcBack">닫기</button>`;
  const t=$('bcT');setTimeout(()=>t.focus({preventScroll:true}),60);$('bcBack').onclick=closeScanner;
  $('bcNext').onclick=()=>{const v=squash(t.value);if(!v){t.focus();return}sheetOf({isbn:isbn||null,title:v,auth:squash($('bcA').value),pub:'',mm:null,pages:+$('bcP').value.replace(/\D/g,'')||null,front:null,back:null,spine:null,own:true})}}
async function shelve(info,L,F){const {sz,color,ink}=L;
  const height=Math.round(Math.max(120,Math.min(280,sz.h))),width=Math.round(Math.max(5,Math.min(90,sz.d)));
  const rec={uid:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:info.title||'새로 꽂은 책',color,ink,width,height,spine:F.spine,front:F.front,back:F.back,added:Date.now(),
    isbn:info.isbn||null,mm:[sz.w,sz.h,sz.d],est:sz.est?1:null,pages:info.pages||null,auth:info.auth||'',pub:info.pub||'',src:info.own?'own':'isbn',goods:info.goods||null,from:info.from&&info.from!=='y24'?info.from:null,dfix:info.isbn&&land(info.isbn)!=='kr'?1:null,tone:info.lv&&(info.lv.front||info.lv.spine)?1:null,drawn:!info.spine,dsig:F.spine.length,fdrawn:info.front?null:F.front.length,aspect:sz.h/Math.max(1,sz.d),uni:(typeof UNI!=='undefined'?UNI.v:0)};
  const b=addUserBook(rec);b.aspect=rec.aspect;b.uni=rec.uni;render();fitTitles();const bi=await placeNew(b);if(bi<0)return null;placeDom();savePlaces();wakePhysics();await store.put(userRecord(b));
  const el=bookButtons[b.id];requestAnimationFrame(()=>{el.scrollIntoView({block:'center',behavior:reducedMotionOK()?'auto':'smooth'});el.classList.add('just-added');setTimeout(()=>el.classList.remove('just-added'),2200)});
  return b}
// a cover taken later replaces the drawn one, and a drawn spine takes its colour
async function refreshDrawn(b){if(!b||!b.fdrawn||!b.front||b.front.length===b.fdrawn)return;b.fdrawn=null;
  const im=await loadIm(b.front);if(im&&b.dsig&&b.spine&&b.spine.length===b.dsig){const info={title:b.title,auth:b.auth,pub:b.pub,mm:b.mm,front:im},{color,ink}=colours(info);
    b.spine=(await drawSpine(info,{w:b.mm[0],h:b.mm[1],d:b.mm[2]},color,ink)).toDataURL('image/jpeg',.9);b.dsig=b.spine.length;b.color=color;b.ink=ink;
    const el=bookButtons[b.id];if(el){el.style.setProperty('--color',color);el.style.setProperty('--ink',ink);const sp=el.querySelector('.shelf-spine');if(sp){const img=imageHtml(b.spine);img.className='spine-photo';sp.replaceChildren(img)}}
    if(current===b){object.style.setProperty('--bc',color);object.style.setProperty('--bi',ink);$('left').replaceChildren(imageHtml(b.spine))}}
  await store.put(userRecord(b));if(current===b)updatePhoto()}

// ---------- 책 추가: the barcode first ----------
{const g1=document.querySelector('#addMenu .rw-group'),shoot=$('addShoot');
  if(g1&&shoot){const b=document.createElement('button');b.type='button';b.id='addBarcode';b.className='rw-row';
    b.innerHTML=`<span class="rw-tile">${pi('barcode')}</span><span class="rw-rt"><b>바코드로 추가</b><small>바코드를 비추고 표지를 찍으면 실제 크기로 꽂혀요</small></span>${pi('caret-right','chev')}`;
    g1.insertBefore(b,shoot);b.onclick=()=>openScanner();
    const t=shoot.querySelector('.rw-rt');if(t)t.innerHTML='<b>책등까지 직접 찍기</b><small>네 모서리를 손으로 맞춰요</small>';
    const m=document.createElement('button');m.type='button';m.id='addTyped';m.className='rw-row';m.innerHTML=`<span class="rw-tile">${pi('pencil-simple-line')}</span><span class="rw-rt"><b>제목 쓰고 추가</b><small>바코드가 없는 책은 제목과 표지로 만들어요</small></span>${pi('caret-right','chev')}`;
    g1.insertBefore(m,shoot);m.onclick=()=>{$('addMenu').hidden=true;$('bcCam').hidden=false;$('bcCam').classList.add('nocam','typed');document.body.style.overflow='hidden';typeSheet()}}}
// the open book says which faces are drawn, and which pictures came from the store (books added before v94)
function noteFaces(b){if(!b)return;const n=document.querySelector('#modal .rw-fnote'),sd=b.drawn&&(!b.dsig||(b.spine||'').length===b.dsig);
  if(b.fdrawn){const st=document.querySelector('#modal .rw-face[data-f="front"] .rw-st');if(st)st.innerHTML=PH['camera-plus'];document.querySelector('#modal .rw-face[data-f="front"]')?.classList.remove('has')}
  if(!n)return;if(b.src==='y24')n.textContent=(b.drawn?'표지는 예스24 사진이고 책등은 제목으로 그렸어요.':'예스24에서 가져온 사진이에요.')+' 누르면 직접 찍은 사진으로 바꿔요.';
  else if(b.dsig)n.textContent=b.fdrawn?'앞표지는 앱이 그린 그림이에요. 누르면 진짜 표지를 찍어요.':sd?'책등은 제목과 표지 색으로 만들었어요. 누르면 바꿀 수 있어요.':'누르면 그 면을 다시 찍어요.';
  else{const none=['front','back','spine'].filter(f=>!b[f]).map(f=>({front:'앞표지',back:'뒤표지',spine:'책등'})[f]);n.textContent=none.length?`${none.join(', ')} 사진이 없어요. 누르면 바로 찍어요.`:'누르면 그 면을 다시 찍어요.'}}
{const _o=openBook;openBook=function(b,btn){const r=_o(b,btn);try{noteFaces(b)}catch(e){}return r}}
{const _u=updatePhoto;updatePhoto=function(){const r=_u();try{noteFaces(current);refreshDrawn(current).catch(e=>console.warn('redraw',e))}catch(e){}return r}}

// ===== v107 — 예스24 표지를 다시 보여 줌: 저장하지 않고, 볼 때 불러옴 =====
// The reader, with YES24's Open API answer in hand: "예쓰24 api받았으니까 책표지 풀어주고". The API's terms allow pictures to
// be cached for a while but not kept, so nothing of them is written to the phone: a barcode book keeps the cover and spine
// the app drew, and while the app is open (and online) YES24's pictures are shown in their place — in the open book, on
// the shelf where YES24 has the spine, in the calendar. Only a colour taken from the cover is kept, for the drawn spine.
// A book whose cover the reader photographed keeps the reader's own picture.
const Y24PICS=new Map(); // YES24 number → its pictures, this session only
function livePics(goods){goods=String(goods||'');const w=picFrom(goods);if(!w)return Promise.resolve({front:null,back:null,spine:null});
  if(w!=='y24'){if(!Y24PICS.has(goods)){const u=w==='ol'?`https://covers.openlibrary.org/b/id/${goods.slice(3)}-L.jpg`:`https://cover.openbd.jp/${goods.slice(4)}.jpg`;Y24PICS.set(goods,loadCORS(u).then(f=>({front:f&&f.naturalWidth>40?f:null,back:null,spine:null})))}return Y24PICS.get(goods)}
  if(!Y24PICS.has(goods)){const base='https://image.yes24.com/goods/'+goods;
    Y24PICS.set(goods,Promise.all(['/XL','/BACK/XL','/SIDE/XL'].map(p=>loadCORS(base+p))).then(([f,k,sp])=>({front:noImg(f)?null:f,back:noImg(k)?null:k,spine:noImg(sp)?null:sp})))}
  return Y24PICS.get(goods)}
const liveBook=b=>!!(b&&b.user&&!b.gone&&b.goods&&b.src==='isbn'&&b.fdrawn&&b.front&&b.front.length===b.fdrawn&&!(typeof isDiary==='function'&&isDiary(b)));
window.RWLIVE={pics:livePics,is:liveBook,all:()=>liveAll(),from:picFrom,name:g=>SRC[picFrom(g)]?.[0]||'',link:b=>{const w=picFrom(b.goods);return w?SRC[w][1](b):''}};
// on the shelf: YES24's own spine where it has one; and once, the drawn spine takes the cover's colour
async function liveShelf(b){if(!liveBook(b))return;const p=await livePics(b.goods);if(!liveBook(b))return;const el=bookButtons[b.id];
  if(!b.tone&&(p.front||p.spine)){try{const info={title:b.title,auth:b.auth,pub:b.pub,mm:b.mm,lv:p},{color,ink}=colours(info);
      if(b.dsig&&b.spine&&b.spine.length===b.dsig&&b.mm){b.spine=(await drawSpine(info,{w:b.mm[0],h:b.mm[1],d:b.mm[2]},color,ink)).toDataURL('image/jpeg',.9);b.dsig=b.spine.length}
      b.color=color;b.ink=ink;b.tone=1;await store.put(userRecord(b));
      if(el){el.style.setProperty('--color',color);el.style.setProperty('--ink',ink);const sp=el.querySelector('.shelf-spine');if(sp&&b.spine){const img=imageHtml(b.spine);img.className='spine-photo';sp.replaceChildren(img)}}
      if(current===b){object.style.setProperty('--bc',color);object.style.setProperty('--bi',ink)}}catch(e){console.warn('tone',e)}}
  if(p.spine&&el){const sp=el.querySelector('.shelf-spine');if(sp){const img=imageHtml(p.spine.src);img.className='spine-photo';sp.replaceChildren(img)}}}
async function liveAll(){for(const b of books.filter(liveBook)){try{await liveShelf(b)}catch(e){}}}
async function fixThick(b){if(!b||!b.user||b.gone||b.dfix||b.src!=='isbn'||!Array.isArray(b.mm)||!(b.mm[1]>0))return false;
  let p=null;if(b.goods){try{p=await livePics(b.goods)}catch(e){return false}} // offline: tried again at the next start
  const h=b.mm[1],d=thickOf(h,b.mm[2],p&&p.spine,b.pages),w=Math.round(Math.max(5,Math.min(90,d)));b.dfix=1;
  if(Math.abs(w-b.width)<2){try{await store.put(userRecord(b))}catch(e){}return false}
  b.mm=[b.mm[0],h,Math.round(d*10)/10];b.width=w;b.aspect=h/Math.max(1,d);
  if(b.dsig&&b.spine&&b.spine.length===b.dsig){try{b.spine=(await drawSpine({title:b.title,auth:b.auth,pub:b.pub,mm:b.mm},{w:b.mm[0],h,d},b.color,b.ink)).toDataURL('image/jpeg',.9);b.dsig=b.spine.length}catch(e){console.warn('respine',e)}}
  try{await store.put(userRecord(b))}catch(e){}return true}
async function fixThickAll(){let any=false;for(const b of books.slice()){try{if(await fixThick(b))any=true}catch(e){console.warn('thick',e)}}
  if(any&&!(typeof current!=='undefined'&&current&&$('modal')&&$('modal').classList.contains('open'))){try{render();fitTitles();placeDom();wakePhysics();await liveAll()}catch(e){console.warn('reshelve',e)}}return any}
setTimeout(()=>fixThickAll().catch(()=>{}),2600);
setTimeout(liveAll,1800);
{const _add=addUserBook;addUserBook=function(rec){const b=_add(rec);setTimeout(()=>liveShelf(b).catch(()=>{}),900);return b}}
// in the open book
{const _u=updatePhoto;updatePhoto=function(){const r=_u(),b=current;
  // a book whose details came from a service names it and links to the book there (a condition of YES24's Open API, a courtesy to the others)
  try{const n=document.querySelector('#modal .rw-fnote');let a=document.querySelector('#modal .rw-y24');const own=!b||(typeof isDiary==='function'&&isDiary(b))||b.src!=='isbn'&&!picFrom(b.goods),pf=own?'':picFrom(b.goods),tf=own?'':b.from||(pf==='y24'?'y24':'');
    if(n&&!a){a=document.createElement('p');a.className='rw-y24';n.after(a)}if(a){const v=[...new Set([tf,pf].filter(Boolean))];a.hidden=!v.length;a.replaceChildren(...(v.length?['도서 정보 제공: ',...v.flatMap((k,i)=>{const l=document.createElement('a');l.target='_blank';l.rel='noopener';l.textContent=SRC[k][0];l.href=SRC[k][1](b);return i?[', ',l]:[l]})]:[]))}}catch(e){console.warn('source',e)}
  if(liveBook(b))livePics(b.goods).then(p=>{if(current!==b||!liveBook(b))return;
    if(p.front){face('front',p.front.src);const t=document.querySelector('#modal .rw-face[data-f="front"] img');if(t)t.src=p.front.src}
    if(p.back){face('back',p.back.src);const t=document.querySelector('#modal .rw-face[data-f="back"] img');if(t)t.src=p.back.src}
    if(p.spine)$('left').replaceChildren(imageHtml(p.spine.src));
    const n=document.querySelector('#modal .rw-fnote');if(n&&p.front)n.textContent=`표지는 ${SRC[picFrom(b.goods)][0]}에서 불러온 사진이에요. 누르면 직접 찍은 사진으로 바꿔요.`}).catch(()=>{});return r}}

window.RWBC={thickOf,fixThick,fixThickAll,cleanAuth,typeSheet,sheetOf,isbnOK,cleanIsbn,parseSearch,parseProduct,lookup,land,openbd,openlib,y24,jpTitle,jpAuthor,olSize,olTitle,sizeOf,drawSpine,colours,openScanner,closeScanner,showResult,livePics,liveShelf,found:i=>{BC.on=true;found(i)},BC};
})();
