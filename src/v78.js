
// ===== v108 — 일기장 만들기: 3D 일기장이 손가락을 바로 따라오게 =====
// The reader: "일기장 만들기 화면에 일기장 3d돌리는거 뻑뻑하네". The little diary turned through a half-second ease on every
// move of the finger, so it trailed behind and felt stiff. While it is held it now follows at once; let go with a flick and
// it keeps turning and slows down. The eased turn stays for the 앞면 / 책등 / 뒷면 buttons.
// (v157: by the one rule for everything that is turned by hand, src/v105.js; any way round, not only between 40 degrees up and 30 down.)
(()=>{const st=$('dmStage'),bx=$('dmBox');if(!st||!bx)return;let hold=null,go=null;
  const put=()=>{bx.style.transform=`rotateX(${DM.rx}deg) rotateY(${DM.ry}deg)`},rest=()=>{go&&go.stop();go=null;bx.classList.remove('held')};
  st.addEventListener('pointerdown',e=>{if(hold||(e.button||0)>0)return;rest();bx.classList.add('held');hold=RWSPIN.begin(e.clientX,e.clientY,DM.rx,DM.ry,bx.offsetWidth*(parseFloat(bx.style.scale)||1),bx.offsetHeight*(parseFloat(bx.style.scale)||1));hold.id=e.pointerId;try{st.setPointerCapture(e.pointerId)}catch(x){}});
  st.addEventListener('pointermove',e=>{if(!hold||e.pointerId!==hold.id)return;const q=hold.to(e.clientX,e.clientY);if(q){[DM.rx,DM.ry]=q;put()}});
  const up=e=>{if(!hold||e.pointerId!==hold.id)return;const v=hold.off();hold=null;go=RWSPIN.run(DM.rx,DM.ry,e.type==='pointercancel'?[0,0]:v,(x,y)=>{if(hold)return false;DM.rx=x;DM.ry=y;put()},()=>bx.classList.remove('held'))};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  for(const id of ['dmFaces','dmClose','dmSave']){const e=$(id);if(e)e.addEventListener('click',rest,true)}
})();
