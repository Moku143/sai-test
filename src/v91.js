
// ===== v136 — a book held in a hand: the hand is not the book =====
// 사용자(아이폰 캡처, 뒤표지를 손에 들고 찍음): "인식 모델도 이상하네" — the outline ran down over the hand to the bottom of the
// photo, and the note said the book had left the picture. The phone's subject lifting gives one shape for the book and
// the hand that holds it; the corners were fitted to that whole shape (a box around it, then a line through each side).
// Now each side is looked for on its own. From the middle of the shape, rays go out to its outline; the side is the
// straight line that most of those outline points lie on (a finger or a thumb sticking out does not move it). A side
// with no such line — the outline there is a wrist, or the edge of the photo — is hidden by the hand: it is then looked
// for in the photo itself, as the straight edge that crosses from one neighbouring side to the other, near where those
// two sides stop being straight. A book that really runs off the photo (its sides straight right up to the photo's edge)
// is left as it was. Pure arithmetic on the mask and a small copy of the photo; nothing is loaded for it.
(()=>{
const N=72;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(a[0],a[1]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const cross=(l1,l2)=>{const den=l1.d[0]*l2.d[1]-l1.d[1]*l2.d[0];if(Math.abs(den)<1e-9)return null;const t=((l2.p[0]-l1.p[0])*l2.d[1]-(l2.p[1]-l1.p[1])*l2.d[0])/den;return [l1.p[0]+l1.d[0]*t,l1.p[1]+l1.d[1]*t]};
const area=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
// mask: W*H bytes (0 off); rgb: W*H*4 bytes of the photo at the same size, or null; q0: the first answer, [[x,y]×4] TL TR BR BL in mask pixels
function fit(mask,W,H,rgb,q0,opt){opt=opt||{};const big=Math.max(W,H),tol=Math.max(1.5,big*.005),out={q:null,why:'',sides:[]};
  const [TL,TR,BR,BL]=q0,u=unit(add(sub(TR,TL),sub(BR,BL))),v=unit(add(sub(BL,TL),sub(BR,TR))),wd=(len(sub(TR,TL))+len(sub(BR,BL)))/2,hd=(len(sub(BL,TL))+len(sub(BR,TR)))/2;
  if(!(wd>8&&hd>8)){out.why='small';return out}
  const on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&mask[(y|0)*W+(x|0)]>0,atEdge=(p,m)=>p[0]<m||p[1]<m||p[0]>W-1-m||p[1]>H-1-m;
  let C=mul(add(add(TL,TR),add(BR,BL)),.25);
  if(!on(C[0],C[1])){let n=0,sx=0,sy=0;for(let i=0;i<W*H;i++)if(mask[i]){n++;sx+=i%W;sy+=(i/W)|0}if(!n){out.why='empty';return out}C=[sx/n,sy/n];if(!on(C[0],C[1])){out.why='hollow';return out}}
  // side 0 top, 1 right, 2 bottom, 3 left: ax along the side, nr outward
  const S=[{ax:u,nr:mul(v,-1),half:wd/2},{ax:v,nr:u,half:hd/2},{ax:u,nr:v,half:wd/2},{ax:v,nr:mul(u,-1),half:hd/2}];
  for(const s of S){s.pts=[];s.frame=0;s.none=0;
    for(let k=0;k<N;k++){const t=-s.half*.97+2*s.half*.97*k/(N-1),a=add(C,mul(s.ax,t));if(!on(a[0],a[1])){s.none++;continue}
      let p=a,last=a,gap=0;for(let i=0;i<big*4;i++){p=[p[0]+s.nr[0]*.5,p[1]+s.nr[1]*.5];if(on(p[0],p[1])){last=p;gap=0}else if(++gap>4)break}
      if(atEdge(last,1.6)){s.frame++;continue}s.pts.push({k,t,p:last})}}
  // The side: the straight line the outline keeps to. Every pair of outline points far enough apart is tried as that
  // line. What counts for a line: the rays whose outline point lies on it, in runs of three or more in a row (the
  // tips of fingers gripping an edge line up too, but each gives a point or two, not a run); what counts against it:
  // outline points clearly INSIDE it, between its own runs (the book's own edge has fingers outside it, never the
  // outline inside it; a line laid across from the book's edge to a palm's edge further out has the rest of the
  // book's edge inside it. A wrist narrower than the book lies past the book's corner, not between, and does not count).
  // k0…k1: only rays in this stretch are tried (see below); the runs are then counted over all rays.
  const fl=new Uint8Array(N);
  const side=(s,k0,k1)=>{const P=s.pts,Q=P.filter(q=>q.k>=k0&&q.k<=k1),n=Q.length;let best=null;s.sup=0;s.line=null;s.inl=[];s.end=[null,null];s.span=null;
    const tally=(L,px,py,nx,ny)=>{fl.fill(0);for(const q of L){const d=(q.p[0]-px)*nx+(q.p[1]-py)*ny;if(Math.abs(d)<=tol)fl[q.k]=1;else if(d<-2*tol)fl[q.k]=2}
      let runs=0,a=-1,b=-1;for(let k=0;k<N;){if(fl[k]!==1){k++;continue}let j=k;while(j+1<N&&fl[j+1]===1)j++;if(j-k>=2){runs+=j-k+1;if(a<0)a=k;b=j}k=j+1}
      let inside=0;for(let k=a+1;k<b;k++)if(fl[k]===2)inside++;return {runs,inside}};
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(Q[j].t-Q[i].t<s.half*.3)continue;const d=unit(sub(Q[j].p,Q[i].p));if(Math.abs(dot(d,s.ax))<.9)continue;   // within 26° of the side's run
        let nx=-d[1],ny=d[0];if(nx*s.nr[0]+ny*s.nr[1]<0){nx=-nx;ny=-ny}const r=tally(Q,Q[i].p[0],Q[i].p[1],nx,ny),v=r.runs-1.5*r.inside;
        if(!best||v>best.v)best={v,i,j,nx,ny,runs:r.runs}}
    if(!best||!best.runs)return;const p0=Q[best.i].p;tally(P,p0[0],p0[1],best.nx,best.ny);
    // The line itself: least squares through the points in runs; then once more through those that sit closely on it
    // (where a palm's outline crosses the line just past the book's corner, a point or two would pull it round).
    const runsOf=test=>{const flag=new Array(N).fill(null);for(const q of P)if(test(q))flag[q.k]=q;const inl=[];let lo=null,hi=null;
      for(let k=0;k<N;){if(!flag[k]){k++;continue}let j=k;while(j+1<N&&flag[j+1])j++;if(j-k>=2){for(let m=k;m<=j;m++)inl.push(flag[m]);if(!lo)lo=flag[k];hi=flag[j]}k=j+1}return {inl,lo,hi}};
    const ls=inl=>{let mx=0,my=0;for(const q of inl){mx+=q.p[0];my+=q.p[1]}mx/=inl.length;my/=inl.length;let sxx=0,sxy=0,syy=0;for(const q of inl){const dx=q.p[0]-mx,dy=q.p[1]-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy}
      const th=.5*Math.atan2(2*sxy,sxx-syy);let d=[Math.cos(th),Math.sin(th)];if(dot(d,s.ax)<0)d=mul(d,-1);return {p:[mx,my],d}};
    const off=(L,q)=>Math.abs((q.p[0]-L.p[0])*-L.d[1]+(q.p[1]-L.p[1])*L.d[0]);
    let R=runsOf(q=>fl[q.k]===1);if(!R.inl.length)return;let L=ls(R.inl);const R2=runsOf(q=>fl[q.k]===1&&off(L,q)<=tol*.6);if(R2.inl.length>=6){R=R2;L=ls(R.inl)}
    s.line=L;s.inl=R.inl;s.sup=R.inl.length/N;s.end=[R.lo,R.hi];s.span=[R.lo.k,R.hi.k]};   // end: where the straight part stops, [towards -ax, towards +ax]
  for(const s of S)side(s,0,N-1);
  // Opposite sides of a book run side by side. If the straight parts found for two opposite sides hardly overlap (one
  // is the book's edge, the other the edge of a palm or a forearm further down), the weaker one is looked for again
  // among the rays the stronger one covers.
  for(const [a,b] of [[0,2],[1,3]]){const A=S[a],B=S[b];if(!A.span||!B.span)continue;const ov=Math.min(A.span[1],B.span[1])-Math.max(A.span[0],B.span[0]),sm=Math.min(A.span[1]-A.span[0],B.span[1]-B.span[0]);
    if(ov>=sm*.5)continue;const [st,wk]=A.inl.length>=B.inl.length?[A,B]:[B,A];side(wk,Math.max(0,st.span[0]-3),Math.min(N-1,st.span[1]+3));wk.again=true}
  for(const s of S)out.sides.push({sup:+s.sup.toFixed(2),frame:s.frame,none:s.none,again:s.again||undefined});
  const ok=S.map(s=>s.line&&s.sup>=.2)   // a fifth of the rays in straight runs on one line: a hand has no outline that straight
   ,miss=ok.map((o,i)=>o?-1:i).filter(i=>i>=0);
  const quadOf=L=>{const q=[cross(L[3],L[0]),cross(L[0],L[1]),cross(L[1],L[2]),cross(L[2],L[3])];return q.some(p=>!p)?null:q};
  const sane=q=>{if(!q)return false;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4];if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<=0)return false}   // convex, clockwise on screen
    const r1=len(sub(q[1],q[0]))/len(sub(q[2],q[3])),r2=len(sub(q[2],q[1]))/len(sub(q[3],q[0]));if(!(r1>.6&&r1<1.67&&r2>.6&&r2<1.67))return false;
    if(area(q)<area(q0)*.25)return false;
    let inq=0,tot=0;for(let i=1;i<20;i++)for(let j=1;j<20;j++){const a=i/20,b=j/20,x=(q[0][0]*(1-a)+q[1][0]*a)*(1-b)+(q[3][0]*(1-a)+q[2][0]*a)*b,y=(q[0][1]*(1-a)+q[1][1]*a)*(1-b)+(q[3][1]*(1-a)+q[2][1]*a)*b;tot++;if(on(x,y))inq++}
    out.fill=+(inq/tot).toFixed(2);return inq/tot>=.9};
  if(!miss.length){const q=quadOf(S.map(s=>s.line));if(!sane(q)){out.why='four sides, odd shape';return out}
    // v137: always the four lines found here. (v136 kept the first answer unless this one differed by 2.5% of the
    // diagonal; a hand showing past one side pulls the first answer's corner out by about that much — the 12:01 and
    // 12:02 captures — and stayed.) `off` is kept as a note of how far the two answers were apart.
    const dg=Math.hypot(wd,hd),off=Math.max(...q.map((p,i)=>len(sub(p,q0[i]))))/dg;out.off=+off.toFixed(3);
    out.q=q;out.why=off>.025?'refit':'four sides';return out}
  if(miss.length>1){out.why='sides missing: '+miss.join(',');return out}
  // ---- one side hidden: look for it in the photo ----
  const m=miss[0],o=(m+2)%4,pv=(m+3)%4,nx=(m+1)%4,Lo=S[o].line,Lp=S[pv].line,Ln=S[nx].line,P0=cross(Lo,Lp),N0=cross(Lo,Ln);if(!P0||!N0){out.why='no corners';return out}
  const out_n=S[m].nr,dp=dot(Lp.d,out_n)>0?Lp.d:mul(Lp.d,-1),dn=dot(Ln.d,out_n)>0?Ln.d:mul(Ln.d,-1);
  // the end of each neighbour's straight part on the hidden side
  const endOf=k=>{const s=S[k],e=dot(s.ax,out_n)>0?s.end[1]:s.end[0];return e&&e.p},Ep=endOf(pv),En=endOf(nx);if(!Ep||!En){out.why='no ends';return out}
  const stepOf=k=>2*S[k].half*.97/(N-1)/2;   // the corner lies up to one ray further than the last ray on the line: half a ray is added
  const ah=dot(sub(Ep,P0),dp)+stepOf(pv),bh=dot(sub(En,N0),dn)+stepOf(nx),near=big*.03;
  if(atEdge(Ep,near)&&atEdge(En,near)){out.why='runs off the photo';return out}          // the book itself leaves the picture: as before
  const w0=len(sub(N0,P0)),D=Math.tan(10*Math.PI/180)*w0,U=Math.max(ah,bh)*1.05,lo=U*.4,hint=Math.abs(bh-ah)<=D;
  out.hint=[+ah.toFixed(1),+bh.toFixed(1),hint];
  let pick=null;
  if(rgb){
    // An edge that runs ALONG a candidate line: the colour changes across the line and hardly along it. A line that cuts
    // through an edge at a slant, or through the creases of a palm, fails the second. Looked for twice: first sharply
    // (one pixel to each side, the photo as it is — the far side of a soft shadow does not pass), then, if nothing
    // shows, more loosely (two pixels, softened) for a photo that is a little out of focus.
    const B=new Float32Array(W*H*3),soft=new Float32Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,c=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const k=(Y*W+X)*4;r+=rgb[k];g+=rgb[k+1];b+=rgb[k+2];c++}
      const z=(y*W+x)*3,k0=(y*W+x)*4;B[z]=rgb[k0];B[z+1]=rgb[k0+1];B[z+2]=rgb[k0+2];soft[z]=r/c;soft[z+1]=g/c;soft[z+2]=b/c}
    const TAU=opt.tau||26,K=48,px=(x,y)=>{const X=Math.round(x),Y=Math.round(y);return X<0||Y<0||X>=W||Y>=H?-1:(Y*W+X)*3};
    const deg1=Math.tan(Math.PI/180)*w0,z=U*.07;
    const look=(M,dd)=>{const far=(a,b)=>Math.hypot(M[a]-M[b],M[a+1]-M[b+1],M[a+2]-M[b+2]);
      const cov=(A,Bp)=>{const e=unit(sub(Bp,A));let n=[-e[1],e[0]];if(dot(n,out_n)<0)n=mul(n,-1);let c=0;
        for(let k=0;k<K;k++){const f=.05+.9*k/(K-1),x=A[0]+(Bp[0]-A[0])*f,y=A[1]+(Bp[1]-A[1])*f,i=px(x-n[0]*dd,y-n[1]*dd),o=px(x+n[0]*dd,y+n[1]*dd),g=px(x+e[0]*dd,y+e[1]*dd),h=px(x-e[0]*dd,y-e[1]*dd);
          if(i<0||o<0||g<0||h<0||!mask[i/3])continue;const dn_=far(i,o);if(dn_>TAU&&dn_>1.8*far(g,h))c++}
        return c/K};
      const cands=[];for(let a=lo;a<=U;a+=1)for(let b=Math.max(lo,a-D);b<=Math.min(U,a+D);b+=1){const A=add(P0,mul(dp,a)),Bp=add(N0,mul(dn,b));cands.push({a,b,c:cov(A,Bp)})}
      // Among the lines that show an edge almost as well as the best one, the outermost — the book's own edge lies outside
      // any band printed on it, and such a band runs parallel to it. But a book casts a shadow on the hand under it, and
      // the far side of that shadow is an edge too: it is not parallel to the book's edge (the shadow is a wedge). So if a
      // line just inside the outermost one slants differently, and is no less parallel to the opposite side, it is taken.
      const choose=(list,min,slack)=>{let best=0;for(const c of list)if(c.c>best)best=c.c;if(best<min)return null;const th=Math.max(min,best-slack);
        const nb=list.filter(c=>c.c>=th).sort((p,q)=>q.c-p.c),keep=[];for(const c of nb)if(!keep.some(k=>Math.abs(k.a-c.a)<=2&&Math.abs(k.b-c.b)<=2))keep.push(c);
        let o=keep[0];for(const c of keep)if(c.a+c.b>o.a+o.b)o=c;
        const so=o.b-o.a;let r=o;for(const c of keep){if(c===o)continue;const sc=c.b-c.a;
          if(c.a<=o.a+1&&c.b<=o.b+1&&Math.abs(sc-so)>deg1&&Math.max(o.a-c.a,o.b-c.b)<=U*.06&&Math.abs(sc)<=Math.abs(so)+deg1*.5&&(r===o||c.a+c.b<r.a+r.b))r=c}
        return r};
      // near where the neighbours stop being straight: both ends if they agree, else the nearer end first (the further
      // one may be a wrist that runs on in line with the book), else anywhere if the edge is very clear
      let r=null;
      if(hint){r=choose(cands.filter(c=>Math.abs(c.a-ah)<=z&&Math.abs(c.b-bh)<=z),.5,.08);if(r)out.how='edge at both ends'}
      if(!r){const two=ah<=bh?[[ah,'a'],[bh,'b']]:[[bh,'b'],[ah,'a']];for(const [v,key] of two){r=choose(cands.filter(c=>Math.abs(c[key]-v)<=z),.6,.08);if(r){out.how='edge at one end';break}}}
      if(!r){r=choose(cands,.75,.08);if(r)out.how='edge'}
      return r};
    pick=look(B,1);if(!pick){pick=look(soft,Math.max(2,big*.004));if(pick)out.how+=', soft'}
    if(pick)out.cov=+pick.c.toFixed(2)}
  if(!pick&&hint){pick={a:ah,b:bh};out.how='ends'}
  if(!pick){out.why='hidden side not found';return out}
  const A=add(P0,mul(dp,pick.a)),Bq=add(N0,mul(dn,pick.b)),L=S.map(s=>s.line);L[m]={p:A,d:unit(sub(Bq,A))};
  const q=quadOf(L);if(!sane(q)){out.why='hidden side: odd shape';return out}
  out.q=q;out.why='hand';out.side=m;return out}
const G=typeof window!=='undefined'?window:globalThis;G.RWQUAD={fit};
})();
