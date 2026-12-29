const L=require('./lib.js'),{WALNUT}=require('./lib2.js');
(async()=>{const S=await L.open({w:440,h:1420,dpr:4.5,top:236,style:'oak',tint:WALNUT});
 const r=await L.shelve(S,[['island','strogoff','slav','servadac','cavern',['rip35',.1]],['alice','odyssey','andersen19','nights','gulliver17','heroes'],
  ['andersen','northpole','westward','snow','mermaid',['twilight',.16]],['grimm','aesop','alice23',72,'grimm15',['farnorth',-.12]],
  ['quixote','andersen18','moonround','voyages','kidnapped',['shak',.13]],['arthur','nursery','swiss71','tin','two76',['goloshes',.1]],
  ['cook','balloon','eighty2','clouds','behemoth','gulliver'],['leagues2','coral','englishnp','reynard','captain',['eighty',.14]]],{still:true});console.log(JSON.stringify(r));
 await L.bare(S);await S.nap(3500);await S.p.screenshot({path:'out/shelf1.png'});console.log(await S.E(()=>[...document.querySelectorAll('.lib-crown,.shelf-row')].map(e=>{const r=e.getBoundingClientRect();return [e.className,r.top,r.height]})));await S.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
