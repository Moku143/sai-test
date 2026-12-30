// How many books of each language are found by barcode. Looks only: sample ISBNs come from Google Books (by language), each is asked at
// Open Library the way the app asks (openBD too for Japan). Prints counts only. Uses no Apple key and nothing of the app's users.
const UA='Chaekilgi-coverage-check/1 (+https://github.com/Moku143/sai-test)';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function j(url,tries=3){let last=0;for(let i=0;i<tries;i++){try{const r=await fetch(url,{headers:{'user-agent':UA,accept:'application/json'}});last=r.status;if(r.status===200)return await r.json();if(r.status===429||r.status>=500){await sleep(2500*(i+1));continue}return {__status:r.status}}catch(e){last=-1;await sleep(1500*(i+1))}}return {__status:last}}
// [picture language, Google's language code, ISBN groups of the countries where it is published (null: any)]
const L=[['en','en',/^978[01]/],['de','de',/^9783/],['fr','fr',/^978(2)|^97910/],['es','es',/^97884/],['es-MX','es',/^978(607|968|970|950|987|958|956)/],['it','it',/^97888|^97912/],
['pt-BR','pt',/^978(85|65)/],['pt-PT','pt',/^978(972|989)/],['nl','nl',/^978(90|94)/],['ru','ru',/^9785/],['uk','uk',/^978(966|617)/],['pl','pl',/^97883/],['cs','cs',/^97880/],['sk','sk',/^97880/],
['hu','hu',/^978(963|615)/],['ro','ro',/^978(973|606)/],['hr','hr',/^978953/],['sl','sl',/^978961/],['el','el',/^978(960|618)/],['tr','tr',/^978(975|605|625)/],['da','da',/^97887/],['sv','sv',/^97891/],
['nb','no',/^97882/],['fi','fi',/^978(951|952)/],['ca','ca',/^97884/],['ar','ar',null],['he','iw',/^978965/],['ur','ur',null],['hi','hi',/^978(81|93)/],['bn','bn',/^978(81|93|984)/],['gu','gu',/^978(81|93)/],
['kn','kn',/^978(81|93)/],['ml','ml',/^978(81|93)/],['mr','mr',/^978(81|93)/],['or','or',/^978(81|93)/],['pa','pa',/^978(81|93)/],['ta','ta',/^978(81|93)/],['te','te',/^978(81|93)/],['th','th',/^978(974|616)/],
['vi','vi',/^978604/],['id','id',/^978(979|602|623)/],['ms','ms',/^978(967|983|629)/],['zh-Hans','zh-CN',/^9787/],['zh-Hant','zh-TW',/^978(957|986|626|962|988)/],['ja','ja',/^9784/],['ko','ko',/^978(89)|^97911/]];
const Q=['subject:fiction','subject:"juvenile fiction"','subject:history','subject:"biography & autobiography"','subject:religion','subject:education','subject:cooking','subject:"business & economics"'];
let gStop=0;
async function sample(g,re){const all=new Set(),hit=new Set();let calls=0;
  for(const q of Q){if(hit.size>=50||gStop>3)break;const d=await j(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&langRestrict=${g}&printType=books&maxResults=40`,2);calls++;
    if(d.__status!==undefined){if(d.__status===429||d.__status===403)gStop++;continue}
    for(const it of d.items||[]){const v=it.volumeInfo||{};if(v.language&&v.language.slice(0,2)!==g.slice(0,2)&&!(g==='iw'&&v.language==='he')&&!(g==='no'&&/^n[bno]$/.test(v.language)))continue;
      for(const id of v.industryIdentifiers||[])if(id.type==='ISBN_13'&&/^97[89]\d{10}$/.test(id.identifier)){all.add(id.identifier);if(!re||re.test(id.identifier))hit.add(id.identifier)}}
    await sleep(250)}
  const use=hit.size>=12?[...hit]:[...all];return {isbns:use.slice(0,50),grouped:hit.size>=12,calls,seen:all.size}}
async function openlib(list){let found=0,size=0,cover=0;for(let i=0;i<list.length;i+=20){const part=list.slice(i,i+20),d=await j(`https://openlibrary.org/api/books?bibkeys=${part.map(x=>'ISBN:'+x).join(',')}&format=json&jscmd=details`);
    if(d.__status!==undefined){return {err:d.__status}}
    for(const x of part){const q=d['ISBN:'+x]&&d['ISBN:'+x].details;if(q&&q.title){found++;if(q.physical_dimensions)size++;if((q.covers||[]).some(c=>c>0))cover++}}await sleep(700)}
  return {found,size,cover}}
async function openbd(list){const d=await j('https://api.openbd.jp/v1/get?isbn='+list.join(','));if(!Array.isArray(d))return {err:d.__status};return {found:d.filter(x=>x&&x.summary&&x.summary.title).length}}
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'-';
const out=[];
async function one([lang,g,re]){const s=await sample(g,re);if(s.isbns.length<8){out.push([lang,`${lang.padEnd(8)} sample ${String(s.isbns.length).padStart(2)} (too few to tell; Google gave ${s.seen} in ${s.calls} calls)`]);return}
  const o=await openlib(s.isbns),n=s.isbns.length;let line=`${lang.padEnd(8)} sample ${String(n).padStart(2)}${s.grouped?'  ':' *'} | Open Library ${o.err!==undefined?'error '+o.err:`${String(o.found).padStart(2)} = ${pct(o.found,n).padStart(4)} | with size ${pct(o.size,n).padStart(4)} | with cover ${pct(o.cover,n).padStart(4)}`}`;
  if(lang==='ja'){const b=await openbd(s.isbns);line+=` | openBD ${b.err!==undefined?'error '+b.err:b.found+' = '+pct(b.found,n)}`}
  out.push([lang,line])}
const todo=[...L];await Promise.all([0,1,2].map(async()=>{while(todo.length){await one(todo.shift())}}));
console.log('found by barcode at Open Library (sample: books Google Books lists in that language; * = not limited to the home countries\' ISBN groups)');
for(const [lang] of L){const r=out.find(x=>x[0]===lang);console.log(r?r[1]:lang+' -')}
console.log('google refusals',gStop);
