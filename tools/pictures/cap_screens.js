// the app's own screen of each book, on the colour its cover gives. node cap_screens.js <light|dark> <bare 0|1>
const L=require('./lib.js');const TH=process.argv[2]||'light',BARE=process.argv[3]==='1';
const N=['moon','arthur','mermaid','strogoff','aesop','quixote','andersen19','nights','twilight','snow','andersen18','grimm15','grimm','leagues','island','odyssey'];
(async()=>{const S=await L.open({w:440,h:956,dpr:3,style:'oak',theme:TH});await L.shelve(S,[N.slice(0,8),N.slice(8)],{back:true,fh:700,sh:700});await S.nap(1500);
 if(BARE)await S.p.addStyleTag({content:'#modal *:not(#object):not(#object *){visibility:hidden}#object,#object *{visibility:visible}'});
 for(const n of N){await S.E(n=>bookButtons[__ids[n]].click(),n);await S.nap(2300);await S.p.screenshot({path:`out/sc_${TH[0]}_${n}.png`});await S.E(()=>document.querySelector('#return,#close')?.click());await S.nap(1200)}
 await S.close();console.log('ok')})().catch(e=>{console.log('CRASH',e);process.exit(1)});
