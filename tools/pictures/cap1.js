const L=require('./lib.js'),{WALNUT,alone}=require('./lib2.js');
(async()=>{const what=process.argv[2]||'shelf,books';
 if(what.includes('shelf')){const S=await L.open({w:440,h:1420,dpr:4,top:270,style:'oak',tint:WALNUT});
 const r=await L.shelve(S,[['leagues','strogoff','slav','servadac','rip35',['cavern',.0]],['alice','odyssey','andersen19','reynard','gulliver17','heroes'],
  ['andersen','northpole','westward','snow','mermaid','goloshes',['twilight',.12]],['grimm','aesop','alice23','swiss','grimm15','farnorth'],
  ['quixote','andersen18','moonround','voyages','kidnapped',['shak',.13]],['moon','swiss71','arthur','nursery','tin','two76'],
  ['cook','balloon','eighty2','clouds','behemoth','gulliver'],['leagues2','coral','englishnp','nights','captain',['eighty',.14]]]);console.log(JSON.stringify(r));
 await L.bare(S);await S.nap(3500);await S.p.screenshot({path:'out/shelf_walnut.png'});await S.close()}
 if(what.includes('books')){const N=['moon','leagues','andersen19'];const S=await L.open({w:900,h:1000,dpr:3,style:'oak',theme:'dark'});await L.shelve(S,[N],{back:true,fh:2000,sh:2000});await S.nap(1200);
  for(const n of N)console.log(n,JSON.stringify(await alone(S,n,{rx:-9,ry:32,z:1.5,out:`out/al_${n}.png`})));await S.close()}
})().catch(e=>{console.log('CRASH',e);process.exit(1)});
