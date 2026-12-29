// LAB (v171): a book let go while the finger still moves falls that way and comes to lean; set down at rest it stands. The finger is drawn. __lean() → logs how each came to rest
window.__lean=async(o={})=>{const nap=ms=>new Promise(r=>setTimeout(r,ms)),fr=()=>new Promise(r=>requestAnimationFrame(r));
 const T=['가','나','다','라','마','바','사','아','자','차','카','타','파'],ids=[];const Wd=[10,9,10,14,16,14,17,8,24,9,22,18,20],Ht=[241,235,241,137,207,238,262,252,211,216,240,226,250];
 for(let i=0;i<T.length;i++){const A=await __art.book(T[i],i),b=addUserBook({uid:'z'+i,title:T[i],color:A.color,ink:A.ink,width:Wd[i],height:Ht[i],spine:A.spine,front:A.front,back:A.back,added:Date.now()-i*864e5,note:'',mm:[150,220,15],pages:200,src:'own',read:'done'});render();fitTitles();await placeNew(b);ids.push(b.id)}
 // a wide bay as in his picture: a thick book at the left end and a thin one; in the next bay a short row that stands
 const lay=()=>{const m=new Map(),P=(id,bay,x,a=0)=>m.set(id,{bay,x,y:books[id].height/2*Math.cos(a)+books[id].width/2*Math.abs(Math.sin(a))+.3,a});P(ids[8],0,books[ids[8]].width/2+.3);P(ids[7],0,70);
  let x=0;for(const k of [0,1,2,3,4]){const id=ids[k],w=books[id].width;P(id,1,x+w/2+.3);x+=w+.4}x=0;for(const k of [5,6,9,10,11,12]){const id=ids[k],w=books[id].width;P(id,2,x+w/2+.3);x+=w+.4}place=m;buildWorlds(m);placeDom();for(const w of phys.worlds.values())drawWorld(w);wakePhysics()};lay();await nap(2500);
 const dot=document.createElement('div');dot.style.cssText='position:fixed;z-index:2147483000;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#ffffff66;border:2px solid #fff;pointer-events:none;opacity:0;left:0;top:0';document.body.append(dot);
 const ev=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0,buttons:1}));
 // carried to a place; "go" = the finger is lifted while it still moves (that many pt a second), else it rests first
 const carry=async(name,id,to,{ms=900,go=0,rest=650}={})=>{const el=bookButtons[id],r=el.getBoundingClientRect();let x=r.left+r.width/2,y=r.top+r.height*.55;const [tx,ty]=to(x,y),x0=x,y0=y;const put=()=>{dot.style.transform=`translate(${x}px,${y}px)`};dot.style.opacity=1;put();ev(el,'pointerdown',x,y);await nap(300);
   const mid=go?tx-Math.sign(go)*Math.abs(go)*.28:tx;let t0=performance.now();while(true){await fr();const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;x=x0+(mid-x0)*e;y=y0+(ty-y0)*e-22*Math.sin(Math.PI*k);put();ev(window,'pointermove',x,y);if(k>=1)break}
   if(go){t0=performance.now();const xs=x;while(true){await fr();const t=(performance.now()-t0)/1000;x=xs+go*t;put();ev(window,'pointermove',x,y);if(t>=.28)break}}else await nap(rest);
   const d=shelfDrag,hx=d?d.x-d.offX:x,ang=d?d.ang:0;ev(window,'pointerup',x,y);dot.style.opacity=0;await nap(2200);const q=place.get(id),[w,b]=bodyOf(id),p=b?bodyPose(b):q,br=bayEl(w?w.bi:q.bay).getBoundingClientRect(),S=lib.s*ZM.z,c=br.left+p.x*S;
   console.log(`LEAN ${name}: let go at ${hx.toFixed(0)} (leaning ${ang.toFixed(2)} in the hand), rests at ${c.toFixed(0)}, angle ${(p.a*57.3).toFixed(0)}°, bay ${w?w.bi:q.bay}`)};
 const bay=i=>bayEl(i).getBoundingClientRect(),thin=ids[7];
 await carry('set down at rest',thin,(x,y)=>[bay(0).left+bay(0).width*.5,y]);
 await carry('let go moving right',thin,(x,y)=>[bay(0).left+bay(0).width*.55,y],{go:260});await nap(700);
 await carry('picked up again, let go moving left',thin,(x,y)=>[bay(0).left+bay(0).width*.5,y],{go:-260});await nap(700);
 await carry('to the row in the next bay, moving left onto it',thin,(x,y)=>[bay(1).left+bay(1).width*.62,y+2],{go:-240});await nap(700);
 await carry('a book of the row, set down at rest beside the thick one',ids[2],(x,y)=>[bay(0).left+bay(0).width*.34,y]);dot.remove()};
