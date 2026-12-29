// the board above the first row, tall enough for the words of a picture, in several designs
const L=require('./lib.js');const K=(process.argv[2]||'velvet,tartan,burl,denim,floral,paisley,herringbone,leopard').split(',');
(async()=>{const S=await L.open({w:440,h:500,dpr:3,top:196,style:'oak',grid:'3'});await L.shelve(S,[['moon']],{still:true});await L.bare(S);await S.nap(900);
 for(const k of K){await S.E(async k=>{shelfStyle=k;shelfTint={ink:null,base:null,back:null};await ensurePattern(SHELF_STYLES[k].pat);buildTiles();rowTiles.clear();[...rowsEl.children].forEach((row,i)=>{const t=rowTile(i);row.style.backgroundImage=`url("${RWU(t)}")`})},k);await S.nap(900);
  const y=await S.E(()=>rowsEl.querySelector('.shelf-row').getBoundingClientRect().top);await S.p.screenshot({path:`out/head_${k}.png`,clip:{x:0,y:0,width:440,height:y}});console.log(k,y)}
 await S.close()})().catch(e=>{console.log('CRASH',e);process.exit(1)});
