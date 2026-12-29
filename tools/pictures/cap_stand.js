// picture 2, third make: covers standing on ledges, seen from one place. node cap_stand.js
const L=require('./lib.js'),{alone}=require('./lib2.js'),fs=require('fs');
const B=[['moon',3,-20],['arthur',3,5],['mermaid',3,27],['strogoff',-3,-20],['aesop',-3,8],['quixote',-3,27],['andersen19',-9,-20],['nights',-9,6],['twilight',-9,27],['leagues',-3,-20],['snow',3,27],['andersen18',-3,27],['grimm15',-3,27],['grimm',-3,6]];
(async()=>{const N=B.map(b=>b[0]),S=await L.open({w:900,h:1000,dpr:3,style:'oak',theme:'dark'});await L.shelve(S,[N.slice(0,7),N.slice(7)],{back:true,fh:700,sh:700});await S.nap(1200);const O={};
 for(const [n,rx,ry] of B){O[n]=await alone(S,n,{rx,ry,z:1.05,out:`out/st_${n}.png`})}
 await S.close();console.log(Object.keys(O).length)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
