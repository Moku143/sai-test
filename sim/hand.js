// LAB (v174): books let go by a hand — alone they do not stand well; a book only touched stays as it lay; a new book rests on the post; a touch means the
// nearest book; the calendar turns by a stroke; 기록 and 꾸미기 are not wider than the screen. The finger is drawn. __hand() → logs "HAND …"
window.__hand=async()=>{const nap=ms=>new Promise(r=>setTimeout(r,ms));RWHAND.off=true;
 const T='가나다라마바사아자차',Wd=[8,14,24,22,20,18,26,9,10,30],Ht=[252,238,211,230,226,240,220,216,241,220],ids=[];
 for(let i=0;i<T.length;i++){const A=await __art.book(T[i],i),b=addUserBook({uid:'z'+i,title:T[i],color:A.color,ink:A.ink,width:Wd[i],height:Ht[i],spine:A.spine,front:A.front,back:A.back,added:Date.now()-i*864e5,note:'',mm:[150,220,15],pages:200,src:'own',read:'done'});render();fitTitles();await placeNew(b);ids.push(b.id)}
 const [thin,mid,thick,r1,r2,r3,r4,lean,thin3,fat]=ids;
 const lay=()=>{const m=new Map(),P=(id,bay,x,a=0)=>{const i=ids.indexOf(id);m.set(id,{bay,x,y:Ht[i]/2*Math.abs(Math.cos(a))+Wd[i]/2*Math.abs(Math.sin(a))+.3,a})};let x=1;for(const k of [0,1,2,8]){P(ids[k],1,x+Wd[k]/2);x+=Wd[k]+.8}
   x=40;P(r1,2,x+11);x+=22.4;P(r2,2,x+10);x+=20.4;const g=x;x+=Wd[0]+1.6;P(r3,2,x+9);x+=18.4;P(r4,2,x+13);P(lean,3,70,.55);place=m;buildWorlds(m);placeDom();for(const w of phys.worlds.values())drawWorld(w);wakePhysics();return g+Wd[0]/2+.8};
 const gapX=lay();await nap(1800);RWHAND.off=false;RWHAND.rnd=()=>.5;
 const dot=document.createElement('div');dot.style.cssText='position:fixed;z-index:2147483000;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#ffffff66;border:2px solid #fff;pointer-events:none;opacity:0;left:0;top:0';document.body.append(dot);
 const ev=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0,buttons:1}));
 const show=(x,y)=>{dot.style.transform=`translate(${x}px,${y}px)`;dot.style.opacity=1};
 const pose=id=>{const [w,b]=bodyOf(id),q=b&&b.getPosition();return b?`bay ${w.bi}, ${Math.round(q.x*PX)} at ${(b.getAngle()*57.3).toFixed(0)}°`:'in the hand'};
 const mid_=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.55]};
 const bayPt=(bi,fx)=>{const r=bayEl(bi).getBoundingClientRect();return [r.left+r.width*fx,r.top+r.height*.6]};
 const carry=async(name,id,to,still)=>{const el=bookButtons[id],[x0,y0]=mid_(el),was=pose(id);show(x0,y0);ev(el,'pointerdown',x0,y0);await nap(260);const n=Math.max(8,Math.round(Math.hypot(to[0]-x0,to[1]-y0)/7));
   for(let i=1;i<=n;i++){const x=x0+(to[0]-x0)*i/n,y=y0+(to[1]-y0)*i/n;show(x,y);ev(window,'pointermove',x,y);await nap(16)}await nap(still);ev(window,'pointerup',to[0],to[1]);dot.style.opacity=0;await nap(2600);
   console.log(`HAND ${name}: was ${was} → ${pose(id)}  ${JSON.stringify(RWHAND.last)}`)};
 await carry('8 thick, to an empty stretch, the hand has just stopped',thin,bayPt(0,.55),90);
 await carry('14 thick, to an empty stretch, held still for 1.1 s',mid,bayPt(0,.8),1100);
 await carry('24 thick, the hand has just stopped',thick,bayPt(1,.7),90);
 await carry('10 thick, into the gap of its width between two books',thin3,[bayEl(2).getBoundingClientRect().left+gapX*lib.s,bayPt(2,.5)[1]],90);
 {const el=bookButtons[lean],[x,y]=mid_(el),was=pose(lean);show(x,y);ev(el,'pointerdown',x,y);await nap(800);ev(window,'pointerup',x,y);dot.style.opacity=0;await nap(1600);console.log(`HAND a leaning book only touched for 0.8 s: was ${was} → ${pose(lean)}  ${JSON.stringify(RWHAND.last)}  ${current?'OPENED':'not opened'}`)}
 {const el=bookButtons[thin],r=el.getBoundingClientRect(),th=-bodyOf(thin)[1].getAngle(),x=r.left+r.width/2+10*Math.cos(th),y=r.top+r.height/2+10*Math.sin(th),under=document.elementFromPoint(x,y);show(x,y);ev(under,'pointerdown',x,y);const got=shelfDrag&&books[shelfDrag.id].title;await nap(90);ev(window,'pointerup',x,y);dot.style.opacity=0;await nap(500);
  console.log(`HAND a touch 10 points off the line of the fallen thin book (${r.width.toFixed(0)}×${r.height.toFixed(0)} on screen; under the finger: ${under.className||under.id}): takes "${got}"`)}
 {await nap(600);const A=await __art.book('새',11),b=addUserBook({uid:'znew',title:'새',color:A.color,ink:A.ink,width:9,height:230,spine:A.spine,front:A.front,back:A.back,added:Date.now(),note:'',mm:[150,220,15],pages:200,src:'own'});render();fitTitles();const bi=await placeNew(b);placeDom();wakePhysics();await nap(2600);
  const [w,body]=bodyOf(b.id),[lo,hi]=spanOf(body);console.log(`HAND a thin book added: ${pose(b.id)}, ${Math.min(lo,baseW()-1-hi).toFixed(1)} from the post  ${JSON.stringify(RWHAND.last)}`)}
 dot.remove();
 // the calendar
 document.getElementById('navCal').click();await nap(1300);const cal=document.getElementById('calPanel'),head=()=>cal.querySelector('.cal-head h2').textContent.trim();
 const stroke=async(dx)=>{const g=cal.querySelector('.cal-grid'),r=g.getBoundingClientRect(),x0=r.left+r.width/2,y0=r.top+r.height/2,el=document.elementFromPoint(x0,y0);document.body.append(dot);show(x0,y0);ev(el,'pointerdown',x0,y0);for(let i=1;i<=10;i++){show(x0+dx*i/10,y0);ev(el,'pointermove',x0+dx*i/10,y0+1);await nap(18)}ev(el,'pointerup',x0+dx,y0+1);dot.style.opacity=0;await nap(900)};
 const h0=head();await stroke(-150);const h1=head();await stroke(150);await stroke(150);const h2=head();await stroke(-40);const h3=head();console.log(`HAND calendar: ${h0} → a stroke to the left → ${h1} → two to the right → ${h2} → a short one → ${h3}; grid at "${cal.querySelector('.cal-grid').style.transform}"`);
 // nothing wider than the screen
 document.getElementById('navNotes').click();await nap(1100);const de=document.documentElement;console.log(`HAND 기록: page ${de.scrollWidth-de.clientWidth} wider than the screen, overflow-x ${getComputedStyle(de).overflowX}/${getComputedStyle(document.body).overflowX}`);
 document.getElementById('navStyle').click();await nap(1800);const P=document.getElementById('styleSheet');P.scrollLeft=30;await nap(150);const ta=id=>getComputedStyle(document.getElementById(id)).touchAction;
 console.log(`HAND 꾸미기: sheet overflow ${getComputedStyle(P).overflowX}/${getComputedStyle(P).overflowY}, after being pushed 30 to the side it stands at ${P.scrollLeft}; touch-action of the 3D bookcase ${ta('caseStage')}, strips ${ta('styleList')} / ${ta('savedList')}, calendar ${ta('calPanel')}`)};
