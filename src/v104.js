
// ===== v156 — the rest of the buttons, and the camera =====
// v154 looked at the buttons of the shelf. The ones that had not been measured, on the same slowed computer: the camera stood still for 2.2 s as it opened and 1.9 s
// after the shutter. Both are the model that looks for the book in the photograph: it was made ready, and worked, in the page's own thread, where
// everything that moves and every press has to wait for it.
(()=>{
// ---------- the model works in a thread of its own ----------
// (onnxruntime brings this along: env.wasm.proxy.) Should the thread not come up, the page does the work itself, as before.
const limit=(p,ms)=>{let t=0;return Promise.race([p,new Promise((r,j)=>{t=setTimeout(()=>j(new Error('no answer')),ms)})]).finally(()=>clearTimeout(t))};
const R=window.RWORT={off:false,set(U){R.U=U;const w=ort.env.wasm;w.wasmPaths=U.wasm;w.numThreads=1;w.proxy=!R.off&&typeof Worker==='function'},
  async make(src,o){if(!ort.env.wasm.proxy)return ort.InferenceSession.create(src,o);
    const keep=src instanceof Uint8Array?src.slice():src;                                                  // (the thread takes the bytes with it)
    try{const S=await limit(ort.InferenceSession.create(src,o),15000),run=S.run;S.run=function(){return limit(run.apply(S,arguments),15000)};return S}
    catch(e){R.off=true;window.RWERR&&RWERR('model thread',e);
      await new Promise((res,rej)=>{const s=document.createElement('script');s.src=R.U.ort;s.onload=res;s.onerror=()=>rej(new Error('ort script'));document.head.append(s)});R.set(R.U);return ort.InferenceSession.create(keep,o)}}};

// ---------- 일기장 만들기, Aa: what they show first is made beforehand ----------
const I=window.RWIDLE;if(!I)return;
// a cover without a photograph, painted once, is kept (the maker paints three each time something is changed, most of them as before)
{const _cf=composeFace,M=new Map();composeFace=function(which,f,title){if(!f||f.img||f.pat)return _cf.apply(this,arguments);const k=which+'|'+(title||'')+'|'+JSON.stringify(f);let p=M.get(k);if(p){M.delete(k);M.set(k,p);return p}
  p=Promise.resolve(_cf.apply(this,arguments));M.set(k,p);p.catch(()=>M.delete(k));if(M.size>18)M.delete(M.keys().next().value);return p}}
// the next new diary's cloth is chosen now, and its cover is ready when 일기장 만들기 is pressed
{const _nf=newFaces;let next=null;const ahead=()=>I.add('maker',async()=>{next=next||_nf();const f=next,t=RWNEW(`일기장 ${books.filter(x=>isDiary(x)&&!x.gone).length+1}`);for(const k of ['front','spine','back']){RWU(await composeFace(k,f[k],t));await new Promise(r=>setTimeout(r,20))}});
 newFaces=function(){const f=next||_nf();next=null;setTimeout(ahead,3000);return f};ahead()}
// the letters shown in Aa: the first look at them unpacked the fonts, 0.26 s
for(const f of ['NanumHandGrandpa','Galmuri11','BookMyeongjo'])I.add('font'+f,()=>f==='BookMyeongjo'&&RWLANG!=='ko'?null:document.fonts.load(`20px ${f}`,'가힣 Aa漢').catch(()=>window.RWLETTERS&&RWLETTERS.again(f)));
})();
