// LAB (v173): a tap on a book opens it whether it is short or a little longer; a longer hold does not; a leaning book opens upright and goes home to its lean;
// and nothing on the shelf or on a book's page can be marked as text. The finger is drawn. __tap() → logs
window.__tap=async()=>{const nap=ms=>new Promise(r=>setTimeout(r,ms));
 const T=['가','나','다','라','마','바','사','아','자','차','카','타','파'],ids=[];const Wd=[10,9,10,14,16,14,17,8,24,9,22,18,20],Ht=[241,235,241,137,207,238,262,252,211,216,240,226,250];
 for(let i=0;i<T.length;i++){const A=await __art.book(T[i],i),b=addUserBook({uid:'z'+i,title:T[i],color:A.color,ink:A.ink,width:Wd[i],height:Ht[i],spine:A.spine,front:A.front,back:A.back,added:Date.now()-i*864e5,note:'',mm:[150,220,15],pages:200,src:'own',read:'done'});render();fitTitles();await placeNew(b);ids.push(b.id)}
 const thin=ids[7],thick=ids[8];
 {const m=new Map(),P=(id,bay,x,a=0)=>m.set(id,{bay,x,y:books[id].height/2*Math.cos(a)+books[id].width/2*Math.abs(Math.sin(a))+.3,a});P(thick,0,books[thick].width/2+.3);P(thin,0,70,.55);
  let x=0;for(const k of [0,1,2,3,4]){const id=ids[k],w=books[id].width;P(id,1,x+w/2+.3);x+=w+.4}x=0;for(const k of [5,6,9,10,11,12]){const id=ids[k],w=books[id].width;P(id,2,x+w/2+.3);x+=w+.4}place=m;buildWorlds(m);placeDom();for(const w of phys.worlds.values())drawWorld(w);wakePhysics()}await nap(2600);
 const dot=document.createElement('div');dot.style.cssText='position:fixed;z-index:2147483000;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#ffffff66;border:2px solid #fff;pointer-events:none;opacity:0;left:0;top:0';document.body.append(dot);
 const ev=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0,buttons:1}));
 const pose=id=>{const [w,b]=bodyOf(id),q=b&&b.getPosition();return b?`${Math.round(q.x*PX)} at ${(b.getAngle()*57.3).toFixed(0)}°`:'in the hand'};
 const sel=()=>{let open=0,n=0;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let nd;nd=w.nextNode();){if(!nd.nodeValue.trim())continue;const e=nd.parentElement;if(!e||e.closest('script,style,noscript,input,textarea,[contenteditable]'))continue;n++;const c=getComputedStyle(e);if((c.webkitUserSelect||c.userSelect)!=='none')open++}
   let t=-1;try{const s=getSelection();s.removeAllRanges();s.selectAllChildren(document.body);t=String(s).trim().length;s.removeAllRanges()}catch(e){}return `words ${n}, of them can be marked ${open}, marking everything gives ${t} letters, callout ${getComputedStyle(document.body).webkitTouchCallout}`};
 // a finger rests on a book for so long and leaves without moving
 const tap=async(name,id,ms,stay=1700)=>{const el=bookButtons[id],r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.55,was=pose(id);dot.style.transform=`translate(${x}px,${y}px)`;dot.style.opacity=1;ev(el,'pointerdown',x,y);await nap(ms);const held=shelfDrag&&shelfDrag.active;ev(window,'pointerup',x,y);if(!held)el.click();dot.style.opacity=0;await nap(stay);
   const o=!!current&&current.id===id;console.log(`TAP ${name} (${ms} ms${held?', measured '+RWTAP.last.ms+' ms':''}): ${held?'had been picked up, ':''}${o?'OPENED':'not opened'}${o?', 3D book '+object.style.transform.replace(/translate\([^)]*\) /,''):''}; before ${was}`);
   if(o){if(name.includes('mark'))console.log('SEL a book\'s page: '+sel());closeBook();await nap(1700)}console.log(`TAP …then on the shelf: ${pose(id)}`)};
 {const b0=beginShelfMove;let n=0;beginShelfMove=function(){const t=performance.now(),r=b0.apply(this,arguments);console.log('TAP   (picking up no. '+(++n)+' kept the page busy for '+(performance.now()-t).toFixed(0)+' ms)');return r}}
 console.log('SEL the shelf: '+sel());
 await tap('upright thick book, short',thick,80);await tap('upright thick book, longer',thick,300);await tap('upright thick book, longer still — mark',thick,390);
 await tap('leaning thin book, short',thin,80);await tap('leaning thin book, longer',thin,300);
 await tap('a book of a row, longer',ids[2],320);await tap('a book of a row, held',ids[2],750,1500);dot.remove()};
