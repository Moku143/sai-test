// picture 2, second make: many books, each turned its own way. node cap_flow.js
const L=require('./lib.js'),{alone}=require('./lib2.js');
const B=[['moon',-9,27],['arthur',-7,-27],['mermaid',-8,30],['aesop',-8,-26],['andersen18',-7,28],['quixote',-7,28],['andersen19',-8,-24],['nights',-7,28],['twilight',-8,-28],['grimm15',-7,28],['strogoff',-7,27],['leagues',-6,28],['island',-7,62,'s'],['northpole',-7,60,'s'],['grimm',-7,-30],['arthur',-8,150,'b']];
(async()=>{const N=[...new Set(B.map(b=>b[0]))],S=await L.open({w:900,h:1000,dpr:3,style:'oak',theme:'dark'});for(let i=0;i<N.length;i+=5)0;await L.shelve(S,[N.slice(0,8),N.slice(8)],{back:true,fh:800,sh:800});await S.nap(1200);
 for(const [n,rx,ry,k='q'] of B){await alone(S,n,{rx,ry,z:1.1,out:`out/w_${n}_${k}.png`});console.log(n,k)}
 await S.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
