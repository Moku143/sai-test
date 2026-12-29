// P2: the ground of each book's own screen (dark look), and each book from the front, the spine and the back
const L=require('./lib.js'),{alone}=require('./lib2.js');
(async()=>{const N=['moon','leagues','andersen19','grimm','arthur','gulliver'].slice(0,+(process.argv[2]||4));
 const S=await L.open({w:900,h:1000,dpr:3,style:'oak',theme:'dark'});await L.shelve(S,[N],{back:true,fh:760,sh:760});await S.nap(1200);
 for(const n of N)for(const [k,ry,rx] of [['f',30,-8],['s',74,-6],['b',152,-8]])await alone(S,n,{rx,ry,z:1.1,out:`out/c_${n}_${k}.png`});
 await S.close();
 const G=await L.open({w:440,h:956,dpr:3,style:'oak',theme:'dark'});await L.shelve(G,[N],{back:true,fh:700});await G.nap(900);
 for(const n of N){await G.E(n=>bookButtons[__ids[n]].click(),n);await G.nap(2300);await G.p.addStyleTag({content:'#modal *{visibility:hidden!important}'});await G.nap(200);await G.p.screenshot({path:`out/g_${n}.png`});await G.E(()=>{document.querySelectorAll('style').forEach(s=>{if(s.textContent.startsWith('#modal *{visibility'))s.remove()});document.querySelector('#return,#close')?.click()});await G.nap(1300)}
 await G.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
