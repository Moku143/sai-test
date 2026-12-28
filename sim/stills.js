// LAB: every screen of the app, one after the other, each held still for a photograph: __still('책')
(()=>{const $=i=>document.getElementById(i),q=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),tap=async(s,ms=1300)=>{const e=typeof s==='string'?q(s):s;if(!e){console.log('NOT THERE '+s);return false}e.click();await wait(ms);return true};
const dim=()=>{const d=q('.rw-dim');d&&d.click()},near=t=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).filter(b=>t.test((b.textContent||'')+(b.getAttribute('aria-label')||''))).pop();
const S={
 '01shelf':async()=>{},'02grid':()=>tap('.grid-btn',900),'03calendar':async()=>{$('gridPop').hidden=true;await tap('#navCal')},'04day':()=>tap('.cal-c.has',900),'05notes':()=>tap('#navNotes'),
 '06add':async()=>{await tap('#navShelf');await tap('#navAdd')},'07typed':()=>tap('#addTyped',1900),'08style':async()=>{await tap('#bcX',1200);await tap('#navStyle',2300)},'09settings':async()=>{await tap('#styleClose');await tap('.set-btn')},
 '10settings2':async()=>{const s=q('.set-card,#settings');for(const e of [s,...s.querySelectorAll('*')])if(e.scrollHeight>e.clientHeight+40&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=9999;await wait(400)},
 '11book':async()=>{await tap('#settings .set-x');bookButtons[liveBooks()[1].id].click();await wait(2600)},'12book2':async()=>{$('modal').scrollTop=9999;await wait(500)},'13more':async()=>{$('modal').scrollTop=0;await wait(200);await tap('#rwMore',900)},
 '14ask':async()=>{await tap(near(/책 지우기/),1300)},'15sentence':async()=>{await tap(near(/취소/),900);dim();await wait(600);await tap('.rw-qadd',1500)},
 '16shelf2':async()=>{const d=q('.rw-qdim');d&&d.click();await wait(900);await tap('#close',2200)},
 '17review':async()=>{bookButtons[liveBooks()[2].id].click();await wait(2300);await tap('#rwJournal',2600)},'18review2':async()=>{await tap(near(/닫기/),1600);await wait(200)},
 '19diary':async()=>{const c=$('close');if(c&&c.getClientRects().length)c.click();await wait(2000);const L=liveBooks();bookButtons[L[L.length-1].id].click();await wait(3600)},'20letters':()=>tap('#dvStyle',1200),'21diarymore':async()=>{await tap('#dvStyle',800);await tap('#dvMore',1000)},
 '22write':async()=>{const m=$('dvMenu');if(m)m.hidden=true;dim();await tap('#dvWrite',2300)},'23shelf3':async()=>{await tap('#deCancel',1500);await tap('#dvClose',2600)},'24newdiary':async()=>{await tap('#navAdd');await tap('#addDiary',2600)},'25end':async()=>{await tap('#dmClose',1500)}};
window.__stills=Object.keys(S);window.__still=async n=>{await S[n]();const a=document.activeElement;return (a&&a!==document.body?(a.id||a.className||a.tagName)+(a.matches(':focus-visible')?' RING '+getComputedStyle(a).outlineStyle+' '+getComputedStyle(a).outlineWidth:''):'-')};
window.__theme=t=>{localStorage.setItem('rw-theme',t);RWTHEME.apply();return document.documentElement.dataset.theme};
})();
