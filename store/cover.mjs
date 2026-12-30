// How many books of each language are found by barcode. Looks only: sample ISBNs come from Wikipedia citations (by language), each is asked at
// Open Library the way the app asks (openBD too for Japan). Prints counts only. Uses no Apple key and nothing of the app's users.
const UA='Chaekilgi-coverage-check/1 (+https://github.com/Moku143/sai-test)';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function j(url,tries=3){let last=0;for(let i=0;i<tries;i++){try{const r=await fetch(url,{headers:{'user-agent':UA,accept:'application/json'}});last=r.status;if(r.status===200)return await r.json();if(r.status===429||r.status>=500){await sleep(2500*(i+1));continue}return {__status:r.status}}catch(e){last=-1;await sleep(1500*(i+1))}}return {__status:last}}
// [picture language, its Wikipedia, ISBN groups of the countries where it is published]
const L=[['en','en',['978-0','978-1']],['de','de',['978-3']],['fr','fr',['978-2']],['es','es',['978-84']],['es-MX','es',['978-607','978-968','978-970','978-950','978-987']],['it','it',['978-88']],
['pt-BR','pt',['978-85','978-65']],['pt-PT','pt',['978-972','978-989']],['nl','nl',['978-90','978-94']],['ru','ru',['978-5']],['uk','uk',['978-966','978-617']],['pl','pl',['978-83']],['cs','cs',['978-80']],['sk','sk',['978-80']],
['hu','hu',['978-963','978-615']],['ro','ro',['978-973','978-606']],['hr','hr',['978-953']],['sl','sl',['978-961']],['el','el',['978-960','978-618']],['tr','tr',['978-975','978-605','978-625']],['da','da',['978-87']],['sv','sv',['978-91']],
['nb','no',['978-82']],['fi','fi',['978-951','978-952']],['ca','ca',['978-84']],['ar','ar',['978-977','978-9953','978-9957','978-9960','978-603','978-9948','978-614','978-9933']],['he','he',['978-965']],['ur','ur',['978-969','978-81','978-93']],
['hi','hi',['978-81','978-93']],['bn','bn',['978-984','978-81','978-93']],['gu','gu',['978-81','978-93']],['kn','kn',['978-81','978-93']],['ml','ml',['978-81','978-93']],['mr','mr',['978-81','978-93']],['or','or',['978-81','978-93']],
['pa','pa',['978-81','978-93']],['ta','ta',['978-81','978-93']],['te','te',['978-81','978-93']],['th','th',['978-974','978-616']],['vi','vi',['978-604']],['id','id',['978-979','978-602','978-623']],['ms','ms',['978-967','978-983','978-629']],
['zh-Hans','zh',['978-7']],['zh-Hant','zh',['978-957','978-986','978-626','978-962','978-988']],['ja','ja',['978-4']],['ko','ko',['978-89','979-11']]];
const ean=d=>{let t=0;for(let i=0;i<12;i++)t+=(+d[i])*(i%2?3:1);return (10-t%10)%10===+d[12]};
// the sample: ISBNs of those groups that the articles of that Wikipedia cite (books known there, so if anything easier to find than a book off the shelf)
async function sample(w,groups){const got=new Set();let calls=0,pages=0;const pre=groups.map(g=>g.replace(/-/g,''));
  for(const g of groups){for(const off of [0,20,40]){if(got.size>=50)break;
    const d=await j(`https://${w}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrsearch=${encodeURIComponent('insource:"'+g+'"')}&gsrnamespace=0&gsrlimit=20&gsroffset=${off}&prop=revisions&rvprop=content&rvslots=main`,2);calls++;
    const P=(d.query&&d.query.pages)||[];if(!P.length)break;pages+=P.length;
    for(const p of P){const t=p.revisions&&p.revisions[0]&&p.revisions[0].slots&&p.revisions[0].slots.main&&p.revisions[0].slots.main.content||'';let per=0;
      for(const m of t.matchAll(/97[89][-\s]?\d{1,5}[-\s]?\d{1,7}[-\s]?\d{1,7}[-\s]?\d/g)){const n=m[0].replace(/\D/g,'');if(n.length===13&&ean(n)&&pre.some(x=>n.startsWith(x))&&!got.has(n)&&per<4){got.add(n);per++}}}   // at most four from one article
    await sleep(400)}}
  return {isbns:[...got].slice(0,50),calls,pages}}
async function openlib(list){let found=0,size=0,cover=0;for(let i=0;i<list.length;i+=20){const part=list.slice(i,i+20),d=await j(`https://openlibrary.org/api/books?bibkeys=${part.map(x=>'ISBN:'+x).join(',')}&format=json&jscmd=details`);
    if(d.__status!==undefined){return {err:d.__status}}
    for(const x of part){const q=d['ISBN:'+x]&&d['ISBN:'+x].details;if(q&&q.title){found++;if(q.physical_dimensions)size++;if((q.covers||[]).some(c=>c>0))cover++}}await sleep(700)}
  return {found,size,cover}}
async function openbd(list){const d=await j('https://api.openbd.jp/v1/get?isbn='+list.join(','));if(!Array.isArray(d))return {err:d.__status};return {found:d.filter(x=>x&&x.summary&&x.summary.title).length}}
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'-';
const out=[];
async function one([lang,w,groups]){const s=await sample(w,groups);if(s.isbns.length<8){out.push([lang,`${lang.padEnd(8)} sample ${String(s.isbns.length).padStart(2)} (too few to tell; ${s.pages} articles in ${s.calls} calls)`]);return}
  const o=await openlib(s.isbns),n=s.isbns.length;let line=`${lang.padEnd(8)} sample ${String(n).padStart(2)} | Open Library ${o.err!==undefined?'error '+o.err:`${String(o.found).padStart(2)} = ${pct(o.found,n).padStart(4)} | with size ${pct(o.size,n).padStart(4)} | with cover ${pct(o.cover,n).padStart(4)}`}`;
  if(lang==='ja'){const b=await openbd(s.isbns);line+=` | openBD ${b.err!==undefined?'error '+b.err:b.found+' = '+pct(b.found,n)}`}
  out.push([lang,line])}
const todo=[...L];await Promise.all([0,1,2].map(async()=>{while(todo.length){await one(todo.shift())}}));
console.log('found by barcode at Open Library (sample: ISBNs of the home countries that the articles of that language\'s Wikipedia cite)');
for(const [lang] of L){const r=out.find(x=>x[0]===lang);console.log(r?r[1]:lang+' -')}

