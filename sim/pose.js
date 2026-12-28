// LAB: a sheet held still, half way over, for a photograph
window.__pose=async(v,dir,p,x)=>{const W=t=>new Promise(r=>setTimeout(r,t));if(window.__PT){DV.turning=false;dvRender(DV.vi);typeFinish()}else{typeFinish()}
 window.__LV=v;if(DV.vi!==2){DV.turning=false;dvShow(2);typeFinish()}await W(120);const T=window.__PT=dvPrepare(dir);for(let k=1;k<=10;k++){dvSetP(T,p*k/10);await new Promise(r=>requestAnimationFrame(r))}for(let i=0;i<120&&T.bend&&!T.bend.on;i++)await W(50);
 if(T.bend)Object.defineProperty(T.bend,'x',{get:()=>x,set(){},configurable:true});dvSetP(T,p);await W(250);return !!(T.bend&&T.bend.on)};
