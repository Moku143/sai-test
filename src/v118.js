// ===== v168 — how far a pressed thing gives way: about 2½pt at each side, whatever its size =====
// A share of its size (3½ in 100) is 6pt at each side of a wide button and hardly a point of a round one. The page says the share for each thing at the moment a finger comes
// down, in --give (src/v118.css uses it; without it the rules there have a middle value). What the phone draws as glass and what lies under a lens is not touched.
(()=>{const SEL='button,.rw-row,[role=menuitem],.set-act,.style-opt,.nt-card',said=new WeakMap();
addEventListener('pointerdown',e=>{const t=e.target&&e.target.closest&&e.target.closest(SEL);if(!t||t.classList.contains('rw-ng')||t.closest('.lg'))return;
  const w=Math.max(t.offsetWidth,t.offsetHeight);if(!(w>0))return;const v=Math.min(.99,Math.max(.94,1-5/w)).toFixed(3);   // (of its longer side: a tall card is not to lose more at top and foot)
  if(said.get(t)!==v){said.set(t,v);t.style.setProperty('--give',v)}},{capture:true,passive:true});
})();
