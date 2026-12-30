// ===== v173 — nothing in the app can be marked as text, except where one writes (src/v120.css says why) =====
(()=>{
const el=t=>t&&(t.nodeType===1?t:t.parentElement),writes=t=>{t=el(t);return !!(t&&t.closest&&t.closest('input,textarea,[contenteditable]:not([contenteditable="false"])'))};
// (should the phone begin a marking by a way of its own all the same: it is not begun, and one that stands is taken off by the next touch on anything else)
document.addEventListener('selectstart',e=>{if(!writes(e.target))e.preventDefault()},true);
document.addEventListener('contextmenu',e=>{if(!writes(e.target))e.preventDefault()},true);
const clear=()=>{try{const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed&&!writes(s.anchorNode))s.removeAllRanges()}catch(e){}};
document.addEventListener('pointerdown',e=>{if(!writes(e.target))clear()},true);
document.addEventListener('selectionchange',()=>{const a=document.activeElement;if(!writes(a))clear()});
window.RWNOMARK={writes,clear};
})();

// ===== v173 — a tap on a book that takes a little longer is still a tap =====
// The shelf takes a finger that rests on a book for 0.2 s as "picked up" (the base page, since v89); let go then, the book was set down again and did not open —
// to the reader the touch was swallowed ("책 클릭이랑 … 계속 씹히고"). A tap of 0.2 … 0.4 s is common. So: a finger that has not moved (6 px) and leaves within 0.42 s
// has tapped — the book goes back where it stood (the base's own way back, as for a move called off) and opens. Carrying, letting go, falling and leaning are untouched.
(()=>{
let t0=0,far=0,sx=0,sy=0,up=null;const TAP=420,STILL=6,last={};
// How long the finger rested is read from the two touches' own times, not from the clock at the moment they are dealt with: picking a book up takes the page
// a moment (the first time most of all), and the lifting of the finger waits in line behind that. (On the iPhone simulator a tap of 0.3 s was dealt with after 0.45 s.)
rowsEl.addEventListener('pointerdown',e=>{const d=shelfDrag;if(d&&d.pointerId===e.pointerId&&!d.active){t0=e.timeStamp||performance.now();far=0;sx=e.clientX;sy=e.clientY}});
addEventListener('pointermove',e=>{const d=shelfDrag;if(d&&e.pointerId===d.pointerId)far=Math.max(far,Math.hypot(e.clientX-sx,e.clientY-sy))},true);
addEventListener('pointerup',e=>{up=e},true);
const f0=finishShelfMove;
finishShelfMove=function(cancel){const d=shelfDrag,ev=window.event&&window.event.type==='pointerup'?window.event:up&&d&&up.pointerId===d.pointerId&&performance.now()-up.timeStamp<1500?up:null;up=null;
  const ms=(ev&&ev.timeStamp||performance.now())-t0;if(d&&d.active){last.ms=Math.round(ms);last.far=Math.round(far);last.tap=false}
  if(!d||!d.active||cancel||d.type!=='touch'||far>STILL||ms>TAP)return f0.apply(this,arguments);
  last.tap=true;f0.call(this,true);
  try{const g=d.ghost;if(g){for(const a of g.getAnimations())a.cancel();g.remove()}d.source.classList.remove('sorting-source');
    const b=books[d.id];if(b&&!b.gone&&d.source.isConnected)openBook(b,d.source)}catch(e){console.warn('tap',e)}};
window.RWTAP={TAP,STILL,last};
})();
