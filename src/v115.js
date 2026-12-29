
// ===== v166 — the words come in a set time; one page at a time; lines only for who wants them =====
// 사용자(12월 29일 16:03): "일기장은 한장씩 못 넘기나?" / "펼쳐질때 글시가 기니까 업로드가 너무 오래걸려 시간을 지정하고 그 시간에 맞춰서 일기장 글씨 업로드 속도를 맞춰줘" /
// (16:20, 시안 두 장을 보고 정하기로 한 것) "줄 없애버리고 글씨만 넣는걸로 할까?"
(()=>{
const $i=i=>document.getElementById(i),calm=()=>reducedMotionOK();

// ---------- the words of what lies open are all there after this long, however many they are ----------
// They used to come letter by letter at a steady pace: a full page took eight seconds, two of them sixteen. Now the time is given and the pace follows from it. (A few
// words come at the pace of a hand and are done sooner.) The words stand where they belong from the start; what comes is only that they are seen, line by line up to a
// point, so nothing is laid out again on the way and a word never jumps to the next line while it is being written.
const TIME=2.2,AGAIN=.45,PACE=15;let W=null,raf=0;
function wipe(p,to){const c=p.car;if(to==null){p.el.style.clipPath='';p.el.style.visibility='';return}
  const L=p.lines,i=Math.min(L.length-1,to.i),q=L[i],x=to.x,far=4000;p.el.style.visibility='visible';
  p.el.style.clipPath=q.rtl?`polygon(${far}px ${-far}px,${-far}px ${-far}px,${-far}px ${q.t}px,${x}px ${q.t}px,${x}px ${q.b}px,${far}px ${q.b}px)`:`polygon(${-far}px ${-far}px,${far}px ${-far}px,${far}px ${q.t}px,${x}px ${q.t}px,${x}px ${q.b}px,${-far}px ${q.b}px)`}
function linesOf(el,k){const R=document.createRange();R.selectNodeContents(el);const o=el.getBoundingClientRect(),out=[],rtl=getComputedStyle(el).direction==='rtl';
  for(const r of R.getClientRects()){if(!r.height)continue;const t=(r.top-o.top)/k,b=(r.bottom-o.top)/k,l=(r.left-o.left)/k,e=(r.right-o.left)/k,p=out[out.length-1];if(p&&Math.abs((t+b)/2-p.m)<(b-t)*.5){p.l=Math.min(p.l,l);p.r=Math.max(p.r,e)}else out.push({m:(t+b)/2,t,b,l,r:e,rtl})}
  // from half way to the line above to half way to the one below: nothing of a letter is cut off
  out.forEach((q,i)=>{const n=out[i+1];q.b=n?(q.m+n.m)/2:q.b+60;q.t=i?out[i-1].b:-60});return out}
typePages=function(start=true){typeFinish();if(!DV.b||calm()){for(const e of $i('dvBook').querySelectorAll('.wait'))e.classList.remove('wait');return}
  const v=DV.views[DV.vi]||[],P=[],D=[];let n=0,again=true;
  $i('dvBook').querySelectorAll('.dy-slot').forEach((sl,k)=>{const key=pageKey(DV.pages[v[k]]);if(!key)return;if(!DV.typed.has(key))again=false;DV.typed.add(key);
    for(const e of sl.querySelectorAll('.dy-text')){for(const x of e.querySelectorAll('.tx,.dy-rn')){x.style.visibility='hidden';if(x.classList.contains('tx')){if(x.textContent.trim()){P.push({el:x,sl});n+=x.textContent.length}else x.style.visibility=''}else P.push({el:x,sl,name:true})}e.classList.remove('wait')}
    for(const e of sl.querySelectorAll('.dy-stk-d')){e.classList.remove('wait');e.style.visibility='hidden';D.push(e)}});
  if(!P.length&&!D.length)return;W={P,D,n,again,on:false};if(start)typeGo()};
typeGo=function(){if(!W||W.on)return;const w=W,k=w.P.length?w.P[0].sl.getBoundingClientRect().width/DY.PW||1:1;w.on=true;w.k=k;let sum=0;
  for(const p of w.P){if(p.name){p.len=0;p.at=sum;continue}p.lines=linesOf(p.el,k);p.at=sum;p.len=p.lines.reduce((s,q)=>s+(q.r-q.l)+6,0);sum+=p.len}
  w.sum=sum;w.dur=(w.again?Math.min(AGAIN,Math.max(.16,w.n/260)):Math.min(TIME,Math.max(.4,w.n/PACE)))*1000;w.t0=performance.now();w.click=0;w.next=0;
  for(const e of w.D){e.style.visibility='';const m='linear-gradient(168deg,#000 44%,transparent 56%)';Object.assign(e.style,{maskImage:m,webkitMaskImage:m,maskSize:'100% 260%',webkitMaskSize:'100% 260%',maskRepeat:'no-repeat',webkitMaskRepeat:'no-repeat'});
    const a=e.animate([{maskPosition:'0 100%',webkitMaskPosition:'0 100%'},{maskPosition:'0 0',webkitMaskPosition:'0 0'}],{duration:w.again?320:900,easing:'cubic-bezier(.35,.1,.5,1)',fill:'both'});(w.A=w.A||[]).push([a,e])}
  if(sum){const p=w.P.find(p=>!p.name),c=document.createElement('i');c.className='dy-car'+(pixelOn(styleOf(DV.b))?' block':'');w.car=c;p.sl.querySelector('.dy-pg').append(c)}
  raf=requestAnimationFrame(tick)};
function tick(now){const w=W;if(!w)return;const q=Math.min(1,(now-w.t0)/w.dur),to=q*w.sum;
  for(;w.next<w.P.length;w.next++){const p=w.P[w.next];if(p.name){p.el.style.visibility='';continue}if(p.at+p.len>to&&q<1)break;wipe(p,null)}
  const p=w.P[w.next];if(p&&!p.name){let x=to-p.at,i=0;while(i<p.lines.length-1&&x>p.lines[i].r-p.lines[i].l+6){x-=p.lines[i].r-p.lines[i].l+6;i++}
    // (in small steps, as letters come)
    const L=p.lines[i],step=7,f=Math.min(L.r-L.l,Math.ceil(x/step)*step),X=L.rtl?L.r-f:L.l+f;wipe(p,{i,x:X});
    if(w.car){const g=p.el.closest('.dy-pg'),a=g.getBoundingClientRect(),b=p.el.getBoundingClientRect(),h=Math.min(34,parseFloat(getComputedStyle(p.el).fontSize)*1.08);if(w.car.parentElement!==g)g.append(w.car);w.car.style.cssText=`left:${((b.left-a.left)/w.k+X+(L.rtl?-3:1)).toFixed(1)}px;top:${((b.top-a.top)/w.k+L.m-h/2).toFixed(1)}px;height:${h.toFixed(1)}px`}}
  if(now-w.click>(w.again?64:46)&&q<1){w.click=now+Math.random()*26;if(w.sum)typeClick(w.again?.35:.8);else pencilClick(w.again?.5:1)}
  if(q<1){raf=requestAnimationFrame(tick);return}
  w.car&&w.car.remove();w.car=null;if((w.A||[]).some(([a])=>a.playState!=='finished')){raf=requestAnimationFrame(tick);return}end()}
function end(){const w=W;W=null;cancelAnimationFrame(raf);raf=0;if(!w)return false;for(const p of w.P){p.el.style.clipPath='';p.el.style.visibility=''}for(const e of w.D){e.style.visibility='';for(const k of ['maskImage','webkitMaskImage','maskSize','webkitMaskSize','maskRepeat','webkitMaskRepeat'])e.style[k]=''}for(const [a] of w.A||[])a.cancel();w.car&&w.car.remove();return !!w.on}
typeFinish=function(){return end()};

// ---------- one page, or two ----------
// The button under the book said 자동, 두 장 or 한 장 and it was not to be seen what it would do; with 자동 the number of pages changed from one sheet to the next. Now
// there are two words, and the one that counts is lit. One page is as large as the screen allows and turns like a page; on a telephone that is how a diary opens.
const mode=()=>{let v='';try{v=localStorage.getItem('sai-diary-mode')||''}catch(e){}return v==='one'||v==='two'?v:Math.min(innerWidth,innerHeight)>=600?'two':'one'};
const seg=document.createElement('div');seg.id='dvSeg';seg.className='dv-seg';seg.setAttribute('role','radiogroup');seg.innerHTML=['one','two'].map((k,i)=>`<button type="button" role="radio" data-m="${k}">${i?'두 장':'한 장'}</button>`).join('');
$i('dvMode').replaceWith(seg);const mark=()=>{for(const b of seg.children)b.setAttribute('aria-checked',String(b.dataset.m===DV.mode))};
seg.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===DV.mode||DV.turning)return;const pi=DV.views[DV.vi].find(i=>DV.pages[i]&&DV.pages[i].kind!=='title')??DV.views[DV.vi][0];DV.mode=b.dataset.m;try{localStorage.setItem('sai-diary-mode',DV.mode)}catch(x){}
  typeFinish();dvBuild();DV.keepWritten=true;DV.vi=Math.max(0,Math.min(DV.views.length-1,viewOfPage(pi)));dvRender(DV.vi);DV.keepWritten=false;if(!calm()){const k=$i('dvBook'),s=viewGeom(DV.views[DV.vi]).s,f=DV.mode==='one'?.8:1.18;for(const x of [k,$i('dvBack')])x.animate([{opacity:.35,scale:f},{opacity:1,scale:1}],{duration:300,easing:'cubic-bezier(.2,.9,.25,1)'})}};

// ---------- lines ----------
{const sh=$i('dvStyleSheet'),r=document.createElement('label');r.className='ss-tog dv-line';r.innerHTML='<span><b>공책 줄</b></span><input type="checkbox" role="switch" id="dvLine" aria-label="공책 줄">';sh.append(r);
  const m=dvStyleMark;dvStyleMark=function(){m.apply(this,arguments);const st=styleOf(DV.b),x=$i('dvLine');x.checked=!!st.line;r.hidden=isMonitor(st)};$i('dvLine').onchange=e=>dvSetStyle('line',e.target.checked?1:0)}
window.RWLEAF={mode,mark,get w(){return W},TIME};
})();
