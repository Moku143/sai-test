// LAB: every place that takes words, with the keyboard up: __key('typed')
(()=>{const $=i=>document.getElementById(i),q=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),tap=async(s,ms=1300)=>{const e=typeof s==='string'?q(s):s;if(!e){console.log('NOT THERE '+s);return false}e.click();await wait(ms);return true};
const near=t=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).filter(b=>t.test((b.textContent||'')+(b.getAttribute('aria-label')||''))).pop(),put=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
const S={
 '01typed':async()=>{await tap('#navAdd',1000);await tap('#addTyped',1900)},'02typedpages':async()=>{$('bcP').focus();await wait(1100)},'03typedblur':async()=>{document.activeElement.blur();await wait(1100)},'04typedagain':async()=>{$('bcA').focus();await wait(1300)},
 '05number':async()=>{await tap('#bcX',1300);await tap('#navAdd',1000);await tap(near(/바코드로 추가/),1700);await tap('#bcType',1900)},'06closed':async()=>{await tap('#bcX',1500)},
 '07sentence':async()=>{bookButtons[liveBooks()[1].id].click();await wait(2400);await tap('.rw-qadd',2000)},'08sentencelong':async()=>{put(q('.rw-qt'),'오늘 읽은 책에서 마음에 남은 문장을 길게 적어 봅니다. 한 줄로 끝나지 않는 문장이라 몇 줄이 됩니다. 그래도 저장 단추는 늘 보여야 합니다. 그리고 쪽수도 적을 수 있어야 합니다.');await wait(500)},
 '09sentencepage':async()=>{q('.rw-qp').focus();await wait(1000)},'10sentenceleave':async()=>{q('.rw-qdim').click();await wait(1500)},'11sentenceclosed':async()=>{await tap('#askYes',1700)},
 '12rename':async()=>{await tap('#rwMore',900);await tap(near(/제목 바꾸기/),1900)},'13renamed':async()=>{await tap('#askNo',1500);await tap('#close',2200)},
 '14send':async()=>{const L=liveBooks();bookButtons[L[L.length-1].id].click();await wait(3300);await tap('#dvMore',900);await tap(near(/에어드롭/),1700);$('ssName').focus();await wait(1500)},
 '15write':async()=>{await tap('#ssNo',1500);await tap('#dvWrite',2300)},'16writelong':async()=>{put($('deText'),'오늘은 비가 왔다.\n'.repeat(9));await wait(700)},
 '17newdiary':async()=>{put($('deText'),'');await tap('#deCancel',1500);await tap('#dvClose',2500);await tap('#navAdd',1000);await tap('#addDiary',2500);$('dmTitle').focus();await wait(1500)},
 '18search':async()=>{await tap('#dmClose',1800);await tap('#navNotes',1300);$('ntQ').focus();await wait(1500)},'19end':async()=>{document.activeElement.blur();await wait(900);await tap('#navShelf',1200)}};
window.__keys=Object.keys(S);window.__key=async n=>{await S[n]();const H=document.documentElement,v=window.visualViewport,a=document.activeElement,sh=[q('#bcSheet'),q('.rw-qsheet'),q('#sendSheet .ss-card'),q('#ask .ask-card')].filter(e=>e&&e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return (e.id||e.className).slice(0,22)+' '+Math.round(r.top)+'–'+Math.round(r.bottom)}).join(' | ');
 return `page ${H.clientHeight} seen ${Math.round(v.height)} pan ${Math.round(v.offsetTop)} y ${Math.round(scrollY)} inner ${innerHeight} | kb ${H.classList.contains('rw-kb')} ${H.style.getPropertyValue('--kb-lift')} ${H.style.getPropertyValue('--kb-see')} | ${a&&a.id||a&&a.className} | ${sh}`};
})();
