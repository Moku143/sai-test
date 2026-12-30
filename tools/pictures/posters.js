// the pictures of the store page, 1320 × 2868: node posters.js <lang> <which> [out dir]
const {chromium}=require('playwright'),fs=require('fs');const [,,LG='ko',WHICH='1',DIR='out/p']=process.argv;fs.mkdirSync(`${DIR}/${LG}`,{recursive:true});
const D='/home/claude/v90/store2/out/',PORT=20000+process.pid%20000,u=f=>`http://localhost:${PORT}/`+f;
const T=JSON.parse(fs.readFileSync(__dirname+'/text.json','utf8'))[LG];
// each script in its own letters; no squeezing where letters join
const FAM=({ja:"'Noto Sans CJK JP'",'zh-Hans':"'Noto Sans CJK SC'",'zh-Hant':"'Noto Sans CJK TC'",ko:'Pretendard',ar:"Inter,'Noto Sans Arabic'",ur:"Inter,'Noto Sans Arabic'",he:"Inter,'Noto Sans Hebrew Thin','Noto Sans Hebrew'",hi:"Inter,'Noto Sans Devanagari'",mr:"Inter,'Noto Sans Devanagari'",bn:"Inter,'Noto Sans Bengali'",gu:"Inter,'Noto Sans Gujarati'",pa:"Inter,'Noto Sans Gurmukhi'",kn:"Inter,'Noto Sans Kannada'",ml:"Inter,'Noto Sans Malayalam'",or:"Inter,'Noto Sans Oriya'",ta:"Inter,'Noto Sans Tamil'",te:"Inter,'Noto Sans Telugu'",th:"Inter,'Noto Sans Thai'"}[LG]||'Inter')+',Pretendard,sans-serif';
const JOIN=/^(ar|ur|he|hi|mr|bn|gu|pa|kn|ml|or|ta|te|th)$/.test(LG),CJ=/^(ja|zh)/.test(LG),RTL=/^(ar|ur|he)$/.test(LG);
const MORE=(JOIN?'h1,h2,p,.lb,.cap{letter-spacing:0!important}h1{line-height:1.3!important}h2{line-height:1.45!important}':CJ?'h1{letter-spacing:-.01em!important}h2,p{letter-spacing:0!important}':LG==='ko'?'':'h1{letter-spacing:-.03em}body{word-break:normal!important}')+(RTL?'h1,h2,.paid,.t p{direction:rtl;text-align:right}.t p{line-height:1.15!important;bottom:18px!important}':'');
// the words are made to fit: the heading as large as two lines allow (three smaller ones if it must be), the line under it in one, or two smaller ones
const FIT=(LIM)=>{const H=document.querySelector('h1'),S=document.querySelector('h2');if(!H||!S)return;const lh=e=>parseFloat(getComputedStyle(e).lineHeight),n=e=>Math.round(e.getBoundingClientRect().height/lh(e)),wide=e=>e.scrollWidth>e.clientWidth+1;
  const rot=getComputedStyle(H).fontSize;let f=parseFloat(rot),best=null;const parts=(H.textContent.match(/\n/g)||[]).length+1;for(let k=f;k>=104;k-=4){H.style.fontSize=k+'px';if(!wide(H)&&n(H)<=Math.max(2,parts)){best=k;break}}
  if(!best)for(let k=118;k>=72;k-=4){H.style.fontSize=k+'px';if(!wide(H)&&n(H)<=3){best=k;break}}
  let g=null;for(let k=54;k>=44;k-=2){S.style.fontSize=k+'px';if(!wide(S)&&n(S)<=1){g=k;break}}if(!g)for(let k=50;k>=36;k-=2){S.style.fontSize=k+'px';if(!wide(S)&&n(S)<=2){g=k;break}}
  const put=()=>{const h=H.getBoundingClientRect().height,s=S.getBoundingClientRect().height,gap=14;let t=178;if(t+h+gap+s>LIM)t=Math.max(112,LIM-h-gap-s);H.style.top=t+'px';S.style.top=t+h+gap+'px';return t+h+gap+s};
  let end=put(),z=0;while(end>LIM&&z++<14){best-=4;H.style.fontSize=best+'px';end=put()}
  {const Q=document.querySelector('.paid');if(Q)Q.style.top=end+10+'px'}
  for(const e of document.querySelectorAll('.lb,.t p,.cap,.fit')){let k=parseFloat(getComputedStyle(e).fontSize),i=0;const max=e.dataset.max?+e.dataset.max:0;while(i++<24&&(e.scrollWidth>e.clientWidth+1||(max&&e.getBoundingClientRect().width>max)||e.getBoundingClientRect().height>lh(e)*(e.matches('.t p')?1.3:2.1))){k*=.95;e.style.fontSize=k+'px'}}
  return {h1:best,h2:g,end:Math.round(end)}};
const CSS=`*{box-sizing:border-box;margin:0;padding:0}html,body{width:1320px;height:2868px;overflow:hidden;background:#111}
@font-face{font-family:Maru;src:url(${u('font/MaruBuri-Bold.woff2')});font-weight:700}
body{font-family:${FAM};color:#f7eddb;position:relative;word-break:keep-all;-webkit-font-smoothing:antialiased}
.abs{position:absolute}img{display:block}
h1{position:absolute;left:84px;right:84px;top:178px;font-weight:800;font-size:152px;line-height:1.16;letter-spacing:-.035em;text-wrap:balance}
h2{position:absolute;left:90px;right:84px;font-weight:600;font-size:54px;line-height:1.4;letter-spacing:-.02em;text-wrap:balance}
.br{white-space:pre-line}
.paid{position:absolute;left:92px;right:92px;font-weight:600;font-size:36px;line-height:1.35;opacity:.82}`;
const P={};
P[1]=()=>`<style>.w{left:0;top:0;width:1320px}.sh{inset:0;background:linear-gradient(180deg,rgba(18,9,4,.42) 0,rgba(18,9,4,.30) 640px,rgba(10,5,2,.05) 900px,rgba(10,5,2,0) 1500px,rgba(10,5,2,.45) 2868px),radial-gradient(1500px 1100px at 24% 4%,rgba(255,214,150,.20),rgba(255,214,150,0) 70%)}
 .bk{right:-34px;top:1690px;width:800px;transform:rotate(7deg);filter:drop-shadow(-70px 90px 60px rgba(0,0,0,.55)) drop-shadow(-16px 22px 16px rgba(0,0,0,.5)) brightness(1.06)}
 h1{text-shadow:0 5px 16px rgba(0,0,0,.45)}h2{text-shadow:0 3px 10px rgba(0,0,0,.5)}</style>
 <img class="abs w" src="${u('shelf1.png')}"><div class="abs sh"></div><img class="abs bk" src="${u('al_leagues.png')}"><h1 class="br">${T.h[0]}</h1><h2 class="br" style="top:560px">${T.s[0]}</h2>`;
exports.P=P;exports.CSS=CSS;exports.T=T;exports.u=u;
if(require.main===module)(async()=>{require('./posters2.js')(P,T,u,LG);require('./posters3.js')(P,T,u,LG);try{require('./posters4.js')(P,T,u,LG)}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}try{require('./posters5.js')(P,T,u,LG)}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}const http=require('http');const srv=http.createServer((q,r)=>{const f=decodeURIComponent(q.url.slice(1)),p=f.startsWith('font/')?'/home/claude/v90/store2/font/'+f.slice(5):f.startsWith('cut/')?'/home/claude/pd/bal/cut/'+f.slice(4):f.startsWith('paper/')?'/home/claude/pd/'+f:f.startsWith('art/')?'/home/claude/pd/'+f:D+f;fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'access-control-allow-origin':'*','content-type':/png$/.test(p)?'image/png':/jpg$/.test(p)?'image/jpeg':/svg$/.test(p)?'image/svg+xml':'application/octet-stream'});r.end(d||'')})}).listen(PORT);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1320,height:2868},deviceScaleFactor:1});p.on('requestfailed',r=>console.log('missing',r.url()));
 for(const k of WHICH.split(',')){await p.setContent(`<meta charset="utf-8"><style>${CSS}</style>${P[k]()}<style>${MORE}</style>`,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.evaluate(([l,r])=>{document.documentElement.lang=l},[LG]);const F=await p.evaluate(`(${FIT})(${{3:640,7:616,8:616,'8b':616,9:646}[k]||664})`);await p.waitForTimeout(250);await p.screenshot({path:`${DIR}/${LG}/${k}.jpg`,type:'jpeg',quality:93});console.log(LG,k,JSON.stringify(F))}
 await b.close();srv.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
