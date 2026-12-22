
// ===== v108 — 일기장 만들기: 3D 일기장이 손가락을 바로 따라오게 =====
// The reader: "일기장 만들기 화면에 일기장 3d돌리는거 뻑뻑하네". The little diary turned through a half-second ease on every
// move of the finger, so it trailed behind and felt stiff. While it is held it now follows at once; let go with a flick and
// it keeps turning and slows down. The eased turn stays for the 앞면 / 책등 / 뒷면 buttons.
(()=>{const st=$('dmStage'),bx=$('dmBox');if(!st||!bx)return;let v=0,lastX=0,lastT=0,raf=0,down=false;
  const rest=()=>{cancelAnimationFrame(raf);raf=0;bx.classList.remove('held')};
  st.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);raf=0;down=true;v=0;lastX=e.clientX;lastT=performance.now();bx.classList.add('held')},true);
  st.addEventListener('pointermove',e=>{if(!down)return;const t=performance.now(),dt=Math.max(1,t-lastT);v=.6*v+.4*((e.clientX-lastX)*.5/dt);lastX=e.clientX;lastT=t});
  const up=()=>{if(!down)return;down=false;if(performance.now()-lastT>90)v=0;if(Math.abs(v)<.03){rest();return}
    v=Math.max(-1.2,Math.min(1.2,v));let t0=performance.now();
    const spin=t=>{const dt=Math.min(40,t-t0);t0=t;DM.ry+=v*dt;v*=Math.pow(.995,dt);bx.style.transform=`rotateX(${DM.rx}deg) rotateY(${DM.ry}deg)`;if(Math.abs(v)>.012)raf=requestAnimationFrame(spin);else rest()};
    raf=requestAnimationFrame(spin)};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  for(const id of ['dmFaces','dmClose','dmSave']){const e=$(id);if(e)e.addEventListener('click',rest,true)}
})();
