
// ===== v125 — the cameras say how to take a good picture; the photo is searched after the shutter and shown for a yes =====
// 사용자(아이폰): "바코드는 위에 비추면 바로 읽어요를 왜 틀에 가둬놨어 틀 빼주고 · 원래 전면이랑 후면표지는 잘 찍고 인식 잘했는데 지금은
//  이상하네 · 사진을 찍으면 그냥 거기서 인식을 해달라니까 위에 안내만 해줘 (빛이 너무 강하거나, 표지가 카메라 안에 다 들어오도록, 책등이랑 전부)
//  · 카메라에서 자동으로 인식 시키지 말고 찍으면 그 다음에 확인하고 내가 체크나 버튼 누르면 넘기는걸로".
// What was wrong: the book is found in the photo in two steps, and the second (the model) takes a second or two — longer
// on a phone. Until it answered, the corner screen showed a stand-in rectangle and "이대로 쓰기" already worked. While
// the camera had a frame that rectangle was the frame, so an early tap still gave a fair cover; without the frame it is
// just a rectangle. Measured on ten drawn scenes the final answer is as good as it was with the frame (covtest.js).
// Now: nothing can be accepted until the search has finished; then the result is shown, with what to do, and a note
// when the photo itself is the problem (glare, too dark, the book running off the picture).
(()=>{
const root=document.documentElement;
// ---------- 1. the cameras: a title and how to shoot, as on the barcode screen ----------
const TIPS={spine:['책등 전체가 화면에 들어오게, 세워서 찍어요','빛이 반사되면 각도를 조금 바꿔요'],
  front:['앞표지 전체가 화면에 들어오게 찍어요','빛이 반사되면 각도를 조금 바꿔요'],
  back:['뒤표지 전체가 화면에 들어오게 찍어요','빛이 반사되면 각도를 조금 바꿔요']};
const cam=document.getElementById('cam');
if(cam&&typeof openCamera==='function'){const tip=document.createElement('p');tip.id='camTip';tip.setAttribute('aria-live','polite');cam.append(tip);
  let skip=false;
  const paint=()=>{try{const m=(typeof CAM!=='undefined'&&CAM.mode)||'front',t=TIPS[m]||TIPS.front;const h=`<span>${t[0]}</span><span>${t[1]}</span>`+(skip?'<span>없으면 X를 눌러 건너뛰어요</span>':'');if(tip.innerHTML!==h)tip.innerHTML=h}catch(e){}};
  const _open=openCamera;openCamera=function(mode,o){skip=!!(o&&o.skip);const p=_open.apply(this,arguments);try{paint();setTimeout(paint,300);setTimeout(paint,1200)}catch(e){}return p};
  cam.addEventListener('click',()=>setTimeout(paint,60))}   // the front/back switch, if it is shown

// (2. after the shutter — searching, showing, waiting for the yes: rewritten for v142 in src/v95.js)
})();
