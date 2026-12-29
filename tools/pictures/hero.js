const L=require('./lib.js'),fs=require('fs');const [,,OUT='out/hero.png',STYLE='oak']=process.argv;
(async()=>{const S=await L.open({w:440,h:1300,dpr:4,top:250,style:STYLE});
 const r=await L.shelve(S,[['leagues','strogoff','slav','servadac','island'],['alice','odyssey','andersen19','gulliver17','nights'],
  ['andersen','northpole','westward','snow','gulliver'],['grimm','aesop','alice23','swiss','grimm15'],
  ['quixote','andersen18','moonround',['shak',.1]],['moon','swiss71','arthur','nursery','grimm14'],
  ['cook','rip35','eighty2','mermaid','balloon'],['leagues2','coral','heroes','englishnp','reynard']]);console.log(JSON.stringify(r));
 await L.bare(S);await S.nap(2500);await S.p.screenshot({path:OUT});console.log(await S.E(()=>[...document.querySelectorAll('.lib-crown,.shelf-row')].map(e=>{const r=e.getBoundingClientRect();return [e.className,Math.round(r.top),Math.round(r.height)]})));await S.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
