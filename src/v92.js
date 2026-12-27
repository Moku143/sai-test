
// ===== v139 — the cover is taken as a photograph, not as a frame of the preview =====
// 사용자(아이폰 카메라로 찍은 같은 책 사진과 앱 화면을 나란히 보냄): "거의 완벽하게 찍어도 인식을 못하네 확대도 할 필요 있나
//  찍은 사진에서 최대한 업스케일링이랑 보정해서 넣어야지".
// Until now the shutter kept a frame of the moving preview (the sharpest of five): a video picture — fewer pixels, more
// noise, flatter light than the phone's own photograph of the same book. Now:
//  1. The shutter asks the camera for a real still (ImageCapture.takePhoto, at up to 12 megapixels) and uses it when
//     it is no smaller than the frame and shows the same picture the same way up. If the phone has no such thing,
//     refuses, or takes too long, the frame is used as before. What happened is noted for the foot of 설정.
//  2. The straightened cover is evened out a little (whites that came out grey are taken back towards white, blacks
//     that came out grey towards black, never by much) and, when it came out small, enlarged to 1200 on its long side
//     and sharpened.
//  3. The cover camera has no zoom any more: with the still there are pixels to spare, and zooming the preview only
//     cut the frame down. (The barcode reader keeps its own.)
// None of this has been seen on a phone: every step falls back to what the app did before.
(()=>{
const S={note:''};
const limit=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('시간 초과')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
// A camera whose still could not be used twice running is not asked again for a week: each try costs the wait (and
// the shutter's sound) for nothing. A new build asks again.
const OFF='rw-still-off-'+(typeof SAI_VER==='string'?SAI_VER:''),WEEK=6048e5;
const offNow=()=>{try{const j=JSON.parse(localStorage.getItem(OFF)||'null');return !!(j&&j.n>=2&&Date.now()-j.t<WEEK)}catch(e){return false}};
const mark=ok=>{try{if(ok){localStorage.removeItem(OFF);return}const j=JSON.parse(localStorage.getItem(OFF)||'null')||{n:0,t:0};localStorage.setItem(OFF,JSON.stringify({n:(Date.now()-j.t<WEEK?j.n:0)+1,t:Date.now()}))}catch(e){}};

// The still is asked for as soon as the shutter is pressed (begin), while the sharpest frame is still being picked.
// Six seconds at most for the camera, nine in all with the reading of the photograph; after that the frame is what there is.
function begin(stream){const t0=performance.now();if(S.job){const old=S.job;S.job=null;old.then(r=>{if(r&&r.free&&!r.used)r.free()})}   // a still nobody came for is let go
  if(offNow())return Promise.resolve({err:'쉼'});if(S.busy)return Promise.resolve({err:'겹침'});S.busy=true;       // (v142: shot again at once while the last photograph is still being taken: that one goes without)
  return S.job=(async()=>{
    const track=stream&&stream.getVideoTracks&&stream.getVideoTracks()[0];if(!track||typeof ImageCapture!=='function')return {err:'없음'};
    const ic=new ImageCapture(track);let opt=null;
    try{const pc=await limit(ic.getPhotoCapabilities(),800),w=pc&&pc.imageWidth&&pc.imageWidth.max,h=pc&&pc.imageHeight&&pc.imageHeight.max;
      if(w>0&&h>0){const k=Math.min(1,4032/Math.max(w,h));opt={imageWidth:Math.round(w*k),imageHeight:Math.round(h*k)}}
      if(pc&&pc.fillLightMode&&pc.fillLightMode.includes&&pc.fillLightMode.includes('off')){opt=opt||{};opt.fillLightMode='off'}}catch(e){}     // no flash of its own: the torch button is the light
    const left=()=>Math.max(300,6000-(performance.now()-t0));      // (nobody waits for it any more since v142: it comes in behind)
    let blob=null;
    try{blob=await limit(opt?ic.takePhoto(opt):ic.takePhoto(),left())}catch(e){if(!opt||/시간 초과/.test(String(e&&e.message)))throw e;blob=await limit(ic.takePhoto(),left())}   // a size the camera will not give: once more without one
    if(!blob||!blob.size)throw new Error('빈 사진');
    const url=URL.createObjectURL(blob),img=new Image(),free=()=>{try{URL.revokeObjectURL(url)}catch(e){}try{img.removeAttribute('src')}catch(e){}};
    try{img.decoding='async';img.src=url;await limit(img.decode?img.decode():new Promise((r,j)=>{img.onload=r;img.onerror=j}),Math.max(600,9000-(performance.now()-t0)))}catch(e){free();throw e}
    if(!(img.naturalWidth>0&&img.naturalHeight>0)||img.naturalWidth*img.naturalHeight>25e6){free();throw new Error('크기 '+img.naturalWidth+'×'+img.naturalHeight)}
    return {img,free,ms:performance.now()-t0}})().catch(e=>({err:String(e&&e.message||e).slice(0,40)})).then(r=>{S.busy=false;return r})}

// --- how the frame lies in the still: both are made small and laid over each other ---
const halve=(src,w,h,long)=>{let c=src,cw=w,ch=h;while(Math.max(cw,ch)>long*2){const n=document.createElement('canvas');n.width=Math.max(1,cw>>1);n.height=Math.max(1,ch>>1);
    const g=n.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,cw,ch,0,0,n.width,n.height);if(c!==src)c.width=c.height=0;c=n;cw=n.width;ch=n.height}
  return {c,k:cw/w,own:c!==src,w:cw,h:ch}};
// the small still, turned by a quarter, a half or three quarters (clockwise)
const spin=(g,t,w,h)=>{if(t===90){g.translate(h,0);g.rotate(Math.PI/2)}else if(t===180){g.translate(w,h);g.rotate(Math.PI)}else if(t===270){g.translate(0,w);g.rotate(-Math.PI/2)}};
const turn=(sm,t)=>{if(!t)return sm;const c=document.createElement('canvas');c.width=t===180?sm.w:sm.h;c.height=t===180?sm.h:sm.w;const g=c.getContext('2d');spin(g,t,sm.w,sm.h);g.drawImage(sm.c,0,0,sm.w,sm.h);
  return {c,k:sm.k,own:true,w:c.width,h:c.height}};
const grey=(sm,x,y,w,h,tw,th)=>{const c=document.createElement('canvas');c.width=tw;c.height=th;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(sm.c,x*sm.k,y*sm.k,w*sm.k,h*sm.k,0,0,tw,th);const d=g.getImageData(0,0,tw,th).data,o=new Float32Array(tw*th);for(let i=0;i<tw*th;i++)o[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];c.width=c.height=0;return o};
// how alike two small pictures are (1: the same picture, whatever the exposure). Both too plain to tell: null. One
// plain and the other not (a still that came out black beside a frame that did not): not alike at all.
const alike=(a,b)=>{const n=a.length;let ma=0,mb=0;for(let i=0;i<n;i++){ma+=a[i];mb+=b[i]}ma/=n;mb/=n;let ab=0,aa=0,bb=0;
  for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;ab+=x*y;aa+=x*x;bb+=y*y}const pa=aa/n<9,pb=bb/n<9;return pa&&pb?null:pa||pb?0:ab/Math.sqrt(aa*bb)};
// The frame (A, vw × vh) laid on the still as it stands after a turn (B, pw × ph). The same shape: the same picture,
// larger. Another shape (a 4:3 still beside a 16:9 preview): one of the two holds the other, middle on middle.
const lay=(A,B,vw,vh,pw,ph)=>{const same=Math.abs(pw/ph-vw/vh)<=.02*(vw/vh),cands=same?[[pw/vw,ph/vh]]:[[Math.min(pw/vw,ph/vh)],[Math.max(pw/vw,ph/vh)]],got=[];
  for(const cd of cands){const sx=cd[0],sy=cd[1]||cd[0],ox=(pw-vw*sx)/2,oy=(ph-vh*sy)/2,fx0=Math.max(0,-ox/sx),fx1=Math.min(vw,(pw-ox)/sx),fy0=Math.max(0,-oy/sy),fy1=Math.min(vh,(ph-oy)/sy),fw=fx1-fx0,fh=fy1-fy0;
    if(fw<vw*.3||fh<vh*.3)continue;const tw=fw>=fh?64:Math.max(16,Math.round(64*fw/fh)),th=fw>=fh?Math.max(16,Math.round(64*fh/fw)):64;
    const c=alike(grey(A,fx0,fy0,fw,fh,tw,th),grey(B,ox+fx0*sx,oy+fy0*sy,fw*sx,fh*sy,tw,th));if(c!==null)got.push({sx,sy,ox,oy,c})}
  got.sort((a,b)=>b.c-a.c);return {same,pw,ph,best:got[0]||null,next:got[1]?got[1].c:-1,c:got[0]?got[0].c:0}};
// finish waits for the still and says which part of it to take. full: the frame that was kept; x0…y1: the part of it
// that is on the screen. Answers {draw(g,w,h): paints that part into a canvas, w,h: its size in the still,
// f: the same part in the frame (or null: the whole still is taken), done, fail(e): it could not be drawn after all}.
async function finish(job,full,x0,y0,x1,y1){return fit(job,full,x0,y0,x1,y1)}
async function fit(job,full,x0,y0,x1,y1){const vw=full.width,vh=full.height;S.note='영상 '+vw+'×'+vh;S.fit=null;let r=null;try{r=job?await job:null}catch(e){r={err:String(e&&e.message||e).slice(0,40)}}
  if(!r||r.err){const e=r?r.err:'?';S.note+=' · 원본사진 '+(e==='없음'?'없음':e==='쉼'?'쉼(앞서 두 번 못 씀)':e==='겹침'?'없음(앞 사진을 아직 찍는 중)':'실패('+e+')');if(e!=='없음'&&e!=='쉼'&&e!=='겹침')mark(false);return null}
  r.used=true;const iw=r.img.naturalWidth,ih=r.img.naturalHeight,what=' · 원본사진 '+iw+'×'+ih+' '+(r.ms/1000).toFixed(1)+'초',no=why=>{S.note+=what+' ('+why+')';r.free();mark(false);return null};
  if(!(iw*ih>=vw*vh*.9))return no('영상보다 작아 안 씀');      // the same size is still worth it: a photograph is cleaner than a frame of the preview
  // Which way up the still is: as the frame, unless laying them over each other says plainly that it is turned
  // (a camera that hands its photograph over on its side or upside down). Then it is turned back.
  const up=iw===ih||(iw<ih)===(vw<vh),tried=[];
  try{const A=halve(full,vw,vh,160),B=halve(r.img,iw,ih,160);
    for(const t of up?[0,180]:[90,270]){const Bt=turn(B,t),L=lay(A,Bt,vw,vh,t===90||t===270?ih:iw,t===90||t===270?iw:ih);L.t=t;tried.push(L);if(Bt.own&&Bt!==B)Bt.c.width=Bt.c.height=0}
    if(A.own)A.c.width=A.c.height=0;if(B.own)B.c.width=B.c.height=0}catch(e){tried.length=0}
  let P=null;
  if(up){const z=tried.find(x=>x.t===0)||{t:0,same:Math.abs(iw/ih-vw/vh)<=.02*(vw/vh),pw:iw,ph:ih,best:null,next:-1,c:0},f=tried.find(x=>x.t===180);P=f&&f.best&&f.c>=.8&&f.c>z.c+.2?f:z}
  else{const a=tried.slice().sort((p,q)=>q.c-p.c)[0],b=tried.find(x=>x!==a);if(a&&a.best&&a.c>=.8&&a.c>(b?b.c:0)+.2)P=a;else return no('영상과 방향이 달라 안 씀')}
  S.fit=P.best?+P.c.toFixed(2):null;const pw=P.pw,ph=P.ph;let M=null;
  if(P.same){if(P.best&&P.c<.5)return no('영상과 내용이 달라 안 씀');M=P.best||{sx:pw/vw,sy:ph/vh,ox:0,oy:0}}        // too plain to tell: the same shape is taken at its word
  else if(P.best&&P.c>=.8&&P.c-P.next>=.1)M=P.best;
  mark(true);const t=P.t,turned=t?' ('+(t===180?'뒤집힌':'누운')+' 사진을 돌려 씀)':'';
  const part=(X0,Y0,W,H,f)=>({w:W,h:H,f,done:r.free,fail:e=>{S.note+=' (그리지 못해 안 씀: '+String(e&&e.message||e).slice(0,30)+')';mark(false);r.free()},draw:(g,cw,ch)=>{g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.scale(cw/W,ch/H);g.translate(-X0,-Y0);spin(g,t,iw,ih);g.drawImage(r.img,0,0);g.restore()}});
  // the part that is on the screen, as far as the still holds it; when the two could not be laid over each other,
  // the whole still is searched: the book is in its middle, and nothing of it can be cut off that way
  const sx0=M?Math.max(0,M.ox+x0*M.sx):0,sy0=M?Math.max(0,M.oy+y0*M.sy):0,sx1=M?Math.min(pw,M.ox+x1*M.sx):0,sy1=M?Math.min(ph,M.oy+y1*M.sy):0;
  if(!M||sx1-sx0<pw*.2||sy1-sy0<ph*.2){S.note+=what+turned+' (모양이 달라 전체를 씀)';return part(0,0,pw,ph,null)}
  S.note+=what+turned+(P.same?'':' (모양이 달라 맞춰 씀)');
  return part(sx0,sy0,sx1-sx0,sy1-sy0,[(sx0-M.ox)/M.sx,(sy0-M.oy)/M.sy,(sx1-M.ox)/M.sx,(sy1-M.oy)/M.sy])}

// --- the finishing touches on the straightened cover ---
// Whites that came out grey are taken back towards white, and blacks that came out grey towards black — by a little.
// One curve for all three colours, so their balance is kept and no colour is pushed past full.
//  · lighter: only when a fair part of the cover (15%) is light and little coloured — paper that came out grey. A
//    cover that is dark or strongly coloured, with or without pale lettering, is left as the camera saw it: the
//    camera has already made it lighter than it is.
//  · darker: only when the cover holds something close to black (all three colours low); a pale cover is not given
//    blacks it never had, and what is taken off is the least of the three colours there, so none is emptied.
function tone(c){try{const w=c.width,h=c.height;if(w<24||h<24||w*h>12e6)return c;const g=c.getContext('2d',{willReadFrequently:true}),id=g.getImageData(0,0,w,h),d=id.data,H=new Uint32Array(256),HC=new Uint32Array(256),HN=new Uint32Array(256);
    const st=Math.max(1,Math.round(Math.sqrt(w*h/120000))),mx=Math.round(w*.03),my=Math.round(h*.03);let n=0;
    for(let y=my;y<h-my;y+=st)for(let x=mx;x<w-mx;x+=st){const o=(y*w+x)*4;H[(.299*d[o]+.587*d[o+1]+.114*d[o+2])|0]++;HC[Math.max(d[o],d[o+1],d[o+2])]++;HN[Math.min(d[o],d[o+1],d[o+2])]++;n++}
    if(n<200)return c;const pct=(T,p)=>{let a=0;for(let i=0;i<256;i++){a+=T[i];if(a>=n*p)return i}return 255},hi=pct(H,.995),hiC=pct(HC,.995),loC=pct(HC,.005),loN=pct(HN,.005);
    let paper=0;for(let y=my;y<h-my;y+=st)for(let x=mx;x<w-mx;x+=st){const o=(y*w+x)*4;if(.299*d[o]+.587*d[o+1]+.114*d[o+2]<.8*hi)continue;const a=Math.max(d[o],d[o+1],d[o+2]),z=Math.min(d[o],d[o+1],d[o+2]);if((a-z)<=.35*a)paper++}
    const b=loC<=40?loN*.8:0,s=hi>=140&&paper>=n*.15?Math.min(1.35,250/Math.max(1,hiC-b)):1;tone.last={hi,hiC,loC,paper:+(paper/n).toFixed(2),b:+b.toFixed(1),s:+s.toFixed(2)};
    if(s<1.03&&b<4)return c;const L=new Uint8ClampedArray(256);for(let i=0;i<256;i++)L[i]=Math.round((i-b)*Math.max(1,s));
    for(let i=0;i<d.length;i+=4){d[i]=L[d[i]];d[i+1]=L[d[i+1]];d[i+2]=L[d[i+2]]}g.putImageData(id,0,0)}catch(e){}return c}
// a small cover is enlarged once, smoothly, and its edges are brought back (unsharp mask)
function grow(c,want){try{const long=Math.max(c.width,c.height);if(long>=want||long<240)return c;const k=Math.min(2,want/long),o=document.createElement('canvas');o.width=Math.round(c.width*k);o.height=Math.round(c.height*k);
    const g=o.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);
    const w=o.width,h=o.height,id=g.getImageData(0,0,w,h),d=id.data,s=new Uint8ClampedArray(d),W4=w*4,amt=.35+.25*(k-1);
    for(let y=1;y<h-1;y++){let p=y*W4+4;for(let x=1;x<w-1;x++,p+=4)for(let ch=0;ch<3;ch++){const i=p+ch,bl=(s[i-W4-4]+2*s[i-W4]+s[i-W4+4]+2*s[i-4]+4*s[i]+2*s[i+4]+s[i+W4-4]+2*s[i+W4]+s[i+W4+4])*.0625;d[i]=s[i]+amt*(s[i]-bl)}}
    g.putImageData(id,0,0);grow.last=+k.toFixed(2);c.width=c.height=0;return o}catch(e){return c}}
window.RWSTILL={begin,finish,tone,grow,get grown(){return grow.last||0},get note(){return S.note},get fit(){return S.fit}};

// every straightened face goes through it last: after the corners, the glare and the light
if(typeof warpOrCrop==='function'){const _w=warpOrCrop;warpOrCrop=function(full,q,maxSide){let out=_w.apply(this,arguments);
  try{if(out&&out.width>8){grow.last=0;if(maxSide===1200)out=grow(out,1200);tone(out);
      // what was kept, added to the line about this shot at the foot of 설정
      const j=JSON.parse(localStorage.getItem('rw-lastshot')||'null');if(j&&Date.now()-j.t<3e5&&!/ · 저장 /.test(j.m)){j.m=(j.m+' · 저장 '+out.width+'×'+out.height+(grow.last?' ('+grow.last+'배로 키움)':'')).slice(0,460);localStorage.setItem('rw-lastshot',JSON.stringify(j))}}}
  catch(e){window.RWERR&&RWERR('tone',e)}return out}}

// ===== v140 — a reflection is no longer painted over =====
// 사용자(켜고 끈 그림을 보고): "꺼줘".
// The step that mended a burnt-out patch (deglareCV) took the white of a reflection, with the glow round it, and
// filled it with the colours beside it. On a real reflection that left a grey patch where the white one was (what was
// under the light cannot be brought back), and a moon or a lamp printed on a dark cover, with its own glow, was taken
// for a reflection and smeared the same way — on every retake. So the photograph is kept as it was taken; the corner
// screen still says when light has burnt a patch out and that another angle gives a cleaner picture. The older
// soft-knee step (used only when OpenCV is not there) dimmed whites too, and goes with it.
// (window.RW_DEGLARE=true brings both back.)
if(typeof deglareCV==='function'){const _cv=deglareCV;deglareCV=function(c){return window.RW_DEGLARE===true?_cv.apply(this,arguments):c}}
if(typeof deglare==='function'){const _dg=deglare;deglare=function(c){return window.RW_DEGLARE===true?_dg.apply(this,arguments):c}}
})();
