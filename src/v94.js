// ===== v142 — finding the book on the photo that was just taken, and laying it flat =====
// What was wrong (the reader's eight photos, run through 0.9.51 as they are):
//  · a spine in a hand: the phone's cut-out gives the hand, the sleeve and the book as ONE shape; the outline went round all of it;
//  · a cover: our own net took the panel printed on the cover for the book (four out of four);
//  · both looked only at the middle strip of the photo that a tall screen shows.
// Now the whole photo is looked at. Our net (taught again on drawn scenes of books held in hands, with panels printed on their
// covers) says roughly where the book is; the four edges are then read off the photo itself (src/v93.js). For a cover the
// phone's cut-out is asked at the same time, as a second opinion: it settles whether something bigger lies round the shape
// that was found. OpenCV is no longer needed on this way (it took a second to start, in the middle of aiming).
(()=>{
const G=typeof window!=='undefined'?window:globalThis;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const area=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
// ---------- a mask to four corners ----------
// the piece of the mask under a point; if none is there, the fair-sized piece nearest to it
function piece(mask,W,H,cx,cy){const N=W*H,lab=new Int32Array(N),st=new Int32Array(N);let n=0;const info=[null];
  for(let i=0;i<N;i++){if(!mask[i]||lab[i])continue;n++;let sp=0,c=0,sx=0,sy=0;st[sp++]=i;lab[i]=n;while(sp){const j=st[--sp],x=j%W,y=(j/W)|0;c++;sx+=x;sy+=y;if(x>0&&mask[j-1]&&!lab[j-1]){lab[j-1]=n;st[sp++]=j-1}if(x<W-1&&mask[j+1]&&!lab[j+1]){lab[j+1]=n;st[sp++]=j+1}if(y>0&&mask[j-W]&&!lab[j-W]){lab[j-W]=n;st[sp++]=j-W}if(y<H-1&&mask[j+W]&&!lab[j+W]){lab[j+W]=n;st[sp++]=j+W}}info.push({c,x:sx/c,y:sy/c})}
  if(!n)return null;let k=lab[Math.min(H-1,Math.max(0,cy|0))*W+Math.min(W-1,Math.max(0,cx|0))],big=0;for(let i=1;i<=n;i++)if(info[i].c>big)big=info[i].c;
  if(!k||info[k].c<big*.2){let bd=1e18;k=0;for(let i=1;i<=n;i++){if(info[i].c<big*.2)continue;const d=(info[i].x-cx)**2+(info[i].y-cy)**2;if(d<bd){bd=d;k=i}}}
  const out=new Uint8Array(N);for(let i=0;i<N;i++)if(lab[i]===k)out[i]=1;return {m:out,n:info[k].c}}
// its outline → the smallest box round it → each side moved onto the straight line most of the outline there lies on
function quadOf(m,W,H){const P=[];for(let y=0;y<H;y++){let a=-1,b=-1;for(let x=0,o=y*W;x<W;x++)if(m[o+x]){if(a<0)a=x;b=x}if(a>=0)P.push([a,y+.5],[b+1,y+.5])}
  for(let x=0;x<W;x++){let a=-1,b=-1;for(let y=0;y<H;y++)if(m[y*W+x]){if(a<0)a=y;b=y}if(a>=0)P.push([x+.5,a],[x+.5,b+1])}if(P.length<16)return null;
  const S=P.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of S){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=S.length-1;i>=0;i--){const p=S[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  const hull=lo.slice(0,-1).concat(up.slice(0,-1));if(hull.length<3)return null;let best=null;
  for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length],l=dist(a,b);if(l<1e-6)continue;const ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of hull){const u=p[0]*ux+p[1]*uy,v=-p[0]*uy+p[1]*ux;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,ux,uy,u0,u1,v0,v1}}
  const {ux,uy,u0,u1,v0,v1}=best,pt=(u,v)=>[u*ux-v*uy,u*uy+v*ux];let box=[pt(u0,v0),pt(u1,v0),pt(u1,v1),pt(u0,v1)];
  const L=box.map((a,i)=>{const b=box[(i+1)%4],l=dist(a,b)||1;return {a,x:(b[0]-a[0])/l,y:(b[1]-a[1])/l,l}}),mine=[[],[],[],[]];
  for(const p of P){let bi=0,bd=1e18;for(let i=0;i<4;i++){const s=L[i],t=Math.max(0,Math.min(s.l,(p[0]-s.a[0])*s.x+(p[1]-s.a[1])*s.y)),d=(p[0]-s.a[0]-s.x*t)**2+(p[1]-s.a[1]-s.y*t)**2;if(d<bd){bd=d;bi=i}}mine[bi].push(p)}
  const F=L.map((s,i)=>{const across=L[(i+1)%4].l,band=Math.max(2,Math.min(.1*across+1,.12*s.l+1));let q=mine[i].filter(p=>{const t=((p[0]-s.a[0])*s.x+(p[1]-s.a[1])*s.y)/s.l;return t>.04&&t<.96&&Math.abs(-(p[0]-s.a[0])*s.y+(p[1]-s.a[1])*s.x)<=band});if(q.length<6)return {p:s.a,d:[s.x,s.y]};
    let w=q.map(()=>1),r=null;for(let it=0;it<8;it++){let sw=0,mx=0,my=0;q.forEach((p,j)=>{sw+=w[j];mx+=w[j]*p[0];my+=w[j]*p[1]});mx/=sw;my/=sw;let xx=0,xy=0,yy=0;q.forEach((p,j)=>{const a=p[0]-mx,b=p[1]-my;xx+=w[j]*a*a;xy+=w[j]*a*b;yy+=w[j]*b*b});const th=.5*Math.atan2(2*xy,xx-yy);let dx=Math.cos(th),dy=Math.sin(th);if(dx*s.x+dy*s.y<0){dx=-dx;dy=-dy}if(Math.abs(dx*s.x+dy*s.y)<.9)return {p:s.a,d:[s.x,s.y]};r={p:[mx,my],d:[dx,dy]};w=q.map(p=>{const e=Math.abs(-(p[0]-mx)*dy+(p[1]-my)*dx);return e<.7?1:.7/e})}return r});
  const X=(a,b)=>{const den=a.d[0]*b.d[1]-a.d[1]*b.d[0];if(Math.abs(den)<1e-6)return null;const t=((b.p[0]-a.p[0])*b.d[1]-(b.p[1]-a.p[1])*b.d[0])/den;return [a.p[0]+a.d[0]*t,a.p[1]+a.d[1]*t]};
  const q=[0,1,2,3].map(i=>X(F[(i+3)%4],F[i]));if(q.some(p=>!p)||area(q)<area(box)*.6||area(q)>area(box)*1.15)return order(box);return order(q)}
const order=q=>{const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,s=q.slice().sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));let k=0;for(let i=1;i<4;i++)if(s[i][0]+s[i][1]<s[k][0]+s[k][1])k=i;return s.slice(k).concat(s.slice(0,k))};
// ---------- the picture's pixels, once, at the size the edges are read at ----------
function pixels(c,long){const k=Math.min(1,long/Math.max(c.width,c.height)),W=Math.max(8,Math.round(c.width*k)),H=Math.max(8,Math.round(c.height*k)),s=document.createElement('canvas');s.width=W;s.height=H;const g=s.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);const d=g.getImageData(0,0,W,H).data;s.width=s.height=0;return {d,W,H}}
// the edges read from a first guess (normalized corners); a second look when the first moved a good way
function settle(P,q,reach,ends,edges){const A=q.map(p=>[p.x*P.W,p.y*P.H]);let r=G.RWSNAP.snap(P.d,P.W,P.H,A,{reach:reach||1,ends:ends||1,edges});if(!r.q)return null;
  if(r.alt&&!(r.sc>1.5&&r.low>.8)&&r.alt.sc>r.sc-.2){const z=G.RWSNAP.snap(P.d,P.W,P.H,r.alt.q,{reach:.7,edges});if(z.q&&z.sc>r.sc+.03)r=Object.assign(z,{move:Math.max(z.move,...z.q.map((p,i)=>dist(p,A[i])/(P.W+P.H)))})}       // (a line reads differently when the look is centred on it)
  if(r.move>.03){const z=G.RWSNAP.snap(P.d,P.W,P.H,r.q,{reach:.8,edges});if(z.q&&z.sc>=r.sc-.03)r=z}
  return {q:r.q.map(p=>({x:p[0]/P.W,y:p[1]/P.H})),sc:r.sc,low:r.low,cov:r.cov,move:r.move}}
// How much a shape can be trusted, by its edges alone: 0 … about 2
const worthOf=z=>z?z.sc+.35*z.low:0;
// The first guess can stop at a line printed across the book, or run on past its foot — further than the edge reader looks.
// So unless the first reading is plainly good, it is read again with a longer reach on a small copy of the photo (a few
// hundredths of a second each time): a spine's ends far in and out along it, then with either side moved to the next edge; a
// cover from a little outside, and with each side out. The four edges that go together best win; a shape far from the first
// guess has to be better by more. The winner is read once more at full size.
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
// which sides of a shape stand on the photo's own edge
const onEdge=q=>[0,1,2,3].map(i=>{const a=q[i],b=q[(i+1)%4];return [p=>p.x<.016,p=>p.x>.984,p=>p.y<.012,p=>p.y>.988].some(f=>f(a)&&f(b))});
function around(src,P,q,first,mode){const S=pixels(src,820),w=(len2(q[0],q[1],S)+len2(q[3],q[2],S))/2,h=(len2(q[0],q[3],S)+len2(q[1],q[2],S))/2,thin=Math.min(w,h)/Math.max(w,h)<.3,tall=h>=w;
  // e: how far each side goes out (+) or in (−), as a share of the book's size that way: top, right, bottom, left
  const moved=e=>{const l=[mix(q[0],q[1],-e[3]),mix(q[0],q[1],1+e[1]),mix(q[3],q[2],1+e[1]),mix(q[3],q[2],-e[3])];return [mix(l[0],l[3],-e[0]),mix(l[1],l[2],-e[0]),mix(l[1],l[2],1+e[2]),mix(l[0],l[3],1+e[2])]};
  const base=settle(S,q),got=[],seen=[];const put=(z,own)=>{if(!z||z.low<.2||z.q.some(p=>p.x<-.02||p.x>1.02||p.y<-.02||p.y>1.02)||seen.some(s=>s.every((p,i)=>len2(p,z.q[i],S)<5)))return;seen.push(z.q);const far=own?0:Math.max(...z.q.map((p,i)=>len2(p,q[i],S)))/Math.max(w,h);got.push({z,far,v:worthOf(z)-.22*far})};put(base,true);
  const off=onEdge(q);           // (a side moved out to the photo's edge is no side)
  const go=(e,r,ends)=>put(settle(S,moved(e),r,ends,off)),side=(a,b)=>tall?[0,a,0,b]:[a,0,b,0];
  if(thin){go([0,0,0,0],1,3);go([0,0,0,0],1,7);for(const s of [.45,-.3]){go(side(s,0),1,4);go(side(0,s),1,4)}}
  else{go([0,0,0,0],2.2);go([.1,.1,.1,.1],1.8);for(const t of [[.17,0,0,0],[0,.17,0,0],[0,0,.17,0],[0,0,0,.17]])go(t,1)}
  if(!got.length)return first;got.sort((a,b)=>b.v-a.v);let out=first,v=worthOf(first);
  for(const g of got.slice(0,2)){if(g.v<v-.05||(first&&first.q.every((p,i)=>len2(p,g.z.q[i],S)<4)))continue;const z=settle(P,g.z.q,.7,1,off);if(z&&worthOf(z)-.22*g.far>v+.05){out=z;v=worthOf(z)-.22*g.far}}return out}
const len2=(a,b,S)=>Math.hypot((a.x-b.x)*S.W,(a.y-b.y)*S.H);
const good=z=>z&&z.sc>=1.5&&z.low>=.8;
// ---------- our net ----------
const r32=v=>Math.max(32,Math.round(v/32)*32);
function sizeFor(mode,w,h){const long=mode==='spine'?640:512,k=long/Math.max(w,h),a=Math.max(Math.round(long*.5),w*k),b=Math.max(Math.round(long*.5),h*k);return [r32(b),r32(a)]}
// every book the net sees, the likeliest to be meant first (it is aimed at: near the middle, or where the reader tapped)
function ranked(r,mode,at){const {lb,keep}=r,p=at||{x:.5,y:.5};return keep.map(inst=>{const x0=(inst.x0-lb.px)/lb.k/lb.sw,x1=(inst.x1-lb.px)/lb.k/lb.sw,y0=(inst.y0-lb.py)/lb.k/lb.sh,y1=(inst.y1-lb.py)/lb.k/lb.sh,inside=p.x>=x0-.015&&p.x<=x1+.015&&p.y>=y0-.01&&p.y<=y1+.01,dx=Math.max(x0-p.x,0,p.x-x1),dy=Math.max(y0-p.y,0,p.y-y1),d=Math.hypot(dx,dy)+.25*Math.hypot((x0+x1)/2-p.x,(y0+y1)/2-p.y),big=mode==='spine'?Math.max(y1-y0,x1-x0):Math.sqrt(Math.max(0,(x1-x0)*(y1-y0)));
    return {inst,x0,y0,x1,y1,inside,s:inst.conf*(inside?at?4:1.25:1)*Math.exp(-((d/.3)**2))*Math.min(1,.3+big)}}).sort((a,b)=>b.s-a.s)}
function shape(r,c,all){const {lb,W,H}=r,m=ynetMask(r,c.inst);let u=c;                       // pieces of one book (a spine cut in two by its band) are joined
  for(const o of all){if(o===c||o.inst.conf<.25)continue;const ov=Math.min(o.x1,u.x1)-Math.max(o.x0,u.x0),a=Math.min(o.x1-o.x0,u.x1-u.x0),b=Math.max(o.x1-o.x0,u.x1-u.x0),gap=Math.max(o.y0,u.y0)-Math.min(o.y1,u.y1),n={x0:Math.min(u.x0,o.x0),y0:Math.min(u.y0,o.y0),x1:Math.max(u.x1,o.x1),y1:Math.max(u.y1,o.y1)};
    if(!(ov>.7*a&&b<1.6*a&&gap<.04&&gap>-.1))continue;if(r.mode!=='spine'&&(n.y1-n.y0)*lb.sh/Math.max(1,(n.x1-n.x0)*lb.sw)>1.75)continue;const z=ynetMask(r,o.inst);for(let i=0;i<z.length;i++)if(z[i])m[i]=255;u=n}
  const pc=piece(m,W,H,lb.px+(c.x0+c.x1)/2*lb.nw,lb.py+(c.y0+c.y1)/2*lb.nh);if(!pc||pc.n<30)return null;const q=quadOf(pc.m,W,H);if(!q)return null;
  return q.map(([x,y])=>({x:(x-lb.px)/lb.k/lb.sw,y:(y-lb.py)/lb.k/lb.sh}))}
const box=(q)=>{const x=q.map(p=>p.x),y=q.map(p=>p.y);return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y)}};
const clip=q=>q.map(p=>({x:Math.max(0,Math.min(1,p.x)),y:Math.max(0,Math.min(1,p.y))}));
// how much of a narrow band just outside a shape belongs to what the phone cut out: next to all of it means the shape
// is something printed on the thing that was cut out, not the thing itself
function ringed(M,q){const cx=q.reduce((s,p)=>s+p.x,0)/4,cy=q.reduce((s,p)=>s+p.y,0)/4,side=[];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];let on=0,n=0;for(let t=.08;t<=.92;t+=.04){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,k=1.045;const X=((cx+(x-cx)*k)*M.w)|0,Y=((cy+(y-cy)*k)*M.h)|0;n++;if(X>=0&&Y>=0&&X<M.w&&Y<M.h&&M.m[Y*M.w+X])on++}side.push(on/n)}return side}
// how well a shape's four sides run along the edge of the cut-out: at each place the thing just inside, nothing just outside
// (a hand or an arm goes past a side in places; a panel printed on a cover has the cover going on past ALL of a side)
function along(M,q){const cx=q.reduce((s,p)=>s+p.x,0)/4,cy=q.reduce((s,p)=>s+p.y,0)/4,on=(x,y)=>{const X=(x*M.w)|0,Y=(y*M.h)|0;return X>=0&&Y>=0&&X<M.w&&Y<M.h&&M.m[Y*M.w+X]?1:0};let sum=0,low=1;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];let g=0,n=0;for(let t=.06;t<=.94;t+=.04){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;n++;if(on(cx+(x-cx)*.96,cy+(y-cy)*.96)&&!on(cx+(x-cx)*1.045,cy+(y-cy)*1.045))g++}g/=n;sum+=g;if(g<low)low=g}
  // the corners: a side runs along the cut-out's edge right up to its end and not past it. Past it: the end is a line printed
  // across the cover; not up to it: the end lies beyond the book, on the hand
  let c=0,m=0;for(let i=0;i<4;i++)for(const [e,b,s] of [[q[(i+1)%4],q[i],q[(i+3)%4]],[q[i],q[(i+1)%4],q[(i+2)%4]]]){const dx=e.x-b.x,dy=e.y-b.y,wx=(s.x-b.x)*.04,wy=(s.y-b.y)*.04,run=(t0,t1)=>{let g=0,n=0;for(let t=t0;t<=t1+1e-6;t+=.01){const x=b.x+dx*t,y=b.y+dy*t;if(x<.01||x>.99||y<.01||y>.99)continue;n++;if(on(x+wx,y+wy)&&!on(x-wx,y-wy))g++}return n?g/n:-1},a=run(1.025,1.085),z=run(.925,.975);if(z<0)continue;m++;c+=z-(a<0?0:a)}
  return {all:sum/4,low,ends:m?c/m:0}}
// the sides past which the cut-out goes on, moved out to where it ends
function grown(M,q){const asp=M.w/M.h,P=q.map(p=>[p.x*asp,p.y]),cx=P.reduce((s,p)=>s+p[0],0)/4,cy=P.reduce((s,p)=>s+p[1],0)/4,on=(x,y)=>{const X=(x/asp*M.w)|0,Y=(y*M.h)|0;return X>=0&&Y>=0&&X<M.w&&Y<M.h&&M.m[Y*M.w+X]?1:0};
  const S=[0,1,2,3].map(i=>{const a=P[i],b=P[(i+1)%4],l=dist(a,b)||1,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;let nx=dy,ny=-dx;if((cx-a[0])*nx+(cy-a[1])*ny>0){nx=-nx;ny=-ny}return {a,l,dx,dy,nx,ny,d:0}});const share=(s,d)=>{let g=0,n=0;for(let t=.06;t<=.94;t+=.04){n++;g+=on(s.a[0]+s.dx*s.l*t+s.nx*d,s.a[1]+s.dy*s.l*t+s.ny*d)}return g/n};
  let moved=0;for(const s of S){if(share(s,.012)<.8)continue;let d=.012;while(d<.6&&share(s,d)>=.62)d+=.004;s.d=d-.002;moved++}if(!moved)return null;
  const X=(a,b)=>{const den=a.dx*b.dy-a.dy*b.dx;if(Math.abs(den)<1e-6)return null;const ax=a.a[0]+a.nx*a.d,ay=a.a[1]+a.ny*a.d,bx=b.a[0]+b.nx*b.d,by=b.a[1]+b.ny*b.d,t=((bx-ax)*b.dy-(by-ay)*b.dx)/den;return {x:(ax+a.dx*t)/asp,y:ay+a.dy*t}},z=[0,1,2,3].map(i=>X(S[(i+3)%4],S[i]));return z.every(Boolean)?z:null}
// ---------- the phone's cut-out ----------
const call=G.Capacitor&&G.Capacitor.nativePromise;let can=call?null:false;if(call)call('BookScan','subject',{}).then(r=>{can=!!(r&&r.native)},()=>{can=false});
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function subject(view){if(!can)return null;const t0=performance.now(),k=Math.min(1,1024/Math.max(view.width,view.height)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(view.width*k));c.height=Math.max(8,Math.round(view.height*k));c.getContext('2d').drawImage(view,0,0,c.width,c.height);const url=c.toDataURL('image/jpeg',.85);c.width=c.height=0;
  const r=await call('BookScan','subject',{image:url}),o={ms:Math.round(performance.now()-t0),n:r&&r.masks?r.masks.length:0,err:r&&r.error||'',m:null};if(!r||!r.masks||!r.masks.length||!(r.w>8&&r.h>8))return o;const W=r.w,H=r.h,cand=[];
  for(const b of r.masks){let u;try{u=b64(b)}catch(e){continue}if(u.length!==W*H)continue;let n=0,mid=0;for(let i=0;i<u.length;i++)if(u[i])n++;if(n<W*H*.015)continue;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(u[((H/2+y*3)|0)*W+((W/2+x*3)|0)])mid++;cand.push({u,n,mid})}
  if(!cand.length)return o;cand.sort((a,b)=>(b.mid>40)-(a.mid>40)||b.n-a.n);o.m=cand[0].u;o.w=W;o.h=H;o.share=cand[0].n/(W*H);return o}
// a cover from the cut-out: the four straight sides of it, a hand left out (src/v91.js)
function fromSubject(o,P){if(!o||!o.m||!G.RWQUAD)return null;const W=o.w,H=o.h,pc=piece(o.m,W,H,W/2,H/2);if(!pc)return null;const q0=quadOf(pc.m,W,H);if(!q0)return null;let f=null;
  try{const rgb=new Uint8ClampedArray(W*H*4),kx=P.W/W,ky=P.H/H;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(Math.min(P.H-1,((y+.5)*ky)|0)*P.W+Math.min(P.W-1,((x+.5)*kx)|0))*4,j=(y*W+x)*4;rgb[j]=P.d[i];rgb[j+1]=P.d[i+1];rgb[j+2]=P.d[i+2];rgb[j+3]=255}f=G.RWQUAD.fit(pc.m,W,H,rgb,q0)}catch(e){G.RWERR&&RWERR('quad',e)}
  o.fix=f?f.why+(f.how?' ('+f.how+')':''):'';const q=f&&f.q?f.q:q0,fill=pc.n/Math.max(1,area(q0));if(!(f&&f.q)&&!(fill>.8&&fill<1.2))return null;return order(q).map(p=>({x:p[0]/W,y:p[1]/H}))}
// a hair inside the edges that were read ("거기서 조금만 더 안쪽으로 픽셀 잡아서"): no rim of table, hand or neighbour comes along.
// Six thousandths of the face, never less than a pixel and a half of a photo 2016 long
function inward(q,w,h){const k=Math.max(w,h)/2016,P=q.map(p=>[p.x*w,p.y*h]),W=(dist(P[0],P[1])+dist(P[3],P[2]))/2,H=(dist(P[0],P[3])+dist(P[1],P[2]))/2,cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cy=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4;
  const L=[0,1,2,3].map(i=>{const a=P[i],b=P[(i+1)%4],l=dist(a,b)||1,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;let nx=-dy,ny=dx;if((cx-a[0])*nx+(cy-a[1])*ny<0){nx=-nx;ny=-ny}const d=Math.min((i%2?W:H)*.12,Math.max(1.5*k,Math.min(8*k,(i%2?W:H)*.006)));return [a[0]+nx*d,a[1]+ny*d,dx,dy]});
  const X=(a,b)=>{const den=a[2]*b[3]-a[3]*b[2];if(Math.abs(den)<1e-9)return null;const t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/den;return {x:(a[0]+a[2]*t)/w,y:(a[1]+a[3]*t)/h}},z=[0,1,2,3].map(i=>X(L[(i+3)%4],L[i]));return z.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))?z:q}
const limit=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
// ---------- the search ----------
// view: the photo on a canvas; o.full: the same photo with more pixels, if there is one; o.at: a place the reader tapped.
// → {q (normalized corners, or null), others (outlines of other books seen), how, …}
async function find(view,mode,o){o=o||{};const t0=performance.now(),spine=mode==='spine',L={mode,w:view.width,h:view.height},T=[];const lap=k=>T.push(k+' '+Math.round(performance.now()-t0));
  const src=o.full&&Math.max(o.full.width,o.full.height)>Math.max(view.width,view.height)?o.full:view,P=pixels(src,2016);lap('px');
  const sub=!spine&&can?subject(view).catch(e=>({err:String(e&&e.message||e).slice(0,60),n:0})):null;                                         // works away on its own while our net runs
  let net=null,r=null,others=[];
  try{if(!(typeof ynetOK==='function')||ynetOK()){if(!YNET.sess)await ynetLoad();lap('load');YNET.size[mode]=sizeFor(mode,view.width,view.height);r=await ynetRun(view,mode);r.mode=mode;lap('net');const R=ranked(r,mode,o.at);L.n=R.length;
      for(const c of R.slice(0,2)){if(net&&c.s<net.s*.55)break;const q=shape(r,c,R);if(!q)continue;const b=box(q);if(spine?(Math.max(b.w,b.h)<.16):(b.w<.12||b.h<.12))continue;let z=settle(P,q);if(!good(z)&&!sub){z=around(src,P,q,z,mode);lap('round')}const got={q0:q,q:z&&z.low>.22?z.q:clip(q),z,conf:c.inst.conf,s:c.s,c,how:z&&z.low>.22?'모델+변':'모델'};if(!net||(got.z&&net.z&&got.z.sc>net.z.sc+.35&&c.inside>=net.c.inside))net=got}
      others=R.filter(c=>(!net||c!==net.c)&&c.inst.conf>.45).slice(0,5).map(c=>({x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1,c}));lap('edges')}}
  catch(e){L.neterr=String(e&&e.message||e).slice(0,60);G.RWERR&&RWERR('net',e)}
  const sure=net&&net.conf>=.5&&net.z&&net.z.low>=.5;let pick=net,s=null;
  // the cut-out is only a second opinion: every shape in question is measured against the photo's edges AND against it.
  // Asked when a whole side of what our net found has the thing going on past it, or when our net was not sure
  if(sub){s=await limit(sub,sure?900:3500);lap('cut');if(s){L.sub={ms:s.ms,n:s.n,err:s.err,share:s.share&&+s.share.toFixed(2)};if(s.m){const ring=net?ringed(s,net.q):null,open=ring?ring.filter(v=>v>.8).length:4;if(ring)L.ring=ring.map(v=>+v.toFixed(2)).join('/');
      const ne=net?onEdge(net.q0):null,worth=c=>{const m=along(s,c.q);c.m=m;return (ne?-.35*onEdge(c.q).filter((v,i)=>v&&!ne[i]).length:0)+(c.z?c.z.sc+.35*c.z.low:.2)+1.5*m.all+.5*m.low+m.ends},C=[];if(net)C.push(net);
      if(!sure||open){const add=(q,how,reach,edges)=>{if(!q)return;const z=settle(P,clip(q),reach,1,edges),ok=z&&z.low>.22;C.push({q:ok?z.q:clip(q),z:ok?z:null,how:ok?how+'+변':how})},own=fromSubject(s,P);add(own,'누끼');add(own,'누끼 가까이',.3);if(net&&open)add(grown(s,net.q),'넓힘',1.4,ne)}
      let bw=-1;for(const c of C){const w=worth(c);c.w=w;if(w>bw+(c===net?0:.02)){bw=w;pick=c}}L.sub.fix=s.fix;L.pick=C.map(c=>c.how+' '+c.w.toFixed(2)+(find.dbg?' ['+[c.z&&c.z.sc,c.z&&c.z.low,c.m.all,c.m.low,c.m.ends].map(v=>v===null||v===undefined?'-':(+v).toFixed(2)).join(' ')+']':'')).join(', ')}}}
  // (with the cut-out to go by, the wider look round is only taken when that has not settled it)
  if(sub&&net&&pick===net&&!good(net.z)&&!(s&&s.m)){const z=around(src,P,net.q0,net.z,mode);lap('round');if(z&&z!==net.z){net.q=z.q;net.z=z;net.how='모델+변'}}
  let q=pick&&pick.q;if(q){q=clip(q);const b=box(q);if(b.w<.01||b.h<.01)q=null;if(pick===net&&!net.z&&net.conf<.35){q=null;L.weak=1}}       // (a faint guess with no edges to back it: better to say that nothing was found)
  L.how=pick?pick.how:'없음';if(net)L.conf=+net.conf.toFixed(2);if(pick&&pick.z){L.sc=pick.z.sc;L.low=pick.z.low;L.move=pick.z.move}L.ms=Math.round(performance.now()-t0);L.T=T.join(', ');find.last=L;
  return {q,others,how:L.how,conf:net?net.conf:0,L,run:r}}
// another book of the same photo, tapped: its corners without running the net again
function other(run,view,full,mode,at){if(!run)return null;const R=ranked(run,mode,at);if(!R.length)return null;const c=R[0];if(!c.inside)return null;const q=shape(run,c,R);if(!q)return null;const P=pixels(full||view,2016),z=settle(P,q);return z&&z.low>.22?clip(z.q):clip(q)}
// ---------- laying the face flat ----------
// The part of the picture the four corners hold, brought to about the size wanted by the browser's own (area-true) scaling,
// then every pixel of the flat face looked up in it.
function flat(full,q,maxSide){const W=full.width,H=full.height,P=q.map(p=>[p.x*W,p.y*H]),tw=(dist(P[0],P[1])+dist(P[3],P[2]))/2,th=(dist(P[0],P[3])+dist(P[1],P[2]))/2,k=Math.min(1,maxSide/Math.max(tw,th)),ow=Math.max(8,Math.round(tw*k)),oh=Math.max(8,Math.round(th*k));
  const x0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[0])))-2),y0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[1])))-2),x1=Math.min(W,Math.ceil(Math.max(...P.map(p=>p[0])))+2),y1=Math.min(H,Math.ceil(Math.max(...P.map(p=>p[1])))+2),ks=Math.min(1,k*1.35),sw=Math.max(2,Math.round((x1-x0)*ks)),sh=Math.max(2,Math.round((y1-y0)*ks));
  const c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(full,x0,y0,x1-x0,y1-y0,0,0,sw,sh);const S=g.getImageData(0,0,sw,sh).data;c.width=c.height=0;
  const fx=sw/(x1-x0),fy=sh/(y1-y0),Q=P.map(p=>[(p[0]-x0)*fx,(p[1]-y0)*fy]),h=homography([[0,0],[ow,0],[ow,oh],[0,oh]],Q);if(!h)return null;
  const out=document.createElement('canvas');out.width=ow;out.height=oh;const og=out.getContext('2d',{willReadFrequently:true}),im=og.createImageData(ow,oh),D=im.data,mx=sw-1.001,my=sh-1.001;let o=0;
  for(let y=0;y<oh;y++){const Y=y+.5;let a=h[0]*.5+h[1]*Y+h[2],b=h[3]*.5+h[4]*Y+h[5],w=h[6]*.5+h[7]*Y+1;for(let x=0;x<ow;x++,o+=4,a+=h[0],b+=h[3],w+=h[6]){let u=a/w-.5,v=b/w-.5;u=u<0?0:u>mx?mx:u;v=v<0?0:v>my?my:v;const X=u|0,Z=v|0,p=u-X,q=v-Z,i=(Z*sw+X)*4,j=i+sw*4,A=(1-p)*(1-q),B=p*(1-q),C=(1-p)*q,E=p*q;D[o]=S[i]*A+S[i+4]*B+S[j]*C+S[j+4]*E+.5;D[o+1]=S[i+1]*A+S[i+5]*B+S[j+1]*C+S[j+5]*E+.5;D[o+2]=S[i+2]*A+S[i+6]*B+S[j+2]*C+S[j+6]*E+.5;D[o+3]=255}}
  og.putImageData(im,0,0);return out}
// the eight numbers that carry four points onto four others
function homography(a,b){const M=[];for(let i=0;i<4;i++){const [x,y]=a[i],[u,v]=b[i];M.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
  for(let r=0;r<8;r++){let p=r;for(let i=r+1;i<8;i++)if(Math.abs(M[i][r])>Math.abs(M[p][r]))p=i;if(Math.abs(M[p][r])<1e-12)return null;[M[r],M[p]]=[M[p],M[r]];const d=M[r][r];for(let c=r;c<9;c++)M[r][c]/=d;for(let i=0;i<8;i++)if(i!==r){const f=M[i][r];if(f)for(let c=r;c<9;c++)M[i][c]-=f*M[r][c]}}return M.map(r=>r[8])}
const carry=(h,p)=>{const w=h[6]*p.x+h[7]*p.y+1;return {x:(h[0]*p.x+h[1]*p.y+h[2])/w,y:(h[3]*p.x+h[4]*p.y+h[5])/w}};
G.RWFIND={around,find,other,settle,inward,pixels,flat,homography,carry,quadOf,piece,ranked,shape,can:()=>can,warm:()=>{try{if((typeof ynetOK!=='function'||ynetOK())&&!YNET.sess)return ynetLoad().catch(()=>{})}catch(e){}return Promise.resolve()}};
})();
