
// ===== v91 — the book net is our own =====
// book.onnx was a fine-tuned Ultralytics YOLO11n-seg, which Ultralytics licenses under AGPL-3.0 (trained models included).
// It is replaced by RW-Seg, written and trained for Readwood: torchvision's MobileNetV3 (BSD-3-Clause) under a small
// feature pyramid, a box/class head and prototype masks, trained only on generated scenes (procedural textures, random
// text in free fonts; no photographs of real books). Its outputs have the same shape as before, so ynetRun and ynetMask
// are unchanged. Two things differ: its weak guesses are weaker, so the score floor is 0.2; and a long spine (or a cover
// at its obi band) sometimes comes as two pieces, so pieces of one face are joined before the corners are fitted.
YNET.conf=.2;
ynetSelect=function(r,mode,g,gcx,gcy){const {lb,keep,W,H}=r;
  const all=keep.map(inst=>({x0:(inst.x0-lb.px)/lb.k/lb.sw,y0:(inst.y0-lb.py)/lb.k/lb.sh,x1:(inst.x1-lb.px)/lb.k/lb.sw,y1:(inst.y1-lb.py)/lb.k/lb.sh,conf:inst.conf}));
  if(!keep.length){window.YQ={n:0};return null}
  const scored=keep.map(inst=>{const inside=gcx>=inst.x0&&gcx<=inst.x1&&gcy>=inst.y0&&gcy<=inst.y1;const d=Math.hypot((inst.x0+inst.x1)/2-gcx,(inst.y0+inst.y1)/2-gcy);return {inst,inside,d}});
  scored.sort((a,b)=>(b.inside-a.inside)||(a.inside?(b.inst.conf-a.inst.conf):(a.d-b.d)));const {inst,inside}=scored[0];
  const mask=ynetMask(r,inst);let u={x0:inst.x0,y0:inst.y0,x1:inst.x1,y1:inst.y1},joined=0;const spine=H/W>1.6;
  for(const c of keep){if(c===inst||c.conf<.25)continue;
    const ov=Math.min(c.x1,u.x1)-Math.max(c.x0,u.x0),wmin=Math.min(c.x1-c.x0,u.x1-u.x0),wmax=Math.max(c.x1-c.x0,u.x1-u.x0),gap=Math.max(c.y0,u.y0)-Math.min(c.y1,u.y1);
    if(!(ov>.7*wmin&&wmax<1.6*wmin&&gap<H*.04))continue;
    const n={x0:Math.min(u.x0,c.x0),y0:Math.min(u.y0,c.y0),x1:Math.max(u.x1,c.x1),y1:Math.max(u.y1,c.y1)};if(!spine&&(n.y1-n.y0)/Math.max(1,n.x1-n.x0)>1.75)continue;
    const m2=ynetMask(r,c);for(let i=0;i<m2.length;i++)if(m2[i])mask[i]=255;u=n;joined++}
  let q=ynetQuadFromMask(CV.m,mask,W,H,gcx,gcy);window.YQ={n:keep.length,conf:+inst.conf.toFixed(2),inside,cls:inst.cls,joined};if(!q)return null;
  q=q.map(([x,y])=>({x:Math.max(0,Math.min(1,(x-lb.px)/lb.k/lb.sw)),y:Math.max(0,Math.min(1,(y-lb.py)/lb.k/lb.sh))}));
  q=orderQuad(q);window.YQ.q=q.map(p=>[+p.x.toFixed(3),+p.y.toFixed(3)]);
  const xs=q.map(p=>p.x),ys=q.map(p=>p.y),qw=Math.max(...xs)-Math.min(...xs),qh=Math.max(...ys)-Math.min(...ys);
  if(mode==='spine'){if(qh<g.h*.3||qw<.02||qw>.7)return null}else{if(qw<.2||qh<.2||qw*qh>.95)return null}
  return {q,conf:inst.conf,inside,all,pick:keep.indexOf(inst)}};
