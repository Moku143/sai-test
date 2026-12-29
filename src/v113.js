// ===== v162, all but this taken back in v172 — a book carried to the edge of an enlarged bookcase takes the bookcase along =====
// v162 also put a book "where it is held" (RWPUT), pushed leaning books upright to make that place, let the book glide into it (RWLAND) and, in doing so, took the lean
// and the speed of the hand away. With that the books stood stiff: 사용자(12월 30일 05:18) "책이 굳게 서있는데? 좌우로 안 쓰러지고? … 롤백해줘", "책 자유도가 그냥 다 죽어버렸어".
// The handling of a book is the base page's own again (v89 … v161); of v162 only the measure on an enlarged bookcase (build.py) and this stay.
(()=>{
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const _b=beginShelfMove;beginShelfMove=function(){_b.apply(this,arguments);const d=shelfDrag;if(!d||!d.active)return;
  const pan=()=>{if(shelfDrag!==d||!d.active)return;if(ZM.z>1&&performance.now()-d.hist0>450){const m=46,dx=d.x-d.startX;let v=0;if(d.x<m&&dx<-16)v=-(m-d.x)/4;else if(d.x>innerWidth-m&&dx>16)v=(d.x-innerWidth+m)/4;
      if(v){ZM.px+=clampN(v,-13,13);zoomApply()}}requestAnimationFrame(pan)};requestAnimationFrame(pan)};
})();
