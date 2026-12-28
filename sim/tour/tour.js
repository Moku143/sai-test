// LAB: every screen of the app, one step at a time, inside the app itself (TonguesTests.swift presses "next" and takes the picture). The browser twin is v90/tour161.js.
const AUDIT=()=>{const W=innerWidth,H=innerHeight,out=new Set(),ko=document.documentElement.lang==='ko'||!document.documentElement.lang,HAN=/[가-힣]/,name=e=>{let a=e,s=[];while(a&&a!==document.body&&s.length<3){if(a.id){s.unshift('#'+a.id);break}s.unshift(a.className&&typeof a.className==='string'?'.'+a.className.trim().split(/\s+/)[0]:a.tagName.toLowerCase());a=a.parentElement}return s.join(' ')};
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.data.replace(/\s+/g,' ').trim();if(!t||t.length<2&&!/\w/.test(t))continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE|TEXTAREA|OPTION|TEMPLATE/.test(e.tagName)||e.closest('canvas,.spine,.dy-spread,.dy-page,.dv-flip,[data-user]'))continue;if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true}))continue;
  const R=document.createRange();R.selectNodeContents(n);const r=R.getBoundingClientRect();if(r.width<1||r.height<1)continue;const cy=(r.top+r.bottom)/2,cx=(r.left+r.right)/2;if(cy<0||cy>H)continue;
  let shown=false;for(const x of [cx,r.left+3,r.right-3]){const h=document.elementFromPoint(Math.min(W-1,Math.max(1,x)),cy);if(h&&(e.contains(h)||h.contains(e)||h.closest('button')&&h.closest('button')===e.closest('button'))){shown=true;break}}
  const pe=getComputedStyle(e).pointerEvents==='none';if(!shown&&!pe)continue;
  {let q=e,f=1;while(q&&q!==document.documentElement){const T=getComputedStyle(q).transform;if(T&&T!=='none'){const m=new DOMMatrixReadOnly(T);if(m.m11*m.m22-m.m12*m.m21<0)f=-f}q=q.parentElement}if(f<0)out.add(`mirrored\t${name(e)}\t${t.slice(0,40)}`)}
  const user=!ko&&HAN.test(t);
  let a=e,clip=null;while(a&&a!==document.body){const s=getComputedStyle(a);if(s.overflowX!=='visible'){clip=a;break}a=a.parentElement}
  const sc=clip&&/auto|scroll/.test(getComputedStyle(clip).overflowX)&&clip.scrollWidth>clip.clientWidth+1;const cr=clip?clip.getBoundingClientRect():{left:0,right:W};
  if(!user&&!sc&&(r.left<Math.max(cr.left,0)-1.5||r.right>Math.min(cr.right,W)+1.5))out.add(`cut\t${name(e)}\t${t.slice(0,60)}\t${Math.round(Math.max(cr.left-r.left,r.right-Math.min(cr.right,W)))}px`);
  let el=e;for(let i=0;i<2&&el;i++,el=el.parentElement){const s=getComputedStyle(el);if(s.textOverflow==='ellipsis'&&s.overflowX!=='visible'&&el.scrollWidth>el.clientWidth+1&&!user){out.add(`dots\t${name(el)}\t${t.slice(0,60)}\t${el.scrollWidth-el.clientWidth}px`);break}}
  const b=e.closest('button,[role=button],[role=radio],label');if(b&&!user){const q=b.getBoundingClientRect();if(r.left<q.left-1.5||r.right>q.right+1.5||r.top<q.top-3||r.bottom>q.bottom+3)out.add(`out\t${name(b)}\t${t.slice(0,60)}\t${[q.left-r.left,r.right-q.right,q.top-r.top,r.bottom-q.bottom].map(Math.round)}`);
   const lh=parseFloat(getComputedStyle(e).lineHeight)||parseFloat(getComputedStyle(e).fontSize)*1.3,lines=Math.round(r.height/lh);if(lines>=3&&q.height<130)out.add(`lines\t${name(b)}\t${t.slice(0,60)}\t${lines}`)}
 }
 // one button over another
 const B=[...document.querySelectorAll('button,[role=button],label,input,select')].filter(b=>b.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(b=>[b,b.getBoundingClientRect()]).filter(([b,r])=>r.width>4&&r.height>4&&r.right>0&&r.left<W&&r.bottom>0&&r.top<H&&(h=>h&&(b.contains(h)||h.contains(b)))(document.elementFromPoint((Math.max(r.left,0)+Math.min(r.right,W))/2,(Math.max(r.top,0)+Math.min(r.bottom,H))/2)));
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const [a,p]=B[i],[b,q]=B[j];if(a.contains(b)||b.contains(a)||a.closest('.shelf-bay,.spine')||b.closest('.shelf-bay,.spine')||a.parentElement!==b.parentElement)continue;const x=Math.min(p.right,q.right)-Math.max(p.left,q.left),y=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(x>3&&y>3&&!/absolute|fixed/.test(getComputedStyle(a).position+getComputedStyle(b).position))out.add(`over\t${name(a)}\t${name(b)}\t${Math.round(x)}x${Math.round(y)}`)}
 if(document.documentElement.scrollWidth>W+1)out.add('page wider than the window\t'+document.documentElement.scrollWidth);
 return [...out]};

window.__tour=(()=>{const nap=ms=>new Promise(r=>setTimeout(r,ms)),Q=s=>document.querySelector(s),T=async(s,ms=700)=>{const e=Q(s);if(!e)throw new Error('none '+s);e.click();await nap(ms)},down=(id,y)=>{const s=document.getElementById(id);if(s)for(const e of [s,...s.querySelectorAll('*')])if(e.scrollHeight>e.clientHeight+40&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=y},no=async()=>{Q('#ask:not([hidden]) #askNo')?.click();await nap(400)},yes=async()=>{Q('#ask:not([hidden]) #askYes')?.click();await nap(450)};
const FIRST=[
 ['start',async()=>{await nap(500)}],['terms',async()=>{await T('#stTerms',800)}],['languages',async()=>{await T('#legalBox .legal-x',500);await T('#stLang',800)}],
 ['intro1',async()=>{await T('#lgX',700);await T('.obp-go',1100)}],['intro2',async()=>{await T('.obp-go',1100)}],['intro3',async()=>{await T('.obp-go',1100)}],['intro4',async()=>{await T('.obp-go',1100)}],['wood',async()=>{await T('.obp-go',1300)}]];
const MAIN=[
 ['empty',async()=>{await RWSHOP.use(RWSHOP.stand);await nap(600)}],
 ['shelf',async()=>{await __scen({only:'none',n:7});await nap(600)}],
 ['grid',async()=>{await T('#gridBtn')}],
 ['add',async()=>{await T('#gridBtn',400);await T('#navAdd',900)}],
 ['type',async()=>{await T('#addTyped',900)}],
 ['calendar',async()=>{for(const e of document.querySelectorAll('#nbSheet,#bcSheet,#bcCam'))e.hidden=true;document.querySelectorAll('.rw-dim').forEach(d=>d.hidden=true);document.body.style.overflow='';await nap(300);await T('#navCal',900)}],
 ['notes',async()=>{await T('#navNotes',900)}],
 ['design',async()=>{await T('#navShelf',800);await T('#navStyle',1300)}],
 ['design-low',async()=>{down('styleSheet',9999);await nap(500)}],
 ['design-name',async()=>{await T('#styleSave',800)}],
 ['settings',async()=>{await no();await T('#styleClose',900);await T('#setBtn',1000)}],
 ['settings-low',async()=>{down('settings',9999);await nap(500)}],
 ['book',async()=>{Q('#settings .set-x')?.click();await nap(700);const b=liveBooks().find(b=>!b.diary||!b.diary.style)||liveBooks()[0];bookButtons[b.id].click();await nap(2300)}],
 ['book-low',async()=>{down('modal',99999);await nap(500)}],
 ['book-menu',async()=>{await T('#rwMore',600)}],
 ['book-delete',async()=>{await T('#deleteBook',800)}],
 ['quote',async()=>{await no();(Q('.rw-qadd')||Q('.rw-quotes button')).click();await nap(900)}],
 ['journal',async()=>{Q('.rw-qdim')?.click();await nap(600);await no();await T('#rwJournal',1800)}],
 ['journal-paper',async()=>{await T('#dvStyle',700)}],
 ['maker',async()=>{await T('#dvStyle',400);await T('#dvClose',1100);await T('#return',1000);await T('#navAdd',900);await T('#addDiary',1800)}],
 ['maker-low',async()=>{down('diaryMaker',9999);await nap(500)}],
 ['term',async()=>{down('diaryMaker',0);await T('#dmTerm',1000)}],
 ['plan',async()=>{await T('#dyTerm [data-y]',500);await T('#dyTerm [data-ok]',900);await T('#dmSave',1100)}],
 ['plan-free',async()=>{await T('#dyPlan [data-k=free]',500)}],
 ['diary',async()=>{Q('#dyPlanDim').click();await nap(700);const b=await __diary();await nap(600);bookButtons[b.id].click();await nap(3000)}],
 ['month',async()=>{await T('#dvDays .dv-mo',1000)}],
 ['diary-menu',async()=>{Q('#dyCalDim').click();await nap(700);await T('#dvMore',600)}],
 ['send',async()=>{await T('#dvSend',1000)}],
 ['write',async()=>{await T('#ssNo',700);await T('#dvWrite',1000)}],
 ['draw',async()=>{await T('#deDrawBtn',1000)}],
 ['write-leave',async()=>{await T('#dpCancel',600);await yes();const t=document.getElementById('deText');t.value='abc abc';t.dispatchEvent(new Event('input',{bubbles:true}));await T('#deCancel',700)}]];
// a diary of a year, made with the stand-in for the shop
window.__diary=async()=>{if(!Q('#diaryMaker').hidden)Q('#dmClose').click();await nap(700);await yes();RWSHOP.stand.st.all=true;await RWSHOP.load();await T('#navAdd',900);await T('#addDiary',1700);await T('#dmTerm',900);await T('#dyTerm [data-y]',400);await T('#dyTerm [data-ok]',800);await T('#dmSave',2600);return liveBooks().filter(b=>b.diary&&!b.diary.journal).at(-1)};
let at=-1;
return {first:FIRST.map(x=>x[0]),main:MAIN.map(x=>x[0]),async step(part,i){const [n,f]=(part==='first'?FIRST:MAIN)[i];let err='';try{await f()}catch(e){err=String(e).slice(0,160)}const miss=window.__miss?[...window.__miss].filter(x=>!/광고|프로토타입|테스트|정밀 윤곽|45MB|가나|시험|일기장 1|아직 기록한|평생|15초/.test(x)):[];const lines=AUDIT();if(err)lines.push('STEP\t'+n+'\t'+err);return JSON.stringify({n,lines,miss})}}})();
