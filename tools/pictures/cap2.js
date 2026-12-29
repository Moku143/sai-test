const L=require('./lib.js'),{WALNUT,alone}=require('./lib2.js');
(async()=>{const N=(process.argv[2]||'moon,leagues,andersen19,alice,grimm,andersen18,gulliver,island').split(','),ry=+(process.argv[3]||32),rx=+(process.argv[4]||-9),tag=process.argv[5]||'';const S=await L.open({w:900,h:1000,dpr:3,style:'oak',theme:'light'});await L.shelve(S,[N.slice(0,4),N.slice(4)],{back:true,fh:1050,sh:1050});await S.nap(1200);
  for(const n of N)await alone(S,n,{rx,ry,z:1.5,out:`out/al${tag}_${n}.png`});await S.close()
})().catch(e=>{console.log('CRASH',e);process.exit(1)});
