
// ===== v160 — the keyboard, and the windows that take words =====
// The keyboard used to be left to the phone, which pushes the whole page up until the field can be seen. "문장 추가" is higher than the room above the keyboard:
// its head went off the top of the screen and a button lay over the clock. And where a field got its focus while its sheet was still rising ("제목 쓰고 추가"),
// the keyboard came up over the fields. (Both seen on the virtual iPhone, 28 Dec. No screenshot of the user's shows them.)
// Now the sheet itself goes up with the keyboard, and it is never higher than the room that is left. The app says how high the keyboard will be before it comes
// (KeyRoom in BookScan.swift → RWKB); a page without the app sees it from its visual viewport, a moment later.
(()=>{
const H=document.documentElement,vv=window.visualViewport;if(!vv)return;
let app=false,said=0,held=false,late=null,push=0;
const field=e=>!!e&&e.matches&&e.matches('textarea,input:not([type]),input[type=text],input[type=search]')&&!e.readOnly&&!e.disabled;
// the windows that go up by themselves (src/v107.css); in the diary maker the panel under the book goes up as far as its field needs
const OWN='#bcSheet,.rw-qsheet,.nb-sheet,#sendSheet .ss-card,#ask .ask-card,#pagePick .pp-bar,#diaryMaker .dm-panel';
// kb: how much of the page the keyboard covers; pan: how far the phone has pushed the page up by itself
function put(kb,s){const up=kb>120,pan=Math.max(0,Math.round(vv.offsetTop)),st=H.style,was=H.classList.contains('rw-kb');if(s)st.setProperty('--kb-s',s.toFixed(3)+'s');
  if(up&&!was){const f=document.activeElement,p=field(f)&&f.closest('#diaryMaker .dm-panel');push=p?Math.max(0,Math.ceil(f.getBoundingClientRect().bottom+pan+16-(H.clientHeight-kb))):0;st.setProperty('--kb-push',push+'px')}
  st.setProperty('--kb-lift',(up?Math.max(0,kb-pan):0)+'px');st.setProperty('--kb-see',(H.clientHeight-(up?kb:0))+'px');st.setProperty('--kb-pan',(up?pan:0)+'px');H.classList.toggle('rw-kb',up)}
// (the app announces every coming and going, so once it has spoken the page's own view only tells how far it was pushed)
const see=()=>{if(app)put(said);else if(vv.scale<1.05)put(Math.max(0,H.clientHeight-Math.round(vv.height)))};
vv.addEventListener('resize',see);vv.addEventListener('scroll',see);
// A sheet that is being pulled down lets go of its field, so the keyboard leaves: it must not run ahead of the finger. The page follows when the finger is up.
const tell=(h,s)=>{app=true;if(!h&&held&&H.classList.contains('rw-kb')){late=[h,s];return}late=null;said=h;put(h,s)};
addEventListener('pointerdown',()=>{held=true},true);for(const t of ['pointerup','pointercancel'])addEventListener(t,()=>{held=false;if(late){const l=late;late=null;setTimeout(()=>tell(...l),0)}},true);
// A tapped field gets its focus from here: the phone would first push the whole page up to it, though its window goes up anyway.
const enter=f=>{f.focus({preventScroll:true});const n=f.value.length;try{f.setSelectionRange(n,n)}catch(e){}};
let tap=null;const fieldOf=e=>field(e)?e:(e.closest&&(l=>l&&field(l.control)?l.control:null)(e.closest('label')));
addEventListener('touchstart',e=>{const f=e.touches.length===1?fieldOf(e.target):null;tap=f&&f!==document.activeElement&&f.closest(OWN)?{f,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{capture:true,passive:true});
addEventListener('touchmove',e=>{if(tap&&Math.hypot(e.touches[0].clientX-tap.x,e.touches[0].clientY-tap.y)>10)tap=null},{capture:true,passive:true});
addEventListener('touchend',e=>{const t=tap;tap=null;if(!t||!e.cancelable||fieldOf(e.target)!==t.f)return;e.preventDefault();enter(t.f)},{capture:true,passive:false});
// From field to field by the keyboard's own arrows there is no tap. While the phone looks where the field is, it stands at the top of the page.
addEventListener('focus',e=>{const f=e.target;if(!H.classList.contains('rw-kb')||!field(f)||!f.closest(OWN))return;const o=f.style.transform;f.style.transform='translateY(-2000px)';requestAnimationFrame(()=>{f.style.transform=o})},true);
window.RWKB=(h,s)=>tell(Math.max(0,+h||0),s>0?Math.min(1,+s):.25);RWKB.enter=enter;
})();
