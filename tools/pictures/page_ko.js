// the Korean page of the store in one picture: node store/page_ko.js out.jpg
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const out=process.argv[2]||'out/page_ko.jpg';
const T=fs.readFileSync('/home/claude/next163/store/texts/ko.txt','utf8'),g=k=>(T.match(new RegExp('^'+k+': (.*)$','m'))||[])[1],desc=T.split('\ndesc:\n')[1].trim();
const pic=n=>'data:image/jpeg;base64,'+fs.readFileSync(`store2/out/p/ko/${n}.jpg`).toString('base64');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const blocks=desc.split(/\n\n/).map(b=>{const l=b.split('\n'),h=/^\[(.*)\]$/.exec(l[0]);return h?`<section><h3>[${esc(h[1])}]</h3>${l.slice(1).map(x=>`<p>${esc(x)}</p>`).join('')}</section>`:`<section>${l.map(x=>`<p>${esc(x)}</p>`).join('')}</section>`}).join('');
(async()=>{const b=await chromium.launch(),q=await b.newPage({viewport:{width:1800,height:1000},deviceScaleFactor:1.5});
 const p=await b.newPage();await p.addInitScript(()=>{try{localStorage.setItem('sai-lang','ko');localStorage.setItem('sai-consent',JSON.stringify({v:3,lang:'ko',at:new Date().toISOString()}))}catch(e){}});await p.goto('http://localhost:8790/plain/v163.html');await p.waitForFunction(()=>window.RWREADY,null,{timeout:60000});await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#setBtn').click());await p.waitForTimeout(900);const d=await p.evaluate(()=>{const e=document.querySelector('.ic svg path');return {d:e&&e.getAttribute('d'),i:RWSTART.icons&&RWSTART.icons[0]}});await p.close();
 await q.setContent(`<style>*{box-sizing:border-box;margin:0}body{background:#fff;color:#1c1c1e;font:500 25px/1.55 Pretendard,sans-serif;padding:56px 48px 64px;word-break:keep-all}
 header{display:flex;gap:30px;align-items:center;margin-bottom:44px}header svg{width:150px;height:150px;border-radius:34px;flex:none}h1{font-size:42px;line-height:1.25;font-weight:700}header p{font-size:27px;color:#6b6b70}small{font-size:22px;color:#6b6b70}
 main{display:grid;grid-template-columns:repeat(5,1fr);gap:20px}img{width:100%;border-radius:34px;display:block;border:1px solid #e4e4e8}
 article{columns:2;column-gap:64px;margin-top:52px}section{break-inside:avoid;margin-bottom:26px}h3{font-size:25px;font-weight:700}</style>
 <header><svg viewBox="0 0 1024 1024" style="background:linear-gradient(${d.i[2]},${d.i[3]})"><path fill="#fff" fill-rule="evenodd" d="${d.d}"/></svg><div><h1>${esc(g('name'))}</h1><p>${esc(g('sub'))}</p><small>무료, 앱 내 구입</small></div></header>
 <main>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<img src="${pic(n)}">`).join('')}</main><article>${blocks}</article>`);
 await q.waitForTimeout(900);await q.screenshot({path:out,fullPage:true,type:'jpeg',quality:90});console.log(out,fs.statSync(out).size);await b.close()})().catch(e=>{console.log('CRASH',String(e.stack||e).slice(0,400));process.exit(1)});
